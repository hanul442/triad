/* ===================== GEAR 화면: 미사일 발사 차량·헬기장 주기 헬기·포 견인 행군 (06zg-gear) =====================
   - 미사일 발사 차량(TEL): 8×8 바퀴 차대, 운전실, 뒤쪽 축에 달린 발사대. 발사대가 0°→90°로 일어서고, 미사일은 차량에서 날아오른다.
   - 헬기장: 공격헬기 두 대와 수송헬기 한 대가 주기 자리에 서 있다. 나가 있거나 잃은 기체는 빈자리.
     수송헬기 투입은 헬기장 주기 자리에서 시동·이륙해 날아가고, 내려놓은 뒤 헬기장으로 돌아와 내려앉는다.
     공격헬기는 지상에서 시동, 수직 이륙, 돌아와 내려앉는다(v3AirY).
   - 포병 화력진지 진지 변환: 방렬 해제 → 트럭 두 대가 포를 끌고 길을 따라 행군 → 새 자리 방렬. 반투명 '유령' 대신 실제로 움직인다. */
const GRM=MU;   // 1 m
function grMats(){if(V3.grm)return V3.grm;const T=V3.T;const S=(c,r,m)=>new T.MeshStandardMaterial({color:c,roughness:r??.8,metalness:m??.1});
  V3.grm={od:S('#4e553d',.78,.15),odD:S('#3a4030',.75,.2),tire:S('#1b1c1b',.95,0),glass:S('#26333a',.25,.5),steel:S('#3a3f43',.5,.6),
    msl:S('#d9d6cc',.55,.25),mslR:S('#8a2a22',.6,.2),can:S('#5d6449',.7,.2),tarp:S('#55603f',.92,.02)};return V3.grm;}
function grBox(p,m,w,h,d,x,y,z){const T=V3.T;const o=new T.Mesh(new T.BoxGeometry(w*GRM,h*GRM,d*GRM),m);o.position.set(x*GRM,y*GRM,z*GRM);o.castShadow=true;o.receiveShadow=true;p.add(o);return o;}
function grCyl(p,m,r1,r2,h,x,y,z,rx,rz,seg){const T=V3.T;const o=new T.Mesh(new T.CylinderGeometry(r1*GRM,r2*GRM,h*GRM,seg||10),m);o.position.set(x*GRM,y*GRM,z*GRM);o.rotation.set(rx||0,0,rz||0);o.castShadow=true;p.add(o);return o;}
/* 바퀴 차대: 길이 L(m), 축 수 ax, 운전실 앞(+x) */
function grChassis(g,L,W,ax,M){grBox(g,M.odD,L,.55,W*.8,0,1.05,0);
  const s=L*.78/(ax-1||1);for(let i=0;i<ax;i++){const x=L*.39-(i<2?i*1.55:s*i);for(const z of [-1,1])grCyl(g,M.tire,.55,.55,.42,x,.55,z*W*.45,Math.PI/2,0,14);}
  grBox(g,M.od,2.1,2.0,W,L/2-1.05,2.1,0);grBox(g,M.glass,.08,.7,W*.85,L/2+.02,2.55,0);return g;}
/* 수송 트럭(6×6) */
function grTruck(){const T=V3.T,M=grMats();const g=new T.Group();grChassis(g,7.5,2.5,3,M);grBox(g,M.tarp,4.4,1.8,2.45,-1.3,2.5,0);return g;}
/* 미사일 발사 차량 */
function grTel(f){const T=V3.T,M=grMats();const outer=new T.Group();const g=new T.Group();outer.add(g);
  grChassis(g,12,3,4,M);
  // 발사대: 차체 뒤 끝에 축, 미사일·거치대는 앞(+x)으로 누워 있다가 일어선다
  const er=new T.Group();er.position.set(-5.6*GRM,1.7*GRM,0);g.add(er);
  grBox(er,M.steel,9.5,.35,1.2,4.75,.1,0);for(const z of [-.55,.55])grBox(er,M.steel,.3,1.1,.15,1.5,.6,z);
  const ms=new T.Group();er.add(ms);
  grCyl(ms,M.msl,.46,.46,7.4,4.4,.75,0,0,Math.PI/2,12);grCyl(ms,M.msl,.02,.46,1.6,8.9,.75,0,0,-Math.PI/2,12);
  for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5])grBox(ms,M.mslR,.9,.05,.6,1.1,.75+Math.sin(a)*.5,Math.cos(a)*.5).rotation.x=a;
  grBox(ms,M.mslR,.3,.95,.95,5.6,.75,0);
  // 받침 다리(발사할 때 내린다)
  const legs=[];for(const x of [-5.3,4.2])for(const z of [-1.6,1.6]){const l=grBox(g,M.steel,.3,1.4,.3,x,1.1,z);legs.push(l);}
  outer.userData.er=er;outer.userData.ms=ms;outer.userData.legs=legs;outer.userData.gear='tel';
  const by=typeof v3Top==='function'?v3Top(Math.floor(f.z),Math.floor(f.x)):0;outer.position.set(f.x,by,f.z);outer.rotation.y=f.ry||0;return outer;}
regWrap('v3FortMesh',7930,'gear-tel',(next,f)=>f.k==='tel'?grTel(f):next(f));

/* ---------- 헬기장 셋과 세워 둔 헬기 ----------
   가운데 헬기장(시설 모형) 양옆에 같은 크기의 패드 둘을 더 깐다(콘크리트 원판·노란 원·흰 H·유도등 넷).
   헬기마다 자기 패드에 서 있고, 나간 헬기만 빈자리. 먼저 돌아온 헬기는 다른 헬기를 기다리지 않고 바로 자기 패드에 보인다.
   주기 헬기는 헬기장 축을 보고, 내려앉은 직후엔 회전날개가 천천히 멈춘다. */
function grPad(){const T=V3.T,B=v3BaseMats();const g=new T.Group();const add=(geo,m,x,y,z,rx)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);if(rx)o.rotation.x=rx;o.receiveShadow=true;g.add(o);return o;};
  add(new T.CylinderGeometry(.28,.31,.016,16),B.pad,0,.008,0);add(new T.RingGeometry(.215,.24,32),B.paintY,0,.017,0,-Math.PI/2);
  add(new T.BoxGeometry(.032,.003,.2),B.paintW,-.062,.018,0);add(new T.BoxGeometry(.032,.003,.2),B.paintW,.062,.018,0);add(new T.BoxGeometry(.124,.003,.032),B.paintW,0,.018,0);
  for(const [lx,lz] of [[-.25,-.25],[.25,-.25],[-.25,.25],[.25,.25]]){add(new T.CylinderGeometry(.012,.016,.026,8),B.steel,lx,.014,lz);add(new T.SphereGeometry(.013,8,6),B.lightG,lx,.03,lz);}
  g.scale.setScalar(2.15);return g;}
function grSpin(obj,w){obj.traverse(m=>{if(m.userData.rotor)m.rotation.y+=w;if(m.userData.trot)m.rotation.z+=w*1.4;});}
function grPark(o,f){const T=V3.T;const P=o.userData.park||(o.userData.park={});const n=f.nat;const now=G.time||0;
  if(!P.a){P.a=[0,1].map(()=>{const g=new T.Group();const c=acApacheTpl().clone();c.scale.setScalar(MU);g.add(c);o.add(g);return g;});
    P.t=acHuey(n);for(const p of P.t.userData.pax||[])p.visible=false;o.add(P.t);P.pads=[];}
  const sl=farpSlots(f),S=gearS(n),by=o.position.y,ry=f.ry||0,c=Math.cos(ry),s=Math.sin(ry);
  const loc=(p,obj,lift)=>{const dx=p[0]-f.x,dz=p[1]-f.z;obj.position.set(dx*c-dz*s,(v3TopAt(p[0],p[1])-by)+(lift||0),dx*s+dz*c);obj.rotation.set(0,0,0);};
  const ready=f.prog>=1&&!(f.mv>now);
  // 옆 패드 둘(가운데는 시설 모형의 패드)
  const pk=sl.map(p=>p.join(',')).join(';');if(P.pk!==pk){for(const g of P.pads)o.remove(g);P.pads=[];for(let i=1;i<sl.length;i++){const g=grPad();o.add(g);P.pads.push(g);}P.pk=pk;}
  P.pads.forEach((g,i)=>{g.visible=f.prog>=1;loc(sl[i+1],g,.004);});
  // 공격헬기: 나간 기체 가운데 돌아온 것은 바로 자기 패드에
  const st=S.atk.st,ids=S.atk.ids||[],home=S.atk.home||[],slot=S.atk.slot||{};
  P.land=P.land||{};
  [0,1].forEach(i=>{const g=P.a[i];let vis=ready;
    if(st==='out'||st==='lost'){const id=ids.find(x=>(slot[x]??ids.indexOf(x))===i);vis=ready&&id!=null&&home.includes(id);if(vis&&P.land['a'+i]==null)P.land['a'+i]=now;}
    else if(st==='rearm'&&ids.length){const id=ids.find(x=>(slot[x]??ids.indexOf(x))===i);if(id!=null&&home.includes(id)&&P.land['a'+i]==null)P.land['a'+i]=now;}
    if(st==='park')P.land['a'+i]=null;
    if(!vis&&st==='out')P.land['a'+i]=null;
    g.visible=vis;if(vis){loc(sl[i],g);const k=P.land['a'+i]!=null?Math.max(0,1-(now-P.land['a'+i])/8):0;if(k>0)grSpin(g,k*k*.9);}});
  // 수송헬기: 투입에서 돌아와 내려앉았으면 바로 보인다(헬기장 시각을 grHome에 적어 둠)
  const tq=S.trn.q,hm=(V3.grHome||{})[n];const back=S.trn.st==='out'&&tq&&hm!=null&&hm>=tq.t0;
  const trIn=ready&&S.trn.st!=='lost'&&!((V3.grFly||{})[n]>0)&&(S.trn.st!=='out'||back);P.t.visible=trIn;
  if(trIn){loc(sl[2],P.t);if(hm!=null){const k=Math.max(0,1-(now-hm)/8);if(k>0){if(P.t.userData.hub)P.t.userData.hub.rotation.y-=k*k*.9;if(P.t.userData.trot)P.t.userData.trot.rotation.z+=k*k*1.2;}}}}

/* ---------- 포 견인 행군 ---------- */
function grColumn(f){V3.grCol=V3.grCol||new Map();let C=V3.grCol.get(f.id);const T=V3.T;
  if(!C){C=new T.Group();const B=v3BaseMats();C.userData.parts=[];for(let i=0;i<2;i++){const tr=grTruck();C.add(tr);const gw=new T.Group();v3HowitzerMesh(T,B,gw,0,0,0,Math.PI/2,2.35);C.add(gw);C.userData.parts.push(tr,gw);}
    V3.fortGrp.add(C);V3.grCol.set(f.id,C);}
  return C;}
function grColumnFrame(f,o){const M=f._mv0;const C=grColumn(f);const march=f.gp==='march'&&M&&M.R;C.visible=!!march&&o.visible!==false;
  if(o)o.visible=o.visible&&!march;
  if(!march)return;const s0=M.R.len*f.gk;const off=[0,.62,1.25,1.87];
  C.userData.parts.forEach((p,i)=>{const [x,z,hd]=gearAt(M.R,Math.max(0,s0-off[i]));p.position.set(x,v3TopAt(x,z),z);if(hd!=null)p.rotation.y=-hd;});}

regHook('v3FortFrame',7930,'gear',()=>{if(!G||!V3.fortObj)return;const t=G.time||0;
  for(const f of G.forts||[]){if(!f.base)continue;const o=V3.fortObj.get(f.id);if(!o)continue;
    if(f.k==='tel'&&f.tl){const S=f.tl;o.rotation.y=f.ry||0;const er=o.userData.er;if(er)er.rotation.z=(S.ang||0)*Math.PI/2*.99;
      if(o.userData.ms)o.userData.ms.visible=S.am>0||S.st==='erect'||(S.st==='lower'&&t-(S.fired||0)<.3);
      for(const l of o.userData.legs||[])l.position.y=(1.1-Math.min(1,(S.ang||0)*4)*.45)*GRM;}
    else if(f.k==='farp'){try{grPark(o,f);}catch(e){}}
    else if(f.k==='fbat'){try{grColumnFrame(f,o);}catch(e){}}}
  if(V3.grCol)for(const [id,C] of V3.grCol)if(!(G.forts||[]).some(f=>f.id===id&&f.gp==='march')){C.visible=false;if(!(G.forts||[]).some(f=>f.id===id)){V3.fortGrp.remove(C);V3.grCol.delete(id);}}});
// 진지 변환 중 반투명 '유령'으로 그리던 것은 그만(이제 실제로 끌고 간다)
{const S=typeof HOOKS==='object'&&HOOKS.v3FortFrame;const h=S&&S.list.find(x=>x.id==='base-move');if(h){const f0=h.fn;h.fn=function(){const keep=[];
  try{for(const f of G.forts||[])if(f.base&&f.mv>(G.time||0)){keep.push([f,f.mv]);f.mv=0;}}catch(e){}
  try{return f0.apply(this,arguments);}finally{for(const [f,m] of keep)f.mv=m;}};S.chain=null;}}

/* ---------- 미사일: 발사 차량에서 날아오른다 ---------- */
{const _s=FXH.strikeM;FXH.strikeM=function(j){const ln=GEAR._ln;if(!ln||!V3.on)return _s&&_s(j);j.t=j.t0+ln.T;j.lx=ln.x;j.lz=ln.z;
  const T=V3.T;const gy=v3TopAt(ln.x,ln.z);
  // 발사 연기: 차량 둘레로 흙먼지와 흰 연기
  try{dsDust(ln.x,ln.z,1.1,5200,10,typeof acDustCol==='function'?acDustCol():'#9c9283',gy);for(let i=0;i<6;i++)v3Puff(ln.x+(Math.random()-.5)*.5,gy+.2+i*.05,ln.z+(Math.random()-.5)*.5,'#ece6da',.35,5000,.55);
    v3Burst(ln.x,gy+.4,ln.z,1.2,'#ffcf80',2,3);}catch(e){}
  if(typeof sfx==='function')try{sfx('launch',1.2,ln.x,ln.z);}catch(e){}
  if(j.kind==='tbm'){_s&&_s(j);   // 경고 원·마지막 낙하는 그대로
    const ms=v3MsMesh(.75,'#d8d4cc');ms.rotation.z=Math.PI/2;V3.G.fx.add(ms);let lt=0;const t0=G.time;
    V3.fx.push({o:ms,t0:performance.now(),dur:1e9,upd:(o)=>{const t=(G.time||0)-t0;if(t>3.2||!V3.on){V3.G.fx.remove(o);o.visible=false;return false;}
      const y=gy+.9+t*t*2.4;o.position.set(ln.x+t*t*.05,y,ln.z);const now=performance.now();if(now-lt>35){lt=now;v3Puff(o.position.x,y-.4,ln.z,'#eee8dc',.22+t*.05,6000,.6);}}});
    return;}
  // 순항미사일: 비스듬히 솟아올라(부스터) 낮게 깔려 표적으로
  const ms=v3MsMesh(.5,'#bfbab0');V3.G.fx.add(ms);let lt=0;const t0=G.time,dur=j.t-j.t0;const tx=j.x,tz=j.z;const D=Math.hypot(tx-ln.x,tz-ln.z)||1,ux=(tx-ln.x)/D,uz=(tz-ln.z)/D;
  V3.fx.push({o:ms,t0:performance.now(),dur:1e9,upd:(o)=>{const t=(G.time||0)-t0;if(t>=dur||j.down&&(G.time||0)>=j.t-.05||!V3.on){V3.G.fx.remove(o);o.visible=false;return false;}
    const k=t/dur,boost=Math.min(1,t/1.2);const x=ln.x+ux*D*k,z=ln.z+uz*D*k;const top=v3TopAt(x,z);const cr=Math.max(top+.6,1.4);
    let y=gy+.8+(cr-gy-.8)*boost;if(dur-t<.6)y=top+(y-top)*((dur-t)/.6);o.position.set(x,Math.max(.1,y),z);
    o.rotation.set(0,Math.atan2(-uz,ux),t<1.2?.6*(1-boost):dur-t<.6?-.5:0);
    const now=performance.now();if(now-lt>40){lt=now;v3Puff(x-ux*.2,y,z-uz*.2,'#d6cfc2',t<1.2?.16:.07,2600,.45);}}});};}

/* ---------- 공격헬기 고도: 지상 시동·수직 이륙·착륙 ---------- */
{const _y=v3AirY;v3AirY=function(u){const A=u.air;if(!V3.on||!G||u.type!=='gunship'||!A||!A.ph||A.ph==='fly')return _y(u);
  const t=G.time||0,g=v3TopAt(u.x,u.z),H=GEAR.heli;
  if(A.ph==='spool'){_y(u);return g;}
  if(A.ph==='lift'){const y=_y(u);const k=1-Math.max(0,(A.phT-t)/H.lift);return g+(y-g)*k*k*(3-2*k);}
  if(A.ph==='land'){if(u._gly==null)u._gly=_y(u);const k=1-Math.max(0,(A.phT-t)/H.land);return g+(u._gly-g)*(1-k*k*(3-2*k));}
  return _y(u);};}
/* 지상·이륙·착륙 중엔 공중에서처럼 위아래로 출렁이거나 기수를 숙이지 않는다: 주기 헬기 모습과 똑같이 */
{const _a=v3AnimUnits;v3AnimUnits=function(dt,now){_a(dt,now);if(!V3.uo||!G)return;
  for(const o of V3.uo.values()){const u=o.userData.u;if(!u||u.type!=='gunship'||!u.air||!u.air.ph||u.air.ph==='fly')continue;const b=o.userData.body;
    o.position.x=u.x;o.position.z=u.z;o.position.y=v3UnitY(u);
    if(b){const k=Math.min(1,dt*6),ud=o.userData;ud.pz=(ud.pz??0)*(1-k);ud.bx=(ud.bx??0)*(1-k);b.rotation.z=ud.pz;b.rotation.x=ud.bx;
      b.rotation.y=-(u.face||0)*Math.PI/180;   // 논리 쪽이 이미 헬기장 축으로 천천히 돌려 놓았다
      if(u.air.ph==='spool'){const sp=Math.min(1,1-(u.air.phT-(G.time||0))/GEAR.heli.spool);b.traverse(x=>{if(x.userData.rotor)x.rotation.y-=dt*30*(1-sp*sp);});}}}};}

/* ---------- 수송헬기: 헬기장 주기 자리에서 뜨고, 돌아와 내린다 ---------- */
{const _vh=v3Heli;v3Heli=function(r,c,n){if(!V3.on||GEAR._go||typeof farpUp!=='function'||!farpUp(n))return _vh.apply(this,arguments);
  const T=V3.T;const f=farpF(n),Hh=GEAR.heli,F=HUEY_FLY;const sl=farpSlots(f)[2];const fx=sl[0],fz=sl[1];const [x,z]=v3x(r,c);const y0=v3Top(r,c);
  const tr=trnTransit(f,r,c);const D=Math.max(.01,Math.hypot(fx-x,fz-z)),ux=(fx-x)/D,uz=(fz-z)/D;const k0=Math.min(1,tr.D/Math.max(.01,tr.D0));
  const Dd=F.v0*(F.Ta-F.t1)/2,D0=(F.v0*F.t1+Dd)*k0;const ax=x+ux*D0,az=z+uz*D0;
  const tS=Hh.spool,tL=tS+Hh.lift,tA=tL+tr.cr;const LAND=tA+HELI_T+1.6;
  const H=acHuey(n);const h=H.userData.body;V3.G.fx.add(H);h.rotation.order='YZX';V3.grFly=V3.grFly||{};V3.grFly[n]=(V3.grFly[n]||0)+1;
  V3.hueys=V3.hueys||new Map();V3.hueys.set(key(r,c),H);
  const psiTo=(dx,dz)=>Math.atan2(-dz,dx);const ang=psiTo(-ux,-uz);
  const gF=v3TopAt(fx,fz);const t0=G.time;let lastT=t0,dustT=0,pitch=0,roll=0,spin=0;const hs={};let cruise=gF+F.hov;acAltSmooth(hs,cruise,t0);
  const padPsi=f.ry||0;let yw=padPsi;const dep={x,z,y:y0,psi:ang,v:0,ph:0,lt:0};let done=false;V3.grHome=V3.grHome||{};V3.grHome[n]=null;
  const home=()=>{V3.grHome[n]=G.time;};
  if(typeof sndTrack==='function')try{sndTrack(H,'rotor');}catch(e){}
  V3.fx.push({o:H,t0:performance.now(),dur:1e9,upd:(o)=>{if(done)return false;const t=G.time-t0;const now=performance.now();const dt=Math.max(0,Math.min(.1,G.time-lastT));lastT=G.time;
    spin=Math.min(1,spin+dt/Math.max(.5,tS));if(H.userData.hub)H.userData.hub.rotation.y-=Math.max(.02,dt*34*spin);if(H.userData.trot)H.userData.trot.rotation.z+=Math.max(.03,dt*48*spin);
    let px=fx,pz=fz,py=gF,psi=ang,wp=0,wr=0;
    if(t<tS){py=gF;}
    else if(t<tL){py=gF+F.hov*acSm((t-tS)/Hh.lift);}
    else if(t<tA){const k=(t-tL)/Math.max(.01,tr.cr);px=fx+(ax-fx)*k;pz=fz+(az-fz)*k;cruise=acAltSmooth(hs,acLook(px,pz,-ux,-uz,3.5,1)+F.clr,G.time);py=Math.min(cruise,gF+F.hov+(t-tL)*1.6);wp=-.12;}
    else if(t-tA<F.Ta){const q0=t-tA;let d;if(q0<F.t1){d=D0-F.v0*k0*q0;wp=-.12;}else{const q=(q0-F.t1)/(F.Ta-F.t1);d=Dd*k0*(1-q)*(1-q);wp=.2*Math.min(1,(1-q)/.3);}
      px=x+ux*d;pz=z+uz*d;cruise=acAltSmooth(hs,acLook(px,pz,-ux,-uz,3.5,1)+F.clr,G.time);const hk=acSm((q0-F.t1)/(F.Ta-F.t1));py=cruise+(y0+F.hov-cruise)*hk;px+=0;}
    else if(t-tA<F.Td){const k=(t-tA-F.Ta)/(F.Td-F.Ta);px=x;pz=z;py=y0+F.hov*(1-acSm(k));wp=.03;wr=Math.sin(t*2.3)*.025;}
    else if(t<LAND){px=x;pz=z;py=y0;if(t-tA>=HELI_T)for(const p of H.userData.pax)p.visible=false;}
    else{for(const p of H.userData.pax)p.visible=false;const q=t-LAND;
      if(q<F.lift){px=x;pz=z;py=y0+F.hov*acSm(q/F.lift);dep.y=py;dep.x=x;dep.z=z;}
      else{// 헬기장으로: 기수를 돌려 가속, 가까워지면 감속·하강
        const dx=fx-dep.x,dz=fz-dep.z,d=Math.hypot(dx,dz);const want=psiTo(dx,dz);let dp=want-dep.psi;while(dp>Math.PI)dp-=6.283;while(dp<-Math.PI)dp+=6.283;dep.psi+=Math.max(-1.2*dt,Math.min(1.2*dt,dp));
        if(d>1.2){dep.v=Math.min(Hh.trnV,dep.v+dt*2.2);const st=Math.min(d,dep.v*dt);dep.x+=Math.cos(dep.psi)*st;dep.z+=-Math.sin(dep.psi)*st;
          const tg=Math.max(gF+F.hov,acLook(dep.x,dep.z,Math.cos(dep.psi),-Math.sin(dep.psi),3,1)+F.clr);dep.y+=(tg-dep.y)*Math.min(1,dt*1.5);wp=-.1*Math.min(1,dep.v/Hh.trnV);wr=dp*.3;dep.lt=0;}
        else{dep.lt+=dt;const k=Math.min(1,dep.lt/Hh.land);dep.x+=(fx-dep.x)*Math.min(1,dt*2);dep.z+=(fz-dep.z)*Math.min(1,dt*2);dep.y=dep.y+(gF-dep.y)*acSm(k);wp=.06*(1-k);
          if(k>=1&&Math.abs(Math.atan2(Math.sin(yw-padPsi),Math.cos(yw-padPsi)))<.03){done=true;home();V3.grFly[n]=Math.max(0,(V3.grFly[n]||1)-1);V3.G.fx.remove(H);o.visible=false;return false;}}
        px=dep.x;pz=dep.z;py=dep.y;psi=d>1.2?dep.psi:padPsi;
        if(t>LAND+40){done=true;home();V3.grFly[n]=Math.max(0,(V3.grFly[n]||1)-1);V3.G.fx.remove(H);o.visible=false;return false;}}}
    if(t<tL)psi=padPsi;else if(t<tA+F.Ta)psi=ang;
    // 기수는 정해진 빠르기(초당 1.6 rad)로만 돈다: 주기 방향 → 착륙지 방향 → 헬기장 방향. 내려앉을 땐 헬기장 축과 똑같이
    {let dp=psi-yw;while(dp>Math.PI)dp-=6.283;while(dp<-Math.PI)dp+=6.283;yw+=Math.max(-1.6*dt,Math.min(1.6*dt,dp));if(t<tS)yw=padPsi;psi=yw;}
    const kk=Math.min(1,dt*3.5);pitch+=(wp-pitch)*kk;roll+=(Math.max(-.45,Math.min(.45,wr))-roll)*kk;
    H.position.set(px,py,pz);h.rotation.set(roll,psi,pitch);
    const ag=py-v3TopAt(px,pz);if(t>tS*.6&&ag<1.4&&now-dustT>150-ag*60){dustT=now;const I=1-ag/1.4;const gy=v3TopAt(px,pz)+.03;
      for(let i=0;i<1+Math.round(I*2);i++){const a=Math.random()*6.283;const d=.35+Math.random()*.45;dsDust(px+Math.cos(a)*d,pz+Math.sin(a)*d,.35+I*.45,1400+I*800,1,acDustCol(),gy);}}}});};}
