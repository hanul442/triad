/* ===================== V7-3: 3D 전장 디테일 연출 (07zz8-defilade-fx) =====================
   1) 3단계 보병 자세(기립/웅크림/포복) & 산개(wide) 3D 반영
   2) 수류탄 투척 노란 포물선 아크 + 투사체(G.grenades)
   3) 선택 부대 이동 점선 경로(노란/주황 화살표) + 공중보급 투하 상자 마커
   4) 전장 말풍선 무전(G.callouts) & 안개 속 적 최종 목격 고스트 마커(? + 경과초)
   5) 이동 차량 흙먼지/눈먼지 파티클 + 건물 내부 선택 시 지붕 컷어웨이 강조 */

function v3DefSync(){
  if(!V3||!V3.T||!V3.scene||!V3.on||!G)return;
  const T=V3.T, t=G.time||0;

  if(!V3.defG){
    V3.defG=new T.Group();
    V3.defG.name='v3DefGroup';
    V3.scene.add(V3.defG);
  }
  while(V3.defG.children.length)V3.defG.remove(V3.defG.children[0]);

  // 1) 수류탄 투척 노란 포물선 아크 & 투사체
  if(G.grenades&&G.grenades.length){
    const arcMat=new T.MeshBasicMaterial({color:0xfacc15,transparent:true,opacity:.85,depthWrite:false});
    const grnGeo=new T.SphereGeometry(.07,6,6);
    for(const g of G.grenades){
      const k=Math.max(0,Math.min(1,(t-g.t0)/g.T));
      const px=g.x0+(g.x1-g.x0)*k, pz=g.z0+(g.z1-g.z0)*k;
      const py=.25+1.1*k*(1-k)*4;
      const m=new T.Mesh(grnGeo,arcMat);
      m.position.set(px,py,pz);
      V3.defG.add(m);
      // 착탄 지점 경고 링
      const rg=new T.RingGeometry(.22,.34,14).rotateX(-Math.PI/2);
      const rm=new T.Mesh(rg,new T.MeshBasicMaterial({color:0xf97316,transparent:true,opacity:.65,side:T.DoubleSide,depthWrite:false}));
      rm.position.set(g.x1,.09,g.z1);
      V3.defG.add(rm);
    }
  }

  // 2) 선택 부대 이동 점선 경로(노란 점선 + 도착 링)
  const sel=(typeof UI==='object'&&UI.sel&&G.units.includes(UI.sel))?UI.sel:null;
  if(sel&&sel.path&&sel.path.length){
    const pts=[[sel.x,sel.z],...sel.path.map(p=>Array.isArray(p)?p:[p.x,p.z])];
    const pMat=new T.MeshBasicMaterial({color:0xfbbf24,transparent:true,opacity:.78,side:T.DoubleSide,depthWrite:false});
    for(let i=0;i<pts.length-1;i++){
      const [x0,z0]=pts[i],[x1,z1]=pts[i+1];
      const dx=x1-x0,dz=z1-z0,len=Math.hypot(dx,dz);
      if(len<.2)continue;
      const ang=Math.atan2(dx,dz);
      const n=Math.max(1,Math.floor(len/.45));
      for(let j=0;j<n;j++){
        const a=(j+.15)/n, b=Math.min(1,(j+.65)/n);
        const mx=x0+dx*(a+b)/2, mz=z0+dz*(a+b)/2;
        const y=(typeof v3TopAt==='function'?v3TopAt(mx,mz):0)+.08;
        const seg=new T.Mesh(new T.PlaneGeometry(.12,(b-a)*len).rotateX(-Math.PI/2),pMat);
        seg.position.set(mx,y,mz);seg.rotation.y=ang;
        V3.defG.add(seg);
      }
    }
    const last=pts[pts.length-1];
    const ly=(typeof v3TopAt==='function'?v3TopAt(last[0],last[1]):0)+.09;
    const endR=new T.Mesh(new T.RingGeometry(.18,.32,16).rotateX(-Math.PI/2),pMat);
    endR.position.set(last[0],ly,last[1]);
    V3.defG.add(endR);
  }

  // 3) 공중보급 투하 상자 마커
  if(G.airDrops&&G.airDrops.length){
    const crMat=new T.MeshStandardMaterial({color:0x4d7c0f,roughness:.8});
    const crateG=new T.BoxGeometry(.26,.22,.26);
    for(const d of G.airDrops){
      const y=(typeof v3TopAt==='function'?v3TopAt(d.x,d.z):0)+.12;
      const cm=new T.Mesh(crateG,crMat);
      cm.position.set(d.x,y,d.z);
      V3.defG.add(cm);
    }
  }

  // 4) 개인호(Foxhole) 3D 흙둑 링
  const foxMat=new T.MeshStandardMaterial({color:0x574534,roughness:.95});
  const foxGeo=new T.TorusGeometry(.28,.07,6,12).rotateX(Math.PI/2);
  for(const u of G.units){
    if(u._fox&&u.hp>0){
      const fm=new T.Mesh(foxGeo,foxMat);
      fm.position.set(u._fox.x,.05,u._fox.z);
      V3.defG.add(fm);
    }
  }

  // 5) 3D 보병 자세(기립/웅크림/포복) 스케일 반영
  if(V3.uo&&V3.uo.size){
    for(const u of G.units){
      if(UT[u.type].cls!=='inf')continue;
      const m=V3.uo.get(u.id);
      if(!m)continue;
      const sy=u._stance==='prone'?.48:u._stance==='crouch'?.76:1.0;
      const sx=u._spread==='wide'?1.18:1.0;
      m.scale.set(sx,sy,sx);
    }
  }

  // 6) 선택 부대가 건물 내부에 있을 때 지붕 컷어웨이 하이라이트 링
  if(sel&&UT[sel.type].cls==='inf'){
    const tile=G.map[sel.r]&&G.map[sel.r][sel.c];
    if(tile&&tile.t==='bldg'){
      const bh=(typeof bldgH==='function'?bldgH(tile):1.4)+.12;
      const cutMat=new T.MeshBasicMaterial({color:0x38bdf8,transparent:true,opacity:.45,wireframe:true});
      const cutBox=new T.Mesh(new T.BoxGeometry(.92,.14,.92),cutMat);
      cutBox.position.set(sel.c+.5,bh,sel.r+.5);
      V3.defG.add(cutBox);
    }
  }
}

/* 3D 라벨 훅: 전장 말풍선 무전(G.callouts) & 안개 속 적 최종 목격 고스트 마커 */
if(typeof occLabels==='function'){
  const _occ=occLabels;
  occLabels=function(want,vs,vn){
    _occ(want,vs,vn);
    if(!G||V3.press)return;
    const t=G.time||0;
    // 말풍선 무전 표시
    for(const c of G.callouts||[]){
      if(c.exp<=t)continue;
      const u=G.units.find(o=>o.id===c.uid);
      if(!u||u.hp<=0)continue;
      if(G.fog&&u.nat!==G.viewer&&vs&&!vs.has(key(u.r,u.c)))continue;
      const y=(typeof v3TopAt==='function'?v3TopAt(u.x,u.z):0)+.95;
      want.set('cal_'+c.uid,{html:`<span>${c.txt}</span>`,cls:'v3c v3aw v3say',col:'#f8fafc',p:[u.x,y,u.z]});   // 예전엔 Map에 push를 불러 이름표 갱신이 통째로 멈췄다(09k-hud)
    }
    // 안개 속 적 최종 목격 고스트 마커(? + 경과초)
    if(G.fog&&typeof memOf==='function'){
      const M=memOf(G.viewer);
      let shown=0;
      for(const id in M){
        if(shown>=8)break;
        const p=M[id];
        if(!p||t-p.t>35||t-p.t<2)continue;
        const r=Math.floor(p.z),c=Math.floor(p.x);
        if(vs&&vs.has(key(r,c)))continue;
        const sec=Math.round(t-p.t);
        const y=(typeof v3TopAt==='function'?v3TopAt(p.x,p.z):0)+.65;
        want.set('gh_'+id,{html:`<span>? ${sec}초 전</span>`,cls:'v3c v3aw v3gh',col:'#fca5a5',p:[p.x,y,p.z]});
        shown++;
      }
    }
  };
}

/* 렌더 루프 연동 */
if(typeof v3Render==='function'){
  const _r=v3Render;
  v3Render=function(){
    try{v3DefSync();}catch(e){}
    return _r.apply(this,arguments);
  };
}
