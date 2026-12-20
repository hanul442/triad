/* ===================== READ: 전장 알아보기 쉽게 =====================
   병사 모형이 작고 화면이 어두워서 어디에 누가 있는지 알기 어렵다는 의견을 받아:
   - 부대 발밑에 세력 색 고리(보병 작은 고리, 차량 큰 고리). 땅 위에 깔려 건물·차에 가려지면 같이 가려진다.
   - 부대 이름표 앞에 병종 글자(소총·기관총·전차…)를 세력 색 칩으로 붙인다.
   - 멀리 볼 때(예전엔 이름표가 모두 사라짐)에도 병종 칩만은 남긴다. 그래서 줌을 빼고 전체 흐름을 볼 수 있다.
   - 적 부대 칩은 테두리를 굵게 해서 아군과 바로 갈린다. */
const READ={ty:{rifle:'소총',mg:'기관총',at:'대전차',atgm:'미사일',sniper:'저격',eng:'공병',mortar:'박격포',ifv:'장갑차',tank:'전차',hmv:'험비',spg:'자주포',drone:'드론',
  gunship:'공격헬기',sup:'보급',rec:'구난',amb:'구급',aa:'대공',zu:'대공포',ew:'전자전',fpv:'FPV',dteam:'드론팀',mlrs:'다연장',vbied:'차량',civ:'민간'},
  far:30};
function readTy(u){const t=UT[u.type]||{};return READ.ty[u.type]||(t.n||u.type).replace(/(분대|팀)$/,'').slice(0,3);}
/* 고리: 보병은 반지름 .19, 차량 .27 */
function readRing(o,u){const T=V3.T;const t=UT[u.type];if(o.userData.tring)return;const veh=t.cls==='veh'||t.fly;const r=veh?.27:.19;
  const key='rg'+u.nat+(veh?'v':'i');let geo=V3.matc.get(key+'g');if(!geo){geo=new T.RingGeometry(r-.034,r,28);V3.matc.set(key+'g',geo);}
  let mat=V3.matc.get(key);if(!mat){mat=new T.MeshBasicMaterial({color:mapCol(u.nat),transparent:true,opacity:.95,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});V3.matc.set(key,mat);}
  const m=new T.Mesh(geo,mat);m.rotation.x=-Math.PI/2;m.renderOrder=2;o.add(m);o.userData.tring=m;}
if(typeof v3SyncUnits==='function'){const _su=v3SyncUnits;v3SyncUnits=function(vs,vn){const r=_su.apply(this,arguments);if(!V3.T)return r;
  for(const o of V3.uo.values()){const u=o.userData.u;if(!u)continue;try{readRing(o,u);}catch(e){}const m=o.userData.tring;if(m&&o.userData.ring)m.position.y=o.userData.ring.position.y+.004;}
  return r;};}
/* 이름표 앞 병종 칩 */
if(typeof v3UnitTag==='function'){const _ut=v3UnitTag;v3UnitTag=function(u){const h=_ut(u);const foe=G&&u.nat!==G.viewer;return `<span class="ty${foe?' foe':''}">${readTy(u)}</span>${h}`;};}
/* 이름표 자리: 멀리 볼 때도 부대 이름표는 남기고 병종 칩만 보인다 */
v3PlaceLabels=function(){const v=V3.tmpV||(V3.tmpV=new V3.T.Vector3());const w=V3.cv.clientWidth,h=V3.cv.clientHeight;const far=V3.cs.d>READ.far,off=V3.cine||V3.press;
  const lab=$('#v3d-lab');if(lab&&lab._far!==far){lab._far=far;lab.classList.toggle('far',far);}
  for(const o of V3.labels.values()){let p=o.p;if(o.uid!=null){const uo=V3.uo.get(o.uid);if(!uo||off){o.el.style.display='none';continue;}p=uo.userData.lab||[uo.position.x,uo.position.y+(uo.userData.air?.25:.45),uo.position.z];}
    v.set(p[0],p[1]+(typeof v3TY==='function'?v3TY(p[0],p[2]):0),p[2]).project(V3.cam);if(v.z>1||v.x<-1.1||v.x>1.1||v.y<-1.1||v.y>1.1){o.el.style.display='none';continue;}o.el.style.display='';
    o.sx=(v.x+1)/2*w;o.sy=(1-v.y)/2*h;o.sz=v.z;o.el.style.transform=`translate(${o.sx.toFixed(1)}px,${o.sy.toFixed(1)}px) translate(-50%,-50%)`;}
  try{lblDeclutter();}catch(e){}};
/* 이름표 겹침 정리(09k-hud): 거점·표지 이름표(v3c)는 겹치면 덜 중요한 쪽을 숨기고, 부대 이름표(v3u)는 겹치면 병종 칩만 남긴다.
   크기는 글이 바뀔 때만 잰다(매 장면 재면 느려진다). */
function lblSize(o){if(o._mh!==o.html||!o._w){o._mh=o.html;const t=o._tight;if(t)o.el.classList.remove('tight');o._w=o.el.offsetWidth;o._hh=o.el.offsetHeight;if(t)o.el.classList.add('tight');}return [o._w,o._hh];}
function lblPri(o){const c=o.el.className;if(o.ob)return /class="pt /.test(o.html||'')?0:1;if(c.includes('v3aw'))return 3;return 2;}
/* 화면 판(위 바·작은 지도·지도 버튼·하단 패널) 자리: 이름표가 판 뒤로 비쳐 글자가 겹쳐 보이던 것을 막는다. 0.5초마다 다시 잰다 */
const LBL_HUD='.top .tl,#hud-obj,#hud-res,#mm,#mapctl,.dock>*:not([hidden]),#coach:not([hidden])';
function lblHud(){const t=performance.now();if(V3._hudT&&t-V3._hudT<500)return V3._hud;V3._hudT=t;const out=[];
  for(const e of document.querySelectorAll(LBL_HUD)){const r=e.getBoundingClientRect();if(r.width>4&&r.height>4)out.push([r.left,r.top,r.right,r.bottom]);}
  const cv=V3.cv&&V3.cv.getBoundingClientRect();if(cv)for(const r of out){r[0]-=cv.left;r[2]-=cv.left;r[1]-=cv.top;r[3]-=cv.top;}
  return V3._hud=out;}
function lblDeclutter(){if(typeof V3==='undefined'||!V3.labels)return;const box=lblHud().slice(),us=[],cs=[];
  for(const o of V3.labels.values()){if(o.el.style.display==='none'||o.sx==null)continue;(o.uid!=null?us:cs).push(o);}
  const hit=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
  const rect=(o,pad)=>{const [w,h]=lblSize(o);return [o.sx-w/2-pad,o.sy-h/2-pad,o.sx+w/2+pad,o.sy+h/2+pad];};
  cs.sort((a,b)=>lblPri(a)-lblPri(b)||a.sz-b.sz);
  for(const o of cs){if(!o._w&&o.el.offsetWidth===0)continue;const r=rect(o,2);if(box.some(b=>hit(r,b))){o.el.style.display='none';continue;}box.push(r);}
  us.sort((a,b)=>a.sz-b.sz);const ub=V3._hud.slice();
  const hb=V3._hud;
  for(const o of us){const r=rect(o,1);if(hb.some(b=>hit(r,b))){o.el.style.display='none';continue;}const t=ub.some(b=>hit(r,b));if(t!==!!o._tight){o.el.classList.toggle('tight',t);o._tight=t?1:0;}
    ub.push(t?[o.sx-16,o.sy-7,o.sx+16,o.sy+7]:r);}}
if(typeof document!=='undefined'&&!document.getElementById('read-css')){const st=document.createElement('style');st.id='read-css';
  st.textContent=`.v3u .ty{display:inline-block;font:700 9px/1 var(--font-d);letter-spacing:-.02em;color:#0b0f14;background:var(--c);padding:2px 3px 2px;border-radius:2px;box-shadow:0 0 0 1px rgba(0,0,0,.7);white-space:nowrap}
.v3u .ty.foe{box-shadow:0 0 0 1.5px #0b0f14,0 0 0 2.5px var(--c)}
#v3d-lab.far .v3u>:not(.ty){display:none}
#v3d-lab .v3u.tight>:not(.ty){display:none}
#v3d-lab.far .v3u .ty{font-size:8px;padding:1px 2px}
#v3d-lab.spec-clean .v3u>.ty{display:inline-block}`;
  document.head.appendChild(st);}
/* 처음 화면: 우리 부대가 화면 가운데쯤 오게(예전엔 집결지가 화면 아래 끝에 걸렸다) */
if(typeof v3HomeCam==='function'){const _hc=v3HomeCam;v3HomeCam=function(now){const r=_hc.apply(this,arguments);if(!G||!V3.cs||G.spec)return r;
  const us=G.units.filter(u=>u.nat===G.viewer&&!UT[u.type].fly);if(!us.length)return r;const s=V3.cs;const m=N/2;
  const ux=us.reduce((a,u)=>a+u.x,0)/us.length,uz=us.reduce((a,u)=>a+u.z,0)/us.length;s.gx=ux+(m-ux)*.12;s.gz=uz+(m-uz)*.12;if(now){s.x=s.gx;s.z=s.gz;}return r;};}
