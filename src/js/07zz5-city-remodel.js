/* ===================== 3D 도시 건물 옥상 입체화 & 폐허/잔해 리모델링 =====================
   일반 건물이 위에서 볼 때 민무늬 레고 상자처럼 보이는 문제를 없애고, 무너진 건물의 폐허를 현실화한다.
   - 평지붕 건물(dmg < 0.45): 노출된 외벽 변마다 옥상 파라펫 난간(입체 테두리) + 원통형 물탱크(지지대 포함) +
     공조 환기덕트 + 옥상 난간 프레임·위성 접시 — 모두 InstancedMesh로 합쳐 드로우콜 최소화
   - 폐허/대파 건물(rubble 또는 dmg >= 0.55): 비스듬히 무너진 콘크리트 바닥 슬래브 + 절단면에서 튀어나온
     휘어진 철근 다발 + 검게 그을린 파손 잔벽 코너 */
function v3CityDetailBuild(){
  if(!G||!V3.T||!V3.G||!V3.G.city)return;
  const T=V3.T,g=V3.G.city;
  if(V3.cityDetG){g.remove(V3.cityDetG);V3.cityDetG.traverse(o=>{if(o.isMesh&&!o.userData.keepGeo&&o.geometry)o.geometry.dispose();});}
  const dg=new T.Group();dg.name='cityDetail';V3.cityDetG=dg;g.add(dg);

  const parapet=[],tank=[],duct=[],slab=[],rebar=[],scorch=[];
  const baseTiles=new Set();for(const f of G.forts||[])if(f.base&&f.inBldg)baseTiles.add(key(Math.floor(f.z),Math.floor(f.x)));
  const IN=.08;
  const sameB=(r,c,blk,dmg)=>inb(r,c)&&G.map[r][c].t==='bldg'&&blk!=null&&G.map[r][c].blk===blk&&G.map[r][c].bhp/G.map[r][c].bmax>.5&&dmg<.5;

  for(let r=0;r<N;r++)for(let c=0;c<N;c++){
    const x=G.map[r][c],k=key(r,c);
    const [cx,cz]=v3x(r,c);
    const H=s=>v3Hash(k,s);

    if(x.t==='bldg'){
      const dmg=1-x.bhp/x.bmax;
      const h=bldgH(x)*FLOOR_H;
      const topY=.06+h;
      const ks=x.ks||(x.ind?'ware':x.f>=8?'tower':x.dist==='res'&&x.f<=2?'house':'panel');
      const isGable=typeof gableRoof==='function'&&gableRoof(x);

      if(dmg<.45&&!isGable&&ks!=='ware'){
        const sN=sameB(r-1,c,x.blk,dmg),sE=sameB(r,c+1,x.blk,dmg),sS=sameB(r+1,c,x.blk,dmg),sW=sameB(r,c-1,x.blk,dmg);
        const x0=cx-.5+(sW?0:IN),x1=cx+.5-(sE?0:IN),z0=cz-.5+(sN?0:IN),z1=cz+.5-(sS?0:IN);
        const w=x1-x0,d=z1-z0;
        const ph=x.f>=6?.042:.032,pt=.026;
        const pCol=x.f>=8?'#7f858a':'#9d9990';
        // 1. 노출된 4면 옥상 파라펫 난간(입체 지붕 테두리)
        // 깎인 모서리에서는 난간도 비스듬히 꺾는다(v3Cham과 같은 길이 .4)
        const ch=x._ch?v3Cham(r,c):[],cut=(a,e)=>ch.some(q=>q[0]===a&&q[1]===e)?.4:0,nw=cut(-1,-1),ne=cut(-1,1),se=cut(1,1),sw2=cut(1,-1);
        if(!sN)parapet.push({x:(x0+nw+x1-ne)/2,y:topY+ph/2,z:z0+pt/2,sx:w-nw-ne,sy:ph,sz:pt,col:pCol});
        if(!sS)parapet.push({x:(x0+sw2+x1-se)/2,y:topY+ph/2,z:z1-pt/2,sx:w-sw2-se,sy:ph,sz:pt,col:pCol});
        if(!sW)parapet.push({x:x0+pt/2,y:topY+ph/2,z:(z0+nw+z1-sw2)/2,sx:pt,sy:ph,sz:d-nw-sw2,col:pCol});
        if(!sE)parapet.push({x:x1-pt/2,y:topY+ph/2,z:(z0+ne+z1-se)/2,sx:pt,sy:ph,sz:d-ne-se,col:pCol});
        for(const [a,e] of ch)parapet.push({x:(e<0?x0:x1)-e*.19,y:topY+ph/2,z:(a<0?z0:z1)-a*.19,sx:.566,sy:ph,sz:pt,ry:a*e*Math.PI/4,col:pCol});

        const rfc=typeof refCell==='function'&&refCell(r,c);   // 사진대로 지은 거점 지붕에는 얹지 않는다
        // 2. 옥상 원통형 물탱크(일부 건물, 지지 프레임 포함)
        if(!x.lm&&!rfc&&!baseTiles.has(k)&&x.f>=2&&H(410)<.28){
          const tx=cx+(H(411)-.5)*.42,tz=cz+(H(412)-.5)*.42;
          const tr=.055+H(413)*.022,th=.085+H(414)*.035;
          tank.push({x:tx,y:topY+th/2+.022,z:tz,sx:tr,sy:th,sz:tr,col:H(415)<.45?'#4c6e8a':'#a8aeb2'});
          duct.push({x:tx,y:topY+.011,z:tz,sx:tr*1.6,sy:.022,sz:tr*1.6,col:'#4c5052'});
        }
        // 3. 옥상 금속 환기덕트 / 공조기 파이프
        if(!x.lm&&!rfc&&!baseTiles.has(k)&&x.f>=3&&H(420)<.42){
          const dx=cx+(H(421)-.5)*.38,dz=cz+(H(422)-.5)*.38,ew=H(423)>.5;
          duct.push({x:dx,y:topY+.022,z:dz,sx:ew?.24:.05,sy:.036,sz:ew?.05:.24,col:'#7e8588'});
        }
      }
      // 대파 진행 건물(dmg >= 0.55): 옥상·외벽에 꺾인 철근과 그을음 파편 추가
      if(dmg>=.55){
        for(let i=0;i<5;i++){
          const a=H(450+i)*6.283,rr=.22+H(460+i)*.18;
          rebar.push({x:cx+Math.cos(a)*rr,y:topY+.02,z:cz+Math.sin(a)*rr,
            sx:.008,sy:.12+H(470+i)*.09,sz:.008,
            rx:(H(480+i)-.5)*1.1,rz:(H(490+i)-.5)*1.1,col:'#382a22'});
        }
      }
    }
    else if(x.t==='rubble'){
      // 폐허 타일: 비스듬히 기울어진 콘크리트 슬래브 3~4장 + 튀어나온 휘어진 철근 7가닥 + 그을린 파손 코너 잔벽
      const nSlab=3+Math.floor(H(500)*2);
      for(let i=0;i<nSlab;i++){
        const a=H(510+i)*6.283,rr=.08+H(520+i)*.26;
        const sw=.22+H(530+i)*.24,sd=.18+H(540+i)*.22;
        const tilt=.25+H(550+i)*.55;
        slab.push({
          x:cx+Math.cos(a)*rr,y:.05+H(560+i)*.07,z:cz+Math.sin(a)*rr,
          sx:sw,sy:.028,sz:sd,
          rx:(H(570+i)-.5)*tilt*2,ry:H(580+i)*6.28,rz:(H(590+i)-.5)*tilt*2,
          col:i%2?'#7d7870':'#68635c'
        });
      }
      // 휘어진 노출 철근 다발
      for(let i=0;i<7;i++){
        const a=H(610+i)*6.283,rr=.06+H(620+i)*.34;
        rebar.push({
          x:cx+Math.cos(a)*rr,y:.06+H(630+i)*.07,z:cz+Math.sin(a)*rr,
          sx:.007,sy:.14+H(640+i)*.14,sz:.007,
          rx:(H(650+i)-.5)*1.4,ry:H(660+i)*3,rz:(H(670+i)-.5)*1.4,
          col:'#3a2920'
        });
      }
      // 그을린 파손 L자 잔벽(일부 타일)
      if(H(680)<.65){
        const sx=H(681)>.5?1:-1,sz=H(682)>.5?1:-1;
        const wh=.1+H(683)*.18;
        scorch.push({x:cx+sx*.26,y:wh/2+.01,z:cz+sz*.12,sx:.045,sy:wh,sz:.3,col:'#4c4844'});
        scorch.push({x:cx+sx*.12,y:wh*.75/2+.01,z:cz+sz*.26,sx:.28,sy:wh*.75,sz:.045,col:'#5a554f'});
      }
    }
  }

  const maps=typeof pbrMakeMaps==='function'?pbrMakeMaps(T):null;
  const mkMat=(rough,metal,nMap,rMap,flat)=>{
    const o={color:'#ffffff',roughness:rough,metalness:metal||0,flatShading:!!flat};
    if(nMap){o.normalMap=nMap;if(T.Vector2)o.normalScale=new T.Vector2(.45,.45);}
    if(rMap)o.roughnessMap=rMap;
    const m=new T.MeshStandardMaterial(o);
    if(typeof v3FowMat==='function')v3FowMat(m);
    return m;
  };
  const M=V3.cdMats||(V3.cdMats={
    conc:mkMat(.92,.03,maps&&maps.concN,maps&&maps.concR,true),
    metal:mkMat(.55,.52,maps&&maps.armorN,maps&&maps.armorR,false),
    rebar:mkMat(.72,.6,maps&&maps.armorN,maps&&maps.armorR,false)
  });
  const Gx=V3.cdGeos||(V3.cdGeos={
    box:new T.BoxGeometry(1,1,1),
    cyl:new T.CylinderGeometry(1,1,1,10)
  });
  for(const [L,geo,mat] of [
    [parapet,Gx.box,M.conc],
    [tank,Gx.cyl,M.metal],
    [duct,Gx.box,M.metal],
    [slab,Gx.box,M.conc],
    [scorch,Gx.box,M.conc],
    [rebar,Gx.box,M.rebar]
  ]){
    const im=v3Inst(dg,geo,mat,L);
    if(im){im.userData.keepGeo=1;im.userData.keepMat=1;}
  }
}

if(typeof v3BuildCity==='function'){
  const _bc=v3BuildCity;
  v3BuildCity=function(){const r=_bc.apply(this,arguments);try{v3CityDetailBuild();}catch(e){console.warn(e);}return r;};
}
