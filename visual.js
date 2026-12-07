/* Evolua 2.0. Appearance is stored independently of evolua.data.v1. */
(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const key = 'evolua.appearance.v2';
  const names = {calendar:'Calendário',overview:'Visão geral',meals:'Refeições',water:'Hidratação',treatment:'Acompanhamento do Peso'};
  const order = Object.keys(names);
  const defaults = () => ({theme:'tech',accent:'default',glass:true,motion:true,splash:true,compact:false,order:[...order],hidden:[]});
  function normalizeAppearance(saved){
    const p=defaults();
    try {if(!saved||typeof saved!=='object')return p;
      if(["tech", "fitness", "aurora", "ocean", "sunset", "rose", "forest", "midnight", "lavender", "ruby", "gold", "ice", "coffee", "graphite", "neon", "peach", "plum", "teal"].includes(saved.theme))p.theme=saved.theme;
      if(["default", "mint", "blue", "violet", "orange", "pink", "cyan", "teal", "emerald", "lime", "yellow", "gold", "amber", "coral", "red", "magenta", "lavender", "indigo", "sky", "ice", "peach", "sand", "silver", "white", "olive", "salmon"].includes(saved.accent))p.accent=saved.accent;
      for(const k of ['glass','motion','splash','compact'])if(typeof saved[k]==='boolean')p[k]=saved[k];
      if(Array.isArray(saved.order))p.order=[...new Set([...saved.order.filter(k=>order.includes(k)),...order])];
      if(Array.isArray(saved.hidden))p.hidden=[...new Set(saved.hidden.filter(k=>order.includes(k)))].slice(0,order.length-1);
    }catch{}return p;
  }
  function load(){try{return normalizeAppearance(JSON.parse(localStorage.getItem(key)||'null'));}catch{return defaults();}}
  let prefs=load(), nutrient='kcal', lastTab=null;
  const root=document.documentElement;
  const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function persistAppearance(){try{localStorage.setItem(key,JSON.stringify(prefs));el('appearance-warning').hidden=true;}catch{el('appearance-warning').textContent='Não foi possível salvar a aparência. Ela ficará ativa somente nesta sessão.';el('appearance-warning').hidden=false;}}
  function apply(){
    for(const k of ['theme','accent','glass','motion','compact'])root.dataset[k]=String(prefs[k]);
    document.querySelector('meta[name="theme-color"]').content=getComputedStyle(root).getPropertyValue('--bg').trim();
    document.querySelectorAll('[data-theme-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.themeChoice===prefs.theme)));
    el('accent-choice').value=prefs.accent; document.querySelectorAll('[data-accent-chip]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.accentChip===prefs.accent)));
    for(const k of ['glass','motion','splash','compact'])el(k+'-choice').checked=prefs[k];
    const grid=el('dashboard-grid');
    grid.classList.toggle('custom-order',prefs.order.some((k,i)=>k!==order[i])||prefs.hidden.length>0);
    for(const k of prefs.order){const block=grid.querySelector(`[data-card="${k}"]`);grid.append(block);block.hidden=prefs.hidden.includes(k);}
    drawOptions();
  }
  function drawOptions(){
    el('card-options').innerHTML=prefs.order.map((k,i)=>`<div class="card-option"><label><input type="checkbox" data-visible="${k}" ${prefs.hidden.includes(k)?'':'checked'}>${names[k]}</label><button type="button" class="icon-button" data-move="${k}" data-dir="-1" aria-label="Subir ${names[k]}" ${i===0?'disabled':''}>↑</button><button type="button" class="icon-button" data-move="${k}" data-dir="1" aria-label="Descer ${names[k]}" ${i===prefs.order.length-1?'disabled':''}>↓</button></div>`).join('');
  }
  function change(){apply();persistAppearance();}
  document.querySelectorAll('[data-theme-choice]').forEach(b=>b.addEventListener('click',()=>{prefs.theme=b.dataset.themeChoice;change();}));
  for(const [k,label,color] of [["mint", "Verde menta", "#69efae"], ["blue", "Azul elétrico", "#81c6ff"], ["violet", "Violeta", "#c0aaff"], ["orange", "Laranja", "#ffc08a"], ["pink", "Rosa", "#ff9ec5"], ["cyan", "Ciano", "#66e5ee"], ["teal", "Turquesa", "#55dec2"], ["emerald", "Esmeralda", "#78e69e"], ["lime", "Lima", "#c1f478"], ["yellow", "Amarelo", "#f7de78"], ["gold", "Dourado", "#eac27a"], ["amber", "Âmbar", "#ffcf71"], ["coral", "Coral", "#ffa09a"], ["red", "Vermelho", "#ff929c"], ["magenta", "Magenta", "#f59ce8"], ["lavender", "Lavanda", "#d7baff"], ["indigo", "Índigo", "#aeb9ff"], ["sky", "Azul céu", "#a4ddff"], ["ice", "Gelo", "#c1edf9"], ["peach", "Pêssego", "#ffc7ad"], ["sand", "Areia", "#e2c6a4"], ["silver", "Prata", "#d1d5db"], ["white", "Branco", "#f4f6f9"], ["olive", "Oliva", "#c3d38e"], ["salmon", "Salmão", "#ffb3a7"]]){const b=document.createElement('button');b.type='button';b.className='accent-chip';b.dataset.accentChip=k;b.style.setProperty('--chip',color);b.title=label;b.setAttribute('aria-label',label);b.addEventListener('click',()=>{prefs.accent=k;change();});el('accent-preview').append(b);}
  el('accent-choice').addEventListener('change',e=>{prefs.accent=e.target.value;change();});
  for(const k of ['glass','motion','splash','compact'])el(k+'-choice').addEventListener('change',e=>{prefs[k]=e.target.checked;change();});
  el('card-options').addEventListener('change',e=>{const k=e.target.dataset.visible;if(!k)return;if(e.target.checked)prefs.hidden=prefs.hidden.filter(x=>x!==k);else if(prefs.hidden.length<order.length-1)prefs.hidden.push(k);else{e.target.checked=true;toast('Mantenha pelo menos um card visível.');return;}change();el('card-options').querySelector(`[data-visible="${k}"]`)?.focus();});
  el('card-options').addEventListener('click',e=>{const b=e.target.closest('[data-move]');if(!b)return;const k=b.dataset.move,i=prefs.order.indexOf(k),j=i+Number(b.dataset.dir);if(j<0||j>=prefs.order.length)return;[prefs.order[i],prefs.order[j]]=[prefs.order[j],prefs.order[i]];change();const next=el('card-options').querySelector(`[data-move="${k}"][data-dir="${b.dataset.dir}"]`);if(next&&!next.disabled)next.focus();else el('card-options').querySelector(`[data-visible="${k}"]`)?.focus();});
  el('reset-appearance').addEventListener('click',()=>{prefs=defaults();change();toast('Aparência restaurada.');});
  const mealIcons={breakfast:'<path d="M4 8h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 9h2a3 3 0 0 1 0 6h-2M3 22h16M8 2v3m5-3v3"/>',lunch:'<path d="M5 3v7m4-7v7M3 3v5a4 4 0 0 0 8 0V3M7 12v9m12 0V3c-4 2-5 5-5 10h5"/>',snack:'<circle cx="12" cy="12" r="5"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',dinner:'<path d="M20.8 15a9 9 0 0 1-11.8-11.8A9 9 0 1 0 20.8 15zM17 3v4m-2-2h4"/>'};
  function decorateMeals(){document.querySelectorAll('#meal-list [data-meal]').forEach(b=>{const target=b.querySelector('.meal-icon');if(!target||target.querySelector('svg'))return;target.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${mealIcons[b.dataset.meal]}</svg>`;});}
  const ringPrevious=new Map();
  function progress(id,value,celebrate){const e=el(id);const prior=ringPrevious.get(id);e.setAttribute('stroke-dasharray','100 100');e.setAttribute('stroke-dashoffset',String(100-value));e.style.strokeDashoffset=String(100-value);e.style.opacity=value?1:0;if(celebrate&&prior!==undefined&&prior<100&&value>=100&&!reduced()&&prefs.motion){e.classList.remove('ring-pulse');void e.getBoundingClientRect();e.classList.add('ring-pulse');}ringPrevious.set(id,value);}
  function splitUnit(e){if(!e)return;const text=e.textContent, m=text.match(/^(.+?)\s+(kg|kcal|ml|g)$/);if(!m)return;const u=document.createElement('span');u.className='metric-unit';u.textContent=' '+m[2];e.replaceChildren(document.createTextNode(m[1]),u);}
  function renderCycle(){const box=el('cycle-timeline'),row=el('cycle-days');if(!state.settings.treatmentEnabled){box.hidden=true;return;}box.hidden=false;const last=Object.keys(state.days).filter(k=>k<=selected&&k<=today()&&state.days[k].treatment).sort().at(-1);const elapsed=last?Math.round((parseDate(selected)-parseDate(last))/86400000):null;row.replaceChildren(...Array.from({length:7},(_,i)=>{const n=document.createElement('div');n.className='cycle-day'+(elapsed!==null&&elapsed>i?' passed':elapsed===i?' current':'');n.textContent='Dia '+(i+1);if(elapsed===i)n.setAttribute('aria-current','step');return n;}));el('cycle-caption').textContent=!last?'Registre uma aplicação para visualizar a linha do tempo.':elapsed>=7?`Última aplicação registrada em ${fmtDate(last)} · ${elapsed} dias decorridos.`:`Dia ${elapsed+1} de 7 · registro de ${fmtDate(last)}. Não representa concentração ou efeito do medicamento.`;}
  function waterFeedback(button,amount){if(!button||reduced()||!prefs.motion||root.dataset.private==='true')return;const n=document.createElement('span');n.className='water-float';n.setAttribute('aria-hidden','true');n.textContent=`+${amount} ml`;button.append(n);setTimeout(()=>n.remove(),850);}
  function refresh(){
    const d=getDay(selected), count=Object.keys(d.meals).length, goal=state.settings.waterGoal, ratio=goal?Math.min(100,(d.water||0)/goal*100):0;
    el('hero-date').textContent=longDate(selected);
    const t=totalsFor(d), pg=state.settings.proteinGoal||0;
    progress('ring-meals',count/4*100,false);
    progress('ring-water',ratio,!!goal);
    progress('ring-protein',pg&&t.count?Math.min(100,t.protein/pg*100):0,!!pg);
    el('ring-protein-label').textContent=pg?`${t.count?num(t.protein,1):'—'} / ${num(pg,1)} g`:`${t.count?num(t.protein,1)+' g · ':''}sem meta`;
    renderCycle();
    for(const id of ['current-weight','day-calories','home-weight-goal','evolution-goal']) splitUnit(el(id));
    el('ring-count').textContent=`${count}/4`;
    el('ring-meal-label').textContent=`${count} de 4 registradas`;
    el('ring-water-label').textContent=goal?`${num(d.water||0)} / ${num(goal)} ml`:`${num(d.water||0)} ml · sem meta`;
    el('daily-rings-svg').setAttribute('aria-label',`${count} de 4 refeições registradas. ${el('ring-water-label').textContent}. Proteína: ${el('ring-protein-label').textContent}`);
    decorateMeals();
    if(lastTab!==activeTab){const page=el(activeTab);document.querySelectorAll('.page.enter').forEach(x=>x.classList.remove('enter'));void page.offsetWidth;page.classList.add('enter');lastTab=activeTab;}
    renderNutrition();
  }
  // Weight plot: same source and period as v1.1, now with direct selection and keyboard slider.
  function renderWeight(w){
    const box=el('chart');if(w.length<2){box.innerHTML=`<div class="empty">São necessárias pelo menos duas pesagens neste período para desenhar o gráfico.${w.length===1?`<br><strong>${num(w[0].weight,1)} kg</strong> · ${fmtDate(w[0].date)}`:''}</div>`;return;}
    const W=400,H=200,L=44,R=14,T=16,B=28,min=Math.min(...w.map(v=>v.weight)),max=Math.max(...w.map(v=>v.weight)),pad=Math.max(.5,(max-min)*.15),lo=min-pad,hi=max+pad;
    const a=parseDate(w[0].date).getTime(),b=parseDate(w.at(-1).date).getTime();
    const x=v=>L+(parseDate(v.date).getTime()-a)/(b-a)*(W-L-R),y=v=>T+(hi-v)/(hi-lo)*(H-T-B);
    const points=w.map(v=>`${x(v)},${y(v.weight)}`).join(' ');
    const grid=Array.from({length:4},(_,i)=>{const v=lo+(hi-lo)*i/3;return `<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)" stroke-dasharray="3 4"/><text class="chart-axis" x="${L-6}" y="${y(v)+4}" text-anchor="end">${num(v,1)}</text>`;}).join('');
    box.innerHTML=`<svg viewBox="0 0 ${W} ${H}" aria-label="Gráfico de peso em quilogramas" role="img"><defs><linearGradient id="weight-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="var(--accent)" stop-opacity=".24"/><stop offset="100%" stop-color="var(--accent)" stop-opacity="0"/></linearGradient></defs>${grid}<polygon points="${x(w[0])},${H-B} ${points} ${x(w.at(-1))},${H-B}" fill="url(#weight-fill)"/><polyline points="${points}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><line id="weight-crosshair" x1="0" x2="0" y1="${T}" y2="${H-B}" stroke="var(--muted)" stroke-dasharray="3 4"/>${w.map((v,i)=>`<circle class="chart-point" data-index="${i}" cx="${x(v)}" cy="${y(v.weight)}" r="3.5" fill="var(--accent)"><title>${fmtDate(v.date)}: ${num(v.weight,1)} kg</title></circle>`).join('')}<text class="chart-axis" x="${L}" y="${H-7}">${shortDate(w[0].date)}</text><text class="chart-axis" x="${W-R}" y="${H-7}" text-anchor="end">${shortDate(w.at(-1).date)}</text></svg><div class="chart-readout" aria-live="polite"><div><small>Pesagem selecionada</small><span id="weight-read-date"></span></div><strong id="weight-read-value"></strong></div><label class="chart-slider-label">Explore as pesagens<input class="chart-slider" type="range" min="0" max="${w.length-1}" value="${w.length-1}" aria-label="Selecionar pesagem" id="weight-slider"></label>`;
    const svg=box.querySelector('svg'), slider=el('weight-slider');
    function pick(i){const v=w[i];if(!v)return;slider.value=i;slider.setAttribute('aria-valuetext',`${fmtDate(v.date)}, ${num(v.weight,1)} kg`);el('weight-read-date').textContent=fmtDate(v.date);el('weight-read-value').textContent=`${num(v.weight,1)} kg`;const line=el('weight-crosshair');line.setAttribute('x1',x(v));line.setAttribute('x2',x(v));svg.querySelectorAll('.chart-point').forEach((p,j)=>{p.classList.toggle('is-active',j===i);p.setAttribute('r',j===i?5:3.5);});}
    slider.oninput=()=>pick(Number(slider.value));svg.addEventListener('click',e=>{const r=svg.getBoundingClientRect(), px=(e.clientX-r.left)*W/r.width;let best=0;w.forEach((v,i)=>{if(Math.abs(x(v)-px)<Math.abs(x(w[best])-px))best=i;});pick(best);});pick(w.length-1);
  }
  function renderNutrition(){
    const box=el('nutrition-chart'), days=Number(el('nutrition-period').value), unit={kcal:'kcal',protein:'g',water:'ml'}[nutrient];
    const records=Array.from({length:days},(_,i)=>{const date=addDays(today(),i-days+1),d=getDay(date),t=totalsFor(d),record=state.days[date];return {date,value:nutrient==='water'?(record?d.water:null):t.count?t[nutrient]:null};});
    if(!records.some(r=>r.value!==null)){box.innerHTML='<div class="empty">Sem valores registrados neste período.</div>';return;}
    const W=400,H=175,L=40,R=12,T=12,B=26, max=Math.max(1,...records.map(r=>r.value||0)),step=(W-L-R)/days,bw=Math.max(3,step*.65),y=v=>H-B-v/max*(H-T-B);
    const grid=[0,.5,1].map(f=>`<line x1="${L}" x2="${W-R}" y1="${y(max*f)}" y2="${y(max*f)}" stroke="var(--line)" stroke-dasharray="3 4"/><text x="${L-5}" y="${y(max*f)+4}" text-anchor="end" class="chart-axis">${num(max*f,nutrient==='protein'?1:0)}</text>`).join('');
    box.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Histórico diário de ${nutrient==='kcal'?'calorias':nutrient==='protein'?'proteínas':'água'}">${grid}${records.map((r,i)=>{const h=r.value===null?3:Math.max(3,H-B-y(r.value));return `<rect class="chart-bar ${r.value===null?'chart-bar-missing':r.value===0?'chart-bar-zero':''}" data-index="${i}" x="${L+i*step+(step-bw)/2}" y="${H-B-h}" width="${bw}" height="${h}" rx="2"><title>${fmtDate(r.date)}: ${r.value===null?'Sem registro calculado':num(r.value,nutrient==='protein'?1:0)+' '+unit}</title></rect>`;}).join('')}<text class="chart-axis" x="${L}" y="${H-7}">${shortDate(records[0].date)}</text><text class="chart-axis" x="${W-R}" y="${H-7}" text-anchor="end">${shortDate(records.at(-1).date)}</text></svg><div class="chart-readout" aria-live="polite"><div><small>Dia selecionado</small><span id="nutrition-read-date"></span></div><strong id="nutrition-read-value"></strong></div><label class="chart-slider-label">Explore os dias<input class="chart-slider" type="range" min="0" max="${days-1}" id="nutrition-slider" aria-label="Selecionar dia"></label>`;
    const slider=el('nutrition-slider'),svg=box.querySelector('svg');function pick(i){const r=records[i];if(!r)return;const val=r.value===null?'Sem registro':`${num(r.value,nutrient==='protein'?1:0)} ${unit}`;slider.value=i;slider.setAttribute('aria-valuetext',`${fmtDate(r.date)}: ${val}`);el('nutrition-read-date').textContent=fmtDate(r.date);el('nutrition-read-value').textContent=val;svg.querySelectorAll('[data-index]').forEach((b,j)=>b.classList.toggle('is-active',j===i));}
    slider.oninput=()=>pick(Number(slider.value));svg.addEventListener('click',e=>{const r=svg.getBoundingClientRect();pick(Math.max(0,Math.min(days-1,Math.floor(((e.clientX-r.left)*W/r.width-L)/step))));});pick(records.findLastIndex(r=>r.value!==null));
  }
  el('nutrition-period').onchange=renderNutrition;
  document.querySelectorAll('[data-nutri]').forEach(b=>b.onclick=()=>{nutrient=b.dataset.nutri;document.querySelectorAll('[data-nutri]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));renderNutrition();});
  window.EvoluaVisual={refresh,renderWeight,waterFeedback,exportAppearance:()=>JSON.parse(JSON.stringify(prefs)),importAppearance:data=>{prefs=normalizeAppearance(data);change();}};
  apply();refresh();renderEvolution();
  if(prefs.splash&&prefs.motion&&!reduced()){el('splash').hidden=false;setTimeout(()=>{el('splash').hidden=true;},1300);}
})();
