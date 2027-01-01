/* ===================== 카메라 연출: 관전 자동 연출 다듬기 + 직접 플레이 카메라 =====================
   원칙: 컷 수는 늘리지 않고 있는 샷을 더 좋은 장면으로 바꾼다. 빙빙 도는 움직임은 넣지 않는다.
   관전(08v2 감독 위에 얹는다)
   A1 쏘는 쪽·맞는 쪽을 한 화면에(뉴스가 아닐 때도). 넓은 샷은 두 부대 가운데를 옆에서 본다.
   A2 결정적 순간 짧은 슬로모션: 화면 안에서 차량·항공기가 격파되면 0.35배 1.2초(40초에 한 번까지).
   A3 탄착 예고: 여러 발 포탄·로켓·탄도미사일이 날아가는 동안 떨어질 곳을 미리 잡는다.
   A4 대전차 미사일 따라가기: 미사일 뒤를 짧게 따라가 명중까지 본다(1분에 한 번 정도).
   A5 반응 컷: 큰 폭발 직후 근처 병사를 낮은 앵글로 한 번.
   A6 망원 압축: 멀리 떨어져 쏘고받는 넓은 샷은 좁은 화각으로 당겨 두 진영이 겹쳐 보이게.
   A7 숨 고르기: 교전이 끝나면 그 자리 위를 천천히 직선으로 미는 샷 한 번.
   A8 화면 효과(관전·플레이 공통): 큰 폭발 때 렌즈 먼지와 섬광 번짐.
   직접 플레이
   B1 낮은 시점(C)이 고른 부대 어깨 너머에 붙어 따라가고, 표적이 있으면 표적 쪽을 본다.
   B2 화면 밖에서 차량·항공기가 격파되면 오른쪽 위 작은 창으로 3초 보여 준다(누르면 그곳으로). 저사양 모드에선 끔.
   B3 폭발 흔들림에 방향: 폭발 반대쪽으로 밀렸다 돌아온다(크기·거리 비례).
   B4 가까이 확대할수록 카메라가 살짝 낮아진다.
   B5 전투 시작 때 전장 위에서 내려오는 4초 샷, 끝나면 천천히 뒤로 빠지는 샷.
   플레이 중 슬로모션은 조작에 영향을 주므로 넣지 않는다. */
const CINE={slowT:-1e9,inT:-1e9,trkT:-1e9,reactT:-1e9,react:null,hot:null,seenM:new Set(),fov0:null,zk:1,
  kick:{x:0,y:0,z:0,vx:0,vy:0,vz:0},pip:null,pipT:-1e9,pipCam:null,intro:null,introG:null,outro:null,fxT:-1e9,chk:0,g:null};
const CINE_SLOW={k:.35,ms:1200,cd:40000};
DIR_SHOT.trk={min:3600,max:6000,p:.2};
DIR_SHOT.calm={min:6000,max:9000,p:.5,d:9};
const cineNow=()=>typeof performance!=='undefined'?performance.now():Date.now();
const cineLite=()=>typeof liteOn==='function'&&liteOn();
const cineGy=(x,z)=>(typeof v3TY==='function'?v3TY(x,z):0)+.05;
function cineReset(){if(CINE.g===G)return;CINE.g=G;Object.assign(CINE,{slowT:-1e9,inT:-1e9,trkT:-1e9,reactT:-1e9,react:null,hot:null,seenM:new Set(),pip:null,outro:null,fxT:-1e9});}
/* 지금 감독 카메라가 보고 있는 곳(가운데) */
function cineCenter(){if(DIR.cam)return DIR.cam;if(typeof V3!=='undefined'&&V3.cs)return V3.cs;return null;}
function cineNear(x,z,r){const c=cineCenter();return !!c&&Math.hypot(c.x-x,c.z-z)<r;}

/* ---------- A1·A6: 두 부대를 한 화면에, 먼 교전은 망원으로 ---------- */
function cineZk(sh,dd){return (sh.k==='est'||sh.k==='heli')&&dd>7?Math.min(1.7,1+(dd-7)*.09):1;}
(function(){
  const _pose=dirPose;dirPose=function(sh,now){
    if(sh&&sh.k==='trk')return cineTrkPose(sh,now);
    if(sh&&sh.k==='calm'){const age=(now-sh.t0)/1000;const a=sh.yaw+Math.PI/2;const x=sh.x+Math.sin(a)*(age-4)*.12,z=sh.z+Math.cos(a)*(age-4)*.12;
      return {x,z,ly:cineGy(x,z),yaw:sh.yaw,pitch:DIR_SHOT.calm.p,d:DIR_SHOT.calm.d};}   // 돌지 않고 옆으로 천천히 민다
    const P=_pose.apply(this,arguments);
    if(!P||!sh||(typeof newsOn==='function'&&newsOn())||sh.k==='front'||sh.k==='ext'||sh.k==='obj')return P;
    const u=sh.uid!=null&&G.units.find(o=>o.id===sh.uid),t=sh.tid!=null&&G.units.find(o=>o.id===sh.tid);if(!u||!t)return P;
    const U=dirPos(u),T=dirPos(t),dd=Math.hypot(U.x-T.x,U.z-T.z);if(dd>14)return P;P.pair=[U,T];
    if(sh.k==='est'||sh.k==='heli'){const x=(U.x+T.x)/2,z=(U.z+T.z)/2;if(sh.py==null)sh.py=lvSide(sh,U,T);const age=(now-sh.t0)/1000;
      if(sh.zk==null)sh.zk=cineZk(sh,dd);
      return {...P,x,z,ly:cineGy(x,z),yaw:sh.py+(sh.k==='heli'?age*.03*sh.dir:0),d:Math.max(P.d,lvFit(dd))*sh.zk,pair:P.pair};}
    return P;};
  const _plan=dirPlan;dirPlan=function(st,u,t,fresh){
    if(CINE.forceK){const k=CINE.forceK;CINE.forceK=null;return k;}
    if(st&&st.k==='calm')return 'calm';
    let k=_plan.apply(this,arguments);if(k==='follow'&&t&&!(typeof newsOn==='function'&&newsOn()))k='over';return k;};
  const _shot=dirShot;dirShot=function(st,now){const prevZ=DIR.shot&&DIR.shot.zk||1;const sh=_shot.apply(this,arguments);
    if(st&&st.s>=3&&st.k!=='calm'&&st.k!=='front')CINE.hot={x:st.x,z:st.z,t:now,calmed:false};
    if(sh&&(sh.zk||1)!==prevZ&&DIR.cam){const P=dirPose(sh,now);if(P)DIR.cam={...P,yaw:P.yaw+(sh.yo||0),pitch:P.pitch+(sh.po||0),d:P.d*(sh.dk||1)};}   // 화각이 바뀌면 미끄러지지 않고 컷
    return sh;};
  const _q=dirQuiet;dirQuiet=function(){const q=_q.apply(this,arguments);const h=CINE.hot,now=dirNow();
    if(q&&q.k==='front'&&h&&!h.calmed&&now-h.t<25000&&now-h.t>4000&&dirSeeAt(h.x,h.z)){h.calmed=true;return {x:h.x,z:h.z,s:0,k:'calm',kw:{}};}
    return q;};
  const _ct=dirCapText;dirCapText=function(st){if(st&&st.k==='incoming')return ['포탄 접근',st.n>1?`${st.n}발 탄착 예상 지점`:'탄착 예상 지점'];
    if(st&&st.k==='calm')return ['교전 소강','연기가 걷히는 중'];return _ct.apply(this,arguments);};
  // 망원: 감독 화각. 뉴스 중계가 켜질 땐 원래 화각으로 돌려 놓고 넘긴다
  const _ap=dirApply;dirApply=function(c){const cam=typeof V3!=='undefined'&&V3.cam;const news=typeof newsOn==='function'&&newsOn();
    if(cam&&CINE.fov0==null)CINE.fov0=cam.fov||38;
    if(cam&&news&&CINE.zk!==1){CINE.zk=1;cam.fov=CINE.fov0;cam.updateProjectionMatrix();}
    const sh=DIR.shot;if(sh&&sh.k==='trk'&&CINE.trkP)Object.assign(c,CINE.trkP);   // 미사일은 빨라서 늦게 따라가면 놓친다
    _ap.apply(this,arguments);if(!cam||news)return;
    const z=sh&&sh.zk||1;if(z!==CINE.zk){CINE.zk=z;cam.fov=2*Math.atan(Math.tan(CINE.fov0*Math.PI/360)/z)*180/Math.PI;cam.updateProjectionMatrix();}};
  const _rel=dirRelease;dirRelease=function(){const r=_rel.apply(this,arguments);cineFovBack();return r;};
})();
function cineFovBack(){if(CINE.zk===1||typeof V3==='undefined'||!V3.cam)return;CINE.zk=1;if(typeof PR!=='undefined'&&PR.on)return;V3.cam.fov=CINE.fov0||38;V3.cam.updateProjectionMatrix();}

/* ---------- A2·A5: 사건이 났을 때 ---------- */
(function(){const _ev=dirEv;dirEv=function(x,z,w,k,o){const r=_ev.apply(this,arguments);try{cineOnEv(x,z,w,k,o);}catch(e){}return r;};})();
function cineOnEv(x,z,w,k){if(!dirOn()||G.paused||G.over)return;const now=dirNow();const sh=DIR.shot;if(!sh||sh.k==='ext')return;
  // 결정적 순간: 지금 보는 화면 안의 차량·항공기 격파
  if(k==='killV'&&cineNear(x,z,7)&&now-CINE.slowT>CINE_SLOW.cd&&!UI.slowmo)cineSlow(now);
  // 큰 폭발 뒤 근처 병사의 반응(엎드림)을 낮게 한 번
  if((k==='killV'||k==='boom'&&w>=DIR_W.boomB||k==='strike')&&cineNear(x,z,6)&&now-CINE.reactT>45000&&!CINE.react&&sh.k!=='trk')CINE.react={at:now+900,x,z};}
function cineSlow(now){CINE.slowT=now;const sp=G.spd||1;UI.slowmo={sp};G.spd=sp*CINE_SLOW.k;
  setTimeout(()=>{const m=UI.slowmo;UI.slowmo=null;if(m&&G&&Math.abs((G.spd||1)-m.sp*CINE_SLOW.k)<1e-6)G.spd=m.sp;},CINE_SLOW.ms);}
function cineReact(now){const R=CINE.react;if(!R||now<R.at)return;CINE.react=null;const sh=DIR.shot;if(!sh||sh.k==='trk'||sh.k==='ext'||sh.sap||now-sh.t0<4000)return;   // 막 바꾼 화면을 또 바꾸지 않는다
  let best=null,bd=3.5;for(const u of G.units){const T=UT[u.type];if(!T||T.cls!=='inf'||!dirArmed(u)||!specVisible(u)||dirInB(u))continue;const d=Math.hypot(u.x-R.x,u.z-R.z);if(d<bd){bd=d;best=u;}}
  if(!best)return;CINE.reactT=now;CINE.forceK='low';const s2=dirShot({x:best.x,z:best.z,s:Math.max(3,DIR.story?DIR.story.s||3:3),k:'fire',kw:{},uid:best.id},now);if(CINE.forceK)CINE.forceK=null;
  if(s2)s2.react=1;}

/* ---------- A3: 탄착 예고 ---------- */
function cineIncoming(now){if(now-CINE.inT<30000||!G.shells||!G.shells.length)return;const sh=DIR.shot;if(!sh||sh.k==='ext'||sh.k==='trk'||sh.react||sh.sap||now-sh.t0<4500&&sh.k!=='front')return;
  const gt=G.time||0;const pts=[];
  for(const s of G.shells){const left=s.t0+s.T-gt;if(left<1||left>4.5||s.t0>gt)continue;const w=s.type==='mortar'?.6:s.type==='mlrs'?.5:1.2*(s.pw||1);pts.push({x:s.x1,z:s.z1,w});}
  if(G.strikes)for(const m of G.strikes)if(m&&m.t!=null&&m.kind!=null){const left=m.t-gt;if(left>1&&left<5)pts.push({x:m.x,z:m.z,w:6});}
  let best=null;for(const p of pts){let s=0,n=0,sx=0,sz=0;for(const q of pts)if(Math.hypot(q.x-p.x,q.z-p.z)<2.5){s+=q.w;n++;sx+=q.x*q.w;sz+=q.z*q.w;}if(!best||s>best.s)best={x:sx/s,z:sz/s,s,n};}
  if(!best||best.s<2.5||cineNear(best.x,best.z,5))return;
  if(!G.units.some(u=>specVisible(u)&&!dirFly(u)&&Math.hypot(u.x-best.x,u.z-best.z)<4))return;   // 아무도 없는 빈터면 보러 가지 않는다
  if(DIR.story&&(DIR.story.k==='cap'||DIR.story.k==='killV')&&now-sh.t0<5000)return;
  CINE.inT=now;dirShot({x:best.x,z:best.z,s:best.s*2,k:'incoming',kw:{boom:1},src:{},n:best.n},now);
  dirEv(best.x,best.z,3,'boom');}   // 떨어질 때까지 이 자리 이야기가 이어지게

/* ---------- A4: 대전차 미사일 따라가기 ---------- */
function cineTrkWatch(now){if(!G.missiles)return;const sh=DIR.shot;
  for(const m of G.missiles){if(CINE.seenM.has(m.id))continue;CINE.seenM.add(m.id);
    if(now-CINE.trkT<60000||!sh||sh.k==='ext'||sh.k==='trk'||sh.sap||now-sh.t0<3500)continue;
    const a=G.units.find(u=>u.id===m.src),t=G.units.find(u=>u.id===m.tgt);if(!a||!t||!specVisible(a)||!dirVeh(t))continue;
    const d=Math.hypot(t.x-m.x,t.z-m.z);if(d<3||!(cineNear(m.x,m.z,8)||DIR.story&&Math.hypot(DIR.story.x-m.x,DIR.story.z-m.z)<DIR_R+2))continue;
    CINE.trkT=now;const yaw=Math.atan2(-(t.x-m.x),-(t.z-m.z))+.3;
    const s2={k:'trk',t0:now,x:m.x,z:m.z,uid:a.id,tid:t.id,mid:m.id,yaw,dir:1,yo:0,po:0,dk:1,ck:1e15,lx:m.x,lz:m.z,ly:.2,gone:0};
    DIR.shot=s2;DIR.hist.push('trk');if(DIR.hist.length>6)DIR.hist.shift();UI.follow=a.id;DIR.fol=a.id;
    const P=cineTrkPose(s2,now);DIR.cam={...P};CINE.trkP=P;break;}
  if(CINE.seenM.size>400)CINE.seenM=new Set([...CINE.seenM].slice(-100));}
function cineTrkPose(sh,now){const m=G.missiles&&G.missiles.find(o=>o.id===sh.mid);
  if(m){sh.lx=m.x;sh.lz=m.z;sh.ly=(typeof v3TY==='function'?v3TY(m.x,m.z):0)+.06+(m.h||0)*FLOOR_H;}
  else if(!sh.gone){sh.gone=now;sh.t0=Math.min(sh.t0,now-DIR_SHOT.trk.max+1800);}   // 맞은 뒤 1.8초 보고 다음 샷
  const P={x:sh.lx,z:sh.lz,ly:sh.ly,yaw:sh.yaw,pitch:m?.18:.3,d:m?1.7:3.2};CINE.trkP=P;return P;}

/* ---------- 관전 매 프레임 ---------- */
(function(){const _sc=specCam;specCam=function(now){const r=_sc.apply(this,arguments);
  try{cineReset();if(dirOn()&&!G.paused&&!G.over){cineReact(now);if(now-CINE.chk>450){CINE.chk=now;cineIncoming(now);}cineTrkWatch(now);}
    else if(!dirOn())cineFovBack();}catch(e){}
  return r;};})();

/* ---------- A8: 렌즈 먼지·섬광 번짐 ---------- */
function cineLens(x,z,big){if(typeof document==='undefined'||cineLite()||typeof V3==='undefined'||!V3.cam||!V3.on)return;const now=cineNow();if(now-CINE.fxT<700)return;
  const s=V3.cs;const dd=Math.hypot(s.x-x,s.z-z);if(dd>Math.max(6,s.d*.6))return;if(!cineOnScreen(x,.3,z))return;
  CINE.fxT=now;const el=cineEl('cine-lens');const k=Math.max(.25,Math.min(1,(big?1.2:.7)*(1-dd/Math.max(8,s.d))));el.style.setProperty('--k',k.toFixed(2));
  el.classList.remove('on');void el.offsetWidth;el.classList.add('on');}
function cineOnScreen(x,y,z){const v=V3.tmpC||(V3.tmpC=new V3.T.Vector3());v.set(x,y,z).project(V3.cam);return v.z<1&&Math.abs(v.x)<.95&&Math.abs(v.y)<.95;}
function cineEl(id){let el=document.getElementById(id);if(!el){el=document.createElement('div');el.id=id;el.setAttribute('aria-hidden','true');(document.getElementById('app')||document.body).appendChild(el);}return el;}

/* ---------- B3: 폭발 쪽에서 밀리는 흔들림 ---------- */
function cinePush(x,z,m){if(typeof V3==='undefined'||!V3.cs||!V3.on)return;const s=V3.cs;const dx=s.x-x,dz=s.z-z,dd=Math.hypot(dx,dz)||1;
  const R=Math.max(8,s.d*.9);if(dd>R)return;const f=m*(1-dd/R)*(14/Math.max(6,s.d))**.5;const K=CINE.kick;
  K.vx+=dx/dd*f*2.2;K.vz+=dz/dd*f*2.2;K.vy+=f*1.4;}
/* 07-view3d v3Frame가 매 화면 부른다: 스프링으로 밀렸다 돌아오는 카메라 변위 */
function v3Kick(dt){const K=CINE.kick;if(!K.vx&&!K.vy&&!K.vz&&!K.x&&!K.y&&!K.z)return null;const w=22,dmp=.62;
  for(const a of ['x','y','z']){const v='v'+a;K[v]+=(-w*w*K[a]-2*dmp*w*K[v])*dt;K[a]+=K[v]*dt;if(Math.abs(K[a])<1e-4&&Math.abs(K[v])<1e-3){K[a]=0;K[v]=0;}}
  return K;}
/* B4: 가까이 확대할수록 낮게(관전 감독·기자·낮은 시점이 카메라를 잡고 있을 땐 그대로) */
function v3TiltOff(s){if(typeof V3==='undefined'||V3.cine||V3.press||DIR.on||CINE.intro||CINE.outro)return 0;return .32*Math.max(0,Math.min(1,(11-s.d)/7));}
(function(){const W=(name,f)=>{const g=globalThis[name];if(typeof g!=='function')return;globalThis[name]=function(){try{f.apply(null,arguments);}catch(e){}return g.apply(this,arguments);};};
  W('v3FxBoom',(x,z,h,onB,s)=>{const big=(s&&s.pw||1)>1.2;cinePush(x,z,big?.05:.025);cineLens(x,z,big);});
  W('v3MsBoom',(x,z,R)=>{cinePush(x,z,R>2?.12:.08);cineLens(x,z,true);});
  W('v3FxKill',u=>{if(!u||!UT[u.type]||UT[u.type].cls==='inf')return;cinePush(u.x,u.z,.05);setTimeout(()=>cineLens(u.x,u.z,true),400);cinePipEv(u);});
  W('v3StrikeBomb',(r,c,b)=>{if(r==null||c==null)return;const main=!b||b.main!==false;cinePush(c+.5,r+.5,main?.14:.07);cineLens(c+.5,r+.5,true);});})();

/* ---------- B1: 낮은 시점이 고른 부대 어깨 너머에 붙는다 ---------- */
if(typeof v3Cine==='function'){const _c=v3Cine;v3Cine=function(){const r=_c.apply(this,arguments);CINE.peek=V3.cine&&UI.sel&&G.units.includes(UI.sel)?UI.sel.id:null;CINE.peekYaw=null;return r;};}
if(typeof v3Pan==='function'){const _p=v3Pan;v3Pan=function(){CINE.peek=null;CINE.intro=null;CINE.outro=null;return _p.apply(this,arguments);};}
function cinePeek(dt){if(!V3.cine||CINE.peek==null||V3.press)return;const u=G.units.find(o=>o.id===CINE.peek);if(!u){CINE.peek=null;return;}
  const s=V3.cs;const t=u.tgt!=null&&G.units.find(o=>o.id===u.tgt);let a;
  if(t&&Math.hypot(t.x-u.x,t.z-u.z)<14)a=Math.atan2(-(t.x-u.x),-(t.z-u.z));else{const f=(u.face||0)*Math.PI/180;a=Math.atan2(-Math.cos(f),-Math.sin(f));}
  if(CINE.peekYaw==null)CINE.peekYaw=a;let d=a-CINE.peekYaw;d=Math.atan2(Math.sin(d),Math.cos(d));CINE.peekYaw+=Math.max(-.6*dt,Math.min(.6*dt,d));   // 천천히 돌아선다
  const y=CINE.peekYaw;const fx=-Math.sin(y),fz=-Math.cos(y);   // 바라보는 쪽
  s.gx=u.x+fx*1.3+Math.cos(y)*.25;s.gz=u.z+fz*1.3-Math.sin(y)*.25;s.gyaw=y;s.gd=2.6;s.pitch=.2;}

/* ---------- B2: 화면 밖 격파를 작은 창으로 ---------- */
function cinePipEv(u){if(typeof specOn==='function'&&specOn()||!G||G.over||G.boot||cineLite()||typeof V3==='undefined'||!V3.on||V3.press)return;
  const now=cineNow();if(now-CINE.pipT<6000)return;const own=u.nat===G.viewer;
  if(!own&&!(typeof seenPt==='function'&&seenPt(G.viewer,u.x,u.z)))return;
  const y=(typeof v3TY==='function'?v3TY(u.x,u.z):0)+.2;const cp=V3.cam.position;if(cineOnScreen(u.x,y,u.z)&&Math.hypot(cp.x-u.x,cp.y-y,cp.z-u.z)<V3.cs.d*1.6+6)return;   // 이미 잘 보이는 곳이면 필요 없다(지평선 끝 작은 점은 안 보이는 셈)
  const T=UT[u.type];const nm=T&&T.n||'차량';CINE.pipT=now;
  let Q={x:u.x,z:u.z,ly:y,yaw:V3.cs.yaw+.35,pitch:.62,d:6};try{if(typeof dirClear==='function')Q=dirClear(Q,.6);}catch(e){}   // 나무·건물이 가리지 않는 방향
  CINE.pip={x:u.x,z:u.z,y,t0:now,until:now+3200,yaw:Q.yaw,p:Q.pitch,d:Q.d,tx:own?`아군 ${nm} 피격`:`적 ${nm} 격파`,own};
  const el=cineEl('cine-pip');el.innerHTML=`<b>${CINE.pip.tx}</b><small>눌러서 보기</small>`;el.classList.toggle('own',own);el.hidden=false;el.setAttribute('aria-hidden','false');el.setAttribute('role','button');el.setAttribute('aria-label',CINE.pip.tx+' — 그곳으로 카메라 이동');}
function cinePipRect(){const ren=V3.ren;const v=V3.tmpS||(V3.tmpS=new V3.T.Vector2());ren.getSize(v);const W=v.x,H=v.y;const pw=Math.round(Math.min(280,Math.max(150,W*.3))),ph=Math.round(pw*.6);
  const top=Math.min(H*.16,78),rt=W<520?12:64;return {W,H,pw,ph,x:W-pw-rt,top,rt,y:H-top-ph};}   // 오른쪽 도구 막대를 피한다
function cinePipDraw(now){const P=CINE.pip;const el=typeof document!=='undefined'&&document.getElementById('cine-pip');
  if(!P||now>P.until||V3.press||cineLite()){if(P)CINE.pip=null;if(el&&!el.hidden){el.hidden=true;el.setAttribute('aria-hidden','true');}return;}
  const T=V3.T,ren=V3.ren;if(!CINE.pipCam)CINE.pipCam=new T.PerspectiveCamera(42,1.6,.05,200);const cam=CINE.pipCam;const R=cinePipRect();
  const age=(now-P.t0)/1000;const d=P.d*(1-Math.min(.25,age*.08)),p=P.p,cp=Math.cos(p);   // 천천히 다가간다
  cam.aspect=R.pw/R.ph;cam.updateProjectionMatrix();cam.position.set(P.x+Math.sin(P.yaw)*cp*d,P.y+Math.sin(p)*d,P.z+Math.cos(P.yaw)*cp*d);cam.lookAt(P.x,P.y,P.z);
  const sa=ren.shadowMap.autoUpdate;ren.shadowMap.autoUpdate=false;const gs=typeof GRADE!=='undefined'?GRADE.skip:null;if(gs!=null)GRADE.skip=true;
  const ac=ren.autoClear;ren.autoClear=true;
  try{ren.setScissorTest(true);ren.setScissor(R.x,R.y,R.pw,R.ph);ren.setViewport(R.x,R.y,R.pw,R.ph);ren.render(V3.scene,cam);}
  finally{ren.setScissorTest(false);ren.setViewport(0,0,R.W,R.H);ren.shadowMap.autoUpdate=sa;if(gs!=null)GRADE.skip=gs;ren.autoClear=ac;}
  if(el){el.style.width=R.pw+'px';el.style.height=R.ph+'px';el.style.top=R.top+'px';el.style.right=R.rt+'px';el.style.opacity=String(Math.min(1,(P.until-now)/400,age*4));}}

/* ---------- B5: 시작 때 내려오는 샷, 끝나면 뒤로 빠지는 샷 ---------- */
const cineEase=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
function cinePlayer(){return !!G&&!G.boot&&!(typeof specOn==='function'&&specOn())&&!(typeof V3!=='undefined'&&V3.press);}
function cineIntro(now){const s=V3.cs;
  if(CINE.introG!==G&&cinePlayer()&&(G.time||0)>0&&(G.time||0)<3&&!G.over){CINE.introG=G;
    const m=N/2,yaw=s.gyaw;CINE.intro={t0:now,dur:4200,from:{x:m*.6+s.gx*.4,z:m*.6+s.gz*.4,d:Math.max(s.gd*2.4,N*.9),pitch:1.32,yaw:yaw+.5},to:{x:s.gx,z:s.gz,d:s.gd,pitch:s.pitch,yaw},set:null};}
  const I=CINE.intro;if(!I)return;
  if(I.set&&(Math.abs(s.gx-I.set.x)>1e-6||Math.abs(s.gz-I.set.z)>1e-6||Math.abs(s.gd-I.set.d)>1e-6)){CINE.intro=null;return;}   // 손으로 움직였다(또는 다른 기능이 카메라를 옮겼다)
  const k=Math.min(1,(now-I.t0)/I.dur),e=cineEase(k),F=I.from,T=I.to,L=(a,b)=>a+(b-a)*e;
  s.x=s.gx=L(F.x,T.x);s.z=s.gz=L(F.z,T.z);s.d=s.gd=L(F.d,T.d);s.pitch=L(F.pitch,T.pitch);s.yaw=s.gyaw=L(F.yaw,T.yaw);I.set={x:s.gx,z:s.gz,d:s.gd};
  if(k>=1)CINE.intro=null;}
function cineOutro(now,dt){const s=V3.cs;
  if(!CINE.outro&&G&&G.over&&cinePlayer()&&CINE.outroG!==G){CINE.outroG=G;CINE.outro={t0:now,d0:s.gd,p0:s.pitch,set:null};}
  const O=CINE.outro;if(!O)return;if(!G||!G.over){CINE.outro=null;return;}
  if(O.set&&Math.abs(s.gd-O.set)>1e-6){CINE.outro=null;return;}
  const k=Math.min(1,(now-O.t0)/7000),e=1-Math.pow(1-k,2);s.gd=O.d0+(Math.max(O.d0*1.8,22)-O.d0)*e;s.pitch=O.p0+(Math.max(O.p0,1.05)-O.p0)*e;s.gyaw+=.035*dt;s.yaw=s.gyaw;O.set=s.gd;
  if(k>=1)CINE.outro=null;}

/* ---------- 직접 플레이 매 화면 ---------- */
if(typeof v3Frame==='function'){const _f=v3Frame;v3Frame=function(now){
  let ok=false;try{if(V3.on&&G){const dt=Math.min(.05,Math.max(0,(now-(CINE.lf||now))/1000));CINE.lf=now;cineReset();if(!DIR.on){cineIntro(now);cineOutro(now,dt);}cinePeek(dt);}ok=true;}catch(e){}
  const r=_f.apply(this,arguments);
  if(ok)try{if(V3.on&&CINE.pip)cinePipDraw(cineNow());}catch(e){}
  return r;};}

/* ---------- 화면 요소 ---------- */
if(typeof document!=='undefined'){
  const st=document.createElement('style');st.textContent=`#cine-lens{position:absolute;inset:0;pointer-events:none;z-index:4;opacity:0;--k:1;
 background:radial-gradient(circle at 22% 30%,rgba(255,226,180,.35) 0 3%,transparent 7%),radial-gradient(circle at 68% 22%,rgba(255,236,200,.22) 0 2%,transparent 5%),
 radial-gradient(circle at 78% 70%,rgba(255,210,160,.28) 0 4%,transparent 9%),radial-gradient(circle at 35% 76%,rgba(255,240,210,.18) 0 2.5%,transparent 6%),
 radial-gradient(ellipse at 50% 50%,rgba(255,170,90,.32),transparent 62%);mix-blend-mode:screen}
#cine-lens.on{animation:cinelens 1.4s ease-out}
@keyframes cinelens{0%{opacity:0;filter:blur(0)}8%{opacity:var(--k);filter:blur(1px)}100%{opacity:0;filter:blur(3px)}}
#cine-pip{position:absolute;z-index:6;border:1.5px solid rgba(255,255,255,.75);border-radius:4px;box-shadow:0 2px 10px rgba(0,0,0,.45);cursor:pointer;
 display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-start;padding:6px 8px;box-sizing:border-box;color:#fff;font-size:12px;text-shadow:0 1px 2px #000;
 background:linear-gradient(transparent 60%,rgba(0,0,0,.55))}
#cine-pip[hidden]{display:none}#cine-pip b{font-weight:600}#cine-pip small{font-size:10.5px;opacity:.8}#cine-pip.own{border-color:#ff8a7a}
@media (prefers-reduced-motion:reduce){#cine-lens.on{animation:none}}`;document.head.appendChild(st);
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#cine-pip');if(!b||!CINE.pip)return;e.stopPropagation();e.preventDefault();
    const P=CINE.pip,s=V3.cs;s.gx=P.x;s.gz=P.z;if(s.gd>16)s.gd=14;CINE.pip=null;b.hidden=true;},true);
  // 손으로 카메라를 만지면 시작·끝 샷을 바로 넘겨준다
  const stop=()=>{CINE.intro=null;CINE.outro=null;};
  document.addEventListener('wheel',stop,{passive:true,capture:true});
  document.addEventListener('keydown',e=>{if(CINE.intro&&!(e.target.closest&&e.target.closest('input,select,textarea')))stop();},true);
  document.addEventListener('pointerdown',e=>{if(e.target&&e.target.id==='v3d')stop();},true);}
