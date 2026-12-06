/* ===================== 화면: 선택한 전차의 주포 사각 · 불발탄 (05q-tankarc · 05q2-fuze) =====================
   - 전차 하나를 고르면 차체 둘레 바닥에 붉은 반투명 영역을 그린다: 주포·동축 기관총이 못 내려다보는 곳.
     진한 안쪽은 쪼그린 보병(0.9 m), 옅은 바깥은 엎드린 보병(0.3 m) 기준. 뒤쪽(엔진 갑판 위)이 길게 늘어난다.
   - 불발탄: 반쯤 묻힌 포탄. 공병이 찾으면 붉은·흰 표시 막대가 꽂힌다. */
const TKV={grp:null,key:'',t:0,ux:null};
function tkvGrp(){const T=V3.T;if(!TKV.grp){TKV.grp=new T.Group();TKV.grp.renderOrder=3;V3.scene.add(TKV.grp);}return TKV.grp;}
function tkvClear(g){for(const o of g.children.slice()){g.remove(o);if(o.isMesh&&o.geometry&&o.geometry!==V3.uxoG&&o.geometry!==V3.uxoP)o.geometry.dispose();   // 공유 도형은 남긴다
  if(o.isGroup)for(const c of o.children){if(c.geometry)c.geometry.dispose();if(c.material)c.material.dispose();}if(o.material&&!o.userData.keepMat)o.material.dispose();}}
function tkvFan(u,hT,col,op,y){const T=V3.T;const n=72,P=[0,y,0],I=[];
  for(let i=0;i<=n;i++){const a=i/n*360;const rel=hDeg(a,0);const R=Math.min(3.5,tkDeadR(u,rel,hT));const w=(a+(u.hd??u.face??0))*Math.PI/180;P.push(Math.cos(w)*R,y,Math.sin(w)*R);}
  for(let i=1;i<=n;i++)I.push(0,i+1,i);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);
  const m=new T.Mesh(g,new T.MeshBasicMaterial({color:col,transparent:true,opacity:op,depthWrite:false,side:T.DoubleSide}));m.renderOrder=3;return m;}
function tkvSync(){if(!V3.on||!V3.T||!V3.scene||typeof tkDeadR!=='function')return;const g=tkvGrp();const u=UI&&UI.sel&&G&&G.units&&G.units.includes(UI.sel)?UI.sel:null;
  const tank=u&&u.type==='tank'?u:null;const U=G&&G.uxo||[];
  const k=(tank?`${tank.id}:${Math.round((tank.hd??tank.face??0)/3)}:${Math.round(tank.x*20)}:${Math.round(tank.z*20)}`:'-')+'|'+(G&&G.uxoV||0)+'|'+(V3.seed||0);
  if(k===TKV.key)return;TKV.key=k;tkvClear(g);const T=V3.T;
  if(tank){const y=v3TopAt(tank.x,tank.z)+.025;const W=new T.Group();W.position.set(tank.x,0,tank.z);
    W.add(tkvFan(tank,.3,'#c0392b',.13,y));W.add(tkvFan(tank,.9,'#e74c3c',.24,y+.003));g.add(W);}
  if(U.length){const sh=V3.uxoM||(V3.uxoM=new T.MeshStandardMaterial({color:'#4a4a3a',roughness:.6,metalness:.4}));const red=V3.uxoR||(V3.uxoR=new T.MeshBasicMaterial({color:'#d42a1e'}));const wh=V3.uxoW||(V3.uxoW=new T.MeshBasicMaterial({color:'#f2efe6'}));
    const cg=V3.uxoG||(V3.uxoG=new T.CylinderGeometry(.011,.013,.07,8));const pg=V3.uxoP||(V3.uxoP=new T.BoxGeometry(.006,.05,.006));
    for(const o of U){const y=v3TopAt(o.x,o.z);const m=new T.Mesh(cg,sh);m.position.set(o.x,y+.015,o.z);m.rotation.set(.9,(o.id*1.7)%6.28,.4);m.userData.keepMat=1;g.add(m);
      if(o.mk)for(let i=0;i<2;i++){const p=new T.Mesh(pg,i?wh:red);p.position.set(o.x+.05,y+.025+i*.05,o.z+.03);p.userData.keepMat=1;g.add(p);}}}
}
if(typeof regHook==='function')regHook('v3AnimUnits',7995,'tank-arc',function(){try{tkvSync();}catch(e){}});
