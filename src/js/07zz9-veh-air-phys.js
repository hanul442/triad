/* ===================== V8: 차량 서스펜션 + 현실적 헬기·전투기 비행 물리/연출 (07zz9-veh-air-phys) =====================
   1) 지상 차량 스프링-댐퍼 서스펜션(pitch/roll/heave):
      - 가속 시 차체 들림(Squat), 급제동·정지 시 노즈 다이브(Dive)
      - 선회 시 원심력 바디 롤(Cornering Roll)
      - 주포·로켓 발사 시 차체 반동 피치 킥(Recoil Kickback) 및 감쇠 진동
      - 비포장/잔해/구덩이 주행 시 노면 요철 바운스 + 바퀴/궤도 흙먼지 파티클
   2) 공격헬기·수송헬기 비행 물리 및 디테일:
      - 전진 가속 시 기수 숙임(Cyclic Pitch-down), 감속·착륙 시 플레어(Flare Nose-up), 선회 뱅크 롤(Bank Roll)
      - 적/녹 항법등 + 꼬리 백색 스트로브 점멸
      - 저고도 호버링/착륙 시 지면 로터 워시(Rotor-wash) 흙먼지 확산 링
   3) 전투기 고기동 비행 물리 및 연출:
      - 듀얼 레이어 애프터버너 화염 콘(청백 내부코어 + 주황 외곽 플룸 점멸)
      - 폭탄 투하 직후 고G 뱅크 급상승 이탈(Pull-up + Bank Roll)
      - 양쪽 익단 응결 항적(Wingtip Contrails) + 방어용 적외선 플레어 디코이 사출 */

const SUSP_CFG={
  k:44, c:8.2,           // 토션바/유기압 서스펜션 강성 및 감쇠
  maxP:.16, maxR:.14, maxY:.045,
  recoil:{tank:.11,spg:.13,mlrs:.08,ifv:.045,bmp:.045,spaa:.035,mortv:.06,zu:.03,hmv:.02}
};

function vehSuspState(o){
  if(!o.userData._susp){
    o.userData._susp={p:0,r:0,y:0,vp:0,vr:0,vy:0,px:o.position.x,pz:o.position.z,spd:0,ang:o.rotation.y,fired:-99,dustT:0};
  }
  return o.userData._susp;
}

/* 헬기 항법등(좌 적 / 우 녹 / 꼬리 백색 스트로브) 부착 */
function attachHeliLights(g){
  if(!V3||!V3.T||!g||g.userData._navL)return;
  const T=V3.T;
  const mk=(col,x,y,z)=>{
    const m=new T.Mesh(new T.SphereGeometry(.022,6,6),new T.MeshBasicMaterial({color:col}));
    m.position.set(x,y,z);g.add(m);return m;
  };
  g.userData._navL={
    port:mk(0xef4444,0,.04,-.22),
    stbd:mk(0x22c55e,0,.04,.22),
    strobe:mk(0xf8fafc,-.62,.24,0)
  };
}

/* 전투기 애프터버너 콘 부착 */
function attachJetAfterburner(g){
  if(!V3||!V3.T||!g||g.userData._ab)return;
  const T=V3.T;
  const abG=new T.Group();
  abG.position.set(-.62,0,0);
  const outer=new T.Mesh(
    new T.ConeGeometry(.075,.52,8).rotateZ(Math.PI/2),
    new T.MeshBasicMaterial({color:0xf97316,transparent:true,opacity:.78,depthWrite:false})
  );
  outer.position.x=-.26;
  const inner=new T.Mesh(
    new T.ConeGeometry(.042,.32,8).rotateZ(Math.PI/2),
    new T.MeshBasicMaterial({color:0xe0f2fe,transparent:true,opacity:.92,depthWrite:false})
  );
  inner.position.x=-.16;
  abG.add(outer);abG.add(inner);
  g.add(abG);
  g.userData._ab=abG;
}

/* 수송헬기 모델에 항법등 자동 부착 */
if(typeof v3HeliModel==='function'){
  const _hm=v3HeliModel;
  v3HeliModel=function(){
    const g=_hm.apply(this,arguments);
    try{attachHeliLights(g);}catch(e){}
    return g;
  };
}

/* 전투기 모델에 애프터버너 자동 부착 */
if(typeof v3JetModel==='function'){
  const _jm=v3JetModel;
  v3JetModel=function(){
    const g=_jm.apply(this,arguments);
    try{attachJetAfterburner(g);}catch(e){}
    return g;
  };
}

/* 전투기 비행 프로파일 강화: 폭탄 투하 후 고G 뱅크 급상승 + 익단 응결 항적 + 적외선 플레어 */
if(typeof v3Jet==='function'){
  const _vj=v3Jet;
  v3Jet=function(j){
    _vj.apply(this,arguments);
    if(!V3||!V3.fx||!V3.fx.length)return;
    const fx=V3.fx[V3.fx.length-1];
    if(!fx||!fx.o||!fx.upd)return;
    attachJetAfterburner(fx.o);
    const origUpd=fx.upd;
    let contrailT=0, flareN=0, bankDir=(j.n%2?1:-1);
    fx.upd=function(o){
      const alive=origUpd.apply(this,arguments);
      if(alive===false)return false;
      const t=(G.time||0)-j.t;
      const now=typeof performance!=='undefined'?performance.now():t*1000;
      // 애프터버너 플룸 맥동
      if(o.userData._ab){
        const pulse=.85+Math.sin(now*.045)*.22+(t>0?.35:0);
        o.userData._ab.scale.set(pulse,1,1);
      }
      if(!j.down){
        // 폭탄 투하 직후(t > 0): 고G 뱅크 급상승 이탈
        if(t>0){
          const pull=Math.min(1,t/1.8);
          o.position.y+=pull*pull*2.4;
          o.rotation.z=pull*.38;          // 기수 상승
          o.rotation.x=bankDir*pull*.88;  // 고G 뱅크 롤
          // 이탈 시 방어용 플레어 3발 사출
          if(flareN<3&&t>.25+flareN*.32){
            flareN++;
            if(typeof v3Burst==='function')v3Burst(o.position.x,o.position.y-.15,o.position.z,.28,'#fff3b0',1,0);
          }
        }else{
          // 진입 시 미세한 공격 강하각
          o.rotation.z=-.08;
          o.rotation.x=0;
        }
        // 양쪽 익단 응결 항적(Contrails)
        if(now-contrailT>55&&typeof v3Trail==='function'){
          contrailT=now;
          const ry=o.rotation.y;
          const rx=-Math.sin(ry)*.48, rz=-Math.cos(ry)*.48;
          v3Trail(o.position.x+rx,o.position.y,o.position.z+rz,'#e2e8f0',.045,1400);
          v3Trail(o.position.x-rx,o.position.y,o.position.z-rz,'#e2e8f0',.045,1400);
        }
      }
      return alive;
    };
  };
}

/* 매 프레임: 차량 서스펜션 + 공격헬기 비행 물리 + 로터 워시 + 먼지 */
function vehAirPhysTick(dt){
  if(!V3||!V3.uo||!G||!V3.on)return;
  const cdt=Math.min(.05,Math.max(.005,dt||.016));
  const gt=G.time||0;
  const now=typeof performance!=='undefined'?performance.now():gt*1000;

  for(const o of V3.uo.values()){
    const u=o&&o.userData&&o.userData.u;
    if(!u||u.hp<=0)continue;
    const ut=UT[u.type];
    if(!ut)continue;

    // A) 지상 차량 서스펜션 물리
    if(ut.cls==='veh'){
      const s=vehSuspState(o);
      const dx=o.position.x-s.px, dz=o.position.z-s.pz;
      const spd=Math.hypot(dx,dz)/cdt;
      const accel=(spd-s.spd)/cdt;
      let dang=o.rotation.y-s.ang;
      while(dang>Math.PI)dang-=Math.PI*2;
      while(dang<-Math.PI)dang+=Math.PI*2;
      const yawRate=dang/cdt;

      // 1. 가속/감속 피치(가속 들림, 감속 노즈 다이브)
      const accClamp=Math.max(-6,Math.min(6,accel));
      s.vp+=accClamp*.045*cdt*12;

      // 2. 선회 원심력 롤
      const rollIn=Math.max(-2.5,Math.min(2.5,yawRate*Math.min(spd,2.5)));
      s.vr-=rollIn*.095*cdt*12;

      // 3. 주포·화기 발사 반동 피치 킥
      if(u.firedT!=null&&u.firedT>s.fired+.05&&gt-u.firedT<.25){
        s.fired=u.firedT;
        const kick=SUSP_CFG.recoil[u.type]||.035;
        s.vp+=kick*14;
        s.vy-=.18;
      }

      // 4. 노면 요철 바운스 (비포장·폐허·구덩이에서 더 큰 출렁임)
      if(spd>.08){
        const cell=G.map[u.r]&&G.map[u.r][u.c];
        const rough=!cell||cell.t==='road'?.18:(cell.t==='rubble'?1.25:.65);
        const phase=gt*11+u.id*2.3;
        s.vy+=Math.sin(phase)*rough*.22*cdt*10;
        s.vp+=Math.cos(phase*1.3)*rough*.16*cdt*8;
        s.vr+=Math.sin(phase*.85)*rough*.14*cdt*8;

        // 5. 차량 이동 흙먼지/눈먼지 파티클
        if(now-s.dustT>210&&typeof v3Trail==='function'){
          s.dustT=now;
          const col=(G.biome==='snow'||G.wx==='snow')?'#e2e8f0':'#a89f91';
          v3Trail(o.position.x,o.position.y+.06,o.position.z,col,ut.armor?.13:.09,900);
        }
      }

      // 스프링-댐퍼 적분
      const k=SUSP_CFG.k, c=SUSP_CFG.c;
      s.vp+=(-k*s.p-c*s.vp)*cdt;
      s.vr+=(-k*s.r-c*s.vr)*cdt;
      s.vy+=(-k*1.4*s.y-c*1.2*s.vy)*cdt;
      s.p=Math.max(-SUSP_CFG.maxP,Math.min(SUSP_CFG.maxP,s.p+s.vp*cdt));
      s.r=Math.max(-SUSP_CFG.maxR,Math.min(SUSP_CFG.maxR,s.r+s.vr*cdt));
      s.y=Math.max(-SUSP_CFG.maxY,Math.min(SUSP_CFG.maxY,s.y+s.vy*cdt));

      const hull=o.userData.body||o.children[0];
      if(hull){
        hull.rotation.z=s.p;
        hull.rotation.x=s.r;
        if(hull.userData._by0==null)hull.userData._by0=hull.position.y;
        hull.position.y=hull.userData._by0+s.y;
      }

      s.px=o.position.x; s.pz=o.position.z; s.spd=spd; s.ang=o.rotation.y;
    }

    // B) 공격헬기(gunship) 사이클릭 피치·선회 뱅크·항법등·로터 워시
    if(u.type==='gunship'){
      attachHeliLights(o);
      const s=vehSuspState(o);
      const dx=o.position.x-s.px, dz=o.position.z-s.pz;
      const spd=Math.hypot(dx,dz)/cdt;
      let dang=o.rotation.y-s.ang;
      while(dang>Math.PI)dang-=Math.PI*2;
      while(dang<-Math.PI)dang+=Math.PI*2;
      const yawRate=dang/cdt;

      // 전진 시 기수 숙임(-pitch), 정지 감속 시 플레어(+pitch), 선회 시 안쪽 뱅크
      const targetP=Math.max(-.26,Math.min(.18,-spd*.095+(s.spd-spd)*.06));
      const targetR=Math.max(-.42,Math.min(.42,yawRate*.35));
      s.p+=(targetP-s.p)*Math.min(1,cdt*5.5);
      s.r+=(targetR-s.r)*Math.min(1,cdt*5.5);
      o.rotation.z=s.p;
      o.rotation.x=s.r;

      // 스트로브 점멸
      if(o.userData._navL&&o.userData._navL.strobe){
        o.userData._navL.strobe.visible=(Math.floor(now/140)%6===0);
      }

      // 저고도 로터 워시 지면 먼지
      if(o.position.y<2.4&&now-s.dustT>260&&typeof v3Trail==='function'){
        s.dustT=now;
        const a=Math.random()*Math.PI*2;
        v3Trail(o.position.x+Math.cos(a)*.45,.08,o.position.z+Math.sin(a)*.45,'#cbd5e1',.16,800);
      }

      s.px=o.position.x; s.pz=o.position.z; s.spd=spd; s.ang=o.rotation.y;
    }
  }
}

/* 렌더 루프에 서스펜션·항공 물리 연동 */
if(typeof v3Render==='function'){
  const _vr=v3Render;
  let _lastMs=0;
  v3Render=function(){
    const now=typeof performance!=='undefined'?performance.now():Date.now();
    const dt=_lastMs?(now-_lastMs)/1000:.016;
    _lastMs=now;
    try{vehAirPhysTick(dt);}catch(e){}
    return _vr.apply(this,arguments);
  };
}
