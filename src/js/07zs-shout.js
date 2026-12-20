/* ===================== 병사 외침 말풍선(07zs): 06c5-stress의 외침을 분대 머리 위에 띄운다 =====================
   - 내가 볼 수 있는 부대(전장의 안개 안)만, 카메라가 가까울 때(이름표가 보이는 거리)만 뜬다. 한 번에 6개까지, 2.4초.
   - 급한 외침(위생병·분대장·수류탄·저격수)은 빨간 테두리, 아군은 흰 바탕, 적은 어두운 바탕.
   - localStorage triad-shout=0 이면 끈다. */
const SHOUT={max:6,on:true,key:'triad-shout'};
try{SHOUT.on=localStorage.getItem(SHOUT.key)!=='0';}catch(e){}
const SHOUT_HOT={medic:1,lead:1,grenIn:1,snp:1,brk:1};
function shoutLayer(){let el=document.getElementById('shouts');if(!el){const lab=document.getElementById('v3d-lab');if(!lab||!lab.parentNode)return null;
    el=document.createElement('div');el.id='shouts';el.setAttribute('aria-hidden','true');lab.parentNode.insertBefore(el,lab.nextSibling);
    const st=document.createElement('style');st.textContent=`#shouts{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:3}
#shouts .sh{position:absolute;left:0;top:0;padding:3px 8px;border-radius:9px;font:700 12px/1.25 var(--font,system-ui),sans-serif;white-space:nowrap;
  background:rgba(240,238,228,.94);color:#14170f;border:1.5px solid var(--c,#888);box-shadow:0 2px 6px rgba(0,0,0,.35);will-change:transform,opacity}
#shouts .sh::after{content:'';position:absolute;left:50%;bottom:-6px;margin-left:-5px;border:5px solid transparent;border-top-color:var(--c,#888);border-bottom:0}
#shouts .sh.foe{background:rgba(24,26,22,.9);color:#f1eee2}
#shouts .sh.hot{border-color:#e2463a;border-width:2px}
@media (max-width:820px){#shouts .sh{font-size:11px;padding:2px 6px}}
@media (prefers-reduced-motion:reduce){#shouts .sh{transition:none}}`;document.head.appendChild(st);}
  return el;}
function shoutPlace(){if(typeof stzQ!=='function'||typeof V3==='undefined'||!V3.cam||!V3.cv||!G||!G.units)return;const L=shoutLayer();if(!L)return;
  const t=G.time||0,far=!SHOUT.on||V3.cs&&V3.cs.d>30||V3.cine;const Q=far?[]:stzQ().filter(q=>t-q.t<STZ.say.life&&t>=q.t);
  const vn=G.viewer;const vis=[];
  for(let i=Q.length-1;i>=0&&vis.length<SHOUT.max;i--){const q=Q[i];const u=G.units.find(z=>z.id===q.id);if(!u)continue;if(G.fog&&u.nat!==vn&&!seen(u,vn))continue;
    const uo=V3.uo&&V3.uo.get(u.id);if(!uo)continue;vis.push([q,uo]);}
  const keep=new Set();const v=V3.tmpS||(V3.tmpS=new V3.T.Vector3());const w=V3.cv.clientWidth,h=V3.cv.clientHeight;
  for(const [q,uo] of vis){const id='sh'+q.id+'_'+q.t;keep.add(id);let el=L.querySelector(`[data-sid="${id}"]`);
    if(!el){el=document.createElement('div');el.className='sh'+(q.nat!==vn?' foe':'')+(SHOUT_HOT[q.k]?' hot':'');el.dataset.sid=id;el.textContent=q.s;el.style.setProperty('--c',mapCol(q.nat));L.appendChild(el);}
    {const L0=uo.userData.lab;const ax=L0?L0[0]:uo.position.x,az=L0?L0[2]:uo.position.z,ay=L0?L0[1]+.17:uo.position.y+.62;v.set(ax,ay+(typeof v3TY==='function'?v3TY(ax,az):0),az).project(V3.cam);}
    if(v.z>1||Math.abs(v.x)>1.05||Math.abs(v.y)>1.05){el.style.display='none';continue;}el.style.display='';
    const age=(t-q.t)/STZ.say.life;const rise=Math.min(1,age*4);
    el.style.opacity=String(age>.8?Math.max(0,(1-age)/.2):Math.min(1,age*8));
    el.style.transform=`translate(${((v.x+1)/2*w).toFixed(1)}px,${((1-v.y)/2*h-6-rise*8).toFixed(1)}px) translate(-50%,-100%)`;}
  for(const el of [...L.children])if(!keep.has(el.dataset.sid))el.remove();}
if(typeof v3PlaceLabels==='function'){const _pl=v3PlaceLabels;v3PlaceLabels=function(){_pl();try{shoutPlace();}catch(e){}};}
