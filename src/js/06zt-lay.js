/* ===================== LAY: 포·총을 표적 쪽으로 돌리고 올린 뒤에만 쏜다 (2026-12-19) =====================
   한서 "자주포나 포가 안 돌리고 그냥 펑펑 싸대는 거" + "총도 똑같음".
   전에는
     - 대포병 사격(06z6)·표적 사격(06zf)이 곡사 화기의 shellShoot를 바로 불러, 포탑이 어느 쪽을 보든 그 자리에서 두 발이 한꺼번에 나갔다.
     - 자주포·박격포 차량·다연장은 포탑 방위만 맞추면 쐈다. 포신 고각은 없었다(포신이 늘 수평).
     - 박격포반(사람)은 방향 맞추기 없이 쐈다.
     - 포병 화력진지 견인포는 쏘는 순간 표적 쪽으로 '휙' 돌았다.
     - 보병은 쏜 다음에 몸을 돌렸다(쏘는 순간 표적이 등 뒤여도 맞았다).
   실제
     - 포는 사격 제원(방위각·사각)을 받으면 포탑을 돌리고(K9 전동 포탑, 견인포는 손잡이 핸들) 포신을 올리고, 조준을 마친 뒤 쏜다.
       포를 크게 돌리면 그만큼 시간이 걸리고, 표적이 바뀌면 다시 돌린다. 연속 사격도 장전 간격이 있다(K9 급속 15초 3발).
     - 견인포(M777·KH179)는 포가를 벌린 채로는 좌우 ±23° 남짓만 돌고, 그보다 크게 틀면 다리(포가)를 들어 옮겨야 한다.
     - 박격포는 포다리 선회 나사로 몇 도만 돌고, 크게 틀면 포다리를 옮겨 다시 방렬한다.
     - 병사는 몸과 총을 표적 쪽으로 돌려 조준한 뒤에 쏜다. 기관총은 양각대째 들어 돌려야 하고, 저격수·대전차 사수는 조준이 더 오래 걸린다.
   여기서 바꾸는 것
     1) 곡사 화기(자주포·박격포 차량·다연장·박격포반): 쏘라는 요청(rtShoot·shellShoot)을 바로 쏘지 않고 '사격 대기'로 받는다.
        포탑(차량은 05b2 u.tf, 박격포반은 u._ly.az)을 표적 방위로 돌리고, 포신을 사각(06zr maskAng 탄도 각, 차폐면 고각)까지 올린 뒤
        움직임이 멈추고 조준 마무리 시간이 지나야 쏜다. 같은 자리 여러 발은 장전 간격으로. 표적이 바뀌면 다시 돈다.
        움직이면(진지 이동·쏘고 옮기기) 포신을 내리고(주행 고정) 서면 다시 겨눠 쏜다. 60초 넘게 못 쏜 대기는 버린다.
        AI가 사격 대기 중인 포를 전진시키려 하면 25초까지는 먼저 쏘고 옮긴다(맞고 있거나 차폐로 옮기는 중이면 그대로 옮긴다).
     2) 화력진지 견인포: 포격 요청마다 방위·사각까지 돌리는 시간을 재서 그만큼 포탄을 늦게 쏜다. ±23° 넘게 틀면 포가 옮기기 20초.
        화면(07zze)은 그동안 포가 천천히 돌고 포신이 올라가는 모습.
     3) 보병(소총·기관총·저격·대전차·대공 등): 지금 보는 쪽(최근 조준 방향, 아니면 몸 방향)과 표적 방향이 허용 오차보다 벌어져 있으면
        돌아서는 시간(각도÷몸 돌리기 속도) + 조준 시간이 지난 뒤에 쏜다. 그동안 병사들이 표적 쪽으로 몸을 돌린다(m.f).
   끄기: LAY.off=1 (측정용) */
const LAY={off:0,pass:0,
  // 곡사 화기: az 방위 선회(도/초, 차량은 05b2 VEH.trav), el 고각(도/초), set 조준 마무리(초), gap 같은 표적 다음 발 간격(초)
  gun:{spg:{el:8,set:1.5,gap:5},mortv:{el:10,set:1.5,gap:4},mlrs:{el:6,set:2,gap:6},
       mortar:{az:20,el:8,set:2,gap:2.5,shift:10,shiftT:4},
       def:{az:20,el:8,set:1.5,gap:4},
       fbat:{az:5,el:4,set:3,carr:23,shiftT:20,azShift:15}},
  azTol:{mortar:3,def:6},elTol:1.5,
  // 보병: r 몸 돌리기(도/초), s 조준 마무리(초), tol 그대로 쏘는 허용 오차(도), big 이보다 크게 틀면 bigT 초 더(기관총 양각대째 옮기기)
  man:{def:{r:200,s:.3,tol:20},mg:{r:120,s:.6,tol:12,big:60,bigT:1.2},sniper:{r:90,s:1,tol:6},at:{r:150,s:.9,tol:10},tb:{r:150,s:.9,tol:10},
       atgm:{r:60,s:1.2,tol:6},aa:{r:150,s:.6,tol:25}},
  hold:3,qMax:60,qHold:25};   // qMax: 사격 대기를 이만큼(초) 넘게 못 쏘면 버린다. 움직이는 동안은 대기만 하고(포신 내림) 서면 다시 겨눈다   // 쏜 뒤 이만큼(초)은 그 방향을 겨눈 채로 본다
const layNow=()=>(G&&G.time)||0;
function layGun(u){const t=u&&UT[u.type];if(LAY.off||!t||!t.ind||t.fly)return null;return LAY.gun[u.type]||LAY.gun.def;}
function layMan(u){const t=u&&UT[u.type];if(LAY.off||!t||t.cls!=='inf'||t.ind||t.fly)return null;return LAY.man[u.type]||LAY.man.def;}
function laySt(u){if(!u._ly)u._ly={el:0,az:u.face||0,setT:-99,last:-99,paz:null};return u._ly;}
function layAz(u){if(isGV(u)){vInit(u);return u.tf;}return laySt(u).az;}
/* 그 자리를 쏘는 사각(도): 06zr 탄도 각. 박격포류는 고각, 차폐돼 있으면 자주포도 고각 */
function layWantEl(u,x,z){const d=Math.hypot(x-u.x,z-u.z);const ty=typeof MASK==='object'&&MASK.ang[u.type]?u.type:(UT[u.type].cls==='inf'||u.type==='mortv')?'mortar':'spg';
  let e=typeof maskAng==='function'?maskAng(ty,d):45;
  if(ty==='spg'&&typeof maskHitC==='function'&&typeof MASK==='object'&&!MASK.off&&maskHitC(ty,u.x,u.z,null,x,z))e=Math.min(72,90-e+15);
  return Math.max(3,Math.min(85,e));}
function layAim(u,x,z){return {az:vDeg(x-u.x,z-u.z),el:layWantEl(u,x,z)};}
function layTol(u){return u.type==='mortar'?LAY.azTol.mortar:isGV(u)?vSpec(u).tol:LAY.azTol.def;}
function layReady(u,A){const S=laySt(u),g=layGun(u),t=layNow();
  return Math.abs(vDiff(A.az,layAz(u)))<=layTol(u)&&Math.abs(A.el-S.el)<=LAY.elTol&&t>=S.setT&&t>=S.last+g.gap-1e-6;}
function layN(k){if(typeof tacN==='function')tacN(k);}
/* 쏘라는 요청: 이미 겨눠 있으면 바로, 아니면 사격 대기 */
function layReq(a,d,via,fire){const A=layAim(a,d.x,d.z);const Q=a._lyQ;
  if(!Q&&layReady(a,A)){LAY.pass++;let r;try{r=fire();}finally{LAY.pass--;}laySt(a).last=layNow();return r;}
  if(Q&&Math.hypot(Q.d.x-d.x,Q.d.z-d.z)<.6){if(via==='sh'&&Q.via==='sh')Q.n++;else{Q.d=d;Q.via=via;}return 0;}
  const S=laySt(a),g=layGun(a);
  // 박격포반: 포다리 선회 범위를 넘게 틀면 포다리를 옮겨 다시 방렬
  if(g.shift&&!isGV(a)&&Math.abs(vDiff(A.az,S.az))>g.shift)S.setT=Math.max(S.setT,layNow()+g.shiftT);
  a._lyQ={d,via,n:1,next:0,t0:layNow()};layN(Q?'lay_retarget':'lay_wait');return 0;}
function layFire(u,Q){LAY.pass++;try{if(Q.via==='rt')rtShoot(u,Q.d);else shellShoot(u,Q.d);}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}finally{LAY.pass--;}
  const g=layGun(u),t=layNow();laySt(u).last=t;layN('lay_fire');Q.n--;if(Q.n>0)Q.next=t+g.gap;else u._lyQ=null;}
/* 표적 사격·대포병 사격이 부르는 곡사 한 발 */
{const _ss=shellShoot;shellShoot=function(a,d){if(LAY.pass||!layGun(a)||!d)return _ss(a,d);return layReq(a,d,'sh',()=>_ss(a,d));};}
/* 보병: 지금 겨누는 방향 */
function layManFace(a,t){const T=a._mt;if(T){if(t>T.ready+LAY.hold){a._mz={a:T.w,t:T.ready};a._mt=null;}else{const k=Math.min(1,(t-T.t0)/Math.max(.01,T.tt));return T.from+vDiff(T.w,T.from)*k;}}
  if(a._mz&&t-a._mz.t<LAY.hold)return a._mz.a;return a.face||0;}
function layManGate(a,d,M,next){const t=layNow();const w=vDeg(d.x-a.x,d.z-a.z);const tol=M.tol*(UT[d.type]&&UT[d.type].fly?1.5:1);const T=a._mt;
  if(T&&t<=T.ready+LAY.hold&&Math.abs(vDiff(w,T.w))<=tol){if(t<T.ready){a._mBlk=T.ready-t;return 0;}}
  else{const cur=layManFace(a,t),df=Math.abs(vDiff(w,cur));
    if(df>tol){const tt=df/M.r;const ready=t+tt+M.s+(M.big&&df>M.big?M.bigT:0);a._mt={from:cur,w,t0:t,tt,ready,x:d.x,z:d.z,r:M.r};a._mBlk=ready-t;layN('lay_turn');return 0;}}
  a._mt=null;const r=next(a,d);a._mz={a:w,t};return r;}
regWrap('rtShoot',9950,'lay',function(next,a,d){if(LAY.off||LAY.pass||!a||!d)return next(a,d);
  if(layGun(a))return layReq(a,d,'rt',()=>next(a,d));
  const M=layMan(a);if(M)return layManGate(a,d,M,next);
  return next(a,d);});
// 돌아서는 중이면 다음 사격 시도는 다 돌아선 뒤로(엔진 쿨다운 대신)
regHook('rtFight',9950,'lay',function(u){if(u&&u._mBlk!=null){nfSet(u,'aim');u.cd=Math.min(u.cd,u._mBlk+.05);u._mBlk=null;}});
/* 병사들이 (x,z) 쪽으로 몸을 돌린다(화면 m.f). 05f-men이 매 틱 m.f를 다시 정하므로 그 뒤에 덮어쓴다 */
function layMenTurn(u,x,z,rate,dt){if(!u._men)return;const st=rate*Math.PI/180*dt;
  for(const m of u._men){if(!m||m.down||m.spd>.02)continue;const w=Math.atan2(z-m.z,x-m.x);let c=m._lf??m.f;let dd=w-c;while(dd>Math.PI)dd-=2*Math.PI;while(dd<-Math.PI)dd+=2*Math.PI;
    c+=Math.abs(dd)<=st?dd:Math.sign(dd)*st;m._lf=c;m.f=c;}}
function layMenFollow(u){if(!u._men)return;for(const m of u._men)if(m)m._lf=m.f;}
/* 매 틱: 사격 대기 중인 포를 돌리고 올리고, 다 되면 쏜다 */
function layTick(dt){const t=layNow();
  for(const u of G.units.slice()){if(!G.units.includes(u))continue;const M=layMan(u);
    if(M){const T=u._mt;if(T&&t<T.ready)layMenTurn(u,T.x,T.z,T.r,dt);else layMenFollow(u);continue;}
    const g=layGun(u);if(!g)continue;const S=laySt(u);const az0=layAz(u),el0=S.el;
    if(u._lyQ&&t-u._lyQ.t0>LAY.qMax)u._lyQ=null;   // 너무 오래 못 쏜 사격 대기는 버린다
    // AI·자동 임무가 사격 대기 중인 포를 옮기려 하면(전진 배치, 사람이 직접 지휘하는 부대 u.man은 빼고) 이번 임무를 먼저 쏜다. 맞고 있거나 오래된 대기면 그대로 옮긴다
    if(u._lyQ&&u.path&&u.path.length&&t-u._lyQ.t0<LAY.qHold&&!((u.supp||0)>.5)&&!u._mskTo&&(u.man==null||typeof aiRun==='function'&&aiRun(u.nat))&&u.towBy==null&&!u.inV){u.path=[];u.dest=null;layN('lay_stay');}
    if((u.path&&u.path.length)||u.towBy!=null||u.inV||u.pax){S.el=Math.max(0,S.el-g.el*dt);S.setT=t+g.set;S.paz=az0;if(!isGV(u))S.az=u.face||S.az;continue;}
    let Q=u._lyQ;if(Q&&Q.via==='rt'&&Q.d.id!=null&&Q.d.hp!=null&&!G.units.includes(Q.d)){u._lyQ=Q=null;}
    let A=null;
    if(Q){A=layAim(u,Q.d.x,Q.d.z);
      if(isGV(u)){u._aim=A.az;u._aimT=t;}
      else{S.az=vTurn(S.az,A.az,g.az*dt);if(u.type==='mortar')layMenTurn(u,Q.d.x,Q.d.z,g.az*3,dt);}
      S.el=S.el+Math.max(-g.el*dt,Math.min(g.el*dt,A.el-S.el));}
    const az1=layAz(u);if(Math.abs(S.el-el0)>1e-3||(S.paz!=null&&Math.abs(vDiff(az1,S.paz))>.05))S.setT=Math.max(S.setT,t+g.set);S.paz=az1;
    if(Q&&t>=Q.next&&layReady(u,A))layFire(u,Q);}}
regHook('rtTick',16,'tick:06zt-lay',function(dt){if(LAY.off||!G||!G.units||G.over)return;try{layTick(dt);}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}});

/* ---------- 화력진지 견인포 ---------- */
function layFbStart(f){return vDeg(N/2-f.x,N/2-f.z);}
// 지금 포가 보는 방위·사각
function layFbCur(f){const t=layNow();const L=f._ly;if(!L)return {a:layFbStart(f),e:10};
  const k=L.t1>L.t0?Math.max(0,Math.min(1,(t-L.t0)/(L.t1-L.t0))):1;return {a:L.a0+vDiff(L.a1,L.a0)*k,e:L.e0+(L.e1-L.e0)*k};}
// (tx,tz)로 돌리고 올리는 데 걸리는 시간(초). 다 겨눠 있으면 0
function layFbLay(f,tx,tz,hi){const g=LAY.gun.fbat,t=layNow();const cur=layFbCur(f);const d=Math.hypot(tx-f.x,tz-f.z);
  const lo=typeof maskAng==='function'?maskAng('fbat',d):30;const el=hi?Math.min(72,90-lo+15):lo;const az=vDeg(tx-f.x,tz-f.z);
  const da=Math.abs(vDiff(az,cur.a)),de=Math.abs(el-cur.e);if(da<1&&de<1&&f._ly&&t>=f._ly.t1)return 0;
  const c=f._ly&&f._ly.c!=null?f._ly.c:cur.a;let ta,nc=c;
  if(Math.abs(vDiff(az,c))>g.carr){ta=g.shiftT+da/g.azShift;nc=az;layN('lay_trail');}   // 포가 옮기기
  else ta=da/g.az;
  const T=Math.max(ta,de/g.el);f._ly={a0:cur.a,e0:cur.e,a1:az,e1:el,t0:t,t1:t+T,c:nc};return T+g.set;}
regWrap('shellBarrage',7000,'lay-fbat',(next,n,r,c,cnt,spread)=>{const L0=(G.shells||[]).length;const out=next(n,r,c,cnt,spread);if(LAY.off)return out;
  try{const S=(G.shells||[]).slice(L0).filter(s=>s.fb!=null);if(!S.length)return out;const f=(G.forts||[]).find(q=>q.id===S[0].fb);if(!f)return out;
    const T=layFbLay(f,c+.5,r+.5,S.some(s=>s.hiA));if(T>0){for(const s of S)s.t0+=T;layN('lay_fbat');}}
  catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}return out;});
