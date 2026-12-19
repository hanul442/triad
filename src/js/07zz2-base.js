/* ===================== 물리 기지 3D 모형 (06ze-base — 실루엣·건물 옥상 정밀 안착 리모델링) =====================
   건물 옥상(f.inBldg=true)은 실제 건물 지붕 폭(±0.41칸) 안에 정확히 들어맞도록 설계하여 허공 돌출을 제거하고,
   지상 기지(초기 보급소 등)는 실제 군사 시설 비례로 경사 토루·처진 위장막 곡면·격자 철탑·파라볼라 위성접시·
   주퇴복좌기/방순/전개트레일을 갖춘 155mm 곡사포·쿠션형 연료 블래더로 실제 형상을 구현한다. */
function v3BaseMats(){
  if(V3.bsm2)return V3.bsm2;
  const T=V3.T;
  const maps=(typeof pbrMakeMaps==='function')?pbrMakeMaps(T):null;
  const std=(color,rough,metal,nMap,rMap,nScale,flat)=>{
    const o={color,roughness:rough,metalness:metal||0,flatShading:!!flat};
    if(nMap){o.normalMap=nMap;if(T.Vector2)o.normalScale=new T.Vector2(nScale||0.45,nScale||0.45);}
    if(rMap)o.roughnessMap=rMap;
    return new T.MeshStandardMaterial(o);
  };
  V3.bsm2={
    pad:std('#474945',0.93,0.02,maps&&maps.concN,maps&&maps.concR,0.55),
    gravel:std('#5b564a',0.97,0,maps&&maps.soilN,maps&&maps.soilR,0.7),
    berm:std('#6b5b44',0.97,0,maps&&maps.soilN,maps&&maps.soilR,0.8,true),
    hesco:std('#a2906a',0.96,0.03,maps&&maps.soilN,maps&&maps.soilR,0.72),
    hescoWire:std('#484c46',0.55,0.52),
    shelter:std('#4a5340',0.74,0.18,maps&&maps.armorN,maps&&maps.armorR,0.38),
    shelterTrim:std('#353c2e',0.68,0.28),
    camo:new T.MeshStandardMaterial({color:'#3e4b32',roughness:0.93,metalness:0.02,side:T.DoubleSide,transparent:true,opacity:0.92,
      normalMap:maps&&maps.soilN||null,roughnessMap:maps&&maps.soilR||null}),
    gun:std('#3d4633',0.52,0.38,maps&&maps.armorN,maps&&maps.armorR,0.32),
    gunDark:std('#262a26',0.46,0.62,maps&&maps.armorN,maps&&maps.armorR,0.28),
    tire:std('#1c1e1d',0.92,0.04),
    steel:std('#33383c',0.48,0.58),
    crate:std('#6e5c3d',0.88,0.06,maps&&maps.concN,maps&&maps.concR,0.35),
    tarp:new T.MeshStandardMaterial({color:'#4c573c',roughness:0.9,metalness:0.02,side:T.DoubleSide}),
    drum:std('#3d4f3c',0.55,0.45),
    paintW:new T.MeshStandardMaterial({color:'#eee9d8',roughness:0.75}),
    paintY:new T.MeshStandardMaterial({color:'#e5b53a',roughness:0.75}),
    fuel:std('#2e3529',0.68,0.12,maps&&maps.armorN,maps&&maps.armorR,0.3),
    hose:std('#1e2022',0.85,0.08),
    sockO:new T.MeshStandardMaterial({color:'#e86a1f',roughness:0.85,side:T.DoubleSide}),
    sockW:new T.MeshStandardMaterial({color:'#f2efe6',roughness:0.85,side:T.DoubleSide}),
    beacon:new T.MeshStandardMaterial({color:'#ff3b2f',emissive:'#ff2a1f',emissiveIntensity:1.3,roughness:0.35}),
    lightG:new T.MeshStandardMaterial({color:'#8ff5b0',emissive:'#38d97c',emissiveIntensity:0.95,roughness:0.35}),
    dish:std('#c6ccd0',0.44,0.45)
  };
  return V3.bsm2;
}

/* 처진 위장막 곡면 메시(평판 대신 중앙 봉이 솟고 모서리로 처지는 실제 천막 형태) */
function v3DrapeCamo(T,w,d,h,mat,poleMat,parent,cx,cz){
  const g=new T.Group();g.position.set(cx,0,cz);parent.add(g);
  const geo=new T.PlaneGeometry(w,d,8,8);
  geo.rotateX(-Math.PI/2);
  const p=geo.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i);
    const nx=x/(w/2),nz=z/(d/2);
    const r=Math.hypot(nx,nz);
    // 중앙 지지봉 부근은 솟고, 중간은 부드럽게 처지며, 가장자리는 스커트처럼 살짝 내려감
    const peak=Math.max(0,1-r*1.15)*h*0.26;
    const sag=-0.16*h*(1-Math.min(1,Math.abs(nx*nz)))*Math.sin(Math.min(1,r)*Math.PI);
    const edgeDrop=Math.max(0,Math.max(Math.abs(nx),Math.abs(nz))-0.72)*h*0.48;
    const ripple=Math.sin(x*28+z*22)*h*0.025;
    p.setY(i,h+peak+sag-edgeDrop+ripple);
  }
  geo.computeVertexNormals();
  const cloth=new T.Mesh(geo,mat);cloth.castShadow=true;cloth.receiveShadow=true;g.add(cloth);
  // 중앙 지지봉 + 4모서리 경사 지지대
  const cp=new T.Mesh(new T.CylinderGeometry(0.005,0.006,h*1.22,6),poleMat);
  cp.position.y=h*0.61;cp.castShadow=true;g.add(cp);
  for(const sx of [-1,1])for(const sz of [-1,1]){
    const pole=new T.Mesh(new T.CylinderGeometry(0.004,0.005,h*0.95,5),poleMat);
    pole.position.set(sx*w*0.44,h*0.47,sz*d*0.44);
    pole.rotation.set(sz*0.1,0,-sx*0.1);
    pole.castShadow=true;g.add(pole);
  }
  return g;
}

/* 4각 테이퍼 격자 통신 철탑 */
function v3LatticeTower(T,h,w0,w1,mat,parent,px,py,pz){
  const L=new T.Group();L.position.set(px,py,pz);parent.add(L);
  const up=new T.Vector3(0,1,0);
  for(const [sx,sz] of [[1,1],[1,-1],[-1,1],[-1,-1]]){
    const a=new T.Vector3(sx*w0,0,sz*w0),b=new T.Vector3(sx*w1,h,sz*w1);
    const len=a.distanceTo(b);
    const leg=new T.Mesh(new T.CylinderGeometry(0.0035,0.005,len,5),mat);
    leg.position.copy(a).add(b).multiplyScalar(0.5);
    leg.quaternion.setFromUnitVectors(up,b.clone().sub(a).normalize());
    leg.castShadow=true;L.add(leg);
  }
  const lv=4;
  for(let i=1;i<=lv;i++){
    const y=h*i/lv,w=w0+(w1-w0)*i/lv;
    for(const [ax,az,rot] of [[0,w,0],[0,-w,0],[w,0,1],[-w,0,1]]){
      const bar=new T.Mesh(new T.BoxGeometry(rot?0.004:2*w,0.004,rot?2*w:0.004),mat);
      bar.position.set(ax,y,az);L.add(bar);
    }
  }
  return L;
}

/* 155mm 견인곡사포 (M777/KH179 실루엣: 주퇴복좌기·방순·다단 테이퍼 포신·머즐브레이크·전개 트레일·스페이드·타이어) */
function v3HowitzerMesh(T,B,parent,px,py,pz,ry,scale){
  const b=new T.Group();b.position.set(px,py,pz);b.rotation.y=ry||0;if(scale)b.scale.setScalar(scale);parent.add(b);
  const m=(geo,mat,x,y,z,rx,ry2,rz)=>{const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.rotation.set(rx||0,ry2||0,rz||0);o.castShadow=true;o.receiveShadow=true;b.add(o);return o;};
  // 하부 포가(차축 + 사격 베이스플레이트)
  m(new T.BoxGeometry(0.12,0.018,0.045),B.gun,0,0.024,0.015);
  m(new T.CylinderGeometry(0.036,0.042,0.01,10),B.steel,0,0.005,0.015);
  // 좌우 대형 타이어 + 휠 허브
  for(const w of [-1,1]){
    m(new T.CylinderGeometry(0.032,0.032,0.02,12),B.tire,w*0.068,0.032,0.018,0,0,Math.PI/2);
    m(new T.CylinderGeometry(0.016,0.016,0.023,8),B.gun,w*0.068,0.032,0.018,0,0,Math.PI/2);
  }
  // 좌우 경사 방순(Gun Shield, 중앙 조준창 느낌으로 분할)
  for(const w of [-1,1])m(new T.BoxGeometry(0.042,0.066,0.01),B.gun,w*0.034,0.056,-0.016,-0.22,w*0.12,0);
  // 고저 회전 포신 그룹(포신 + 주퇴복좌기 + 배연기 + 슬롯형 머즐브레이크)
  const elev=new T.Group();elev.position.set(0,0.055,0.015);elev.rotation.x=0.38;b.add(elev);
  const me=(geo,mat,x,y,z,rx,ry2,rz)=>{const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.rotation.set(rx||0,ry2||0,rz||0);o.castShadow=true;o.receiveShadow=true;elev.add(o);return o;};
  me(new T.BoxGeometry(0.038,0.034,0.075),B.gunDark,0,0,0.025);                            // 폐쇄기·포미
  me(new T.CylinderGeometry(0.013,0.015,0.12,8),B.gun,0,0.014,-0.04,Math.PI/2,0,0);       // 상부 주퇴복좌 실린더
  me(new T.CylinderGeometry(0.014,0.017,0.11,10),B.gun,0,-0.002,-0.055,Math.PI/2,0,0);    // 포신 후부
  me(new T.CylinderGeometry(0.01,0.013,0.19,10),B.gun,0,-0.002,-0.195,Math.PI/2,0,0);     // 포신 전부(테이퍼)
  me(new T.CylinderGeometry(0.016,0.016,0.036,10),B.gunDark,0,-0.002,-0.15,Math.PI/2,0,0);// 배연기(Fume Extractor)
  me(new T.BoxGeometry(0.026,0.02,0.032),B.gunDark,0,-0.002,-0.295);                      // 머즐 브레이크
  // 좌우 전개 트레일(Split Trails) + 말단 지면 스페이드
  for(const t of [-1,1]){
    m(new T.BoxGeometry(0.018,0.018,0.19),B.gun,t*0.054,0.015,0.105,-0.06,t*0.36,0);
    m(new T.BoxGeometry(0.042,0.028,0.016),B.steel,t*0.092,0.012,0.19,0.28,t*0.36,0);
  }
  return b;
}

function v3BaseMesh(f){
  const T=V3.T,B=v3BaseMats();
  const outer=new T.Group(),g=new T.Group();outer.add(g);
  const R=mulberry(f.id*577+29);
  const onB=!!f.inBldg;
  const add=(geo,mat,x,y,z,rx,ry,rz)=>{
    const o=new T.Mesh(geo,mat);
    o.position.set(x,y,z);o.rotation.set(rx||0,ry||0,rz||0);
    o.castShadow=true;o.receiveShadow=true;g.add(o);return o;
  };
  // 둥근 모래주머니 캡이 올라간 헤스코 방호벽
  const hescoWall=(x0,z0,ry,cnt,step)=>{
    const st=step||0.06;
    for(let i=0;i<cnt;i++){
      const px=x0+Math.cos(ry)*i*st,pz=z0-Math.sin(ry)*i*st;
      const h=0.058+R()*0.008;
      add(new T.BoxGeometry(st*0.92,h,st*0.88),B.hesco,px,h/2+0.006,pz,0,ry,0);
      add(new T.BoxGeometry(st*0.96,0.005,st*0.92),B.hescoWire,px,h+0.006,pz,0,ry,0);
      const cap=add(new T.SphereGeometry(st*0.36,6,4),B.hesco,px,h+0.014,pz,0,ry,0);
      cap.scale.set(1.15,0.42,0.95);
    }
  };
  // 쿠션형 연료 블래더(둥글게 부푼 고무 탱크)
  const fuelBladder=(px,py,pz,w,h,d)=>{
    const s=add(new T.SphereGeometry(0.5,12,8),B.fuel,px,py+h*0.42,pz);
    s.scale.set(w,h,d);
    for(const dx of [-w*0.24,w*0.24]){
      add(new T.BoxGeometry(0.006,h*0.72,d*0.96),B.hose,px+dx,py+h*0.44,pz);
    }
  };

  if(f.k==='toc'){
    // 기초 패드(옥상이면 옥상 폭에 딱 맞게, 지상이면 넉넉히)
    add(new T.BoxGeometry(0.68,0.012,0.58),B.pad,0,0.006,0);
    // 주 지휘 쉘터(컨테이너 + 경사 방폭 지붕 + 외벽 리브 + HVAC 공조기)
    add(new T.BoxGeometry(0.26,0.11,0.15),B.shelter,-0.08,0.066,-0.05);
    add(new T.BoxGeometry(0.275,0.012,0.165),B.shelterTrim,-0.08,0.124,-0.05,0.04,0,0);
    add(new T.BoxGeometry(0.05,0.045,0.036),B.steel,-0.22,0.075,-0.05); // HVAC
    // 보조 통신 쉘터
    add(new T.BoxGeometry(0.17,0.095,0.12),B.shelter,0.13,0.058,0.07);
    add(new T.BoxGeometry(0.18,0.01,0.13),B.shelterTrim,0.13,0.108,0.07);
    // 처진 위장막 곡면 캐노피
    v3DrapeCamo(T,0.52,0.4,0.17,B.camo,B.steel,g,-0.02,0.0);
    // 4각 테이퍼 격자 통신 철탑 + 마이크로웨이브 드럼 + 점멸 항공장애등
    v3LatticeTower(T,0.46,0.038,0.01,B.steel,g,0.22,0.012,-0.16);
    add(new T.CylinderGeometry(0.022,0.022,0.014,10),B.dish,0.2,0.34,-0.16,0,0,Math.PI/2);
    const bcn=add(new T.SphereGeometry(0.013,8,6),B.beacon,0.22,0.48,-0.16);
    bcn.userData.blink=1;
    // 파라볼라 SATCOM 위성 접시(반구 껍질 + 3지주 피드혼)
    add(new T.CylinderGeometry(0.01,0.018,0.05,8),B.steel,-0.21,0.036,0.15);
    const dish=new T.SphereGeometry(0.058,12,8,0,Math.PI*2,0,Math.PI*0.42);
    add(dish,B.dish,-0.21,0.092,0.15,-0.95,0.45,0);
    add(new T.CylinderGeometry(0.003,0.004,0.05,5),B.steel,-0.19,0.105,0.12,-0.95,0.45,0);
    // 발전기 + 3면 헤스코 방호벽
    add(new T.BoxGeometry(0.075,0.048,0.048),B.gun,0.19,0.035,0.18);
    hescoWall(-0.27,-0.25,0,10,0.058);hescoWall(-0.27,0.25,0,10,0.058);hescoWall(-0.3,0.19,Math.PI/2,7,0.058);
  }
  else if(f.k==='asp'){
    // 자갈/콘크리트 보급장 + 사다리꼴 경사 방폭 토루(3면) + 지붕 얹힌 탄약 베이 2동 + 드럼통 + 크레인 프레임
    add(new T.BoxGeometry(0.72,0.01,0.62),B.gravel,0,0.005,0);
    // 사다리꼴 방폭 토루(좌·우·뒤)
    const bermL=v3Prism([[-0.06,0],[0.06,0],[0.028,0.085],[-0.028,0.085]],0.56).rotateY(Math.PI/2);
    add(bermL,B.berm,0,0.008,-0.27);
    const bermS=v3Prism([[-0.06,0],[0.06,0],[0.028,0.085],[-0.028,0.085]],0.48);
    add(bermS,B.berm,-0.32,0.008,0);add(bermS,B.berm,0.32,0.008,0);
    // 2열 탄약 팔레트 + 경사 지붕 쉘터
    for(const rowZ of [-0.11,0.11]){
      for(let i=0;i<5;i++){
        const h=0.036+R()*0.014;
        add(new T.BoxGeometry(0.062,h,0.054),B.crate,-0.16+i*0.074,h/2+0.01,rowZ);
        add(new T.BoxGeometry(0.064,0.005,0.056),B.steel,-0.16+i*0.074,0.012,rowZ); // 팔레트 베이스
      }
      // 경사 방수포 지붕
      add(new T.BoxGeometry(0.4,0.007,0.11),B.tarp,-0.01,0.075,rowZ,0.14,0,0);
    }
    // 처진 대형 위장막
    v3DrapeCamo(T,0.5,0.44,0.145,B.camo,B.steel,g,0,0);
    // 연료 드럼통 4기 + 전면 헤스코
    for(let i=0;i<4;i++)add(new T.CylinderGeometry(0.02,0.02,0.052,10),B.drum,0.22,0.036,-0.12+i*0.065);
    hescoWall(-0.24,0.27,0,9,0.058);
  }
  else if(f.k==='fbat'){
    // 포병 화력진지: 옥상은 1문 정밀 옥상 포상(지붕 안착), 지상은 2문 화력진지
    const padW=onB?0.72:0.8,padD=onB?0.68:0.62;
    add(new T.BoxGeometry(padW,0.012,padD),onB?B.pad:B.gravel,0,0.006,0);
    const guns=onB?[0]:[-0.2,0.2];
    const gScale=onB?1.35:.78;   // 2026-12-19: 1.12→.78(포가 트럭보다 두 배 크던 것을 실제 M777 크기 약 9m로)
    for(const gx of guns){
      // 반원형 경사 방호 포상(헤스코 + 둥근 모래주머니)
      const pitR=onB?0.23:0.17;
      for(let i=0;i<11;i++){
        const a=-1.55+i*0.31;
        const px=gx+Math.sin(a)*pitR,pz=-Math.cos(a)*pitR*0.92;
        add(new T.BoxGeometry(0.052,0.056,0.048),B.hesco,px,0.034,pz,0,-a,0);
        const cap=add(new T.SphereGeometry(0.022,6,4),B.hesco,px,0.066,pz,0,-a,0);
        cap.scale.set(1.2,0.45,1.0);
      }
      v3HowitzerMesh(T,B,g,gx,0.012,0.02,0,gScale);
    }
    // 준비 포탄 랙(수직 155mm 포탄 + 나무 탄약상자) + 관측 안테나
    for(let i=0;i<5;i++)add(new T.BoxGeometry(0.052,0.032,0.038),B.crate,-0.12+i*0.058,0.026,padD*0.37);
    v3LatticeTower(T,0.28,0.022,0.007,B.steel,g,padW*0.38,0.012,padD*0.34);
  }
  else if(f.k==='farp'){
    // 팔각/원형 콘크리트 헬기장 패드(경사 에이프런) + 노란 안전원 + H 마킹 + 유도등 4개 + 쿠션형 연료 블래더 2기 + 호스 + 줄무늬 윈드삭
    add(new T.CylinderGeometry(0.28,0.31,0.016,16),B.pad,0,0.008,-0.03);
    add(new T.RingGeometry(0.215,0.24,32),B.paintY,0,0.017,-0.03,-Math.PI/2,0,0);
    add(new T.BoxGeometry(0.032,0.003,0.2),B.paintW,-0.062,0.018,-0.03);
    add(new T.BoxGeometry(0.032,0.003,0.2),B.paintW,0.062,0.018,-0.03);
    add(new T.BoxGeometry(0.124,0.003,0.032),B.paintW,0,0.018,-0.03);
    for(const [lx,lz] of [[-0.25,-0.28],[0.25,-0.28],[-0.25,0.22],[0.25,0.22]]){
      add(new T.CylinderGeometry(0.012,0.016,0.026,8),B.steel,lx,0.014,lz);
      add(new T.SphereGeometry(0.013,8,6),B.lightG,lx,0.03,lz);
    }
    // 방유제 내부 쿠션형 연료 블래더 2기 + 펌프 + 급유 호스
    add(new T.BoxGeometry(0.46,0.014,0.14),B.berm,0,0.007,0.28);
    fuelBladder(-0.13,0.012,0.28,0.15,0.052,0.095);
    fuelBladder(0.13,0.012,0.28,0.15,0.052,0.095);
    add(new T.BoxGeometry(0.055,0.038,0.045),B.steel,0,0.03,0.28);
    add(new T.CylinderGeometry(0.006,0.006,0.15,6),B.hose,0,0.016,0.18,Math.PI/2,0,0);
    // 줄무늬 윈드삭(주황/흰 3단 원뿔) + 항공장애등
    add(new T.CylinderGeometry(0.004,0.007,0.24,6),B.steel,0.24,0.12,-0.24);
    const sock=new T.Group();sock.position.set(0.24,0.22,-0.24);sock.userData.sock=1;g.add(sock);
    for(let i=0;i<3;i++){
      const r1=0.019-i*0.0035,r2=0.0155-i*0.0035;
      const seg=new T.Mesh(new T.CylinderGeometry(r2,r1,0.032,8,1,true),i%2?B.sockW:B.sockO);
      seg.rotation.z=-Math.PI/2;seg.position.x=0.022+i*0.031;sock.add(seg);
    }
    const bcn=add(new T.SphereGeometry(0.011,6,6),B.beacon,0.24,0.248,-0.24);
    bcn.userData.blink=1;
  }

  // 건물 옥상은 실제 건물 지붕 폭(0.84) 안에 100% 안착, 지상은 실제 12m/칸 스케일로 크게 배치
  const scMap=onB?{farp:1.12,fbat:1.08,asp:1.08,toc:1.12}:{farp:2.15,fbat:2.1,asp:2.05,toc:2.0};
  const bsc=scMap[f.k]||1.1;
  const by=typeof v3Top==='function'?v3Top(Math.floor(f.z),Math.floor(f.x)):0;
  g.scale.set(bsc,bsc,bsc);
  outer.position.set(f.x,by,f.z);
  outer.rotation.y=f.ry||0;
  return outer;
}

regWrap('v3FortMesh',7920,'base-mesh',(next,f)=>FORT[f.k]&&FORT[f.k].base?v3BaseMesh(f):next(f));
regHook('v3FortFrame',7920,'base-move',()=>{if(!G||!G.base||!V3.fortObj)return;const t=G.time||0;
  const blinkOn=Math.sin(t*5.5)>0.15;
  for(const f of G.forts||[]){if(!f.base)continue;const o=V3.fortObj.get(f.id);if(!o)continue;
    const by=typeof v3Top==='function'?v3Top(Math.floor(f.z),Math.floor(f.x)):o.position.y;
    if(o.position.x!==f.x||o.position.z!==f.z||Math.abs(o.position.y-by)>.01)o.position.set(f.x,by,f.z);
    // 항공장애등 점멸 + 윈드삭 바람 흔들림
    o.traverse(m=>{
      if(m.userData&&m.userData.blink&&m.material)m.material.emissiveIntensity=blinkOn?1.5:0.15;
      if(m.userData&&m.userData.sock)m.rotation.y=Math.sin(t*2.1+f.id)*0.22;
    });
    const mv=f.mv>t;if(o._bsMv!==mv){o._bsMv=mv;o.traverse(m=>{if(m.isMesh&&m.material){if(mv&&!m._bsM){m._bsM=m.material;m.material=m.material.clone();m.material.transparent=true;m.material.opacity=.35;}else if(!mv&&m._bsM){m.material.dispose();m.material=m._bsM;m._bsM=null;}}});}}});
