/* ===================== HOLD: 빼앗은 거점에 수비 남기기 =====================
   점검(2026-11-30, tools/goals.mjs)에서 지키는 부대 하나 없이 다시 빼앗기는 거점이 판마다 2~3곳이었다.
   06c 소대 전술은 분대가 셋 넘는 소대만 수비 분대를 남겼고, 소대 밖 차량·작은 소대가 잡은 거점은 그대로 비었다.
   실제로는 목표를 잡으면 재편성·확보(consolidation) 단계에서 최소한의 병력을 남겨 진지를 잡는다.
   - AI(그리고 부관에 맡긴 세력)는 5초마다 우리 거점을 본다. 둘레 3칸 안에 우리 전투 부대가 없으면
     10칸 안의 한가한 보병 한 부대를 그 거점 수비 소대로 돌린다(06c 'defend' 소대 → 거점 둘레 엄폐로 들어간다).
   - 교전 중(아는 적 5칸 안)·건물 진입 중·고정·재보급 중·공황인 부대, 공격 중인 소대의 마지막 분대는 빼지 않는다.
   - 수비로 돌리는 수는 우리 보병의 1/3까지(남은 힘이 다 수비에 묶이지 않게). */
const HOLD={every:5,near:3,pick:10,busy:5,share:1/3,types:{rifle:1,mg:1,at:1,eng:1,alp:1,tb:1,atgm:1}};
function holdFighter(u){const t=UT[u.type];return !t.fly&&!t.ind&&!t.logi&&!t.c2&&(t.cls==='inf'||t.cls==='veh')&&u.type!=='amb'&&u.type!=='sup'&&u.type!=='rec';}
function holdFree(u,n){if(!HOLD.types[u.type]||u.post||u.job||u.cqb||u.rearm||u.brk||u.pax&&u.pax.length||u.towBy!=null||u.climb)return false;
  if(typeof inZone==='function'&&inZone(n,u.r,u.c))return false;
  if(typeof rearKnown==='function'&&rearKnown(n,u.x,u.z,HOLD.busy))return false;
  if(u.pl){const p=tacPl().find(q=>q.id===u.pl);if(p){if(p.mode==='defend')return false;if(p.mode==='attack'&&p.mem.length<=1)return false;}}
  return true;}
function holdTick(n){const t=G.time||0;const N2=G.nats[n];if((N2._hdT||0)>t)return;N2._hdT=t+HOLD.every;if(!G.objs||!G.objs.length)return;
  const mine=G.units.filter(u=>u.nat===n);const inf=mine.filter(u=>HOLD.types[u.type]).length;
  let held=tacPl().filter(q=>q.nat===n&&q.mode==='defend'&&q._hold).length;
  for(const o of G.objs){const X=G.map[o.r]&&G.map[o.r][o.c];if(!X||X.owner!==n)continue;const ox=o.c+.5,oz=o.r+.5;
    if(mine.some(u=>holdFighter(u)&&Math.hypot(u.x-ox,u.z-oz)<HOLD.near))continue;
    if(tacPl().some(q=>q.nat===n&&q.mode==='defend'&&q.obj&&q.obj[0]===o.r&&q.obj[1]===o.c&&q.mem.length))continue;
    if(held+1>Math.max(1,Math.floor(inf*HOLD.share)))break;
    let best=null,bd=HOLD.pick;for(const u of mine){if(!holdFree(u,n))continue;const d=Math.hypot(u.x-ox,u.z-oz);if(d<bd){bd=d;best=u;}}
    if(!best)continue;
    for(const p of tacPl())if(p.nat===n&&p.mem.includes(best.id))p.mem=p.mem.filter(id=>id!==best.id);
    const q={id:TACID++,nat:n,mem:[best.id],mode:'defend',st:'move',stT:t,ph:0,phT:t,obj:[o.r,o.c],objT:t,_hold:1};tacPl().push(q);best.pl=q.id;held++;
    if(typeof tacN==='function')tacN('holdObj');}}
{const _ai=aiThink;aiThink=function(n){const r=_ai.apply(this,arguments);try{if(G&&!G.over&&aiRun(n))holdTick(n);}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}return r;};}
