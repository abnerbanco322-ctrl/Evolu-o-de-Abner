/* Testes de preferências, datas e migração, sem gravar dados reais. */
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const app=fs.readFileSync(__dirname+'/app.js','utf8');
const config=app.split('// 04. LOCALSTORAGE')[0];
vm.runInNewContext(config+`
const n=fresh();assert.equal(n.settings.weightInterval,null);assert.equal(n.settings.treatmentDay,null);assert.equal(n.settings.weightReminder,false);assert.equal(n.settings.treatmentEnabled,false);assert.equal(n.settings.weightGoal,null);assert(validBackup(n));
for(const i of [1,2,3,4,10,100,365])assert(validInterval(i));
for(const i of [0,-1,1.5,NaN,Infinity,'3'])assert(!validInterval(i));
assert.equal(weightDue('2026-12-07',5),'2026-12-12');assert.equal(weightDue('2026-12-31',1),'2027-01-01');assert.equal(weightDue('2026-12-07',Number.MAX_SAFE_INTEGER),null);
const p=n.settings;p.treatmentEnabled=true;p.treatmentReminder=true;p.treatmentDay=0;assert.equal(applicationDue(p,'2026-12-07',false),'2026-12-13');assert.equal(applicationDue(p,'2026-12-13',true),'2026-12-20');p.treatmentReminder=false;assert.equal(applicationDue(p,'2026-12-07',false),null);
p.weightGoal=70;p.weightObjective='lose';assert(goalStatus(p,{weight:80}).detail.includes('Faltam'));assert.equal(goalStatus(p,{weight:80}).progress,-10);assert.equal(goalStatus(p,{weight:70}).progress,0);p.weightObjective='gain';assert(goalStatus(p,{weight:60}).detail.includes('Faltam'));p.weightObjective='maintain';assert(goalStatus(p,{weight:75}).detail.includes('acima'));assert.equal(backupFilename('João da Silva','2026-12-07'),'Evolua_Joao_da_Silva_2026-12-07.json');
const old={version:1,days:{'2026-12-01':{meals:{},water:1000,weight:80,treatment:{time:'10:00',dose:'',notes:''}}},foods:[],settings:{name:'Teste',waterGoal:2000}};assert(validBackup(old));const before=JSON.stringify(old.days);migrateSettings(old);assert.equal(JSON.stringify(old.days),before);assert.equal(old.settings.weightInterval,3);assert.equal(old.settings.treatmentDay,4);old.settings.weightReminder=false;old.settings.treatmentEnabled=false;migrateSettings(old);assert.equal(old.settings.weightReminder,false);assert.equal(old.settings.treatmentEnabled,false);assert(validBackup(old));old.settings.weightInterval=-2;assert(!validBackup(old));
console.log('OK: preferências iniciais, intervalos, calendário, lembretes, metas, nome de backup e migração.');
`,{assert,console,EXTRA_FOODS:[]});
