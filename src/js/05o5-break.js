/* ===================== BRK: 맞은 대로 부서지는 외벽 — 맞힌 방식 기록 + 떨어져 나간 외벽(부분 붕괴) =====================
   한서 2026-12-19 "건물 부서지는거 구멍난게 너무 어색한데 실제 맞은대로 부서지고 건물 구조가 지탱할 수 없으면 무너지는거".
   05o3-scar(맞은 자리 구멍 x.scar)·05o4-struct(층별 기둥 힘 x.st) 위에 두 가지를 더한다.
   1) 구멍마다 맞힌 방식을 적는다(화면 07zw5-break가 모양을 정한다):
      q.v  'd' 직사(전차·RPG·대전차미사일·기관포) / 't' 위에서(박격포·야포·폭탄) / 'b' 바깥 폭발(폭약·자폭 차량·벽 앞 포탄)
      q.a  비스듬함(-1..1): 쏜 자리가 면을 따라 어느 쪽으로 얼마나 비껴 있나. 비스듬히 맞으면 구멍이 길쭉하고 파편이 반대쪽으로 튄다.
   2) 외벽이 떨어져 나간다(부분 붕괴, x.bay): 큰 구멍이 그 벽 기둥 줄을 끊어 위 외벽을 못 받치면, 구멍 위로 지붕까지
      그 폭만큼 외벽(조적·패널 채움벽)이 길로 쏟아진다. 안의 바닥판이 드러나 '단면'이 보이는 실제 시가전 건물 모습.
      - 조건: 맞은 층 그 벽의 힘(05o4 x.st.o) < BRK.wall, 또는 구멍 지름이 BRK.bigR 넘음(큰 폭발). 위층이 많을수록 잘 떨어진다.
      - 모서리 가까이(면 끝 18% 안)면 모서리 기둥이 끊겨 옆 면까지 함께 떨어진다.
      - 떨어진 외벽 위층은 그 벽 힘이 더 준다 → 05o4 stCheck가 층 붕괴·통째 붕괴(진행성)를 이어서 판정한다.
      - 잔해: 그 길 칸에 잔해 더미(05o-wreck wrkSpill), 길에 있던 보병·차량은 05o4 stCrush처럼 다친다.
   숫자는 공개 자료(채움벽 붕괴, 폭발 구멍 크기 어림)를 바탕으로 한 게임 어림값이다. */
const BRK={off:0,
  wall:.42,      // 맞은 층 그 벽 기둥 힘이 이 밑이면 위 외벽이 떨어질 수 있다
  bigR:.14,      // 구멍 반지름(칸) 이 넘으면(≈ 20 kg 넘는 폭발) 외벽이 떨어질 수 있다
  corner:.18,    // 면 끝 이 안쪽이면 모서리 기둥까지
  max:6,         // 칸마다 떨어진 외벽 자리 수
  // 떨어진 폭(칸) × 이 값만큼 그 위 두 층 그 벽 힘이 준다(그 위는 30%). 외벽이 하중을 받는 내력벽 구조(판상 조립식·벽돌 주택)는 크게,
  // 기둥·보 골조(아파트·사무실·고층)는 외벽이 채움벽이라 작게
  loadK:{panel:.22,house:.25,villa:.2,shop:.18,school:.14,ware:.12,factory:.08,apt:.05,office:.03,tower:.02},loadDef:.1,
};
let brkLast=null;
/* 맞힌 방식 적기 */
{const _h=scHit;scHit=function(r,c,amt,ctx){const q=_h(r,c,amt,ctx);brkLast=q;if(!q||!ctx)return q;
  const v=ctx.ax!=null?'d':ctx.top&&ctx.x!=null&&Math.floor(ctx.x)===c&&Math.floor(ctx.z)===r?'t':ctx.x!=null?'b':'d';
  if(!q.v||(ctx.kg||0)>=(q.kg||0))q.v=v;
  if(ctx.ax!=null&&q.s!==4){const dx=ctx.ax-(c+.5),dz=ctx.az-(r+.5);const lat=q.s===0||q.s===2?dx:dz;const n=Math.hypot(dx,dz)||1;q.a=Math.round(Math.max(-1,Math.min(1,lat/n))*100)/100;}
  return q;};}
const BRK_SIDE=[[-1,0],[0,1],[1,0],[0,-1]];
function brkOpen(r,c,s){const [dr,dc]=BRK_SIDE[s];return !inb(r+dr,c+dc)||G.map[r+dr][c+dc].t!=='bldg';}
/* 떨어진 외벽 자리 적기: 같은 면 겹치는 자리는 합친다 */
function brkBayAdd(x,b){const L=x.bay||(x.bay=[]);
  for(const o of L){if(o.s!==b.s)continue;if(b.t0<=o.t1+.04&&b.t1>=o.t0-.04){const w0=o.t1-o.t0,f0=o.fl;o.t0=Math.min(o.t0,b.t0);o.t1=Math.max(o.t1,b.t1);o.fl=Math.min(o.fl,b.fl);
      const dw=o.t1-o.t0-w0;if(dw<.03&&o.fl>=f0)return null;   // 이미 떨어진 자리: 새로 떨어진 것 없음
      return {b:o,dw:o.fl<f0?o.t1-o.t0:dw};}}
  if(L.length>=BRK.max)return null;L.push(b);return {b,dw:b.t1-b.t0};}
/* 구멍 q 위로 외벽이 떨어지는가 */
function brkBay(r,c,q,kg){const x=G.map[r][c];if(BRK.off||!x||x.t!=='bldg'||x.lm||!q||q.s===4||typeof stOf!=='function')return null;   // 거점 모형 건물(x.lm)은 07l3-lmdmg가 그린다
  const rf=Math.max(1,roofFl(x));const fl=Math.max(0,Math.min(rf-1,q.fl|0));const s=stOf(x);const o=s.o[fl]?s.o[fl][q.s]:1;
  const above=rf-fl;   // 맞은 층부터 지붕까지 층 수
  let p=0;if(o<BRK.wall)p+=(BRK.wall-o)/BRK.wall*1.6;if(q.R>BRK.bigR)p+=(q.R-BRK.bigR)*7;
  p*=Math.min(1.3,.55+above*.15);if(x.ks==='tower'||x.ks==='office')p*=.45;
  p*=Math.min(1,q.R/.11);   // 작은 관통 구멍(RPG·대전차미사일)으로는 위 외벽이 잘 안 떨어진다   // 철골·커튼월 고층은 외벽이 덜 떨어진다
  if(!(Math.random()<p))return null;
  const half=q.R*(1.1+Math.random()*.7);let t0=Math.max(0,q.t-half),t1=Math.min(1,q.t+half);
  const cor0=t0<BRK.corner,cor1=t1>1-BRK.corner;if(cor0)t0=0;if(cor1)t1=1;
  const b0={s:q.s,t0:Math.round(t0*100)/100,t1:Math.round(t1*100)/100,fl:fl+(Math.random()<.35&&fl<rf-1?1:0),v:q.v||'d',id:(x.scN||0)};
  const A=brkBayAdd(x,b0);if(!A)return null;const b=A.b;const out=[A];
  // 모서리 기둥이 끊기면 옆 면도 그 모서리 쪽이 함께 떨어진다
  for(const [cor,side] of [[cor0,q.s===0||q.s===2?3:0],[cor1,q.s===0||q.s===2?1:2]]){if(!cor||!brkOpen(r,c,side))continue;
    // 옆 면에서 이 모서리가 있는 쪽: 북·남 면의 t는 x(서→동), 동·서 면의 t는 z(북→남)
    const atLo=q.s===0?true:q.s===2?false:q.s===3?true:false;   // 북면 → 서·동 면의 북쪽 끝(t 0쪽), 남면 → 남쪽 끝(t 1쪽) …
    const w=Math.round((.18+Math.random()*.22)*100)/100;const b2=brkBayAdd(x,{s:side,t0:atLo?0:1-w,t1:atLo?w:1,fl:b.fl,v:b.v,id:b.id});if(b2)out.push(b2);}
  if(x.bay&&!x.bay.length)delete x.bay;
  // 떨어진 외벽이 받치던 몫: 그 위층들의 그 벽 힘이 준다(모서리면 더)
  const lk=BRK.loadK[x.ks]??(x.dist==='res'&&x.f<=2?BRK.loadK.house:BRK.loadDef);
  for(const {b:bb,dw:w} of out){for(let f=bb.fl;f<rf;f++)s.o[f][bb.s]=stR(s.o[f][bb.s]-w*lk*((bb.t0===0||bb.t1===1)?1.25:1)*(f<=bb.fl+1?1:.3));}
  x.scN=(x.scN||0)+1;G.scarV=(G.scarV||0)+1;bump();if(typeof tacN==='function')tacN('brk_bay');
  // 잔해가 그 길로 쏟아진다
  for(const {b:bb,dw} of out){const [dr,dc]=BRK_SIDE[bb.s];if(inb(r+dr,c+dc)&&G.map[r+dr][c+dc].t!=='bldg'&&typeof wrkSpill==='function'){
      const sz=Math.min(.32,.05+dw*(rf-bb.fl)*.05);if(wrkSpill(r,c,dr,dc,sz)){if(typeof wrkNav==='function')wrkNav();if(typeof stCrush==='function')try{stCrush(r,c);}catch(e){}}}}
  if(typeof L==='function'&&above>=3&&x.obj!=null&&G.objs&&G.objs[x.obj])L(`${G.objs[x.obj].name} 외벽이 무너져 내렸다`);
  try{if(FXH.bay)for(const o of out)FXH.bay(r,c,o.b,kg);}catch(e){}
  return out.map(o=>o.b);}
/* damageBldg 뒤: 방금 낸 구멍이 위 외벽을 못 받치면 떨어뜨리고, 뼈대를 다시 본다 */
{const _d=damageBldg;damageBldg=function(r,c,amt){brkLast=null;const res=_d.apply(this,arguments);const q=brkLast;brkLast=null;
  const ctx=typeof scCtx!=='undefined'&&scCtx||{};if(!q||ctx.fire||ctx.st||BRK.off)return res;const x=inb(r,c)?G.map[r][c]:null;if(!x||x.t!=='bldg')return res;
  const kg=ctx.kg||Math.max(.5,amt*.6);const b=brkBay(r,c,q,kg);if(b&&typeof stCheck==='function')stCheck(r,c);return res;};}
/* 위층이 내려앉으면 그 위 외벽 자리는 정리 */
{const _l=scLose;scLose=function(r,c,n){const res=_l.apply(this,arguments);const x=G.map[r][c];if(x&&x.t==='bldg'&&x.bay){const rf=roofFl(x);x.bay=x.bay.filter(b=>b.fl<rf);if(!x.bay.length)delete x.bay;}return res;};}
