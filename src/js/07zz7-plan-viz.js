/* ===================== 3D 작전계획 화살표(주공·조공) + 전투 마이크로 피드백 =====================
   1) 3D 전장 위에 아군(또는 관전 세력)의 주공(굵은 청록 실선 화살표)·조공(주황 점선 화살표)·집결지(링)를
      지면에 밀착된 반투명 NATO 전술 리본으로 그려, 작전 축선을 한눈에 읽게 한다.
   2) 3D 라벨(occLabels)로 '주공 목표'·'조공 목표'와 아군 부대의 즉각 상태('제압', '탄약부족')를 표시한다. */
function v3PlanArrow(T,pts,col,w,dashed){
  const g=new T.Group();
  const mat=new T.MeshBasicMaterial({color:col,transparent:true,opacity:dashed?.48:.62,depthWrite:false,side:T.DoubleSide});
  for(let i=0;i<pts.length-1;i++){
    const [x0,z0]=pts[i],[x1,z1]=pts[i+1];
    const dx=x1-x0,dz=z1-z0,len=Math.hypot(dx,dz);
    if(len<.35)continue;
    const ang=Math.atan2(dx,dz);
    const y0=(typeof v3TopAt==='function'?v3TopAt((x0+x1)/2,(z0+z1)/2):0)+.07;
    if(dashed){
      const step=.65,n=Math.max(1,Math.floor(len/step));
      for(let j=0;j<n;j++){
        const t0=(j+.12)/n,t1=Math.min(1,(j+.72)/n);
        const sl=(t1-t0)*len;
        const mx=x0+dx*(t0+t1)/2,mz=z0+dz*(t0+t1)/2;
        const seg=new T.Mesh(new T.PlaneGeometry(w,sl).rotateX(-Math.PI/2),mat);
        seg.position.set(mx,y0,mz);seg.rotation.y=ang;g.add(seg);
      }
    }else{
      const seg=new T.Mesh(new T.PlaneGeometry(w,Math.max(.1,len-.35)).rotateX(-Math.PI/2),mat);
      seg.position.set(x0+dx*.47,y0,z0+dz*.47);seg.rotation.y=ang;g.add(seg);
    }
    // 마지막 구간 끝에 화살촉 삼각형
    if(i===pts.length-2){
      const sh=new T.BufferGeometry();
      const hw=w*2.1,hl=w*2.8;
      sh.setAttribute('position',new T.Float32BufferAttribute([0,0,hl*.5, -hw,0,-hl*.5, hw,0,-hl*.5],3));
      const head=new T.Mesh(sh,mat);
      const hy=(typeof v3TopAt==='function'?v3TopAt(x1,z1):0)+.08;
      head.position.set(x1-dx/len*.25,hy,z1-dz/len*.25);head.rotation.y=ang;g.add(head);
    }
  }
  return g;
}

function v3PlanSync(){
  if(!G||!V3||!V3.on||!V3.T||!V3.scene)return;
  const T=V3.T;
  const n=G.viewer;if(n==null||!G.plan||!G.plan[n])return;
  const P=G.plan[n];
  const mainT=P.main?(P.T||[]).find(x=>x.id===P.main):null;
  const supT=P.sup?(P.T||[]).find(x=>x.id===P.sup):((P.T||[]).find(x=>x.k==='atk'&&x!==mainT&&P.want&&P.want.includes(x.id))||null);
  const sig=(mainT?`${mainT.id}:${mainT.x.toFixed(1)},${mainT.z.toFixed(1)},${mainT.go?1:0}`:'')+'|'+(supT?`${supT.id}:${supT.x.toFixed(1)},${supT.z.toFixed(1)}`:'');
  if(V3._planSig===sig)return;
  V3._planSig=sig;
  if(V3.planG){V3.scene.remove(V3.planG);V3.planG.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose();});V3.planG=null;}
  if(!mainT&&!supT)return;
  const g=new T.Group();g.name='planArrows';V3.planG=g;V3.scene.add(g);

  const originFor=(task)=>{
    const us=(G.units||[]).filter(u=>u.nat===n&&!UT[u.type].fly&&!UT[u.type].logi&&!SELF_RUN[u.type]);
    const assigned=us.filter(u=>P.a&&(P.a['p'+u.pl]===task.id||P.a['u'+u.id]===task.id));
    const src=assigned.length?assigned:us;
    if(src.length)return [src.reduce((a,u)=>a+u.x,0)/src.length,src.reduce((a,u)=>a+u.z,0)/src.length];
    const dp=typeof depotOf==='function'?depotOf(n):null;
    return dp?[dp.x,dp.z]:[N/2,N/2];
  };

  if(mainT){
    const o=originFor(mainT);
    const pts=mainT.asm&&!mainT.go?[o,mainT.asm,[mainT.x,mainT.z]]:[o,[mainT.x,mainT.z]];
    g.add(v3PlanArrow(T,pts,'#38d9ff',.22,false));
    if(mainT.asm&&!mainT.go){
      const rg=new T.Mesh(new T.RingGeometry(.42,.54,24).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#38d9ff',transparent:true,opacity:.55,depthWrite:false,side:T.DoubleSide}));
      const ay=(typeof v3TopAt==='function'?v3TopAt(mainT.asm[0],mainT.asm[1]):0)+.08;
      rg.position.set(mainT.asm[0],ay,mainT.asm[1]);g.add(rg);
    }
  }
  if(supT){
    const o=originFor(supT);
    const pts=supT.asm&&!supT.go?[o,supT.asm,[supT.x,supT.z]]:[o,[supT.x,supT.z]];
    g.add(v3PlanArrow(T,pts,'#fbbf24',.16,true));
  }
}

regHook('rtTick',986,'plan-viz-3d',()=>{if(!G||!V3||!V3.on)return;const s=Math.floor((G.time||0)*2);if(G._pvT===s)return;G._pvT=s;try{v3PlanSync();}catch(e){}});

/* 3D 라벨: 주공·조공 목표 + 아군 부대 제압/탄약부족 즉각 표시 */
regHook('occLabels',8875,'plan-and-micro',function(want){
  if(!G||typeof V3==='undefined'||V3.press)return;
  const n=G.viewer;if(n==null)return;
  const P=G.plan&&G.plan[n];
  if(P){
    const mainT=P.main?(P.T||[]).find(x=>x.id===P.main):null;
    const supT=P.sup?(P.T||[]).find(x=>x.id===P.sup):((P.T||[]).find(x=>x.k==='atk'&&x!==mainT&&P.want&&P.want.includes(x.id))||null);
    // 09k-hud: 목표가 거점이면 거점 이름표 앞에 [주공]/[조공] 딱지를 붙인다(예전엔 같은 자리에 이름표가 하나 더 떠서 글자가 겹쳤다)
    const tagObj=(T,cls,txt)=>{const o=(G.objs||[]).find(o=>Math.hypot(o.c+.5-T.x,o.r+.5-T.z)<1.6);const c=o&&G.map[o.r]&&G.map[o.r][o.c];
      const w=c&&want.get('o'+c.obj);if(!w)return false;if(!w.html.includes('class="pt '))w.html=`<b class="pt ${cls}">${txt}</b>`+w.html;w.busy=true;return true;};
    if(mainT&&!tagObj(mainT,'m','주공')){
      const y=(typeof v3TopAt==='function'?v3TopAt(mainT.x,mainT.z):0)+.82;
      want.set('plan_main',{html:`<span>▶ 주공: ${typeof planName==='function'?planName(mainT):'목표'}</span>`,cls:'v3c v3aw',col:'#38d9ff',p:[mainT.x,y,mainT.z]});
    }
    if(supT&&!tagObj(supT,'s','조공')){
      const y=(typeof v3TopAt==='function'?v3TopAt(supT.x,supT.z):0)+.76;
      want.set('plan_sup',{html:`<span>▷ 조공: ${typeof planName==='function'?planName(supT):'목표'}</span>`,cls:'v3c v3aw',col:'#fbbf24',p:[supT.x,y,supT.z]});
    }
  }
  // 아군 전투 부대 제압 / 탄약 부족 마이크로 배지(최대 6개)
  let shown=0;
  for(const u of G.units||[]){
    if(shown>=6)break;
    if(u.nat!==n||u.dead||UT[u.type].fly||u.inV)continue;
    const dry=typeof amFrac==='function'&&amMax(u)>0&&amFrac(u)<.25;
    const pinned=(u.sup||0)>=.65;
    if(!dry&&!pinned)continue;
    const y=(typeof v3TopAt==='function'?v3TopAt(u.x,u.z):0)+.48;
    const tag=dry?'탄약부족':'제압됨';
    const col=dry?'#ff9838':'#ff5a52';
    want.set('umicro_'+u.id,{html:`<span>${tag}</span>`,cls:'v3c v3aw',col,p:[u.x,y,u.z]});
    shown++;
  }
});
