/* V34: historical vote estimates; never interpolate missing observations. */
const pollTrendState={source:'40dB',period:'year',scale:'zoom',minor:false};
function pollTrendsPage(){
 const all=window.POLL_TRENDS, st=pollTrendState, full=all[st.source]||[], start=st.period==='year'?'2026-01-01':'2026-09-01',end='2026-11-23', call='2026-10-05';
 const rows=full.filter(r=>r.date>=start&&r.date<=end), keys=['PP','PSOE','Vox','FA','Podemos',...(st.minor?['SALF']:[])];
 const sources=Object.keys(all).sort((a,b)=>a==='40dB'?-1:b==='40dB'?1:a==='El País average'?-1:b==='El País average'?1:a.localeCompare(b));
 const W=1500,H=424, panelW=(W-30)/keys.length, top=114,bottom=361;
 const t=d=>Date.parse(d+'T00:00:00Z'), X=(d,l,r)=>l+(t(d)-t(start))/(t(end)-t(start))*(r-l);
 const dateLabel=d=>new Date(t(d)).toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'});
 const ticks=(st.period==='year'?['2026-01-01','2026-04-01','2026-07-01','2026-09-01','2026-11-23']:['2026-09-01','2026-10-01','2026-11-01','2026-11-23']);
 let body='';
 keys.forEach((key,i)=>{
  const p=15+i*panelW,l=p+43,r=p+panelW-13, pts=rows.filter(x=>Number.isFinite(x.values[key])), values=pts.map(x=>x.values[key]),latest=pts.at(-1),first=pts[0], c=color(key);
  // Equal eight-point close-up scale unless the selected data require more room.
  const min=values.length?Math.min(...values):0,max=values.length?Math.max(...values):0;
  const span=st.scale==='zero'?Math.max(10,Math.ceil(max/10)*10):Math.max(8,Math.ceil((max-min+1)/2)*2);
  const low=st.scale==='zero'?0:Math.max(0,Math.floor((min+max-span)/2));
  const high=low+span, Y=v=>bottom-(v-low)/(high-low)*(bottom-top);
  const label=key==='FA'?(st.source==='El País average'?'Sumar / Frentes':'Sumar / FA'):key;
  body+=txt(p+8,29,label,{size:19,weight:700})+txt(p+8,64,latest?`${latest.precision==='rounded'?'≈':''}${fmt(latest.values[key])}%`:'—',{size:29,weight:800,fill:c})+txt(p+8,87,latest?dateLabel(latest.date)+(latest.precision==='month'?' (month only)':''):'No data',{size:12,fill:'#c3d8eb'});
  if(i)body+=line(p-3,14,p-3,H-15,'#a5c8e1','stroke-opacity=".16"');
  for(let j=0;j<=4;j++){const v=low+span*j/4,y=Y(v);body+=line(l,y,r,y,'#a9cfe8','stroke-opacity=".19"')+txt(l-7,y+4,`${Number(v.toFixed(1))}%`,{size:12,anchor:'end'});}
  const xc=X(call,l,r);body+=line(xc,top-8,xc,bottom,'#eab00f','stroke-width="2" stroke-dasharray="5 5"')+txt(xc,top-14,'5 Oct',{size:12,anchor:'middle',weight:700,fill:'#f1c34b'});
  ticks.forEach((d,j)=>body+=txt(X(d,l,r),bottom+23, j===ticks.length-1?'23 Nov':new Date(t(d)).toLocaleDateString('en-GB',{month:'short',timeZone:'UTC'}),{size:12,anchor:j===0?'start':j===ticks.length-1?'end':'middle'}));
  let prev=null;
  rows.forEach(row=>{
    const v=row.values[key];if(!Number.isFinite(v)){prev=null;return;}
    const x=X(row.date,l,r),y=Y(v),scopeBreak=(key==='FA'||key==='Podemos')&&prev&&row.group!==prev.group;
    if(prev&&!scopeBreak){body+=line(X(prev.date,l,r),Y(prev.values[key]),x,y,c,'stroke-width="2.7" stroke-linecap="round"');}
    prev=row;
    const description=`${st.source} · ${row.label||dateLabel(row.date)} · ${key==='FA'?row.group:key}: ${row.precision==='rounded'?'approx. ':''}${fmt(v)}%${row.note?' · '+row.note:''}`;
    body+=`<circle cx="${x}" cy="${y}" r="${row===latest?5:3.5}" fill="${c}" stroke="#0b3b68" stroke-width="1.3"/><circle cx="${x}" cy="${y}" r="9" fill="transparent" tabindex="0" data-tip="${E(description)}" aria-label="${E(description)}"><title>${E(description)}</title></circle>`;
  });
  if(!pts.length)body+=txt((l+r)/2,(top+bottom)/2,'Not reported',{size:13,anchor:'middle'});
  else if(pts.length===1)body+=txt((l+r)/2,bottom+45,'One observation',{size:12,anchor:'middle',fill:'#c3d8eb'});
 });
 const note=st.source==='40dB'?'40dB barometers and tracking waves; latest is the 17–21 Nov wave. The separate final cumulative survey (7,500 interviews) is also selectable. From November, standalone FA excludes separately reported territorial coalitions.':st.source==='El País average'?'Published model snapshots only, not the full daily average. The 3 October snapshot is rounded; Frentes includes allied lists.':'Earlier observations from the polling archive; final dashboard snapshots retain their original source and grouping.';
 const missing=st.source==='GESOP — Adelaide Review'?'Excluded from this historical series: post-23 November fieldwork and unverified original publication.':st.source==='YouGov'?'Only a PP–PSOE gap is available in V33, not complete party vote estimates.':!rows.length?'No observations in this date range. Select 2026 to check earlier figures.':rows.length===1?'Only one dated observation is available for this source. No trend is inferred.':'';
 app.innerHTML=hero('SPAIN · POLLING ANALYSIS','How have the polls moved?','','2026 · VOTE ESTIMATES')+pollNavigation('trends')+`<div class="card trend-card"><div class="trend-controls sticky-tools"><label>Pollster / average <select id="trend-source">${sources.map(n=>`<option value="${E(n)}" ${n===st.source?'selected':''}>${E(n)} (${all[n].length})</option>`).join('')}</select></label><label>Period <select id="trend-period"><option value="year" ${st.period==='year'?'selected':''}>Full year</option><option value="campaign" ${st.period==='campaign'?'selected':''}>September–November</option></select></label><label>Scale <select id="trend-scale"><option value="zoom" ${st.scale==='zoom'?'selected':''}>Close-up</option><option value="zero" ${st.scale==='zero'?'selected':''}>From zero</option></select></label><label class="trend-check"><input type="checkbox" id="trend-minor" ${st.minor?'checked':''}> Show SALF</label></div><div class="charthead"><h2>${E(st.source==='40dB'?'40dB · El País / SER':st.source)}</h2>${exportButton('poll-trend-chart')}</div><div class="legend"><span><i class="trend-dash"></i> Election called · 5 October</span><span>${rows.length} dated observations</span><span>${st.scale==='zoom'?'Close-up: ≥8 percentage points per panel':'Zero-based axes'}</span></div>${missing?`<p class="note">${E(missing)}</p>`:''}<div class="trend-viewport">${svg('poll-trend-chart',W,H,body)}</div><p class="note">${E(note)} Lines connect available estimates only; gaps for missing or changed candidacy definitions. No confidence intervals or bias adjustment inferred. Monthly dates marked as approximate where needed.</p><details class="trend-data"><summary>Data and sources</summary><div class="trend-table-wrap"><table><thead><tr><th>Date / period</th>${keys.map(k=>`<th>${E(k==='FA'?'Sumar / FA':k)}</th>`).join('')}<th>Source</th></tr></thead><tbody>${rows.map(row=>`<tr><td>${E(row.label===row.date.slice(5)?dateLabel(row.date):row.label)}</td>${keys.map(k=>`<td>${Number.isFinite(row.values[k])?(row.precision==='rounded'?'≈':'')+fmt(row.values[k])+'%':'—'}</td>`).join('')}<td>${row.source?`<a href="${E(row.source)}" target="_blank" rel="noopener">Source ↗</a>`:'Existing V33 table'}</td></tr>`).join('')}</tbody></table></div></details></div>`;
}
document.addEventListener('change',e=>{const t=e.target,k={'trend-source':'source','trend-period':'period','trend-scale':'scale','trend-minor':'minor'}[t.id];if(!k)return;pollTrendState[k]=k==='minor'?t.checked:t.value;pollTrendsPage();document.querySelector('#tooltip').hidden=true;});
