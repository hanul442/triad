/* ===================== 물리 기지 3D 모형 (06ze-base) =====================
   지휘소: 천막 두 동·안테나 마스트·발전기·헤스코 방벽 / 탄약 보급소: 탄약 팔레트 줄·위장 덮개·헤스코
   포병 화력진지: 곡사포 두 문(포상 둔덕)·탄약 상자 / 헬기 전진기지: 착륙 패드 'H'·연료 주머니 두 개·바람 자루 */
function v3BaseMesh(f){const T=V3.T,M=v3FortMats(),S=v3SgMats();const g=new T.Group();const R=mulberry(f.id*577+29);
  const add=(geo,mat,x,y,z,rx,ry,rz)=>{const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.rotation.set(rx||0,ry||0,rz||0);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;};
  const B=V3.bsm||(V3.bsm={hesco:new T.MeshStandardMaterial({color:'#a8946a',roughness:1,flatShading:true}),
    pad:new T.MeshStandardMaterial({color:'#5b5a55',roughness:.95}),paint:new T.MeshStandardMaterial({color:'#e8e2cf',roughness:.8}),
    fuel:new T.MeshStandardMaterial({color:'#2c2f25',roughness:.7}),gun:new T.MeshStandardMaterial({color:'#4a5236',roughness:.6,metalness:.3,flatShading:true}),
    sock:new T.MeshStandardMaterial({color:'#e07a2a',roughness:.8})});
  const hesco=(x,z,ry,n)=>{for(let i=0;i<n;i++){const o=add(new T.BoxGeometry(.055,.055,.055),B.hesco,x+Math.cos(ry)*i*.058,.028,z-Math.sin(ry)*i*.058,0,ry,0);o.scale.y=.9+R()*.15;}};
  if(f.k==='toc'){for(const s of [-1,1]){const t=add(new T.CylinderGeometry(.1,.1,.2,4),S.tent,s*.1,.05,0,-Math.PI/2,0,Math.PI/4);t.scale.set(1,1,.5);}
    add(new T.CylinderGeometry(.003,.005,.5,5),S.ant,.2,.25,.1);add(new T.CylinderGeometry(.0025,.004,.36,5),S.ant,-.21,.18,.12);
    add(new T.BoxGeometry(.06,.035,.04),S.olive,.2,.018,-.1);hesco(-.25,-.17,0,9);hesco(-.25,.17,0,9);}
  else if(f.k==='asp'){for(let row=0;row<3;row++)for(let i=0;i<5;i++)add(new T.BoxGeometry(.05,.028+R()*.006,.04),S.box,-.12+i*.06,.015,-.11+row*.11);
    for(let row=0;row<3;row++)add(new T.BoxGeometry(.32,.006,.07),S.tarp,0,.035,-.11+row*.11,0,0,.04*(R()-.5));
    hesco(-.24,-.2,0,9);hesco(-.24,.2,0,9);}
  else if(f.k==='fbat'){for(const s of [-1,1]){const b=new T.Group();b.position.set(s*.16,0,0);g.add(b);
      const m=(geo,mat,x,y,z,rx)=>{const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.rotation.x=rx||0;o.castShadow=true;b.add(o);return o;};
      for(let i=0;i<8;i++){const a=-1.3+i*.37;const o=new T.Mesh(new T.BoxGeometry(.05,.04,.04),M.berm);o.position.set(Math.sin(a)*.13,.02,-Math.cos(a)*.11);o.rotation.y=-a;b.add(o);}
      m(new T.BoxGeometry(.08,.03,.1),B.gun,0,.03,.02);m(new T.CylinderGeometry(.007,.009,.22,6),B.gun,0,.07,-.07,-Math.PI/2+.45);
      for(const t of [-1,1]){const tr=new T.Mesh(new T.BoxGeometry(.012,.01,.13),B.gun);tr.position.set(t*.04,.008,.1);tr.rotation.y=t*.25;b.add(tr);}}
    for(let i=0;i<4;i++)add(new T.BoxGeometry(.045,.025,.03),S.box,-.07+i*.047,.013,.19);}
  else if(f.k==='farp'){add(new T.CylinderGeometry(.24,.24,.006,20),B.pad,0,.003,0);
    add(new T.BoxGeometry(.025,.002,.16),B.paint,-.05,.007,0);add(new T.BoxGeometry(.025,.002,.16),B.paint,.05,.007,0);add(new T.BoxGeometry(.1,.002,.025),B.paint,0,.007,0);
    for(const s of [-1,1]){const b=add(new T.SphereGeometry(.07,10,6),B.fuel,s*.12,.02,.32);b.scale.set(1,.28,.7);}
    add(new T.CylinderGeometry(.002,.002,.12,4),M.post,.3,.06,-.2);add(new T.ConeGeometry(.012,.05,6),B.sock,.32,.11,-.2,0,0,Math.PI/2);}
  const onB=!!f.inBldg;const bsc=onB?0.95:(f.k==='farp'?1.85:f.k==='fbat'?1.55:1.45);const by=typeof v3Top==='function'?v3Top(Math.floor(f.z),Math.floor(f.x)):0;g.scale.set(bsc,Math.min(1.25,bsc),bsc);g.position.set(f.x,by,f.z);g.rotation.y=f.ry||0;return g;}
regWrap('v3FortMesh',7920,'base-mesh',(next,f)=>FORT[f.k]&&FORT[f.k].base?v3BaseMesh(f):next(f));
// 진지 변환: 새 자리로 옮기면 모형도 따라가고, 옮기는 동안은 흐리게
regHook('v3FortFrame',7920,'base-move',()=>{if(!G||!G.base||!V3.fortObj)return;const t=G.time||0;
  for(const f of G.forts||[]){if(!f.base)continue;const o=V3.fortObj.get(f.id);if(!o)continue;const by=typeof v3Top==='function'?v3Top(Math.floor(f.z),Math.floor(f.x)):o.position.y;if(o.position.x!==f.x||o.position.z!==f.z||Math.abs(o.position.y-by)>.01)o.position.set(f.x,by,f.z);
    const mv=f.mv>t;if(o._bsMv!==mv){o._bsMv=mv;o.traverse(m=>{if(m.isMesh&&m.material){if(mv&&!m._bsM){m._bsM=m.material;m.material=m.material.clone();m.material.transparent=true;m.material.opacity=.35;}else if(!mv&&m._bsM){m.material.dispose();m.material=m._bsM;m._bsM=null;}}});}}});
