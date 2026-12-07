const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const code=fs.readFileSync(__dirname+'/notifications.js','utf8');
async function run(){
const map=new Map(), nodes=new Map();let appended=0,opts,unsub=0,offlineUnsub=0,activated=0,disabled=0;
const get=id=>{if(!nodes.has(id))nodes.set(id,{});return nodes.get(id);};
const origin='https://abnerbanco322-ctrl.github.io',base='/Evolu-o-de-Abner/';
const reg=(scope,isPush)=>({scope,pushManager:{getSubscription:async()=>({unsubscribe:async()=>{if(isPush)unsub++;else offlineUnsub++;return true;}})}});
const push={optedIn:false,id:null,token:null,addEventListener(){},optIn(){activated++;this.optedIn=true;this.id='id';this.token='token';},optOut(){disabled++;this.optedIn=false;}};
const os={init:async x=>{opts=x;},User:{PushSubscription:push},Notifications:{isPushSupported:()=>true,setDefaultUrl:u=>assert.equal(u,origin+base),addEventListener(){}}};
const ctx={console,setTimeout,clearTimeout,localStorage:{getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)},document:{getElementById:get,createElement:()=>({remove(){}}),head:{append(){appended++;}}},location:{origin,pathname:base},navigator:{onLine:true,userAgent:'Chrome',serviceWorker:{getRegistrations:async()=>[reg(origin+base,false),reg(origin+base+'push/onesignal/',true)]}},Notification:{permission:'default'},PushManager:function(){},isSecureContext:true,matchMedia:()=>({matches:false}),addEventListener(){},__EVOLUA_TEST__:true};ctx.window=ctx;vm.createContext(ctx);vm.runInContext(code,ctx);
assert.equal(appended,0);assert.equal(get('push-enable').hidden,true);
get('push-prepare').onclick();assert.equal(appended,1);await ctx.OneSignalDeferred[0](os);
assert.equal(opts.serviceWorkerPath,'Evolu-o-de-Abner/push/onesignal/OneSignalSDKWorker.js');assert.equal(opts.serviceWorkerParam.scope,base+'push/onesignal/');assert.equal(opts.autoResubscribe,false);assert.equal(opts.promptOptions.slidedown.prompts[0].autoPrompt,false);assert.equal(activated,0);
await get('push-enable').onclick();assert.equal(activated,1);assert.equal(ctx.EvoluaPushTest.subscribed(),true);assert.equal(ctx.EvoluaPush.requiresReset(),true);
await get('push-disable').onclick();assert.equal(disabled,1);assert.equal(unsub,1);assert.equal(offlineUnsub,0);assert.equal(ctx.EvoluaPush.requiresReset(),false);
// Unsupported browser must render without throwing.
const ctx2={...ctx,Notification:undefined,PushManager:undefined,OneSignalDeferred:undefined};delete ctx2.Notification;delete ctx2.PushManager;ctx2.window=ctx2;vm.createContext(ctx2);vm.runInContext(code,ctx2);assert.match(get('push-status').textContent,/não oferece suporte/);
console.log('OK: consentimento, caminho/escopo, permissão explícita, cancelamento, worker offline preservado e navegador incompatível (SDK simulado).');
}run().catch(e=>{console.error(e);process.exitCode=1;});
