/* ===================== 3D: 설치형 방어물 (실루엣·형상 리모델링) =====================
   G.forts(04d-fort.js)를 그린다. 짓는 중에는 낮게 솟아오르고, 부서지면 먼지와 파편이 튄다.
   - 모래주머니: 둥글게 부푼 자루 3단 엇갈림 + 하단 흙 채움 + 뒤쪽 발판
   - 기관총 진지(nest): 반원형 4단 모래주머니 + 통나무·골함석 엄폐 지붕 + 총안구 + 삼각대 기관총
   - 참호(trench): 사다리꼴 경사 토루(지면과 자연 접합) + 침목/덕보드 바닥 + 말뚝·판자 내벽 + 전면 모래주머니 턱
   - 철조망(wire): 16각 원형 코일 3열 콘서티나 + X자 강철 말뚝
   - 콘크리트 방벽(jersey): 뉴저지 경사 단면 + 하부 지게차 홈 + 상부 인양 고리
   - 대전차 장애물(hedgehog): H형강 3축 용접 체코 고슴도치 + 중앙 거셋 플레이트
   로컬 x축 = 방어물 길이 방향 (04d inBox와 같은 회전 규칙) */
function v3FortMats(){if(V3.fm)return V3.fm;const T=V3.T;
  const maps=typeof pbrMakeMaps==='function'?pbrMakeMaps(T):null;
  const std=(color,rough,metal,nM,rM,ns,flat)=>{const o={color,roughness:rough,metalness:metal||0,flatShading:!!flat};
    if(nM){o.normalMap=nM;if(T.Vector2)o.normalScale=new T.Vector2(ns||0.5,ns||0.5);}if(rM)o.roughnessMap=rM;return new T.MeshStandardMaterial(o);};
  return V3.fm={
    bag:std('#a4926c',0.95,0,maps&&maps.soilN,maps&&maps.soilR,0.7,false),
    bagDark:std('#8b7a58',0.96,0,maps&&maps.soilN,maps&&maps.soilR,0.7,false),
    wire:std('#4c504c',0.48,0.65,maps&&maps.armorN,maps&&maps.armorR,0.3,false),
    post:std('#3d352a',0.85,0.2,maps&&maps.soilN,maps&&maps.soilR,0.45,false),
    conc:std('#8a867c',0.91,0.03,maps&&maps.concN,maps&&maps.concR,0.65,false),
    steel:std('#4e3c30',0.66,0.55,maps&&maps.armorN,maps&&maps.armorR,0.45,false),
    gun:std('#2c302c',0.45,0.65,maps&&maps.armorN,maps&&maps.armorR,0.25,false),
    pit:std('#221d17',0.98,0,maps&&maps.soilN,maps&&maps.soilR,0.55,false),
    berm:std('#665640',0.97,0,maps&&maps.soilN,maps&&maps.soilR,0.8,true),
    plank:std('#5a4632',0.92,0,maps&&maps.concN,maps&&maps.concR,0.45,false),
    roof:std('#4a4e4a',0.7,0.4,maps&&maps.armorN,maps&&maps.armorR,0.4,true),
    ghost:new T.MeshBasicMaterial({color:'#e8e2d0',transparent:true,opacity:.35,depthWrite:false})};}

function v3MakeBagGeo(T,m){
  // 둥글고 가운데가 불룩하며 양 끝이 살짝 눌린 실제 모래주머니 형태
  const g=new T.SphereGeometry(.5,8,6);
  const p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    let x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const pinch=1-0.25*Math.min(1,x*x*3.2);
    x*=0.66*m;
    y*=(0.24*m)*pinch*(y<0?0.78:1.08);
    z*=(0.42*m)*pinch;
    p.setXYZ(i,x,y,z);
  }
  g.computeVertexNormals();
  return g;
}

function v3FortGeos(){if(V3.fg)return V3.fg;const T=V3.T,m=MU;
  const tor=new T.TorusGeometry(.42*m,.028*m,6,16).rotateY(Math.PI/2);
  const web=new T.BoxGeometry(2.1*m,.17*m,.045*m);
  const flg=new T.BoxGeometry(2.1*m,.038*m,.15*m);
  return V3.fg={
    bag:v3MakeBagGeo(T,m),
    tor,
    post:new T.CylinderGeometry(.032*m,.042*m,1.35*m,6),
    web,flg,
    gusset:new T.BoxGeometry(.36*m,.36*m,.36*m),
    log:new T.CylinderGeometry(.075*m,.082*m,1,7),
    jersey:v3Prism([[-.32*m,0],[.32*m,0],[.28*m,.12*m],[.12*m,.36*m],[.085*m,.86*m],[-.085*m,.86*m],[-.12*m,.36*m],[-.28*m,.12*m]],FORT.jersey.len).rotateY(Math.PI/2)
  };}

function v3FortMesh(f){const T=V3.T,m=MU,M=v3FortMats(),Gx=v3FortGeos(),d=FORT[f.k];const g=new T.Group();const R=mulberry(f.id*977+3);
  const add=(geo,mat,x,y,z,rx,ry,rz)=>{const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.rotation.set(rx||0,ry||0,rz||0);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;};

  if(f.k==='sandbag'){
    const L=d.len,n=Math.max(4,Math.round(L/(.56*m)));
    // 바닥 경사 흙받침(지면과 자연스럽게 연결)
    const baseBerm=v3Prism([[-.42*m,0],[.42*m,0],[.28*m,.14*m],[-.28*m,.14*m]],L+.02).rotateY(Math.PI/2);
    add(baseBerm,M.berm,0,0,0);
    // 3단 엇갈린 둥근 모래주머니 + 양 끝 날개 꺾임
    for(let row=0;row<3;row++){
      const cnt=row===2?n-1:n,sh=(row===1?.28:row===2?.52:0)*L/n;
      for(let i=0;i<cnt;i++){
        const x=-L/2+(i+.5)*L/n+sh;
        const zs=row<2?[-.17*m,.17*m]:[0];
        for(const zz of zs){
          add(Gx.bag,(i+row)%3===0?M.bagDark:M.bag,
            x+(R()-.5)*.05*m,(.11+row*.19)*m,zz+(R()-.5)*.04*m,
            (R()-.5)*.06,(R()-.5)*.22,(R()-.5)*.07);
        }
      }
    }
    // 후면 나무 발판(사격단)
    add(new T.BoxGeometry(L*.85,.04*m,.28*m),M.plank,0,.03*m,.38*m);
  }
  else if(f.k==='wire'){
    const L=d.len,n=Math.max(5,Math.round(L/(.18*m)));
    // 3열 겹친 원형 콘서티나 코일
    for(const [zz,yy,tilt] of [[-.34*m,.38*m,.22],[.34*m,.38*m,-.22],[0,.92*m,0]]){
      for(let i=0;i<n;i++){
        add(Gx.tor,M.wire,-L/2+(i+.5)*L/n,yy,zz,tilt+(R()-.5)*.35,(R()-.5)*.45,(R()-.5)*.18);
      }
    }
    // 양끝·중앙 X자 강철 말뚝 + 수평 철선
    for(const s of [-.48,0,.48]){
      add(Gx.post,M.post,s*L,.58*m,-.16*m,.28,0,0);
      add(Gx.post,M.post,s*L,.58*m,.16*m,-.28,0,0);
    }
    add(new T.CylinderGeometry(.014*m,.014*m,L,5),M.wire,0,.62*m,0,0,0,Math.PI/2);
  }
  else if(f.k==='jersey'){
    add(Gx.jersey,M.conc,0,0,0);
    // 하단 지게차 홈(어두운 음각) + 상단 철제 인양 고리 2개
    for(const sx of [-.28,.28]){
      add(new T.BoxGeometry(.22*m,.12*m,.66*m),M.pit,sx*d.len,.06*m,0);
      add(new T.TorusGeometry(.055*m,.014*m,5,10),M.steel,sx*d.len,.87*m,0);
    }
  }
  else if(f.k==='trench'){
    // 지그재그 2구간: 사다리꼴 경사 흙둔덕(지면 자연 접합) + 침목 덕보드 + 말뚝·판자 내벽 + 전면 모래주머니 턱
    const L=d.len,W=d.w;
    for(const [sx,a] of [[-L/4,.2],[L/4,-.2]]){
      const s=new T.Group();s.position.set(sx,0,0);s.rotation.y=a;g.add(s);
      const segL=L/2+.04;
      // 어두운 참호 바닥 + 목재 덕보드 발판
      const pit=new T.Mesh(new T.BoxGeometry(segL,.008,W*.64),M.pit);pit.position.y=.004;pit.receiveShadow=true;s.add(pit);
      const nSlats=Math.max(4,Math.round(segL/(.24*m)));
      for(let i=0;i<nSlats;i++){
        const sl=new T.Mesh(new T.BoxGeometry(.09*m,.012,W*.54),M.plank);
        sl.position.set(-segL/2+(i+.5)*segL/nSlats,.011,0);sl.receiveShadow=true;s.add(sl);
      }
      // 양쪽 경사 토루(사다리꼴 프리즘) + 나무 내벽·기둥
      for(const zz of [-1,1]){
        const bermGeo=v3Prism([
          [-W*.45,0],[W*.45,0],[W*.16,.44*m],[-W*.22,.48*m]
        ],segL+.02).rotateY(Math.PI/2);
        const bm=new T.Mesh(bermGeo,M.berm);bm.position.set(0,0,zz*W*.58);if(zz<0)bm.scale.z=-1;bm.castShadow=true;bm.receiveShadow=true;s.add(bm);
        // 내벽 판자 + 수직 말뚝
        const wall=new T.Mesh(new T.BoxGeometry(segL,.42*m,.06*m),M.plank);wall.position.set(0,.21*m,zz*W*.33);wall.castShadow=true;s.add(wall);
        for(let p=-1;p<=1;p++){
          const st=new T.Mesh(new T.CylinderGeometry(.04*m,.045*m,.52*m,6),M.post);
          st.position.set(p*segL*.36,.25*m,zz*W*.3);st.castShadow=true;s.add(st);
        }
      }
      // 전면(-z) 토루 위 모래주머니 사격턱
      const nb=Math.max(3,Math.round(segL/(.6*m)));
      for(let i=0;i<nb;i++){
        const bg=new T.Mesh(Gx.bag,i%2?M.bag:M.bagDark);
        bg.position.set(-segL/2+(i+.5)*segL/nb,.49*m,-W*.48);bg.rotation.y=(R()-.5)*.2;bg.castShadow=true;s.add(bg);
      }
    }
  }
  else if(f.k==='nest'){
    // 반원형 4단 모래주머니 엄폐호 + 통나무 보 + 골함석·흙 엄폐 지붕 + 삼각대 기관총
    const R0=.16;
    const baseRing=new T.CylinderGeometry(R0+.055,R0+.08,.025,14);
    add(baseRing,M.berm,0,.012,0);
    for(let row=0;row<4;row++){
      const n=row>=2?7:9;
      for(let i=0;i<n;i++){
        // 3단(row=2) 정면 중앙은 사격 총안구로 비워둠
        if(row===2&&i===3)continue;
        const a=-1.8+(i+(row%2?.5:0)+.5)/n*3.6;
        const x=Math.sin(a)*R0,z=-Math.cos(a)*R0;
        add(Gx.bag,(i+row)%2?M.bag:M.bagDark,x,(.13+row*.19)*m,z,0,-a+(R()-.5)*.14,(R()-.5)*.06);
      }
    }
    // 엄폐 지붕(통나무 5본 + 철판 + 상단 흙덮개)
    const roofY=.92*m;
    for(let i=-2;i<=2;i++){
      const lg=add(Gx.log,M.plank,0,roofY,i*.055-.02,0,0,Math.PI/2);
      lg.scale.set(1,R0*2.15,1);
    }
    add(new T.BoxGeometry(R0*2.05,.035*m,R0*1.65),M.roof,0,roofY+.08*m,-.02);
    // 지붕 위 위장 모래주머니
    for(let i=-1;i<=1;i++)for(let j=-1;j<=0;j++){
      add(Gx.bag,M.bagDark,i*.075,roofY+.18*m,j*.065-.01,0,(R()-.5)*.3,0);
    }
    // 내부 삼각대 기관총(총신·기관부·탄통)
    add(new T.CylinderGeometry(.012*m,.012*m,.9*m,6),M.gun,0,.55*m,-.13,Math.PI/2,0,0);
    add(new T.BoxGeometry(.09*m,.11*m,.38*m),M.gun,0,.54*m,-.05);
    add(new T.BoxGeometry(.12*m,.14*m,.08*m),M.plank,.08*m,.5*m,-.05);
  }
  else if(f.k==='hedgehog'){
    // H형강 3축 용접 체코 고슴도치 + 중앙 보강판
    const h=new T.Group();
    for(const [rx,ry,rz] of [[0,0,0],[0,Math.PI/2,0],[0,0,Math.PI/2]]){
      const beam=new T.Group();beam.rotation.set(rx,ry,rz);
      const w=new T.Mesh(Gx.web,M.steel);w.castShadow=true;beam.add(w);
      for(const sy of [-1,1]){
        const fl=new T.Mesh(Gx.flg,M.steel);fl.position.y=sy*.085*m;fl.castShadow=true;beam.add(fl);
      }
      h.add(beam);
    }
    const gss=new T.Mesh(Gx.gusset,M.post);gss.castShadow=true;h.add(gss);
    h.rotation.set(.615,R()*Math.PI,.785);h.position.y=.78*m;g.add(h);
  }
  g.position.set(f.x,0,f.z);g.rotation.y=f.ry;return g;}

/* 매 프레임: 새로 생긴 방어물을 만들고, 짓는 정도를 높이로 보여 주고, 사라진 것은 지운다 */
function v3FortFrame(){if(!G||!V3.T)return;const T=V3.T;
  if(!V3.fortGrp){V3.fortGrp=new T.Group();V3.scene.add(V3.fortGrp);V3.fortObj=new Map();}
  if(V3.fortOf!==G){for(const o of V3.fortObj.values())V3.fortGrp.remove(o);V3.fortObj.clear();V3.fortOf=G;}
  const live=new Set();
  for(const f of G.forts||[]){live.add(f.id);let o=V3.fortObj.get(f.id);if(!o){o=v3FortMesh(f);V3.fortObj.set(f.id,o);V3.fortGrp.add(o);}
    const k=f.prog>=1?1:.12+.88*f.prog;if(Math.abs(o.scale.y-k)>.002){o.scale.y=k;}
    // 안개 속 적 방어물은 짓는 중일 때 보이지 않는다(다 지으면 지형처럼 보인다)
    o.visible=!(G.fog&&f.nat!==G.viewer&&f.prog<1);}
  for(const [id,o] of V3.fortObj)if(!live.has(id)){V3.fortGrp.remove(o);V3.fortObj.delete(id);}}
FXH.fortGone=function(f,why){if(typeof V3==='undefined'||!V3.on)return;try{
  if(typeof dsDust==='function')dsDust(f.x,f.z,why==='blast'?.7:.4,1600,why==='blast'?8:4,f.k==='sandbag'?'#a39370':'#8a847a');
  if(typeof v3Debris==='function')v3Debris(f.x,.05,f.z,why==='blast'?10:5,.6);}catch(e){}};

/* ---------- 조작 UI ---------- */
// 선택한 부대의 동작 막대에 붙는 축성 버튼들
function fortBar(s){const ks=fortKinds(s.type);if(!ks.length)return '';const open=UI.phase==='fortmenu'||UI.phase==='fort';const cp=G.nats[G.viewer].cp;
  let h=`<button class="btn sm${open?' primary':''}" data-act="fort" id="ab-fort" title="모래주머니·철조망 같은 방어물을 쌓습니다">축성</button>`;
  if(open)h+=ks.map(k=>`<button class="btn sm${UI.phase==='fort'&&UI.fortK===k?' primary':''}" data-act="fort:${k}" id="ab-fort-${k}" ${cp>=FORT[k].cost?'':'disabled'} title="${FORT[k].desc}">${FORT[k].n} ${FORT[k].cost}</button>`).join('');
  return h;}
function fortTip(){if(UI.phase==='fortmenu')return '지을 방어물을 고르세요';if(UI.phase==='fort')return `${FORT[UI.fortK].n}을(를) 놓을 곳을 탭하세요 · 도로 위면 길을 가로질러 놓입니다`;return null;}
/* 축성 단계에서 땅을 탭했을 때. 여러 부대를 골랐으면 쉬고 있는 부대부터 하나씩 맡긴다 */
function fortTap(grp,x,z){const k=UI.fortK;const can=grp.filter(g=>fortKinds(g.type).includes(k));if(!can.length){toast('고른 부대 중 이 방어물을 지을 수 있는 부대가 없습니다');return;}
  const u=can.find(g=>!g.job)||can[0];const r=orderFort(u,k,x,z);if(typeof r==='string'){toast(r);return;}
  sfx('click',.6);if(!can.some(g=>!g.job))UI.phase='select';}
