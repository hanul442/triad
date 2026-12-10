/* ===================== 승리 조건: 전선 장악·전선 붕괴·작전 우세 =====================
   구식 "거점 2/3 점령 90초 / 승점 달성" 아케이드 규칙을 폐기하고 실제 작전 승리 조건 3가지로 통합한다.
     1) 전선 압도 장악: 전선 영역(FLOT) 비율이 70% 이상에 도달해 60초 유지하면 작전 승리.
        거점은 승점 자판기가 아니라 전진 진지 해금(1:포병, 2:지휘소, 3:헬기장)·보급·전선 확장 거점 역할.
     2) 전선 붕괴(항복): 3분 이후 잔존 전투력(부대 값×체력 + 지휘점수 절반)이 최강 적의 30% 미만이고
        전선 영역이 35% 이하인 상태가 45초 지속되면 전투 불능으로 항복.
     3) 시간 종료 판정(16분): 승점 대신 전선 장악률(60%) + 잔존 전투력 비율(40%) 종합 작전 우세로 판정.
   적을 전멸시켜도 즉시 승리. 시나리오·캠페인·최후 생존은 원래 규칙 유지. */
const VICT={
  hold:{frac:2/3,t:60,off:1},
  front:{share:.70,t:60},
  col:{r:.30,t:45,k:.5,min:180,share:.35}
};
const winOn=()=>!!(G&&!G.scn&&!G.camp&&G.win!=='lts');
const winNeed=()=>Math.max(1,Math.ceil((G.objs||[]).length*VICT.hold.frac));
/* 세력의 전투력: 싸우는 지상 부대 값×체력 + 다시 부를 지휘점수 절반 */
function winPow(n){return (typeof ltsPower==='function'?ltsPower(n):0)+VICT.col.k*Math.max(0,G.nats[n].cp||0);}
/* 세력의 전선 영역 비율(0~1). frShare가 없으면 거점+부대 위치 비율로 폴백 */
function winShare(n,sh){
  const al=G.order.filter(i=>G.nats[i].alive);
  if(sh){
    const tot=al.reduce((s,i)=>s+(sh[i]||0),0);
    if(tot>=0.05)return (sh[n]||0)/tot;
  }
  const tot=al.reduce((s,i)=>s+objCount(i)+0.5,0)||1;
  return (objCount(n)+0.5)/tot;
}
/* 1초마다: 전선 장악 시계와 전선 붕괴(항복) 시계를 잰다 */
function winTick(){if(!winOn()||G.over)return;const t=G.time||0;const W=G.winS||(G.winS={hold:{},col:{}});
  const al=G.order.filter(i=>G.nats[i].alive);if(al.length<2)return;
  const sh=typeof frShare==='function'?frShare(null):null;
  // 1) 전선 영역 70% 이상 압도 장악 60초 유지 -> 작전 승리
  for(const i of al){
    const pct=winShare(i,sh);
    if(pct>=VICT.front.share){
      if(W.hold[i]==null){W.hold[i]=t;L(`${NATS[i].full} 전선 영역 ${Math.round(pct*100)}% 장악 — ${VICT.front.t}초 유지 시 작전 승리`);}
    }else if(W.hold[i]!=null){delete W.hold[i];}
    if(W.hold[i]!=null&&t-W.hold[i]>=VICT.front.t){
      G.over={win:i,why:`전선 영역 ${Math.round(pct*100)}% 압도 장악`};return;
    }
  }
  // 2) 전선 붕괴(항복): 3분 뒤 전투력 30% 미만 + 전선 영역 35% 이하가 45초 지속
  if(t<VICT.col.min){W.col={};return;}
  const P={};for(const i of al)P[i]=winPow(i);
  for(const i of al){
    const top=Math.max(...al.filter(j=>j!==i).map(j=>P[j]));
    const pct=winShare(i,sh);
    if(P[i]<top*VICT.col.r&&pct<=VICT.col.share){
      if(W.col[i]==null){W.col[i]=t;if(G.nats[i].ctrl==='human')L(`${NATS[i].full} 전선 붕괴 직전 — ${VICT.col.t}초 안에 전투력을 되찾거나 전선을 밀어내야 함`);}
    }else delete W.col[i];
    if(W.col[i]!=null&&t-W.col[i]>=VICT.col.t){
      winFold(i,t);
      const left=G.order.filter(j=>G.nats[j].alive);
      if(left.length<=1||G.nats[i].ctrl==='human'){
        const w=left.slice().sort((a,b)=>winPow(b)-winPow(a))[0];
        G.over={win:w??null,why:left.length<=1?'적 전선 붕괴(항복)':`${NATS[i].name} 전선 붕괴(항복)`};return;
      }
    }
  }
}
/* 항복: 부대를 거두고 거점을 비운다 */
function winFold(n,t){if(typeof ltsSurrender==='function')ltsSurrender(n);else G.units=G.units.filter(u=>u.nat!==n);
  for(const o of G.objs){const x=G.map[o.r][o.c];if(x.owner===n)x.owner=null;}
  const N2=G.nats[n];N2.alive=false;N2.out=t;G.winOut=(G.winOut||[]).concat([{n,t}]);delete G.winS.col[n];delete G.winS.hold[n];
  L(`${NATS[n].full} 전선 붕괴 — 남은 병력이 항복`);if(typeof ltsOutFx==='function'){G.ltsOut=(G.ltsOut||[]).concat([{n,t,why:'전선 붕괴(항복)'}]);ltsOutFx(n);}
  if(typeof bump==='function')bump();}
regHook('rtTick',92,'tick:06j2-win',function(dt){if(!G||G.over||!winOn())return;const s=Math.floor(G.time||0);if(G._winT===s)return;G._winT=s;try{winTick();}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}});
/* 시간 종료 종합 작전 판정: 전선 장악률 60% + 잔존 전투력 비율 40% (승점 즉시 승리 차단) */
function winComposite(n,sh,totPow){
  const fPct=winShare(n,sh);
  const pPct=totPow>0?winPow(n)/totPow:0;
  return fPct*0.60+pPct*0.40;
}
{const _c=checkOver;checkOver=function(){const was=G&&G.over;const o=_c.apply(this,arguments);if(!o||was||!winOn())return o;
  if(o.why===`승점 ${G.vpWin} 달성`){G.over=null;if(G.turn<=G.maxR)return null;}
  if(G.turn>G.maxR||o.why===`${G.maxR}라운드 종료, 승점 우세`){
    const al=G.order.filter(i=>G.nats[i].alive);
    const sh=typeof frShare==='function'?frShare(null):null;
    const totPow=al.reduce((s,i)=>s+winPow(i),0)||1;
    al.sort((a,b)=>winComposite(b,sh,totPow)-winComposite(a,sh,totPow));
    const w=al[0];const wp=Math.round(winShare(w,sh)*100);
    G.over={win:w,why:`${fmtT(G.maxR*ROUND_S)} 종료 · 전선(${wp}%)·전투력 종합 우세`};
    return G.over;
  }
  return o;};}
/* AI 작전 계획: 적이 전선 장악 시계를 돌리면 적 거점·전선을 최우선 타격 */
{const _pt=planTasks;planTasks=function(n,K){const T=_pt.apply(this,arguments);if(!winOn()||!G.winS)return T;
  const sh=typeof frShare==='function'?frShare(null):null;
  const myPct=winShare(n,sh);
  for(const x of T){if(x.k!=='atk'||x.obj==null)continue;const o=G.objs[x.obj];const own=G.map[o.r][o.c].owner;
    if(own!=null&&own!==n&&G.winS.hold[own]!=null){x.pri=(x.pri||0)+55;x.why='적 전선 장악 저지';}
    else if(myPct>=VICT.front.share-0.12){x.pri=(x.pri||0)+16;}}
  return T;};}
/* 화면 위 작전 목표 줄: 전선 장악률 % + 거점 확보 + 장악/붕괴 타이머 */
function winLine(){const t=G.time||0;const W=G.winS||{hold:{},col:{}};const al=G.order.filter(i=>G.nats[i].alive);
  const sh=typeof frShare==='function'?frShare(null):null;
  const frTxt=al.map(i=>`<span style="color:${mapCol(i)}">${NATS[i].name} ${Math.round(winShare(i,sh)*100)}%</span>`).join(' · ');
  const objTxt=al.map(i=>`<span style="color:${mapCol(i)}">${objCount(i)}</span>`).join(':');
  let s=`전선 ${frTxt} (승리 ${Math.round(VICT.front.share*100)}%) · 거점 ${objTxt}`;
  for(const i of al)if(W.hold[i]!=null)s+=` · <b style="color:${mapCol(i)}">${NATS[i].name} 전선장악 ${fmtT(Math.max(0,VICT.front.t-(t-W.hold[i])))}</b>`;
  for(const i of al)if(W.col[i]!=null)s+=` · <b style="color:${mapCol(i)}">${NATS[i].name} 붕괴 ${fmtT(Math.max(0,VICT.col.t-(t-W.col[i])))}</b>`;
  s+=` · 남은 ${fmtT(Math.max(0,G.maxR*ROUND_S-t))}`;return s;}
{const _o=typeof scnObjective==='function'?scnObjective:null;if(_o){scnObjective=function(){if(!winOn())return _o.apply(this,arguments);
  return {t:'작전 목표',m:'',html:`<span>${winLine()}</span>`};};}}
