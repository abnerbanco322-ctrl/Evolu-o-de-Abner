/* Evolua 2.9.3: interface responsiva e sincronização opcional de horários. */
(()=>{'use strict';
const el=id=>document.getElementById(id), root=el('reminders'), R=window.EvoluaReminderRules;
const summary=el('reminder-summary'), list=el('reminder-list'), prefs=el('reminder-preferences'), filter=el('reminder-filter'), form=el('reminder-form'), push=el('reminder-push-state');
if(!root||!R||!summary||!list||!prefs||!filter||!form||!push)return;
const endpoint="https://evolua-lembretes.abnerbanco322.workers.dev", KEY='evolua.reminder.remote.v1', VIEW='evolua.reminder.compact.v1';
const n=(tag,cls,txt)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(txt!==undefined)a.textContent=txt;return a;};
const b=(txt,fn,cls='button secondary')=>{const a=n('button',cls,txt);a.type='button';a.addEventListener('click',fn);return a;};
const intro=root.querySelector('.intro'), controls=list.closest('article'), pushCard=push.closest('article');
if(!intro||!controls||!pushCard)return;
const layout=n('div','rem293-layout'), nav=n('nav','rem293-nav'), main=n('div','rem293-main'), aside=n('aside','rem293-aside rem293-sensitive');
nav.setAttribute('aria-label','Seções dos lembretes');
const heading=n('h2','rem293-heading'), toolbar=n('div','rem293-toolbar'), filterbox=n('details','rem293-filters');filterbox.append(n('summary','','Filtros avançados'),controls.querySelector('.reminder-filters'));
const compact=b('Modo compacto',()=>{const on=!root.classList.contains('rem293-compact');root.classList.toggle('rem293-compact',on);compact.setAttribute('aria-pressed',String(on));try{localStorage.setItem(VIEW,on?'1':'0');}catch{}},'rem293-small');
try{root.classList.toggle('rem293-compact',localStorage.getItem(VIEW)==='1');}catch{} compact.setAttribute('aria-pressed',String(root.classList.contains('rem293-compact')));
toolbar.append(filterbox,compact);controls.querySelector('h2')?.remove();controls.prepend(heading,toolbar);filter.closest('label').hidden=true;
const next=n('article','card rem293-next'), progress=n('article','card rem293-progress');aside.append(next,progress);
const panel=n('article','card rem293-remote');panel.id='rem293-remote';
const stateLine=n('p','muted','Aguardando configuração.'), detail=n('p','muted','');stateLine.setAttribute('role','status');
const token=n('input');token.type='password';token.autocomplete='off';token.placeholder='Código de ativação individual';token.setAttribute('aria-label','Código de ativação individual');
const consent=n('input');consent.type='checkbox';const consentLabel=n('label','rem293-consent');consentLabel.append(consent,n('span','','Autorizo o envio de horários e identificadores técnicos ao serviço de agendamento. Nenhum valor do diário é enviado.'));
const activate=b('Ativar agendamento',enableRemote,'button primary'), pause=b('Desativar agendamento',disableRemote), test=b('Testar push real',sendTest), idButton=b('Copiar ID deste dispositivo',copyId);
const idValue=n('code','rem293-id');idValue.hidden=true;
panel.append(n('h2','','Notificações automáticas'),n('p','muted','Receba avisos genéricos com o Evolua fechado. Piloto por dispositivo autorizado. Os horários são sincronizados ao abrir ou editar o app, por até 14 dias.'),stateLine,detail,idButton,idValue,token,consentLabel,activate,pause,test);
const statusShortcut=b("Notificações automáticas · verificar status",()=>select("preferences"),"rem293-tab rem293-status-shortcut");main.append(statusShortcut,summary,controls,prefs,pushCard,panel);layout.append(nav,main,aside);root.append(layout);
const views=[['all','Visão geral'],['today','Hoje'],['pending','Pendentes'],['upcoming','Próximos'],['history','Histórico'],['preferences','Preferências']];
let active='all',lastResult=null;
const buttons=new Map();for(const [key,label] of views){const a=b(label,()=>select(key),'rem293-tab');buttons.set(key,a);nav.append(a);}
function select(key,fromFilter=false){active=key;const setting=key==='preferences';controls.hidden=setting;prefs.hidden=!setting;pushCard.hidden=!setting;panel.hidden=!setting;summary.hidden=setting||key==='history';aside.hidden=setting||key==='history';heading.textContent=key==='all'?'Sua rotina':views.find(v=>v[0]===key)?.[1]||'Lembretes';for(const [k,a] of buttons){a.classList.toggle('is-active',k===key);if(k===key)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');}if(!setting&&!fromFilter&&filter.value!==key){filter.value=key;filter.dispatchEvent(new Event('change'));}if(setting)updateRemoteUI();}
filter.addEventListener('change',()=>select(filter.value,true));summary.addEventListener('click',()=>select(filter.value,true));
el('reminder-preferences-link')?.addEventListener('click',()=>select('preferences'),true);
// Atalhos existentes dos Ajustes continuam funcionando, inclusive scroll direto.
const oldScroll=prefs.scrollIntoView.bind(prefs);prefs.scrollIntoView=(...args)=>{select('preferences');oldScroll(...args);};
function render(result){lastResult=result;const now=Date.now(), today=R.day(new Date());const due=result.active.filter(x=>x.timed).map(x=>({...x,when:quietShift(Math.max(x.due,x.snooze||0),result.prefs)})).filter(x=>x.when>now).sort((a,b)=>a.when-b.when)[0];
next.replaceChildren(n('small','eyebrow','PRÓXIMO LEMBRETE'),n('h2','',due?due.title:'Nenhum agendado'),n('p','rem293-time',due?new Date(due.when).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'}):'Tudo em dia'));
const done=result.history.filter(x=>x.status==='done'&&x.closed&&R.day(new Date(x.closed))===today).length;const open=result.active.filter(x=>x.date<=today&&!x.snooze&&x.stage!=='upcoming').length;const total=done+open;const meter=n('progress');meter.max=Math.max(1,total);meter.value=done;meter.setAttribute('aria-label','Progresso dos lembretes registrados hoje');progress.replaceChildren(n('small','eyebrow','ACOMPANHAMENTO'),n('h2','',`${done} concluídos`),meter,n('p','muted',`${open} em aberto · contabiliza os lembretes acompanhados pela central`));
// Ordem cronológica sem interferir nos botões e nos filtros originais.
if(filter.value!=='history'){const cards=[...list.querySelectorAll('.reminder-item[data-rem293-due]')];const icons={weight:'⚖',water:'💧',protein:'◈',breakfast:'☀',lunch:'🍽',snack:'☕',dinner:'☾',weekly:'▤',monthly:'▦',backup:'↻',application:'◷'};for(const card of cards){const icon=card.querySelector('.reminder-symbol');if(icon&&icons[card.dataset.rem293Type])icon.textContent=icons[card.dataset.rem293Type];}cards.sort((a,b)=>Number(a.dataset.rem293Due)-Number(b.dataset.rem293Due));if(cards.length&&cards.some((x,i)=>list.children[i]!==x))list.append(...cards);}
queueSync();}
function local(){try{return JSON.parse(localStorage.getItem(KEY)||'null');}catch{return null;}}
function store(v){if(v)localStorage.setItem(KEY,JSON.stringify(v));else localStorage.removeItem(KEY);}
let working=false, syncTimer, lastSignature='', lastSuccess=0, statusText='';
function updateRemoteUI(){const c=local();const id=window.EvoluaPush?.subscriptionId?.();const ready=!!endpoint&&!!id;activate.disabled=!ready||working||!!c;pause.disabled=!c||working;test.disabled=!ready||!c||working;token.hidden=consentLabel.hidden=!!c;idButton.disabled=!id;stateLine.textContent=statusText||(!endpoint?'Servidor ainda não conectado.':!id?'Ative o OneSignal neste aparelho antes de conectar.':c?'Agendamento autorizado; aguardando sincronização.':'Disponível para dispositivos autorizados.');statusShortcut.textContent='Push '+(id?'ativo':'não confirmado')+' · '+(!endpoint?'servidor pendente':c?(lastSuccess?'agendamento sincronizado':'verificar agendamento'):'agendamento desativado');detail.textContent=c&&c.until?'Última sincronização: '+new Date(c.syncedAt||Date.now()).toLocaleString('pt-BR')+'. '+(Number.isInteger(c.count)?c.count+' horários pendentes. ':'')+(c.next?'Próximo envio previsto: '+new Date(c.next).toLocaleString('pt-BR')+'. ':'')+'Limite da programação: '+new Date(c.until).toLocaleString('pt-BR')+'.':'';}
async function copyId(){const id=window.EvoluaPush?.subscriptionId?.();if(!id)return;idValue.hidden=false;idValue.textContent=id;try{await navigator.clipboard.writeText(id);statusText='ID copiado. Use-o para autorizar este dispositivo no servidor.';}catch{statusText='Copie o ID exibido abaixo.';}updateRemoteUI();}
async function api(path,body,code){if(!endpoint)throw Error('Servidor não conectado');const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),15000);try{const res=await fetch(endpoint+path,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+code},body:JSON.stringify(body),signal:ctrl.signal,cache:'no-store',credentials:'omit'});if(!res.ok)throw Error('Servidor: HTTP '+res.status);const data=await res.json();if(!data.ok)throw Error('Operação não confirmada');return data;}finally{clearTimeout(timer);}}
const hash=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(v=>v.toString(16).padStart(2,'0')).join('');
function quietShift(ms,p){if(!p||!p.quiet||p.quietStart===p.quietEnd)return ms;const d=new Date(ms);if(!R.quiet(p,d))return ms;const [h,m]=p.quietEnd.split(':').map(Number), end=new Date(d);end.setHours(h,m,0,0);if(end.getTime()<=ms)end.setDate(end.getDate()+1);return end.getTime();}
async function plan(code){const now=new Date(), p=R.normalize(state.settings.reminders), limit=new Date(now);limit.setDate(limit.getDate()+14);const history=new Map(p.history.map(e=>[e.id,e])), items=new Map();
for(let i=0;i<=14;i++){const date=new Date(now);date.setDate(now.getDate()+i);date.setHours(i===0?now.getHours():12,i===0?now.getMinutes():0,0,0);const env={...window.EvoluaSafety?.reminderInfo(),protein:i===0?totalsFor(getDay(today())).protein:0,installed:true,pushActive:true};for(const r of R.build(state,env,date)){if(!r.timed||r.completed)continue;const old=history.get(r.id);if(['done','dismissed'].includes(old?.status))continue;let due=old?.snooze>now.getTime()?old.snooze:r.due;if(due<=now.getTime()){if(!['weight','backup'].includes(r.type))continue;const nextDay=new Date(now);nextDay.setDate(nextDay.getDate()+1);const [h,m]=p.times[r.type].split(':').map(Number);nextDay.setHours(h,m,0,0);due=nextDay.getTime();}due=quietShift(due,p);if(due>limit.getTime()||due<=now.getTime())continue;const key=r.id+(old?.snooze>now.getTime()?'|snooze:'+old.snooze:'');if(!items.has(key))items.set(key,due);}}
const sorted=[...items].sort((a,b)=>a[1]-b[1]).slice(0,200);return Promise.all(sorted.map(async([key,due])=>({slot:await hash(code+'|'+key),due})));}
async function sync(force=false){const c=local();if(!c||working||!endpoint||!navigator.onLine||storageBlocked)return;const id=window.EvoluaPush?.subscriptionId?.();if(!id||id!==c.id){statusText='Inscrição push não confirmada neste aparelho. Desative o agendamento se mudou de dispositivo.';updateRemoteUI();return;}working=true;updateRemoteUI();try{const jobs=(await plan(c.code)).filter(j=>j.due>Date.now()+5000),signature=JSON.stringify(jobs);if(force||signature!==lastSignature||Date.now()-lastSuccess>6*3600000){const data=await api('/sync',{subscription:id,jobs},c.code);store({...c,until:data.until,count:data.count,next:data.next,syncedAt:Date.now()});lastSignature=signature;lastSuccess=Date.now();}statusText='Agendamento sincronizado. Os avisos programados podem chegar com o app fechado.';}catch(err){statusText='Sincronização não confirmada. Última programação pode continuar ativa.';console.warn('Evolua agendamento:',err.message);}finally{working=false;updateRemoteUI();}}
function queueSync(){clearTimeout(syncTimer);syncTimer=setTimeout(()=>{updateRemoteUI();sync();},600);}

async function enableRemote() {
    if (!consent.checked) {
        statusText = 'Confirme a autorização.';
        updateRemoteUI();
        return;
    }

    const code = token.value.trim();
    const id = window.EvoluaPush?.subscriptionId?.();

    if (code.length !== 64) {
        statusText = 'Código com ' + code.length +
            ' caracteres. Esperado: 64.';
        updateRemoteUI();
        return;
    }

    if (!/^[a-f0-9]{64}$/i.test(code)) {
        statusText = 'Código contém caracteres inválidos.';
        updateRemoteUI();
        return;
    }

    if (!id) {
        statusText = 'Inscrição OneSignal não confirmada.';
        updateRemoteUI();
        return;
    }

    working = true;
    updateRemoteUI();

    try {
        await api('/verify', {subscription: id}, code);
        store({code, id});
        token.value = '';
        lastSignature = '';
        statusText = 'Dispositivo autorizado.';
    } catch (err) {
        statusText = 'Falha na autorização: ' + err.message;
    } finally {
        working = false;
        updateRemoteUI();
    }

    await sync(true);
}

async function disableRemote(){const c=local();if(!c||working)return false;working=true;updateRemoteUI();try{await api('/pause',{},c.code);store(null);lastSignature='';statusText='Agendamento desativado no servidor.';return true;}catch{statusText='Não foi possível cancelar no servidor. Tente novamente com internet.';return false;}finally{working=false;updateRemoteUI();}}
async function sendTest(){const c=local();if(!c||working)return;working=true;updateRemoteUI();try{await api('/test',{subscription:c.id},c.code);statusText='Teste aceito pelo OneSignal. Confira a notificação.';}catch(err){statusText='Teste não confirmado: '+err.message;}finally{working=false;updateRemoteUI();}}
window.EvoluaReminder293={render,pauseForReset:async()=>!local()||await disableRemote()};
window.addEventListener('online',queueSync);window.addEventListener('focus',queueSync);
// Não registrar outro listener de autosave: settings-v29.js já cuida do formulário.
select('all');updateRemoteUI();window.EvoluaReminders?.refresh();
})();
