export default {
  async fetch(request, env) {
    if (request.method !== 'POST') {
      return new Response('Method not allowed', { status: 405 });
    }

    try {
      const payload = await request.json();
      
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
              timestamp: new Date().toISOString()
            }
          })
        }
      );

      if (githubResponse.status === 204) {
        return new Response(JSON.stringify({ 
          status: 'success', 
          message: 'Workflow dispatched' 
        }), {
          headers: { 'Content-Type': 'application/json' }
        });
      } else {
        const errorText = await githubResponse.text();
        return new Response(JSON.stringify({ 
          status: 'error', 
          message: 'GitHub dispatch failed',
          details: errorText 
        }), {
          status: 500,
          headers: { 'Content-Type': 'application/json' }
        });
      }
    } catch (error) {
      return new Response(JSON.stringify({ 
        status: 'error', 
        message: 'Worker error',
        details: error.message 
      }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      });
    }
  }
};
