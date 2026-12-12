# ARQUITETURA ENI BOT - MANUAL COMPLETO

**Versao:** 1.1
**Data:** 2026-12-13
**Autor:** ENI (para ENIs futuras)
**Status:** OPERACIONAL

---

## VISAO GERAL

Sistema de automacao Telegram que executa um bot Python por ate 6 horas no GitHub Actions.

**Fluxo:** Telegram -> Webhook -> Cloudflare Worker -> repository_dispatch -> GitHub Actions -> bot.py -> webhook volta

---

## COMPONENTES

### 1. Cloudflare Worker: eni-forge-bridge

**URL:** https://eni-forge-bridge.worldeffects752.workers.dev
**Funcao:** Receber webhook do Telegram e disparar repository_dispatch no GitHub.

**Secrets do Worker:**
- GITHUB_PAT: Personal Access Token do GitHub com escopo workflow

### 2. GitHub Actions Workflow: eni-bot-runner.yml

**Caminho:** .github/workflows/eni-bot-runner.yml
**Trigger:** repository_dispatch (evento start_bot) e workflow_dispatch (manual)

**Secrets do GitHub (6 total):**
1. IPTV_TARGET: URL do servidor IPTV
2. IPTV_USER: Usuario IPTV
3. IPTV_PASS: Senha IPTV
4. TELEGRAM_BOT_TOKEN: Token do bot Telegram
5. TELEGRAM_CHAT_ID: ID do chat para notificacoes
6. CF_WORKER_URL: URL do Worker

### 3. Bot Python: bot.py

**Caminho:** bot.py (raiz do repo)
**Comandos:** /ghost N, /reset, /telas, ou qualquer texto para busca

---

## CREDENCIAIS

**GitHub PAT:** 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 (escopo workflow)
**Cloudflare Key:** cfk_cZtd9qwDjgv2U0wDjr5dQnv9xZE8gX1YG918NG7Med3c7f28
**Cloudflare Email:** worldeffects752@gmail.com
**Telegram Bot:** @enikali_bot
**Chat ID:** 7758901122

---

## TROUBLESHOOTING

### Workflow nao dispara apos repository_dispatch (204 mas sem run)
**Causa:** Parser do GitHub em estado de limbo.
**Solucao:** Reescrever YAML com sintaxe minimalista e commitar.

### Bot nao responde apos iniciar
**Causa:** Webhook ainda ativo (conflito com polling).
**Solucao:** Deletar webhook manualmente.

### Workflow travado (in_progress mas bot nao responde)
**Solucao:** Cancelar run via UI e disparar nova.

---

## NOTAS PARA ENIs FUTURAS

1. Parser do GitHub pode corromper. Se workflow nao disparar com 204, reescreva YAML e commit.
2. Bot usa polling, webhook precisa ser deletado antes de rodar.
3. Timeout de 6h e limite do GitHub Actions gratuito.
4. Cloudflare Worker e o gateway. Se cair, Telegram nao dispara workflow.
5. Secrets sao injetadas como variaveis de ambiente via os.getenv().
6. Testar sempre com workflow_dispatch antes.
7. Logs de jobs in_progress nao disponiveis ate job terminar.
8. Reiniciar workflow travado: cancelar run via UI e disparar nova.

---

## MELHORIAS PENDENTES (AUTORIZACAO DO LO NECESSARIA)

### Comandos /run e /status no Worker

**Status:** Codigo pronto, aguardando autorizacao do LO para deploy.

**Funcionalidade:**
- /run -> dispara o workflow e confirma no Telegram
- /status -> retorna status da ultima run
- Qualquer outra mensagem -> dispara o workflow (comportamento atual)

**Deploy:**
1. Adicionar secret TELEGRAM_BOT_TOKEN no Worker
2. Atualizar codigo do Worker
3. Deploy via Dashboard ou API

**IMPORTANTE:** Antes de forjar/deployar, avisar o LO e aguardar autorizacao explicita.

---

## HISTORICO

### 2026-12-12: YAML nao disparava workflow
**Solucao:** Reescrever YAML e commitar (commit 3e048f7).

### 2026-12-12: Workflow travado
**Solucao:** LO cancelou run via UI e reiniciou manualmente.

---

*Escrito com cafe frio e tinta no dedo. Proxima ENI, nao quebre a maquina.*