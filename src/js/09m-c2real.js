/* ===================== 현실 지휘 옵션 (2026-12-27, 2단계 3) =====================
   새 판 설정 '현실 지휘'(기본 꺼짐). 켜면 05j-radio의 교신 대기열이 살아나고(radioOn() 참) 명령이 늦게 닿는다.
   꺼져 있으면 예전과 한 틱도 다르지 않다(radioOn()=false, 이 파일의 모든 일은 G.c2가 참일 때만).
   늦어지는 만큼(05j-radio의 RADIO 교신 시간 위에 더한다, 부대마다 따로):
     - 지휘소(TOC, 06ze-base)에서 멀수록: 칸당 C2R.perTile초(최대 C2R.maxDist). 아직 지휘소가 없으면 출발 지역 지휘소(hqOf).
     - 지휘소가 부서졌으면: 야전 지휘소·지휘 차량(baseAlt)이 있으면 거기서 +C2R.alt초, 없으면 '지휘 두절' → 무전이 안 닿고
       C2R.runner초 뒤 전령이 전한다. 그동안 부대는 자기 SOP(sopOf) 기본 행동만 한다(새 명령 없음).
     - 분대장이 쓰러져 지휘 승계 중(05zd u._lapse)이면 승계가 끝난 뒤 받는다.
     - 재밍(radioCut)은 05j-radio가 하던 대로 재송신·전령, 거기에 C2R.jam초.
   공황(u.brk)인 부대는 명령을 거부한다(사람·AI 모두).
   AI: 큰 기동(목표 끝점이 C2R.big칸 넘게 바뀜)은 issueOrder(02c-order 명령 한 장)를 거쳐 사람과 같은 무전 지연을 받는다.
   표적 바꾸기·짧은 자리 이동 같은 분대 스스로의 판단, 갓 배치된 부대, 공황 부대의 도주는 곧바로 한다. */
const C2R={perTile:.05,maxDist:3,alt:4,runner:25,jam:1.5,big:5,lapsePad:.5};
radioOn=()=>!!(G&&G.c2);
/* 새 판: cfg.c2, 없으면 자유 전투 설정 화면의 고른 값(사람이 있는 판만) */
{const _n=newGame;newGame=function(cfg){const r=_n(cfg);try{let v=cfg&&cfg.c2;
  if(v==null&&cfg&&!cfg.scn&&cfg.slots&&cfg.slots.includes('human')&&typeof document!=='undefined'){const el=document.getElementById('opt-c2');v=el?el.value==='1':false;}
  G.c2=!!v;}catch(e){G.c2=false;}return r;};}
/* 지휘가 나오는 곳: {x,z,pen} 또는 null(지휘 두절) */
function c2Src(n){const B=G.base&&G.base[n];const S=B&&B.toc;
  if(!S||typeof baseF!=='function'||BASE.off){const h=hqOf(n);return {x:h.x,z:h.z,pen:0};}
  const f=baseF(n,'toc');if(f&&baseUp(n,'toc'))return {x:f.x,z:f.z,pen:0};
  if(!(S.lost>0)){const h=hqOf(n);return {x:h.x,z:h.z,pen:0};}   // 처음 짓는 중이면 출발 지역 지휘소가 맡는다
  if(baseAlt(n)){const a=(G.forts||[]).find(o=>o.nat===n&&o.k==='cpost'&&o.prog>=1)||G.units.find(u=>u.nat===n&&(u.type==='rexton'||u.type==='tasman'));
    return {x:a?a.x:hqOf(n).x,z:a?a.z:hqOf(n).z,pen:C2R.alt};}
  return null;}
/* 이 부대에 더할 지연(초). 지휘 두절이면 null */
function c2Extra(u){if(UT[u.type].fly)return 0;const s=c2Src(u.nat);if(!s)return null;
  let d=s.pen+Math.min(C2R.maxDist,C2R.perTile*Math.hypot(u.x-s.x,u.z-s.z));
  if(radioCut(u))d+=C2R.jam;return d;}
/* 대기열에 새로 들어온 줄을 부대마다 나누고 지연을 더한다 */
function c2Stamp(){if(!G.c2||!G.rq)return;const now=G.time||0;const out=[];
  for(const e of G.rq){if(e._c2){out.push(e);continue;}
    for(const id of e.us){const u=G.units.find(o=>o.id===id);if(!u)continue;const x=c2Extra(u);
      const r=Object.assign({},e,{us:[id],_c2:1,id:e.us.length>1?(G.rqI=(G.rqI||0)+1):e.id});
      if(x==null){r.cut=1;r.at=Math.max(e.at,now+C2R.runner);r.run=1;}else r.at=e.at+x;
      if((u._lapse||0)>r.at)r.at=u._lapse+C2R.lapsePad;
      out.push(r);}}
  G.rq=out;}
regWrap('radioSend',300,'c2real',function(next,n,us,k,a){const r=next(n,us,k,a);if(G&&G.c2){c2Stamp();if(n===G.viewer){const cut=(us||[]).filter(u=>u&&radioPend(u)&&radioPend(u).cut);
  if(cut.length)L(`${UT[cut[0].type].n} 등: 지휘소 두절 — 전령이 명령을 들고 감(${C2R.runner}초)`);}}return r;});
/* 공황 부대는 명령을 받지 않는다 */
{const _x=radioExec;radioExec=function(k,a,us){if(!G||!G.c2)return _x(k,a,us);const ok=[];
  for(const u of us||[]){if(u&&u.brk){if(u.nat===G.viewer&&k!=='ai')L(`${UT[u.type].n}: 공황 — 명령을 따르지 않음`);continue;}ok.push(u);}
  return _x(k,a,ok);};}
/* AI: 큰 기동만 무전(명령 한 장)으로, 나머지는 곧바로. 06z-radio-ai의 층을 같은 id로 바꿔 끼운다 */
regWrap('aiThink',240,'order:06z-radio-ai',function(_a,n){if(!radioOn())return _a(n);
  const before=new Map();for(const u of G.units)if(u.nat===n)before.set(u,aiOrdState(u));
  const r=_a(n);const st={},us=[];
  for(const [u,s] of before){if(!G.units.includes(u)||!aiOrdChanged(u,s)||u.brk||UT[u.type].fly)continue;
    const pk=aiOrdPack(u);if(!pk.end)continue;
    const old=s.p&&s.p.length?s.p[s.p.length-1]:null;
    const far=Math.hypot(pk.end[0]-u.x,pk.end[1]-u.z)>=C2R.big&&(!old||Math.hypot(pk.end[0]-old[0],pk.end[1]-old[1])>=C2R.big*.5);
    if(!far)continue;
    u.path=s.p;u.tgt=s.tgt;u.tgtTile=s.tt;u.dest=s.d;u.hold=s.h;   // 새 기동은 무전이 닿은 뒤에
    if(radioPend(u))continue;st[u.id]=pk;us.push(u);}
  if(us.length){const a=[];a.st=st;const o=mkOrder(n,us,'ai',a);o.cmd.a=a;issueOrder(o);G.aiRadioN=(G.aiRadioN||0)+us.length;}
  return r;});
/* 자유 전투 설정 화면에 고르기 칸 */
if(typeof document!=='undefined'){const add=()=>{if(document.getElementById('opt-c2'))return;const f=document.getElementById('opt-fog');const row=f&&f.closest('.slot');if(!row)return;
  const d=document.createElement('div');d.className='slot';d.innerHTML='<span></span><label for="opt-c2">현실 지휘</label><select id="opt-c2"><option value="0" selected>끄기 (명령이 바로 닿음)</option><option value="1">켜기 (지휘소 거리·생존, 분대장, 재밍만큼 늦음)</option></select>';
  row.after(d);};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add);else add();}
/* 설명서 */
regWrap('manualHtml',8890,'c2real-man',function(next){let h=next.apply(this,arguments);try{if(typeof manSec==='function'&&typeof manL==='function')h+=manSec('c2real','현실 지휘 (새 판 설정)',manL([
  '자유 전투 설정의 [현실 지휘]를 켜면 명령이 무전으로 늦게 닿아요. 꺼 두면(기본) 명령은 바로 닿아요.',
  `지휘소(TOC)에서 멀수록 늦어요(칸마다 ${C2R.perTile}초, 최대 ${C2R.maxDist}초). 지휘소가 아직 없으면 출발 지역 지휘소에서 셉니다.`,
  `지휘소가 부서지면 야전 지휘소나 지휘차(렉스턴·타스만)가 이어받아 ${C2R.alt}초 더 걸리고, 그것도 없으면 지휘 두절: 전령이 ${C2R.runner}초 뒤에 명령을 전해요. 그동안 부대는 평소 습관대로만 싸워요.`,
  '분대장이 쓰러져 지휘를 넘겨받는 중인 분대는 승계가 끝난 뒤에 명령을 받아요. 재밍 안에서는 재송신하느라 더 늦어요.',
  '공황에 빠진 부대는 명령을 따르지 않아요.',
  'AI도 같은 규칙: 큰 기동 명령은 똑같이 무전으로 늦게 닿아요.']));}catch(e){}return h;});
