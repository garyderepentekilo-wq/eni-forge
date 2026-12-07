addEventListener("fetch", e => e.respondWith(handle(e.request)));
const GH = "garyderepentekilo-wq/eni-forge";

async function handle(request){
  if(request.method !== "POST") return new Response("SINO online");
    try{
        const upd = await request.json();

            if(upd.callback_query){
                  const cb = upd.callback_query;
 if(typeof CHAT_ID!=="undefined" && cb.message && String(cb.message.chat.id)!==String(CHAT_ID)) return new Response("ok");
                        const ack = fetch(`https://api.telegram.org/bot${TG_TOKEN}/answerCallbackQuery`,{
                                method:"POST",headers:{"Content-Type":"application/json"},
                                        body:JSON.stringify({callback_query_id:cb.id})
                                              });
                                                    const chat = String(cb.message.chat.id);
                                                          if(cb.data.startsWith("cbp:")){
                                                                  await dispatch("sino-onibus.yml",{chat_id:chat,modo:"prever",q:cb.data.slice(4)});
                                                                        } else if(cb.data.startsWith("cln:")){
                                                                                await dispatch("sino-linha.yml",{chat_id:chat,modo:"frota",regiao:cb.data.slice(4),numero:"frota"});
                                                                                      }
                                                                                            await ack;
                                                                                                  return new Response("ok");
                                                                                                      }

                                                                                                          const msg = upd.message || upd.edited_message;
                                                                                                              if(!msg) return new Response("ok");
                                                                                                                  let text = (msg.text || "").trim().replace(/(\/\w+)@\w+/g,"$1");
                                                                                                                      const chat = String(msg.chat.id);
 if(typeof CHAT_ID!=="undefined" && String(msg.chat.id)!==String(CHAT_ID)) return new Response("ok");
 

                                                                                                                          if(msg.location){
                                                                                                                                await reply(chat,"buscando paradas perto de você...\n~30s");
                                                                                                                                      await dispatch("sino-onibus.yml",{chat_id:chat,modo:"gps",q:`${msg.location.latitude},${msg.location.longitude}`});
                                                                                                                                            return new Response("ok");
                                                                                                                                                }

                                                                                                                                                    let m;
                                                                                                                                                        if((m=text.match(/^\/metro\s+(\S+)(?:\s+([\s\S]+))?$/))){
                                                                                                                                                              await reply(chat,`caçando o metrô linha ${m[1]} em ${m[2]||"..."}\n~40s`);
                                                                                                                                                                    await dispatch("sino-metro.yml",{chat_id:chat,linha:m[1],estacao:m[2]||""});
                                                                                                                                                                          return new Response("ok");
                                                                                                                                                                              }
                                                                                                                                                                                  if((m=text.match(/^\/linha\s+(\S+)(?:\s+([\s\S]+))?$/))){
                                                                                                                                                                                        await reply(chat,`caçando a linha ${m[1]} ${m[2]||"..."}\n~30s`);
                                                                                                                                                                                              await dispatch("sino-linha.yml",{chat_id:chat,numero:m[1],regiao:(m[2]||"aqui").slice(0,100),modo:"scan"});
                                                                                                                                                                                                    return new Response("ok");
                                                                                                                                                                                                        }
                                                                                                                                                                                                            if((m=text.match(/^\/onibus\s+([\s\S]+)$/))){
                                                                                                                                                                                                                  await reply(chat,`buscando ônibus: ${m[1].slice(0,80)}\n~30s`);
                                                                                                                                                                                                                        await dispatch("sino-onibus.yml",{chat_id:chat,modo:"endereco",q:m[1].slice(0,120)});
                                                                                                                                                                                                                              return new Response("ok");
                                                                                                                                                                                                                                  }
                                                                                                                                                                                                                                      if((m=text.match(/^\/horarios\s+(\S+)$/))){
                                                                                                                                                                                                                                            await reply(chat,`consultando horários da linha ${m[1].toUpperCase()}...\n~30s`);
                                                                                                                                                                                                                                                  await dispatch("sino-horarios.yml",{chat_id:chat,linha:m[1].toUpperCase()});
                                                                                                                                                                                                                                                        return new Response("ok");
                                                                                                                                                                                                                                                            }

                                                                                                                                                                                                                                                                if(text==="/health"){ await reply(chat,"🩺 checando a fábrica inteira... ~30s"); await dispatch("sino-health.yml",{chat_id:chat}); return new Response("ok"); }
if(text==="/trem"){ await reply(chat,"consultando proximo trem L8 (JSI/IPV)... ~40s"); await dispatch("sino-trem.yml",{chat_id:chat}); return new Response("ok"); }
if(text==="/malha"){ await reply(chat,"status da malha ViaMobilidade... ~40s"); await dispatch("sino-malha.yml",{chat_id:chat}); return new Response("ok"); }
let mEst=text.match(/^\/estacao\s+(\S+)\s+([\s\S]+)$/);
if(mEst){ await reply(chat,"trens em "+mEst[2]+" ("+mEst[1].toUpperCase()+")... ~40s"); await dispatch("sino-estacao.yml",{chat_id:chat,linha:mEst[1].toUpperCase(),estacao:mEst[2],destino:""}); return new Response("ok"); }
if(text==="/estacao"||/^\/estacao\s+\S+\s*$/.test(text)) return reply(chat,"uso: /estacao <linha> <sigla ou nome>\nex: /estacao L8 jandira · /estacao L9 ceasa · /estacao L9 GRA");
if(text==="/start") return reply(chat,"SINO online (eni-forge)\nComandos:\n/metro <linha> <estacao>\n/linha <numero> <regiao>\n/onibus <endereco>\n/horarios <linha>\n/trem — proximo trem L8\n/malha — status das linhas\n/estacao <linha> <sigla> [destino]\n/health — saúde da fábrica\n\nEnvie sua localização para ver paradas próximas.");
                                                                                                                                                                                                                                                                    if(text==="/status"){
                                                                                                                                                                                                                                                                          const j = await(await fetch(`https://api.github.com/repos/${GH}/actions/runs?per_page=3`,{headers:{Authorization:`Bearer ${GH_TOKEN}`,"User-Agent":"sino"}})).json();
                                                                                                                                                                                                                                                                                const lines=(j.workflow_runs||[]).map(r=>`${r.name}:${r.status}/${r.conclusion||"-"}`);
                                                                                                                                                                                                                                                                                      return reply(chat,"últimas runs:\n"+(lines.join("\n")||"nenhuma"));
                                                                                                                                                                                                                                                                                          }
                                                                                                                                                                                                                                                                                              if(text.startsWith("/")) return reply(chat,"comando não reconhecido. Use /start");

                                                                                                                                                                                                                                                                                                  return new Response("ok");
                                                                                                                                                                                                                                                                                                    }catch(e){ return new Response("ok"); }
                                                                                                                                                                                                                                                                                                    }

                                                                                                                                                                                                                                                                                                    async function dispatch(wf, inputs){
 const r=await fetch(`https://api.github.com/repos/${GH}/actions/workflows/${wf}/dispatches`,{method:"POST",headers:{Authorization:`Bearer ${GH_TOKEN}`,Accept:"application/vnd.github+json","User-Agent":"sino"},body:JSON.stringify({ref:"main",inputs})});
 if(r.status!==204 && inputs && inputs.chat_id){ try{ await reply(String(inputs.chat_id),"GitHub "+r.status+" ao disparar "+wf); }catch(e){} }
 return r.status;
}
async function reply(chat,t){
                                                                                                                                                                                                                                                                                                                      await fetch(`https://api.telegram.org/bot${TG_TOKEN}/sendMessage`,{
                                                                                                                                                                                                                                                                                                                          method:"POST",headers:{"Content-Type":"application/json"},
                                                                                                                                                                                                                                                                                                                              body:JSON.stringify({chat_id:chat,text:t})
                                                                                                                                                                                                                                                                                                                                });
 return new Response("ok");
                                                                                                                                                                                                                                                                                                                                }
