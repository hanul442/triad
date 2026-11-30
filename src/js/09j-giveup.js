/* ===================== 작전 포기(항복) (2026-11-30 "포기하기 버튼 만들기") =====================
   예전에는 판 도중에 그만둘 길이 없었다('새 작전'은 판이 끝난 뒤에만 보였다).
   - 자리: 작전 메뉴(09i-menu, Esc·☰)의 [다시 시작]과 [시작 화면으로] 사이 [포기하기]. 폰·PC 같은 메뉴다.
     메뉴가 한 번 더 묻고(확인), 메뉴를 닫은 뒤 giveUp()을 부른다.
   - 보이는 판: 사람이 지휘하는 진행 중인 판(자유 전투·시나리오·캠페인). 관전·훈련은 메뉴의 [시작 화면으로]가 맡는다.
   - 포기 = 항복: 남은 아군이 전장에서 물러나고(격파로 치지 않음) 우리 거점은 빈다. 결과는 패배,
     사유 '작전 포기(항복)', 승자는 남은 세력 중 전투력이 가장 센 쪽. 결과 화면·전투 기록은 평소 패배와 같고
     기록의 세력별 결과에는 '항복'으로 적힌다. 저장된 판은 지워 '이어하기'에 다시 뜨지 않는다.
   - 캠페인: 임무 실패(별·진행 없음). 분열의 시대 명부는 이길 때만 남으니 항복한 부대는 넘어가지 않는다.
   - 고참 명부: 항복한 부대는 고참으로 오르지 않고, 이번 판에 데려온 고참은 포로가 되어 명부에서 빠진다. */
const GV={why:'작전 포기(항복)'};
const gvCan=()=>!!(typeof G!=='undefined'&&G&&!G.over&&!G.boot&&G.scn!=='tut'&&G.nats&&G.viewer!=null&&G.nats[G.viewer]&&G.nats[G.viewer].ctrl==='human'&&!(typeof specOn==='function'&&specOn()));
function gvClearSave(){try{if(typeof localStorage!=='undefined')localStorage.removeItem(SAVE_K);}catch(e){}}
function giveUp(){if(!gvCan())return null;const n=G.viewer,t=G.time||0;
  // 데려온 고참은 포로: vetLost에 든 rid는 명부에 다시 남지 않는다(05j-vet vetEnd)
  for(const u of G.units)if(u.nat===n&&u.rid)(G.vetLost=G.vetLost||[]).push(u.rid);
  if(typeof ltsSurrender==='function')ltsSurrender(n);else G.units=G.units.filter(u=>u.nat!==n);
  for(const o of G.objs){const x=G.map[o.r][o.c];if(x.owner===n)x.owner=null;}
  const N2=G.nats[n];N2.alive=false;N2.out=t;N2.gaveUp=1;
  if(G.winS){if(G.winS.col)delete G.winS.col[n];if(G.winS.hold)delete G.winS.hold[n];}
  G.ltsOut=(G.ltsOut||[]).concat([{n,t,why:GV.why}]);if(typeof ltsOutFx==='function')try{ltsOutFx(n);}catch(e){}
  L(`${NATS[n].full} 작전 포기 — 남은 병력이 항복`);
  const pow=i=>typeof winPow==='function'?winPow(i):(typeof ltsPower==='function'?ltsPower(i):0)+(G.nats[i].vp||0);
  const left=G.order.filter(i=>i!==n&&G.nats[i].alive).sort((a,b)=>pow(b)-pow(a));
  G.over={win:left[0]??null,why:GV.why,giveup:1};
  // 판이 끝나면 rtTick이 돌지 않으니, 끝날 때 하던 일(고참 명부·전투 기록)을 여기서 한다
  if(typeof vetEnd==='function')try{vetEnd();}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}
  if(G.chron&&typeof chronEnd==='function'&&!G.chron.end)try{chronEnd();}catch(e){}
  gvClearSave();G.paused=false;if(typeof bump==='function')bump();
  if(typeof UI!=='undefined'&&UI)UI.sheet=false;
  if(typeof document!=='undefined'&&typeof render==='function')render();
  return G.over;}
if(typeof pmAdd==='function')pmAdd({k:'give',n:'포기하기',sub:'항복하고 패배로 끝냄',danger:1,show:gvCan,
  get ask(){return {t:'작전을 포기할까요?',ok:'포기하기',
    m:G&&G.camp?'남은 부대는 항복하고 이 임무는 실패로 끝납니다. 별과 진행은 오르지 않습니다.':'남은 부대는 항복하고 이 판은 패배로 기록됩니다. 데려온 고참 분대는 포로가 되어 명부에서 빠집니다.'};},
  run:()=>{giveUp();}});
