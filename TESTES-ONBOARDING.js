/* Testes da migração e persistência do onboarding sem dados reais. */
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const app=fs.readFileSync(__dirname+'/app.js','utf8');
const pre=app.slice(0,app.indexOf('// Cria uma cópia dos dados atuais.'));
const profile=app.slice(app.indexOf('function saveProfileName('),app.indexOf("$('welcome').addEventListener('cancel'"));
const elements={}, storage=new Map();
const c=vm.createContext({assert,console,EXTRA_FOODS:[],document:{getElementById:id=>elements[id]??={}},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}});
vm.runInContext(pre+'\nconst clone=()=>JSON.parse(JSON.stringify(state));\n'+profile+`
assert.equal(state.settings.onboarding,'new');
assert.equal(saveProfileName('Teste'),true);
assert.equal(state.settings.onboarding,'pending');
assert.equal(migrateSettings(JSON.parse(JSON.stringify(state))).settings.onboarding,'pending');
for(const status of ['done','dismissed']){const n=clone();n.settings.onboarding=status;assert(persist(n));assert(saveProfileName('Outro nome'));assert.equal(state.settings.onboarding,status);assert.equal(migrateSettings(clone()).settings.onboarding,status);}
const old={version:1,days:{'2026-12-01':{meals:{},water:500,weight:80}},foods:[],settings:{name:'Antigo',waterGoal:2000}};
assert(validBackup(old));const days=JSON.stringify(old.days);migrateSettings(old);assert.equal(old.settings.onboarding,'done');assert.equal(JSON.stringify(old.days),days);
old.settings.onboarding='invalid';assert(!validBackup(old));
console.log('OK: onboarding novo, pendente, concluído, dispensado e migração de perfil anterior.');
`,c);
