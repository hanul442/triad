/* ===================== V7-1: 크로스 시스템 사일로 연결 (05zz2-silo-links) =====================
   1) 수송헬기 공중보급(SUP.airdrop) & 항공 의무후송(SUP.medevac) — 다리 끊김·옥상·포위 부대 지원
   2) 헬기 착륙 도어건 제압 & 하차 분산 연동
   3) 차량 선체/잔해 엄폐 + 보병 야전삽 개인호(Foxhole) + 피해 경감 통합
   4) 분대 간 탄약 공유 + 적 보급 잔해 노획 + 보급차 인접 포병 재장전 가속
   5) 전자전(EW) 차량 적 드론/FPV 재밍 및 추락 + 정찰병 은신 시야 보너스
   6) 전장 토스트 이벤트 큐(G.toasts) */

const SILO={
  airdropCost:5, medevacCost:5, heliDelay:4.8,
  dropR:3.4, evacR:3.8, doorGunR:4.5,
  foxWait:12, shareR:1.7, ewR:9.5, ewKillT:3.5,
  supArtyR:2.4, supArtyMul:.65
};

/* 전장 클릭형 토스트 이벤트 등록 */
function pushToast(nat,txt,x,z,kind){
  if(!G)return;
  if(G.fog&&nat!=null&&nat!==G.viewer&&kind!=='enemy')return;
  G.toasts=G.toasts||[];
  const t=G.time||0;
  if(G.toasts.some(o=>o.txt===txt&&t-o.t<4))return;
  G.toasts.push({id:(G._tid=(G._tid||0)+1),nat,txt,x,z,kind:kind||'info',t});
  if(G.toasts.length>12)G.toasts.shift();
}

/* 전장 말풍선 등록 (06zz2/07zz8 공용) */
function pushCallout(u,txt,dur){
  if(!G||!u)return;
  G.callouts=G.callouts||[];
  const t=G.time||0;
  if(u._calT&&t-u._calT<3.2)return;
  u._calT=t;
  G.callouts=G.callouts.filter(c=>c.uid!==u.id&&c.exp>t);
  G.callouts.push({uid:u.id,nat:u.nat,x:u.x,z:u.z,txt,t,exp:t+(dur||3.4)});
  if(G.callouts.length>16)G.callouts.shift();
}

/* 1) 수송헬기 공중보급 & 항공 의무후송 지원 화력 등록 */
if(typeof SUP==='object'){
  SUP.airdrop={
    n:'헬기 공중보급', cost:SILO.airdropCost, rad:SILO.dropR, air:1,
    desc:'수송헬기가 지정 지점(옥상·고립 구역 포함)에 탄약·군수품을 투하해 반경 3.4칸 아군의 탄약과 사기를 보충함',
    off:()=>typeof baseSupOff==='function'&&baseSupOff('heli'),
    fn:(n,r,c)=>siloQueueHeli(n,'airdrop',r,c)
  };
  SUP.medevac={
    n:'항공 의무후송', cost:SILO.medevacCost, rad:SILO.evacR, air:1,
    desc:'수송헬기가 도어건 제압과 함께 반경 3.8칸 내 중상자·후송 대기 병사를 즉시 병원으로 항공 후송(MEDEVAC)',
    off:()=>typeof baseSupOff==='function'&&baseSupOff('heli'),
    fn:(n,r,c)=>siloQueueHeli(n,'medevac',r,c)
  };
}

function siloQueueHeli(n,kind,r,c){
  G.siloHeli=G.siloHeli||[];
  const t=G.time||0;
  G.siloHeli.push({n,kind,r,c,x:c+.5,z:r+.5,t0:t,t:t+SILO.heliDelay});
  const label=kind==='airdrop'?'공중보급 헬기 출격':'항공 의무후송(MEDEVAC) 헬기 출격';
  if(typeof L==='function')L(`${natName(n)} ${label}`);
  pushToast(n,`! ${label}`,c+.5,r+.5,'ally');
  if(typeof FXH==='object'&&typeof FXH.heli==='function'){
    try{FXH.heli(n,r,c);}catch(e){}
  }
}

/* 헬기 착지 시 도어건 제압 사격 */
function siloDoorGun(n,x,z){
  for(const e of G.units){
    if(e.nat===n||!hostile(n,e.nat)||UT[e.type].fly)continue;
    const et=tileAt(e.x,e.z);if(et&&et.t==='bldg')continue;   // 건물 안 적은 문 사수가 못 본다(도어거너 규칙과 같게, 2026-12-12)
    const d=Math.hypot(e.x-x,e.z-z);
    if(d<=SILO.doorGunR){
      e.supp=Math.max(e.supp||0,1.8);
      if(UT[e.type].cls==='inf')harm(e,.6,null,{kind:'mg'});
    }
  }
}

/* 공중보급·MEDEVAC 실행 틱 */
function siloHeliTick(){
  if(!G.siloHeli||!G.siloHeli.length)return;
  const t=G.time||0, keep=[];
  for(const h of G.siloHeli){
    if(h.t>t){keep.push(h);continue;}
    siloDoorGun(h.n,h.x,h.z);
    if(h.kind==='airdrop'){
      let cnt=0;
      for(const u of G.units){
        if(u.nat!==h.n||UT[u.type].fly)continue;
        if(Math.hypot(u.x-h.x,u.z-h.z)<=SILO.dropR){
          const mx=(typeof amMax==='function'?amMax(u):null)||u.amMax||24;
          u.am=Math.min(mx,(u.am||0)+mx*.75);
          u.mor=Math.min(100,(u.mor||75)+18);
          if(u._smk!=null)u._smk=Math.min(2,u._smk+1);
          if(u._grn!=null)u._grn=Math.min(3,u._grn+1);
          cnt++;
        }
      }
      G.airDrops=G.airDrops||[];
      G.airDrops.push({x:h.x,z:h.z,t,exp:t+45});
      if(typeof L==='function')L(`${natName(h.n)} 공중보급 투하 완료 (${cnt}개 부대 보충)`);
      pushToast(h.n,`! 공중보급 완료 (${cnt}부대)`,h.x,h.z,'ally');
      const near=G.units.find(u=>u.nat===h.n&&Math.hypot(u.x-h.x,u.z-h.z)<=SILO.dropR);
      if(near)pushCallout(near,'보급 확보!');
    }else if(h.kind==='medevac'){
      let evacN=0;
      const hosp={k:'hosp',x:h.x,z:h.z,oi:null};
      for(const u of G.units){
        if(u.nat!==h.n||!u.ws)continue;
        if(Math.hypot(u.x-h.x,u.z-h.z)>SILO.evacR)continue;
        for(let i=0;i<u.ws.length;i++){
          const w=u.ws[i];
          if(w&&(w.s==='hw'||w.s==='lw'||w.s==='evac')){
            w.s='evac'; delete w.y;
            if(typeof medQueue==='function')medQueue(h.n,hosp,u.id,i);
            evacN++;
          }
        }
        if(typeof casSync==='function')casSync(u,null);
        u.mor=Math.min(100,(u.mor||75)+14);
      }
      // 진행 중이던 도보 후송자도 헬기 탑승 처리
      if(G.evac&&G.evac.length){
        G.evac=G.evac.filter(p=>{
          if(p.nat===h.n&&p.ph==='out'&&Math.hypot(p.x-h.x,p.z-h.z)<=SILO.evacR){
            if(typeof medQueue==='function')medQueue(h.n,hosp,p.u,p.ci);
            evacN++;return false;
          }
          return true;
        });
      }
      if(typeof L==='function')L(`${natName(h.n)} 항공 의무후송 완료 (부상자 ${evacN}명)`);
      pushToast(h.n,`! 항공 의무후송 (${evacN}명)`,h.x,h.z,'ally');
      const near=G.units.find(u=>u.nat===h.n&&Math.hypot(u.x-h.x,u.z-h.z)<=SILO.evacR);
      if(near)pushCallout(near,'의무후송 감사!');
    }
    bump();
  }
  G.siloHeli=keep;
}

/* 기존 SUP.heli(헬기 투입) 착지 시에도 도어건 제압 연동 */
if(typeof FXH==='object'){
  const _land=FXH.land;
  FXH.land=function(u){
    if(u){
      siloDoorGun(u.nat,u.x,u.z);
      u._spread='wide';
      u._stance='crouch';
      pushCallout(u,'하차! 주변 경계!');
    }
    return _land?_land.apply(this,arguments):undefined;
  };
}

/* 2) 동적 엄폐 판정: 차량 잔해(G.covers), 아군 장갑차 후방 선체, 개인호(Foxhole) */
function dynCoverOf(u){
  if(!u||UT[u.type].cls!=='inf')return null;
  if(u._fox&&Math.hypot(u.x-u._fox.x,u.z-u._fox.z)<.55)return 'foxhole';
  // 아군 장갑차/험비 후방 엄폐
  for(const v of G.units){
    if(v===u||v.nat!==u.nat||v.hp<=0)continue;
    if(v.type==='ifv'||v.type==='bmp'||v.type==='hmv'||v.type==='tank'){
      if(Math.hypot(v.x-u.x,v.z-u.z)<1.35)return 'apc';
    }
  }
  // 파괴 차량 잔해·바리케이드 엄폐
  if(covAny(u.x,u.z,.85))return 'wreck';   // 칸 묶음으로 가까운 것만(같은 답, 성능)
  // 포탄 구덩이(G.craters) 엄폐
  for(const cr of G.craters||[]){
    if(Math.hypot(cr.x-u.x,cr.z-u.z)<(cr.r||.35)+.55)return 'crater';
  }
  return null;
}

/* 3) 동적 엄폐(개인호·포탄 구덩이)와 3단계 자세는 명중 단계(coverOf)에서 한 번만 든다(2026-12-27 정리).
   예전엔 harm을 감싸 맞은 뒤 피해를 다시 깎았다. 그래서 엎드린 병사는 명중(05zc cvMan 엎드림)·폭발(05k blastMen 엎드림)·
   여기(×.62~.68)에서 두세 번 보호받았고, 차량 뒤·잔해는 방향 엄폐(coverObjs)와 여기서 두 번 들었다.
   이제 직사는 coverOf가 내는 엄폐 하나로 명중을 정하고, 폭발은 blastMen이 병사마다 한 번 따진다.
   - 개인호·포탄 구덩이: 사방 엄폐 하한(DYNCOV). 차량 뒤·잔해는 이미 방향 엄폐라 더하지 않는다.
   - 자세: 병사가 있는 분대는 병사별(cvMan: 엎드린 병사), 병사가 없는 부대만 여기서 엎드림·숙임·몸 던지기로 맞을 면적을 줄인다(1−엄폐에 곱함). */
const DYNCOV={foxhole:.38,crater:.35,prone:.32,crouch:.18,dive:.45};
if(typeof COVK==='object'){COVK.foxhole=COVK.foxhole||{n:'개인호',v:DYNCOV.foxhole};COVK.crater=COVK.crater||{n:'포탄 구덩이',v:DYNCOV.crater};}
{
  const _co=coverOf;
  coverOf=function(d,a){const r=_co(d,a);
    if(!d||!UT[d.type]||UT[d.type].cls!=='inf'||UT[d.type].fly)return r;
    let cov=r.cov,kind=r.kind;const x=cell(d.r,d.c);
    if(x.t!=='bldg'){const dc=dynCoverOf(d);const v=(dc==='foxhole'||dc==='crater')?DYNCOV[dc]:0;if(v>cov){cov=v;kind=dc;}}
    // 병사가 있는 분대는 자세를 병사마다 본다(05f-men이 u._stance·포탄 엎드림을 병사 자세로 옮기고 cvMan이 엎드린 병사를 센다).
    // 분대 자세를 여기서 또 곱하면 엎드린 병사가 두 번 보호받는다. 병사가 없는 부대만 부대 자세로.
    let open=1;   // 맞을 면적 비율(1−엄폐에 곱한다)
    if(!d._men){
      if(d._stance==='prone')open*=1-DYNCOV.prone;else if(d._stance==='crouch')open*=1-DYNCOV.crouch;
      if(d._diveT&&(G.time||0)<d._diveT)open*=1-DYNCOV.dive;}
    if(open<1){cov=1-(1-Math.min(1,cov))*open;kind=kind||(d._stance==='prone'?'prone':kind);}
    return cov===r.cov&&kind===r.kind?r:{cov,kind};};
}

/* 4) 주기적 크로스 시스템 틱 (개인호, 탄약 공유, 적 보급 노획, EW 드론 재밍, 보급차 포병 가속) */
function siloWorldTick(dt){
  if(!G||!G.units||G.over)return;
  const t=G.time||0;
  siloHeliTick();

  // 개인호(Foxhole): 개활지에서 12초 이상 정지한 보병이 스스로 간이 개인호 굴착
  for(const u of G.units){
    if(UT[u.type].cls!=='inf'||u.hp<=0)continue;
    const moving=u.path&&u.path.length>0;
    const tile=G.map[u.r]&&G.map[u.r][u.c];
    if(moving||!tile||tile.t==='bldg'||tile.t==='road'||tile.t==='water'){
      u._foxT=0;
      if(moving&&u._fox&&Math.hypot(u.x-u._fox.x,u.z-u._fox.z)>.7)u._fox=null;
    }else{
      u._foxT=(u._foxT||0)+dt;
      if(u._foxT>=SILO.foxWait&&!u._fox){
        u._fox={x:u.x,z:u.z};
        u._stance='crouch';
        pushCallout(u,'개인호 구축 완료');
      }
    }
    // 보급차 인접 포병/박격포 재장전 가속
    if((u.type==='spg'||u.type==='mortar'||u.type==='mortv')&&u.cd>0){
      const nearSup=G.units.some(s=>s.nat===u.nat&&s.type==='sup'&&s.hp>0&&Math.hypot(s.x-u.x,s.z-u.z)<=SILO.supArtyR);
      if(nearSup)u.cd=Math.max(0,u.cd-dt*(1/SILO.supArtyMul-1));
    }
  }

  // 1초 주기 연산: 탄약 공유 · 적 보급 노획 · EW 드론 재밍
  if((G._silo1T||0)>t)return;
  G._silo1T=t+1;

  // 분대 간 탄약 공유
  const infs=G.units.filter(u=>UT[u.type].cls==='inf'&&u.hp>0&&u.am!=null);
  for(const u of infs){
    const mx=(typeof amMax==='function'?amMax(u):null)||u.amMax||20;
    if(u.am/mx<.35){
      const donor=infs.find(v=>v!==u&&v.nat===u.nat&&Math.hypot(v.x-u.x,v.z-u.z)<=SILO.shareR&&(v.am/((typeof amMax==='function'?amMax(v):null)||v.amMax||20))>.5);
      if(donor){
        const give=Math.min(4,donor.am*.2);
        donor.am-=give; u.am=Math.min(mx,u.am+give);
        pushCallout(u,'탄약 공유받음!');
      }
    }
    // 적 파괴 보급소/보급차 근처 노획
    if(u.am/mx<.75&&G.airDrops){
      for(const d of G.airDrops){
        if(d.exp>t&&Math.hypot(d.x-u.x,d.z-u.z)<2.2)u.am=Math.min(mx,u.am+2);
      }
    }
  }

  // 전자전(EW) 차량 -> 반경 내 적 드론/FPV 재밍 및 추락
  const ews=G.units.filter(u=>u.type==='ew'&&u.hp>0);
  if(ews.length){
    for(const d of G.units.slice()){
      if(d.type!=='drone'&&d.type!=='fpv')continue;
      const jammer=ews.find(e=>hostile(e.nat,d.nat)&&Math.hypot(e.x-d.x,e.z-d.z)<=SILO.ewR);
      if(jammer){
        d._jamT=(d._jamT||0)+1;
        d.supp=Math.max(d.supp||0,2);
        d.tgt=null;
        if(d._jamT>=SILO.ewKillT){
          pushCallout(jammer,'재밍 성공! 적 드론 추락');
          pushToast(jammer.nat,'! 전자전 재밍으로 적 드론 격추',d.x,d.z,'ally');
          kill(d,jammer);
        }
      }else if(d._jamT){
        d._jamT=Math.max(0,d._jamT-.5);
      }
    }
  }

  // 만료된 투하 마커 및 말풍선 정리
  if(G.airDrops)G.airDrops=G.airDrops.filter(d=>d.exp>t);
  if(G.callouts)G.callouts=G.callouts.filter(c=>c.exp>t);
}

regHook('rtTick',58,'tick:05zz2-silo-links',function(dt){
  try{siloWorldTick(dt);}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}
});
