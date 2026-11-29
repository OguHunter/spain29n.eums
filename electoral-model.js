const electoralModelState = { year: 'compare', scenario: { '2023': 4, '2026': 4 }, party: 'all' };
const emData = window.ELECTORAL_MODEL;
const emGold = '#eab00f';
const emPalette = { 'PP + Vox':'#2685df', PP:'#2685df', PSOE:'#ee3b48', Vox:'#65c64a', Sumar:'#d45098', Frentes:'#ff8354', ERC:'#eac34e', 'EH Bildu':'#1ebf95', AA:'#28b790', Junts:'#24aeb3', PNV:'#2a8343', BNG:'#67add3', CC:'#37bbff', Podemos:'#a98bea', SALF:'#00a59b', UPN:'#8fb1e4', CUP:'#dec04a' };
const emColor = p => emPalette[p] || '#91a6bb';
const emLink = (url, name) => `<a href="${E(url)}" target="_blank" rel="noopener noreferrer">${E(name)}</a>`;
const emCard = (title,id,content,note='') => `<section class="card em-card"><div class="charthead"><h2>${E(title)}</h2>${id?exportButton(id):''}</div>${content}${note?`<p class="em-note">${note}</p>`:''}</section>`;
const emYears = () => electoralModelState.year==='compare'?['2023','2026']:[electoralModelState.year];
function emControls(key, values, current) {
  return `<div class="em-tabs" role="group">${values.map(([v,label])=>`<button type="button" data-em-${key}="${E(v)}" class="${v===current?'active':''}" aria-pressed="${v===current}">${E(label)}</button>`).join('')}</div>`;
}
function emMajority() {
  const W=1100,H=265,L=155,R=1020, X=v=>L+v/100*(R-L);
  let body='';
  const rows=emYears();
  rows.forEach((y,i)=>{
    const m=emData.years[y], yy=35+i*97;
    body+=txt(L-18,yy+31,y,{anchor:'end',size:24,weight:700});
    body+=rect(L,yy,R-L,49,'#254e73','', 'rx="6"');
    body+=rect(L,yy,X(m.majority)-L,49,emPalette.PP,`${y}: ${m.majority}% — published PP + Vox majority category`,'rx="5"');
    body+=txt(L+(X(m.majority)-L)/2,yy+32,`${m.majority}%`,{size:24,weight:700,anchor:'middle',fill:'#fff'});
    body+=txt((X(m.majority)+R)/2,yy+32,`${100-m.majority}%`,{size:20,weight:600,anchor:'middle'});
    if(m.adjusted){body+=line(X(m.adjusted),yy-6,X(m.adjusted),yy+55,emGold,'stroke-width="3"');body+=txt(X(m.adjusted)-6,yy+70,'83% · trend-adjusted',{anchor:'end',fill:emGold,size:13});}
  });
  const axis=rows.length===2?238:148;
  for(let n=0;n<=100;n+=20)body+=txt(X(n),axis,n+'%',{anchor:'middle',size:13,fill:'#b9d1e6'});
  return emCard('PP + Vox · published majority estimates','em-majority',svg('em-majority',W,rows.length===2?H:175,body),'El País model, as published. 2023 reports PP-alone majority separately (1%); 2026 includes UPN–PP. Gold marker: editorial trend adjustment, not raw simulation frequency.');
}
function emResult() {
  const W=1100,L=180,R=1010,B=185,X=v=>L+v/220*(R-L);
  let body='';
  const rows=[['2023 model',177,'#8aadd0'],['2023 result',170,'#fff'],['2026 model',190,emPalette.PP]].filter(([n])=>electoralModelState.year==='compare'||n.startsWith(electoralModelState.year));
  rows.forEach(([name,v,c],i)=>{let y=25+i*49;body+=txt(L-14,y+25,name,{anchor:'end',size:17,weight:600})+rect(L,y,X(v)-L,35,c,`${name}: ${v} seats`,'rx="4"')+txt(X(v)+10,y+24,v,{size:20,weight:700,fill:c});});
  let bottom=30+rows.length*49;
  body+=line(X(176),13,X(176),bottom,emGold,'stroke-width="2" stroke-dasharray="6 5"')+txt(X(176),bottom+15,'176',{anchor:'middle',size:14,weight:700,fill:emGold});
  [0,50,100,150,200].forEach(n=>body+=txt(X(n),bottom+36,n,{anchor:'middle',size:13,fill:'#a9c5dc'}));
  const votes=emYears().map(y=>{const m=emData.years[y];return `<div class="em-stat"><span>${y} polling average · PP + Vox</span><strong>${y==='2023'?'≈47%':'49.3%'}</strong></div>`;}).join('');
  return emCard('PP + Vox · forecast and result','em-result',`<div class="em-stats">${votes}${emYears().includes('2023')?'<div class="em-stat"><span>2023 actual vote share</span><strong>45.44%</strong></div><div class="em-stat"><span>2023 seat difference</span><strong>−7</strong></div>':''}</div>`+svg('em-result',W,bottom+48,body),'2023 uses the final seat allocation. The 2026 model groups UPN–PP with PP; 2023 PP + Vox excludes the separate UPN seat.');
}
function emHistogram(id,title,rows,range,threshold,tickStep,binWidth,xLabel,series) {
  const W=1100,H=300,L=76,R=1060,T=26,B=238;
  const X=v=>L+(v-range[0])/(range[1]-range[0])*(R-L), peak=Math.max(...rows.map(r=>r.slice(1).reduce((a,b)=>a+b,0)));
  let body='';
  for(let n=Math.ceil(range[0]/tickStep)*tickStep;n<=range[1];n+=tickStep){body+=line(X(n),T,X(n),B,'#466784','stroke-opacity=".45"')+txt(X(n),B+25,n>0&&id==='em-gap'?'+'+n:n,{anchor:'middle',size:14});}
  rows.forEach(([v,...weights])=>{let bottom=B;series.forEach(([index,name,c])=>{const h=(weights[index]||0)/peak*(B-T);if(h<=0)return;body+=rect(X(v-binWidth/2),bottom-h,Math.max(1,X(v+binWidth/2)-X(v-binWidth/2)-.25),h,c,`${v}${id==='em-gap'?' pp':' seats'} · ${name} · approximate relative frequency`);bottom-=h;});});
  body+=line(X(threshold),T-4,X(threshold),B,emGold,'stroke-width="2" stroke-dasharray="6 5"')+txt(X(threshold),T-9,id==='em-gap'?'0':'176',{anchor:'middle',weight:700,fill:emGold,size:15});
  body+=txt((L+R)/2,H-12,xLabel,{anchor:'middle',size:15});
  return emCard(title,id,svg(id,W,H,body)+`<div class="em-seat-legend">${series.map(([,n,c])=>`<span><i style="background:${c}"></i>${E(n)}</span>`).join('')}</div>`,'2026 · reconstructed from the published graphic; bar heights and colour splits are approximate, not raw simulation counts.');
}
function emCategoryComparison(){
  const sets={
    '2023':[['PP alone',1,'#174f8e'],['PP + Vox',55,'#2685df'],['PP + Vox + regional allies',5,'#739ac0'],['PSOE + Sumar',1,'#ee3b48'],['PSOE + Sumar + 2019 allies',15,'#c95163'],['Junts / CUP needed',20,'#9aabc0'],['175–175 tie',3,'#64778b']],
    '2026':[['PP + Vox (incl. UPN–PP)',87,'#2685df'],['PSOE + allies without Junts',7,'#ee3b48'],['Junts needed',6,'#9aabc0']]
  };
  const years=emYears(),W=1100,L=105,R=1050,X=v=>L+v/100*(R-L), H=years.length*100+45;
  let body='';
  years.forEach((year,i)=>{
    let offset=0,y=18+i*100;
    body+=txt(L-15,y+29,year,{anchor:'end',size:19,weight:700});
    sets[year].forEach(([name,v,c])=>{body+=rect(X(offset),y,X(v)-L,42,c,`${year} · ${name}: ${v}%`);if(v>=6)body+=txt(X(offset+v/2),y+28,v+'%',{anchor:'middle',size:15,weight:700,fill:'#fff'});offset+=v;});
    body+=txt(L,y+62,year==='2023'?'Seven categories in the published model':'Three categories in the published model',{size:13,fill:'#c3d8eb'});
  });
  const key=years.map(y=>`<div class="em-category-key"><strong>${y}</strong>${sets[y].map(([n,v,c])=>`<span><i style="background:${c}"></i>${E(n)} <b>${v}%</b></span>`).join('')}</div>`).join('');
  return emCard('Parliamentary majority categories','em-category',svg('em-category',W,H,body)+key,'Definitions differ between years; categories reproduce the published model breakdowns.');
}
function emMajorityDistribution(){
  return emHistogram('em-seat-distribution','PP + Vox · seat distribution',emData.histograms.majority_stacked,[139.5,240.5],176,20,1,'Combined seats',[[0,'Left coalition majority','#ee3b48'],[1,'Junts holds the balance','#a0aec0'],[3,'Central scenario','#2685df'],[2,'PSOE first, PP + Vox majority','#8aaddf'],[4,'Right-wing wave','#154c86']]);
}
function emGap(){
  return emHistogram('em-gap','PP − PSOE · vote-gap distribution',emData.histograms.gap_stacked,[-15,20],0,5,.5,'PP vote lead (percentage points)',[[1,'PP first in seats',emPalette.PP],[2,'Tie','#a0aec0'],[0,'PSOE first in seats',emPalette.PSOE]])+emCard('First place in seats · published model',null,'<div class="em-stats"><div class="em-stat"><span>PP first</span><strong style="color:#2685df">73%</strong></div><div class="em-stat"><span>PSOE first</span><strong style="color:#ee3b48">25%</strong></div><div class="em-stat"><span>Seat tie (graphic)</span><strong>1%</strong></div><div class="em-stat"><span>PSOE first in votes, PP first in seats</span><strong>4%</strong></div></div>','2026 model figures; independently rounded. The histogram reproduces the published seat-winner colour categories approximately.');
}
function emPartyRows(keys, small, hist) {
  const years=emYears(), W=1100,L=175,R=1000,step=small?5:25,max=small?40:200,X=v=>L+v/max*(R-L), rowH=years.length===2?88:63;
  let body='',H=keys.length*rowH+48;
  for(let n=0;n<=max;n+=step){body+=line(X(n),10,X(n),H-33,'#42617d','stroke-opacity=".65"')+txt(X(n),H-10,n,{anchor:'middle',size:13});}
  if(!small)body+=line(X(176),10,X(176),H-33,emGold,'stroke-dasharray="5 5" stroke-width="1.5"');
  keys.forEach((party,i)=>{
    let base=12+i*rowH;
    const label=party==='Sumar / Frentes'?party:party;
    body+=txt(L-18,base+rowH/2,label,{anchor:'end',size:16,weight:700,fill:emColor(party==='Sumar / Frentes'?'Frentes':party)});
    years.forEach((year,j)=>{
      const key=party==='Sumar / Frentes'?(year==='2023'?'Sumar':'Frentes'):party;
      const row=emData.years[year].seats[key], y=base+20+j*35;
      if(!row){body+=txt(L+8,y,year+' · not separately listed',{size:12,fill:'#9bb7d0'});return;}
      const [mid,lo,hi,actual]=row, c=emColor(key);
      if(hist&&year==='2026'){
        const bins=emData.histograms.party_seats[key]||[],peak=Math.max(...bins.map(v=>v[1]),1);
        bins.forEach(([v,w])=>{const h=w/peak*27;body+=rect(X(v-.5),y-h+8,X(v+.5)-X(v-.5)-.5,h,c,`${key} · ${v} seats · approximate histogram height`,'opacity=".65"');});
      }
      body+=line(X(lo),y+10,X(hi),y+10,c,'stroke-width="6" stroke-linecap="round"');
      body+=`<circle cx="${X(mid)}" cy="${y+10}" r="5" fill="#fff" stroke="${c}" stroke-width="2" tabindex="0" data-tip="${E(`${year} ${key}: ${mid} seats; ${lo}–${hi} (${emData.years[year].coverage}% interval)`)}"/>`;
      if(year==='2023'&&actual!=null){let x=X(actual);body+=`<path d="M ${x} ${y+2} l 6 8 -6 8 -6 -8 Z" fill="${emGold}" tabindex="0" data-tip="${E(`2023 actual: ${actual} seats`)}"/>`;}
      const zero=emData.years[year].zeroSeat?.[key];
      body+=txt(Math.min(X(hi)+12,R-155),y+14,`${year} · ${mid} (${lo}–${hi})${zero!=null?' · '+zero+'% no seat':''}`,{size:12,fill:'#e6f0fa',weight:500});
    });
    body+=line(L,base+rowH-1,R,base+rowH-1,'#466784','stroke-opacity=".4"');
  });
  const id=small?'em-smaller-parties':'em-major-parties';
  return emCard(small?'Regional and smaller parties':'Major parties · seat distributions',id,svg(id,W,H,body),'White dot: central estimate · gold diamond: 2023 result · interval: 90% (2023), 80% (2026). Histograms: 2026 screenshot reconstruction. Sumar and Frentes are different coalitions.');
}
function emScenarios(year){
  const scenarios=emData.scenarios[year], selected=electoralModelState.scenario[year], scenario=scenarios[selected];
  let rows=Object.entries(scenario.seats); if(!rows.length&&scenario.combined!=null)rows=[['PP + Vox',scenario.combined]]; const total=rows.reduce((n,[,v])=>n+v,0);
  const combined=scenario.combined??(scenario.seats.PP!=null&&scenario.seats.Vox!=null?scenario.seats.PP+scenario.seats.Vox:null);
  const W=1100,H=100,L=20,R=1080,X=v=>L+v/350*(R-L);
  let body='',offset=0;
  rows.forEach(([p,v])=>{body+=rect(X(offset),30,X(v)-L,38,emColor(p),`${p}: ${v} seats`);if(v>=15)body+=txt(X(offset+v/2),55,v,{anchor:'middle',size:17,weight:700,fill:'#fff'});offset+=v;});
  if(total<350)body+=rect(X(total),30,X(350)-X(total),38,'#2b5377',`${350-total} seats not specified in this illustration`);
  body+=line(X(176),18,X(176),78,emGold,'stroke-width="2" stroke-dasharray="5 4"')+txt(X(176),13,'176',{anchor:'middle',size:14,weight:700,fill:emGold});
  const buttons=scenarios.map((s,i)=>`<button type="button" data-em-scenario="${year}:${i}" aria-pressed="${i===selected}" class="${i===selected?'active':''}"><span>${E(s.name)}</span>${s.prob?`<strong>${E(s.prob)}</strong>`:''}</button>`).join('');
  return `<section class="card em-card"><div class="charthead"><h2>${year} · Election scenarios</h2>${rows.length?exportButton('em-scenario-'+year):''}</div><div class="em-scenario-tabs">${buttons}</div><div class="em-scenario-detail"><div><h3>${E(scenario.name)}</h3><p>${E(scenario.assumption)}</p><p class="em-note">${E(scenario.context)}</p></div>${combined!=null?`<div class="em-stat"><span>PP + Vox seats</span><strong>${combined}</strong></div>`:''}</div>${rows.length?svg('em-scenario-'+year,W,H,body)+`<div class="em-seat-legend">${rows.map(([p,v])=>`<span><i style="background:${emColor(p)}"></i>${E(p)} <b>${v}</b></span>`).join('')}${total<350?'<span><i style="background:#2b5377"></i>Not specified</span>':''}</div>`:'<p class="em-note">Full party allocation not available in the article text.</p>'}<p class="em-note">${emLink(emData.years[year].scenarioSource,'El País · '+emData.years[year].scenarioDate)}${scenario.graphic?' · '+emLink(scenario.graphic,'Original scenario graphic'):''}</p></section>`;
}
function electoralModelPage(){
  const state=electoralModelState,years=emYears(),major=['PP','PSOE','Vox','Sumar / Frentes'],minor=['ERC','EH Bildu','AA','Junts','PNV','BNG','CC','Podemos','SALF','UPN','CUP','España Vaciada (EV)'];
  const visible=keys=>keys.filter(p=>years.some(y=>emData.years[y].seats[p==='Sumar / Frentes'?(y==='2023'?'Sumar':'Frentes'):p])&&(state.party==='all'||p===state.party));
  const m=visible(major),s=visible(minor);
  app.innerHTML=hero('SPAIN · POLLING ANALYSIS','Electoral model','','EL PAÍS · 2023 / 2026')+pollNavigation('model')+`<div class="em-toolbar">${emControls('year',[['compare','Compare'],['2023','2023'],['2026','2026']],state.year)}<div class="em-source-dates">${years.map(y=>`${y} · ${emData.years[y].runs.toLocaleString('en-GB')} simulations · ${emLink(emData.years[y].source,emData.years[y].date)}`).join('<span> / </span>')}</div></div>`+emResult()+emMajority()+emCategoryComparison()+(years.includes('2026')?emMajorityDistribution()+emGap():'')+`<div class="em-toolbar"><h2>Party seat distributions</h2><label>Party <select id="em-party">${['all',...major,...minor].filter(p=>p==='all'||years.some(y=>emData.years[y].seats[p==='Sumar / Frentes'?(y==='2023'?'Sumar':'Frentes'):p])).map(p=>`<option value="${E(p)}" ${p===state.party?'selected':''}>${E(p==='all'?'All parties':p)}</option>`).join('')}</select></label></div>`+(m.length?emPartyRows(m,false,true):'')+(s.length?emPartyRows(s,true,true):'')+years.map(emScenarios).join('')+`<section class="card em-card em-sources"><h2>Sources</h2><p>${emLink(emData.years['2023'].source,'2023 model')} · ${emLink(emData.years['2023'].scenarioSource,'2023 scenarios')} · ${emLink(emData.actual.source,'2023 results')} · ${emLink(emData.years['2026'].source,'2026 model')} · ${emLink(emData.years['2026'].scenarioSource,'2026 scenarios')}</p><p class="em-note">Polling cutoffs: 17 July 2023 and 23 November 2026. Original 2023 histogram bins and the joint vote/seat simulation data were not available; only published summaries are shown for 2023. The 2026 histogram colour splits are reconstructed from the graphics. No new election model is calculated here.</p></section>`;
}
document.addEventListener('click',event=>{
  const y=event.target.closest('[data-em-year]'),s=event.target.closest('[data-em-scenario]');
  if(y){electoralModelState.year=y.dataset.emYear;electoralModelState.party='all';electoralModelPage();}
  if(s){const [year,index]=s.dataset.emScenario.split(':');const top=window.scrollY;electoralModelState.scenario[year]=Number(index);electoralModelPage();window.scrollTo(0,top);}
});
document.addEventListener('change',event=>{if(event.target.id==='em-party'){const top=window.scrollY;electoralModelState.party=event.target.value;electoralModelPage();window.scrollTo(0,top);document.getElementById('em-party')?.focus({preventScroll:true});}});
