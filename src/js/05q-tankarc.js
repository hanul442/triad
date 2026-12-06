/* ===================== 묶음 J-1: 전차 사각 — 주포가 못 내려다보고 못 올려다보는 자리 =====================
   전차 주포는 포이(트러니언)를 축으로 위아래로만 움직이고, 포가 내려가면 포미가 포탑 천장 쪽으로 올라간다.
   그래서 내릴 수 있는 각(부각)이 작고, 차체 바로 곁 낮은 자리와 가까운 높은 층은 맞히지 못한다.
   - 모델마다 실제 공개 제원(앙각/부각):
       M1A2(서방) +20° / −10°  (위키백과 M1 Abrams 제원표; 러시아 언론 비교 기사도 −9~−10°)
       T-72·T-90(동구권) +14° / −6°  (FAS T-72 제원표 −6~+14°; T-90 비교 기사 앞 −5°/+15°, 포탑을 뒤로 돌리면 −3°)
       K2(국군) +20° / −10°  (서방식 120mm 55구경장. 유기압 자세 제어로 차체를 기울여 더 숙일 수 있으나 공개 수치가 없어 넣지 않음)
     포탑을 뒤(차체 정면 기준 145° 넘게)로 돌리면 엔진 갑판이 있어 덜 숙인다: 동구권 공개치 −3°, 서방은 공개 수치가 없어 같은 −3°(추정).
   - 포 높이(지면에서 포 축까지): 차고 M1 2.44 m·K2 2.47 m·T-72 2.19 m에서 어림한 1.95 m·1.95 m·1.65 m (추정).
     그래서 사각 거리는 계산으로 나온다: (포 높이 − 표적 높이) ÷ tan(부각).
     예: M1 앞쪽, 쪼그린 보병(0.9 m) 약 6 m·엎드린 보병(0.3 m) 약 9 m / T-72 앞쪽 약 7 m·13 m / 뒤쪽은 20~30 m.
     (구판 교범의 '차체 주위 10.7 m'는 이 계산의 한 예일 뿐이라 쓰지 않는다)
   - 동축 기관총은 주포와 같은 포방패에 달려 같은 사각을 가진다.
     차장 원격 기관총(CROWS 계열 −20°~+60°)은 포탑 지붕(약 2.7 m)에 있어 훨씬 가까이·높이 쏜다. 장전수 거치 기관총도 같게 본다.
   - 위층: 앙각을 넘는 가파른 위(가까운 고층의 위층)는 못 쏜다. 동구권 전차는 +14°라 더 일찍 막힌다.
   전차가 알아서 하는 일(사람 명령 없이):
     ① 적 보병이 사각에 붙으면(주포·동축 모두 못 쏘면) 정면을 적에게 둔 채 뒤로 빠져 거리를 벌린다.
     ② 노리는 위층 적이 앙각 밖이면, 그 층이 앙각 안에 들어올 만큼 물러난다(그로즈니·팔루자 교훈: 전차는 붙지 말고 떨어져 쏜다).
     ③ 뒤쪽 적을 엔진 갑판 때문에 못 쏘면, 멈춰 있을 때 차체를 그쪽으로 돌린다. */
const TKA={
  m:{west:{n:'M1A2',h:1.95,up:20,dn:10,rdn:3},rok:{n:'K2',h:1.95,up:20,dn:10,rdn:3},east:{n:'T-90·T-72',h:1.65,up:14,dn:6,rdn:3}},
  rws:{h:2.7,up:60,dn:20},   // 차장 원격 기관총(포탑 지붕)
  rear:145,                  // 차체 정면 기준 이 각도 넘게 뒤 = 엔진 갑판 위
  near:1.7,                  // 이 거리(칸) 안의 보병만 '사각에 붙었다'로 본다
  back:1.4,                  // 사각에서 빠질 때 물러나는 거리(칸)
  stand:4,                   // 위층 적: 이 거리 안에서만 물러나 앙각을 맞춘다
  pivot:30,
  off:0,                     // 1이면 끔(예전 +20°만, 측정용 J_OFF=tk)                  // 제자리 차체 선회(도/초): M1·T-72 모두 제자리 선회 약 10초에 한 바퀴 남짓
};
function tkModel(u){return isRok(u.nat)?TKA.m.rok:natEast(u.nat)?TKA.m.east:TKA.m.west;}
/* 표적 겨냥점 높이(m, 지면 높이 포함): 보병은 자세·층, 차량은 차체 가운데 */
function tkTgtH(d){const t=UT[d.type];const [x,z]=posOf(d);const g=(typeof gndAt==='function'?gndAt(x,z):0)*3;
  if(t.fly)return g+27;if(t.cls!=='inf')return g+1.2;
  if(d.bsm)return g-1.2;                                        // 지하실 창
  const X=cell(d.r,d.c);if(X.t==='bldg')return g+eye(d)*3-.6;   // 층(눈높이 f+.5층 → 층 바닥 +0.9 m 근처)
  const M=typeof menOf==='function'?menOf(d):null;const lay=M&&M.length&&M.filter(m=>!m.dead&&!m.gone&&(m.lay||m.pr>0)).length*2>M.filter(m=>!m.dead&&!m.gone).length;
  return g+(lay?.3:.9);}
/* (ax,az)에 선 전차가 d를 볼 때 포의 상하각(도)과 차체 기준 방향 */
function tkAng(u,d,ax,az,h0){const [dx,dz]=posOf(d);const hz=Math.max(.04,Math.hypot(dx-ax,dz-az))*12;const g=(typeof gndAt==='function'?gndAt(ax,az):0)*3;
  const v=tkTgtH(d)-(g+h0);const el=Math.atan2(v,hz)*180/Math.PI;const brg=Math.atan2(dz-az,dx-ax)*180/Math.PI;const rel=Math.abs(hDeg(brg,u.hd??u.face??0));return {el,rel,hz,v};}
/* 주포(·동축)로 쏠 수 있나. why: 'up' 앙각 밖, 'dn' 부각 밖(앞), 'deck' 엔진 갑판 위 */
function tkGun(u,d,ax,az){const M=tkModel(u);const A=tkAng(u,d,ax,az,M.h);if(A.el>M.up)return {ok:false,why:'up',A,M};
  const dn=A.rel>=TKA.rear?M.rdn:M.dn;if(A.el<-dn)return {ok:false,why:A.rel>=TKA.rear?'deck':'dn',A,M};return {ok:true,A,M};}
function tkGunOK(u,d,ax,az){if(u.type!=='tank'||UT[d.type].fly)return true;if(TKA.off){const A=tkAng(u,d,ax,az,2.4);return A.el<=20;}return tkGun(u,d,ax,az).ok;}
/* 부무장: 동축은 주포와 같고, 차장·장전수 기관총은 포탑 지붕 높이에서 넓게 */
function secArcOK(u,s,e){if(TKA.off||u.type!=='tank'||UT[e.type].fly)return true;const [ax,az]=posOf(u);
  if(s.tur)return tkGunOK(u,e,ax,az);const A=tkAng(u,e,ax,az,TKA.rws.h);return A.el<=TKA.rws.up&&A.el>=-TKA.rws.dn;}
/* 쏠 수 있는 무기가 하나라도 있나 */
function tkAnyOK(u,e){if(tkGunOK(u,e,...posOf(u)))return true;const L=typeof secList==='function'?secList(u):null;if(!L)return false;const now=G.time||0;
  return L.some(s=>!s.tur&&!(s.open&&u.btn>now)&&secArcOK(u,s,e));}
/* 사각 반지름(칸): 방향 rel(차체 기준 도)에서 높이 hT(m)의 표적을 주포가 못 맞히는 거리. 화면 표시(07zz)도 쓴다 */
function tkDeadR(u,rel,hT){const M=tkModel(u);const dn=Math.abs(rel)>=TKA.rear?M.rdn:M.dn;const dh=M.h-(hT??.9);if(dh<=0)return 0;return dh/Math.tan(dn*Math.PI/180)/12;}
/* 아는 적만: 안개면 우리 세력이 본 적 */
const tkKnown=(u,e)=>!G.fog||seen(e,u.nat);
/* ---------- 전차가 알아서 하는 일 ---------- */
function tkBack(u,fx,fz,dist,why){const dx=u.x-fx,dz=u.z-fz,L0=Math.hypot(dx,dz)||1;const ux=dx/L0,uz=dz/L0;
  for(const k of [1,.75,.5]){const bx=u.x+ux*dist*k,bz=u.z+uz*dist*k;if(!inb(Math.floor(bz),Math.floor(bx)))continue;
    if(walkable(u,bx,bz)&&!wallCross(u,u.x,u.z,bx,bz)){u.path=[[bx,bz]];u.rev=(G.time||0)+4;u.revF=Math.atan2(-uz,-ux)*180/Math.PI;u._tkBk=G.time||0;
      if(typeof tacN==='function')tacN('tk_'+why);
      if((G.time||0)-(u._tkL||-99)>15){u._tkL=G.time||0;L(`${natName(u.nat)} ${UT[u.type].n} ${why==='dead'?'사각에 붙은 적 보병 — 뒤로 빠져 거리를 벌림':'위층 적이 포 앙각 밖 — 물러나서 쏨'}`);}
      return true;}}
  return false;}
function tkThink(u,dt){if(TKA.off||u.type!=='tank'||!G.units.includes(u)||u.towBy!=null)return;const V=u.vd;if(V&&V.mob)return;const now=G.time||0;
  let idle=!(u.path&&u.path.length);
  // 명령받은 표적이 사각·앙각 밖이면 엔진(rtFight)은 그 표적 쪽으로 다가가는 길을 낸다 → 오히려 더 붙는다. 그 길은 버리고 물러날 수 있게 한다
  if(!idle&&u.tgt!=null){const e=G.units.find(o=>o.id===u.tgt);if(e&&!UT[e.type].fly){const R=tkGun(u,e,...posOf(u));const d=Math.hypot(e.x-u.x,e.z-u.z);
    if(!R.ok&&(R.why==='up'?d<=TKA.stand:R.why==='dn'&&d<=TKA.near)){const p=u.path[u.path.length-1];if(p&&Math.hypot(p[0]-e.x,p[1]-e.z)<Math.hypot(u.x-e.x,u.z-e.z))idle=true;}}}
  // ① 사각에 붙은 보병
  let foe=null,fd=1e9;
  for(const e of G.units){if(!hostile(e.nat,u.nat)||UT[e.type].cls!=='inf'||e.bsm)continue;const d=Math.hypot(e.x-u.x,e.z-u.z);if(d>TKA.near||d>=fd)continue;if(!tkKnown(u,e))continue;
    if(tkGunOK(u,e,...posOf(u)))continue;foe=e;fd=d;}
  u._tkDead=foe?foe.id:null;
  if(foe&&idle&&now-(u._tkBk||-99)>3){if(tkBack(u,foe.x,foe.z,TKA.back,'dead'))return;}
  if(!idle||now-(u._tkBk||-99)<4)return;
  // ② 위층 적이 앙각 밖: 앙각 안에 들 만큼 물러난다(쏠 다른 표적이 없을 때)
  if(!(u.tgt!=null&&G.units.some(o=>o.id===u.tgt&&tkGunOK(u,o,...posOf(u))))&&!(u._tg!=null&&G.units.some(o=>o.id===u._tg&&tkGunOK(u,o,...posOf(u))))){
    let up=null,ud=1e9;for(const e of G.units){if(!hostile(e.nat,u.nat)||UT[e.type].fly)continue;const d=Math.hypot(e.x-u.x,e.z-u.z);if(d>TKA.stand||d>=ud||!tkKnown(u,e))continue;
      const R=tkGun(u,e,...posOf(u));if(R.ok||R.why!=='up')continue;up=e;ud=d;}
    if(up){const M=tkModel(u);const A=tkAng(u,up,...posOf(u),M.h);const need=A.v/Math.tan(M.up*Math.PI/180)/12+.25;const go=Math.min(3,need-ud);
      if(go>.2&&!G.units.some(e=>hostile(e.nat,u.nat)&&UT[e.type].cls!=='inf'&&!UT[e.type].fly&&tkKnown(u,e)&&Math.hypot(e.x-u.x,e.z-u.z)<6&&tkGunOK(u,e,...posOf(u)))){
        if(tkBack(u,up.x,up.z,go,'up'))return;}}}
  // ③ 뒤쪽 적을 엔진 갑판 때문에 못 쏘면 차체를 돌린다(멈춰 있을 때만)
  if(Math.abs(u.vs||0)>.05||u.rev>now)return;
  let rear=null,rd=1e9;const R0=(UT.tank.rng[1]||6)+.3;
  for(const e of G.units){if(!hostile(e.nat,u.nat)||UT[e.type].fly)continue;const d=Math.hypot(e.x-u.x,e.z-u.z);if(d>R0||d>=rd||!tkKnown(u,e))continue;
    const R=tkGun(u,e,...posOf(u));if(R.ok||R.why!=='deck')continue;rear=e;rd=d;}
  if(rear&&u.hd!=null&&typeof vTurn==='function'){const want=Math.atan2(rear.z-u.z,rear.x-u.x)*180/Math.PI;const h1=vTurn(u.hd,want,TKA.pivot*dt);
    const p0=typeof hullPen==='function'?hullPen(u,u.x,u.z,u.hd):0;if(typeof hullPen!=='function'||hullPen(u,u.x,u.z,h1)<=p0+1e-6){u.hd=h1;u.face=h1;if(typeof tacN==='function')tacN('tk_pivot');}}}
regHook('rtTick',5170,'tank-arc',function(dt){if(!G||G.over)return;for(const u of G.units)if(u.type==='tank')try{tkThink(u,dt);}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}});
UT.tank.desc+='. 주포 부각·앙각 한계(서방·K2 −10°~+20°, 동구권 −6°~+14°): 차체 곁 낮은 자리와 가까운 높은 층은 못 쏨, 사각에 적이 붙으면 스스로 물러남';
/* ---------- 입사각: 장갑판에 비스듬히 맞을수록 지나는 두께가 1/cos만큼 늘어난다 ----------
   ARM 표(05na-pen)는 그 방향의 '평균' 두께라, 한 방향 안에서 똑바로 맞으면 조금 얇고 비스듬하면 두껍게 고친다
   (방향마다 평균은 그대로: 정면·후면 ±35° 평균 1/cos ≈ 1.07, 측면 ±55° ≈ 1.25로 나눈다). 위아래 각도도 함께 따진다.
   아주 비스듬하면(약 70° 넘게) 날개안정분리탄 같은 운동에너지탄은 튕겨 나가고, 성형작약탄(RPG·미사일)은 신관이 안 서서 터지지 않는 수가 있다.
   (구판 자료의 '45° 넘으면 관통력 급감'은 확인되지 않아 쓰지 않는다. 70°는 게임 어림값) */
const OBL={meanInv:{front:1.07,side:1.25,rear:1.07},ric:70,heatFail:75,heatP:.5,
  ke:{tank:1,ifv:1,bmp:1,zu:1,hmg:1,hmv:1,gunship:1,sniper:1},heat:{at:1,eng:1,atgm:1,tb:1}};
function pvObl(u,by,o,arc){if(TKA.off||!by||!G.units.includes(by)&&!by._sec||o.sh||arc==='top'||o.x!=null||!OBL.meanInv[arc])return null;
  const w=by._sec?by._w:by.type;const ke=!!OBL.ke[w],heat=!!OBL.heat[w];if(!ke&&!heat)return null;
  const brg=Math.atan2(by.z-u.z,by.x-u.x)*180/Math.PI;const rel=Math.abs(hDeg(brg,u.hd??u.face??0));
  const nrm=arc==='front'?0:arc==='rear'?180:90;const th=Math.min(89,Math.abs(rel-nrm));
  const dh=((typeof eye==='function'?eye(by):.5)-(typeof eye==='function'?eye(u):.8))*3,hz=Math.max(1,Math.hypot(by.x-u.x,by.z-u.z)*12);const tv=Math.atan2(Math.abs(dh),hz);
  const cosc=Math.max(.17,Math.cos(th*Math.PI/180)*Math.cos(tv));const ang=Math.acos(cosc)*180/Math.PI;
  const r={k:Math.round(1/cosc/OBL.meanInv[arc]*100)/100,ang:Math.round(ang)};
  if(ke&&ang>OBL.ric){r.ric=1;if(typeof tacN==='function')tacN('obl_ric');}
  else if(heat&&ang>OBL.heatFail&&Math.random()<OBL.heatP){r.ric=1;if(typeof tacN==='function')tacN('obl_heat');}
  return r;}
