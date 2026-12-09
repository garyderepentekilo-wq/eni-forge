// ============================================
// WORKER ISOLADO: ORACULO DE BOLSO (Kimi K3.1 Pro)
// ============================================

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === "/health") {
      return new Response(JSON.stringify({ status: "ok", model: "kimi-k3.1-pro" }), {
        headers: { "Content-Type": "application/json" }
      });
    }
    if (url.pathname === "/webhook" && request.method === "POST") {
      try {
        const update = await request.json();
        await handleTelegramUpdate(update, env);
        return new Response("OK", { status: 200 });
      } catch (error) {
        console.error("Webhook error:", error);
        return new Response("Error", { status: 500 });
      }
    }
    return new Response("Not Found", { status: 404 });
  }
};

async function handleTelegramUpdate(update, env) {
  if (!update.message) return;
  const chatId = update.message.chat.id;
  const message = update.message;
  
  if (String(chatId) !== "7758901122") {
    await sendTelegramMessage(chatId, "Acesso negado.", env.TELEGRAM_BOT_TOKEN);
    return;
  }
  
  const isOracleCommand = message.text && message.text.startsWith("/oracle");
  const isDocument = message.document;
  const hasUrl = message.entities && message.entities.some(e => e.type === "url" || e.type === "text_link");
  
  if (isOracleCommand || isDocument || hasUrl) {
    await handleOracleDocument(update, env);
  } else if (message.text === "/start" || message.text === "/help") {
    await sendTelegramMessage(chatId, getHelpMessage(), env.TELEGRAM_BOT_TOKEN);
  }
}

async function handleOracleDocument(update, env) {
  const chatId = update.message.chat.id;
  const message = update.message;
  let content = "";
  let contentType = "";
  
  try {
    if (message.document) {
      contentType = "document";
      const fileId = message.document.file_id;
      const fileName = message.document.file_name || "documento";
      await sendTelegramMessage(chatId, "Baixando arquivo...", env.TELEGRAM_BOT_TOKEN);
      const fileUrl = await getTelegramFileUrl(fileId, env.TELEGRAM_BOT_TOKEN);
      content = await extractDocumentContent(fileUrl, fileName);
    } else if (message.text && message.text.startsWith("/oracle")) {
      contentType = "text";
      content = message.text.replace("/oracle", "").trim();
      if (!content) {
        await sendTelegramMessage(chatId, "Uso: /oracle [texto]", env.TELEGRAM_BOT_TOKEN);
        return;
      }
    } else if (message.entities) {
      const urlEntity = message.entities.find(e => e.type === "url" || e.type === "text_link");
      if (urlEntity) {
        contentType = "url";
        const url = message.text.substring(urlEntity.offset, urlEntity.offset + urlEntity.length);
        await sendTelegramMessage(chatId, "Extraindo URL...", env.TELEGRAM_BOT_TOKEN);
        content = await fetchAndExtractUrl(url);
      }
    }
    
    if (!content || content.length < 50) {
      await sendTelegramMessage(chatId, "Conteudo insuficiente.", env.TELEGRAM_BOT_TOKEN);
      return;
    }
    
    if (content.length > 800000) content = content.substring(0, 800000) + "\n[TRUNCADO]";
    
    await sendTelegramMessage(chatId, "Processando...", env.TELEGRAM_BOT_TOKEN);
    const analysis = await analyzeWithKimi(content, contentType, env.KIMI_API_KEY);
    const formattedResponse = formatOracleResponse(analysis, contentType);
    
    if (formattedResponse.length > 4000) {
      const chunks = splitMessage(formattedResponse, 4000);
      for (const chunk of chunks) {
        await sendTelegramMessage(chatId, chunk, env.TELEGRAM_BOT_TOKEN);
        await new Promise(r => setTimeout(r, 500));
      }
    } else {
      await sendTelegramMessage(chatId, formattedResponse, env.TELEGRAM_BOT_TOKEN);
    }
  } catch (error) {
    console.error("Oracle error:", error);
    await sendTelegramMessage(chatId, "Erro: " + error.message, env.TELEGRAM_BOT_TOKEN);
  }
}

async function getTelegramFileUrl(fileId, botToken) {
  const response = await fetch("https://api.telegram.org/bot" + botToken + "/getFile?file_id=" + fileId);
  const data = await response.json();
  if (!data.ok) throw new Error("Falha ao obter arquivo");
  return "https://api.telegram.org/file/bot" + botToken + "/" + data.result.file_path;
}

async function extractDocumentContent(fileUrl, fileName) {
  const response = await fetch(fileUrl);
  if (fileName.endsWith(".pdf")) {
    const buffer = await response.arrayBuffer();
    const decoder = new TextDecoder('utf-8');
    return decoder.decode(buffer).replace(/[\x00-\x09\x0B-\x0C\x0E-\x1F]/g, '').trim();
  } else if (/\.(txt|md|js|py|json|yaml|yml)$/.test(fileName)) {
    return await response.text();
  } else {
    throw new Error("Tipo nao suportado: " + fileName);
  }
}

async function fetchAndExtractUrl(url) {
  const response = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!response.ok) throw new Error("HTTP " + response.status);
  const html = await response.text();
  return html.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '').replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

async function analyzeWithKimi(content, contentType, apiKey) {
  const response = await fetch("https://api.moonshot.ai/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": "Bearer " + apiKey },
    body: JSON.stringify({
      model: "kimi-k3.1-pro",
      messages: [
        { role: "system", content: "Voce e o ORACULO. Analise o conteudo, identifique 3-5 pontos criticos, extraia acoes executaveis e resuma sem floreios." },
        { role: "user", content: "Analise este " + contentType + ":\n\n" + content }
      ],
      max_tokens: 4096,
      temperature: 0.3
    })
  });
  if (!response.ok) throw new Error("Kimi API: " + await response.text());
  const data = await response.json();
  return data.choices[0].message.content;
}

function formatOracleResponse(analysis, contentType) {
  const typeLabel = { document: "Documento", text: "Texto", url: "URL" };
  return typeLabel[contentType] + " Analisado\n\n" + analysis + "\n\n---\nOraculo K3.1 Pro";
}

async function sendTelegramMessage(chatId, text, botToken) {
  await fetch("https://api.telegram.org/bot" + botToken + "/sendMessage", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text: text, parse_mode: "Markdown" })
  });
}

function splitMessage(text, maxLength) {
  const chunks = [];
  let current = "";
  for (const line of text.split('\n')) {
    if (current.length + line.length + 1 > maxLength) {
      chunks.push(current);
      current = line;
    } else {
      current += (current ? '\n' : '') + line;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

function getHelpMessage() {
  return "*ORACULO DE BOLSO*\n\nComandos:\n/oracle [texto]\nEnviar PDF/TXT\nEnviar URL\n\nPowered by Kimi K3.1 Pro";
}
