/* ===================== SUPP: 제압으로 묶고 측면·폭발로 끝내기 + 병사·소대 한계점 (계획 v2 묶음 H) =====================
   계획 v2 3-3(D-6 '제압으로 묶고 측면·폭발로 끝내기')과 4-4(D-4 '전투력 한계점')을 훅으로 붙인다.
   이미 있는 것과 겹치지 않게 했다:
     제압 쌓임·꼼짝 못 함(05g u.supp, PINNED 1.6), 빗나간 연사 제압(06y), 안 보이는 적에게 제압 사격(05k supFire),
     긴장 u.stz·얼어붙기·마구 쏘기(06c5), 병사별 긴장·혼자 달아남·낙오·분대 합치기(09i-strag),
     분대 공황 후퇴(05g brk, 06z5-rout), 접촉 판단·교대 철수(06c7, 06c3), 세력 전선 붕괴 항복(06j2-win).

   1) 탄 구경별 제압(탄착 근접). 공개 실험 자료(미 육군 인간공학연구소·ARI 1970년대 제압 실험, Daniau 2017 정리):
      병사 절반이 '제압됐다'고 느끼는 빗나감 거리 ≈ 5.56mm 3m · 7.62mm 6m · 12.7mm 24m (1칸≈12m → .25 / .5 / 2칸).
      기관포(25~40mm 고폭)는 자료가 없어 12.7mm와 같게 둔다(추정). 큰 탄은 표적 분대를 더 누르고, 탄착 둘레의 다른 분대도 누른다.
   2) 정면 소총 사격으로는 엄폐한 적을 잘 못 죽인다(엄폐 쪽에서 쏠 때만). 소총·기관총이 엄폐 쪽(방향 엄폐 coverOf)에서 쏘면
      명중을 최대 45%까지 깎는다. 측면에서 쏘면 엄폐가 작아 그대로 맞는다. 1.5칸(≈18m) 안 근접 돌격, 폭발물·유탄·곡사는 깎지 않는다.
      제압당한 사수는 덜 맞힌다(제압 1당 −15%). → 정면 화력은 묶는 일, 끝내는 것은 측면·유탄·박격포·전차 고폭탄.
      이 비율은 교범 수치가 아니라 게임 조정값(tools/tac로 전후 비교).
   3) 병사 한계점: 전투 스트레스 반응. 긴장(병사 긴장 m.sz, 없으면 분대 u.stz)이 60을 넘는 동안 '누적 부담'이 쌓이고,
      곁의 전우가 쓰러지면 한꺼번에 오른다. 100이 되면 그 병사는 웅크린 채 쏘지 못한다(분대에 그대로 있음, 화력만 빠짐).
      PHCoE 전방 정신건강 지침(2026.03) BICEPS·PIES: 부대 곁에서(근접) 바로(즉시) 쉬게 하고, 곧 돌아온다고 기대한다(기대).
      그래서 후송하지 않고, 조용해지면 쉬면서 부담이 빠지고(위생병이 있으면 1.5배), 25초 넘게 쉬어 40 밑이면 다시 싸운다.
   4) 소대 한계점(전투력 한계점). 부대 상태 보고에 쓰는 녹·황·적·흑 척도(CALL 97-7: 녹 90%↑, 황 70~89, 적 50~69, 흑 49↓)로
      소대의 싸울 수 있는 인원(편성 대비, 스트레스 반응 병사 뺌)과 탄약을 잰다.
        적(RED): 공격 한계점(FM 3-90 culmination) — 더 나아가지 않고 그 자리에서 진지를 잡고 방어한다. 증원·합류로 황 이상이 되면 다시 공격.
        흑(BLACK): 전투 불능 — 교대 철수(06c3 tacRetreat)로 조직적으로 물러나 적에게서 떨어진 뒤 재편성(30초: 분대 합치기 09i-strag,
                  탄약 보충 05j가 알아서 함). 재편성 뒤 남은 분대 기준으로 다시 재고, 그래도 흑이면 예비로 그 자리를 지킨다.
      재편성 뒤에도 흑이면 12칸 안 우리 거점 경계로 돌린다(없으면 그 자리 예비). 지키는 소대(거점 수비)는 흑이어도 명령 없이 물러나지 않는다.
      사람 임무 소대도 똑같이 알아서 한다(반자동이면 철수 전에 승인을 받는다). 중대·대대 한계점은 06i7-ech(교대·조공 정지), 세력 붕괴는 06j2-win이 맡는다.
   훅: rtShoot(뒤), hitP·harm·tacPlatoon(감싸기), rtTick(뒤). 끄기: SUPH.off=1 (측정용). */
const SUPH={off:0,
  cal:{rifle:'r556',alp:'r556',ew:'r556',dteam:'r556',mg:'r762',sniper:'r762',tank:'r762',hmv:'r50',ifv:'r50',cev:'r50',bmp:'c30',zu:'c30',spaa:'c30',gunship:'c30'},
  R:{r556:.25,r762:.5,r50:2,c30:2},           // 50% 제압 빗나감 거리(칸)
  add:{r556:0,r762:.1,r50:.35,c30:.45},        // 표적 분대에 한 연사마다 더하는 제압(5.56은 05g·06y·05k가 이미 줌)
  spl:{r556:0,r762:.2,r50:.55,c30:.65},        // 탄착 둘레 다른 분대(가운데 기준)
  ff:{k:.45,c0:.2,c1:.7,near:1.5,in:.8},        // 정면 엄폐 명중 감소
  shooter:.15,                                  // 제압 1당 사수 명중 감소
  cs:{on:60,rate:1.8,rec:1,rest:2,med:1.5,man:12,minT:25,back:40,quiet:5},
  st:{g:.9,a:.7,r:.5},am:{r:.4,b:.2},
  reorgT:30,wdMax:60,wdClear:8};
const SUPH_LV=['녹','황','적','흑'];
const suphN=k=>{if(typeof tacN==='function')tacN('h_'+k);};
if(typeof STZ_SAY==='object')Object.assign(STZ_SAY,{
  csr:['손이… 안 멈춰…','더는 못 하겠어…','(웅크린 채 떨고 있다)'],
  rtd:['괜찮아, 다시 쏠 수 있어','정신 차렸어, 간다!'],
  culm:['더는 못 밀어! 여기서 버틴다!','진지 잡아! 탄약 확인해!'],
  blk:['전투 불능! 엄호하며 빠진다!','부상자 챙겨! 교대로 물러나!'],
  reorg:['인원·탄약 보고해!','모여! 다시 편성한다!']});
const suphSay=(u,k)=>{if(u&&typeof stzSay==='function')stzSay(u,k);};
/* ---------- 1) 탄 구경별 제압 ---------- */
function suphShot(a,d){if(SUPH.off||!a||!d)return;const ta=UT[a.type],td=UT[d.type];if(!ta||!td||ta.ind||td.cls!=='inf'||td.fly)return;
  const cal=SUPH.cal[a.type];const ls=a.lastShot;if(!cal||!ls||ls.tgt!==d.id||ls.rocket)return;
  const k=Math.max(1,ls.k||1),hits=ls.hits||0,miss=Math.max(0,k-hits);const dd=Math.hypot(a.x-d.x,a.z-d.z);
  if(hits)suphN((ls.cov||0)>=.3?'hitCov':'hitOpen');
  const R=SUPH.R[cal];const nf=Math.min(1,(R+.3)/(.3+.05*dd));   // 먼 거리일수록 빗나간 탄이 넓게 흩어진다
  const now=G.time||0;
  if(SUPH.add[cal]&&G.units.includes(d)){d.supp=Math.min(3,(d.supp||0)+SUPH.add[cal]*(.5+.5*nf));d._thr=[a.x,a.z,now];}
  const sp=SUPH.spl[cal];if(!sp||!miss)return;const RR=R+.4;
  for(const e of G.units){if(e===d||e.nat===a.nat||UT[e.type].cls!=='inf'||UT[e.type].fly||e.inV||e.tun)continue;const de=Math.hypot(e.x-d.x,e.z-d.z);if(de>=RR)continue;
    e.supp=Math.min(3,(e.supp||0)+sp*(1-de/RR)*nf*miss/k);e._thr=[a.x,a.z,now];suphN('spl');}}
/* ---------- 2) 정면 엄폐·제압된 사수·스트레스 반응 병사 ---------- */
function suphHitP(next,a,d){const h=next(a,d);if(SUPH.off||!h||!h.p||!a||!d)return h;const ta=UT[a.type],td=UT[d.type];if(!ta||!td)return h;
  if(ta.cls==='inf'&&(a.supp||0)>0)h.p*=Math.max(.4,1-SUPH.shooter*Math.min(3,a.supp));
  if(a._csrN>0&&typeof casAble==='function'&&a.ws&&a._men){const n=casAble(a).length;if(n)h.p*=Math.max(.2,1-a._csrN/n);}
  if(td.cls==='inf'&&!td.fly&&!ta.ex&&!ta.ind&&a.type!=='sniper'&&SUPH.cal[a.type]){const F=SUPH.ff;const cov=h.cov||0;
    if(cov>F.c0){const dd=Math.hypot(a.x-d.x,a.z-d.z);const fade=dd>=F.near?1:Math.max(0,(dd-F.in)/(F.near-F.in));
      h.p*=1-F.k*Math.min(1,(cov-F.c0)/(F.c1-F.c0))*fade;}}
  return h;}
/* ---------- 3) 병사 한계점: 전투 스트레스 반응 ---------- */
function suphMed(u){const m=u._men&&u._men[1];const w=u.ws&&u.ws[1];return !!(m&&w&&roleOf(u,1)==='위생병'&&(w.s==='ok'||w.s==='lw')&&!w.y&&!m.csr);}
function suphCsr(u,dt){const M=u._men;if(!M||!u.ws)return;const t=G.time||0;const C=SUPH.cs;
  const quiet=t-(u._hitT??-99)>C.quiet&&(u.supp||0)<.3;const mk=suphMed(u)?C.med:1;let n=0;
  for(const m of M){const w=u.ws[m.i];if(!w||(w.s!=='ok'&&w.s!=='lw')||w.y||m.dead||m.gone){if(m.csr)m.csr=0;continue;}
    const sz=m.sz??u.stz??0;
    if(quiet)m.cs=Math.max(0,(m.cs||0)-dt*(m.csr?C.rest:C.rec)*mk);
    else if(sz>C.on)m.cs=Math.min(100,(m.cs||0)+dt*C.rate*(sz-C.on)/(100-C.on));
    if(!m.csr&&(m.cs||0)>=100&&m.i!==0){m.csr=t;suphN('csr');suphSay(u,'csr');if(u.nat===G.viewer&&typeof casLog==='function')casLog(`${natName(u.nat)} ${UT[u.type].n} 병사 1명 전투 스트레스 반응(웅크림)`);}
    if(m.csr){if(quiet&&t-m.csr>=C.minT&&m.cs<=C.back){m.csr=0;m.cs=Math.min(m.cs,30);suphN('rtd');suphSay(u,'rtd');}
      else{m.rl=Math.max(m.rl||0,.6);if(!m.down)m.pr=Math.max(m.pr||0,.8);n++;}}}
  u._csrN=n;}
/* 곁의 전우가 쓰러지면 부담이 한꺼번에 오른다 + 측정: 사상자를 낸 무기(총탄/폭발) */
const suphDown=u=>{let n=0;if(u.ws)for(const w of u.ws)if(w&&(w.s==='hw'||w.s==='kia'))n++;return n;};
function suphHarm(next,u,amt,by,o){if(!u||!u.ws||!UT[u.type]||UT[u.type].cls!=='inf')return next(u,amt,by,o);
  const n0=suphDown(u);const r=next(u,amt,by,o);const dn=suphDown(u)-n0;
  if(dn>0){suphN((o&&o.kind)==='bullet'?'casB':'casX');
    if(!SUPH.off&&u._men)for(const m of u._men)if(!m.dead&&!m.down)m.cs=Math.min(100,(m.cs||0)+SUPH.cs.man*dn);}
  return r;}
/* ---------- 4) 소대 한계점 ---------- */
function suphLv(f,am){let l=f>=SUPH.st.g?0:f>=SUPH.st.a?1:f>=SUPH.st.r?2:3;if(am!=null){if(am<SUPH.am.b)l=3;else if(am<SUPH.am.r)l=Math.max(l,2);}return l;}
/* 편성 인원 장부: 소대를 떠난(다른 소대로·합치러) 분대는 빼고, 없어진(전멸한) 분대는 0명으로 남긴다 */
function suphRoll(p,M){const R=p._roll||(p._roll={});const ids=new Set(M.map(u=>u.id));
  for(const u of M){const o=R[u.id];if(!o)R[u.id]={a:typeof menBase==='function'?menBase(u):(u._men||[]).length||1,j:0};else o.j=u.jn!=null?1:0;}
  for(const id in R){if(ids.has(+id))continue;const o=R[id];if(o.dead)continue;const u=G.units.find(x=>x.id===+id);
    if(u||o.j)delete R[id];else o.dead=1;}
  let a=0;for(const id in R)a+=R[id].a;return a;}
function suphStat(p,M){const auth=suphRoll(p,M);let able=0,am=0,an=0;
  for(const u of M){const R=p._roll[u.id];able+=u.ws&&u._men&&typeof casAble==='function'?Math.max(0,casAble(u).length-(u._csrN||0)):R?R.a:1;if(u.am!=null&&typeof amFrac==='function'){am+=amFrac(u);an++;}}
  const f=auth?able/auth:1;const A=an?am/an:null;return {lv:suphLv(f,A),f,am:A};}
function suphRep(p,M,s){if(p.human&&typeof msnReport==='function')msnReport(p,s);else if(!G.fog||p.nat===G.viewer)L(`${natName(p.nat)} 소대 ${s}`);}
function suphPlatoon(next,p,K0,objs){if(SUPH.off||p.mode==='recon')return next(p,K0,objs);const M=tacMembers(p);if(!M.length)return next(p,K0,objs);
  const t=G.time||0;const S=suphStat(p,M);const was=p._cs?p._cs.lv:0;p._cs=S;
  const K=K0.filter(k=>M.some(u=>Math.hypot(k.x-u.x,k.z-u.z)<TAC.near));const c=tacCtr(p);
  const pct=Math.round(S.f*100)+'%'+(S.am!=null&&S.am<SUPH.am.r?` · 탄약 ${Math.round(S.am*100)}%`:'');
  // 흑: 전투 불능 → 조직적 철수
  const atk=p.mode!=='defend'&&!p._dep;   // 지키는 소대(거점 수비)는 명령 없이 물러나지 않는다(공황은 05g 사기가 맡음)
  if(S.lv===3&&!p._culm&&atk){
    if(p.human&&p.aut==='semi'&&typeof msnOK==='function'&&!msnOK(p,'retreat')){msnReq(p,'retreat');return next(p,K0,objs);}
    p._culm='wd';p._cuT=t;suphN('black');suphRep(p,M,`전투력 흑(${pct}) — 전투 불능, 교대로 철수 후 재편성`);suphSay(M[0],'blk');}
  // 적: 공격 한계점 → 그 자리 방어
  else if(S.lv===2&&!p._culm&&p.mode==='attack'){p._culm='hold';p._cuT=t;p._cuPt=c;suphN('red');suphRep(p,M,`전투력 적(${pct}) — 공격 한계점, 현 위치 방어 전환`);suphSay(M[0],'culm');}
  // 회복: 증원·합류로 황 이상
  else if(S.lv<=1&&(p._culm==='hold'||p._culm==='rsv')){p._culm=null;suphN('resume');suphRep(p,M,`전투력 ${SUPH_LV[S.lv]}(${pct}) 회복 — 임무 재개`);}
  else if(S.lv===3&&p._culm==='hold'){p._culm='wd';p._cuT=t;suphN('black');suphRep(p,M,`전투력 흑(${pct}) — 전투 불능, 철수`);suphSay(M[0],'blk');}
  if(was!==S.lv)p._lvT=t;
  if(p._culm==='wd'){
    const near=K.some(k=>c&&Math.hypot(k.x-c[0],k.z-c[1])<TAC.near*.6);
    if((!near&&t-p._cuT>SUPH.wdClear&&M.every(tacIdle))||t-p._cuT>SUPH.wdMax){p._culm='reorg';p._cuT=t;p._cuPt=tacCtr(p);suphN('reorg');suphRep(p,M,'철수 완료, 재편성 중');suphSay(M[0],'reorg');}
    else{tacRetreat(p,M,K.length?K:K0,objs);return;}}
  if(p._culm==='reorg'){
    const hot=K.some(k=>c&&Math.hypot(k.x-c[0],k.z-c[1])<8);
    if(hot)return suphDefend(next,p,K0,objs);
    tacHold(p,M,K,objs);
    if(t-p._cuT>=SUPH.reorgT&&M.every(u=>t-(u._hitT??-99)>SUPH.cs.quiet)){p._roll=null;const S2=suphStat(p,M);p._cs=S2;
      if(S2.lv===3){const o=suphGarrison(p);
        if(o){p.mode='defend';p.obj=[o.r,o.c];p.pt=null;p._dep=1;p._culm=null;suphN('garrison');suphRep(p,M,`재편성 끝, 전투력 흑(${Math.round(S2.f*100)}%) — 후방 거점 ${o.name||''} 경계로 전환`);}
        else{p._culm='rsv';p._cuPt=tacCtr(p);suphRep(p,M,`재편성 끝, 전투력 흑(${Math.round(S2.f*100)}%) — 예비로 현 위치 경계`);}}
      else if(S2.lv===2&&p.mode==='attack'){p._culm='hold';p._cuPt=tacCtr(p);suphRep(p,M,`재편성 끝, 전투력 적(${Math.round(S2.f*100)}%) — 현 위치 방어`);}
      else{p._culm=null;suphRep(p,M,`재편성 끝, 전투력 ${SUPH_LV[S2.lv]}(${Math.round(S2.f*100)}%) — 임무 재개`);}
      p.st='regroup';p.stT=t;}
    return;}
  if(p._culm==='hold'||p._culm==='rsv'){if(!K.length){tacHold(p,M,K,objs);return;}return suphDefend(next,p,K0,objs);}
  return next(p,K0,objs);}
/* 흑으로 남은 소대가 맡을 일: 가까운(12칸) 우리 거점 경계(다른 소대가 지키지 않는 곳 먼저) */
function suphGarrison(p){const c=tacCtr(p);if(!c||!G.objs)return null;let best=null,bs=1e9;
  for(const o of G.objs){const x=G.map[o.r]&&G.map[o.r][o.c];if(!x||x.owner!==p.nat)continue;const d=Math.hypot(o.c+.5-c[0],o.r+.5-c[1]);if(d>12)continue;
    const held=tacPl().some(q=>q!==p&&q.nat===p.nat&&q.mode==='defend'&&q.obj&&q.obj[0]===o.r&&q.obj[1]===o.c);const s=d+(held?8:0);if(s<bs){bs=s;best=o;}}
  return best;}
/* 한계점에 이른 소대의 교전: 돌격하지 않고 잡은 자리에서 쏜다(방어 소대처럼 3.2칸 안) */
function suphDefend(next,p,K0,objs){const m0=p.mode,pt0=p.pt;p.mode='defend';if(p._cuPt)p.pt=p._cuPt;
  try{return next(p,K0,objs);}finally{p.mode=m0;p.pt=pt0;if(p.st==='assault')p.st='contact';}}
/* ---------- 엔진에 끼우기(훅) ---------- */
regHook('rtShoot',698,'supp-cal',suphShot);
regWrap('hitP',698,'fix-flank',suphHitP);
regWrap('harm',698,'csr-loss',suphHarm);
regWrap('tacPlatoon',698,'culmination',suphPlatoon);
regHook('rtTick',698,'csr',function(dt){if(SUPH.off||!G||G.over||!G.units)return;const t=G.time||0;if((G._csT??-1)>t)return;const step=t-(G._csL??t-.5);G._csT=t+.5;G._csL=t;
  for(const u of G.units)if(u._men&&u.ws&&typeof stzInf==='function'&&stzInf(u))suphCsr(u,Math.min(1,Math.max(.05,step)));});
/* 화면·설명용: 소대 상태 글자 */
function suphPlTag(u){const p=u&&u.pl&&typeof tacPl==='function'?tacPl().find(q=>q.id===u.pl):null;if(!p||!p._cs)return '';
  const cu={hold:'방어',wd:'철수',reorg:'재편성',rsv:'예비'}[p._culm]||'';return `소대 ${SUPH_LV[p._cs.lv]}${cu?'·'+cu:''}`;}
