/* ===================== RECON: 지친 소대 통합 재건 (2026-12-18, 가만히 선 보병 줄이기 2차) =====================
   잰 것(main 4bc8252, AI끼리 m 16판 SEED 4000, tools/idle.mjs·idlewhy.mjs): 노는 보병 6.1% 가운데 절반 남짓(약 3.5%p)이
   전투력이 깎인 소대(06c8-supp)였다.
     - 적(赤) '공격 한계점 → 현 위치 방어'(_culm hold): 둘레에 적이 30칸 넘게 없는데도 증원이 올 때까지 끝까지 섰다.
       편성 장부(_roll)에 전멸한 분대가 0명으로 남아 있어, 남은 분대가 멀쩡해도 전투력이 적으로 묶였다.
     - 흑(黑) 뒤 '후방 거점 경계'(_dep)·'예비로 현 위치 경계'(_culm rsv): 06zc·06zo·06zq의 통합은 가까운(14~40칸) '자리 남은 공격 소대'만 찾아,
       지친 소대끼리는 합치지 못하고 분대 하나만 남으면(06zc는 둘 이상일 때만) 끝까지 섰다.
   교범(ATP 3-21.8 2024 재편성: 교차 보충·분대 재편; FM 4-0 재건: 지친 부대들을 묶어 임무 가능한 복합 부대로)대로,
   AI·부관 소대가 지친 채 RCN.wait초 넘게 조용하면(둘레 RCN.quiet칸에 아는 적 없음, RCN.hit초 동안 맞거나 쏘지 않음):
     1) 재편성: 장부를 지금 분대로 다시 쓴다(흑 소대가 재편성 끝에 하던 것과 같다). 황 이상이면 임무 재개.
     2) 통합: 그래도 지쳐 있으면 RCN.far칸 안에서 합칠 짝을 찾는다 — 지친 소대끼리 먼저(둘이 합쳐 하나의 소대),
        아니면 합쳐도 황 이상으로 남는 우리 공격 소대. 작은 쪽이 큰 쪽으로 가고, 합친 소대의 장부를 새로 써서
        황 이상이면 공격(다음 목표는 06i-plan이 고름), 적이면 현 위치 방어, 흑이면 예비 경계로 둔다.
   사람이 만든 소대, 정찰 소대, 계획 방어(_pd)는 건드리지 않는다. 끄기: RCN.off=1 (tools/tac.mjs L_OFF=rc). */
const RCN={off:0,wait:45,quiet:10,hit:15,far:60,every:5,bonus:15,back:4,fT:30};
const rcN=(k,n)=>{if(typeof tacN==='function')tacN('rc_'+k,n);};
function rcTired(p){return !!(p._dep||p._culm==='rsv'||p._culm==='hold');}
function rcOk(q){return !q.human&&q.mode!=='recon'&&!q._pd&&aiRun(q.nat);}
function rcQuiet(p,M,t){const c=tacCtr(p);if(!c)return false;if(tacKnown(p.nat).some(k=>Math.hypot(k.x-c[0],k.z-c[1])<RCN.quiet))return false;
  return M.every(u=>t-(u._hitT??-99)>RCN.hit&&t-(u.firedT??-99)>RCN.hit&&!u.brk);}
/* 장부를 지금 분대로 다시 쓴 전투력(소대는 건드리지 않음) */
function rcLv(M){return suphStat({},M);}
/* 소대를 전투력에 맞는 임무로 둔다 */
function rcSet(p,M,S,t){p._roll=null;p._cs=suphStat(p,M);p._rcT0=null;
  if(S.lv<=1){const was=rcTired(p);p._culm=null;p._dep=0;if(p.mode==='defend'||was){p.mode='attack';p.obj=null;p.pt=null;p.objT=-99;}
    p.st='move';p.stT=t;p.roles=null;for(const u of M){u.tk={role:'move',at:t};u.hold=false;}return 'go';}
  if(S.lv===2){p._dep=0;p._culm='hold';if(p.mode==='defend'){p.mode='attack';p.obj=null;p.pt=null;}p._cuPt=tacCtr(p);return 'hold';}
  if(!p._dep)p._culm='rsv';p._cuPt=tacCtr(p);return 'rsv';}
function rcMerge(p,M,t){const c=tacCtr(p);if(!c)return false;let best=null,bs=RCN.far;
  for(const q of tacPl()){if(q===p||q.nat!==p.nat||!rcOk(q))continue;if(q.st==='retreat'||q._culm==='wd'||q._culm==='reorg')continue;
    const tired=rcTired(q);if(!tired&&q.mode!=='attack')continue;   // 성한 소대는 공격 소대에만 붙는다(거점 경계는 06zo가 푼다)
    const Q=tacMembers(q);if(!Q.length||Q.length+M.length>TAC.size+1)continue;
    const qc=tacCtr(q);const d=qc?Math.hypot(qc[0]-c[0],qc[1]-c[1]):1e9;if(d>RCN.far)continue;
    const S=rcLv([...Q,...M]);
    if(!tired){// 성한 공격 소대: 합쳐도 황 이상이어야 받는다(지친 분대를 받아 같이 멈추지 않게)
      const R2=JSON.parse(JSON.stringify(q._roll||{}));if(suphStat({_roll:R2},[...Q,...M]).lv>1)continue;}
    else if(S.lv>=3&&rcLv(Q).lv<3&&rcLv(M).lv<3)continue;   // 둘이 합쳐 흑으로 떨어지면 합치지 않는다
    const s=d-(tired?RCN.bonus:0)-(S.lv<=1?RCN.bonus:0);if(s<bs){bs=s;best={q,Q,S,tired};}}
  if(!best)return false;
  let {q:r,Q:RM}=best;let g=p,GM=M;
  if(best.tired&&RM.length<M.length){g=r;GM=RM;r=p;RM=M;}   // 작은 쪽이 큰 쪽으로
  const rc=tacCtr(r)||c;
  for(const u of GM){g.mem=g.mem.filter(id=>id!==u.id);r.mem.push(u.id);u.pl=r.id;u.tk={role:'move',at:t};u.hold=false;}
  const all=tacMembers(r);
  if(best.tired){const k=rcSet(r,all,rcLv(all),t);
    // 지키며 기다리는 소대(tacHold)는 제자리만 고르므로, 넘어간 분대는 받는 소대 곁까지 직접 걷는다
    if(k!=='go')for(const u of GM){const s=tacSpot(u,rc[0],rc[1],[0,.6,1.2,1.8,2.5],(x,z)=>-Math.hypot(x-rc[0],z-rc[1]));if(s)tacGo(u,s[0],s[1],'move');}
    rcN('pair',GM.length);if(typeof planLog==='function')planLog(r.nat,`지친 소대 둘을 하나로 통합(분대 ${all.length}개) — ${k==='go'?'임무 재개':k==='hold'?'현 위치 방어':'예비 경계'}`);}
  else{rcN('join',GM.length);if(typeof planLog==='function')planLog(r.nat,`지친 소대의 분대 ${GM.length}개를 공격 소대로 보충`);}
  g._rcT0=null;return true;}
function rcPlatoon(p,t){if(RCN.off||!rcOk(p))return;if(!rcTired(p)){p._rcT0=null;return;}
  if((p._rcT||-99)>t)return;p._rcT=t+RCN.every;
  const M=tacMembers(p);if(!M.length)return;
  if(!rcQuiet(p,M,t)){p._rcT0=null;return;}
  if(p._rcT0==null){p._rcT0=t;return;}if(t-p._rcT0<RCN.wait)return;
  // 1) 재편성: 지금 분대로 장부를 다시 쓴다
  const S=rcLv(M);if(S.lv<=1){const k=rcSet(p,M,S,t);rcN('reorg',M.length);
    if(typeof planLog==='function')planLog(p.nat,`재편성으로 전투력 ${SUPH_LV[S.lv]}(${Math.round(S.f*100)}%) 회복 — 임무 재개`);return k;}
  // 2) 통합
  if(rcMerge(p,M,t))return;
  // 3) 적 소대는 예비로 추진: 가까운 공격 소대 뒤로 따라가 지킨다
  if(p._culm==='hold'&&rcFollow(p,M,t))return;
  p._rcT=t+RCN.every*2;}
/* 후속·지원(FM 3-90 follow and support): 합칠 곳이 없는 적 소대는 가장 가까운 성한 공격 소대의 RCN.back칸 뒤(우리 쪽)로 옮겨
   그 자리를 지킨다(현 위치 방어 그대로 — 돌격은 하지 않고, 적이 오면 06c8 suphDefend로 쏜다). */
function rcFollow(p,M,t){if((p._rcFT??-99)>t)return false;p._rcFT=t+RCN.fT;const c=tacCtr(p);if(!c)return false;
  let q=null,bd=RCN.far;for(const o of tacPl()){if(o===p||o.nat!==p.nat||!rcOk(o)||o.mode!=='attack'||o._culm||o._dep||o.st==='retreat'||o.st==='regroup')continue;
    const oc=tacCtr(o);if(!oc)continue;const d=Math.hypot(oc[0]-c[0],oc[1]-c[1]);if(d<bd){bd=d;q=oc;}}
  if(!q||bd<RCN.back+2)return false;
  const k=RCN.back/bd,gx=q[0]+(c[0]-q[0])*k,gz=q[1]+(c[1]-q[1])*k;let n=0;
  for(const u of M){const s=tacSpot(u,gx,gz,[0,.6,1.2,1.8,2.5],(x,z)=>coverAt(x,z,'inf',[])*2-Math.hypot(x-gx,z-gz));if(s&&tacGo(u,s[0],s[1],'move'))n++;}
  if(!n)return false;p._cuPt=[gx,gz];rcN('follow',n);
  if(typeof planLog==='function')planLog(p.nat,`전투력 적 소대를 공격 소대 뒤 예비로 추진(후속·지원)`);return true;}
regWrap('tacPlatoon',6998,'recon',function(next,p,K,objs){try{if(tacPl().includes(p))rcPlatoon(p,G.time||0);}catch(e){hookErr('tacPlatoon','recon',e);}
  return next(p,K,objs);});
