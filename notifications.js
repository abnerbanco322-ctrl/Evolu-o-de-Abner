/* Evolua 2.7 — Web Push opcional. Nenhum dado do perfil é enviado pela integração. */
(() => {
'use strict';
const APP_ID='a431fec6-3281-48c9-b9ad-3ee151bfc5af';
const ORIGIN='https://abnerbanco322-ctrl.github.io';
const BASE='/Evolu-o-de-Abner/';
const SCOPE=BASE+'push/onesignal/';
const KEY='evolua.push.consent.v1';
const SDK='https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js';
const byId=id=>document.getElementById(id);
const prepare=byId('push-prepare'),enable=byId('push-enable'),disable=byId('push-disable'),status=byId('push-status');
let os=null,loading=false,busy=false;
const read=()=>{try{return localStorage.getItem(KEY);}catch{return null;}};
function set(v){localStorage.setItem(KEY,v);}
const say=t=>{status.textContent=t;};
const supportedOrigin=()=>location.origin===ORIGIN&&location.pathname.startsWith(BASE)&&window.isSecureContext;
const ios=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const installed=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
const sub=()=>os?.User?.PushSubscription;
const subscribed=()=>!!(sub()?.optedIn&&sub()?.id&&sub()?.token);
function render(){
  const on=subscribed();
  prepare.hidden=!!os||loading;
  enable.hidden=!os||on||window.Notification?.permission==='denied';
  disable.hidden=!(on||read()==='on'||read()==='prepared');
  prepare.disabled=enable.disabled=disable.disabled=busy||loading||!navigator.onLine;
  if(loading){say('Carregando o serviço de notificações…');return;}
  if(!supportedOrigin()){say('Notificações push disponíveis somente no site publicado do Evolua.');prepare.disabled=true;return;}
  if(ios()&&!installed()){say('No iPhone/iPad, adicione o Evolua à Tela de Início e abra por lá.');prepare.disabled=true;return;}
  if(!navigator.onLine){say('Sem internet. Os registros locais continuam disponíveis.');return;}
  if(!('Notification' in window)||!('serviceWorker' in navigator)||!('PushManager' in window)){say('Este navegador não oferece suporte a notificações push.');prepare.disabled=true;return;}
  if(Notification.permission==='denied'){say('Permissão bloqueada. Libere as notificações nas configurações do navegador ou aparelho.');return;}
  if(on){say('Notificações ativadas neste dispositivo.');return;}
  if(os){say('Serviço pronto. Toque em Permitir notificações para concluir.');return;}
  say(read()==='on'?'Inscrição salva. Conecte-se ao serviço para verificar o estado.':'Notificações desativadas. Configure somente se desejar recebê-las.');
}
function initOptions(){return {appId:APP_ID,serviceWorkerPath:SCOPE.slice(1)+'OneSignalSDKWorker.js',serviceWorkerParam:{scope:SCOPE},autoResubscribe:false,notifyButton:{enable:false},promptOptions:{slidedown:{prompts:[{type:'push',autoPrompt:false}]}},welcomeNotification:{disable:true},persistNotification:false,notificationClickHandlerMatch:'exact',notificationClickHandlerAction:'navigate'};}

function load() {
  if (os || loading || !navigator.onLine || !supportedOrigin()) return;

  if (ios() && !installed()) return render();

  if (!('Notification' in window) ||
      !('PushManager' in window) ||
      !navigator.serviceWorker) return render();

  if (load.started) {
    location.reload();
    return;
  }

  try {
    if (read() !== 'on') set('prepared');
  } catch {
    say('Não foi possível salvar a escolha.');
    return;
  }

  load.started = true;
  loading = true;
  render();

  console.log('[Evolua] Carregando OneSignal...');

  const script = document.createElement('script');
  script.src = SDK;
  script.async = true;

  const timer = setTimeout(() => {
    console.warn('[Evolua] Inicialização demorada.');
    say('Conexão demorada. O serviço ainda está inicializando...');
  }, 45000);

  function fail(msg) {
    clearTimeout(timer);
    loading = false;
    render();
    prepare.textContent = 'Recarregar para tentar novamente';
    say(msg);
  }

  window.OneSignalDeferred = window.OneSignalDeferred || [];

  window.OneSignalDeferred.push(async OneSignal => {
    try {
      OneSignal.Debug?.setLogLevel?.('trace');

      console.log('[Evolua] Inicializando SDK...');

      await OneSignal.init(initOptions());

      console.log('[Evolua] SDK inicializado!');

      if (!OneSignal.Notifications.isPushSupported()) {
        throw new Error('Push não suportado');
      }

      OneSignal.Notifications.setDefaultUrl(ORIGIN + BASE);

      os = OneSignal;

      os.User.PushSubscription.addEventListener('change', () => {
        if (subscribed() && read() !== 'off') {
          try { set('on'); } catch {}
        }
        render();
      });

      os.Notifications.addEventListener(
        'permissionChange', () => render()
      );

      clearTimeout(timer);
      loading = false;
      render();

    } catch (error) {
      console.error('[Evolua] Erro OneSignal:', error);
      fail('Erro OneSignal: ' + (error?.message || String(error)));
    }
  });

  script.onerror = () => {
    fail('Não foi possível baixar o SDK do OneSignal.');
  };

  document.head.append(script);
}
prepare.onclick=load;
enable.onclick=async()=>{
  if(!os||busy||!navigator.onLine)return;
  busy=true;render();
  try{
    set('on');
    // Invocar diretamente no clique: necessário para a permissão nativa do Safari iOS.
    await sub().optIn();
    render();
    if(!subscribed())say(Notification.permission==='denied'?'Permissão bloqueada nas configurações do aparelho.':'Aguardando permissão e confirmação da inscrição.');
  }catch{say('Não foi possível ativar. Tente novamente.');}
  finally{busy=false;const message=status.textContent;render();if(!subscribed())say(message);}
};
async function stop(){
  if(window.EvoluaReminder293 && !await window.EvoluaReminder293.pauseForReset())throw Error('Agendamento externo ainda ativo. Conecte-se à internet e tente novamente.');
  if(os&&sub())await sub().optOut();
  // Cancela também a inscrição no navegador, sem tocar no worker offline.
  const regs=await navigator.serviceWorker.getRegistrations();
  for(const reg of regs){if(reg.scope!==ORIGIN+SCOPE)continue;const subscription=await reg.pushManager.getSubscription();if(subscription&&!await subscription.unsubscribe())throw Error('Falha no cancelamento');}
  set('off');
}
disable.onclick=async()=>{
  if(busy)return;busy=true;render();
  try{await stop();render();say('Notificações desativadas neste dispositivo.');}
  catch{say('Não foi possível confirmar a desativação. Tente novamente.');}
  finally{busy=false;const message=status.textContent;render();if(!subscribed())say(message);}
};
window.EvoluaPush={subscriptionId:()=>subscribed()?sub()?.id:null,status:()=>os?subscribed():read()==='on'?null:false,requiresReset:()=>['on','prepared'].includes(read()),reset:async()=>{await stop();}};
window.addEventListener('online',render);window.addEventListener('offline',render);
render();if(read()==='on')load();
if(globalThis.__EVOLUA_TEST__===true)window.EvoluaPushTest={initOptions,supportedOrigin,subscribed};
})();
