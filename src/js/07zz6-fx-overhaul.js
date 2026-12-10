/* ===================== 3D 폭발·화재 이펙트 리모델링 =====================
   기존 pfxBlast / pfxFire가 작은 주황 점·단순 스프라이트로 약하게 보이던 문제를 보강한다.
   - 폭발(pfxBlast): 3D 반구 충격파 돔 + 지상 폭풍 링 + 다단 상승 불덩이(백황→주황→검붉음) +
     짙은 유류 흑연 버섯 기둥 + 고고도 불티 다발 + 강화된 순간 섬광
   - 화재(pfxFire): 타오르는 화염 밑바닥 일렁이는 주황 복사광(바닥/잔해 조도감) + 상승 불씨(Ember) 에미터 */
(function(){
  if(typeof pfxBlast==='function'){
    const _pb=pfxBlast;
    pfxBlast=function(x,y,z,s,o){
      _pb.apply(this,arguments);
      if(!V3||!V3.on||!V3.T||!V3.G||!V3.G.fx)return;
      const T=V3.T,sc=Math.max(.5,s||1),sq=Math.sqrt(sc);
      // 1. 3D 반구 충격파 돔 + 지상 폭풍 링
      const domeGeo=V3._swDome||(V3._swDome=new T.SphereGeometry(1,16,10,0,Math.PI*2,0,Math.PI*.52));
      const domeMat=new T.MeshBasicMaterial({color:'#ffe4b8',transparent:true,opacity:.48,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
      const dome=new T.Mesh(domeGeo,domeMat);
      dome.position.set(x,y+.02,z);dome.scale.setScalar(.15*sc);dome.userData.keepGeo=1;
      V3.G.fx.add(dome);
      const t0=performance.now(),dur=360+120*sq;
      V3.fx.push({o:dome,t0,dur,upd:(m,k)=>{
        const e=1-Math.pow(1-k,2.4);
        m.scale.setScalar((.18+e*2.3)*sc);
        m.material.opacity=.46*(1-k)*(1-k);
      }});
      const ringGeo=V3._swRing||(V3._swRing=new T.RingGeometry(.76,1,24).rotateX(-Math.PI/2));
      const ringMat=new T.MeshBasicMaterial({color:'#d8cbb4',transparent:true,opacity:.55,depthWrite:false,side:T.DoubleSide});
      const ring=new T.Mesh(ringGeo,ringMat);
      ring.position.set(x,y+.04,z);ring.scale.setScalar(.2*sc);ring.userData.keepGeo=1;
      V3.G.fx.add(ring);
      V3.fx.push({o:ring,t0,dur:dur*1.35,upd:(m,k)=>{
        const e=1-Math.pow(1-k,2.1);
        m.scale.setScalar((.25+e*3.1)*sc);
        m.material.opacity=.5*(1-k);
      }});
      // 2. 상승 롤링 화염 기둥 + 짙은 흑연 버섯 구름 + 비산 불씨
      if(typeof pfx==='function'&&typeof PFXK==='object'){
        const nCore=Math.min(14,Math.round(5+5*sc));
        for(let i=0;i<nCore;i++){
          const a=Math.random()*6.283,r=Math.random()*.28*sc;
          pfx({x:x+Math.cos(a)*r,y:y+.08*sc,z:z+Math.sin(a)*r,
            vx:Math.cos(a)*(.35+Math.random()*.85)*sq,vy:(.85+Math.random()*1.6)*sq,vz:Math.sin(a)*(.35+Math.random()*.85)*sq,
            drag:2.6,acc:.35,life:(.55+Math.random()*.5)*sq,s0:.28*sc,s1:(.75+Math.random()*.45)*sc,
            k:PFXK.FIRE,col:'#ffbe66',a:.95,fi:.03,rs:(Math.random()-.5)*2.5,wind:.25});
        }
        const nPlume=Math.min(10,Math.round(4+3*sc));
        for(let i=0;i<nPlume;i++){
          const a=Math.random()*6.283,r=Math.random()*.25*sc;
          pfx({x:x+Math.cos(a)*r,y:y+.25*sc,z:z+Math.sin(a)*r,
            vx:Math.cos(a)*(.25+Math.random()*.55)*sc,vy:(.9+Math.random()*1.2)*sq,vz:Math.sin(a)*(.25+Math.random()*.55)*sc,
            drag:.9,acc:.06,life:(9+Math.random()*7)*sq,s0:.36*sc,s1:(1.45+Math.random()*.9)*sc,
            col:i%2?'#1f1c19':'#36312c',a:.88,fi:.04,em:'#ff6b1a',emI:1.35,emK:.045,dl:.06+i*.02,rs:(Math.random()-.5)*.45});
        }
        const nEmb=Math.min(16,Math.round(6+6*sc));
        for(let i=0;i<nEmb;i++){
          const a=Math.random()*6.283,sp=(1.2+Math.random()*3.2)*sq;
          pfx({x,y:y+.12,z,vx:Math.cos(a)*sp,vy:(1.8+Math.random()*3.0)*sq,vz:Math.sin(a)*sp,
            drag:1.4,acc:-2.6,life:.9+Math.random()*1.3,s0:.028,s1:.012,
            k:PFXK.SPARK,col:i%2?'#ffdf8a':'#ff7c2a',a:1,fi:.01,wind:.4});
        }
      }
      if(V3.flash){
        V3.flash.position.set(x,y+.85*sc,z);
        V3.flash.intensity=Math.max(V3.flash.intensity,8*sq);
        V3.flashT=performance.now();
      }
    };
  }

  if(typeof pfxFire==='function'){
    const _pf=pfxFire;
    pfxFire=function(x,z,y,n,dur,spread){
      _pf.apply(this,arguments);
      if(!V3||!V3.on||typeof pfxEmit!=='function'||typeof pfx!=='function'||typeof PFXK!=='object')return;
      const sp=spread||.45,yy=y||.04,sz=Math.min(1.6,.75+(n||2)*.14);
      // 1. 화염 밑바닥 일렁이는 주황 복사광(주변 잔해·건물 벽이 타오르는 느낌)
      pfxEmit({x,y:yy+.06,z,sp,sz,dur,rate:Math.min(5,1.5+(n||2)*.45),fn:e=>{
        pfx({x:e.x+(Math.random()-.5)*e.sp*.6,y:e.y,z:e.z+(Math.random()-.5)*e.sp*.6,
          vy:.12+Math.random()*.18,drag:2,life:.35+Math.random()*.28,
          s0:.38*e.sz,s1:.62*e.sz,k:PFXK.FLASH,col:'#ff7a22',a:.36,fi:.1,wind:.1});
      }});
      // 2. 열기류를 타고 올라가는 불씨(Embers)
      pfxEmit({x,y:yy+.12,z,sp,sz,dur,rate:Math.min(7,2+(n||2)*.7),fn:e=>{
        const a=Math.random()*6.283;
        pfx({x:e.x+(Math.random()-.5)*e.sp*.7,y:e.y,z:e.z+(Math.random()-.5)*e.sp*.7,
          vx:Math.cos(a)*(.15+Math.random()*.25),vy:.55+Math.random()*.85,vz:Math.sin(a)*(.15+Math.random()*.25),
          drag:.4,acc:.08,life:1.1+Math.random()*1.4,s0:.022,s1:.008,
          k:PFXK.SPARK,col:Math.random()<.5?'#ffd27a':'#ff7828',a:.95,fi:.05,wind:.55});
      }});
    };
  }
})();
