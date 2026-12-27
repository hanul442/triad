/* ===================== DAZE: 폭발 충격으로 멍해진 병사 (심화 계획 7번, 2026-12-27) =====================
   지금까지 가까이 터진 포탄·수류탄·유탄은 병사를 다치게 하거나 엎드리게만 했다(05k blastMen).
   실제로는 다치지 않은 병사도 폭압에 귀가 먹고 머리가 울려 몇 초 동안 제대로 쏘지도 따라가지도 못한다.
   - 폭발 반경(blastMen과 같은 R)의 DAZE.r배 안에서 살아남은 병사는 멍해진다(m.cc = 풀리는 시각).
     가까울수록 길다(DAZE.min~DAZE.max초). 엎드려 있었으면 조금 짧다. 바깥에서 터졌는데 건물 안에 있으면 벽이 막아 멍해지지 않는다.
   - 멍한 동안: 쏘지 않고(06zn men2Ready가 m.lag를 본다), 분대가 움직여도 늦게 따라나선다(05f 출발 대기 m.lag).
     분대에 새 명령이 와서 출발 순서(m.lag)를 다시 정해도 멍한 시간만큼은 남긴다.
   분대 점 이동·명중 공식은 건드리지 않는다. 쏘는 병사 수만 줄어든다. */
const DAZE={r:.9,min:1.5,max:4,prone:.7};
function dazeAfter(u,amt,by,o){if(!u||!o||!u._men||!G.units.includes(u))return;const now=G.time||0;
  const R=(o.pk?o.rad:Math.max(.3,(o.rad||.4)*2))*DAZE.r;if(!(R>0))return;
  const bt=tileAt(o.x,o.z);
  for(const m of u._men){if(m.dead||m.gone||m.down)continue;const d=Math.hypot(m.x-o.x,m.z-o.z);if(d>=R)continue;
    const mt=tileAt(m.x,m.z);if(mt&&mt.t==='bldg'&&!(bt&&bt.t==='bldg'&&(bt===mt||bt.blk!=null&&bt.blk===mt.blk)))continue;
    let s=DAZE.min+(DAZE.max-DAZE.min)*(1-d/R);if(m.pr>0||m.lay)s*=DAZE.prone;
    m.cc=Math.max(m.cc||0,now+s);m.lag=Math.max(m.lag||0,s);}
  u._ccT=now;}
regHook('blastMen',1600,'daze',dazeAfter);
/* 멍한 시간 동안은 출발 대기를 다시 줄이지 못하게 한다 */
regHook('rtTick',1600,'daze',function(){if(!G||!G.units)return;const now=G.time||0;
  for(const u of G.units){if(!u._men||now-(u._ccT??-99)>DAZE.max+.5)continue;
    for(const m of u._men){if(!(m.cc>now))continue;if(m.dead||m.down){m.cc=0;continue;}const left=m.cc-now;if((m.lag||0)<left)m.lag=left;}}});
/* 지금 멍한 병사 수 (화면 표시·시험용) */
function dazeN(u){const now=G.time||0;let n=0;for(const m of u._men||[])if(m.cc>now&&!m.dead&&!m.down)n++;return n;}
