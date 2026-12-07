/* Evolua — interpretação local de refeições, sem API de IA. */
const MealTools = (() => {
  const normalize = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9\s]/g,' ').trim().replace(/\s+/g,' ');
  const aliases = {
    'arroz':'arroz branco cozido','feijao':'feijao carioca cozido','frango':'peito de frango sem pele grelhado','ovo':'ovo de galinha cozido','ovos':'ovo de galinha cozido','macarrao':'macarrao cozido sem molho','batata':'batata inglesa cozida','banana':'banana prata crua','maca':'maca fuji com casca','pao':'pao frances','queijo':'queijo mucarela','mussarela':'queijo mucarela','muçarela':'queijo mucarela','cafe':'cafe coado sem acucar','leite':'leite integral','bife':'bife bovino frito','carne moida':'carne moida bovina cozida','aipim':'mandioca cozida','macaxeira':'mandioca cozida','mandioca':'mandioca cozida','tilapia':'tilapia grelhada','salmao':'salmao grelhado','cuscuz':'cuscuz de milho cozido','tapioca':'tapioca pronta sem recheio','whey':'whey protein concentrado generico','mortandela':'mortadela','energetico sem acucar':'energetico zero','monster zero':'energetico zero','refrigerante sem acucar':'refrigerante zero','coca zero':'refrigerante zero','coca cola':'refrigerante comum','pao frances':'pao frances','pao de forma':'pao de forma branco','cafe com leite':'cafe com leite sem acucar','frango frito':'peito de frango sem pele frito','frango assado':'peito de frango sem pele assado','frango cozido':'peito de frango sem pele cozido','frango grelhado':'peito de frango sem pele grelhado','batata frita':'batata inglesa frita','batata assada':'batata inglesa assada','batata cozida':'batata inglesa cozida','ovo frito':'ovo de galinha frito','ovo mexido':'ovo de galinha mexido','ovo cozido':'ovo de galinha cozido','ovo cru':'ovo de galinha cru','leite em po':'leite em po integral','iogurte':'iogurte natural integral','goiaba':'goiaba vermelha crua','morango':'morango cru','laranja':'laranja pera crua','salada':'','carne':''
  };
  const mode = s => normalize(s).match(/\b(frit[oa]s?|assad[oa]s?|cozid[oa]s?|grelhad[oa]s?|refogad[oa]s?|mexid[oa]s?|cr[ua][ua]?[s]?|empanad[oa]s?)\b/)?.[0]?.replace(/(?:o|a)s?$/,'') || '';
  const singular = w => ({ovos:'ovo',goiabas:'goiaba',laranjas:'laranja',macas:'maca',morangos:'morango',peras:'pera',paes:'pao',bifes:'bife',bananas:'banana',batatas:'batata',fritos:'frito',fritas:'frita',cozidos:'cozido',cozidas:'cozida',assados:'assado',assadas:'assada',grelhados:'grelhado',grelhadas:'grelhada',mexidos:'mexido',mexidas:'mexida',fatias:'fatia'})[w] || w;
  const clean = s => normalize(s).split(' ').map(singular).join(' ').replace(/\b(?:estimativa|generico)\b/g,'').trim().replace(/\s+/g,' ');
  const words = s => clean(s).split(' ').filter(w=>w&&!['de','da','do','das','dos','em','com','a','ao','e'].includes(w));
  function distance(a,b) {let row=Array.from({length:b.length+1},(_,i)=>i); for(let i=1;i<=a.length;i++){let last=row[0];row[0]=i;for(let j=1;j<=b.length;j++){const old=row[j];row[j]=Math.min(row[j]+1,row[j-1]+1,last+(a[i-1]!==b[j-1]));last=old;}}return row[b.length];}
  function find(query,foods,limit=12){
    const q=clean(query); if(!q)return foods.slice(0,limit).map(food=>({food,score:1}));
    const correctedAlias = !aliases[q] && q.length>=4 ? Object.keys(aliases).filter(k=>aliases[k] && k.split(' ').length===q.split(' ').length && distance(q,k)===1).sort((a,b)=>a.length-b.length)[0] : null; const a=aliases[q] || aliases[correctedAlias]; const qs=words(q); const prep=mode(q);
    return foods.map(food=>{const n=clean(food.name), ns=words(n);let score=0;
      if(n===q)score=1; else if(a&&n===a)score=correctedAlias?.95:.99; else if(a&&n.includes(a))score=correctedAlias?.92:.96;
      else {let sum=0;for(const w of qs){let best=0;for(const v of ns){const d=distance(w,v);const ratio=1-d/Math.max(w.length,v.length);best=Math.max(best,w===v?1:w.length>=3&&v.startsWith(w)?.82:ratio>=.66&&w.length>=4?ratio*.91:0);}sum+=best;}score=(sum/Math.max(qs.length,1))*.93 - Math.max(0,ns.length-qs.length)*.012; if(n.startsWith(q))score=Math.max(score,.9);}
      if(prep && mode(n)!==prep)score-=.55;
      if(!prep&&!(a&&n.includes(a))&&mode(n)==='cru'&&!/fruta|banana|maca|laranja|tomate|alface|pera|manga|uva|mamao|pepino|repolho|rucula/.test(n))score-=.14;
      return {food,score};}).filter(x=>x.score>.30).sort((a,b)=>b.score-a.score||a.food.name.localeCompare(b.food.name,'pt-BR')).slice(0,limit);
  }
  const units={g:'gramas',kg:'quilogramas',ml:'mililitros',l:'litros',un:'unidade',fatia:'fatia',sopa:'colher de sopa',cha:'colher de chá',servir:'colher de servir',concha:'concha',xicara:'xícara',copo:'copo',lata:'lata',porcao:'porção',scoop:'scoop',pedaço:'pedaço'};
  function factor(food,unit){if(unit==='g')return 1;if(unit==='kg')return 1000;const n=clean(food?.name);const liquid=/^(leite(?! em po| condensado)|cafe|cha|suco|agua|refrigerante|energetico)/.test(n);if(unit==='ml'||unit==='l')return liquid?(unit==='l'?1000:1)*(n.startsWith('leite')?1.03:1):null;
    const table=[
      [/^arroz.*cozido|^risoto|^arroz a grega/,{sopa:25,servir:50,xicara:160,porcao:150}],
      [/^feijao|^lentilha|^grao de bico|^ervilha.*cozida/,{sopa:20,servir:45,concha:100,xicara:170,porcao:100}],
      [/^ovo de codorna/,{un:10}], [/^ovo de galinha/,{un:50}], [/^clara/,{un:33}], [/^gema/,{un:17}], [/^omelete/,{un:100,porcao:100}],
      [/^pao frances/,{un:50}], [/^pao de forma|^pao integral/,{fatia:25,un:25}], [/^pao de queijo/,{un:25}], [/^pao de hamburguer|^pao de leite|^pao sirio/,{un:50}],
      [/^banana/,{un:80}], [/^maca|^pera/,{un:130}], [/^laranja|^tangerina/,{un:130}], [/^goiaba .*crua/,{un:100}], [/^manga/,{un:200,fatia:80}], [/^morango/,{un:12}], [/^uva/,{un:5}], [/^mamao|^melancia|^melao|^abacaxi/,{fatia:100}], [/^tomate/,{un:90,fatia:15}], [/^alface/,{un:10}], [/^batata/,{un:100,porcao:100}], [/^cenoura/,{un:80}],
      [/^queijo|^ricota/,{fatia:25,pedaço:30}], [/^mortadela|^presunto|^peito de peru|^salame/,{fatia:15}], [/^requeijao|^cream cheese|^pasta de amendoim/,{sopa:20,cha:5}], [/^manteiga|^margarina/,{sopa:14,cha:5}], [/^oleo|^azeite/,{sopa:13,cha:4.5}], [/^acucar/,{sopa:12,cha:4}], [/^mel/,{sopa:20,cha:7}], [/^aveia|^granola|^farinha|^fuba|^chia|^linhaça|^achocolatado/,{sopa:10,cha:3,xicara:90}],
      [/^whey/,{scoop:30,sopa:10}], [/^macarrao|^nhoque/,{servir:50,xicara:140,porcao:150}], [/^peito de frango|^bife|^patinho|^alcatra|^tilapia|^salmao|^carne moida|^contrafile/,{un:100,porcao:100,pedaço:100}], [/^hamburguer|^salsicha|^linguica|^coxinha|^pastel|^esfiha|^empada|^kibe/,{un:80}], [/^pizza/,{fatia:100,pedaço:100}], [/^bolo/,{fatia:60,pedaço:60}], [/^biscoito|^torrada/,{un:8}], [/^iogurte/,{copo:170,un:170}], [/^sardinha em|^atum em/,{lata:120}], [/^energetico/,{copo:200}], [/^refrigerante/,{lata:350,copo:200}]
    ];
    for(const [re,vals] of table)if(re.test(n)&&vals[unit])return vals[unit];
    if(liquid){if(unit==='lata'&&n.startsWith('energetico'))return null;const density=n.startsWith('leite')?1.03:1;return ({copo:200,xicara:240,sopa:15,cha:5,lata:350}[unit]||0)*density||null;}
    return null;
  }
  const numberWords={um:'1',uma:'1',dois:'2',duas:'2',tres:'3',quatro:'4',cinco:'5',seis:'6',sete:'7',oito:'8',nove:'9',dez:'10',meio:'0.5',meia:'0.5',cem:'100',cento:'100',duzentos:'200',duzentas:'200',trezentos:'300',trezentas:'300'};
  const unitRe='quilogramas?|quilos?|kg|gramas?|g|mililitros?|ml|litros?|l|unidades?|un|fatias?|colheres?\\s+de\\s+sopa|colheres?\\s+de\\s+cha|colheres?\\s+de\\s+servir|colheres?|conchas?|xicaras?|copos?|latas?|porcoes?|porcao|scoops?|medidores?|pedacos?';
  function parse(text,foods){let s=String(text).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/(\d),(\d)/g,'$1.$2').replace(/\b(\d+)\s*\/\s*(\d+)\b/g,(_,a,b)=>Number(b)?String(Number(a)/Number(b)):'0').replace(/\b(\d+)\s+e\s+mei[oa]\b/g,(_,a)=>String(Number(a)+.5)).replace(/\b(um|uma|dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|meio|meia|cem|cento|duzentos|duzentas|trezentos|trezentas)\b/g,w=>numberWords[w]);
    s=s.replace(/\b(\d+)\s+e\s+0\.5\b/g,(_,a)=>String(Number(a)+.5));
    s=s.replace(/^\s*(?:hoje\s+)?(?:eu\s+)?(?:comi|bebi|tomei|almoc[ei]+|jantei)\s+/,'');
    const parts=s.replace(/agua e sal/g,'agua__e__sal').split(/[,;\n+]|\s+e\s+|\s+mais\s+(?=\d)/).map(x=>x.replace(/agua__e__sal/g,'agua e sal').trim()).filter(Boolean);
    const output=[];for(const part of parts){let q=part,amount=null,unit='un',warning='';const m=part.match(new RegExp('^(\\d+(?:\\.\\d+)?)(?:\\s*('+unitRe+')(?=\\s|$)\\s*|\\s+)(?:de\\s+)?(.+)$'));const end=part.match(new RegExp('^(.+?)\\s+(\\d+(?:\\.\\d+)?)\\s*('+unitRe+')$'));
      if(m){amount=Number(m[1]);q=m[3];unit=toUnit(m[2]);if(m[2]==='colher'||m[2]==='colheres')warning='Colher interpretada como colher de sopa; confirme.';}
      else if(end){q=end[1];amount=Number(end[2]);unit=toUnit(end[3]);}
      q=q.replace(/^(?:de|do|da)\s+/,'').trim();const matches=find(q,foods,8);const top=matches[0];const confident=top&&top.score>=.65&&aliases[clean(q)]!=='';const f=confident?top.food:null;const grams=f&&amount>0?factor(f,unit)*amount:null;
      if(!f)warning+=' Alimento não identificado; escolha manualmente.';else if(clean(q)!==clean(f.name))warning+=' Sugestão: confirme alimento e preparo.';
      if(amount===null)warning+=' Informe a quantidade.';else if(f&&(!grams||!Number.isFinite(grams)))warning+=' Informe o peso em gramas (medida sem referência).';else if(!['g','kg'].includes(unit))warning+=' Porção aproximada; confira os gramas.';
      output.push({original:part,query:q,food:f,amount,unit,grams:grams>0?Math.round(grams*100)/100:0,warning:warning.trim()});}
    return output;
  }
  function toUnit(raw=''){if(!raw)return 'un';if(/^kg|^quilo/.test(raw))return 'kg';if(/^g/.test(raw))return 'g';if(/^ml|^mili/.test(raw))return 'ml';if(/^l$|^litro/.test(raw))return 'l';if(/^fatia/.test(raw))return 'fatia';if(/colher/.test(raw))return raw.includes('cha')?'cha':raw.includes('servir')?'servir':'sopa';if(/^concha/.test(raw))return 'concha';if(/^xicara/.test(raw))return 'xicara';if(/^copo/.test(raw))return 'copo';if(/^lata/.test(raw))return 'lata';if(/^porc/.test(raw))return 'porcao';if(/^scoop|^medidor/.test(raw))return 'scoop';if(/^pedaco/.test(raw))return 'pedaço';return 'un';}
  return {normalize,find,parse,factor,units,mode};
})();
