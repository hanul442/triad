/* ===================== SHB: 포탄이 건물을 부수는 방식 (2026-12-20) =====================
   한서 "포탄건물피해 더 현실적으로".
   측정(/tmp/sh/meas.mjs, 같은 건물에 포탄을 계속 떨굼): 81mm 박격포 3발에 2층 주택이, 12발에 12층 고층이 통째로 무너졌다.
   원인: 건물 내구(bhp)가 0이 되면 기둥과 상관없이 통째로 무너지는데, 포탄 한 발이 내구를 크게 깎았다(주택 14 중 5.4).
         맞은 자리 구멍·기둥 판정(05o3·05o4·05o5)은 있었지만 그보다 먼저 내구가 바닥났다.
   실제(공개 자료·시가전 사례 어림): 81·82mm 박격포(작약 약 0.7~1 kg)는 기와·슬레이트 지붕을 뚫고 방 하나를 부수지만,
     벽돌·콘크리트 집을 통째로 무너뜨리려면 수십 발이 든다. 철근 콘크리트 슬래브 지붕은 거의 못 뚫는다(지붕 위에서 터짐).
     120mm(약 2.5 kg)는 얇은 슬래브를 뚫기도 한다. 155mm(약 7~10 kg)·122mm 로켓(약 6 kg)은 지붕을 뚫고 안에서 터져
     층 하나를 날리고, 몇 발이면 주택 일부가 내려앉는다. 철근 콘크리트 아파트·고층은 수십~수백 발을 맞고도 서 있는 일이 많다
     (그로즈니·마리우폴·바흐무트 사진: 구멍과 떨어진 외벽투성이지만 뼈대는 서 있음).
   고침:
   1) 포탄 한 발로는 내구가 1 밑으로 내려가지 않는다 — 포탄으로 통째 무너지는 것은 기둥이 꺾일 때(05o4 진행성 붕괴)만.
   2) 지연 신관이 지붕을 뚫는지는 지붕 재질과 구경으로: 슬래브 지붕(아파트·사무실·고층·학교·조립식)은 81mm가 못 뚫고 지붕 위에서,
      120mm는 반쯤, 155mm·로켓은 뚫는다. 경량 지붕(주택·창고·상가·공장)은 다 뚫는다.
   3) 지붕을 뚫고 안에서 터지면: 지붕에 들어간 구멍(작음) + 그 층 안쪽 기둥이 크게 상하고, 그 층 창·외벽 한두 곳이 바깥으로 터져 나간다.
   4) 건물 바로 앞 길에 떨어진 포탄(빗맞음): 가까운 외벽 아래층에 폭압 구멍(바깥 폭발). 81mm는 작은 패임, 155mm는 벽돌 벽을 뚫기도.
   끄기: SHB.off=1 (측정용) */
const SHB={off:0,
  slab:{tower:1,office:1,apt:1,panel:1,school:1},   // 철근 콘크리트 슬래브 지붕
  pen:[[1.5,0],[4,.5]],                              // 슬래브 지붕 관통 확률: kg 미만이면 이 확률(그 위는 1)
  inK:.025,slabK:.6,                                  // 안에서 터질 때 그 층 안쪽 기둥이 잃는 힘 = 재질 × kg^⅓ × 이 값(철근 콘크리트 골조는 × slabK)
  blowR:.5,blowN:[1,2],                               // 창·외벽 터져 나감(폭압이 창으로 빠짐 — 기둥은 안 끊음): 구멍 반지름 배수, 면 수
  roofR:.45,wallR:.6,                                 // 들어간 구멍(지붕·벽) 반지름 배수: 뚫고 들어간 자리는 작다
  _in:null,_h0:null,                                           // 지금 건물 안에서 터지는 포탄 {h0 맞은 높이}
  nearD:[.1,.09],nearMin:.5,                          // 빗맞음: 벽에서 nearD[0]+nearD[1]×kg^⅓ 칸 안, 실효 kg가 이 이상
};
const shbKg=s=>typeof wrkShellKg==='function'?wrkShellKg(s):1;
/* 1) 포탄으로는 내구가 1 밑으로 안 내려간다 */
{const _d=damageBldg;damageBldg=function(r,c,amt){const x=inb(r,c)?G.map[r][c]:null;
  const ctx=typeof scCtx!=='undefined'&&scCtx||null;const s=typeof FZCUR==='object'?FZCUR.s:null;
  if(SHB.off||!s||!x||x.t!=='bldg'||!(amt>0)||!ctx||ctx.st||ctx.fire)return _d.apply(this,arguments);
  const m=amt<x.bmax&&typeof WRK_MAT==='object'?(WRK_MAT[x.ks]||(x.dist==='res'?1.2:1)):1;
  const room=(x.bhp-1)/m;const a=Math.max(.001,Math.min(amt,room));if(a<amt&&typeof tacN==='function')tacN('shb_hold');
  // 지붕·벽을 뚫고 안에서 터진 포탄: 구멍과 기둥은 shbInside가 따로 정한다(바깥벽 큰 구멍이 아니다)
  if(SHB._in&&!SHB._in.done){SHB._in.done=1;const self=this;return scAs({x:ctx.x,z:ctx.z,kg:ctx.kg,st:1},()=>_d.call(self,r,c,a));}
  return _d.call(this,r,c,a);};}
/* 2) 지연 신관: 슬래브 지붕을 못 뚫으면 지붕 위에서 터진다 */
function shbPen(x,kg){if(!SHB.slab[x.ks])return true;for(const [k,p] of SHB.pen)if(kg<k)return Math.random()<p;return true;}
regWrap('shellBoom',5171.5,'shb-pen',function(next,s,x,z,h,r,c){
  if(SHB.off||!s||s.fz!=='dly'||r==null||typeof FZ!=='object'||FZ.off)return next(s,x,z,h,r,c);
  const X=G.map[r][c];if(X.t!=='bldg'||shbPen(X,shbKg(s)))return next(s,x,z,h,r,c);
  s.fz='pd';if(typeof tacN==='function')tacN('shb_noPen');try{return next(s,x,z,Math.max(h,bldgH(X)),r,c);}finally{s.fz='dly';}});
regWrap('shellBoom',5171.4,'shb-h0',function(next,s,x,z,h,r,c){if(SHB.off||!s||s.fz!=='dly'||r==null)return next(s,x,z,h,r,c);
  const p=SHB._h0;SHB._h0=h;try{return next(s,x,z,h,r,c);}finally{SHB._h0=p;}});
/* 3) 안에서 터짐: 지붕 들어간 구멍·안쪽 기둥·창과 외벽이 터져 나감 */
function shbInside(r,c,h,kg,x0,z0,s0,h0){const x=G.map[r][c];if(!x||x.t!=='bldg'||typeof scAdd!=='function')return;const rf=Math.max(1,roofFl(x));
  const fl=Math.max(0,Math.min(rf-1,Math.floor(h)));const R0=SC.R*Math.cbrt(kg);const out=[];
  // 들어간 자리: 위에서 떨어졌으면 지붕, 낮게 날아와 벽에 꽂혔으면 쏜 쪽 벽(작은 구멍)
  const wall=h0!=null&&h0<rf-.6&&s0;let q0=null;
  if(wall){const sd=scFace(r,c,s0.x0,s0.z0);if(sd>=0){q0=scAdd(x,{s:sd,t:scAlong(r,c,sd,x0,z0),fl:Math.min(rf-1,Math.floor(h0)),R:R0*SHB.wallR,kg});if(q0){q0.v='d';if(typeof stHit==='function')stHit(r,c,q0,kg*.4);}}}
  else{q0=scAdd(x,{s:4,t:x0-c,u:z0-r,fl:rf,R:R0*SHB.roofR,kg});if(q0)q0.v='t';}
  if(q0)out.push(q0);
  if(typeof stOf==='function'){const S=stOf(x);const k=stMat(x)*Math.cbrt(kg)*SHB.inK*(SHB.slab[x.ks]?SHB.slabK:1)*(.85+Math.random()*.3);S.i[fl]=stR(S.i[fl]-k);}
  // 폭압은 창으로 빠진다: 그 층 창·외벽 한두 곳이 바깥으로 터져 나간다(창틀이 날아간 구멍 — 기둥은 그대로)
  const F=[0,1,2,3].filter(i=>scOpen(r,c,i)&&!(q0&&q0.s===i));const n=Math.min(F.length,SHB.blowN[0]+(kg>=5&&Math.random()<.6?1:0));
  for(let i=0;i<n;i++){const j=Math.floor(Math.random()*F.length);const sd=F.splice(j,1)[0];
    const q=scAdd(x,{s:sd,t:.2+Math.random()*.6,fl,R:R0*SHB.blowR*(.8+Math.random()*.4),kg:Math.round(kg*.5*10)/10});if(!q)continue;
    if(!q.v)q.v='b';if(q.a==null)q.a=0;q._stR=Math.max(q._stR||0,q.R);out.push(q);}
  try{if(FXH.scar)for(const q of out)FXH.scar(r,c,q,kg);}catch(e){}
  if(typeof tacN==='function')tacN('shb_in');
  if(x.t==='bldg'&&typeof stCheck==='function')stCheck(r,c);}
regWrap('shellBoom',5170.5,'shb-in',function(next,s,x,z,h,r,c){
  if(SHB.off||!s||s.fz!=='dly'||r==null||(typeof FZ==='object'&&FZ.off))return next(s,x,z,h,r,c);
  const p=SHB._in;SHB._in={done:0};let v;try{v=next(s,x,z,h,r,c);}finally{SHB._in=p;}
  try{shbInside(r,c,h,shbKg(s)*(typeof FZ==='object'?FZ.dlyPw:1),x,z,s,SHB._h0);}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}return v;});
/* 4) 빗맞음: 건물 바로 앞 길에 떨어지면 그 외벽 아래층이 폭압을 받는다 */
function shbNear(s,x,z){const kg=shbKg(s);const D=SHB.nearD[0]+SHB.nearD[1]*Math.cbrt(kg);const r0=Math.floor(z),c0=Math.floor(x);const hit=[];
  for(let r=r0-1;r<=r0+1;r++)for(let c=c0-1;c<=c0+1;c++){if(!inb(r,c)||G.map[r][c].t!=='bldg')continue;const b=bldgBox(r,c);
    const dx=Math.max(b[0]-x,0,x-b[1]),dz=Math.max(b[2]-z,0,z-b[3]);const d=Math.hypot(dx,dz);if(d>D||d<=0)continue;hit.push({r,c,d});}
  hit.sort((a,b)=>a.d-b.d);
  for(const o of hit.slice(0,2)){const k=kg*(1-o.d/D)**2;if(k<SHB.nearMin)continue;
    scAs({x,z,fl:0,kg:Math.round(k*10)/10},()=>damageBldg(o.r,o.c,Math.max(.2,Math.round(Math.cbrt(k)*.6*10)/10)));
    if(typeof tacN==='function')tacN('shb_near');}}
regWrap('shellBoom',5170.6,'shb-near',function(next,s,x,z,h,r,c){const v=next(s,x,z,h,r,c);
  if(SHB.off||!s||r!=null||s._uxo||(typeof FZ==='object'&&FZ.air===s)||h>.6)return v;
  try{shbNear(s,x,z);}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}return v;});
