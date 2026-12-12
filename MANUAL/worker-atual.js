const GITHUB_PAT = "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";
const GH_USER = "garyderepentekilo-wq";
const GH_REPO = "eni-forge";
const TG_TOKEN = "9154911197:AAEuWE1JwhWSVGeQYQhpTnYAByB9hoXlTu8";

addEventListener('fetch', event => {
  event.respondWith(handleRequest(event.request))
})

async function sendTelegram(chatId, text) {
  await fetch(`https://api.telegram.org/bot${TG_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text: text })
  });
}

async function handleRequest(request) {
  if (request.method !== 'POST') {
    return new Response('Worker ativo. Aguardando /ligar ou /status via Telegram webhook.', { status: 200 });
  }
  try {
    const update = await request.json();
    const msg = update.message || update.channel_post;
    if (!msg || !msg.text) return new Response('OK', { status: 200 });
    
    const chatId = msg.chat.id;
    const text = msg.text.trim();
    
    if (text === '/ligar') {
      const res = await fetch(`https://api.github.com/repos/${GH_USER}/${GH_REPO}/dispatches`, {
        method: 'POST',
        headers: {
          'Authorization': 'token ' + GITHUB_PAT,
          'Accept': 'application/vnd.github.v3+json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ event_type: 'start_bot' })
      });
      if (res.ok || res.status === 204) {
        await sendTelegram(chatId, '🚀 Maquina ligada. Bot assume em instantes.');
        return new Response('OK', { status: 200 });
      }
      await sendTelegram(chatId, '❌ Erro GitHub: ' + res.status);
      return new Response('Erro GitHub: ' + res.status, { status: 500 });
    }
    
    if (text === '/status') {
      const runsRes = await fetch(`https://api.github.com/repos/${GH_USER}/${GH_REPO}/actions/workflows/eni-bot-runner.yml/runs?per_page=1`, {
        headers: {
          'Authorization': 'token ' + GITHUB_PAT,
          'Accept': 'application/vnd.github.v3+json'
        }
      });
      
      if (!runsRes.ok) {
        await sendTelegram(chatId, '❌ Erro ao consultar GitHub: ' + runsRes.status);
        return new Response('Erro', { status: 500 });
      }
      
      const runsData = await runsRes.json();
      const run = runsData.workflow_runs && runsData.workflow_runs[0];
      
      if (!run) {
        await sendTelegram(chatId, '⚪ Nenhuma run encontrada. Mande /ligar para iniciar.');
        return new Response('OK', { status: 200 });
      }
      
      const emoji = run.status === 'in_progress' ? '⏳' : run.conclusion === 'success' ? '✅' : run.conclusion === 'failure' ? '❌' : '⚪';
      const statusText = `${emoji} Status: ${run.status}${run.conclusion ? ' / ' + run.conclusion : ''}\n🕐 Criado: ${run.created_at}\n🔗 Evento: ${run.event}\n📎 ${run.html_url}`;
      
      await sendTelegram(chatId, statusText);
      return new Response('OK', { status: 200 });
    }
  } catch(e) {
    return new Response('Erro: ' + e.message, { status: 400 });
  }
  return new Response('OK', { status: 200 });
}
