/* ===================== 06zz-human-ai: 13대 인간형 인지 전술 AI 엔진 (Full Cognitive Suite) =====================
   1)  멘탈 맵 & 위협 히트맵 (G._humHeat / G._humLkp): 피격·제압 구역을 킬존으로 학습해 플랜 B 우회
   2)  지형 기반 사선 끊기 (Breaking Contact / LOS-Break): 건물·연막 차폐 + 경로 노출 평가로 사각지대 이탈
   3)  3지선다 유틸리티 저울질 (Fight / Assault / Break Contact): 체력·제압·엄폐·아군 지원·사선 차단 종합 판단
   4)  매복 사격 군기 (Ambush Fire Discipline): 엄폐 상태에서 적이 개활지/치명 사거리 진입 시 일제 사격
   5)  2차 사고 선제 진지 변환 (Shoot-and-Scoot): 저격·대전차·박격포 발포 후 반격 전 선제 이동
   6)  제병협동 시가지 공포 (Urban Armor Caution): 아군 보병 호위 없이 밀집 시가지 골목 단독 진입 거부
   7)  협동 측면 우회 & 터널 시야 활용: 아군 정면 교전 시 위협 히트맵 저위험 90도 측면 우회
   8)  전투 호흡(Consolidation) & 포격 회피(Shell Dodge) & 명령 중재(Order Arbitration)
   9)  양동 & 유인 기만 (Feint & Bait): 전위 1분대가 정면 시선·사격 유도 후 아군 화력 사계로 유인 후퇴, 타 분대 반대 측면 동시 기동
   10) 침묵·공백 추론 (Negative Intelligence): 미정찰 시가지 교차로/킬존 진입 전 정찰조 선행 투입(recon-probe)
   11) 시가전 3차원 수직 경계 & 거점 건물 파괴(Breach-Fire): 고층 건물 적 농성 시 보병 소모 대신 전차/공병/포병으로 건물 직접 타격
   12) 임무형 지휘 (Commander's Intent): 목표 경로가 붕괴·차단돼도 원래 의도(섹터 제압/도로 차단)를 유지해 인접 사계로 자율 전환
   13) 신병/베테랑 인지 편향 & 소진점 전환 (Cognitive Bias & Culmination): 숙련도별 반응·회복 차등 + 손실 임계 시 방어선 재정비 */
const HUM={
  tickIv:0.35,
  shellR:1.85,
  coverSupp:0.35,
  smokeSupp:0.62,
  smokeCd:42,
  retreatHp:0.32,
  flankR:8.0,
  idleMax:4.2,
  scootCd:18,
  urbanInfR:3.2,
  consolidateT:5.0,
  heatDecay:60,
  feintCd:28,
  culminateHp:0.48,
  culminateLoss:3,
  revT:6,
  revA:2.2
};

function humStat(k){
  if(!G)return;
  G._humStats=G._humStats||{};
  G._humStats[k]=(G._humStats[k]||0)+1;
}

function humCombatUnit(u){
  const t=UT[u.type];
  if(!t||t.fly||t.ind||t.logi||t.c2||t.kami)return false;
  if(u.type==='amb'||u.type==='sup'||u.type==='rec')return false;
  if(u.post||u.cqb||u.climb||u.towBy!=null)return false;
  return t.cls==='inf'||t.cls==='veh';
}

function humIsAiControlled(u){
  if(!G||!G.nats||!G.nats[u.nat])return false;
  if(typeof aiRun==='function')return !!aiRun(u.nat);
  const N2=G.nats[u.nat];
  return N2.ai||N2.auto;
}

/* ---------- 1) 멘탈 맵 & 위협 히트맵 ---------- */
function humHeatMap(nat){
  G._humHeat=G._humHeat||{};
  return G._humHeat[nat]||(G._humHeat[nat]=new Map());
}

function humAddHeat(nat,x,z,amt,t){
  const hm=humHeatMap(nat);
  const r0=Math.floor(z),c0=Math.floor(x);
  for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){
    const r=r0+dr,c=c0+dc;
    if(!inb(r,c))continue;
    const k=key(r,c),w=(dr===0&&dc===0)?amt:amt*0.45;
    const cur=hm.get(k);
    const prev=cur?cur.v*Math.exp(-(t-cur.t)/HUM.heatDecay):0;
    hm.set(k,{v:Math.min(12,prev+w),t});
  }
}

function humHeatAt(nat,x,z,t){
  const hm=humHeatMap(nat);
  const cur=hm.get(key(Math.floor(z),Math.floor(x)));
  if(!cur)return 0;
  const v=cur.v*Math.exp(-(t-cur.t)/HUM.heatDecay);
  return v<0.05?0:v;
}

function humUpdateLkp(nat,enemies,t){
  G._humLkp=G._humLkp||{};
  const m=G._humLkp[nat]||(G._humLkp[nat]=new Map());
  for(const e of enemies)m.set(e.id,{x:e.x,z:e.z,t,type:e.type});
  for(const [id,rec] of m)if(t-rec.t>35)m.delete(id);
}

/* ---------- 10) 정찰 기억 (Negative Intelligence: 침묵 구역 탐지) ---------- */
function humScoutMap(nat){
  G._humScout=G._humScout||{};
  return G._humScout[nat]||(G._humScout[nat]=new Map());
}

function humMarkScouted(u,t){
  const sm=humScoutMap(u.nat);
  const r0=Math.floor(u.z),c0=Math.floor(u.x);
  for(let dr=-2;dr<=2;dr++)for(let dc=-2;dc<=2;dc++){
    const r=r0+dr,c=c0+dc;
    if(inb(r,c))sm.set(key(r,c),t);
  }
}

function humIsSilentKillzone(nat,r,c,t){
  if(!inb(r,c))return false;
  const tile=G.map[r][c];
  if(!tile||(tile.t!=='road'&&tile.t!=='plaza'))return false;
  let bldg=0;
  for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){
    if(inb(r+dr,c+dc)&&G.map[r+dr][c+dc].t==='bldg')bldg++;
  }
  if(bldg<2)return false;
  const last=humScoutMap(nat).get(key(r,c))??-99;
  return (t-last)>22;
}

/* ---------- 2) 지형 기반 사선 끊기 (LOS-Break & Path Exposure) ---------- */
function humLosBlocked(ax,az,bx,bz){
  const dx=bx-ax,dz=bz-az,d=Math.hypot(dx,dz);
  if(d<0.4)return false;
  const steps=Math.max(2,Math.ceil(d/0.45));
  for(let i=1;i<steps;i++){
    const k=i/steps,px=ax+dx*k,pz=az+dz*k;
    const r=Math.floor(pz),c=Math.floor(px);
    if(!inb(r,c))continue;
    const tile=G.map[r][c];
    if(tile&&(tile.t==='bldg'||tile.smoke>0))return true;
  }
  return false;
}

function humFindLosBreak(u,ex,ez,maxR,t){
  const cls=UT[u.type].cls;
  const objs=typeof coverObjs==='function'?coverObjs(u):null;
  let best=null,bs=-1e9;
  const r0=Math.floor(u.z),c0i=Math.floor(u.x),rad=Math.ceil(maxR);
  for(let r=r0-rad;r<=r0+rad;r++){
    for(let c=c0i-rad;c<=c0i+rad;c++){
      if(!inb(r,c))continue;
      const px=c+0.5,pz=r+0.5;
      const d=Math.hypot(px-u.x,pz-u.z);
      if(d<0.45||d>maxR)continue;
      if(!walkable(u,px,pz))continue;
      const tile=G.map[r][c];
      if(!tile||mcost(u.type,tile)>=Infinity)continue;
      const cov=typeof coverAt==='function'?coverAt(px,pz,cls,objs):0;
      const blocked=(ex!=null&&ez!=null)?humLosBlocked(ex,ez,px,pz):false;
      const midX=(u.x+px)*0.5,midZ=(u.z+pz)*0.5;
      const midCov=typeof coverAt==='function'?coverAt(midX,midZ,cls,objs):0;
      const exposure=(ex!=null&&ez!=null&&!humLosBlocked(ex,ez,midX,midZ)&&midCov<0.25)?1.0:0.0;
      const heat=humHeatAt(u.nat,px,pz,t);
      let sc=(blocked?3.0:0)+cov*2.2+(cls==='inf'&&tile.t==='bldg'?0.8:0)+(tile.smoke>0?1.1:0)-d*0.35-heat*0.65-exposure*1.1;
      if(ex!=null&&ez!=null&&Math.hypot(px-ex,pz-ez)>Math.hypot(u.x-ex,u.z-ez))sc+=0.45;
      if(sc>bs){bs=sc;best=[px,pz,blocked];}
    }
  }
  if(!best||bs<0.4)return null;
  const snapped=typeof coverSnap==='function'?coverSnap(u,best[0],best[1]):[best[0],best[1]];
  return [snapped[0],snapped[1],best[2]];
}

/* 되돌리기 막기(2026-12-12): 이 파일의 기동은 짧게(2~4초) 잠그고 끝나면 다시 고른다. 고를 때마다 엄폐 자리 점수가 조금씩 달라
   방금 간 쪽의 반대로 돌아가는 일이 잦았다(AI끼리 8판 평균 목적지 뒤집힘 281번 중 157번이 이 파일). 방금(HUM.revT초) 이 파일이 보낸
   방향과 거의 반대(HUM.revA 라디안 넘게)인 1칸 넘는 기동은 하지 않는다. 사람 눈에 '갔다가 바로 돌아오는' 모습이 사라진다. */
function humReverses(u,tx,tz,t){
  const L=u._humLast;if(!L||t-L.t>HUM.revT)return false;
  if(Math.hypot(tx-u.x,tz-u.z)<=1)return false;
  const a1=Math.atan2(L.z-u.z,L.x-u.x),a2=Math.atan2(tz-u.z,tx-u.x);
  if(Math.hypot(L.x-u.x,L.z-u.z)<.3){const b=Math.atan2(u.z-L.z0,u.x-L.x0);return Math.abs(Math.atan2(Math.sin(a2-b),Math.cos(a2-b)))>HUM.revA;}   // 도착했으면 온 방향의 반대로 되돌아가는지
  return Math.abs(Math.atan2(Math.sin(a1-a2),Math.cos(a1-a2)))>HUM.revA;}
function humLockMove(u,tx,tz,state,dur){
  const t=G.time||0;
  // 다른 두뇌가 이미 맡은 부대는 포탄 피하기만 한다(2026-12-12). 소대 전술(06c: u.pl·u.tk)·호위(06g2: u.esc)·낙오 합류(09i: u.jn)가
  // 같은 부대를 맡으면 이 파일의 엄폐·측면·전진 기동과 번갈아 길을 덮어써 앞뒤로 흔들렸다(뒤집힘 추적: tacGo·strGo·escFollow).
  if(state!=='dodge'&&(u.esc||u.jn!=null||(u.pl!=null&&u.tk))){humStat('defer');return false;}
  if(humReverses(u,tx,tz,t)){humStat('no-reverse');return false;}
  const p=pathPts(u,tx,tz);
  if(!p||!p.length)return false;
  // 포탄 피하기는 생존 반사, 나머지 엄폐·측면·전진 기동은 소대 전술 단계로 중재기(02c2-want)에 낸다
  if(!want(u,state==='dodge'?'reflex':'tac','hum-'+state,p))return false;
  u._humLast={x:tx,z:tz,x0:u.x,z0:u.z,t};
  u._humState=state;
  u._humLock=t+dur;
  humStat(state);
  return true;
}

/* ---------- 6) 제병협동 시가지 공포 ---------- */
function humUrbanDense(r,c){
  let b=0;
  for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){
    if(inb(r+dr,c+dc)&&G.map[r+dr][c+dc].t==='bldg')b++;
  }
  return b>=3;
}

function humCheckUrbanArmor(u,t){
  if(u.type!=='tank'&&u.type!=='ifv')return false;
  if(!u.path||!u.path.length)return false;
  const nxt=u.path[Math.min(2,u.path.length-1)];
  if(!humUrbanDense(Math.floor(nxt[1]),Math.floor(nxt[0])))return false;
  const hasInf=G.units.some(a=>a!==u&&a.nat===u.nat&&UT[a.type]&&UT[a.type].cls==='inf'&&Math.hypot(a.x-u.x,a.z-u.z)<=HUM.urbanInfR);
  if(hasInf)return false;
  if(!want(u,'tac','hum-urban-caution',[]))return false;
  u._humState='urban-caution';
  u._humLock=t+3.5;
  humStat('urban-caution');
  return true;
}

/* ---------- 5) 2차 사고: 선제 진지 변환 (Shoot-and-Scoot) ---------- */
function humCheckScoot(u,nearE,t){
  if(u.type!=='sniper'&&u.type!=='at'&&u.type!=='atgm'&&u.type!=='mortar')return false;
  if((u._humScootCd||0)>t)return false;
  if(u._humLastFire==null||t-u._humLastFire>3.0)return false;
  const ex=nearE?nearE.x:null,ez=nearE?nearE.z:null;
  const pos=humFindLosBreak(u,ex,ez,3.8,t);
  if(!pos)return false;
  u._humScootCd=t+HUM.scootCd;
  u._humLastFire=null;
  return humLockMove(u,pos[0],pos[1],'scoot',3.5);
}

/* ---------- 9) 양동 & 유인 기만 (Feint & Bait) + 11) 거점 건물 파괴(Breach-Fire) + 13) 소진점(Culmination) ---------- */
function humNationThink(nat,t,enemies){
  if(!G.nats||!G.nats[nat])return;
  const N2=G.nats[nat];
  if(typeof aiRun==='function'&&!aiRun(nat))return;
  const mine=G.units.filter(u=>u.nat===nat&&humCombatUnit(u));
  if(!mine.length)return;

  // 13) 소진점(Culmination) 판단: 평균 체력 48% 미만 또는 최근 45초 내 손실 3부대 이상
  const hist=N2._humLossH||(N2._humLossH=[]);
  const curLoss=N2.losses||0;
  if(!hist.length||hist[hist.length-1][1]!==curLoss)hist.push([t,curLoss]);
  while(hist.length>1&&t-hist[0][0]>45)hist.shift();
  const recentLoss=curLoss-(hist[0]?hist[0][1]:curLoss);
  const avgHp=mine.reduce((a,u)=>a+u.hp/hpMax(u),0)/mine.length;
  N2._humCulminated=(avgHp<HUM.culminateHp||recentLoss>=HUM.culminateLoss);

  if(!enemies.length)return;

  // 11) 거점 건물 직접 파괴 (Anti-Strongpoint Breach-Fire): 건물 안에 농성 중인 적 보병을 전차/공병/포병으로 직접 타격
  const dugIn=enemies.find(e=>UT[e.type].cls==='inf'&&inb(e.r,e.c)&&G.map[e.r][e.c].t==='bldg');
  if(dugIn){
    const heavy=mine.find(u=>(u.type==='tank'||u.type==='ifv'||u.type==='eng')&&u.tgtTile==null&&typeof canHitTile==='function'&&canHitTile(u,dugIn.r,dugIn.c));
    if(heavy&&typeof orderBldg==='function'){
      orderBldg(heavy,dugIn.r,dugIn.c);
      heavy._humState='breach-fire';
      heavy._humLock=t+4.0;
      humStat('breach-fire');
    }else if(typeof canSupport==='function'&&canSupport(nat,'arty',dugIn.r,dugIn.c)&&typeof support==='function'){
      if(support(nat,'arty',dugIn.r,dugIn.c))humStat('breach-fire');
    }
  }

  // 9) 양동 & 유인 기만 (Feint & Bait): 전투 부대 4개 이상, 쿨다운 만료 시
  if(!N2._humCulminated&&mine.length>=4&&(N2._humFeintCd||0)<=t){
    const target=enemies[0];
    const sorted=mine.slice().sort((a,b)=>Math.hypot(a.x-target.x,a.z-target.z)-Math.hypot(b.x-target.x,b.z-target.z));
    const baiter=sorted[0];
    const flanker=sorted.find(u=>u!==baiter&&(u.supp||0)<0.2&&UT[u.type].cls==='inf');
    const overwatch=sorted.find(u=>u!==baiter&&u!==flanker&&(u.type==='mg'||u.type==='tank'||u.type==='ifv'||u.type==='at'));
    if(baiter&&flanker&&Math.hypot(baiter.x-target.x,baiter.z-target.z)<=9){
      N2._humFeintCd=t+HUM.feintCd;
      // 유인조: 아군 화력(overwatch) 쪽으로 2.4칸 거짓 후퇴(유인)
      const ox=overwatch?overwatch.x:(baiter.x-(target.x-baiter.x)*0.4);
      const oz=overwatch?overwatch.z:(baiter.z-(target.z-baiter.z)*0.4);
      const angB=Math.atan2(oz-baiter.z,ox-baiter.x);
      const bx=Math.min(N-0.6,Math.max(0.6,baiter.x+Math.cos(angB)*2.4));
      const bz=Math.min(N-0.6,Math.max(0.6,baiter.z+Math.sin(angB)*2.4));
      if(walkable(baiter,bx,bz))humLockMove(baiter,bx,bz,'feint-bait',3.8);
      // 측면 주공조: 적 반대편 100도 각도로 동시 우회
      const angF=Math.atan2(target.z-flanker.z,target.x-flanker.x);
      const side=((target.id%2)?1:-1)*Math.PI*0.52;
      const fx=Math.min(N-0.6,Math.max(0.6,target.x-Math.cos(angF+side)*3.2));
      const fz=Math.min(N-0.6,Math.max(0.6,target.z-Math.sin(angF+side)*3.2));
      if(walkable(flanker,fx,fz)){
        const sn=typeof coverSnap==='function'?coverSnap(flanker,fx,fz):[fx,fz];
        humLockMove(flanker,sn[0],sn[1],'feint-flank',4.5);
      }
    }
  }
}

/* ---------- 핵심 분대 인지 반응 루프 ---------- */
function humReflexUnit(u,t,enemies){
  if(!humCombatUnit(u))return;
  if(u.vd&&u.vd.mob)return;
  if(typeof pinned==='function'&&pinned(u))return;

  humMarkScouted(u,t);
  // 교차로 앞에서 살핀 뒤(recon-probe 2.5초)엔 가던 길을 그대로 다시 간다. 예전엔 길을 지운 채 다음 AI 판단(몇 초 뒤)까지 서 있어
  // 교차로마다 3~6초씩 멎었다(점검 5차: 첫 교전 61→124초). 그사이 다른 명령을 받았으면 되살리지 않는다.
  if(u._humResume&&(u._humLock||0)<=t){const R=u._humResume;u._humResume=null;if(!(u.path&&u.path.length)&&R.tgt===u.tgt&&R.dest===u.dest&&!u.hold&&t-R.t<8&&humIsAiControlled(u))want(u,'tac','hum-resume',R.p);}

  // 피격/제압 히트맵 학습
  const supp=u.supp||0;
  const rank=u.rank||0;
  const prevHp=u._humPrevHp??u.hp;
  if(u.hp<prevHp){
    humAddHeat(u.nat,u.x,u.z,2.0,t);
    u._humHitT=t;
  }else if(supp>=0.45&&(u._humPrevSupp||0)<0.45){
    humAddHeat(u.nat,u.x,u.z,1.1,t);
  }
  u._humPrevHp=u.hp;
  u._humPrevSupp=supp;

  // 13) 베테랑 빠른 제압 회복 & 신병 피격 주저함(Friction)
  if(rank>=2&&supp>0.05)u.supp=Math.max(0,u.supp*0.92);

  // 사람이 지휘하는 부대는 여기서 경로를 덮어쓰지 않는다(포탄 피하기는 05zc-cover가 명령을 지키며 한다).
  // 예전엔 이 검사가 포탄 회피 뒤에 있어서, 사람이 내린 이동 명령이 근처 포탄 하나에 통째로 사라졌다.
  if(!humIsAiControlled(u))return;

  // 신병이 막 피격당하면 1.2초간 움츠림. 예전엔 이 검사가 위 사람 부대 검사보다 앞에 있어서
  // 사람이 내린 이동 명령까지 첫 점 하나로 잘라 먹었다(사람 부대는 여기 오지 않는다).
  if(rank===0&&u._humHitT!=null&&t-u._humHitT<1.2&&supp>=0.25){
    if(u.path&&u.path.length>2&&u._humState!=='dodge'&&u._humState!=='los-break')want(u,'tac','hum-flinch',u.path.slice(0,1));
  }

  // 1) 포격 탄착 회피 (본능적 생존 반응)
  if(G.shells&&G.shells.length&&!(u._humState==='dodge'&&(u._humLock||0)>t)){
    for(const s of G.shells){
      if(s.t0>t+0.5)continue;
      const dx=u.x-s.x1,dz=u.z-s.z1,d=Math.hypot(dx,dz);
      if(d<HUM.shellR){
        // 탄착점에서 바깥쪽(정반대·좌우 직각) 가운데, 가던 쪽에 가까운 방향으로 피한다: 피한 뒤 원래 길로 돌아오며 뒤로 돌지 않게
        const ang=d>0.05?Math.atan2(dz,dx):Math.random()*6.283;
        const pe=u.path&&u.path.length?u.path[u.path.length-1]:null,hd=pe?Math.atan2(pe[1]-u.z,pe[0]-u.x):null;
        const cand=[ang,ang+Math.PI/2,ang-Math.PI/2].map(a=>[a,hd==null?(a===ang?1:0):Math.cos(a-hd)]).sort((x,y)=>y[1]-x[1]);
        let ok=false;
        for(const [a] of cand){
          const ex=Math.min(N-0.4,Math.max(0.4,u.x+Math.cos(a)*2.4));
          const ez=Math.min(N-0.4,Math.max(0.4,u.z+Math.sin(a)*2.4));
          if(Math.hypot(ex-s.x1,ez-s.z1)<HUM.shellR)continue;
          if(walkable(u,ex,ez)&&humLockMove(u,ex,ez,'dodge',2.2)){ok=true;break;}
        }
        if(ok)return;
      }
    }
  }

  // 12) 임무형 지휘(Commander's Intent): 목적지 기억 & 붕괴/차단 시 인접 사계 자율 전환
  if(u.path&&u.path.length){
    const end=u.path[u.path.length-1];
    u._humIntent={r:Math.floor(end[1]),c:Math.floor(end[0]),t};
  }else if(u._humIntent&&t-u._humIntent.t<25){
    const ir=u._humIntent.r,ic=u._humIntent.c;
    if(inb(ir,ic)&&G.map[ir][ic].t==='rubble'&&Math.hypot(u.x-(ic+0.5),u.z-(ir+0.5))>1.8){
      const alt=humFindLosBreak(u,null,null,3.0,t);
      if(alt&&humLockMove(u,alt[0],alt[1],'intent-adapt',3.2)){u._humIntent=null;return;}
    }
  }

  // 6) 전차/장갑차 단독 시가지 진입 억제
  if(humCheckUrbanArmor(u,t))return;

  // 10) 침묵·공백 추론 (Negative Intelligence): 미정찰 시가지 교차로 진입 시 수색 경계
  // 보병만 멈춰 살핀다: 차량은 예전처럼 옆으로 비켜 갔다 돌아오며 흔들렸고, 멈추게 하면 캠페인 돌진(아른헴 다리) 같은 지시가 끊긴다
  if(u.path&&u.path.length&&UT[u.type].cls==='inf'&&u.type!=='rec'&&u.type!=='drone'&&(!u._humProbeCd||u._humProbeCd<=t)){
    const nxt=u.path[Math.min(1,u.path.length-1)];
    const nr=Math.floor(nxt[1]),nc=Math.floor(nxt[0]);
    if(humIsSilentKillzone(u.nat,nr,nc,t)){
      u._humProbeCd=t+14;
      // 교차로 앞에서 잠깐 멈춰 살핀다(예전엔 옆 엄폐로 비켜 갔다가 2.5초 뒤 원래 길로 돌아와 앞뒤로 흔들렸다).
      if(Math.hypot(nxt[0]-u.x,nxt[1]-u.z)>.6){const keep=u.path.slice();if(want(u,'tac','hum-recon-probe',[])){u._humResume={p:keep,t,tgt:u.tgt,dest:u.dest};u._humState='recon-probe';u._humLock=t+2.5;humStat('recon-probe');return;}}
    }
  }

  // 11) 시가전 수직 경계 (Vertical Overwatch): 도로 좌우 고층 건물 사이 이동 시 교차 경계 시선 분산
  if(UT[u.type].cls==='inf'&&u.path&&u.path.length){
    const r=Math.floor(u.z),c=Math.floor(u.x);
    if(inb(r,c)&&G.map[r][c].t==='road'){
      const sideB=(inb(r-1,c)&&G.map[r-1][c].t==='bldg'&&(G.map[r-1][c].f||1)>=2)||(inb(r+1,c)&&G.map[r+1][c].t==='bldg'&&(G.map[r+1][c].f||1)>=2);
      if(sideB&&(!u._humVertCd||u._humVertCd<=t)){
        u._humVertCd=t+8;
        humStat('vertical-overwatch');
      }
    }
  }

  if((u._humLock||0)>t&&u.path&&u.path.length)return;

  let nearE=null,nearD=1e9;
  // 13) 터널 시야: 강한 제압 중에는 측면 적 인지 반경 45% 감소
  const awareK=supp>=0.45?0.55:1.0;
  for(const e of enemies){
    const d=Math.hypot(e.x-u.x,e.z-u.z);
    if(d>14*awareK&&u.tgt!==e.id)continue;
    if(d<nearD){nearD=d;nearE=e;}
  }

  // 5) 2차 사고 선제 진지 변환
  if(humCheckScoot(u,nearE,t))return;

  const cls=UT[u.type].cls;
  const objs=typeof coverObjs==='function'?coverObjs(u):null;
  const curCov=typeof coverAt==='function'?coverAt(u.x,u.z,cls,objs):0;
  const hpRatio=u.hp/hpMax(u);

  // 2) 개활지 강제압 시 자체 연막 전개
  if(cls==='inf'&&supp>=HUM.smokeSupp&&curCov<0.35&&(u._humSmkCd||0)<=t){
    const tile=tileAt(u.x,u.z);
    if(tile&&!(tile.smoke>0)){
      tile.smoke=Math.max(tile.smoke||0,1);   // smoke는 30초(라운드)마다 1씩 준다: 14면 7분 동안 시야를 막았다
      u._humSmkCd=t+HUM.smokeCd;
    }
  }

  // 13) 소진점 도달 시 전진 중단 & 엄폐 방어선 유지
  if(G.nats[u.nat]._humCulminated&&curCov<0.35&&nearE){
    const defSpot=humFindLosBreak(u,nearE.x,nearE.z,3.5,t);
    if(defSpot&&humLockMove(u,defSpot[0],defSpot[1],'culminate',4.5))return;
  }

  // 3) 3지선다 유틸리티 저울질 (신병은 더 낮은 제압치 0.25에서도 엄폐 추구)
  const suppTrig=rank===0?0.25:HUM.coverSupp;
  if(nearE&&(supp>=suppTrig||hpRatio<0.55)){
    const alliesNear=G.units.filter(a=>a!==u&&a.nat===u.nat&&humCombatUnit(a)&&Math.hypot(a.x-u.x,a.z-u.z)<=4.5).length;
    const losSpot=humFindLosBreak(u,nearE.x,nearE.z,4.2,t);
    const uFight=curCov*2.4+hpRatio*1.5+alliesNear*0.35+(rank>=2?0.3:0);
    const uBreak=(1-hpRatio)*2.4+supp*1.5+(losSpot&&losSpot[2]?1.3:-0.6)-(curCov>=0.45?0.8:0);
    const uAssault=(nearD<=3.5&&alliesNear>=1&&hpRatio>0.55&&supp<0.45)?2.2:0;

    if(uBreak>uFight&&uBreak>=uAssault&&losSpot){
      if(humLockMove(u,losSpot[0],losSpot[1],hpRatio<HUM.retreatHp?'los-break':'cover',3.8))return;
    }
  }

  // 7) 협동 측면 우회 (히트맵 저위험 축선 선택) — 보급 트럭 호위 중(u.esc)인 차량은 트럭 곁을 떠나지 않는다
  if(nearE&&nearD<=HUM.flankR&&nearD>=2.2&&supp<0.25&&(!u.path||!u.path.length)&&!u.esc&&!G.nats[u.nat]._humCulminated){
    const pinnedAlly=G.units.some(a=>a!==u&&a.nat===u.nat&&humCombatUnit(a)&&((a.supp||0)>=0.3||a.tgt===nearE.id)&&Math.hypot(a.x-nearE.x,a.z-nearE.z)<nearD+2.5);
    if(pinnedAlly){
      const ang=Math.atan2(nearE.z-u.z,nearE.x-u.x);
      let bestF=null,bestScore=-1e9;
      for(const sg of [1,-1]){
        const side=sg*Math.PI*0.44;
        const rad=Math.min(4.2,Math.max(2.2,UT[u.type].rng[1]*0.62));
        const fx=Math.min(N-0.6,Math.max(0.6,nearE.x-Math.cos(ang+side)*rad));
        const fz=Math.min(N-0.6,Math.max(0.6,nearE.z-Math.sin(ang+side)*rad));
        if(!walkable(u,fx,fz))continue;
        const sc=(typeof coverAt==='function'?coverAt(fx,fz,cls,objs)*2:0)-humHeatAt(u.nat,fx,fz,t)*0.9;
        if(sc>bestScore){bestScore=sc;bestF=[fx,fz];}
      }
      if(bestF){
        const snapped=typeof coverSnap==='function'?coverSnap(u,bestF[0],bestF[1]):bestF;
        if(humLockMove(u,snapped[0],snapped[1],'flank',4.2))return;
      }
    }
  }

  // 8) 전투 호흡 (베테랑 3초 / 일반 5초 재편성) & 교착 해소
  const moving=!!(u.path&&u.path.length);
  const fighting=nearE&&canHit(u,nearE);
  if(fighting){u._humLastFightT=t;u._humIdleT=t;return;}
  if(moving){u._humIdleT=t;return;}
  const consDur=rank>=2?3.0:HUM.consolidateT;
  if(u._humLastFightT!=null&&t-u._humLastFightT<consDur){
    if(u._humState!=='consolidate'){
      u._humState='consolidate';
      humStat('consolidate');
    }
    return;
  }

  if(u._humIdleT==null){u._humIdleT=t;return;}
  if(t-u._humIdleT>=HUM.idleMax&&nearE&&!G.nats[u.nat]._humCulminated){
    const ang=Math.atan2(nearE.z-u.z,nearE.x-u.x);
    const step=Math.min(3.5,Math.max(1.5,nearD-UT[u.type].rng[1]*0.7));
    if(step>0.8){
      const directX=Math.min(N-0.6,Math.max(0.6,u.x+Math.cos(ang)*step));
      const directZ=Math.min(N-0.6,Math.max(0.6,u.z+Math.sin(ang)*step));
      const heatDirect=humHeatAt(u.nat,directX,directZ,t);
      let gx=directX,gz=directZ;
      if(heatDirect>=2.0){
        const altAng=ang+((u.id%2)?0.55:-0.55);
        const ax=Math.min(N-0.6,Math.max(0.6,u.x+Math.cos(altAng)*step));
        const az=Math.min(N-0.6,Math.max(0.6,u.z+Math.sin(altAng)*step));
        if(walkable(u,ax,az)&&humHeatAt(u.nat,ax,az,t)<heatDirect){gx=ax;gz=az;}
      }
      if(walkable(u,gx,gz)){
        const snapped=typeof coverSnap==='function'?coverSnap(u,gx,gz):[gx,gz];
        if(humLockMove(u,snapped[0],snapped[1],'advance',3.0)){u._humIdleT=t;return;}
      }
    }
  }
}

function humTick(){
  if(!G||G.over||!G.units)return;
  const t=G.time||0;
  if((G._humNext||0)>t)return;
  G._humNext=t+HUM.tickIv;

  const byNat=new Map();
  for(const n of [0,1,2,3]){
    if(!G.nats||!G.nats[n])continue;
    const E=G.units.filter(e=>e.nat!==n&&(!G.fog||seen(e,n))&&!UT[e.type].fly);
    byNat.set(n,E);
    humUpdateLkp(n,E,t);
    humNationThink(n,t,E);
  }
  for(const u of G.units){
    humReflexUnit(u,t,byNat.get(u.nat)||[]);
  }
}

function humStats(){
  return {
    states:Object.assign({},(G&&G._humStats)||{}),
    heatCells:G&&G._humHeat?Object.fromEntries(Object.entries(G._humHeat).map(([k,m])=>[k,m.size])):{}
  };
}

// 4) 매복 사격 군기 (Ambush Fire Discipline) + 5) 발포 시각 기록
regWrap('rtFight',9500,'micro:06zz-ambush',function(_rf,u){
  if(u&&G&&!G.over&&humCombatUnit(u)&&humIsAiControlled(u)&&UT[u.type].cls==='inf'&&!(u.path&&u.path.length)&&(u.supp||0)<0.1){
    const t=G.time||0;
    const objs=typeof coverObjs==='function'?coverObjs(u):null;
    const myCov=typeof coverAt==='function'?coverAt(u.x,u.z,'inf',objs):0;
    if(myCov>=0.35&&t-(u._humHitT??-99)>8){
      const maxR=UT[u.type].rng[1]||6;
      const R2=(maxR+1.5)*(maxR+1.5);   // 사거리 밖 적은 seen·canHit 전에 거른다(점검 5차: seen 호출 2.9배)
      const nearE=G.units.find(e=>{if(e.nat===u.nat||UT[e.type].fly)return false;const dx=e.x-u.x,dz=e.z-u.z;if(dx*dx+dz*dz>R2)return false;return (!G.fog||seen(e,u.nat))&&canHit(u,e);});
      if(nearE){
        const d=Math.hypot(nearE.x-u.x,nearE.z-u.z);
        const eCov=typeof coverAt==='function'?coverAt(nearE.x,nearE.z,UT[nearE.type].cls,null):0;
        if(d>maxR*0.68&&eCov>=0.25){
          if(u._humAmbT==null)u._humAmbT=t;
          if(t-u._humAmbT<3.5){
            humStat('ambush');nfSet(u,'ambush');
            return;
          }
        }else{
          u._humAmbT=null;
        }
      }
    }
  }
  const cd0=u?u.cd:0;
  const r=_rf(u);
  if(u&&u.cd>cd0)u._humLastFire=G.time||0;
  return r;
});

// 명령 중재(Order Arbitration): 최외곽(order 9500)에서 활성 전술 기동 보호
regWrap('aiThink',9500,'micro:06zz-human-ai',function(_ai,n){
  const t=G.time||0;
  const saved=[];
  for(const u of G.units){
    if(u.nat===n&&(u._humLock||0)>t&&u.path&&u.path.length){
      saved.push([u,u.path.slice(),u.tgt]);
    }
  }
  const r=_ai(n);
  for(const u of G.units)if(u.nat===n&&u._humState==='recon-probe'&&(u._humLock||0)>t&&u.path&&u.path.length&&!(u.pl!=null&&u.tk))want(u,'tac','hum-recon-probe',[]);   // 교차로 앞 멈춤 유지
  for(const [u,p,tgt] of saved){
    if(G.units.includes(u)&&want(u,'tac','hum-lock',p)&&tgt!=null)u.tgt=tgt;
  }
  return r;
});

// 포탄 피하기 2.2초 동안은 소대 전술(06c tacGo)이 길을 다시 덮지 않는다
{const _go=tacGo;tacGo=function(u,x,z,role){if(u&&u._humState==='dodge'&&(u._humLock||0)>(G.time||0)&&u.path&&u.path.length)return false;return _go.apply(this,arguments);};}

regHook('rtTick',115,'tick:06zz-human-ai',function(dt){
  try{humTick();}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}
});
