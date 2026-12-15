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

/* 차량 서스펜션·헬기 기울기(vehAirPhysTick)는 있지도 않은 v3Render를 감싸 한 번도 돌지 않았다. 2026-12-15 지움. 되살리려면 차량 화면 갱신(07-view3d 부대 동기화) 안에서 부를 것. */
