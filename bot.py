import os, time, threading, requests

TARGET = os.getenv("IPTV_TARGET", "http://dsaasd.online:80")
USER = os.getenv("IPTV_USER", "57149037")
PASS = os.getenv("IPTV_PASS", "96636167")
BOT = os.getenv("TELEGRAM_BOT_TOKEN")
CHAT_ID = int(os.getenv("TELEGRAM_CHAT_ID", "7758901122"))
START = time.time()

API = f"https://api.telegram.org/bot{BOT}"
BASE = f"{TARGET}/player_api.php?username={USER}&password={PASS}"
H = {"User-Agent": "Mozilla/5.0", "Referer": f"{TARGET}/"}

CAT = {"live": [], "vod": []}

def load_catalog():
    print("[ENI] carregando...")
    try:
        live = requests.get(BASE + "&action=get_live_streams", headers=H, timeout=60).json()
        vod = requests.get(BASE + "&action=get_vod_streams", headers=H, timeout=60).json()
    except Exception as e:
        print("[ENI] falha:", e); return
    if isinstance(live, list):
        CAT["live"] = [{"n": (s.get("name") or "").lower(), "i": s["stream_id"]} for s in live if s.get("name")]
    if isinstance(vod, list):
        CAT["vod"] = [{"n": (s.get("name") or "").lower(), "i": s["stream_id"], "e": s.get("container_extension", "mp4")} for s in vod if s.get("name")]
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
            except: pass
            if item["stop"].is_set(): break
            try:
                item["resp"].close()
                item["resp"] = item["session"].get(item["url"], headers=H, stream=True, timeout=15)
            except: time.sleep(2)
    def spawn(self, count):
        if not CAT["live"] and not CAT["vod"]: return "Vazio."
        pool = CAT["live"] or CAT["vod"]; opened = 0
        for _ in range(count):
            src = pool[opened % len(pool)]
            kind = "live" if CAT["live"] else "vod"
            url = stream_url(kind, src["i"], src.get("e", "mp4"))
            sess = requests.Session(); sess.headers.update(H)
            try: resp = sess.get(url, stream=True, timeout=15)
            except: sess.close(); continue
            stop = threading.Event()
            item = {"sid": src["i"], "name": src["n"], "kind": kind, "url": url, "session": sess, "resp": resp, "stop": stop}
            t = threading.Thread(target=self._pump, args=(item,), daemon=True); t.start()
            with self.lock: self.items.append(item); opened += 1
        return f"[GHOST] {opened} streams abertos."
    def kill(self):
        with self.lock:
            n = len(self.items)
            for it in self.items:
                it["stop"].set()
                try: it["resp"].close()
                except: pass
                try: it["session"].close()
                except: pass
            self.items.clear()
        return n

ghost = Ghost()

def reset():
    internal = ghost.kill()
    out = [f"[GHOST] {internal} conexoes fechadas."]
    for p in [BASE + "&action=kill_user_conn", f"{TARGET}/api.php?action=kill_user_conn&username={USER}&password={PASS}"]:
        try:
            r = requests.get(p, headers=H, timeout=15)
            out.append(f"{r.status_code} | {r.text[:80]}")
        except Exception as e: out.append(f"0 | {str(e)[:80]}")
    out.append("\nSe IP FORBIDDEN, painel nao libera kill. Espere 2 min ou use VLC.")
    return "\n".join(out)

def telas():
    try:
        info = requests.get(BASE, headers=H, timeout=30).json()
        ui = info.get("user_info", {}) if isinstance(info, dict) else {}
        return f"Conexoes: {ui.get('active_cons','?')} / {ui.get('max_connections','?')} | ghost: {len(ghost.items)}"
    except Exception as e: return "Falha: " + str(e)

def build(q):
    q = q.lower().strip()
    L = [x for x in CAT["live"] if q in x["n"]][:6]
    V = [x for x in CAT["vod"] if q in x["n"]][:6]
    if not L and not V: return "Nada p/ " + q
    t = "Busca: " + q + "\n"
    for x in L: t += f"[LIVE] {x['n']} -> {stream_url('live', x['i'])}\n"
    for x in V: t += f"[VOD] {x['n']} -> {stream_url('vod', x['i'], x.get('e','mp4'))}\n"
    return t

def send(txt):
    try: requests.post(API + "/sendMessage", json={"chat_id": CHAT_ID, "text": txt}, timeout=20)
    except: pass

def main():
    load_catalog()
    send("[ENI] Maquina ligada. 6h max.")
    offset = 0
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
                elif txt == "/status":
                    up = int(time.time() - START)
                    h, r = divmod(up, 3600); mm, ss = divmod(r, 60)
                    send(f"⏳ Online há {h}h{mm}m{ss}s (GitHub Actions).")
                elif txt == "/ligar":
                    try:
                        import os as _os
                        _tok = _os.getenv("GITHUB_TOKEN") or _os.getenv("GH_PAT") or ""
                        _repo = _os.getenv("GH_REPO", "garyderepentekilo-wq/eni-forge")
                        if _tok:
                            _r = requests.post(f"https://api.github.com/repos/{_repo}/dispatches",
                                headers={"Authorization": f"token {_tok}", "Accept": "application/vnd.github+json"},
                                json={"event_type": "start_bot"}, timeout=15)
                            if _r.status_code in (204, 200):
                                send("⚡ Ligando máquina… (GitHub Actions). Aguarde ~1 min e use /status.")
                            else:
                                send(f"⚠️ Falha ao disparar ({_r.status_code}). Tente pelo GitHub.")
                        else:
                            send("⚠️ Sem token GitHub (GITHUB_TOKEN/GH_PAT). Configure no repo.")
                    except Exception as _e:
                        send(f"⚠️ Erro ao ligar: {_e}")
                elif txt.startswith("/"): send("Comandos: /ghost N  /reset  /telas  /status  | ou digite um nome")
                else: send(build(txt))
        except KeyboardInterrupt: break
        except Exception as e: print("[ENI] erro:", e); time.sleep(3)
    send("[ENI] Desligada.")

if __name__ == "__main__":
    main()
