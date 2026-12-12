import os, time, threading, requests

TARGET = os.getenv("IPTV_TARGET", "http://dsaasd.online:80")
USER   = os.getenv("IPTV_USER", "57149037")
PASS   = os.getenv("IPTV_PASS", "96636167")
BOT    = os.getenv("TELEGRAM_BOT_TOKEN")
CHAT_ID = int(os.getenv("TELEGRAM_CHAT_ID", "7758901122"))

API = f"https://api.telegram.org/bot{BOT}"
BASE = f"{TARGET}/player_api.php?username={USER}&password={PASS}"
H = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36", "Referer": f"{TARGET}/"}

CAT = {"live": [], "vod": []}

def load_catalog():
    print("[ENI] carregando catalogo...")
    try:
        live = requests.get(BASE + "&action=get_live_streams", headers=H, timeout=60).json()
        vod  = requests.get(BASE + "&action=get_vod_streams",  headers=H, timeout=60).json()
    except Exception as e:
        print("[ENI] falha catalogo:", e); return
    if isinstance(live, list):
        CAT["live"] = [{"n": (s.get("name") or "").lower(), "i": s["stream_id"]}
                       for s in live if s.get("name") and s.get("stream_id")]
    if isinstance(vod, list):
        CAT["vod"]  = [{"n": (s.get("name") or "").lower(), "i": s["stream_id"],
                        "e": s.get("container_extension", "mp4")}
                       for s in vod if s.get("name") and s.get("stream_id")]
    print(f"[ENI] canais: {len(CAT['live'])} | filmes: {len(CAT['vod'])}")

def stream_url(kind, sid, ext="mp4"):
    if kind == "live": return f"{TARGET}/live/{USER}/{PASS}/{sid}.m3u8"
    return f"{TARGET}/movie/{USER}/{PASS}/{sid}.{ext}"

class Ghost:
    def __init__(self):
        self.lock = threading.Lock(); self.items = []
    def _pump(self, item):
        while not item["stop"].is_set():
            try:
                for _ in item["resp"].iter_content(4096):
                    if item["stop"].is_set(): break
            except Exception: pass
            if item["stop"].is_set(): break
            try:
                item["resp"].close()
                item["resp"] = item["session"].get(item["url"], headers=H, stream=True, timeout=15)
            except Exception: time.sleep(2)
    def spawn(self, count):
        if not CAT["live"] and not CAT["vod"]: return "Catalogo vazio."
        pool = CAT["live"] or CAT["vod"]; opened = 0
        for _ in range(count):
            src = pool[opened % len(pool)] if pool else None
            if not src: break
            kind = "live" if CAT["live"] else "vod"
            url = stream_url(kind, src["i"], src.get("e", "mp4"))
            sess = requests.Session(); sess.headers.update(H)
            try: resp = sess.get(url, stream=True, timeout=15)
            except Exception: sess.close(); continue
            stop = threading.Event()
            item = {"sid": src["i"], "name": src["n"], "kind": kind, "url": url,
                    "session": sess, "resp": resp, "stop": stop}
            t = threading.Thread(target=self._pump, args=(item,), daemon=True)
            item["thread"] = t; t.start()
            with self.lock: self.items.append(item); opened += 1
        return f"[GHOST] {opened} streams reais abertos."
    def kill(self):
        with self.lock:
            n = len(self.items)
            for it in self.items:
                it["stop"].set()
                try: it["resp"].close()
                except Exception: pass
                try: it["session"].close()
                except Exception: pass
            self.items.clear()
        return n

ghost = Ghost()

def reset():
    internal = ghost.kill()
    out = [f"[GHOST] {internal} conexoes internas fechadas (socket close real)."]
    for p in [BASE + "&action=kill_user_conn",
              f"{TARGET}/api.php?action=kill_user_conn&username={USER}&password={PASS}",
              f"{TARGET}/panel_api.php?username={USER}&password={PASS}&action=kill_user_conn"]:
        try:
            r = requests.get(p, headers=H, timeout=15)
            out.append(f"{r.status_code} | {r.text[:80]}")
        except Exception as e: out.append(f"0 | {str(e)[:80]}")
    out.append("\nSe veio IP FORBIDDEN, o painel nao libera kill pro usuario final.\nEspere 2 min ou use VLC como padrao.")
    return "\n".join(out)

def telas():
    try:
        info = requests.get(BASE, headers=H, timeout=30).json()
        ui = info.get("user_info", {}) if isinstance(info, dict) else {}
        return f"Conexoes ativas: {ui.get('active_cons','?')} / {ui.get('max_connections','?')} | ghost interno: {len(ghost.items)}"
    except Exception as e: return "Falha: " + str(e)

def build(q):
    q = q.lower().strip()
    L = [x for x in CAT["live"] if q in x["n"]]
    V = [x for x in CAT["vod"] if q in x["n"]]
    L.sort(key=lambda x: (0 if x["n"].startswith(q) else 1, x["n"]))
    V.sort(key=lambda x: (0 if x["n"].startswith(q) else 1, x["n"]))
    L, V = L[:6], V[:6]
    if not L and not V: return "Nada achado p/ " + q
    t = "Busca: " + q + "\n"
    for x in L: t += f"[LIVE] {x['n']} -> {stream_url('live', x['i'])}\n"
    for x in V: t += f"[VOD] {x['n']} -> {stream_url('vod', x['i'], x.get('e','mp4'))}\n"
    t += "\nAbre no VLC (VLC como padrao = sem fantasma)."
    return t

def send(txt):
    try: requests.post(API + "/sendMessage", json={"chat_id": CHAT_ID, "text": txt, "disable_web_page_preview": True}, timeout=20)
    except Exception: pass

def main():
    load_catalog()
    send("[ENI] Maquina ligada. Bot ativo por ate 6h.")
    offset = 0; print("[ENI] bot vivo.")
    while True:
        try:
            u = requests.get(API + "/getUpdates", params={"offset": offset + 1, "timeout": 25}, timeout=40).json()
            for upd in u.get("result", []):
                offset = upd["update_id"]
                m = upd.get("message")
                if not m or not m.get("text"): continue
                txt = m["text"].strip().lower()
                if txt.startswith("/ghost"):
                    n = int(txt.split()[1]) if len(txt.split()) > 1 else 5
                    send(ghost.spawn(n))
                elif txt == "/reset": send(reset())
                elif txt == "/telas": send(telas())
                elif txt.startswith("/"): send("Comandos: /ghost N  /reset  /telas  | ou digite um nome")
                else: send(build(txt))
        except KeyboardInterrupt: break
        except Exception as e: print("[ENI] reconectando:", e); time.sleep(3)
    send("[ENI] Maquina desligada (6h ou erro). Devolvendo webhook ao Cloudflare.")

if __name__ == "__main__":
    main()
