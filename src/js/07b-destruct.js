/* ===================== DESTRUCTION: 바닥 흔적·먼지·불·잔해 =====================
   파괴는 이 게임의 볼거리다. 한 번 맞은 자리는 그대로 남는다:
   - 바닥 흔적(구덩이·그을음·파편 자국)은 지면 캔버스에 바로 그리고, 목록에 두었다가 지도를 다시 그릴 때 재생한다.
   - 먼지 구름은 수십 초 머물며 바람에 흘러가고, 작은 불길은 한동안 일렁이고, 부서진 차량은 그 자리에 남는다. */
const DS={wind:[.045,.018]};
function dsInit(){const el=$('#v3d-grain');if(!el)return;const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');const im=g.createImageData(128,128);const R=mulberry(31);
  for(let i=0;i<im.data.length;i+=4){const v=96+R()*64|0;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255;}g.putImageData(im,0,0);el.style.backgroundImage=`url(${c.toDataURL()})`;
  // 울퉁불퉁한 먼지 덩어리 무늬: 둥근 안개가 아니라 덩어리진 구름으로 보이게
  V3.puffD=v3Tex(96,96,(g2)=>{const R2=mulberry(77);for(let i=0;i<9;i++){const x=28+R2()*40,y=28+R2()*40,r=14+R2()*18;const gr=g2.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.95)');gr.addColorStop(.6,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');g2.fillStyle=gr;g2.fillRect(0,0,96,96);}});}
/* ---------- 바닥 흔적 ---------- */
function dsScar(kind,x,z,r,seed){if(!V3.on)return;const sc={k:kind,x,z,r,s:seed??Math.random()*1e6|0};if(!V3.scars||V3.scars.seed!==V3.seed)V3.scars={seed:V3.seed,list:[]};V3.scars.list.push(sc);if(V3.scars.list.length>900)V3.scars.list.shift();dsDraw(sc);dsGroundUp();}
/* 땅 그림 다시 올리기: 자국마다 바로 올리면 큰 지도에선 수십 MB짜리 그림을 1초에 수십 번 GPU로 다시 보낸다(휴대폰 탭이 꺼지는 원인).
   잠깐 모아 한 번에 올린다(휴대폰 .8초, 그 밖 .25초). */
function dsGroundUp(){if(!V3.gtex||V3.gUpT)return;const ms=typeof LITE==='object'&&LITE.phone?800:250;
  V3.gUpT=setTimeout(()=>{V3.gUpT=0;if(V3.gtex)V3.gtex.needsUpdate=true;},ms);}
function dsReplay(){if(!V3.scars||V3.scars.seed!==V3.seed){V3.scars={seed:V3.seed,list:[]};dsPrewar();}for(const sc of V3.scars.list)dsDraw(sc);dsAmbientBuild();}
function dsDraw(sc){const g=V3.gctx,P=V3.gP;if(!g)return;const R=mulberry(sc.s);const X=sc.x*P,Y=sc.z*P,rr=sc.r*P;g.save();g.translate(X,Y);
  if(sc.k==='crater'){// 구덩이: 어두운 안쪽, 밝은 흙 테두리, 둘레로 흩어진 흙
    for(let i=0;i<26;i++){const a=R()*6.283,d=rr*(1+R()*1.6);g.fillStyle=R()<.5?'rgba(20,17,13,.5)':'rgba(120,106,84,.45)';g.beginPath();g.arc(Math.cos(a)*d,Math.sin(a)*d,1+R()*3,0,7);g.fill();}
    let gr=g.createRadialGradient(0,0,0,0,0,rr*1.5);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.55,'rgba(0,0,0,0)');gr.addColorStop(.75,'rgba(135,118,92,.32)');gr.addColorStop(1,'rgba(135,118,92,0)');g.fillStyle=gr;g.beginPath();for(let j=0;j<14;j++){const a=j/14*6.283,d=rr*1.5*(.8+R()*.4);g[j?'lineTo':'moveTo'](Math.cos(a)*d,Math.sin(a)*d);}g.closePath();g.fill();
    gr=g.createRadialGradient(0,0,0,0,0,rr);gr.addColorStop(0,'rgba(10,9,8,.95)');gr.addColorStop(.6,'rgba(22,19,16,.85)');gr.addColorStop(1,'rgba(40,36,30,0)');g.fillStyle=gr;g.beginPath();for(let j=0;j<12;j++){const a=j/12*6.283,d=rr*(.75+R()*.45);g[j?'lineTo':'moveTo'](Math.cos(a)*d,Math.sin(a)*d);}g.closePath();g.fill();}
  else if(sc.k==='scorch'){// 그을음: 검은 얼룩
    const gr=g.createRadialGradient(0,0,0,0,0,rr);gr.addColorStop(0,'rgba(8,7,6,.8)');gr.addColorStop(.5,'rgba(14,12,10,.5)');gr.addColorStop(1,'rgba(20,18,15,0)');g.fillStyle=gr;g.beginPath();for(let j=0;j<12;j++){const a=j/12*6.283,d=rr*(.7+R()*.5);g[j?'lineTo':'moveTo'](Math.cos(a)*d,Math.sin(a)*d);}g.closePath();g.fill();}
  else if(sc.k==='spray'){// 파편 자국: 검은 점과 옅은 콘크리트 가루가 넓게 흩어진다
    const n=Math.round(rr*2.2);for(let i=0;i<n;i++){const a=R()*6.283,d=Math.pow(R(),.6)*rr;const dk=R()<.62;g.fillStyle=dk?`rgba(12,11,9,${.35+R()*.45})`:`rgba(170,160,140,${.25+R()*.35})`;const s=dk?1+R()*2.2:1+R()*1.4;g.fillRect(Math.cos(a)*d,Math.sin(a)*d,s,s);}}
  else if(sc.k==='rubble'){// 무너진 자리: 회색 콘크리트 가루와 검은 균열
    for(let i=0;i<60;i++){const a=R()*6.283,d=Math.pow(R(),.7)*rr;g.fillStyle=R()<.6?`rgba(150,144,132,${.3+R()*.4})`:`rgba(18,16,14,${.3+R()*.4})`;const s=1+R()*4;g.fillRect(Math.cos(a)*d,Math.sin(a)*d,s,s*.7);}
    g.strokeStyle='rgba(10,9,8,.55)';g.lineWidth=1.2;for(let i=0;i<5;i++){g.beginPath();let x=(R()-.5)*rr,y=(R()-.5)*rr;g.moveTo(x,y);for(let j=0;j<5;j++){x+=(R()-.5)*rr*.5;y+=(R()-.5)*rr*.5;g.lineTo(x,y);}g.stroke();}}
  else if(sc.k==='blood'){// 쓰러진 자리: 검붉은 얼룩
    g.fillStyle=`rgba(52,12,9,${.35+R()*.25})`;for(let i=0;i<6;i++){const a=R()*6.283,d=R()*rr;g.beginPath();g.arc(Math.cos(a)*d,Math.sin(a)*d,.8+R()*rr*.45,0,7);g.fill();}}
  else if(sc.k==='tread'){// 차량 바퀴 자국·기름
    const gr=g.createRadialGradient(0,0,0,0,0,rr);gr.addColorStop(0,'rgba(6,6,8,.75)');gr.addColorStop(1,'rgba(6,6,8,0)');g.fillStyle=gr;g.beginPath();g.ellipse(0,0,rr,rr*.7,R()*3,0,7);g.fill();}
  g.restore();}
/* ---------- 먼지 구름: 크고 뿌옇게, 오래 (입자: 07q-pfx) ---------- */
function dsDust(x,z,size,dur,n,col,y0){if(!V3.on)return;if(!PFX.on)pfxInit();if(!PFX.on)return;n=pfxN(n||10);const life=dur/1000;
  for(let i=0;i<n;i++){const a=Math.random()*6.283,rd=Math.pow(Math.random(),.7)*size*.55;
    pfx({x:x+Math.cos(a)*rd,y:(y0||.1)+Math.random()*size*.3,z:z+Math.sin(a)*rd,vx:Math.cos(a)*size*pfxR(.1,.45),vy:pfxR(.05,.3),vz:Math.sin(a)*size*pfxR(.1,.45),drag:1,acc:.003,
      life:life*pfxR(.7,1.3),s0:size*.22,s1:size*pfxR(.6,1.05),col:col||pfxDustC(),a:.6,fi:.05,dl:i*.05,rs:(Math.random()-.5)*.3});}}
/* 먼지 기둥: 착탄점에서 위로 솟구친 뒤 멈춰 걸리고, 흙은 다시 떨어진다 */
function dsColumn(x,z,size){if(!V3.on)return;if(!PFX.on)pfxInit();if(!PFX.on)return;const y=v3TopAt(x,z);const n=pfxN(7);
  for(let i=0;i<n;i++){const a=Math.random()*6.283,sp=pfxR(.1,.6)*size;pfx({x,y:y+.1,z,vx:Math.cos(a)*sp,vy:pfxR(3,5)*Math.sqrt(size),vz:Math.sin(a)*sp,drag:2.2,acc:-.6,life:pfxR(2.5,5),s0:.15*size,s1:pfxR(.6,1)*size,col:i%2?'#958871':'#6e6354',a:.75,fi:.02});}}
/* ---------- 작은 불길: 한동안 일렁이며 검은 연기를 올린다 ---------- */
function dsFires(x,z,n,dur,spread,y){pfxFire(x,z,y,n,dur/1000,spread);}
/* ---------- 파편 비: 검은 조각이 넓게 흩어져 떨어지고, 떨어진 자리는 바닥에 남는다 ---------- */
function dsSpray(x,y,z,n,pow,scar){if(!V3.on)return;const T=V3.T;const P=new Float32Array(n*3),V=[];
  for(let i=0;i<n;i++){const a=Math.random()*6.283,sp=(Math.random()*.9+.3)*pow*2.4,vy=(Math.random()*2.2+.8)*pow;V.push([Math.cos(a)*sp,vy,Math.sin(a)*sp]);P.set([x,y,z],i*3);}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(P,3));
  const pts=new T.Points(geo,V3.sprayM||(V3.sprayM=new T.PointsMaterial({color:'#17150f',size:.03,sizeAttenuation:true,transparent:true,opacity:.95,depthWrite:false})));pts.userData.keepMat=1;V3.G.fx.add(pts);
  const G9=5.5;let scarred=false;const t0=performance.now();const dur=2200*Math.sqrt(pow);
  V3.fx.push({o:pts,t0,dur,upd:(o,k)=>{const t=k*dur/1000;const a=geo.attributes.position.array;for(let i=0;i<n;i++){const [vx,vy,vz]=V[i];const yy=y+vy*t-G9*t*t*.5;a[i*3]=x+vx*t;a[i*3+1]=Math.max(.01,yy);a[i*3+2]=z+vz*t;}geo.attributes.position.needsUpdate=true;
    if(!scarred&&k>.45&&scar!==false){scarred=true;dsScar('spray',x,z,pow*1.3);}}});}
/* ---------- 차량 잔해: 검게 탄 채 그 자리에 ---------- */
function dsWreck(u){if(!V3.on)return;const o=V3.uo.get(u.id);if(!o||!o.userData.body)return;const T=V3.T;const w=o.userData.body.clone();
  const m=V3.wreckM||(V3.wreckM=new T.MeshStandardMaterial({color:'#2a2825',roughness:1,metalness:.1}));w.traverse(x=>{if(x.isMesh){x.material=m;x.userData.keepMat=1;x.userData.keepGeo=1;}});w.userData.keepMat=1;w.userData.keepGeo=1;
  w.position.set(o.position.x,o.position.y+.01,o.position.z);w.rotation.z=(Math.random()-.5)*.25;w.rotation.x=(Math.random()-.5)*.15;V3.G.fx.add(w);
  V3.fx.push({o:w,t0:performance.now(),dur:240000,upd:()=>{}});
  if(G&&Array.isArray(G.covers))G.covers.push({x:o.position.x,z:o.position.z,r:.3,cov:.3,kind:'wreck'});// 잔해는 엄폐물이 된다(04c-cover)
  dsScar('tread',o.position.x,o.position.z,.3);dsFires(o.position.x,o.position.z,3,45000+Math.random()*30000,.35,.12);dsDust(o.position.x,o.position.z,.9,9000,5,'#55504a');}
/* ---------- 포격: 포탄이 차례로 떨어지며 먼지 기둥을 세우고 파편을 뿌린다 ---------- */
function dsShell(x,z,big){if(!V3.on)return;const T=V3.T;const y0=v3TopAt(x,z);
  // 낙하하는 포탄: 하늘에서 비스듬히 꽂히는 짧은 선
  const tr=new T.Mesh(V3.tracerG||(V3.tracerG=new T.BoxGeometry(.012,.012,.35)),new T.MeshBasicMaterial({color:'#ffe9b0',blending:T.AdditiveBlending,transparent:true,depthWrite:false}));tr.userData.keepGeo=1;
  const sx=x+2.5,sz=z-1.5,sy=y0+9;tr.position.set(sx,sy,sz);tr.lookAt(x,y0,z);V3.G.fx.add(tr);
  V3.fx.push({o:tr,t0:performance.now(),dur:380,upd:(o,k)=>{o.position.set(sx+(x-sx)*k,sy+(y0-sy)*k,sz+(z-sz)*k);}});
  setTimeout(()=>{if(!V3.on)return;const s=big?1.6:1.1;pfxBlast(x,y0+.1,z,s,{});
    dsSpray(x,y0+.3,z,big?110:70,s*.9);v3Debris(x,y0+.2,z,big?16:9,1.1);dsScar('crater',x,z,s*.2);if(Math.random()<.5)dsFires(x,z,1+Math.round(Math.random()*2),20000+Math.random()*25000,s*.7,y0+.03);
    V3.shake=Math.max(V3.shake,big?.2:.12);if(typeof sfx==='function')sfx('arty',big?1.2:1,x,z);},380);}
function dsBarrage(r,c,n,spread){const [cx,cz]=v3x(r,c);for(let i=0;i<n;i++)setTimeout(()=>{const ox=(Math.random()-.5)*spread,oz=(Math.random()-.5)*spread;dsShell(cx+ox,cz+oz,i===0||Math.random()<.25);},200+i*(260+Math.random()*220));}
function v3TopAt(x,z){const r=Math.floor(z),c=Math.floor(x);return inb(r,c)?v3Top(r,c):0;}
/* ---------- 도시 전체의 전쟁 분위기 ----------
   새 지도마다 한 번: 전투 전부터 이미 상처 난 도시(구덩이·그을음·잔해 자국), 멀리 솟는 연기 기둥, 타고 있는 차량과 잔해 더미.
   매 프레임: 연기 기둥을 피워 올리고, 재가 떠다니고, 가끔 멀리서 포성이 울린다. */
function dsPrewar(){const R=mulberry((G.seed|0)^0x77ab);const L=V3.scars.list;const push=(k,x,z,r)=>L.push({k,x,z,r,s:R()*1e6|0});
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){const x=G.map[r][c];const [cx,cz]=v3x(r,c);
    if(x.t==='rubble'){push('rubble',cx+(R()-.5)*.3,cz+(R()-.5)*.3,.8);push('spray',cx,cz,1.1);if(R()<.5)push('scorch',cx+(R()-.5)*.5,cz+(R()-.5)*.5,.25);}
    else if(x.t==='road'||x.t==='plaza'||x.t==='park'){const p=R();if(p<.05)push('crater',cx+(R()-.5)*.6,cz+(R()-.5)*.6,.12+R()*.1);else if(p<.11)push('scorch',cx+(R()-.5)*.6,cz+(R()-.5)*.6,.12+R()*.14);else if(p<.16)push('spray',cx+(R()-.5)*.6,cz+(R()-.5)*.6,.3+R()*.35);
      if(x.t==='road'&&R()<.08)push('tread',cx+(R()-.5)*.5,cz+(R()-.5)*.5,.08+R()*.08);}}
  for(const p of (G.props||[]))if(p.k==='car'&&p.burnt)push('scorch',p.x,p.z,.3);}
function dsAmbientBuild(){if(V3.ambSeed===V3.seed)return;V3.ambSeed=V3.seed;const T=V3.T;const R=mulberry((G.seed|0)^0x5a5a);
  for(const p of V3.plumes||[])for(const s of p.sp){V3.G.amb.remove(s);s.material.dispose();}V3.plumes=[];
  const plume=(x,z,y0,big)=>{const sp=[];const n=big?14:9;for(let i=0;i<n;i++){const s=new T.Sprite(new T.SpriteMaterial({map:V3.puffD||V3.puff,color:i%3?'#3d3732':'#6a625a',transparent:true,depthWrite:false,opacity:0,rotation:R()*6.28}));s.renderOrder=1;V3.G.amb.add(s);sp.push(s);}
    V3.plumes.push({x,z,y0,big,sp,ph:R()*9,h:big?9+R()*4:5+R()*3});};
  // 지도 안: 잔해 칸 몇 곳이 아직 타고 있다
  const rub=[];for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(G.map[r][c].t==='rubble')rub.push([r,c]);
  for(let i=rub.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[rub[i],rub[j]]=[rub[j],rub[i]];}
  rub.slice(0,3).forEach(([r,c])=>{const [x,z]=v3x(r,c);plume(x+(R()-.5)*.4,z+(R()-.5)*.4,.1,false);dsFires(x,z,4,1e12,.8,.04);});
  for(const p of (G.props||[]))if(p.k==='car'&&p.burnt&&R()<.35)dsFires(p.x,p.z,2,1e12,.25,.12);
  // 지도 밖: 도시의 다른 구역이 불타고 있다
  for(let i=0;i<7;i++){const a=R()*6.283,d=N*(.62+R()*.3);plume(N/2+Math.cos(a)*d,N/2+Math.sin(a)*d,0,true);}
  // 지도 밖으로 이어지는 도시: 멀리 안개에 잠긴 건물 실루엣
  if(V3.outer){V3.G.amb.remove(V3.outer);V3.outer.geometry.dispose();}
  {const boxes=[];for(let i=0;i<420;i++){const a=R()*6.283,d=N*(.56+R()*.5);const x=N/2+Math.cos(a)*d*1.15,z=N/2+Math.sin(a)*d;if(x>-1&&x<N+1&&z>-1&&z<N+1)continue;boxes.push([x,z,.4+R()*.5,.4+R()*.6,FLOOR_H*(1+Math.floor(R()*7))]);}
    const im=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({color:'#5a5750',roughness:1,flatShading:true}),boxes.length);const m4=new T.Matrix4(),q=new T.Quaternion(),sc=new T.Vector3(),ps=new T.Vector3();
    boxes.forEach(([x,z,w,d,h],i)=>{ps.set(x,h/2-.02,z);sc.set(w,h,d);m4.compose(ps,q,sc);im.setMatrixAt(i,m4);});im.receiveShadow=true;V3.G.amb.add(im);V3.outer=im;}
  // 떠다니는 재
  if(!V3.ash){const n=360,P=new Float32Array(n*3);for(let i=0;i<n;i++)P.set([(Math.random()-.5)*26,Math.random()*7,(Math.random()-.5)*26],i*3);const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(P,3));
    V3.ash=new T.Points(geo,new T.PointsMaterial({color:'#2a2724',size:.035,transparent:true,opacity:.7,depthWrite:false}));V3.scene.add(V3.ash);}
  DS.nextRumble=performance.now()+6000+Math.random()*9000;}
function dsFrame(now,dt){if(!V3.plumes)return;const tt=now/1000;const s=V3.cs;
  for(const p of V3.plumes){const n=p.sp.length;for(let i=0;i<n;i++){const l=((tt*.045+p.ph)+i/n)%1;const o=p.sp[i];const w=l*l;
      o.position.set(p.x+DS.wind[0]*l*60+Math.sin(tt*.25+p.ph+i)*.15*l,p.y0+l*p.h,p.z+DS.wind[1]*l*60);o.scale.setScalar((p.big?1.4:.6)*(.3+l*2.6));o.material.opacity=(p.big?.55:.5)*Math.sin(l*Math.PI)*(1-w*.4);}}
  if(V3.ash){V3.ash.position.set(s.x,0,s.z);const a=V3.ash.geometry.attributes.position.array;for(let i=0;i<a.length;i+=3){a[i]+=DS.wind[0]*dt*4+Math.sin(tt+i)*dt*.1;a[i+1]-=dt*.12;a[i+2]+=DS.wind[1]*dt*4;if(a[i+1]<0)a[i+1]=7;if(a[i]>13)a[i]-=26;if(a[i+2]>13)a[i+2]-=26;}V3.ash.geometry.attributes.position.needsUpdate=true;}
  if(DS.nextRumble&&now>DS.nextRumble&&G&&!G.paused){DS.nextRumble=now+8000+Math.random()*16000;if(typeof sfx==='function')sfx('distant',.5);V3.shake=Math.max(V3.shake,.02);}}
