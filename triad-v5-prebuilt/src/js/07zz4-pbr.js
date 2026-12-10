/* ===================== 07zz4-pbr: 프로시저럴 PBR 재질 & 차량 반동/서스펜션 =====================
   기존 3D 엔진에는 normalMap / roughnessMap이 0개라 모든 표면이 평평한 플라스틱처럼 보였다.
   외부 에셋 없이 브라우저 캔버스에서 경량 프로시저럴 노멀맵·거칠기맵을 생성해
   지형, 건물 외벽, 지붕, 잔해, 콘크리트, 장갑차 재질에 입히고, 차량 사격 반동과 피치 움직임을 추가한다. */
const PBR_STATE={ready:false,maps:null};

function pbrMakeMaps(T){
  if(PBR_STATE.maps)return PBR_STATE.maps;
  if(typeof document==='undefined'||!document.createElement)return null;

  const mkTex=(size,fn,repeat)=>{
    const cv=document.createElement('canvas');
    cv.width=size;cv.height=size;
    const ctx=cv.getContext('2d');
    if(!ctx)return null;
    const img=ctx.createImageData(size,size);
    const d=img.data;
    fn(d,size);
    ctx.putImageData(img,0,0);
    const tx=new T.CanvasTexture(cv);
    tx.wrapS=T.RepeatWrapping;
    tx.wrapT=T.RepeatWrapping;
    if(repeat)tx.repeat.set(repeat,repeat);
    tx.needsUpdate=true;
    return tx;
  };

  // 결정적 해시 노이즈
  const hash=(x,y,s)=>{
    let h=(x*374761393+y*668265263+s*1442695041)|0;
    h=(h^(h>>>13))*1274126177;
    return ((h^(h>>>16))>>>0)/4294967295;
  };

  const makeHeightToNormal=(size,heightFn,strength,repeat)=>{
    const h=new Float32Array(size*size);
    for(let y=0;y<size;y++)for(let x=0;x<size;x++)h[y*size+x]=heightFn(x,y,size);
    return mkTex(size,(d,sz)=>{
      for(let y=0;y<sz;y++){
        const ym=(y-1+sz)%sz,yp=(y+1)%sz;
        for(let x=0;x<sz;x++){
          const xm=(x-1+sz)%sz,xp=(x+1)%sz;
          const dx=(h[y*sz+xp]-h[y*sz+xm])*strength;
          const dy=(h[yp*sz+x]-h[ym*sz+x])*strength;
          const nz=1.0;
          const inv=1/Math.hypot(dx,dy,nz);
          const i=(y*sz+x)*4;
          d[i]=Math.round((-dx*inv*0.5+0.5)*255);
          d[i+1]=Math.round((-dy*inv*0.5+0.5)*255);
          d[i+2]=Math.round((nz*inv*0.5+0.5)*255);
          d[i+3]=255;
        }
      }
    },repeat);
  };

  const makeRough=(size,fn,repeat)=>mkTex(size,(d,sz)=>{
    for(let y=0;y<sz;y++)for(let x=0;x<sz;x++){
      const v=Math.max(0,Math.min(255,Math.round(fn(x,y,sz)*255)));
      const i=(y*sz+x)*4;
      d[i]=v;d[i+1]=v;d[i+2]=v;d[i+3]=255;
    }
  },repeat);

  const soilH=(x,y)=>hash(x,y,1)*0.55+hash(x>>1,y>>1,2)*0.3+hash(x>>2,y>>2,3)*0.15;
  const concH=(x,y)=>hash(x,y,4)*0.4+(((y%16)===0||(x%32)===0)?-0.25:0)+hash(x>>2,y>>2,5)*0.35;
  const armorH=(x,y)=>(((x%16)===0||(y%16)===0)?-0.3:0)+hash(x,y,9)*0.15;

  PBR_STATE.maps={
    soilN:makeHeightToNormal(64,soilH,1.6,12),
    soilR:makeRough(64,(x,y)=>0.78+soilH(x,y)*0.2,12),
    concN:makeHeightToNormal(64,concH,1.8,4),
    concR:makeRough(64,(x,y)=>0.72+hash(x,y,6)*0.22,4),
    armorN:makeHeightToNormal(64,armorH,1.1,2),
    armorR:makeRough(64,(x,y)=>0.45+hash(x,y,10)*0.22,2)
  };
  return PBR_STATE.maps;
}

function pbrApplyMaterials(){
  if(typeof V3==='undefined'||!V3.T||!V3.M)return;
  const T=V3.T,M=V3.M;
  const maps=pbrMakeMaps(T);
  if(!maps)return;

  const patch=(mat,nMap,rMap,nScale,rough)=>{
    if(!mat||mat._pbrPatched)return;
    if(nMap){mat.normalMap=nMap;if(T.Vector2)mat.normalScale=new T.Vector2(nScale,nScale);}
    if(rMap)mat.roughnessMap=rMap;
    if(rough!=null)mat.roughness=rough;
    mat.needsUpdate=true;
    mat._pbrPatched=true;
  };

  patch(M.terr,maps.soilN,maps.soilR,0.55,0.92);
  patch(M.wall,maps.concN,maps.concR,0.45,0.88);
  if(Array.isArray(M.walls))for(const w of M.walls)patch(w,maps.concN,maps.concR,0.45,0.88);
  patch(M.roof,maps.concN,maps.concR,0.5,0.9);
  patch(M.rubble,maps.soilN,maps.soilR,0.75,0.96);
  patch(M.conc,maps.concN,maps.concR,0.5,0.9);
  patch(M.steel,maps.armorN,maps.armorR,0.35,0.52);

  PBR_STATE.ready=true;
}

if(typeof v3Init==='function'){
  const _vi=v3Init;
  v3Init=function(){
    const r=_vi.apply(this,arguments);
    try{pbrApplyMaterials();}catch(e){if(typeof G!=='undefined'&&G)(G.errs=G.errs||[]).push(String(e&&e.stack||e));}
    return r;
  };
}

if(typeof v3BodyMat==='function'){
  const _bm=v3BodyMat;
  v3BodyMat=function(n,done){
    const mat=_bm.apply(this,arguments);
    try{
      if(mat&&!mat._pbrPatched&&typeof V3!=='undefined'&&V3.T){
        const maps=pbrMakeMaps(V3.T);
        if(maps&&maps.armorN){
          mat.normalMap=maps.armorN;
          if(V3.T.Vector2)mat.normalScale=new V3.T.Vector2(0.32,0.32);
          mat.roughnessMap=maps.armorR;
          mat.roughness=done?0.85:0.62;
          mat.metalness=done?0.05:0.22;
          mat.needsUpdate=true;
          mat._pbrPatched=true;
        }
      }
    }catch(e){}
    return mat;
  };
}

// 차량 사격 시 포신/차체 반동 피치
if(typeof v3FxFire==='function'){
  const _ff=v3FxFire;
  v3FxFire=function(a){
    const r=_ff.apply(this,arguments);
    try{
      if(a&&UT[a.type]&&UT[a.type].cls==='veh'&&typeof V3!=='undefined'&&V3.uo&&V3.uo.has(a.id)){
        const obj=V3.uo.get(a.id);
        if(obj)obj.userData._recoil=1.0;
      }
    }catch(e){}
    return r;
  };
}

if(typeof v3Anim==='function'){
  const _va=v3Anim;
  v3Anim=function(dt){
    const r=_va.apply(this,arguments);
    try{
      if(typeof V3!=='undefined'&&V3.uo){
        for(const obj of V3.uo.values()){
          if(obj&&obj.userData&&obj.userData._recoil>0.01){
            obj.userData._recoil*=Math.exp(-(dt||0.016)*11);
            obj.rotation.x=-obj.userData._recoil*0.09;
          }else if(obj&&obj.userData&&obj.userData._recoil){
            obj.userData._recoil=0;
            obj.rotation.x=0;
          }
        }
      }
    }catch(e){}
    return r;
  };
}
