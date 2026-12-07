/* Testes locais opcionais: node TESTES.js (Node instalado). Não é necessário para usar o app. */
const fs=require('fs'), vm=require('vm'), assert=require('assert/strict'), path=require('path');
const read=n=>fs.readFileSync(path.join(__dirname,n),'utf8');
const app=read('app.js');
const config=app.split('// 04. LOCALSTORAGE')[0];
const calc=app.slice(app.indexOf('function sumItems('),app.indexOf('// 06. NAVEGAÇÃO'));
vm.runInNewContext(read('foods-extra.js')+'\n'+read('meal-tools.js')+'\n'+config+'\n'+calc+`\n
const check=(text, expected)=>{const got=MealTools.parse(text,FOODS).map(x=>[x.food?.name||null,x.grams]);assert.equal(JSON.stringify(got),JSON.stringify(expected),text);};
assert.equal(FOODS.length,283);
assert.equal(new Set(FOODS.map(f=>f.id)).size,283);
assert(FOODS.every(f=>f.kcal>=0&&f.kcal<=1000&&f.protein>=0&&f.protein<=100));
check('150g de arroz, duas colheres de feijão e dois ovos fritos',[['Arroz branco cozido',150],['Feijão carioca cozido',40],['Ovo de galinha frito',100]]);
check('100g de aroz, 2 ovos mexidos',[['Arroz branco cozido',100],['Ovo de galinha mexido',100]]);
check('200g frango grelhado, 100g batata assada',[['Peito de frango sem pele grelhado',200],['Batata inglesa assada',100]]);
check('2 fatias de pão de forma, 1 copo de leite',[['Pão de forma branco',50],['Leite integral',206]]);
check('1/2 xícara de arroz',[['Arroz branco cozido',80]]);
check('1,5 concha de feijão',[['Feijão carioca cozido',150]]);
check('duas goiabas',[['Goiaba vermelha crua',200]]);
check('50g de xyzabc',[[null,0]]);
check('arroz e feijão',[['Arroz branco cozido',0],['Feijão carioca cozido',0]]);
check('1 lata de energético zero',[['Energético zero',0]]);
check('473 ml de energético zero',[['Energético zero',473]]);
const old=fresh();old.days['2026-12-01']={water:1000,weight:80,meals:{breakfast:{status:'done',note:'pão',items:[]},lunch:{status:'done',note:'',items:[{foodId:'base-0',name:'Arroz branco cozido',grams:100,kcal:128,protein:2.5}]}}};
assert(validBackup(old));assert.equal(totalsFor(old.days['2026-12-01']).kcal,128);assert.equal(totalsFor(old.days['2026-12-01']).count,1);
old.days['2026-12-01'].meals.breakfast.items.push({foodId:'extra-0',name:'Arroz parboilizado cozido',grams:100,kcal:123,protein:2.9});assert(validBackup(old));assert.equal(totalsFor(old.days['2026-12-01']).kcal,251);assert.equal(totalsFor(old.days['2026-12-01']).count,2);
console.log('OK: catálogo, interpretação, unidades, correção, alimento desconhecido, backup v1 e totais.');`,{assert,console});
