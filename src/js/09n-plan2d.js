/* ===================== 2D 계획 화면 1부 (2026-12-27, 2단계 4) =====================
   멈춘 채로 지도 위에 선을 그어 소대들에게 한꺼번에 임무를 준다. 작전 메뉴의 [계획 화면]이나 O 키로(M은 소리 끄기) 연다(여는 동안 전투가 멈춤).
   도구 세 가지:
     전선(방어)  선을 고른 소대 수만큼 같은 길이로 나눠, 소대마다 제 몫의 가운데로 보낸다(방어 자리).
     축선(진격로) 선을 고른 소대 수만큼 나란히(2.5칸 간격) 벌려, 소대마다 제 진격로를 따라 경유점을 하나씩 밟고 간다.
     경계선     소대 사이 경계(통제선). 명령은 없고 지도·3D에 표시만 한다(2부의 과제·단계가 쓴다).
   명령은 모두 기존 이동 명령(radioSend 'move' → 02c-order 명령 한 장)으로 나간다. 현실 지휘가 켜져 있으면 무전 지연도 같다.
   소대로 묶이기 전(작전 준비 등)에는 가까운 전투 부대 넷씩 임시 조로 나눈다.
   진격로 따라가기: 소대가 경유점에 닿고 멈추면 다음 경유점을 보낸다. 그 소대에 다른 명령을 내리면 그 진격로는 끝난다.
   계획은 G.plan[n](06i-plan planOf)에 ctl(통제선 목록)·rt(소대별 진격로 진행)로 둔다. 쓰지 않으면 아무것도 바뀌지 않는다.
   3D: 07zz7의 주공·조공 화살표처럼 첫 진격로는 굵은 청록(주공), 나머지는 주황 점선(조공), 전선은 붉은 띠, 경계선은 흰 점선. */
const P2D={gap:2.5,wpStep:6,arrive:2.2,minLen:2,tick:1,
  tools:[['front','전선(방어)','#ff6b5a'],['axis','축선(진격로)','#38d9ff'],['bound','경계선','#e8ecef']],
  on:false,was:false,tool:'axis',sel:null,draw:null,cv:null,el:null};
/* ---------- 선 계산 ---------- */
function p2dLen(P){let s=0;for(let i=1;i<P.length;i++)s+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);return s;}
/* 선을 따라 거리 d인 점과 그 자리 방향 */
function p2dAt(P,d){for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i];const l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<=l||i===P.length-1){const k=l?Math.min(1,Math.max(0,d/l)):0;return {x:a[0]+(b[0]-a[0])*k,z:a[1]+(b[1]-a[1])*k,dx:l?(b[0]-a[0])/l:1,dz:l?(b[1]-a[1])/l:0};}d-=l;}
  const p=P[P.length-1];return {x:p[0],z:p[1],dx:1,dz:0};}
/* 같은 간격으로 다시 찍기 */
function p2dResample(P,step){const L=p2dLen(P);const n=Math.max(1,Math.round(L/step));const o=[];for(let i=0;i<=n;i++){const q=p2dAt(P,L*i/n);o.push([q.x,q.z]);}return o;}
/* 옆으로 벌린 선(왼쪽 +) */
function p2dOffset(P,off){const L=p2dLen(P);const R=p2dResample(P,Math.min(1,L/2||1));return R.map((p,i)=>{const q=p2dAt(P,L*i/(R.length-1||1));return [p[0]-q.dz*off,p[1]+q.dx*off];});}
const p2dClamp=p=>[Math.max(.5,Math.min(N-.5,p[0])),Math.max(.5,Math.min(N-.5,p[1]))];
/* ---------- 소대 ---------- */
function p2dPqs(n){const own=G.units.filter(u=>u.nat===n&&!u.inV&&!UT[u.type].fly&&!SELF_RUN[u.type]&&UT[u.type].rng&&UT[u.type].rng[1]>0);
  if(typeof orgOf==='function'&&G.org&&G.org[n]){const L=orgOf(n).pq.map(p=>({p,us:own.filter(u=>u.pq===p.id)})).filter(x=>x.us.length);if(L.length)return L;}
  // 아직 소대로 묶이기 전(작전 준비 등): 가까운 부대 넷씩 임시 무리
  const L=[];const left=own.slice().sort((a,b)=>a.x-b.x||a.z-b.z);let k=0;while(left.length){const g=left.splice(0,4);L.push({p:{id:-(++k),name:`임시 ${k}조`,tmp:1},us:g});}return L;}
function p2dPqName(n,p){if(p.tmp)return p.name;const c=typeof orgCo==='function'?orgCo(n,p.co):null;return (c?c.name+' ':'')+(p.name||'소대');}
const p2dCtr=us=>[us.reduce((a,u)=>a+u.x,0)/us.length,us.reduce((a,u)=>a+u.z,0)/us.length];
function p2dPlan(n){const P=planOf(n);P.ctl=P.ctl||[];P.rt=P.rt||{};return P;}
function p2dSend(n,us,x,z){[x,z]=p2dClamp([x,z]);radioSend(n,us,'move',[x,z]);return us[0]?us[0].ord:null;}
/* 선 하나를 소대들에게: 돌려주는 값 = 소대마다 [pq id, 목표 점들] */
function p2dApply(n,k,pts,pqIds){if(!pts||pts.length<2||p2dLen(pts)<P2D.minLen)return null;pts=pts.map(p2dClamp);
  const P=p2dPlan(n);const line={id:(P.ctlI=(P.ctlI||0)+1),k,pts:pts.map(p=>[+p[0].toFixed(2),+p[1].toFixed(2)]),pqs:[],t:G.time||0};
  const all=p2dPqs(n).filter(x=>!pqIds||pqIds.includes(x.p.id));const out=[];
  if(k!=='bound'&&all.length){const L=p2dLen(pts);const s=p2dAt(pts,0),e=p2dAt(pts,L);const ax=(e.x-s.x)/(L||1),az=(e.z-s.z)/(L||1);
    if(k==='front'){   // 선 방향으로 늘어선 순서대로 몫을 나눈다
      all.sort((a,b)=>{const ca=p2dCtr(a.us),cb=p2dCtr(b.us);return (ca[0]-s.x)*ax+(ca[1]-s.z)*az-((cb[0]-s.x)*ax+(cb[1]-s.z)*az);});
      all.forEach((x,i)=>{const q=p2dAt(pts,L*(i+.5)/all.length);p2dSend(n,x.us,q.x,q.z);delete P.rt[x.p.id];line.pqs.push(x.p.id);out.push([x.p.id,[[q.x,q.z]]]);});}
    else{   // 축선: 왼쪽에 있는 소대가 왼쪽 길
      const side=x=>{const c=p2dCtr(x.us);return -(c[0]-s.x)*az+(c[1]-s.z)*ax;};all.sort((a,b)=>side(b)-side(a));
      all.forEach((x,i)=>{const off=(all.length-1)/2-i;const R=p2dResample(p2dOffset(pts,off*P2D.gap),P2D.wpStep).map(p2dClamp).slice(1);
        const ord=p2dSend(n,x.us,R[0][0],R[0][1]);P.rt[x.p.id]={pts:R,i:0,ord,line:line.id,us:x.us.map(u=>u.id)};line.pqs.push(x.p.id);out.push([x.p.id,R]);});}}
  P.ctl.push(line);P.ctlV=(P.ctlV||0)+1;return out;}
function p2dClear(n){const P=p2dPlan(n);P.ctl=[];P.rt={};P.ctlV=(P.ctlV||0)+1;}
/* 진격로 따라가기: 1초마다 */
regHook('rtTick',990,'plan2d-route',function(){if(!G||G.over||!G.plan)return;const t=G.time||0;if((G._p2dT||0)>t)return;G._p2dT=t+P2D.tick;
  for(const n in G.plan){const P=G.plan[n];if(!P||!P.rt)continue;const nn=+n;
    for(const id in P.rt){const R=P.rt[id];const us=G.units.filter(u=>R.us.includes(u.id)&&!u.inV);
      if(!us.length||us.some(u=>u.ord!==R.ord)){delete P.rt[id];P.ctlV=(P.ctlV||0)+1;continue;}   // 소대가 없어졌거나 다른 명령을 받음
      if(typeof radioPend==='function'&&us.some(u=>radioPend(u)))continue;
      const w=R.pts[R.i];const c=p2dCtr(us);if(us.some(u=>u.path&&u.path.length)&&Math.hypot(c[0]-w[0],c[1]-w[1])>P2D.arrive)continue;   // 아직 가는 중(멈췄으면 막혀도 다음으로)
      R.i++;if(R.i>=R.pts.length){delete P.rt[id];P.ctlV=(P.ctlV||0)+1;continue;}
      R.ord=p2dSend(nn,us,R.pts[R.i][0],R.pts[R.i][1]);}}});

/* ---------- 화면 ---------- */
function p2dCan(){return typeof document!=='undefined'&&!!G&&!G.boot&&!G.over&&G.viewer!=null&&$('#setup')&&$('#setup').hidden&&!(typeof specOn==='function'&&specOn());}
function p2dEl(){if(P2D.el)return P2D.el;const st=document.createElement('style');st.textContent=`
.p2d{position:fixed;inset:0;z-index:40;background:rgba(6,9,12,.92);display:flex;gap:16px;padding:16px;box-sizing:border-box;color:#e8ecef;font:13px/1.4 var(--font,system-ui)}
.p2d[hidden]{display:none}
.p2d .p2d-map{flex:1;min-width:0;display:flex;align-items:center;justify-content:center}
.p2d canvas{max-width:100%;max-height:100%;aspect-ratio:1;border:1px solid rgba(255,255,255,.16);border-radius:6px;touch-action:none;cursor:crosshair;background:#1d2124}
.p2d .p2d-side{width:260px;display:flex;flex-direction:column;gap:12px;overflow:auto}
.p2d h2{font-size:16px;margin:0}.p2d h3{font-size:12px;margin:4px 0 0;color:#aab2b8;font-weight:600}
.p2d .p2d-tools{display:flex;flex-direction:column;gap:4px}
.p2d .p2d-tools button{display:flex;align-items:center;gap:8px;min-height:36px}
.p2d .p2d-tools i{display:inline-block;width:18px;height:3px;border-radius:2px}
.p2d label{display:flex;gap:8px;align-items:center;min-height:30px}
.p2d .p2d-hint{color:#aab2b8;font-size:12px;margin:0}
@media (max-width:760px){.p2d{flex-direction:column;padding:8px}.p2d .p2d-side{width:auto;max-height:42vh}}`;document.head.appendChild(st);
  const el=document.createElement('div');el.className='p2d';el.id='p2d';el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','계획 화면');
  el.innerHTML=`<div class="p2d-map"><canvas id="p2d-cv" width="720" height="720" aria-label="계획 지도: 끌어서 선 긋기"></canvas></div>
  <div class="p2d-side"><h2>계획 화면 <span class="stats">전투 멈춤</span></h2>
   <div class="p2d-tools" role="group" aria-label="선 도구">${P2D.tools.map(([k,l,c])=>`<button class="btn sm" data-p2t="${k}" aria-pressed="false"><i style="background:${c}"></i>${l}</button>`).join('')}</div>
   <p class="p2d-hint" id="p2d-hint"></p>
   <div id="p2d-x"></div>
   <h3>소대 (고른 소대에게만)</h3><div id="p2d-pq"></div>
   <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:auto"><button class="btn sm" data-p2a="clear">선 모두 지우기</button><button class="btn primary" data-p2a="close">닫고 계속 (O)</button></div></div>`;
  document.body.appendChild(el);P2D.el=el;P2D.cv=el.querySelector('canvas');
  el.addEventListener('click',e=>{const t=e.target.closest('[data-p2t]');if(t){P2D.tool=t.dataset.p2t;p2dSync();return;}
    const a=e.target.closest('[data-p2a]');if(!a)return;if(a.dataset.p2a==='close')p2dClose();else if(a.dataset.p2a==='clear'){p2dClear(G.viewer);p2dDraw();}});
  el.addEventListener('change',e=>{const c=e.target.closest('[data-p2pq]');if(!c)return;const id=+c.dataset.p2pq;if(c.checked)P2D.sel.add(id);else P2D.sel.delete(id);});
  const at=e=>{const b=P2D.cv.getBoundingClientRect();return [(e.clientX-b.left)/b.width*N,(e.clientY-b.top)/b.height*N];};
  P2D.cv.addEventListener('pointerdown',e=>{e.preventDefault();try{P2D.cv.setPointerCapture(e.pointerId);}catch(_){}P2D.draw=[at(e)];p2dDraw();});
  P2D.cv.addEventListener('pointermove',e=>{if(!P2D.draw)return;const p=at(e),q=P2D.draw[P2D.draw.length-1];if(Math.hypot(p[0]-q[0],p[1]-q[1])>=.6){P2D.draw.push(p);p2dDraw();}});
  const up=e=>{if(!P2D.draw)return;const pts=P2D.draw;P2D.draw=null;if(e.type==='pointerup'&&typeof ptkTool==='function'&&ptkTool(P2D.tool)){ptkClick(at(e));p2dSync();p2dDraw();return;}
    if(e.type==='pointerup'){const p=at(e);pts.push(p);
      const sel=[...P2D.sel];const r=p2dApply(G.viewer,P2D.tool,pts,sel);
      if(!r)toast('선이 너무 짧습니다 · 끌어서 길게 그으세요');else if(P2D.tool!=='bound'&&!r.length)toast('고른 소대가 없습니다');
      else toast(P2D.tool==='bound'?'경계선을 그었습니다':`${r.length}개 소대에 ${P2D.tool==='front'?'방어 자리':'진격로'} 명령`);}
    p2dDraw();};
  P2D.cv.addEventListener('pointerup',up);P2D.cv.addEventListener('pointercancel',up);
  return el;}
function p2dSync(){const el=P2D.el;if(!el)return;el.querySelectorAll('[data-p2t]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.p2t===P2D.tool?'true':'false'));
  if(typeof ptkSide==='function')ptkSide();
  $('#p2d-hint').textContent=typeof ptkTool==='function'&&ptkTool(P2D.tool)?ptkHint():{front:'끌어서 방어선을 그으면 고른 소대 수만큼 나눠 소대마다 제 몫으로 갑니다.',axis:'끌어서 진격로를 그으면 소대마다 나란히 벌린 길을 경유점마다 따라갑니다.',bound:'소대 사이 경계선(통제선). 명령 없이 표시만 합니다.'}[P2D.tool];
  const L=p2dPqs(G.viewer);if(!P2D.sel)P2D.sel=new Set(L.map(x=>x.p.id));
  $('#p2d-pq').innerHTML=L.length?L.map(x=>`<label><input type="checkbox" data-p2pq="${x.p.id}" ${P2D.sel.has(x.p.id)?'checked':''}>${rcEscP(p2dPqName(G.viewer,x.p))} <small>${x.us.length}개 부대</small></label>`).join(''):'<p class="p2d-hint">명령을 받을 전투 부대가 없습니다.</p>';}
const rcEscP=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function p2dDraw(){const cv=P2D.cv;if(!cv||!G)return;const g=cv.getContext('2d'),W=cv.width,s=W/N;
  if(typeof mmBase==='function'){if(!MM.base||MM.base.width!==N*3||MM.baseG!==G)mmBase();g.imageSmoothingEnabled=false;g.drawImage(MM.base,0,0,W,W);}else{g.fillStyle='#1d2124';g.fillRect(0,0,W,W);}
  const vn=G.viewer;
  for(const o of G.objs){const x=G.map[o.r][o.c];const px=(o.c+.5)*s,py=(o.r+.5)*s;g.fillStyle=x.owner!=null?mapCol(x.owner):'#c9c4b6';g.strokeStyle='#0b0f14';g.lineWidth=2;
    g.beginPath();g.moveTo(px,py-8);g.lineTo(px+8,py);g.lineTo(px,py+8);g.lineTo(px-8,py);g.closePath();g.fill();g.stroke();
    g.font='600 11px system-ui';g.textAlign='center';g.fillStyle='#ece8da';g.fillText(o.name,px,py-11);}
  for(const u of G.units){if(u.nat!==vn&&(G.fog&&!seen(u,vn)))continue;const t0=UT[u.type];g.fillStyle=mapCol(u.nat);g.strokeStyle='rgba(0,0,0,.85)';g.lineWidth=1;const px=u.x*s,py=u.z*s,R=u.nat===vn?4:3.5;
    g.beginPath();if(t0.fly){g.moveTo(px,py-R-1);g.lineTo(px+R+1,py+R);g.lineTo(px-R-1,py+R);g.closePath();}else if(t0.cls==='veh')g.rect(px-R,py-R,R*2,R*2);else g.arc(px,py,R,0,6.283);g.fill();g.stroke();}
  // 소대 이름
  g.font='600 11px system-ui';g.textAlign='center';for(const x of p2dPqs(vn)){const c=p2dCtr(x.us);g.fillStyle=P2D.sel&&P2D.sel.has(x.p.id)?'#ffffff':'rgba(255,255,255,.45)';g.fillText(p2dPqName(vn,x.p),c[0]*s,c[1]*s+16);}
  const P=G.plan&&G.plan[vn];const col=k=>(P2D.tools.find(t=>t[0]===k)||[])[2];
  const line=(pts,c,w,dash)=>{g.strokeStyle=c;g.lineWidth=w;g.setLineDash(dash||[]);g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0]*s,p[1]*s):g.moveTo(p[0]*s,p[1]*s));g.stroke();g.setLineDash([]);};
  if(P&&P.ctl)for(const L of P.ctl){line(L.pts,col(L.k),L.k==='front'?4:3,L.k==='bound'?[8,6]:null);}
  if(P&&P.rt){let first=true;for(const id in P.rt){const R=P.rt[id];line(R.pts.slice(R.i),first?'#38d9ff':'#fbbf24',2,first?null:[6,5]);for(const w of R.pts.slice(R.i)){g.fillStyle='#fff';g.beginPath();g.arc(w[0]*s,w[1]*s,2.5,0,6.283);g.fill();}first=false;}}
  if(typeof ptkDraw==='function')ptkDraw(g,s);
  if(P2D.draw&&!(typeof ptkTool==='function'&&ptkTool(P2D.tool)))line(P2D.draw,col(P2D.tool),3,[4,4]);}
function p2dOpen(was){if(!p2dCan())return;const el=p2dEl();if(!P2D.on)P2D.was=was!=null?was:!!G.paused;G.paused=true;P2D.on=true;P2D.sel=null;el.hidden=false;p2dSync();p2dDraw();
  const b=el.querySelector('[data-p2t][aria-pressed="true"]');if(b)b.focus();}
function p2dClose(){if(!P2D.on)return;P2D.on=false;P2D.draw=null;if(P2D.el)P2D.el.hidden=true;if(G)G.paused=P2D.was;try{v3UPlanSync(true);}catch(e){}if(typeof render==='function')render();}
if(typeof pmAdd==='function')pmAdd({k:'plan2d',n:'계획 화면',sub:'지도에 전선·진격로·경계선 긋기 (O)',show:p2dCan,run:()=>p2dOpen(PM.was)});
if(typeof window!=='undefined')window.addEventListener('keydown',e=>{if(e.target&&e.target.closest&&e.target.closest('input,select,textarea'))return;if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(P2D.on&&(e.key==='Escape'||e.key==='o'||e.key==='O')){e.preventDefault();e.stopImmediatePropagation();p2dClose();return;}
  if((e.key==='o'||e.key==='O')&&!e.shiftKey&&p2dCan()&&!(typeof PM!=='undefined'&&PM.on)){e.preventDefault();e.stopPropagation();p2dOpen();}},true);

/* ---------- 3D: 전장에 계획 그리기 ---------- */
function v3PlanRibbon(T,pts,col,w,dashed){const g=new T.Group();const mat=new T.MeshBasicMaterial({color:col,transparent:true,opacity:dashed?.5:.55,depthWrite:false,side:T.DoubleSide});
  for(let i=0;i<pts.length-1;i++){const [x0,z0]=pts[i],[x1,z1]=pts[i+1];const dx=x1-x0,dz=z1-z0,len=Math.hypot(dx,dz);if(len<.05)continue;const ang=Math.atan2(dx,dz);
    const n=dashed?Math.max(1,Math.floor(len/.7)):1;for(let j=0;j<n;j++){const t0=dashed?(j+.15)/n:0,t1=dashed?(j+.65)/n:1;const mx=x0+dx*(t0+t1)/2,mz=z0+dz*(t0+t1)/2;
      const m=new T.Mesh(new T.PlaneGeometry(w,len*(t1-t0)+(dashed?0:w*.5)).rotateX(-Math.PI/2),mat);m.position.set(mx,(typeof v3TopAt==='function'?v3TopAt(mx,mz):0)+.07,mz);m.rotation.y=ang;g.add(m);}}
  return g;}
function v3UPlanSync(force){if(typeof V3==='undefined'||!V3.on||!V3.T||!V3.scene||!G)return;const n=G.viewer;const P=n!=null&&G.plan&&G.plan[n];
  const sig=P&&P.ctl?(P.ctlV||0)+':'+Object.values(P.rt||{}).map(r=>r.i).join(','):'';if(!force&&V3._uplanSig===sig&&V3._uplanG===G)return;V3._uplanSig=sig;V3._uplanG=G;
  if(V3.uplanG){V3.scene.remove(V3.uplanG);V3.uplanG.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose();});V3.uplanG=null;}
  if(!P||!P.ctl||!P.ctl.length)return;const T=V3.T;const g=new T.Group();g.name='userPlan';V3.uplanG=g;V3.scene.add(g);
  for(const L of P.ctl){if(L.k==='front')g.add(v3PlanRibbon(T,L.pts,'#ff6b5a',.2,false));else if(L.k==='bound')g.add(v3PlanRibbon(T,L.pts,'#e8ecef',.1,true));}
  let first=true;for(const id in P.rt||{}){const R=P.rt[id];const us=G.units.filter(u=>R.us.includes(u.id));
    const pts=(us.length?[p2dCtr(us)]:[]).concat(R.pts.slice(R.i));if(pts.length>=2&&typeof v3PlanArrow==='function')g.add(v3PlanArrow(T,pts,first?'#38d9ff':'#fbbf24',first?.22:.16,!first));first=false;}}
regHook('rtTick',987,'plan2d-3d',()=>{if(!G||typeof V3==='undefined'||!V3.on)return;const s=Math.floor((G.time||0)*2);if(G._p2dV===s)return;G._p2dV=s;try{v3UPlanSync();}catch(e){}});
