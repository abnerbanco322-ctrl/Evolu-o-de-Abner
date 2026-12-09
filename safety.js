/* Evolua 2.7 — segurança, backups e instalação. */
(() => {
'use strict';
const VERSION='2.9.3', META='evolua.device.v24', RECOVERY='evolua.recovery.v24';
const LIMIT=20*1024*1024, ITERATIONS=600000;
const read=(k)=>{try{return JSON.parse(localStorage.getItem(k)||'null');}catch{return null;}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true;}catch{return false;}};
let meta=read(META)||{};
if(!validDate(meta.started))meta.started=today();
write(META,meta);
const saveMeta=()=>write(META,meta);
const snapshot=()=>({...clone(),appearance:window.EvoluaVisual.exportAppearance()});
function stats(x){const ds=Object.values(x.days);return {days:ds.length,meals:ds.reduce((n,d)=>n+Object.keys(d.meals).length,0),weights:ds.filter(d=>d.weight!==undefined).length,applications:ds.filter(d=>d.treatment).length,foods:x.foods.length};}
function counts(x){const a=stats(x);return `${a.days} dias · ${a.meals} refeições · ${a.weights} pesagens · ${a.applications} aplicações · ${a.foods} alimentos personalizados`;}
function beforeSave(force){
    if(storageBlocked)return;
    const old=read(RECOVERY);
    if(!force&&old?.date===today())return;
    if(!Object.keys(state.days).length&&!state.foods.length&&!profileName())return;
    const ok=write(RECOVERY,{date:today(),created:new Date().toISOString(),data:snapshot()});
    if(!ok) console.warn('Evolua: sem espaço para a cópia de emergência.');
}
function clearRecovery(){try{localStorage.removeItem(RECOVERY);}catch{}refresh();}
// Remover somente as chaves do Evolua, nunca dados de outros sites/apps.
function wipeLocalProfile(storage){
    const keys=[RECOVERY,'evolua.appearance.v2',META,KEY,'evolua.push.consent.v1'];
    for(const key of keys)storage.removeItem(key);
    if(keys.some(key=>storage.getItem(key)!==null))throw Error('Não foi possível remover todos os dados locais.');
}
function resetTotal(){
    if(!confirm('Apagar TUDO deste perfil? Nome, registros, metas, preferências, aparência e cópia de emergência serão removidos. Os arquivos de backup já baixados serão mantidos. Feche outras abas do Evolua antes de continuar.'))return;
    if(prompt('Esta ação não pode ser desfeita pelo aplicativo. Digite APAGAR para confirmar:')!=='APAGAR')return;
    const finish=()=>{try{wipeLocalProfile(localStorage);}
    catch{alert('A exclusão não pôde ser concluída. Alguns dados podem ter sido removidos. Verifique as permissões e tente novamente.');return;}
    location.reload();};
    if(typeof window!=='undefined'&&window.EvoluaPush?.requiresReset()){
        window.EvoluaPush.reset().then(finish).catch(()=>alert('Não foi possível desativar a inscrição de notificações. Tente novamente; nenhum registro foi apagado.'));return;
    }
    finish();
}
$('reset-total').onclick=resetTotal;
// Abas da mesma versão recarregam ao detectar a remoção do perfil.
window.addEventListener('storage',e=>{if(e.storageArea===localStorage&&e.key===KEY&&e.newValue===null&&e.oldValue!==null)location.reload();});
let offlineReady=false, registration=null, installPrompt=null, persistentGranted=null, updateKnown=false;
function refresh(){
    $('backup-interval').value=state.settings.backupInterval??15;
    $('last-backup').textContent=validDate(meta.lastExport)?`Última exportação iniciada: ${fmtDate(meta.lastExport)}. Confira se o arquivo foi salvo.`:'Nenhuma exportação iniciada.';
    const last=validDate(meta.lastExport)?meta.lastExport:meta.started;
    const interval=state.settings.backupInterval??15;
    const due=interval>0&&today()>=addDays(last,interval)&&!(validDate(meta.snooze)&&meta.snooze>=today());
    $('backup-banner').hidden=!due||!Object.keys(state.days).length;
    const r=read(RECOVERY), valid=!!(r&&validBackup(r.data));
    $('recover-local').disabled=!valid;
    $('recovery-status').textContent=valid?`Cópia anterior: ${new Date(r.created).toLocaleString('pt-BR')} · ${counts(r.data)}.`:'Nenhuma cópia de emergência disponível.';
    $('storage-summary').textContent=`${counts(state)}. Dados atuais: ${(new TextEncoder().encode(JSON.stringify(state)).length/1024).toFixed(1)} KB (sem contar cache e cópias).`;
    $('offline-status').textContent=`${navigator.onLine?'Conectado à internet':'Sem conexão'} · ${offlineReady?'arquivos do app disponíveis offline':'offline ainda não confirmado'}.`;
    globalThis.EvoluaReminders?.refresh();
}
$('backup-reminder-form').onsubmit=e=>{e.preventDefault();const n=Number($('backup-interval').value);if(!Number.isSafeInteger(n)||n<0||n>3650)return toast('Informe de 0 a 3650 dias.');const next=clone();next.settings.backupInterval=n;if(persist(next)){refresh();toast('Lembrete salvo.');}};
$('dismiss-backup').onclick=()=>{meta.snooze=today();saveMeta();refresh();};
function setPrivacy(on){document.documentElement.dataset.private=String(on);$('privacy-toggle').setAttribute('aria-pressed',String(on));$('privacy-toggle').setAttribute('aria-label',on?'Mostrar dados pessoais':'Ocultar dados pessoais');$('privacy-slash').toggleAttribute('hidden',!on);$('privacy-banner').hidden=!on;meta.private=on;saveMeta();if(on&&$('modal').open)closeModal();}
$('privacy-toggle').onclick=()=>setPrivacy(document.documentElement.dataset.private!=='true');
setPrivacy(meta.private===true);
function download(content,name,type){const a=document.createElement('a'),url=URL.createObjectURL(new Blob([content],{type}));a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}
function exported(){meta.lastExport=today();delete meta.snooze;saveMeta();refresh();toast('Exportação iniciada. Confira o arquivo salvo.');}
function exportData(){return {...snapshot(),backupInfo:{appVersion:VERSION,exportedAt:new Date().toISOString()}};}
$('export').onclick=()=>{if(storageBlocked){alert('Os dados locais não puderam ser lidos. Restaure a cópia de emergência ou um backup.');return;}download(JSON.stringify(exportData(),null,2),backupFilename(profileName(),today()),'application/json');exported();};
const b64=bytes=>{let s='';for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(s);};
const un64=s=>{if(typeof s!=='string'||s.length>LIMIT||(s.length%4!==0||/[^A-Za-z0-9+/=]/.test(s)||/=/.test(s.slice(0,-2))||!/[A-Za-z0-9+/](?:==|=)?$/.test(s)))throw Error('Formato criptografado inválido.');return Uint8Array.from(atob(s),c=>c.charCodeAt(0));};
const enc=new TextEncoder();
async function derive(password,salt){if(!globalThis.crypto?.subtle)throw Error('Criptografia exige HTTPS ou localhost.');const base=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:ITERATIONS,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);}
async function encrypt(x,password){const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));const key=await derive(password,salt);const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(JSON.stringify(x)));return {format:'evolua-encrypted',version:1,kdf:'PBKDF2-SHA256',iterations:ITERATIONS,cipher:'AES-256-GCM',salt:b64(salt),iv:b64(iv),data:b64(new Uint8Array(cipher))};}
async function decrypt(x,password){if(x.version!==1||x.kdf!=='PBKDF2-SHA256'||x.iterations!==ITERATIONS||x.cipher!=='AES-256-GCM')throw Error('Versão criptografada não suportada.');const salt=un64(x.salt),iv=un64(x.iv),data=un64(x.data);if(salt.length!==16||iv.length!==12||data.length<16)throw Error('Arquivo criptografado inválido.');const key=await derive(password,salt);let plain;try{plain=await crypto.subtle.decrypt({name:'AES-GCM',iv},key,data);}catch{throw Error('Senha incorreta ou arquivo alterado.');}return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(plain));}
let action=null;
const dlg=$('backup-dialog');
function dialog(title,summary,mode,fn,label='Continuar'){$('backup-dialog-title').textContent=title;$('backup-dialog-summary').textContent=summary;$('backup-password-fields').hidden=!mode;$('backup-confirm-field').hidden=mode!=='new';$('backup-password').value='';$('backup-confirm-password').value='';$('backup-dialog-error').textContent='';$('backup-confirm').textContent=label;action=fn;if(!dlg.open)dlg.showModal();}
$('backup-cancel').onclick=()=>dlg.close();dlg.addEventListener('close',()=>{action=null;$('backup-password').value='';$('backup-confirm-password').value='';});
$('backup-dialog-form').onsubmit=async e=>{e.preventDefault();if(!action)return;const fn=action;const b=$('backup-confirm');b.disabled=true;$('backup-cancel').disabled=true;try{await fn($('backup-password').value,$('backup-confirm-password').value);}catch(err){$('backup-dialog-error').textContent=err.message||'Operação não concluída.';}finally{b.disabled=false;$('backup-cancel').disabled=false;}};
$('export-encrypted').onclick=()=>{if(storageBlocked)return alert('Armazenamento bloqueado.');dialog('Backup protegido','Escolha uma senha forte, com pelo menos 12 caracteres. Sem a senha, não será possível restaurar o arquivo. A senha não é salva. O nome do usuário fica dentro do conteúdo criptografado.','new',async(p,c)=>{if(p.length<12||p!==c)throw Error('Use pelo menos 12 caracteres e confirme a mesma senha.');const data=await encrypt(exportData(),p);download(JSON.stringify(data),`Evolua_Protegido_${today()}.json`,'application/json');dlg.close();exported();},'Criptografar e exportar');};
function preview(x,source){if(!validBackup(x))throw Error('Estrutura do backup inválida ou incompatível.');const info=x.backupInfo;const exportedAt=typeof info?.exportedAt==='string'&&!isNaN(Date.parse(info.exportedAt))?new Date(info.exportedAt).toLocaleString('pt-BR'):'Não informada (backup antigo)';const version=typeof info?.appVersion==='string'?info.appVersion.slice(0,40):'Formato 1 / versão antiga';dialog('Conferir restauração',`Origem: ${source}\nPerfil: ${normalizeName(x.settings.name)||'Sem nome'}\nData: ${exportedAt}\nVersão: ${version}\n${counts(x)}\n\nOs registros e preferências atuais serão substituídos. Uma cópia de emergência será tentada antes da restauração.`,null,async()=>{const appearance=x.appearance;delete x.appearance;delete x.backupInfo;x.settings.name=normalizeName(x.settings.name)||profileName();if(!persist(migrateSettings(x),true))throw Error('Não foi possível salvar.');if(appearance)window.EvoluaVisual.importAppearance(appearance);dlg.close();render();showWelcome();toast('Backup restaurado.');},'Restaurar dados');}
$('import').onclick=()=>$('import-file').click();
$('import-file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{if(f.size>LIMIT)throw Error('Arquivo acima de 20 MB.');const x=JSON.parse(await f.text());if(x?.format==='evolua-encrypted'){dialog('Desbloquear backup','Informe a senha usada para exportar este arquivo.','existing',async p=>{if(!p)throw Error('Informe a senha.');const decoded=await decrypt(x,p);preview(decoded,'Arquivo criptografado');},'Desbloquear');}else preview(x,'Arquivo JSON');}catch(err){alert('Não foi possível ler o backup: '+err.message);}};
$('recover-local').onclick=()=>{try{const r=read(RECOVERY);if(!r)throw Error('Não há cópia local.');preview(r.data,'Cópia de emergência · '+r.date);}catch(err){alert(err.message);}};
function cell(v){let s=String(v??'');if(typeof v==='string'&&/^[\s\u0000-\u001f]*[=+\-@\t\r\n]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
function makeCSV(x){const rows=[['Data','Peso (kg)','Água (ml)','Calorias estimadas (kcal)','Proteínas (g)','Refeições registradas','Refeições e observações','Medicamento','Hora da aplicação','Dose','Observações da aplicação']];for(const [date,d] of Object.entries(x.days).sort(([a],[b])=>a.localeCompare(b))){const t=totalsFor(d);const meals=Object.entries(d.meals).map(([id,m])=>`${MEALS.find(a=>a.id===id)?.name||id}: ${m.status==='skipped'?'Não realizada':m.items.map(i=>`${i.name} (${i.grams} g)`).join(', ')} ${m.note}`.trim()).join(' | ');rows.push([date,d.weight,d.water??0,t.count?t.kcal.toFixed(1).replace('.',','):'',t.count?t.protein.toFixed(1).replace('.',','):'',Object.keys(d.meals).length,meals,d.treatment?.medication,d.treatment?.time,d.treatment?.dose,d.treatment?.notes]);}return '\ufeff'+rows.map(r=>r.map(cell).join(';')).join('\r\n');}
$('export-csv').onclick=()=>{if(storageBlocked)return alert('Armazenamento bloqueado.');download(makeCSV(state),backupFilename(profileName(),today()).replace('.json','.csv'),'text/csv;charset=utf-8');toast('Relatório CSV gerado. Contém dados pessoais.');};
async function persistence(request=false){const out=$('storage-status');try{if(!navigator.storage?.persisted)throw Error();const granted=request&&navigator.storage.persist?await navigator.storage.persist():await navigator.storage.persisted();persistentGranted=granted;const estimate=await navigator.storage.estimate?.();out.textContent=(granted?'Armazenamento persistente concedido.':'Armazenamento padrão — o navegador pode limpar dados.')+(estimate?.usage!==undefined?` Uso da origem: ${(estimate.usage/1024).toFixed(0)} KB.`:'');}catch{persistentGranted=null;out.textContent='Persistência não suportada ou não verificável neste navegador.';}globalThis.EvoluaReminders?.refresh();}
$('request-persistence').onclick=()=>persistence(true);
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;});
window.addEventListener('appinstalled',()=>{installPrompt=null;$('install-help').hidden=false;$('install-help').textContent='Instalação concluída.';});
$('install-app').onclick=async()=>{const help=$('install-help');help.hidden=false;if(matchMedia('(display-mode: standalone)').matches||navigator.standalone){help.textContent='O Evolua já está aberto como aplicativo.';return;}if(installPrompt){const p=installPrompt;installPrompt=null;try{await p.prompt();const choice=await p.userChoice;help.textContent=choice.outcome==='accepted'?'Instalação solicitada.':'Instalação cancelada.';return;}catch{}}help.textContent=/iPad|iPhone|iPod/.test(navigator.userAgent)?'No Safari: toque em Compartilhar, depois Adicionar à Tela de Início.':'No Chrome/Edge: abra o menu do navegador e escolha Instalar aplicativo ou Adicionar à tela inicial, se disponível.';};
async function checkOffline(){try{offlineReady=!!navigator.serviceWorker?.controller&&!!registration?.active&&await caches.has('evolua-shell-v23');}catch{offlineReady=false;}refresh();}
function offerUpdate(){ $('version-banner').hidden=false; updateKnown=true;globalThis.EvoluaReminders?.refresh(); }
let reloading=false;
$('update-app').onclick=()=>{if(registration?.waiting){reloading=true;registration.waiting.postMessage({type:'SKIP_WAITING'});}else location.reload();};
async function pwa(){if(!('serviceWorker'in navigator)||!window.isSecureContext||!['http:','https:'].includes(location.protocol))return;try{registration=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});updateKnown=!!registration.active;globalThis.EvoluaReminders?.refresh();if(registration.waiting)offerUpdate();registration.addEventListener('updatefound',()=>{const worker=registration.installing;worker?.addEventListener('statechange',()=>{if(worker.state==='installed'&&navigator.serviceWorker.controller)offerUpdate();if(worker.state==='activated')checkOffline();});});navigator.serviceWorker.addEventListener('controllerchange',()=>{if(reloading)location.reload();else checkOffline();});await navigator.serviceWorker.ready;checkOffline();}catch{refresh();}}
window.addEventListener('online',()=>{refresh();registration?.update().catch(()=>{});});window.addEventListener('offline',refresh);document.addEventListener('visibilitychange',()=>{if(!document.hidden){refresh();registration?.update().catch(()=>{});}});
window.EvoluaSafety={beforeSave,clearRecovery,refresh,reminderInfo:()=>({backupBase:validDate(meta.lastExport)?meta.lastExport:meta.started,lastExport:meta.lastExport||null,backupSnooze:meta.snooze||null,persisted:persistentGranted,update:!$('version-banner').hidden,updateKnown,version:VERSION})};
// Exportar funções puras somente para os testes locais, sem acesso a registros pela API.
if(globalThis.__EVOLUA_TEST__===true)window.EvoluaSafetyTest={encrypt,decrypt,makeCSV,cell,stats,preview};
refresh();persistence();pwa();
})();
