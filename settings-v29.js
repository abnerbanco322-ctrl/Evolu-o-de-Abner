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
for(const [v,t] of [['2.9.3','Central de lembretes responsiva e preparação do agendamento externo opcional.'],['2.9.2','Open Graph, compartilhamento, QR Code local e divulgação.'],['2.9.1','Feedback da comunidade, avaliações e sugestões.'],['2.9','Central de configurações responsiva, pesquisa, salvamento automático, diagnóstico push e zona de perigo.'],['2.8','Central de lembretes, filtros, horários, silêncio e novas cores.'],['2.7','Integração opcional com OneSignal.'],['2.0','Personalização visual e organização do painel.']]){const item=node('div','ev29-release');item.append(node('strong','','v'+v),node('p','muted',t));history.append(item);}
const known=new Set([profile,appearance,panel,goals,foods,push,backup,app,about]);
// Evolua 2.9.1 — formulário explícito; não lê dados de saúde.
const feedback=node('article','card ev291-feedback');
feedback.append(node('h2','','Sua opinião importa!'),node('p','muted','Ajude a melhorar o Evolua. Envie sugestões, erros, elogios ou reclamações.'));
const form=node('form','stack'); form.id='ev291-feedback-form';
const field=(title,control)=>{const l=node('label','',title);l.append(control);return l;};
const stars=node('div','ev291-stars');stars.setAttribute('role','group');stars.setAttribute('aria-label','Avaliação opcional de 1 a 5 estrelas');
let rating=0;
const starButtons=[];
for(let n=1;n<=5;n++){const b=btn('☆',()=>{rating=rating===n?0:n;starButtons.forEach((x,i)=>{x.textContent=i<rating?'★':'☆';x.setAttribute('aria-pressed',String(i+1===rating));x.classList.toggle('chosen',i<rating);});},'ev291-star');b.setAttribute('aria-label',n+' de 5 estrelas');b.setAttribute('aria-pressed','false');starButtons.push(b);stars.append(b);}
form.append(node('span','muted','Avaliação (opcional)'),stars);
const category=node('select');category.required=true;
for(const value of ['Sugestão de melhoria','Nova funcionalidade','Relatar um erro','Elogio','Reclamação','Outros']){const o=node('option','',value);o.value=value;category.append(o);}
const message=node('textarea');message.required=true;message.maxLength=3000;message.rows=5;message.placeholder='Conte o que podemos melhorar…';
const count=node('small','muted','0 / 3000');message.addEventListener('input',()=>count.textContent=message.value.length+' / 3000');
const anonymous=node('input');anonymous.type='checkbox';anonymous.defaultChecked=true;anonymous.checked=true;
const contact=node('div','stack');contact.hidden=true;const name=node('input');name.maxLength=100;name.autocomplete='name';const email=node('input');email.type='email';email.maxLength=254;email.autocomplete='email';contact.append(field('Nome (opcional)',name),field('E-mail para resposta (opcional)',email));
function syncContact(){contact.hidden=anonymous.checked;name.disabled=email.disabled=anonymous.checked;if(anonymous.checked){name.value='';email.value='';}}
anonymous.addEventListener('change',syncContact);syncContact();
const diagnostic=node('input');diagnostic.type='checkbox';
const honey=node('input');honey.type='text';honey.name='botcheck';honey.hidden=true;honey.tabIndex=-1;honey.autocomplete='off';
const consent=node('input');consent.type='checkbox';consent.required=true;
const privacyLink=node('a','','Política de privacidade do Web3Forms');privacyLink.href='https://web3forms.com/privacy';privacyLink.target='_blank';privacyLink.rel='noopener noreferrer';
const send=node('button','button primary','Enviar feedback');send.type='submit';
const result=node('p','muted');result.setAttribute('role','status');result.setAttribute('aria-live','polite');
const check=(control,text)=>{const l=node('label','ev291-check');l.append(control,node('span','',text));return l;};
form.append(field('Categoria',category),field('Mensagem',message),count,check(anonymous,'Enviar sem nome e e-mail'),contact,check(diagnostic,'Incluir navegador e sistema para ajudar no diagnóstico (opcional)'),honey,node('p','muted','A mensagem será encaminhada pelo Web3Forms ao desenvolvedor por e-mail. Não inclua informações de saúde, senhas ou outros dados sensíveis. Nenhum registro do diário é anexado. O serviço pode processar metadados da conexão.'),privacyLink,check(consent,'Concordo com o envio das informações acima.'),send,result);
feedback.append(form);
const feedbackPage=el('feedback');if(!feedbackPage)throw Error('Aba Feedback ausente');feedbackPage.append(feedback);
const endpoint='https://api.web3forms.com/submit';
const accessKey="0f0da3d6-658c-441b-af80-0268ce7a627d";
let sending=false,lastSent=0;
form.addEventListener('submit',async e=>{
 e.preventDefault();if(sending||!form.reportValidity())return;
 if(!message.value.trim()){result.textContent='Escreva uma mensagem antes de enviar.';return;}
 if(Date.now()-lastSent<60000){result.textContent='Aguarde um minuto antes de enviar outro feedback.';return;}
 if(!navigator.onLine){result.textContent='Você está sem internet. Tente novamente quando estiver conectado.';return;}
 if(honey.value){result.textContent='Não foi possível enviar.';return;}
 const payload={access_key:accessKey,subject:'Evolua — novo feedback',botcheck:false,categoria:category.value,avaliacao:rating?rating+'/5':'Não informada',message:message.value.trim(),versao:'2.9.3',identificacao:anonymous.checked?'Sem nome e e-mail':'Opcional'};
 if(!anonymous.checked){if(name.value.trim())payload.name=name.value.trim();if(email.value.trim())payload.email=email.value.trim();}
 if(diagnostic.checked)payload.navegador=navigator.userAgent;
 sending=true;send.disabled=true;send.textContent='Enviando…';result.textContent='';
 const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),30000);
 try{
  const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(payload),signal:controller.signal,credentials:'omit',referrerPolicy:'strict-origin-when-cross-origin'});
  const data=await response.json().catch(()=>null);
  if(!response.ok||data?.success!==true){const err=new Error('Envio não confirmado');err.httpStatus=response.status;throw err;}
  lastSent=Date.now();form.reset();rating=0;starButtons.forEach(b=>{b.textContent='☆';b.classList.remove('chosen');b.setAttribute('aria-pressed','false');});syncContact();count.textContent='0 / 3000';result.textContent='Feedback recebido pelo serviço de envio. Obrigado por ajudar o Evolua!';
 }catch(err){result.textContent='Não foi possível confirmar o envio. Sua mensagem foi mantida. Verifique a conexão e tente novamente; se o erro persistir, informe o desenvolvedor.';console.warn('Evolua: envio de feedback não confirmado.',err.name,err.httpStatus||'sem status HTTP');if(err.httpStatus)result.textContent+=' (HTTP '+err.httpStatus+')';}
 finally{clearTimeout(timeout);sending=false;send.disabled=false;send.textContent='Enviar feedback';}
});

// Evolua v2.9.2 — compartilhamento, sem serviços externos para o QR.
const shareCard=node('article','card ev292-share');
shareCard.id='ev292-share';
const shareURL='https://abnerbanco322-ctrl.github.io/Evolu-o-de-Abner/';
const shareTitle='Evolua — Sua melhor versão começa hoje';
const shareText='Acompanhe sua alimentação, hidratação, hábitos e evolução pessoal em um só aplicativo.';
const shareStatus=node('p','muted');shareStatus.setAttribute('role','status');
const shareLink=node('input');shareLink.type='url';shareLink.readOnly=true;shareLink.value=shareURL;shareLink.setAttribute('aria-label','Endereço oficial do Evolua');
async function copyShare(){try{if(!navigator.clipboard?.writeText)throw Error('Clipboard indisponível');await navigator.clipboard.writeText(shareURL);shareStatus.textContent='Link copiado!';}catch{shareLink.focus();shareLink.select();shareStatus.textContent='Selecione e copie o link manualmente.';}}
const shareNative=btn('Compartilhar Evolua',async()=>{if(typeof navigator.share!=='function'){await copyShare();return;}try{await navigator.share({title:shareTitle,text:shareText,url:shareURL});shareStatus.textContent='Compartilhamento concluído.';}catch(err){if(err.name!=='AbortError'){shareStatus.textContent='Não foi possível compartilhar. Use Copiar link.';}}},'button primary');
const copyButton=btn('Copiar link',copyShare);
const shareWA=node('a','button secondary','Compartilhar no WhatsApp');shareWA.href='https://wa.me/?text='+encodeURIComponent(shareTitle+'\n'+shareText+'\n'+shareURL);shareWA.target='_blank';shareWA.rel='noopener noreferrer';
const qrImg=node('img','ev292-qr');qrImg.src='./assets/qr-evolua.png';qrImg.alt='QR Code para abrir o Evolua';qrImg.width=220;qrImg.height=220;
const qrDownload=node('a','button secondary','Baixar QR Code');qrDownload.href='./assets/qr-evolua.png';qrDownload.download='qr-evolua.png';
const shareActions=node('div','stack');shareActions.append(shareNative,copyButton,shareWA,shareLink,shareStatus);
const qrArea=node('div','ev292-qr-area');qrArea.append(qrImg,node('small','muted','Escaneie com a câmera para abrir o Evolua.'),qrDownload);
shareCard.append(node('h2','','Compartilhar Evolua'),node('p','muted','Convide outras pessoas a conhecer o aplicativo.'),shareActions,qrArea);

const groups=[
 ['profile','Meu perfil','Nome e identificação local','♙','PESSOAL',[profile],'nome conta cadastro'],
 ['goals','Metas e objetivos','Peso, água, proteína e preferências','◎','PESSOAL',[goals],'agua hidratacao beber liquido ml peso pesagem medicamento tratamento proteina'],
 ['appearance','Aparência','Temas, cores e organização do painel','◈','PESSOAL',[appearance,panel],'tema cor paleta animacao cards layout'],
 ['notifications','Notificações','Push, lembretes e horários','♧','PESSOAL',[push,reminderCard],'agua aviso alerta push onesignal silencio horarios refeicao'],
 ['foods','Banco de alimentos','Catálogo e alimentos personalizados','▤','GERENCIAMENTO',[foods],'comida refeicao alimento calorias'],
 ['backup','Dados e backup','Exportar, importar e recuperar','▣','GERENCIAMENTO',[backup],'dados json csv senha backup restaurar'],
 ['privacy','Privacidade e segurança','Proteção e permissões','◇','GERENCIAMENTO',[privacy],'privacidade seguranca ocultar permissao'],
 ['app','Armazenamento e instalação','Espaço utilizado e modo offline','▯','GERENCIAMENTO',[app],'armazenamento espaco memoria instalar pwa offline'],
 ['share','Compartilhar Evolua','Link, WhatsApp e QR Code','↗','INFORMAÇÕES',[shareCard],'compartilhar divulgar convite copiar link whatsapp qr code'],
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
const home=el('home');if(home){const shortcut=node('article','card');shortcut.id='ev291-home-feedback';shortcut.append(node('h2','','Tem alguma sugestão?'),node('p','muted','Ajude a construir um Evolua melhor.'),btn('Enviar feedback',()=>{switchTab('feedback');}));home.append(shortcut);}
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
