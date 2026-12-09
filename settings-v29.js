/* Evolua 2.9 — central responsiva, reutiliza os controles existentes. */
(()=>{
'use strict';
const el=id=>document.getElementById(id), root=el('settings');
if(!root||el('ev29-layout'))return;
const node=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const btn=(text,fn,cls='button secondary')=>{const b=node('button',cls,text);b.type='button';b.addEventListener('click',fn);return b;};
const card=id=>el(id)?.closest('article');
const original=[...root.querySelectorAll(':scope > article')];
const backup=card('export'), app=card('install-app'), about=original.find(x=>x.querySelector('h2')?.textContent.trim()==='Sobre');
const profile=card('profile-form'), appearance=card('accent-choice'), panel=card('card-options'), goals=card('settings-form'), foods=card('new-food'), push=card('push-prepare');
const reset=el('reset'), total=el('reset-total');
if([backup,app,about,profile,appearance,panel,goals,foods,push,reset,total].some(x=>!x)){console.warn('Evolua 2.9: estrutura inesperada; mantendo ajustes originais.');return;}
const danger=node('article','card ev29-danger');danger.append(node('h2','','Exclusão de dados'),node('p','muted','Faça um backup antes. A exclusão é permanente neste dispositivo.'));
const dangerStack=node('div','stack');danger.append(dangerStack);
const explanation=total.nextElementSibling;
dangerStack.append(reset,total);if(explanation?.tagName==='SMALL')dangerStack.append(explanation);
// O reset total já exige APAGAR em safety.js. Reforçar também o reset parcial.
reset.addEventListener('click',e=>{if(prompt('Para confirmar a exclusão dos registros, digite APAGAR:')!=='APAGAR'){e.preventDefault();e.stopImmediatePropagation();}},true);
const reminderCard=node('article','card');reminderCard.append(node('h2','','Central de lembretes'),node('p','muted','Horários, categorias, prioridades, adiamentos e silêncio dos lembretes internos.'));
const rem=btn('Abrir Central de Lembretes',()=>{switchTab('reminders');el('reminder-preferences')?.scrollIntoView({block:'start'});});reminderCard.append(rem);
const privacy=node('article','card');privacy.append(node('h2','','Privacidade'),node('p','muted','Os registros ficam no navegador. O modo privacidade oculta informações na interface, mas não criptografa o armazenamento local.'));
const privacyButton=btn('Alternar modo privacidade',()=>el('privacy-toggle')?.click());privacy.append(privacyButton,node('p','muted','Notificações opcionais usam OneSignal; não enviamos conteúdo de registros pelo teste local. Backups podem ser protegidos por senha em Dados e backup.'));
const history=node('article','card ev29-history');history.append(node('h2','','Histórico de atualizações'));
for(const [v,t] of [['2.9','Central de configurações responsiva, pesquisa, salvamento automático, diagnóstico push e zona de perigo.'],['2.8','Central de lembretes, filtros, horários, silêncio e novas cores.'],['2.7','Integração opcional com OneSignal.'],['2.0','Personalização visual e organização do painel.']]){const item=node('div','ev29-release');item.append(node('strong','','v'+v),node('p','muted',t));history.append(item);}
const known=new Set([profile,appearance,panel,goals,foods,push,backup,app,about]);
const groups=[
 ['profile','Meu perfil','Nome e identificação local','♙','PESSOAL',[profile],'nome conta cadastro'],
 ['goals','Metas e objetivos','Peso, água, proteína e preferências','◎','PESSOAL',[goals],'agua hidratacao beber liquido ml peso pesagem medicamento tratamento proteina'],
 ['appearance','Aparência','Temas, cores e organização do painel','◈','PESSOAL',[appearance,panel],'tema cor paleta animacao cards layout'],
 ['notifications','Notificações','Push, lembretes e horários','♧','PESSOAL',[push,reminderCard],'agua aviso alerta push onesignal silencio horarios refeicao'],
 ['foods','Banco de alimentos','Catálogo e alimentos personalizados','▤','GERENCIAMENTO',[foods],'comida refeicao alimento calorias'],
 ['backup','Dados e backup','Exportar, importar e recuperar','▣','GERENCIAMENTO',[backup],'dados json csv senha backup restaurar'],
 ['privacy','Privacidade e segurança','Proteção e permissões','◇','GERENCIAMENTO',[privacy],'privacidade seguranca ocultar permissao'],
 ['app','Armazenamento e instalação','Espaço utilizado e modo offline','▯','GERENCIAMENTO',[app],'armazenamento espaco memoria instalar pwa offline'],
 ['about','Sobre o Evolua','Versão e histórico de atualizações','ⓘ','INFORMAÇÕES',[about,history],'versao novidades atualizacoes changelog'],
 ['danger','Zona de perigo','Exclusão de registros e perfil','⚠','INFORMAÇÕES',[danger],'apagar excluir reset limpar deletar']
];
const extra=original.filter(x=>!known.has(x));if(extra.length)groups.splice(groups.length-1,0,['extra','Outras configurações','Opções adicionais','⋯','INFORMAÇÕES',extra,'']);
const layout=node('div','ev29-layout');layout.id='ev29-layout';const nav=node('nav','ev29-nav');nav.setAttribute('aria-label','Categorias de configurações');const content=node('div','ev29-content');const search=node('input','ev29-search');search.type='search';search.placeholder='Pesquisar configurações…';search.setAttribute('aria-label','Pesquisar configurações');const menu=node('div','ev29-menu');const empty=node('p','muted','Nenhuma categoria encontrada.');empty.hidden=true;
nav.append(search,menu,empty);layout.append(nav,content);root.append(layout);
const mq=matchMedia('(min-width: 900px)');let selected=null;const panes=new Map(), buttons=new Map(), headers=new Map();
const back=btn('‹ Todas as configurações',()=>select(null),'ev29-back');content.append(back);
let lastGroup='';
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
for(const [id,title,desc,icon,group,cards,aliases] of groups){
 if(lastGroup!==group){const h=node('div','ev29-label',group);headers.set(group,h);menu.append(h);lastGroup=group;}
 const b=btn('',()=>select(id),'ev29-row');b.dataset.category=id;const ic=node('span','ev29-icon',icon);ic.setAttribute('aria-hidden','true');const labels=node('span','ev29-row-copy');labels.append(node('strong','',title),node('small','',desc));b.append(ic,labels,node('span','ev29-chevron','›'));menu.append(b);buttons.set(id,b);
 const pane=node('section','ev29-pane');pane.dataset.category=id;const heading=node('h2','ev29-heading',title);heading.tabIndex=-1;pane.append(heading,node('p','muted ev29-description',desc));
 // Indexar apenas títulos e rótulos estáticos, nunca nomes ou registros pessoais.
 b.dataset.search=norm([title,desc,aliases,...cards.flatMap(c=>[...c.querySelectorAll('h2,h3,label')].map(n=>n.textContent))].join(' '));
 pane.append(...cards);content.append(pane);panes.set(id,pane);
}
function select(id,focus=false){selected=id??(mq.matches?'profile':null);root.classList.toggle('ev29-detail',!!selected);for(const [k,p] of panes)p.hidden=k!==selected;for(const [k,b] of buttons){b.classList.toggle('is-active',k===selected);if(k===selected)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current');}content.hidden=!selected;nav.hidden=!mq.matches&&!!selected;back.hidden=mq.matches;if(focus&&selected)panes.get(selected)?.querySelector('h2')?.focus({preventScroll:true});if(!root.hidden)window.scrollTo(0,0);}
function filter(){const words=norm(search.value).trim().split(/\s+/).filter(Boolean);let count=0;for(const b of buttons.values()){const match=words.every(w=>b.dataset.search.includes(w));b.hidden=!match;if(match)count++;}for(const [g,h] of headers)h.hidden=!groups.some(x=>x[4]===g&&!buttons.get(x[0]).hidden);empty.hidden=count>0;}
search.addEventListener('input',filter);mq.addEventListener('change',()=>select(selected));
// Expose explicit deep links for existing onboarding and reminders.
window.EvoluaSettings29={openTarget(id){const target=el(id), pane=target?.closest('.ev29-pane');if(!pane)return false;select(pane.dataset.category);return true;}};
// When the main navigation reopens Settings, show the category list on phones.
document.addEventListener('click',e=>{if(e.target.closest('button[data-tab="settings"]')){search.value='';filter();select(null);}},true);
select(null);
// Autosave committed edits (change/blur), using original validation and persistence.
for(const id of ['profile-form','settings-form','backup-reminder-form','reminder-form']){const f=el(id);if(!f)continue;const hint=node('small','ev29-autosave','Salvamento automático ao concluir uma alteração. O botão Salvar continua disponível.');f.append(hint);f.addEventListener('change',e=>{if(!e.target.matches('input,select,textarea')||!f.reportValidity())return;f.requestSubmit();});}
// Status is mirrored from the original SDK integration. Never initialize it twice.
const status=node('div','ev29-status');status.setAttribute('role','status');const statusTitle=node('strong');const statusDetail=node('small');status.append(statusTitle,statusDetail);push.insertBefore(status,push.querySelector('.stack')||null);
const pushState=el('push-status');function refreshPush(){const sub=window.EvoluaPush?.status();const permission=window.Notification?.permission;const text=pushState?.textContent||'';const active=sub===true&&permission==='granted';const blocked=permission==='denied';status.dataset.state=active?'ok':blocked?'blocked':'idle';statusTitle.textContent=blocked?'Permissão bloqueada':active?'Inscrição push ativa':!navigator.onLine?'Sem conexão':/carregando|demorada/i.test(text)?'Conectando ao OneSignal':/erro|não foi possível/i.test(text)?'Falha de conexão':/serviço pronto/i.test(text)?'SDK conectado · falta permissão':sub===null?'Inscrição ainda não verificada':'Notificações não confirmadas';statusDetail.textContent=text;test.disabled=permission!=='granted'||!navigator.serviceWorker;}
const testOut=node('p','muted');testOut.setAttribute('role','status');const test=btn('Testar notificação neste dispositivo',async()=>{test.disabled=true;try{const reg=await navigator.serviceWorker.getRegistration(location.href);if(!reg?.active)throw Error('Service Worker ainda não está ativo.');await reg.showNotification('Evolua · teste',{body:'Se você recebeu este aviso, as notificações locais estão funcionando.',tag:'evolua-test',icon:'./assets/icon-192.png'});testOut.textContent='Teste solicitado ao navegador. Confira a central de notificações.';}catch(err){testOut.textContent='Teste não concluído: '+err.message;}finally{refreshPush();}});
const remote=node('a','button secondary','Abrir painel OneSignal para teste push real');remote.href='https://dashboard.onesignal.com/';remote.target='_blank';remote.rel='noopener noreferrer';push.append(test,testOut,node('small','muted','O botão testa a exibição local, não a entrega remota. Para testar com o app fechado, envie um push de teste para sua própria inscrição no painel OneSignal.'),remote);
new MutationObserver(refreshPush).observe(pushState,{childList:true,subtree:true,characterData:true});window.addEventListener('online',refreshPush);window.addEventListener('offline',refreshPush);window.addEventListener('focus',refreshPush);refreshPush();
// Estimate of Evolua localStorage bytes only; browser quota estimate is origin-wide.
const usage=node('div','ev29-storage private-value');const amount=node('strong');const breakdown=node('small');usage.append(node('span','muted','Armazenamento local do Evolua (estimativa)'),amount,breakdown);app.append(usage);
function format(bytes){return bytes>=1048576?(bytes/1048576).toFixed(2)+' MB':(bytes/1024).toFixed(1)+' KB';}
function refreshStorage(){try{let all=0,records=0;for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(!key?.startsWith('evolua.'))continue;const bytes=2*(key.length+(localStorage.getItem(key)||'').length);all+=bytes;if(key==='evolua.data.v1')records=bytes;}amount.textContent=format(all);breakdown.textContent='Registros e preferências: '+format(records)+' · Inclui cópias locais; não inclui cache, push ou backups baixados.';}catch{amount.textContent='Não disponível';breakdown.textContent='O navegador restringiu a leitura do armazenamento.';}}
const originalSummary=el('storage-summary');if(originalSummary)new MutationObserver(refreshStorage).observe(originalSummary,{childList:true,subtree:true,characterData:true});window.addEventListener('storage',refreshStorage);window.addEventListener('focus',refreshStorage);refreshStorage();
})();
