/* V36: FA includes confirmed territorial allies in 40dB. */
const trendSources=['40dB','Sigma Dos','Sociométrica','NC Report','CIS','Target Point','ElectoPanel'];
const trendNames={'40dB':'40dB · El País / SER','Sigma Dos':'Sigma Dos','Sociométrica':'Sociométrica','NC Report':'NC Report','CIS':'CIS','Target Point':'Target Point','ElectoPanel':'ElectoPanel'};
const pollTrendState={source:'40dB'};
function pollTrendsPage(){
 const source=pollTrendState.source, rows=(window.POLL_TRENDS[source]||[]).filter(r=>r.date<='2026-11-23').slice().sort((a,b)=>a.date.localeCompare(b.date));
 const keys=['PP','PSOE','Vox','FA','Podemos'], call='2026-10-05', start=source==='ElectoPanel'?'2026-09-01':'2026-01-01', end='2026-11-23';
 const W=1500,H=390, top=102,bottom=326,panelW=296;
 const t=d=>Date.parse(d+'T00:00:00Z'), X=(d,l,r)=>l+(t(d)-t(start))/(t(end)-t(start))*(r-l);
 const dateLabel=d=>new Date(t(d)).toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'});
 const ticks=source==='ElectoPanel'?[['2026-09-01','Sep'],['2026-10-01','Oct'],['2026-11-01','Nov']]:[['2026-01-01','Jan'],['2026-04-01','Apr'],['2026-07-01','Jul']];
 const vals=k=>rows.map(r=>r.values[k]).filter(Number.isFinite);
 const span=Math.max(8,Math.ceil((Math.max(...keys.map(k=>Math.max(...vals(k))-Math.min(...vals(k))))+1)/4)*4);
 let body='';
 keys.forEach((key,i)=>{
  const p=10+i*panelW,l=p+38,r=p+panelW-13, pts=rows.filter(x=>Number.isFinite(x.values[key])), values=pts.map(x=>x.values[key]),latest=pts.at(-1), c=color(key);
  const min=Math.min(...values),max=Math.max(...values), low=Math.max(0,Math.floor((min+max-span)/2)), high=low+span,Y=v=>bottom-(v-low)/span*(bottom-top);
  const label=key==='FA'?'Sumar / FA + allies':key;
  body+=`<rect x="${p+1}" y="5" width="${panelW-5}" height="374" rx="10" fill="#103e67" stroke="#315b7e" stroke-opacity=".65"/>`;
  body+=txt(p+17,32,label,{size:21,weight:700})+txt(p+17,71,latest?`${latest.precision==='rounded'?'≈':''}${Number(latest.values[key]).toFixed(1)}%`:'—',{size:33,weight:800,fill:c});
  body+=`<rect x="${X(call,l,r)}" y="${top}" width="${r-X(call,l,r)}" height="${bottom-top}" fill="#f6bb36" opacity=".035"/>`;
  for(let j=0;j<=4;j++){const v=low+span*j/4,y=Y(v);body+=line(l,y,r,y,'#a9cfe8','stroke-opacity=".18"')+txt(l-7,y+4,`${Number(v.toFixed(1))}%`,{size:12,anchor:'end',fill:'#b9d1e6'});}
  const xc=X(call,l,r);body+=line(xc,top,xc,bottom,'#eab00f','stroke-width="1.7" stroke-dasharray="5 5"')+txt(xc,top-8,'5 Oct',{size:11,anchor:'middle',weight:700,fill:'#f1c34b'});
  ticks.forEach(([d,label],j)=>{body+=txt(X(d,l,r),bottom+23,label,{size:12,anchor:j===0?'start':'middle',fill:'#b9d1e6'});});
  body+=txt(r,bottom+23,'23 Nov',{size:12,anchor:'end',fill:'#b9d1e6'});
  // A single straight polyline per comparable series. Dotted links flag changes in the electoral-list definition, not measured trends.
  let prev=null, segment=[];
  const flush=()=>{if(segment.length>1)body+=`<polyline points="${segment.map(q=>`${X(q.date,l,r)},${Y(q.values[key])}`).join(' ')}" fill="none" stroke="${c}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`;};
  pts.forEach(row=>{
   if(prev&&(key==='FA'||key==='Podemos')&&row.group!==prev.group){flush();segment=[];body+=line(X(prev.date,l,r),Y(prev.values[key]),X(row.date,l,r),Y(row.values[key]),c,'stroke-width="2.2" stroke-dasharray="3 5" stroke-linecap="round" opacity=".65"');}
   segment.push(row);prev=row;
  });flush();
  pts.forEach(row=>{
   const v=row.values[key],x=X(row.date,l,r),y=Y(v),description=`${trendNames[source]} · ${row.label||dateLabel(row.date)} · ${key==='FA'?row.group:key}: ${row.precision==='rounded'?'approx. ':''}${Number(v).toFixed(1)}%${row.note?' · '+row.note:''}`;
   body+=`<circle cx="${x}" cy="${y}" r="${row===latest?5:2.7}" fill="${c}" stroke="#103e67" stroke-width="1.3"/><circle cx="${x}" cy="${y}" r="8" fill="transparent" tabindex="0" data-tip="${E(description)}" aria-label="${E(description)}"><title>${E(description)}</title></circle>`;
  });
 });
 const dateRange=source==='ElectoPanel'?'September–November 2026':'January–November 2026';
 app.innerHTML=hero('SPAIN · POLLING ANALYSIS','How have the polls moved?','','2026 · VOTE ESTIMATES')+pollNavigation('trends')+`<div class="card trend-card trend-compact"><div class="charthead trend-heading"><div><h2>Polling trends</h2><div class="trend-range">${dateRange} · Latest: ${dateLabel(rows.at(-1).date)} · ${span}-point axes</div></div><div class="trend-controls"><label class="trend-source-label"><span>Pollster</span><select id="trend-source">${trendSources.map(n=>`<option value="${E(n)}" ${n===source?'selected':''}>${E(trendNames[n])}</option>`).join('')}</select></label>${exportButton('poll-trend-chart')}</div></div><div class="legend trend-key"><span><i class="trend-dash"></i> Snap election called · 5 October</span><span><i class="trend-definition"></i> Candidacy definition changes</span></div><div class="trend-viewport">${svg('poll-trend-chart',W,H,body)}</div><details class="trend-data"><summary>Data and sources</summary><p class="note">Dots are available estimates; straight lines connect observations, not daily estimates. Dotted links indicate potentially non-comparable candidacy definitions for Sumar / Frente Amplio and Podemos. In 40dB, November Frente Amplio includes Front Valencià, Ara Més and UPC. CHA is already counted in the main FA figure. The 23 Nov point is the final cumulative poll (fieldwork 10–21 Nov), overlapping daily tracking. Other pollsters retain their reported alliance scope; no unverified additions. Monthly dates may be approximate. These are published observations, not a new polling average or a confidence interval.</p><div class="trend-table-wrap"><table><thead><tr><th>Date / period</th>${keys.map(k=>`<th>${E(k==='FA'?'Sumar / FA + allies':k)}</th>`).join('')}<th>Source</th></tr></thead><tbody>${rows.map(row=>`<tr><td>${E(row.label===row.date.slice(5)?dateLabel(row.date):row.label)}</td>${keys.map(k=>`<td>${Number.isFinite(row.values[k])?(row.precision==='rounded'?'≈':'')+Number(row.values[k]).toFixed(1)+'%':'—'}</td>`).join('')}<td>${row.source?`<a href="${E(row.source)}" target="_blank" rel="noopener">Source ↗</a>`:'Existing V33 table'}</td></tr>`).join('')}</tbody></table></div></details></div>`;
}
document.addEventListener('change',e=>{if(e.target.id!=='trend-source'||!trendSources.includes(e.target.value))return;pollTrendState.source=e.target.value;pollTrendsPage();const tip=document.querySelector('#tooltip');if(tip)tip.hidden=true;document.querySelector('#trend-source')?.focus({preventScroll:true});});
