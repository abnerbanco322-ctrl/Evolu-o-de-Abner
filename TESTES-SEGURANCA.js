/* Testa a implementação de criptografia do app com Web Crypto do Node, sem dados pessoais. */
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),{webcrypto}=require('node:crypto');
const source=fs.readFileSync(__dirname+'/safety.js','utf8');
const cryptoCode=source.slice(source.indexOf('const b64='),source.indexOf('let action=null;'));
const cellCode=source.slice(source.indexOf('function cell('),source.indexOf('function makeCSV('));
const ctx={crypto:webcrypto,TextEncoder,TextDecoder,btoa,atob,console,assert};
vm.runInNewContext('const LIMIT=20*1024*1024,ITERATIONS=600000;'+cryptoCode+cellCode+`
(async()=>{const x={version:1,settings:{name:'Teste fictício',proteinGoal:100},days:{},foods:[]};const pass='senha ficticia de teste';const a=await encrypt(x,pass),b=await encrypt(x,pass);assert.notEqual(a.iv,b.iv);assert.notEqual(a.salt,b.salt);assert.equal(JSON.stringify(await decrypt(a,pass)),JSON.stringify(x));assert(!JSON.stringify(a).includes('Teste fictício'));await assert.rejects(()=>decrypt(a,'senha incorreta'));const altered={...a,data:(a.data[0]==='A'?'B':'A')+a.data.slice(1)};await assert.rejects(()=>decrypt(altered,pass));assert.equal(cell('=1+1'), String.fromCharCode(34,39)+'=1+1'+String.fromCharCode(34));assert.equal(cell('texto \"seguro\"'),'\"texto \"\"seguro\"\"\"');console.log('OK: AES-GCM, PBKDF2, salt/IV, senha errada, adulteração e escape de CSV.');})().catch(e=>{console.error(e);throw e;});`,ctx);
