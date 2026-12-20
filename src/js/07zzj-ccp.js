/* ===================== 환자집결지 화면 (2026-12-20) =====================
   한서 "환자집결지 기능 점검 + 외관 점검", "의무후송헬기 환자집결지에 사람 내려놓기".
   예전(07t-cas): 지름 반 칸쯤 되는 세모 천막 하나·빈 들것 셋·흰 깃발. 환자가 몇이 누워 있는지 보이지 않았다.
   이제:
     - 아치 의료 천막 둘(07zzf 구호소와 같은 짜임을 병사 키에 맞춘 크기: 길이 6m·5m, 높이 2m), 지붕·옆 적십자, 적십자 깃발,
       발전기, 의료 상자, 모래주머니. 입구는 헬기 착륙 지대 쪽.
     - 천막 앞 들것 여덟 자리: 치료받는 환자 수만큼 들것 위에 사람이 눕는다(복귀하거나 포로가 되면 빈다).
     - 의무병: 환자가 있으면 누운 환자 곁에 무릎 꿇고 처치(한 명은 늘 입구에 선다).
     - 헬기 착륙 지대: 어두운 원판에 흰 H, 네 귀퉁이 주황 표지판(VS-17).
     - 의무후송 헬기가 내려앉아 내려놓을 때: 들것 조 둘(두 사람이 들것을 든다)이 헬기와 천막 사이를 오가며 한 명씩 옮긴다.
   적 환자집결지는 보일 때만. 끄기: CCP.off=1. */
function ccpMats(){if(V3.ccpm)return V3.ccpm;const T=V3.T;const S=(c,r)=>new T.MeshStandardMaterial({color:c,roughness:r??.85});
  return V3.ccpm={pad:S('#3a3b37',.95),white:S('#ecebe4',.8),orange:S('#e8662a',.7),litter:S('#58603f',.95),pole:S('#3b3f38',.6),blanket:S('#5d6a4a',.95)};}
function ccpLitter(par,n,x,z,ry){const T=V3.T,M=ccpMats();const s=new T.Group();s.position.set(x,0,z);s.rotation.y=ry||0;par.add(s);
  const a=(geo,m,px,py,pz,rz)=>{const o=new T.Mesh(geo,m);o.position.set(px,py,pz);if(rz)o.rotation.z=rz;o.castShadow=true;s.add(o);return o;};
  // 들것(NATO 접이식, 약 2.3m): 막대 둘·천·작은 다리. 병사 모형 키 .153(=1.8m)에 맞춘다
  for(const q of [-.026,.026])a(new T.CylinderGeometry(.003,.003,.2,6),M.pole,0,.012,q,Math.PI/2);a(new T.BoxGeometry(.17,.003,.05),M.litter,0,.012,0);
  for(const x of [-.07,.07])for(const q of [-.024,.024])a(new T.BoxGeometry(.004,.012,.004),M.pole,x,.006,q);
  const fig=v3CasFig(n,true);fig.position.set(.075,.014,0);fig.visible=false;s.add(fig);s.userData.fig=fig;
  const bl=a(new T.BoxGeometry(.09,.012,.052),M.blanket,-.02,.026,0);bl.visible=false;s.userData.bl=bl;   // 덮은 모포(다리 쪽)
  return s;}
/* 아치 모듈 천막(07zzf 구호소와 같은 짜임, 크기만 제대로): 덮개·끝벽·갈빗대·지붕과 옆 적십자·출입 전실·(깃발) */
function ccpTent(L,Rr,flag,n){const T=V3.T,M=typeof rl2M==='function'?rl2M():{canvas:ccpMats().litter,canvasD:ccpMats().litter,white:ccpMats().white,red:ccpMats().orange,dark:ccpMats().pad,pole:ccpMats().pole};
  const g=new T.Group();const sy=.92;const add=(geo,m,x,y,z,rx,ry,rz)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx||0,ry||0,rz||0);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;};
  const arch=new T.CylinderGeometry(Rr,Rr,L,22,1,true,-Math.PI/2,Math.PI);arch.rotateZ(Math.PI/2);arch.scale(1,sy,1);add(arch,M.canvas,0,0,0).material.side=2;
  for(const s of [-1,1]){const e=new T.CircleGeometry(Rr,22,0,Math.PI);e.scale(1,sy,1);add(e,M.canvasD,s*L/2,0,0,0,s*Math.PI/2,0).material.side=2;}
  for(let i=0;i<6;i++){const x=-L/2+.02+i*(L-.04)/5;const rb=new T.TorusGeometry(Rr*1.01,.004,4,20,Math.PI);rb.scale(1,sy,1);add(rb,M.canvasD,x,0,0,0,Math.PI/2,0);}
  const top=Rr*sy+.002,cs=Rr*.75;add(new T.BoxGeometry(cs,.002,cs),M.white,0,top,0);add(new T.BoxGeometry(cs*.72,.003,cs*.22),M.red,0,top+.001,0);add(new T.BoxGeometry(cs*.22,.003,cs*.72),M.red,0,top+.001,0);
  for(const s of [-1,1]){const p=new T.Group();p.position.set(0,Rr*sy*.62,s*Rr*.79);p.rotation.x=s*-.66;g.add(p);const a=(geo,m)=>{const o=new T.Mesh(geo,m);p.add(o);};
    a(new T.BoxGeometry(cs*.8,cs*.8,.002),M.white);a(new T.BoxGeometry(cs*.58,cs*.17,.003),M.red);a(new T.BoxGeometry(cs*.17,cs*.58,.003),M.red);}
  const v=new T.CylinderGeometry(Rr*.62,Rr*.62,.09,16,1,true,-Math.PI/2,Math.PI);v.rotateZ(Math.PI/2);v.scale(1,sy,1);add(v,M.canvas,L/2+.045,0,0).material.side=2;
  add(new T.BoxGeometry(.003,Rr*.55,Rr*.6),M.dark,L/2+.09,Rr*.28,0);
  if(flag){add(new T.CylinderGeometry(.003,.004,.34,6),M.pole,L/2+.12,.17,-Rr-.04);const fl=new T.Group();fl.position.set(L/2+.12,.3,-Rr-.04);g.add(fl);fl.userData.flag=1;
    const a=(geo,m,x)=>{const o=new T.Mesh(geo,m);o.position.set(x,0,0);fl.add(o);o.castShadow=true;};a(new T.BoxGeometry(.1,.065,.002),M.white,.05);a(new T.BoxGeometry(.045,.013,.003),M.red,.05);a(new T.BoxGeometry(.013,.045,.003),M.red,.05);g.userData.fl=fl;}
  return g;}
/* 환자집결지 한 벌(세력 n) */
function ccpBuild(n,c){const T=V3.T,M=ccpMats();const g=new T.Group();
  // 입구(+x)를 착륙 지대 쪽으로, 착륙 지대가 없으면 지도 가운데 쪽으로
  const lz=c.lz;const ry=lz?-Math.atan2(lz[1]-c.z,lz[0]-c.x):-Math.atan2(N/2-c.z,N/2-c.x);g.userData.ry=ry;
  const inner=new T.Group();inner.rotation.y=ry;g.add(inner);
  const tent=(x,z,L,Rr,flag)=>{const o=ccpTent(L,Rr,flag,n);o.position.set(x,0,z);inner.add(o);return o;};
  // 아치 천막 둘: 길이 약 6m·5m, 높이 2m(병사 키 .153=1.8m)
  tent(-.24,-.2,.5,.19,1);tent(-.27,.25,.42,.17,0);
  // 의료 상자·발전기·모래주머니(제 크기)
  {const M2=typeof rl2M==='function'?rl2M():null;const W=M2?M2.crateW:M.white,Rd=M2?M2.red:M.orange;
    for(let i=0;i<3;i++){const b=new T.Mesh(new T.BoxGeometry(.05,.035,.035),W);b.position.set(.04+i*.058,.018,-.43);b.castShadow=true;inner.add(b);
      for(const [w,d] of [[.026,.008],[.008,.026]]){const c2=new T.Mesh(new T.BoxGeometry(w,.002,d),Rd);c2.position.set(.04+i*.058,.036,-.43);inner.add(c2);}}
    const gen=new T.Mesh(new T.BoxGeometry(.08,.05,.05),M2?M2.gen:M.pad);gen.position.set(-.45,.025,.02);gen.castShadow=true;inner.add(gen);
    if(typeof v3FortGeos==='function'&&typeof v3FortMats==='function'){const FM=v3FortMats(),bg=v3FortGeos().bag;for(let i=0;i<9;i++){const o=new T.Mesh(bg,i%3?FM.bag:FM.bagDark);o.position.set(-.52+i*.07,.012,-.47);o.rotation.y=(i%2-.5)*.15;o.castShadow=true;inner.add(o);}}}
  // 천막 앞 들것 여덟(두 줄, 입구 쪽)
  const L=[];for(let i=0;i<8;i++){const row=i>>2,k=i%4;L.push(ccpLitter(inner,n,.2+row*.23,-.27+k*.18,.06*((i*7)%3-1)));}
  g.userData.lit=L;
  // 의무병 셋: 둘은 환자 곁(무릎), 하나는 입구
  const med=[];for(let i=0;i<3;i++){const f=v3CasFig(n,false,i<2?'reload':'move');inner.add(f);med.push(f);}
  med[2].position.set(.05,0,.02);med[2].rotation.y=0;g.userData.med=med;
  g.position.set(c.x,v3TopAt(c.x,c.z),c.z);
  // 헬기 착륙 지대: 어두운 원판, 흰 H, 주황 표지판 넷
  if(lz){const p=new T.Group();const y=v3TopAt(lz[0],lz[1])+.003;p.position.set(lz[0],y,lz[1]);p.rotation.y=ry;
    // 다진 흙 원판(지름 약 13m), 흰 H(돌을 칠해 깐 것), 귀퉁이 주황 표지판(VS-17) 넷
    const d=new T.Mesh(new T.CylinderGeometry(.55,.55,.004,32),M.pad);d.receiveShadow=true;p.add(d);
    for(const z of [-.1,.1]){const b=new T.Mesh(new T.BoxGeometry(.3,.003,.045),M.white);b.position.set(0,.003,z);p.add(b);}
    {const b=new T.Mesh(new T.BoxGeometry(.045,.003,.2),M.white);b.position.y=.003;p.add(b);}
    for(const [a,b] of [[.4,.4],[-.4,.4],[.4,-.4],[-.4,-.4]]){const o=new T.Mesh(new T.BoxGeometry(.09,.003,.03),M.orange);o.position.set(a,.002,b);o.rotation.y=Math.PI/4*(a*b>0?1:-1);p.add(o);}
    g.userData.pad=p;}
  g.userData.key=`${G.seed}|${c.x},${c.z}`;return g;}
/* 들것 조(헬기 → 천막) */
function ccpTeam(n){const T=V3.T,M=ccpMats();const o=new T.Group();const a=v3CasFig(n,false,'move'),b=v3CasFig(n,false,'move');a.position.x=.12;b.position.x=-.12;o.add(a);o.add(b);
  for(const q of [-.026,.026]){const r=new T.Mesh(new T.CylinderGeometry(.003,.003,.24,6),M.pole);r.rotation.z=Math.PI/2;r.position.set(0,.068,q);o.add(r);}
  const l=new T.Mesh(new T.BoxGeometry(.17,.003,.05),M.litter);l.position.y=.068;o.add(l);const p=v3CasFig(n,true);p.position.set(.075,.07,0);o.add(p);
  o.userData={a,b,l,p};return o;}
function ccpFrame(){if(!V3.on||!G||!G.order||!V3.G||!V3.G.units)return;const vn=G.viewer;const t=G.time||0,now=performance.now();
  V3.ccp2=V3.ccp2||new Map();V3.ccpTm=V3.ccpTm||new Map();
  const vs=G.fog&&typeof visSet==='function'?visSet(vn):null;const see=(x,z)=>!vs||vs.has(key(Math.floor(z),Math.floor(x)));
  for(const n of G.order){const c=ccpBase(n);if(c.lz===undefined&&typeof ccpLzOf==='function')ccpLzOf(n);let g=V3.ccp2.get(n);const k=`${G.seed}|${c.x},${c.z}`;
    if(g&&(g.userData.key!==k||!g.parent)){if(g.parent)g.parent.remove(g);if(g.userData.pad&&g.userData.pad.parent)g.userData.pad.parent.remove(g.userData.pad);V3.ccp2.delete(n);g=null;}
    const vis=!CCP.off&&(n===vn||!G.fog||see(c.x,c.z));
    if(!g){if(!vis)continue;g=ccpBuild(n,c);V3.G.units.add(g);if(g.userData.pad)V3.G.units.add(g.userData.pad);V3.ccp2.set(n,g);}
    g.visible=vis;if(g.userData.pad)g.userData.pad.visible=vis;if(!vis)continue;
    // 누운 환자 수(헬기가 옮기는 중이면 옮긴 만큼 더)
    let k2=typeof ccpPatients==='function'?ccpPatients(n):0;
    for(const u of G.units)if(u.nat===n&&u.type==='medh'&&u.mh&&u.mh.ph==='unload'&&u.mh.dest&&u.mh.dest.k==='ccp')k2+=ccpDone(u,t);
    const L=g.userData.lit;L.forEach((l,i)=>{l.userData.fig.visible=i<k2;});
    // 의무병: 누운 환자 곁에 무릎 꿇고, 없으면 천막 곁에 선다
    const md=g.userData.med;for(let i=0;i<2;i++){const f=md[i];const l=k2>i?L[i]:null;
      if(l){f.position.set(l.position.x+.04,0,l.position.z+.075);f.rotation.y=-Math.PI/2;if(typeof v3FigPose==='function')v3FigPose(f,'reload');}
      else{f.position.set(.12,0,-.1+i*.2);f.rotation.y=Math.PI*(i?.6:-.4);if(typeof v3FigPose==='function')v3FigPose(f,'move');}}
    L.forEach((l,i)=>{l.userData.bl.visible=i<k2;});
    md[2].rotation.y=Math.sin(now/2300+n)*.6;if(!g.userData.fls){g.userData.fls=[];g.traverse(q=>{if(q.userData&&q.userData.flag)g.userData.fls.push(q);});}for(const q of g.userData.fls)q.rotation.y=Math.sin(now/600+n)*.35;}
  // 들것 조
  const live=new Set();
  for(const u of G.units){if(u.type!=='medh'||!u.mh||u.mh.ph!=='unload'||!u.mh.dest||u.mh.dest.k!=='ccp')continue;if(G.fog&&u.nat!==vn&&!see(u.x,u.z))continue;
    const M=u.mh,c=ccpBase(u.nat);let A=V3.ccpTm.get(u.id);if(!A){A=[ccpTeam(u.nat),ccpTeam(u.nat)];for(const o of A)V3.G.units.add(o);V3.ccpTm.set(u.id,A);}live.add(u.id);
    const n0=M.load.length,U=AL.unl;const g=V3.ccp2.get(u.nat);const ex=c.x+(g?Math.cos(-g.userData.ry)*.2:0),ez=c.z+(g?Math.sin(-g.userData.ry)*.2:0);
    A.forEach((o,j)=>{let q=-1,wave=-1;for(let w=0;w*U.teams+j<n0;w++){const s=(M.u0||0)+U.t0+w*U.per;if(t>=s&&t<s+U.per){q=(t-s)/U.per;wave=w;}}
      if(q<0){o.visible=false;return;}o.visible=true;const go=q<.5,f=go?q*2:1-(q-.5)*2;const ox=u.x+(ex-u.x)*f,oz=u.z+(ez-u.z)*f;
      const L2=Math.hypot(ex-u.x,ez-u.z)||1,px=-(ez-u.z)/L2*(j?.11:-.11),pz=(ex-u.x)/L2*(j?.11:-.11);   // 두 조는 나란히
      o.position.set(ox+px,v3TopAt(ox+px,oz+pz),oz+pz);o.rotation.y=-Math.atan2((ez-u.z)*(go?1:-1),(ex-u.x)*(go?1:-1));o.userData.p.visible=go;
      const sw=Math.sin(now/90+j)*.5;for(const fg of [o.userData.a,o.userData.b])if(fg.userData.legL){fg.userData.legL.rotation.z=sw;fg.userData.legR.rotation.z=-sw;}});}
  for(const [id,A] of V3.ccpTm)if(!live.has(id)){for(const o of A)if(o.parent)o.parent.remove(o);V3.ccpTm.delete(id);}}
/* 헬기에서 천막까지 이미 옮긴 환자 수 */
function ccpDone(u,t){const M=u.mh,U=AL.unl;let k=0;for(let i=0;i<M.load.length;i++){const w=Math.floor(i/U.teams);if(t>=(M.u0||0)+U.t0+w*U.per+U.per*.5)k++;}return k;}
{const _f=v3AirFrame;v3AirFrame=function(now,dt){_f.apply(this,arguments);try{ccpFrame();}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}};}
