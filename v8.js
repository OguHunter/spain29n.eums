'use strict';
/* V8.1 addon (after app.js): fluid page entrances, falling investiture blocks, count-ups, arc sweeps, presentation mode. */
(()=>{
const rm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const ease=t=>1-Math.pow(1-t,3),EZ='cubic-bezier(.22,.8,.2,1)';let tok=0;
function count(node,from,to,fmtf,ms=420){const my=++tok;if(rm()||!isFinite(from)||from===to){node.textContent=fmtf(to);return}
 const t0=performance.now();(function f(n){if(my!==tok)return;const t=Math.min(1,(n-t0)/ms);node.textContent=fmtf(from+(to-from)*ease(t));if(t<1)requestAnimationFrame(f)})(t0)}
const sweep=()=>{if(rm())return;$$('#hemicycle .coal-dot').forEach((p,i)=>{p.setAttribute('pathLength','1');p.animate([{strokeDasharray:'0 1'},{strokeDasharray:'1 1'}],{duration:520,delay:i*28,easing:EZ,fill:'backwards'})})};
const enter=()=>{if(rm())return;$$('#app .hero,#app .card,#app .sourcegroup').slice(0,8).forEach((c,i)=>c.animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:420,delay:i*60,easing:EZ,fill:'backwards'}))};
const bp=window.page;window.page=function(){bp();enter();if($('#hemicycle'))sweep()};
const br=window.redraw;window.redraw=function(fn){br(fn);if(fn===window.coalitionPage)sweep()};
let prevC=null;const bc=window.coalResult;
window.coalResult=function(){const t=$('#hemicycle text[font-size="54"]'),prev=t?parseFloat(t.textContent):null,pm=t?t.textContent.includes('%'):false;bc();
 const n=$('#hemicycle text[font-size="54"]');if(!n)return;const to=parseFloat(n.textContent),pct=n.textContent.includes('%');
 if(prev!=null&&pm===pct)count(n,prev,to,v=>pct?fmt(v)+'%':fmt(v,0));
 if(!rm())$('.coal-big strong')?.animate([{transform:'scale(1.06)'},{transform:'none'}],{duration:260,easing:'ease-out'})};
/* investiture: clearer tooltips + blocks fall into each column */
const STATUS={'abstentions':'ABSTAINED','external yes votes':'Voted YES · outside government','government yes votes':'Voted YES · governing party','government seats':'Governing party seats'};
function polishGov(svg){const gs=[...svg.querySelectorAll('g[clip-path]')];
 gs.forEach((g,i)=>{let j=0;[...g.children].forEach(el=>{
  if(el.matches('rect[data-tip]')){const L=el.dataset.tip.split('\n'),m=(L[1]||'').match(/^(.+?): (\d+) (.*)$/);
   if(m){const t=`${m[1]} · ${m[2]} seats\n${STATUS[m[3]]||m[3]}\n${L[0]}`;el.dataset.tip=t;el.setAttribute('aria-label',t.replace(/\n/g,'. '))}}
  const blk=el.matches('rect[data-tip]');if(blk)j++;
  if(!rm())el.animate([{transform:'translateY(-340px)'},{transform:'translateY(0)'}],{duration:560,delay:i*26+Math.max(0,j-1)*48,easing:'cubic-bezier(.3,1.25,.55,1)',fill:'backwards'})})})}
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);polishGov(e.target)}}),{threshold:.35});
function metrics(root){root.querySelectorAll('.metric strong').forEach(el=>{if(el.dataset.v8)return;el.dataset.v8=1;const m=el.textContent.match(/^([+−-]?)(\d[\d,]*\.?\d*)(.*)$/);if(!m||rm())return;
 const to=parseFloat(m[2].replace(/,/g,'')),d=(m[2].split('.')[1]||'').length,t0=performance.now();(function f(n){if(!el.isConnected)return;const t=Math.min(1,(n-t0)/700),v=to*ease(t);el.textContent=m[1]+v.toLocaleString('en-GB',{minimumFractionDigits:d,maximumFractionDigits:d})+m[3];if(t<1)requestAnimationFrame(f)})(t0)})}
function guides(root){root.querySelectorAll('#turnout-balance .forecast-guide,#turnout-balance line[clip-path]').forEach(l=>{if(!l.dataset.v8){l.dataset.v8=1;if(!rm())l.animate([{opacity:0},{opacity:1}],{duration:450,delay:150,fill:'backwards'})}})}
new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes){if(n.nodeType!==1)continue;
 const g=n.id==='government-history'?n:n.querySelector?.('#government-history');if(g&&!g.dataset.v8){g.dataset.v8=1;io.observe(g)}
 metrics(n);guides(n)}}).observe($('#app'),{childList:true,subtree:true});
{const g=$('#government-history');if(g){g.dataset.v8=1;io.observe(g)}}
/* presentation mode */
function pm(on){document.body.classList.toggle('pm',on===undefined?!document.body.classList.contains('pm'):on);
 if(document.body.classList.contains('pm'))document.documentElement.requestFullscreen?.().catch(()=>{});else if(document.fullscreenElement)document.exitFullscreen?.()}
const nav=$('nav'),b=document.createElement('button');b.id='pm-btn';b.textContent='⛶ Presentation';b.title='Hide header/footer (P)';b.onclick=()=>pm();nav.after(b);
const x=document.createElement('button');x.id='pm-exit';x.textContent='Exit presentation (Esc)';x.onclick=()=>pm(false);document.body.append(x);
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)document.body.classList.remove('pm')});
const pages=[...nav.querySelectorAll('a')].map(a=>a.dataset.page);
document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input,select,textarea'))return;
 if(e.key==='p'||e.key==='P')pm();else if(e.key==='Escape'&&document.body.classList.contains('pm'))pm(false);
 else if(/^[1-9]$/.test(e.key)&&pages[+e.key-1])location.hash=pages[+e.key-1]});
document.addEventListener('error',e=>{const i=e.target;if(i.tagName==='IMG'&&i.classList.contains('party-logo'))i.style.visibility='hidden'},true);
enter();metrics(document);guides(document);
})();
