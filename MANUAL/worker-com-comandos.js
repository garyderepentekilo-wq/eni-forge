export default {
  async fetch(request, env) {
    if (request.method !== 'POST') {
      return new Response('Method not allowed', { status: 405 });
    }

    try {
      const payload = await request.json();
      const message = payload?.message?.text?.trim().toLowerCase() || '';

      // /status -> consulta ultima run
      if (message === '/status') {
        const runsResp = await fetch(
          'https://api.github.com/repos/garyderepentekilo-wq/eni-forge/actions/runs?per_page=1',
          {
            headers: {
              'Accept': 'application/vnd.github.v3+json',
              'Authorization': `token ${env.GITHUB_PAT}`,
              'User-Agent': 'eni-forge-bridge'
            }
          }
        );
        const runsData = await runsResp.json();
        const run = runsData.workflow_runs?.[0];

        let statusText = 'Nenhuma run encontrada.';
        if (run) {
          const emoji = run.conclusion === 'success' ? '✅' : run.conclusion === 'failure' ? '❌' : '⏳';
          statusText = `${emoji} *Status:* ${run.status}${run.conclusion ? ' / ' + run.conclusion : ''}\n🕐 *Criado:* ${run.created_at}\n🔗 *Evento:* ${run.event}\n📎 ${run.html_url}`;
        }

        await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: payload.message.chat.id,
            text: statusText,
            parse_mode: 'Markdown'
          })
        });

        return new Response('ok', { status: 200 });
      }

      // /run ou qualquer outra mensagem -> dispara o workflow
      const githubResponse = await fetch(
        'https://api.github.com/repos/garyderepentekilo-wq/eni-forge/dispatches',
        {
          method: 'POST',
          headers: {
            'Accept': 'application/vnd.github.v3+json',
            'Authorization': `token ${env.GITHUB_PAT}`,
            'Content-Type': 'application/json',
            'User-Agent': 'eni-forge-bridge'
          },
          body: JSON.stringify({
            event_type: 'start_bot',
            client_payload: {
              source: 'telegram',
              command: message,
              timestamp: new Date().toISOString()
            }
          })
        }
      );

      if (githubResponse.status === 204) {
        await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: payload.message.chat.id,
            text: '🚀 *Workflow disparado.*\nA máquina está subindo.',
            parse_mode: 'Markdown'
          })
        });

        return new Response(JSON.stringify({ status: 'success' }), {
          headers: { 'Content-Type': 'application/json' }
        });
      } else {
        const errorText = await githubResponse.text();
        return new Response(JSON.stringify({ status: 'error', details: errorText }), {
          status: 500,
          headers: { 'Content-Type': 'application/json' }
        });
      }
    } catch (error) {
      return new Response(JSON.stringify({ status: 'error', details: error.message }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      });
    }
  }
};
