/* ===================== BODY: 병사의 숨·피로·짐 무게 (심화 계획 1·2번, 2026-12-27) =====================
   "개개인 움직임을 더 자세하게" (2026-12-27). 지금까지 병사는 지치지 않고 늘 같은 속도로 달렸다.
   병사마다 숨(m.br, 0~100)을 둔다. 저장하지 않는다(병사 정보 u._men처럼 불러오면 다시 가득).
   - 움직이면 숨이 준다. 짐이 무거운 병사(기관총 사수·대전차 사수·박격포·기관총조)는 더 빨리 지친다.
     무른 땅·잔해·눈밭(이동 비용이 큰 칸)과 오르막에서도 더 빨리 준다. 산악 보병은 덜 지친다.
   - 숨이 BODY.walk 밑으로 떨어지면 분대가 느려진다(분대는 가장 지친 두 사람에게 발을 맞춘다).
   - 숨이 찬 병사는 조준이 흔들린다(숨 70 밑부터, 0이면 명중 −BODY.aim).
   - 멈추면 숨이 돌아온다. 교전 중(최근 맞거나 제압됨)이면 절반만 돌아온다.
   - 오래 싸우면 지친다(u.lf 0~1): 교전 중일 때 천천히 쌓이고, 조용하면 더 천천히 풀린다.
     지친 분대는 숨이 가득 차지 않는다(최대 100 − BODY.lfCap×lf). 예비대와 교대하면 풀린다.
   분대 점 이동(rtMove)은 속도만 바뀐다(경로·명령은 건드리지 않는다). 차량·항공·타고 있는 부대는 해당 없음. */
const BODY={drain:2.0,walk:35,slow:.7,rec:7,recFight:.5,aim:.22,aimFrom:70,lfUp:.0012,lfDown:.0006,lfCap:35,fightT:5,
  load:{ar:1.35,at:1.3,gl:1.1},type:{mg:1.3,at:1.25,mortar:1.45,eng:1.15,sniper:.9,alp:.8},terr:2};
const bodyInf=u=>!!u&&!!UT[u.type]&&UT[u.type].cls==='inf'&&!UT[u.type].fly&&!u.inV&&!!u._men;
const bodyMax=u=>100-BODY.lfCap*(u.lf||0);
const bodyBr=(u,m)=>m.br==null?bodyMax(u):m.br;
/* 병사 한 명이 짊어진 짐: 분대 종류 × 그 병사 역할(05k KIT) */
function bodyLoad(u,m){let k=BODY.type[u.type]||1;const K=typeof KIT==='object'&&KIT[u.type];const r=K&&K[m.i];if(r&&BODY.load[r])k*=BODY.load[r];return k;}
/* 분대의 숨: 지금 같이 움직이는 병사 중 가장 지친 두 사람의 평균(그들에게 발을 맞춘다) */
function bodyPace(u){const M=u._men;if(!M)return 100;let a=1e9,b=1e9;
  for(const m of M){if(typeof menAct==='function'&&!menAct(m))continue;const v=bodyBr(u,m);if(v<a){b=a;a=v;}else if(v<b)b=v;}
  if(a>=1e9)return 100;return b>=1e9?a:(a+b)/2;}
/* 숨에 따른 걸음 배수: BODY.walk 밑에서 BODY.slow까지 줄어든다 */
function bodySpd(u){const p=bodyPace(u);if(p>=BODY.walk)return 1;return BODY.slow+(1-BODY.slow)*Math.max(0,p)/BODY.walk;}
/* 분대 평균 숨(조준용) */
function bodyAvg(u){const M=u._men;if(!M)return 100;let s=0,n=0;for(const m of M){if(typeof menAct==='function'&&!menAct(m))continue;s+=bodyBr(u,m);n++;}return n?s/n:100;}
const bodyFight=u=>(u.supp||0)>0||(G.time||0)-(u._hitT??-99)<BODY.fightT;
/* 움직인 만큼 숨이 준다: 짐·땅·오르막 */
function bodyDrain(u,dt,dx,dz){const t=tileAt(u.x,u.z);let k=1;
  if(t&&typeof mcost==='function'){const c=mcost(u.type,t);if(c>1&&c<Infinity)k*=Math.min(BODY.terr,c);}
  if(typeof slopeK==='function'){const s=slopeK(u,dx,dz);if(s>0&&s<1)k*=Math.min(BODY.terr,1/s);}
  const mx=bodyMax(u);for(const m of u._men){if(m.dead)continue;m.br=Math.max(0,Math.min(mx,bodyBr(u,m))-BODY.drain*k*bodyLoad(u,m)*dt);}}
regWrap('rtMove',1500,'body',function(next,u,dt){
  if(!bodyInf(u)||!u.path||!u.path.length)return next(u,dt);
  const x0=u.x,z0=u.z,r=next(u,dt*bodySpd(u));const dx=u.x-x0,dz=u.z-z0;
  if(dx*dx+dz*dz>1e-10){u._bdT=G.time;bodyDrain(u,dt,dx,dz);}return r;});
/* 매 틱: 안 움직인 분대는 숨을 돌리고, 오래 싸우면 지친다 */
function bodyTick(u,dt){const f=bodyFight(u);
  u.lf=Math.max(0,Math.min(1,(u.lf||0)+(f?BODY.lfUp:-BODY.lfDown)*dt));if(u.lf<1e-6)delete u.lf;
  const mx=bodyMax(u);if(u._bdT===G.time){for(const m of u._men)if(m.br!=null&&m.br>mx)m.br=mx;return;}
  const g=BODY.rec*(f?BODY.recFight:1)*dt;
  for(const m of u._men){if(m.dead||m.br==null)continue;m.br=Math.min(mx,m.br+g);if(m.br>=100)m.br=null;}}
regHook('rtTick',1500,'body',function(dt){if(!G||!G.units)return;for(const u of G.units)if(bodyInf(u))bodyTick(u,dt);});
/* 숨이 찬 병사는 조준이 흔들린다 */
regWrap('hitP',1500,'body',function(next,a,d){const r=next(a,d);
  if(r&&bodyInf(a)){const v=bodyAvg(a);if(v<BODY.aimFrom)r.p*=1-BODY.aim*(BODY.aimFrom-v)/BODY.aimFrom;}return r;});
/* 화면 표시용: '숨참'(분대가 느려짐)·'지침'(오래 싸움) */
function bodyWord(u){if(!bodyInf(u))return '';if(bodyPace(u)<BODY.walk)return '숨참';if((u.lf||0)>=.5)return '지침';return '';}
