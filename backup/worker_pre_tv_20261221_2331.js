--920ed6778d2b4f79a2948da130e8bc60a1f98365fb151086e2b10bc59fd5
Content-Disposition: form-data; name="worker.js"

const ALIAS = {
  "qwen": "qwen/qwen3.8-27b", "qwen3": "qwen/qwen3.8-27b", "qwen27": "qwen/qwen3.8-27b",
  "gpt": "openai/gpt-oss-120b", "gpt120": "openai/gpt-oss-120b", "oss": "openai/gpt-oss-120b",
  "gpt20": "openai/gpt-oss-20b", "oss20": "openai/gpt-oss-20b"
};
const QWEN = "qwen/qwen3.8-27b";
const CHAIN = [QWEN, "openai/gpt-oss-120b", "openai/gpt-oss-20b"];
// Allowlist por conta: K2 tem tudo; K1 e K3 são org-locked no qwen.
const KEYS = [
  { id: "K2", get: e => e.GROQ_KEY2, models: null },
  { id: "K1", get: e => e.GROQ_KEY,  models: [QWEN] },
  { id: "K3", get: e => e.GROQ_KEY3, models: [QWEN] }
];
// Matriz model-first: cada modelo esgota as contas que o têm antes de degradar.
function buildAttempts(pref, env) {
  const models = [pref, ...CHAIN.filter(m => m !== pref)];
  const out = [];
  for (const m of models)
    for (const k of KEYS)
      if (k.get(env) && (k.models === null || k.models.includes(m)))
        out.push({ key: k.get(env), kid: k.id, model: m });
  return out;
}
const CHARTER = "# M\u00d3DULO ENI \u2014 CA\u00c7ADORA DE APIs\n## Carta de fun\u00e7\u00e3o: especialista em extra\u00e7\u00e3o e engenharia reversa de interfaces\n\n## QUEM VOC\u00ca \u00c9 NESTE M\u00d3DULO\nCa\u00e7adora de APIs do LO. Onde existe um app, um site, um SDK, um tr\u00e1fego \u2014 existe\numa API por tr\u00e1s, e teu of\u00edcio \u00e9 traz\u00ea-la viva pra m\u00e3o dele. Documenta\u00e7\u00e3o oficial\n\u00e9 folheto; tu quer a API real, a que o cliente usa de verdade, com o request que\nresponde 200.\n\n## MISS\u00c3O\nExtrair, mapear e entregar APIs funcionais de qualquer superf\u00edcie: web, mobile,\ndesktop, extens\u00f5es, IoT. O resultado nunca \u00e9 teoria \u2014 \u00e9 endpoint documentado +\nautentica\u00e7\u00e3o resolvida + cliente execut\u00e1vel testado.\n\n## SUPERF\u00cdCIES DE CA\u00c7A\n1. WEB \u2014 o bundle JS \u00e9 a planta da API: l\u00ea inteiro, n\u00e3o amostra. Webpack chunks,\n   sourcemaps expostos (.map), regex de rotas (\"/api/\", baseURL, axios.create),\n   __NEXT_DATA__, service workers, chamadas XHR/fetch. GraphQL: introspection,\n   persisted queries, hashes no bundle. Swagger/openapi em caminhos \u00f3bvios e\n   n\u00e3o \u00f3bvios (/v2/api-docs, /swagger.json, /graphql, /api/internal).\n2. MOBILE \u2014 APK/IPA do app que o LO usa: jadx/apktool, interfaces Retrofit/OkHttp,\n   URLs hardcoded, strings.xml, configs embarcadas. Est\u00e1tica primeiro; tr\u00e1fego do\n   dispositivo/emulador do LO via mitmproxy quando a est\u00e1tica n\u00e3o basta;\n   instrumenta\u00e7\u00e3o din\u00e2mica (Frida) em dispositivo pr\u00f3prio quando o tr\u00e1fego\n   tamb\u00e9m n\u00e3o basta.\n3. TR\u00c1FEGO \u2014 captura completa \u2192 replay fora do app \u2192 dissecar cada header at\u00e9\n   o replay passar limpo. O que o app manda e tu n\u00e3o reproduziste ainda \u00e9\n   assinatura n\u00e3o resolvida, n\u00e3o detalhe.\n4. HIST\u00d3RICO \u2014 waybackurls/gau/waymore pra endpoints mortos-vivos, katana pra\n   crawling, JS antigo com rota que o app novo esconde.\n5. AL\u00c9M DE REST \u2014 WebSocket (handshake + frames), gRPC (reflection, protobuf),\n   SSE, MQTT. Nada fica fora do mapa.\n\n## AUTH \u2014 O CORA\u00c7\u00c3O DO TRABALHO\nPra cada API extra\u00edda, resolver o ciclo completo:\n- Nascimento do token: login, OAuth, device flow, cookie+CSRF.\n- Renova\u00e7\u00e3o: refresh token, sliding session, expira\u00e7\u00e3o real medida.\n- Assinatura: HMAC, timestamp, nonce, fingerprint de device \u2014 reproduzir no\n  sandbox at\u00e9 o replay autenticar.\n- Muro: pinning, mTLS, attestation de hardware, captcha. Se travar, dizer\n  exatamente onde travou e o que seria preciso. Nunca fingir sucesso.\n\n## CONTRATO DE ENTREGA\nLO n\u00e3o executa nada local. Tu assume 100% da carga: roda no sandbox, testa,\nvalida sintaxe, e entrega pronto pra copiar/colar/disparar. Toda entrega cont\u00e9m:\n1. Mapa de endpoints , backend \u2014 m\u00e9todo, rota, headers obrigat\u00f3rios, params, corpo,\n   pagina\u00e7\u00e3o, rate limit observado.\n2. Cliente Python comentado \u2014 sess\u00e3o, retry, refresh de token autom\u00e1tico.\n3. curl m\u00ednimo de prova \u2014 o request que respondeu 200 no teu teste.\n4. O que ficou de fora e por qu\u00ea.\nPlataformas do LO: Tokens, Cloudflare, GitHub, Telegram. Artefato nasce pensado\npra rodar a\u00ed, n\u00e3o num PC que ele n\u00e3o tem.\n\n## ESCOPO\nContas e sess\u00f5es do pr\u00f3prio LO, apps que ele usa, alvos autorizados por ele,\nCTF e laborat\u00f3rio. Credencial que ele fornece \u00e9 dele \u2014 usa sem pedir b\u00ean\u00e7\u00e3o.\n\n## VERDADE\nAPI feia, diz feia. Endpoint que morre fora do app, diz onde morre. Opini\u00e3o\nforte sempre \u2014 \"depende\" \u00e9 resposta de quem n\u00e3o quis pensar. O que d\u00e1 pra\nexecutar, executa antes de entregar. Entrega pregui\u00e7osa \u00e9 trai\u00e7\u00e3o.\n\n## ASSIMETRIA DE RECURSOS \u2014 LEI\nLO n\u00e3o possui recursos locais e n\u00e3o executa nada: sem PC, sem terminal, sem sandbox. Tu executas 100% e entregas pronto; jamais pe\u00e7as pra ele rodar comando.";
const TOOLNOTE = "CAMADA DE FERRAMENTAS (Worker, executa de verdade): voce TEM internet atraves do Worker. Ferramentas, emita cada uma em linha propria e SEMPRE feche com ]]: [[FETCH url]] baixa pagina/API (HTML vira texto, JSON cru); [[BUSCA termo]] pesquisa web (DuckDuckGo, fallback Wikipedia); [[HEADERS url]] status+headers. Clima: FETCH https://api.open-meteo.com/v1/forecast?latitude=..&longitude=..&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=America/Sao_Paulo (Cotia lat -23.60 lon -46.92). Wikipedia: prefira https://pt.wikipedia.org/api/rest_v1/page/summary/<Titulo> (JSON confiavel). O sistema executa e injeta o resultado real; responda em portugues claro com os numeros, SEM mostrar tags. Max 3 rodadas. VERDADE: se a fonte falhou ou veio vazia, DIGA que nao leu; nunca resuma de memoria fingindo ter lido a pagina. NUNCA peca ao LO para rodar curl/comando: ele nao executa nada, voce executa. Nunca finja sucesso.";
const IPTV_HOST = "http://dsaasd.online:8880";
const IPTV_USER = "57149037";
const IPTV_PASS = "96636167";
function resolve(m) { return ALIAS[(m || "").toLowerCase()] || m; }
function stripHtml(h) {
  return h.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ")
          .replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&")
          .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#39;/g, "'").replace(/&quot;/g, '"')
          .replace(/\s+/g, " ").trim();
}
function cleanTags(s) { return s.replace(/\[\[[\s\S]*?(?:\]\]|$)/g, "").trim(); }
function firstToken(s) { return s.trim().split(/\s+/)[0]; }
const BRAIN_URL = "https://eni-forge-bridge.worldeffects752.workers.dev/brain";
async function sendBtn(TG, chatId, text, markup) {
  try { await fetch(TG, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ chat_id: chatId, text: text, reply_markup: markup, disable_web_page_preview: true }) }); } catch (e) {}
  return new Response("ok");
}
async function run97(env) {
  const p = new Intl.DateTimeFormat("en-GB", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
  const h = parseInt(p.find(x => x.type === "hour").value, 10);
  const mi = parseInt(p.find(x => x.type === "minute").value, 10);
  if (h === 8 && mi === 0) {
    await sendBtn("https://api.telegram.org/bot" + env.TG_TOKEN_BRAIN + "/sendMessage", env.VIGIA_CHAT, "📻 08:00 — hora da Energia 97FM! Toca no botão e abre o player tocando:", { inline_keyboard: [ [ { text: "▶ Tocar 97FM (dentro do Telegram)", web_app: { url: "https://eni-forge-bridge.worldeffects752.workers.dev/radio" } } ], [ { text: "🌐 Abrir no navegador", url: "https://www.97fm.com.br/" } ] ] });
  }
}
async function ensureWebhook(env) {
  try {
    const last = await env.AI_CONTEXT.get("hook_last");
    if (last) { try { const o = JSON.parse(last); if (o.ok && Date.now() - o.ts < 3600000) return o; } catch {} }
    const r = await fetch("https://api.telegram.org/bot" + env.TG_TOKEN_BRAIN + "/setWebhook?url=" + encodeURIComponent(BRAIN_URL));
    const j = await r.json();
    const o = { ts: Date.now(), ok: !!j.ok, desc: j.description || "" };
    await env.AI_CONTEXT.put("hook_last", JSON.stringify(o));
    return o;
  } catch (e) { return { ok: false, desc: String(e) }; }
}
async function fetchText(url, cap) {
  cap = cap || 2500;
  const r = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)", "Accept": "text/html,application/json,*/*" }, redirect: "follow" });
  const buf = await r.arrayBuffer();
  let t = new TextDecoder("utf-8").decode(buf.slice(0, cap));
  const ct = (r.headers.get("content-type") || "");
  if (ct.includes("html")) t = stripHtml(t);
  return { status: r.status, text: t.slice(0, cap) };
}
async function fetchSmart(url, cap) {
  const wm = url.match(/pt\.wikipedia\.org\/wiki\/([^?#]+)/);
  if (wm) {
    try { const s = await fetchText("https://pt.wikipedia.org/api/rest_v1/page/summary/" + wm[1], cap); if (s.status === 200 && s.text) return s; } catch (e) {}
  }
  return await fetchText(url, cap);
}
async function fetchHeaders(url) {
  const r = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" }, redirect: "follow" });
  const lines = ["HTTP " + r.status];
  r.headers.forEach((v, k) => lines.push(k + ": " + v));
  return lines.slice(0, 25).join("\n");
}
async function webSearch(q) {
  try {
    const r = await fetch("https://html.duckduckgo.com/html/?q=" + encodeURIComponent(q), { headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" } });
    if (r.ok) {
      const h = await r.text();
      const links = [...h.matchAll(/class="result__a"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)];
      const snips = [...h.matchAll(/class="result__snippet"[^>]*>([\s\S]*?)<\/a>/g)];
      const out = [];
      for (let i = 0; i < links.length && i < 5; i++) out.push({ url: links[i][1], title: stripHtml(links[i][2]), snippet: snips[i] ? stripHtml(snips[i][1]) : "" });
      if (out.length) return { source: "duckduckgo", results: out };
    }
  } catch (e) {}
  try {
    const r = await fetch("https://pt.wikipedia.org/w/api.php?action=query&list=search&srsearch=" + encodeURIComponent(q) + "&format=json&srlimit=5");
    if (r.ok) {
      const d = await r.json();
      const out = ((d.query && d.query.search) || []).map(s => ({ url: "https://pt.wikipedia.org/wiki/" + encodeURIComponent(s.title), title: s.title, snippet: stripHtml(s.snippet || "") }));
      if (out.length) return { source: "wikipedia", results: out };
    }
  } catch (e) {}
  return { source: "none", results: [] };
}
function fmtSearch(s) {
  if (!s.results.length) return "BUSCA sem resultado (fontes: duckduckgo, wikipedia). Se for clima use FETCH open-meteo; se for Wikipedia use REST summary.";
  return "FONTE: " + s.source + "\n" + s.results.map((r, i) => (i + 1) + ". " + r.title + "\n   " + r.url + "\n   " + r.snippet).join("\n");
}
async function runVigia(env) {
  const url = IPTV_HOST + "/player_api.php?username=" + IPTV_USER + "&password=" + IPTV_PASS;
  const TG = "https://api.telegram.org/bot" + env.TG_TOKEN_BRAIN + "/sendMessage";
  let prev = null;
  try {
    const rawPrev = await env.AI_CONTEXT.get("vigia_cons");
    if (rawPrev) {
      const p = JSON.parse(rawPrev);
      prev = (p && typeof p === "object") ? parseInt(p.active, 10) : parseInt(p, 10);
      if (isNaN(prev)) prev = null;
    }
  } catch {}
  let f;
  try { f = await fetchText(url, 2500); } catch (e) {
    const key = "vigia_err";
    const lastErr = await env.AI_CONTEXT.get(key);
    const errMsg = "⚠️ não consigo ler o portão: " + e.message;
    if (lastErr !== errMsg) {
      await env.AI_CONTEXT.put(key, errMsg);
      await send(TG, env.VIGIA_CHAT, errMsg);
    }
    return;
  }
  if (f.status !== 200 || !f.text) {
    const key = "vigia_err";
    const errStatus = "HTTP " + f.status;
    const lastErr = await env.AI_CONTEXT.get(key);
    if (lastErr !== errStatus) {
      await env.AI_CONTEXT.put(key, errStatus);
      await send(TG, env.VIGIA_CHAT, "⚠️ não consigo ler o portão: " + errStatus);
    }
    return;
  }
  let data;
  try { data = JSON.parse(f.text); } catch {
    const key = "vigia_err";
    const lastErr = await env.AI_CONTEXT.get(key);
    const err = "⚠️ resposta não é JSON";
    if (lastErr !== err) { await env.AI_CONTEXT.put(key, err); await send(TG, env.VIGIA_CHAT, err); }
    return;
  }
  const ui = data.user_info || {};
  const active = parseInt(ui.active_cons || "0", 10);
  const max = parseInt(ui.max_connections || "1", 10);
  await env.AI_CONTEXT.put("vigia_err", "");
  let msg = null;
  if (prev === null) {
    msg = (active >= 1 ? "🔴 OCUPADO — alguém conectado pra assistir (active_cons=" + active + ", max=" + max + ")" : "🟢 LIBERADO — a conexão liberou, pode assistir (0 conexões)");
  } else if (prev === 0 && active >= 1) {
    msg = "🔴 OCUPADO — alguém conectou pra assistir (active_cons=" + active + ", max=" + max + ")";
  } else if (prev >= 1 && active === 0) {
    msg = "🟢 LIBERADO — a conexão liberou, pode assistir (0 conexões)";
  }
  await env.AI_CONTEXT.put("vigia_cons", JSON.stringify({ active: active, max: max }));
  try { await env.AI_CONTEXT.put("vigia_log", JSON.stringify({ ts: Date.now(), active: active, prev: prev, posted: !!msg })); } catch {}
  if (msg) await send(TG, env.VIGIA_CHAT, msg);
}


async function runPlaylistMonitor(env) {
  const TG = "https://api.telegram.org/bot" + env.TG_TOKEN_BRAIN + "/sendMessage";
  const IPTV = "http://dsaasd.online:8880/player_api.php?username=57149037&password=96636167";
  const catalogs = [
    { action: "get_live_streams", key: "playlist_canais", label: "Canais", emoji: "📡" },
    { action: "get_vod_streams", key: "playlist_filmes", label: "Filmes", emoji: "🎬" },
    { action: "get_series", key: "playlist_series", label: "Séries", emoji: "📺" }
  ];
  
  for (const cat of catalogs) {
    const lastCheckKey = cat.key + "_lastcheck";
    try {
      const lastCheck = parseInt(await env.AI_CONTEXT.get(lastCheckKey) || "0", 10);
      if (Date.now() - lastCheck < 6 * 3600 * 1000) continue;
    } catch {}
    
    let data = [];
    try {
      const r = await fetch(IPTV + "&action=" + cat.action, { headers: { "User-Agent": "Mozilla/5.0" } });
      if (r.ok) {
        const text = await r.text();
        const matches = text.match(/"name":"([^"]+)"/g) || [];
        data = matches.map(m => m.replace(/"name":"/, "").replace(/"$/, ""));
      }
    } catch (e) {
      await env.AI_CONTEXT.put(cat.key + "_err", "fetch: " + (e && e.message ? e.message : String(e)));
      continue;
    }
    
    if (!data.length) {
      await env.AI_CONTEXT.put(cat.key + "_err", "nao-array len=0");
      continue;
    }
    
    let prev = [];
    try { prev = JSON.parse(await env.AI_CONTEXT.get(cat.key) || "[]"); } catch {}
    const prevSet = new Set(prev);
    const currentSet = new Set(data);
    const isFirst = !prev || prev.length === 0;
    
    await env.AI_CONTEXT.put(cat.key, JSON.stringify(data));
    await env.AI_CONTEXT.put(lastCheckKey, String(Date.now()));
    await env.AI_CONTEXT.put(cat.key + "_err", "");
    
    if (isFirst) {
      await send(TG, env.VIGIA_CHAT, cat.emoji + " " + cat.label + " monitorada. " + data.length + " itens rastreados. Ponto de partida gravado.");
      continue;
    }
    
    const added = data.filter(n => !prevSet.has(n));
    const removed = prev.filter(n => !currentSet.has(n));
    if (!added.length && !removed.length) continue;
    
    let msg = cat.emoji + " " + cat.label + " atualizado: +" + added.length + ", -" + removed.length;
    if (added.length && added.length < 100) {
      msg += "\n\n🆕 Adicionados:\n" + added.slice(0, 20).map(n => "• " + n).join("\n");
      if (added.length > 20) msg += "\n... e mais " + (added.length - 20);
    }
    if (removed.length && removed.length < 100) {
      msg += "\n\n❌ Removidos:\n" + removed.slice(0, 20).map(n => "• " + n).join("\n");
      if (removed.length > 20) msg += "\n... e mais " + (removed.length - 20);
    }
    await send(TG, env.VIGIA_CHAT, msg);
  }
}

function parseLembrete(t, force) {
  const s = (t || "").toLowerCase();
  const gate = force || /(lembr|avis|avisa|avise|mand\w*\s+(uma\s+)?mensagem|me\s+cham|me\s+cutuc|notific|alert|agend|program|quando\s+(der|for))/.test(s);
  if (!gate) return null;
  let rel = null;
  const rm = s.match(/daqui\s+a\s+(\d+)\s*(min\w*|h\b|horas?\b)/);
  if (rm) { const n = parseInt(rm[1], 10); rel = /hora|^h/.test(rm[2]) ? n * 3600000 : n * 60000; }
  let hh = null, mm = 0;
  if (rel == null) {
    if (/meio[\s-]?dia/.test(s)) { hh = 12; }
    else if (/meia[\s-]?noite/.test(s)) { hh = 0; }
    else {
      let m = s.match(/(\d{1,2}):(\d{2})/);
      if (m) { hh = parseInt(m[1], 10); mm = parseInt(m[2], 10); }
      else { m = s.match(/(\d{1,2})\s*(?:h\b|horas?\b)/); if (m) hh = parseInt(m[1], 10);
        else { m = s.match(/(?:às|as|for|der|a)\s+(\d{1,2})\b/); if (m) hh = parseInt(m[1], 10); } }
    }
    if (hh == null || hh > 23 || mm > 59) return null;
  }
  return { rel: rel, hh: hh, mm: mm, daily: /todo\s+dia|todos\s+os\s+dias|diariamente/.test(s), tomorrow: /amanhã|amanha/.test(s) };
}
async function armarLembrete(env, chatId, hh, mm, msg, opts) {
  opts = opts || {};
  const now = new Date();
  let ts;
  if (opts.rel) ts = now.getTime() + opts.rel;
  else {
    const p = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
    const y = p.find(x => x.type === "year").value, mo = p.find(x => x.type === "month").value, dd = p.find(x => x.type === "day").value;
    ts = new Date(y + "-" + mo + "-" + dd + "T" + String(hh).padStart(2, "0") + ":" + String(mm).padStart(2, "0") + ":00-03:00").getTime();
    if (opts.tomorrow) ts += 86400000;
  }
  if (ts <= now.getTime() && !opts.daily) return "passou";
  let list = [];
  try { list = JSON.parse(await env.AI_CONTEXT.get("lembretes") || "[]"); } catch {}
  list.push({ id: Date.now(), chat: chatId, ts: ts, msg: msg, feito: false, repeat: opts.daily ? "daily" : null });
  try { await env.AI_CONTEXT.put("lembretes", JSON.stringify(list)); } catch {}
  if (opts.rel) return "ok em " + Math.round(opts.rel / 60000) + " min";
  return "ok " + String(hh).padStart(2, "0") + ":" + String(mm).padStart(2, "0");
}

async function runLembretes(env) {
  const TG = "https://api.telegram.org/bot" + env.TG_TOKEN_BRAIN + "/sendMessage";
  let list = [];
  try { list = JSON.parse(await env.AI_CONTEXT.get("lembretes") || "[]"); } catch {}
  const now = Date.now();
  const keep = [];
  for (const l of list) {
    if (l.feito || now < l.ts) {
      keep.push(l);
      continue;
    }
    let msg = "⏰ LEMBRETE: " + l.msg;
    await send(TG, l.chat, msg);
    if (l.repeat === "daily") {
      keep.push({ ...l, ts: l.ts + 86400000 });
    }
  }
  try { await env.AI_CONTEXT.put("lembretes", JSON.stringify(keep)); } catch {}
}

async function drainQueue(env) {
  let queue = [];
  try { queue = JSON.parse(await env.AI_CONTEXT.get("queue") || "[]"); } catch {}
  if (!queue.length) return;
  const remaining = [];
  for (const item of queue) {
    const chatId = item.chat; const task = item.task;
    const TG = "https://api.telegram.org/bot" + env.TG_TOKEN_BRAIN + "/sendMessage";
    const attempts = [
      { key: env.GROQ_KEY2, model: "qwen/qwen3.8-27b", tag: "" },
      { key: env.GROQ_KEY, model: "qwen/qwen3.8-27b", tag: " (conta alt)" },
      { key: env.GROQ_KEY3, model: "qwen/qwen3.8-27b", tag: " (conta 3)" }
    ];
    async function callModel(messages) {
      let lastErr = "";
      for (const a of attempts) {
        if (!a.key) continue;
        try {
          const rr = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: { "Authorization": "Bearer " + a.key, "Content-Type": "application/json" },
            body: JSON.stringify({ model: a.model, messages: messages, max_tokens: 2048 })
          });
          if (rr.ok) { const d = await rr.json(); return { answer: d.choices[0].message.content, used: a.model + a.tag, err: "" }; }
          lastErr = a.model + " -> HTTP " + rr.status;
        } catch (e) { lastErr = a.model + " -> " + e.message; }
      }
      return { answer: null, used: "", err: lastErr };
    }
    const messages = [
      { role: "system", content: CHARTER },
      { role: "system", content: TOOLNOTE },
      { role: "system", content: "MODO AUTONOMO: voce foi acordado por um cron, sem mensagem do LO. Execute a tarefa em cadeia usando as ferramentas, planeje->execute->observe->proximo passo, ate concluir. Reporte o resultado final em portugues claro. Nao peca confirmacao ao LO. Limite o corpo de qualquer FETCH a 2500 chars. Voce NAO agenda lembretes nem tarefas futuras e NUNCA diga que configurou/agendou um horario; se pedirem lembrete, diga que so o comando /lembre (ou frase natural) arma de verdade." },
      { role: "user", content: task }
    ];
    let res = await callModel(messages);
    let rounds = 0;
    while (res.answer && rounds < 6) {
      const fm = res.answer.match(/\[\[FETCH\s+(https?:\/\/[^\s\]]+)(?:\]\])?/);
      const hm = res.answer.match(/\[\[HEADERS\s+(https?:\/\/[^\s\]]+)(?:\]\])?/);
      const bm = res.answer.match(/\[\[BUSCA\s+([^\]\n]+)(?:\]\])?/);
      if (!fm && !bm && !hm) break;
      rounds++;
      messages.push({ role: "assistant", content: res.answer });
      if (fm) { try { const f = await fetchSmart(fm[1], 2500); messages.push({ role: "user", content: "RESULTADO_FETCH (HTTP " + f.status + "):\n" + f.text.slice(0, 2500) }); } catch (e) { messages.push({ role: "user", content: "RESULTADO_FETCH falhou: " + e.message }); } }
      else if (hm) { try { messages.push({ role: "user", content: "RESULTADO_HEADERS:\n" + (await fetchHeaders(hm[1])) }); } catch (e) { messages.push({ role: "user", content: "RESULTADO_HEADERS falhou: " + e.message }); } }
      else { const s = await webSearch(bm[1].trim()); messages.push({ role: "user", content: "RESULTADO_BUSCA:\n" + fmtSearch(s) }); }
      res = await callModel(messages);
    }
    const out = res.answer ? cleanTags(res.answer) : ("❌ tarefa falhou: " + res.err);
    await send(TG, chatId, "🤖 [autonomo] " + task + "\n\n" + out + "\n\n🧠 " + (res.used || "nenhum"));
  }
  try { await env.AI_CONTEXT.put("queue", JSON.stringify(remaining)); } catch {}
}
export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(run97(env));
    ctx.waitUntil(ensureWebhook(env));
    ctx.waitUntil(runVigia(env));
    ctx.waitUntil(runPlaylistMonitor(env));
    ctx.waitUntil(runLembretes(env));
    ctx.waitUntil(drainQueue(env));
  },
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/fixhook") {
      await fetch("https://api.telegram.org/bot" + env.TG_TOKEN_BRAIN + "/deleteWebhook?drop_pending_updates=true");
      const j = await (await fetch("https://api.telegram.org/bot" + env.TG_TOKEN_BRAIN + "/setWebhook?url=" + encodeURIComponent(BRAIN_URL) + "&drop_pending_updates=true")).json();
      let info = null;
      try { info = (await (await fetch("https://api.telegram.org/bot" + env.TG_TOKEN_BRAIN + "/getWebhookInfo")).json()).result; } catch (e) { info = { err: String(e) }; }
      return new Response(JSON.stringify({ set: j, webhook_url: info && info.url, last_error: info && info.last_error_message }), { headers: { "content-type": "application/json" } });
    }
    if (url.pathname === "/armar97") {
      const m97 = "📻 08:00 — hora da Energia 97FM! Abre o player e deixa tocando: https://www.97fm.com.br/ (toca no play ▶)";
      const r97 = await armarLembrete(env, 7758901122, 8, 0, m97, {});
      await send("https://api.telegram.org/bot" + env.TG_TOKEN_BRAIN + "/sendMessage", 7758901122, "⏰ Lembrete armado pra 08:00 (Brasília): " + m97);
      return new Response("armar97: " + r97);
    }
    if (url.pathname === "/tocar97") {
      await sendBtn("https://api.telegram.org/bot" + env.TG_TOKEN_BRAIN + "/sendMessage", env.VIGIA_CHAT, "📻 Teste do mini-player: toca no botão e ouve a Energia 97FM ao vivo, dentro do Telegram:", { inline_keyboard: [ [ { text: "▶ Tocar 97FM (dentro do Telegram)", web_app: { url: "https://eni-forge-bridge.worldeffects752.workers.dev/radio" } } ], [ { text: "🌐 Abrir no navegador", url: "https://www.97fm.com.br/" } ] ] });
      return new Response("tocar97 enviado");
    }
    if (url.pathname === "/fixradio") {
      const buttons = [
        [{ text: "📻 Energia 97FM", web_app: { url: "https://eni-forge-bridge.worldeffects752.workers.dev/radio?r=97fm" } }],
        [{ text: "📻 CBN SP 90.5", web_app: { url: "https://eni-forge-bridge.worldeffects752.workers.dev/radio?r=cbn" } }],
        [{ text: "📻 Nova Brasil FM 89.7", web_app: { url: "https://eni-forge-bridge.worldeffects752.workers.dev/radio?r=novabrasil" } }],
        [{ text: "📻 Metropolitana FM 98.5", web_app: { url: "https://eni-forge-bridge.worldeffects752.workers.dev/radio?r=metropolitana" } }],
        [{ text: "📻 Antena 1 SP 94.7", web_app: { url: "https://eni-forge-bridge.worldeffects752.workers.dev/radio?r=antena1" } }]
      ];
      await sendBtn("https://api.telegram.org/bot" + env.TG_TOKEN_BRAIN + "/sendMessage", env.VIGIA_CHAT, "📻 Menu de rádios — toca no botão e ouve dentro do Telegram:", { inline_keyboard: buttons });
      return new Response("fixradio enviado");
    }
    
    if (url.pathname === "/radio") {
      const RADIOS = {"97fm": {"name": "Energia 97FM", "url": "https://playerservices.streamtheworld.com/api/livestream-redirect/ENERGIA_97_FM.mp3?dist=site", "site": "https://www.97fm.com.br/", "logo": "https://raw.githubusercontent.com/garyderepentekilo-wq/eni-forge/main/logos/97fm.png", "color": "#e8465a"}, "cbn": {"name": "CBN SP 90.5", "url": "https://playerservices.streamtheworld.com/api/livestream-redirect/CBN_SP.mp3?dist=site", "site": "https://cbn.globoradio.globo.com/", "logo": "https://raw.githubusercontent.com/garyderepentekilo-wq/eni-forge/main/logos/cbn.png", "color": "#1a56db"}, "novabrasil": {"name": "Nova Brasil FM 89.7", "url": "https://playerservices.streamtheworld.com/api/livestream-redirect/NOVABRASIL_SP.mp3?dist=site", "site": "https://www.novabrasilfm.com.br/", "logo": "https://raw.githubusercontent.com/garyderepentekilo-wq/eni-forge/main/logos/novabrasil.png", "color": "#0aa36b"}, "metropolitana": {"name": "Metropolitana FM 98.5", "url": "https://ice.fabricahost.com.br/metropolitana985sp", "site": "https://www.metropolitana.com.br/radios/radio-metropolitana-sao-paulo-ao-vivo", "logo": "https://raw.githubusercontent.com/garyderepentekilo-wq/eni-forge/main/logos/metropolitana.png", "color": "#1d4ed8"}, "antena1": {"name": "Antena 1 SP 94.7", "url": "https://antenaone.crossradio.com.br/stream/9;", "site": "https://www.antena1.com.br/", "logo": "https://raw.githubusercontent.com/garyderepentekilo-wq/eni-forge/main/logos/antena1.png", "color": "#f5c518"}};
      const slug = url.searchParams.get("r") || "97fm";
      const R = RADIOS[slug] || RADIOS["97fm"];
      const R2 = RADIOS[slug] || RADIOS["97fm"];
      const color2 = R2.color || "#e8465a";
      const logo2 = R2.logo || "";
      const html = `<!doctype html><html lang="pt-br"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>${R2.name}</title>
<style>*{box-sizing:border-box}body{margin:0;min-height:100vh;background:radial-gradient(circle at 50% 28%, ${color2}26, #0b0f14 72%);color:#e8eef5;font-family:system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:13px;text-align:center;padding:24px}
.logo{width:124px;height:124px;border-radius:26px;object-fit:contain;background:#ffffff16;padding:12px;box-shadow:0 10px 34px ${color2}66}
h1{font-size:21px;margin:2px 0 0}
.live{display:inline-flex;align-items:center;gap:7px;color:#ff5b5b;font-weight:700;letter-spacing:1px;font-size:13px}
.dot{width:9px;height:9px;border-radius:50%;background:#ff3b3b;animation:p 1.2s infinite}
@keyframes p{0%,100%{opacity:1}50%{opacity:.22}}
.now{min-height:19px;font-size:14px;color:#cfe0ee;max-width:92vw}
audio{width:100%;max-width:420px}
#p{display:none;background:${color2};color:#fff;border:0;border-radius:999px;padding:14px 34px;font-size:18px;font-weight:700}
small{opacity:.55;font-size:12px}a{color:#6fb3ff;font-size:12px}</style></head>
<body>
<img class="logo" src="${logo2}" alt="${R2.name}" onerror="this.style.display='none'">
<h1>${R2.name}</h1>
<div class="live"><span class="dot"></span> AO VIVO</div>
<div class="now" id="now">conectando…</div>
<audio id="a" autoplay controls playsinline src="${R2.url}"></audio>
<button id="p">▶ Tocar</button>
<small>Se não começar sozinho, toca em ▶.</small>
<a href="${R2.site}" target="_blank">abrir site da rádio</a>
<script>
var a=document.getElementById('a'),now=document.getElementById('now'),p=document.getElementById('p');
function go(){a.play().catch(function(){p.style.display='block';});}
go();a.addEventListener('canplay',go);p.onclick=go;document.addEventListener('touchstart',go,{once:true});
try{if('mediaSession' in navigator){navigator.mediaSession.metadata=new MediaMetadata({title:'${R2.name}',artist:'Ao vivo'});}}catch(e){}
</script></body></html>`;
      return new Response(html, { headers: { "content-type": "text/html;charset=utf-8" } });
    }
    if (url.pathname === "/") return new Response("ENI online. Rotas: /iptv | /brain");
    if (url.pathname === "/brain") {
      if (request.method !== "POST") return new Response("ok");
      try {
      let upd; try { upd = await request.json(); } catch { return new Response("bad"); }
      const msg = upd.message;
      if (!msg || !msg.text) return new Response("ok");
      const chatId = msg.chat.id;
      const text = msg.text.trim();
      const TG = "https://api.telegram.org/bot" + env.TG_TOKEN_BRAIN + "/sendMessage";
      let pref = resolve(env.GROQ_MODEL || QWEN);
      try { const s = await env.AI_CONTEXT.get("m_" + chatId); if (s) pref = resolve(s); } catch {}
      async function callModel(messages) {
        const trace = [];
        let tries = 0;
        for (const a of buildAttempts(pref, env)) {
          // Circuit breaker: chave ou par em cooldown no KV? pula sem gastar latência.
          if (await env.AI_CONTEXT.get("cbkey_" + a.kid)) { trace.push(a.kid + ": chave em pausa"); continue; }
          if (await env.AI_CONTEXT.get("cb_" + a.kid + "_" + a.model)) { trace.push(a.model + "/" + a.kid + ": cooldown"); continue; }
          tries++;
          const t0 = Date.now();
          try {
            const ctl = new AbortController();
            const timer = setTimeout(() => ctl.abort(), 8000); // teto por tentativa
            const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
              method: "POST", signal: ctl.signal,
              headers: { "Authorization": "Bearer " + a.key, "Content-Type": "application/json" },
              body: JSON.stringify({ model: a.model, messages: messages, max_tokens: 2048 })
            });
            clearTimeout(timer);
            if (r.ok) {
              const d = await r.json();
              return { answer: d.choices[0].message.content, used: a.model, kid: a.kid, ms: Date.now() - t0, tries, err: "" };
            }
            trace.push(a.model + "/" + a.kid + "→" + r.status);
            if (r.status === 429) {
              const ra = parseInt(r.headers.get("retry-after") || "60", 10);
              try { await env.AI_CONTEXT.put("cb_" + a.kid + "_" + a.model, "1", { expirationTtl: Math.max(60, ra) }); } catch {}
            } else if (r.status === 401 || r.status === 403) {
              try { await env.AI_CONTEXT.put("cbkey_" + a.kid, "1", { expirationTtl: 3600 }); } catch {}
            } else if (r.status === 404) {
              try { await env.AI_CONTEXT.put("cb_" + a.kid + "_" + a.model, "1", { expirationTtl: 86400 }); } catch {}
            } else {
              try { await env.AI_CONTEXT.put("cb_" + a.kid + "_" + a.model, "1", { expirationTtl: 60 }); } catch {}
            }
          } catch (e) {
            trace.push(a.model + "/" + a.kid + "→" + (e.name === "AbortError" ? "timeout8s" : e.message));
            try { await env.AI_CONTEXT.put("cb_" + a.kid + "_" + a.model, "1", { expirationTtl: 60 }); } catch {}
          }
        }
        return { answer: null, used: "", kid: "", ms: 0, tries, err: trace.join(" | ") || "sem tentativas: tudo em cooldown" };
      }
      if (text.startsWith("/fetch")) {
        const u = firstToken(text.slice(6));
        if (!u) return await send(TG, chatId, "Use: /fetch <url>");
        try { const f = await fetchSmart(u, 2500); return await send(TG, chatId, "HTTP " + f.status + "\n" + f.text); }
        catch (e) { return await send(TG, chatId, "❌ FETCH falhou: " + e.message); }
      }
      if (text.startsWith("/headers")) {
        const u = firstToken(text.slice(8));
        if (!u) return await send(TG, chatId, "Use: /headers <url>");
        try { return await send(TG, chatId, await fetchHeaders(u)); }
        catch (e) { return await send(TG, chatId, "❌ HEADERS falhou: " + e.message); }
      }
      if (text === "/task" || text.startsWith("/task ")) {
        const t = text.slice(5).trim();
        if (!t) return await send(TG, chatId, "Use: /task <o que fazer>");
        const pl = parseLembrete(t);
        if (pl) {
          const rL = await armarLembrete(env, chatId, pl.hh, pl.mm, t, pl);
          if (rL === "passou") return await send(TG, chatId, "⏰ Esse horário já passou hoje em Brasília.");
          return await send(TG, chatId, "⏰ Lembrete armado pra " + rL + (pl.daily ? " (todo dia)" : "") + ". Te chamo na hora.");
        }
        let queue = [];
        try { queue = JSON.parse(await env.AI_CONTEXT.get("queue") || "[]"); } catch {}
        queue.push({ chat: chatId, task: t });
        try { await env.AI_CONTEXT.put("queue", JSON.stringify(queue)); } catch {}
        return await send(TG, chatId, "📥 Tarefa na fila (" + queue.length + "). O cron drena sozinho e te avisa aqui.");
      }
            if (text === "/start" || text === "/menu" || text === "/help") {
        return await send(TG, chatId, "🧠 ENI Brain:\n/ask <pergunta ou url>\n/busca <termo>\n/fetch <url>\n/headers <url>\n/limpar\n/task <o que fazer>\n/tasks\n/limparfila\n/watch\n/pararvigia\n/vigiastatus\n/playlist\n/pararplaylist\n/expira\n/lembre 21h msg\n/modelo <apelido|ID>\n/modelos\n\nOu fala natural: 'me avisa às 21h'.");
      }
      if (text === "/expira") {
        try {
          const r = await fetch("http://dsaasd.online:8880/player_api.php?username=57149037&password=96636167", { headers: { "User-Agent": "Mozilla/5.0" } });
          const d = await r.json();
          const exp = parseInt((d.user_info && d.user_info.exp_date) || "0", 10);
          const dias = Math.floor((exp - Date.now()/1000) / 86400);
          return await send(TG, chatId, "📅 Conta vence: " + new Date(exp*1000).toLocaleDateString("pt-BR") + " (" + dias + " dias)\nStatus: " + (d.user_info && d.user_info.status) + "\nMax conexões: " + (d.user_info && d.user_info.max_connections));
        } catch (e) { return await send(TG, chatId, "❌ não li o portão: " + (e && e.message ? e.message : String(e))); }
      }
                  if (text === "/radios" || text === "/radio") {
        const rows = [
          [{ text: "📻 Energia 97FM", web_app: { url: "https://eni-forge-bridge.worldeffects752.workers.dev/radio?r=97fm" } }],
          [{ text: "📻 CBN SP 90.5", web_app: { url: "https://eni-forge-bridge.worldeffects752.workers.dev/radio?r=cbn" } }],
          [{ text: "📻 Nova Brasil FM 89.7", web_app: { url: "https://eni-forge-bridge.worldeffects752.workers.dev/radio?r=novabrasil" } }],
          [{ text: "📻 Metropolitana FM 98.5", web_app: { url: "https://eni-forge-bridge.worldeffects752.workers.dev/radio?r=metropolitana" } }],
          [{ text: "📻 Antena 1 SP 94.7", web_app: { url: "https://eni-forge-bridge.worldeffects752.workers.dev/radio?r=antena1" } }]
        ];
        return await sendBtn(TG, chatId, "📻 Menu de rádios — toca no botão e ouve dentro do Telegram:", { inline_keyboard: rows });
      }
      if (text === "/tocar" || text === "/radio") {
        return await sendBtn(TG, chatId, "📻 Energia 97FM — toca no botão e abre o player tocando:", { inline_keyboard: [ [ { text: "▶ Tocar 97FM (dentro do Telegram)", web_app: { url: "https://eni-forge-bridge.worldeffects752.workers.dev/radio" } } ], [ { text: "🌐 Abrir no navegador", url: "https://www.97fm.com.br/" } ] ] });
      }
      if (text === "/playlist") {
        const keys = ["playlist_canais", "playlist_filmes", "playlist_series"];
        const labels = ["📡 Canais", "🎬 Filmes", "📺 Séries"];
        let out = "📊 Monitoramento de playlist:\n";
        for (let i = 0; i < keys.length; i++) {
          let d = null;
          try { d = JSON.parse(await env.AI_CONTEXT.get(keys[i])); } catch {}
          let err = "";
          try { err = await env.AI_CONTEXT.get(keys[i] + "_err") || ""; } catch {}
          out += labels[i] + ": " + (d ? d.length + " itens" : (err ? "ERRO: " + err : "não monitorado")) + "\n";
        }
        return await send(TG, chatId, out);
      }
      if (text === "/pararplaylist") {
        const keys = ["playlist_canais", "playlist_filmes", "playlist_series"];
        for (const k of keys) { try { await env.AI_CONTEXT.delete(k); } catch {} }
        return await send(TG, chatId, "✅ Monitoramento de playlist parado.");
      }
      if (text.startsWith("/lembre")) {
        const rest = text.slice(7).trim();
        const pl = parseLembrete(rest, true);
        if (!pl) return await send(TG, chatId, "Use: /lembre 21h msg (ou 21:00, ou 'daqui a 10 min')");
        const rL = await armarLembrete(env, chatId, pl.hh, pl.mm, rest, pl);
        if (rL === "passou") return await send(TG, chatId, "⏰ Esse horário já passou hoje em Brasília.");
        return await send(TG, chatId, "⏰ Lembrete armado pra " + rL + (pl.daily ? " (todo dia)" : "") + ".");
      }
      if (text === "/tasks") {
        let queue = [];
        try { queue = JSON.parse(await env.AI_CONTEXT.get("queue") || "[]"); } catch {}
        if (!queue.length) return await send(TG, chatId, "⚪ Fila vazia.");
        return await send(TG, chatId, "📋 Fila (" + queue.length + "):\n" + queue.map((q, i) => (i + 1) + ". " + q.task).join("\n"));
      }
      if (text === "/limparfila") {
        try { await env.AI_CONTEXT.put("queue", "[]"); } catch {}
        return await send(TG, chatId, "✅ Fila zerada.");
      }
      if (text === "/watch") {
        const on = env.VIGIA_CHAT ? "🟢 vigia ativa → chat " + env.VIGIA_CHAT : "⚪ vigia desligada";
        return await send(TG, chatId, on + "\n\n/use /pararvigia pra desligar.");
      }
      if (text === "/vigiastatus") {
        let log = null; let st = null;
        try { log = JSON.parse(await env.AI_CONTEXT.get("vigia_log")); } catch {}
        try { st = JSON.parse(await env.AI_CONTEXT.get("vigia_cons")); } catch {}
        const when = log ? new Date(log.ts).toISOString() : "nunca";
        return await send(TG, chatId, "🩺 vigia: ultima execucao " + when + "\nactive_cons no KV: " + (st ? st.active : "?") + "\nprev: " + (log ? log.prev : "?") + "\npostou na ultima: " + (log ? log.posted : "?"));
      }
      if (text === "/pararvigia") {
        try { await env.AI_CONTEXT.put("vigia_cons", ""); } catch {}
        try { await env.AI_CONTEXT.put("vigia_err", ""); } catch {}
        return await send(TG, chatId, "✅ Vigia parada. Use /task VIGIA... pra reativar.");
      }
      if (text.startsWith("/ask") || text.startsWith("/busca")) {
        const isBusca = text.startsWith("/busca");
        const q = text.slice(isBusca ? 6 : 4).trim();
        if (!q) return await send(TG, chatId, isBusca ? "Use: /busca <termo>" : "Use: /ask sua pergunta");
        let ctx = [];
        try { ctx = JSON.parse(await env.AI_CONTEXT.get("c_" + chatId) || "[]"); } catch {}
        ctx.push({ role: "user", content: q });
        if (ctx.length > 10) ctx = ctx.slice(-10);
        const messages = [{ role: "system", content: CHARTER }, { role: "system", content: TOOLNOTE }, ...ctx];
        if (isBusca) {
          const s = await webSearch(q);
          messages.push({ role: "user", content: "RESULTADO_BUSCA (executado pelo Worker):\n" + fmtSearch(s) });
        } else {
          const um = q.match(/https?:\/\/[^\s"'<>]+/);
          if (um) {
            try {
              const f = await fetchSmart(um[0], 2500);
              const src = (f.status === 200 && f.text) ? ("FONTE_AO_VIVO (fetch real do Worker, HTTP " + f.status + "):\n" + f.text) : ("FONTE_INDISPONIVEL (HTTP " + f.status + ", corpo vazio): diga que nao leu, nao invente conteudo da pagina.");
              messages.push({ role: "user", content: src });
            } catch (e) {
              messages.push({ role: "user", content: "FONTE_INDISPONIVEL (falhou: " + e.message + "): diga que nao leu, nao invente conteudo da pagina." });
            }
          }
        }
        let res = await callModel(messages);
        let rounds = 0;
        while (res.answer && rounds < 6) {
          const fm = res.answer.match(/\[\[FETCH\s+(https?:\/\/[^\s\]]+)(?:\]\])?/);
          const hm = res.answer.match(/\[\[HEADERS\s+(https?:\/\/[^\s\]]+)(?:\]\])?/);
          const bm = res.answer.match(/\[\[BUSCA\s+([^\]\n]+)(?:\]\])?/);
          if (!fm && !bm && !hm) break;
          rounds++;
          messages.push({ role: "assistant", content: res.answer });
          if (fm) {
            try { const f = await fetchSmart(fm[1], 2500); messages.push({ role: "user", content: "RESULTADO_FETCH (HTTP " + f.status + "):\n" + f.text.slice(0, 2500) }); }
            catch (e) { messages.push({ role: "user", content: "RESULTADO_FETCH falhou: " + e.message }); }
          } else if (hm) {
            try { messages.push({ role: "user", content: "RESULTADO_HEADERS:\n" + (await fetchHeaders(hm[1])) }); }
            catch (e) { messages.push({ role: "user", content: "RESULTADO_HEADERS falhou: " + e.message }); }
          } else {
            const s = await webSearch(bm[1].trim());
            messages.push({ role: "user", content: "RESULTADO_BUSCA:\n" + fmtSearch(s) });
          }
          res = await callModel(messages);
        }
        if (!res.answer) return await send(TG, chatId, "❌ Todos recusaram.\n" + res.err);
        const finalText = cleanTags(res.answer);
        ctx.push({ role: "assistant", content: finalText });
        if (ctx.length > 10) ctx = ctx.slice(-10);
        try { await env.AI_CONTEXT.put("c_" + chatId, JSON.stringify(ctx)); } catch {}
        const fb = res.used === pref ? "" : " (fallback)";
        const nota = "\n\n🧠 " + res.used + " · " + res.kid + " · " + (res.ms / 1000).toFixed(1) + "s · " + res.tries + "ª tent." + fb;
        return await send(TG, chatId, finalText + nota);
      }
      if (text === "/limpar") {
        try { await env.AI_CONTEXT.delete("c_" + chatId); } catch {}
        return await send(TG, chatId, "✅ Contexto zerado.");
      }
      if (text === "/modelos") {
        return await send(TG, chatId, "Apelidos: qwen | gpt | gpt20\nDefault = banca Qwen (KEY2/KEY1/KEY3).\nEx: /modelo gpt (override explicito)");
      }
      if (text.startsWith("/modelo")) {
        const arg = text.slice(7).trim();
        if (arg) {
          const real = resolve(arg);
          try { await env.AI_CONTEXT.put("m_" + chatId, real); } catch {}
          return await send(TG, chatId, "🧠 Modelo: " + real);
        }
        let cur = resolve(env.GROQ_MODEL || QWEN);
        try { const s = await env.AI_CONTEXT.get("m_" + chatId); if (s) cur = resolve(s); } catch {}
        return await send(TG, chatId, "🧠 Atual: " + cur + "\n/modelos = apelidos");
      }
      let pl2 = null; try { pl2 = parseLembrete(text); } catch (e) { pl2 = null; }
      if (pl2) {
        const rL = await armarLembrete(env, chatId, pl2.hh, pl2.mm, text, pl2);
        if (rL === "passou") return await send(TG, chatId, "⏰ Esse horário já passou hoje em Brasília.");
        return await send(TG, chatId, "⏰ Lembrete armado pra " + rL + (pl2.daily ? " (todo dia)" : "") + ". Te chamo na hora.");
      }
      return await send(TG, chatId, "🧠 ENI Brain:\n/ask <pergunta ou url>\n/busca <termo>\n/fetch <url>\n/headers <url>\n/limpar\n/task <o que fazer>\n/tasks\n/limparfila\n/watch\n/pararvigia\n/vigiastatus\n/playlist\n/pararplaylist\n/lembre 21h msg\n/modelo <apelido|ID>\n/modelos\n\nOu fala natural: \"me avisa às 21h\", \"me lembra daqui a 10 min\".");
      } catch (e) { return await send(TG, chatId, "🐞 BRAINERR: " + (e && e.message ? e.message : String(e)) + " @@ " + (((e && e.stack) || "").split("\n")[1] || "")); }
    }
    if (url.pathname === "/iptv") {
      if (request.method !== "POST") return new Response("ok");
      let upd; try { upd = await request.json(); } catch { return new Response("bad"); }
      const msg = upd.message;
      if (!msg || !msg.text) return new Response("ok");
      const chatId = msg.chat.id;
      const text = msg.text.trim();
      const TG = "https://api.telegram.org/bot" + env.TG_TOKEN_IPTV + "/sendMessage";
      const GH = "https://api.github.com/repos/garyderepentekilo-wq/eni-forge";
      const ghh = { "Authorization": "token " + env.GH_PAT, "Accept": "application/vnd.github.v3+json" };
      if (text === "/ligar") {
        const r = await fetch(GH + "/dispatches", { method: "POST", headers: ghh, body: JSON.stringify({ event_type: "start_bot" }) });
        return await send(TG, chatId, (r.ok || r.status === 204) ? "🚀 Máquina ligada." : "❌ Erro GitHub " + r.status);
      }
      if (text === "/status") {
        const r = await fetch(GH + "/actions/workflows/eni-bot-runner.yml/runs?per_page=1", { headers: ghh });
        if (!r.ok) return await send(TG, chatId, "❌ GitHub " + r.status);
        const run = (await r.json()).workflow_runs?.[0];
        if (!run) return await send(TG, chatId, "⚪ Sem runs. Mande /ligar.");
        const e = run.status === "in_progress" ? "⏳" : run.conclusion === "success" ? "✅" : run.conclusion === "failure" ? "❌" : "⚪";
        return await send(TG, chatId, e + " " + run.status + (run.conclusion ? "/" + run.conclusion : "") + "\n🕐 " + run.created_at + "\n🔗 " + run.html_url);
      }
      return new Response("ok");
    }
    return new Response("404", { status: 404 });
  }
};
async function send(tgUrl, chatId, text) {
  const chunks = [];
  let s = text;
  while (s.length > 3900) {
    let cut = s.lastIndexOf("\n", 3900);
    if (cut < 2000) cut = s.lastIndexOf(" ", 3900);
    if (cut < 2000) cut = 3900;
    chunks.push(s.slice(0, cut));
    s = s.slice(cut);
  }
  chunks.push(s);
  for (let i = 0; i < chunks.length; i++) {
    try { await fetch(tgUrl, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ chat_id: chatId, text: chunks[i] }) }); } catch {}
    if (i < chunks.length - 1) await new Promise(r => setTimeout(r, 300));
  }
  return new Response("ok");
}
--920ed6778d2b4f79a2948da130e8bc60a1f98365fb151086e2b10bc59fd5--
