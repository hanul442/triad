/* ===================== 06zz-human-ai: 통합 인간형 전술 반응 & 명령 중재 =====================
   기존 AI는 25겹 aiThink 몽키패치가 서로 경로를 덮어쓰며 우왕좌왕하고,
   피격·포격·제압 상황에서 즉각적인 엄폐·연막·측면 우회·후퇴 판단이 약했다.
   이 모듈은 전술 락(Arbitration) + 0.35초 반응 루프(Reflexes)로 사람 같은 분대 판단을 부여한다:
   1) 명령 중재(Order Arbitration): 전술 기동 중인 유닛의 경로를 하위 aiThink 계층이 임의로 덮어쓰지 못하게 보호.
   2) 포격 회피(Shell Dodge): 1.8칸 안에 떨어지는 포탄 감지 시 즉시 측방 이탈.
   3) 피격 즉시 엄폐(Cover Dive): 개활지에서 제압(supp>=0.35)당하면 2.6칸 내 가장 안전한 엄폐(건물·폐허·참호·담장)로 다이브.
   4) 위기 연막(Tactical Smoke): 개활지에서 강제압(supp>=0.65) 시 분대 자체 연막 전개(쿨다운 45초).
   5) 생존 후퇴(Self-Preservation): 체력 28% 미만 & 교전 중이면 아군 후방 엄폐로 이탈.
   6) 협동 측면 우회(Coordinated Flank): 아군이 정면 교전/제압 중일 때 주변 여유 분대가 적 측면 90도로 우회 기동.
   7) 교착 해소(Anti-Stall): 적이 관측되는데 4초 이상 멍하니 서 있는 전투 부대를 엄폐 따라 전선으로 투입. */
const HUM={
  tickIv:0.35,
  shellR:1.85,
  coverSupp:0.35,
  smokeSupp:0.65,
  smokeCd:45,
  retreatHp:0.28,
  flankR:7.5,
  idleMax:4.2
};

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

function humFindCover(u,ex,ez,maxR){
  const cls=UT[u.type].cls;
  const objs=typeof coverObjs==='function'?coverObjs(u):null;
  const c0=typeof coverAt==='function'?coverAt(u.x,u.z,cls,objs):0;
  let best=null,bs=c0+0.12;
  const r0=Math.floor(u.z),c0i=Math.floor(u.x),rad=Math.ceil(maxR);
  for(let r=r0-rad;r<=r0+rad;r++){
    for(let c=c0i-rad;c<=c0i+rad;c++){
      if(!inb(r,c))continue;
      const px=c+0.5,pz=r+0.5;
      const d=Math.hypot(px-u.x,pz-u.z);
      if(d<0.35||d>maxR)continue;
      if(!walkable(u,px,pz))continue;
      const tile=G.map[r][c];
      if(!tile||mcost(u.type,tile)>=Infinity)continue;
      let sc=typeof coverAt==='function'?coverAt(px,pz,cls,objs):0;
      if(cls==='inf'&&tile.t==='bldg')sc+=0.35;
      else if(tile.t==='rubble')sc+=0.2;
      if(tile.smoke>0)sc+=0.2;
      if(ex!=null&&ez!=null){
        const dE=Math.hypot(px-ex,pz-ez);
        const dCur=Math.hypot(u.x-ex,u.z-ez);
        if(dE>dCur)sc+=0.08;
      }
      sc-=d*0.09;
      if(sc>bs){bs=sc;best=[px,pz];}
    }
  }
  if(!best)return null;
  return typeof coverSnap==='function'?coverSnap(u,best[0],best[1]):best;
}

function humLockMove(u,tx,tz,state,dur){
  const t=G.time||0;
  const p=pathPts(u,tx,tz);
  if(!p||!p.length)return false;
  u.path=p;
  u._humState=state;
  u._humLock=t+dur;
  u._humPath=p;
  return true;
}

function humReflexUnit(u,t,enemies){
  if(!humCombatUnit(u))return;
  if(u.vd&&u.vd.mob)return;
  if(typeof pinned==='function'&&pinned(u))return;

  // 1) 포격 탄착 회피 (플레이어 부대 포함, 본능적 생존 반응)
  if(G.shells&&G.shells.length){
    for(const s of G.shells){
      if(s.t0>t+0.5)continue;
      const dx=u.x-s.x1,dz=u.z-s.z1,d=Math.hypot(dx,dz);
      if(d<HUM.shellR){
        const ang=d>0.05?Math.atan2(dz,dx):Math.random()*6.283;
        const ex=Math.min(N-0.4,Math.max(0.4,u.x+Math.cos(ang)*2.4));
        const ez=Math.min(N-0.4,Math.max(0.4,u.z+Math.sin(ang)*2.4));
        if(walkable(u,ex,ez)&&humLockMove(u,ex,ez,'dodge',2.2))return;
      }
    }
  }

  // 이하는 AI / 부관 위임 부대에만 적용 (플레이어 수동 명령 존중)
  if(!humIsAiControlled(u))return;
  if((u._humLock||0)>t&&u.path&&u.path.length)return;

  // 가장 가까운 시야 내 적
  let nearE=null,nearD=1e9;
  for(const e of enemies){
    const d=Math.hypot(e.x-u.x,e.z-u.z);
    if(d<nearD){nearD=d;nearE=e;}
  }

  const cls=UT[u.type].cls;
  const objs=typeof coverObjs==='function'?coverObjs(u):null;
  const curCov=typeof coverAt==='function'?coverAt(u.x,u.z,cls,objs):0;

  // 2) 위기 연막 전개 (개활지에서 강제압 시)
  if(cls==='inf'&&(u.supp||0)>=HUM.smokeSupp&&curCov<0.35&&(u._humSmkCd||0)<=t){
    const tile=tileAt(u.x,u.z);
    if(tile&&!(tile.smoke>0)){
      tile.smoke=Math.max(tile.smoke||0,14);
      u._humSmkCd=t+HUM.smokeCd;
    }
  }

  // 3) 생존 후퇴 (HP 28% 미만 & 적이 가까이 있을 때)
  if(u.hp/hpMax(u)<HUM.retreatHp&&nearE&&nearD<=UT[u.type].rng[1]+3){
    const ang=Math.atan2(u.z-nearE.z,u.x-nearE.x);
    const rx=Math.min(N-0.5,Math.max(0.5,u.x+Math.cos(ang)*3.5));
    const rz=Math.min(N-0.5,Math.max(0.5,u.z+Math.sin(ang)*3.5));
    const cov=humFindCover(u,nearE.x,nearE.z,3.2);
    const target=cov||(walkable(u,rx,rz)?[rx,rz]:null);
    if(target&&humLockMove(u,target[0],target[1],'retreat',4.5))return;
  }

  // 4) 피격 즉시 엄폐 다이브 (개활지에서 제압당했을 때)
  if(cls==='inf'&&(u.supp||0)>=HUM.coverSupp&&curCov<0.35){
    const cov=humFindCover(u,nearE?nearE.x:null,nearE?nearE.z:null,2.6);
    if(cov&&humLockMove(u,cov[0],cov[1],'cover',3.2))return;
  }

  // 5) 협동 측면 우회 (근처 아군이 교전/제압 중이면 적 측면으로 전개)
  if(nearE&&nearD<=HUM.flankR&&nearD>=2.2&&(u.supp||0)<0.25&&(!u.path||!u.path.length)){
    const pinnedAlly=G.units.some(a=>a!==u&&a.nat===u.nat&&humCombatUnit(a)&&((a.supp||0)>=0.3||a.tgt===nearE.id)&&Math.hypot(a.x-nearE.x,a.z-nearE.z)<nearD+2.5);
    if(pinnedAlly){
      const ang=Math.atan2(nearE.z-u.z,nearE.x-u.x);
      const side=((u.id%2)?1:-1)*Math.PI*0.42;
      const fx=Math.min(N-0.6,Math.max(0.6,nearE.x-Math.cos(ang+side)*Math.min(4.2,Math.max(2.2,UT[u.type].rng[1]*0.65))));
      const fz=Math.min(N-0.6,Math.max(0.6,nearE.z-Math.sin(ang+side)*Math.min(4.2,Math.max(2.2,UT[u.type].rng[1]*0.65))));
      if(walkable(u,fx,fz)){
        const snapped=typeof coverSnap==='function'?coverSnap(u,fx,fz):[fx,fz];
        if(humLockMove(u,snapped[0],snapped[1],'flank',4.0))return;
      }
    }
  }

  // 6) 교착 해소 (사격도 이동도 없이 4.2초 이상 멈춰 있으면 전선/적 방향으로 엄폐 전진)
  const moving=!!(u.path&&u.path.length);
  const fighting=nearE&&canHit(u,nearE);
  if(moving||fighting){u._humIdleT=t;return;}
  if(u._humIdleT==null){u._humIdleT=t;return;}
  if(t-u._humIdleT>=HUM.idleMax&&nearE){
    const ang=Math.atan2(nearE.z-u.z,nearE.x-u.x);
    const step=Math.min(3.5,Math.max(1.5,nearD-UT[u.type].rng[1]*0.7));
    if(step>0.8){
      const gx=Math.min(N-0.6,Math.max(0.6,u.x+Math.cos(ang)*step));
      const gz=Math.min(N-0.6,Math.max(0.6,u.z+Math.sin(ang)*step));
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
    byNat.set(n,G.units.filter(e=>e.nat!==n&&(!G.fog||seen(e,n))&&!UT[e.type].fly));
  }
  for(const u of G.units){
    const enemies=byNat.get(u.nat)||[];
    humReflexUnit(u,t,enemies);
  }
}

// 명령 중재(Order Arbitration): 25겹 aiThink가 활성 전술 기동 경로를 덮어쓰는 충돌 차단
{
  const _ai=aiThink;
  aiThink=function(n){
    const t=G.time||0;
    const saved=[];
    for(const u of G.units){
      if(u.nat===n&&(u._humLock||0)>t&&u.path&&u.path.length){
        saved.push([u,u.path.slice(),u.tgt]);
      }
    }
    const r=_ai.apply(this,arguments);
    for(const [u,p,tgt] of saved){
      if(G.units.includes(u)){u.path=p;if(tgt!=null)u.tgt=tgt;}
    }
    return r;
  };
}

{
  const _tk=rtTick;
  rtTick=function(dt){
    const r=_tk.apply(this,arguments);
    try{humTick();}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}
    return r;
  };
}
