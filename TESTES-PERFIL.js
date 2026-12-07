/* Testa a lógica real de persistência com armazenamentos simulados independentes. */
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const app=fs.readFileSync(__dirname+'/app.js','utf8');
const pre=app.slice(0,app.indexOf('// Cria uma cópia dos dados atuais.'));
const profile=app.slice(app.indexOf('function saveProfileName('),app.indexOf("$('welcome').addEventListener('cancel'"));
function context(storage=new Map()){
  const elements={};
  const c=vm.createContext({EXTRA_FOODS:[],document:{getElementById:id=>elements[id]??={}},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}});
  vm.runInContext(pre+'\nconst clone=()=>JSON.parse(JSON.stringify(state));\n'+profile,c);
  return {run:s=>vm.runInContext(s,c),storage};
}
const a=context(),b=context();
assert.equal(a.run('profileName()'),'');
assert.equal(a.run('Object.keys(state.days).length'),0);
assert.equal(a.run("saveProfileName('   ')"),false);
assert.equal(a.run("saveProfileName('A'.repeat(61))"),false);
assert.equal(a.run("saveProfileName('  Pessoa   A  ')"),true);
assert.equal(a.run('profileName()'),'Pessoa A');
assert.equal(context(a.storage).run('profileName()'),'Pessoa A');
assert.equal(b.run('profileName()'),'');
assert.equal(b.run("saveProfileName('Pessoa B')"),true);
assert.equal(a.run('profileName()'),'Pessoa A');
const legacy={version:1,days:{'2026-12-01':{weight:80,water:500,meals:{}}},foods:[],settings:{waterGoal:2000}};
const old=context(new Map([['evolua.data.v1',JSON.stringify(legacy)]]));
assert.equal(old.run('profileName()'),'');
assert.equal(old.run("saveProfileName('Pessoa antiga')"),true);
const saved=JSON.parse(old.storage.get('evolua.data.v1'));
assert.deepEqual(saved.days,legacy.days);assert.equal(saved.settings.waterGoal,2000);
assert.equal(saved.settings.name,'Pessoa antiga');
assert.equal(old.run("saveProfileName('Nome novo')"),true);
assert.deepEqual(JSON.parse(old.storage.get('evolua.data.v1')).days,legacy.days);
console.log('OK: nome vazio, validação, persistência, isolamento, edição e migração de dados antigos.');
