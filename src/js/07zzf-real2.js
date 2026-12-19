/* ===================== 진지·시설·미사일 모양: '레고' 느낌 없애기 2차 (2026-12-19) =====================
   한서 "미사일, 진지 같은 것도 모양 다 바꿨어? 의료막사 이런 것들도".
   #230(07zv7)은 지상 차량(vxKit)만 둥글게 깎았다. 남은 것:
     - 미사일(대전차·순항·탄도): 6각 막대 하나였다 → 회전체 몸통(뾰족한 탄두·꼬리 원뿔), 주날개·꼬리날개, 공기 흡입구, 탄두 띠
     - 발사 차량(TEL) 위 미사일: 원통+원뿔+상자 날개 → 같은 탄도미사일 모형
     - 구호소(의료 막사): 삼각 기둥 하나 → 반원 아치 모듈 천막(갈빗대·끝벽·출입 전실), 지붕 적십자, 적십자 깃발, 들것 받침, 발전기, 의료 상자, 모래주머니
     - 공성 시설: 개인호·차량 진지·대전차호의 흙둔덕이 날 선 상자였다 → 둥근 흙 둔덕(가운데 불룩, 끝이 땅에 스며듦)
       지휘소: 네모 원통 천막 → 박공 천막(경사 지붕·벽·출입구·당김줄) / 관측소: 모래주머니 말굽 + 통나무 지붕 + 위장망
       탄약 집적소: 손잡이 달린 탄약 상자 + 덮어씌운 방수포
     - 벙커: 콘크리트 상자 → 모서리 깎은 콘크리트 + 흙 덮개 + 총안구 + 진짜 모래주머니
     - 나머지(기지 시설·참호·철조망·발사 차량 차대·견인 트럭·곡사포 등)는 공통 처리: 큰 상자는 모서리를 둥글게(07zv7 vx7RBox),
       원통·구는 면을 늘리고, 면마다 한 색이던 재질(flatShading)은 매끈한 음영으로.
   규칙·충돌은 그대로(보이는 모양만). 끄기: RL2.off=1(다음 판부터 새로 만드는 모형). 저사양 모드면 공통 처리는 건너뛴다. */
const RL2={off:0,minBox:.011,seg:{big:16,mid:12}};
function rl2Lo(){return typeof vx7Lo==='function'&&vx7Lo();}
function rl2M(){if(V3.rl2m)return V3.rl2m;const T=V3.T;const S=(c,r,m,o)=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:r??.8,metalness:m??0},o||{}));
  return V3.rl2m={canvas:S('#5d6446',.95),canvasD:S('#4a5138',.95),canvasW:S('#e6e3d8',.9),red:S('#b8261f',.7),white:S('#f1efe8',.7),pole:S('#3b3f38',.6,.4),
    steel:S('#4a4f52',.55,.55),dark:S('#202224',.7,.3),crate:S('#556042',.85),crateW:S('#d9d6cc',.8),rope:S('#8a7a5a',.95),log:S('#5a4632',.95),conc:S('#8d8a80',.92),
    earth:S('#6b5a42',.98),pit:S('#2a231b',1),net:S('#4b5232',1,0,{transparent:true,opacity:.86,side:2}),glass:S('#26333a',.25,.5),tarp:S('#4f5a3b',.92),
    gen:S('#4e553d',.7,.2),stretch:S('#58603f',.95),line:new T.LineBasicMaterial({color:'#2a2a24'})};}
/* ---------- 공통 처리 ---------- */
const RL2_GC=new Map();
function rl2Geo(key,mk){let g=RL2_GC.get(key);if(!g){g=mk();g.userData.rl2=1;RL2_GC.set(key,g);}return g;}
function rl2Skip(){const s=new Set();try{if(V3.fg)for(const k in V3.fg)s.add(V3.fg[k]);}catch(e){}return s;}
function rl2Soften(root){if(RL2.off||rl2Lo()||!root)return root;const T=V3.T;const skip=rl2Skip();
  root.traverse(o=>{if(!o.isMesh||!o.geometry||o.userData.rl2keep)return;const ge=o.geometry;if(skip.has(ge)||ge.userData.rl2)return;const p=ge.parameters||{};
    if(ge.type==='BoxGeometry'&&typeof vx7RBox==='function'){const mn=Math.min(p.width,p.height,p.depth);if(!(mn>=RL2.minBox))return;
      if(!ge.boundingBox)ge.computeBoundingBox();const bb=ge.boundingBox;if(Math.abs(bb.max.x-bb.min.x-p.width)>1e-4||Math.abs(bb.max.y-bb.min.y-p.height)>1e-4)return;   // 이미 깎은(꼭짓점을 옮긴) 상자는 그대로
      const r=Math.min(.0075,mn*.22);const k=`b${p.width.toFixed(4)},${p.height.toFixed(4)},${p.depth.toFixed(4)}`;o.geometry=rl2Geo(k,()=>vx7RBox(p.width,p.height,p.depth,r));}
    else if(ge.type==='CylinderGeometry'){const R=Math.max(p.radiusTop,p.radiusBottom);const want=R>=.03?RL2.seg.big:R>=.006?RL2.seg.mid:p.radialSegments;if(p.radialSegments>=want)return;
      const k=`c${p.radiusTop},${p.radiusBottom},${p.height},${want},${p.heightSegments},${p.openEnded},${p.thetaStart},${p.thetaLength}`;
      o.geometry=rl2Geo(k,()=>new T.CylinderGeometry(p.radiusTop,p.radiusBottom,p.height,want,p.heightSegments,p.openEnded,p.thetaStart,p.thetaLength));}
    else if(ge.type==='SphereGeometry'){if(p.widthSegments>=12)return;if(!ge.boundingSphere)ge.computeBoundingSphere();if(Math.abs(ge.boundingSphere.radius-p.radius)>1e-4)return;const k=`s${p.radius},${p.phiStart},${p.phiLength},${p.thetaStart},${p.thetaLength}`;
      o.geometry=rl2Geo(k,()=>new T.SphereGeometry(p.radius,12,8,p.phiStart,p.phiLength,p.thetaStart,p.thetaLength));}
    else return;
    const ms=Array.isArray(o.material)?o.material:[o.material];for(const m of ms)if(m&&m.flatShading){m.flatShading=false;m.needsUpdate=true;}});
  root.traverse(o=>{if(o.isMesh&&o.material&&!Array.isArray(o.material)&&o.material.flatShading){o.material.flatShading=false;o.material.needsUpdate=true;}});
  return root;}
/* 둥근 흙둔덕: 길이 L(x), 폭 W(z), 높이 H. 가운데가 불룩하고 가장자리·끝이 땅으로 스며든다 */
function rl2Mound(L,W,H,ends){const T=V3.T;return rl2Geo(`m${L},${W},${H},${ends}`,()=>{const g=new T.PlaneGeometry(L,W,Math.max(6,Math.round(L/.02)),6);g.rotateX(-Math.PI/2);const p=g.attributes.position;
  for(let i=0;i<p.count;i++){const xn=Math.abs(p.getX(i))/(L/2),zn=Math.abs(p.getZ(i))/(W/2);let y=H*(.5+.5*Math.cos(Math.PI*Math.min(1,zn)));if(ends!==false)y*=1-Math.pow(Math.max(0,(xn-.7)/.3),2);
    y*=1+.08*Math.sin(p.getX(i)*97+p.getZ(i)*53);p.setY(i,Math.max(0,y));}g.computeVertexNormals();return g;});}
/* 반원 둔덕 고리(개인호 둘레): 안 반지름 r0, 바깥 r1, 높이 H, 호 각도 a0~a1 */
function rl2Ring(r0,r1,H,arc){const T=V3.T;return rl2Geo(`r${r0},${r1},${H},${arc}`,()=>{const P=[];for(let i=0;i<=8;i++){const k=i/8;P.push(new T.Vector2(r0+(r1-r0)*k,H*Math.sin(Math.PI*k)*(k<.5?1:.9)));}
  const g=new T.LatheGeometry(P,20,Math.PI/2-arc/2,arc);g.computeVertexNormals();return g;});}

/* ---------- 미사일 ---------- */
/* 몸통 단면(y축 회전체): kind 'atgm'|'cruise'|'tbm'. 길이 L(장면 단위), 반지름 R */
function rl2MslProfile(kind,L,R){const T=V3.T;const P=[];const v=(r,y)=>P.push(new T.Vector2(Math.max(1e-4,r),y));
  const y0=-L/2,y1=L/2;
  if(kind==='tbm'){v(R*.72,y0);v(R,y0+L*.03);v(R,y1-L*.24);for(let i=1;i<=6;i++){const k=i/6;v(R*(1-k*.92),y1-L*.24+L*.24*Math.pow(k,1.15));}v(1e-4,y1);}
  else if(kind==='cruise'){v(R*.55,y0);v(R,y0+L*.06);v(R,y1-L*.12);for(let i=1;i<=6;i++){const k=i/6;const a=k*Math.PI/2;v(R*Math.cos(a),y1-L*.12+L*.12*Math.sin(a));}}
  else{v(R*.8,y0);v(R,y0+L*.05);v(R,y1-L*.1);for(let i=1;i<=5;i++){const a=i/5*Math.PI/2;v(R*Math.cos(a),y1-L*.1+L*.1*Math.sin(a));}}
  return P;}
/* 날개 하나(사다리꼴, 두께 t): 뿌리 길이 c0, 끝 길이 c1, 폭(뿌리→끝) s, 뒤로 젖힘 sw. +y쪽으로 뻗음, x는 몸통 축 */
function rl2Fin(c0,c1,s,sw,t){const T=V3.T;const sh=new T.Shape();sh.moveTo(-c0/2,0);sh.lineTo(c0/2,0);sh.lineTo(c0/2-sw+(c1-c0)*0,s);sh.lineTo(c0/2-sw-c1,s);sh.closePath();
  const g=new T.ExtrudeGeometry(sh,{depth:t,bevelEnabled:false});g.translate(0,0,-t/2);return g;}
function rl2Missile(len,col,kind){const T=V3.T,M=rl2M();const g=new T.Group();g.name='rl2msl';
  kind=kind||(len>=.6?'tbm':len>=.2?'cruise':'atgm');const R=kind==='tbm'?len*.04:kind==='cruise'?len*.042:len*.075;
  const key='mb'+col;V3.rl2mb=V3.rl2mb||{};const body=V3.rl2mb[key]||(V3.rl2mb[key]=new T.MeshStandardMaterial({color:col||'#c9c4b6',roughness:.42,metalness:.35}));
  const lat=new T.LatheGeometry(rl2MslProfile(kind,len,R),kind==='atgm'?10:16);lat.rotateZ(-Math.PI/2);const b=new T.Mesh(lat,body);b.castShadow=true;g.add(b);
  const add=(geo,m,x,y,z,rx,ry,rz)=>{const o=new T.Mesh(geo,m);o.position.set(x,y||0,z||0);o.rotation.set(rx||0,ry||0,rz||0);o.castShadow=true;g.add(o);return o;};
  const band=(x,w,m)=>add(new T.CylinderGeometry(R*1.01,R*1.01,w,16,1,true),m,x,0,0,0,0,Math.PI/2);
  if(kind==='tbm'){band(len*.26,len*.02,M.dark);band(-len*.18,len*.05,M.dark);   // 탄두 경계·몸통 띠(실제 롤 패턴)
    const fg=rl2Fin(len*.09,len*.04,R*1.5,len*.02,R*.12);for(let i=0;i<4;i++)add(fg,body,-len/2+len*.07,0,0,i*Math.PI/2+Math.PI/4,0,0);}
  else if(kind==='cruise'){band(len*.3,len*.012,M.dark);
    const wg=rl2Fin(len*.08,len*.05,len*.2,len*.04,R*.18);for(const s of [1,-1])add(wg,body,len*.02,0,0,s>0?-Math.PI/2:Math.PI/2,0,0);   // 주날개(몸통 가운데, 좌우)
    const fg=rl2Fin(len*.06,len*.03,R*1.35,len*.025,R*.14);for(let i=0;i<4;i++)add(fg,body,-len/2+len*.05,0,0,i*Math.PI/2+Math.PI/4,0,0);   // X자 꼬리날개
    add(new T.BoxGeometry(len*.08,R*.5,R*.9),M.dark,-len*.28,-R*.95,0);}   // 배 밑 공기 흡입구
  else{const fg=rl2Fin(len*.12,len*.06,R*1.2,len*.03,R*.15);for(let i=0;i<4;i++){add(fg,body,0,0,0,i*Math.PI/2,0,0);add(fg,body,-len*.38,0,0,i*Math.PI/2+Math.PI/4,0,0);}}
  return g;}
if(typeof v3MsMesh==='function'){const _m=v3MsMesh;v3MsMesh=function(len,col){const g=_m.apply(this,arguments);if(RL2.off)return g;
  try{const cyl=g.children.find(o=>o.isMesh&&o.geometry&&o.geometry.type==='CylinderGeometry');if(cyl){g.remove(cyl);cyl.geometry.dispose();if(cyl.material.dispose)cyl.material.dispose();g.add(rl2Missile(len,col));}}catch(e){}return g;};}
/* 발사 차량 위 탄도미사일 */
if(typeof grTel==='function'){const _t=grTel;grTel=function(f){const o=_t.apply(this,arguments);if(RL2.off)return o;
  try{const ms=o.userData.ms;if(ms){for(const c of [...ms.children]){ms.remove(c);}const L=9.0*GRM;const m=rl2Missile(L,'#d9d6cc','tbm');m.position.set((.75+L/GRM/2)*GRM,.75*GRM,0);ms.add(m);}
    rl2Soften(o);}catch(e){}return o;};}
if(typeof grTruck==='function'){const _g=grTruck;grTruck=function(){return rl2Soften(_g.apply(this,arguments));};}

/* ---------- 구호소(의료 막사) ---------- */
function rl2Aid(f){const T=V3.T,M=rl2M(),FM=v3FortMats();const g=new T.Group();const R=mulberry(f.id*911+5);
  const add=(geo,m,x,y,z,rx,ry,rz)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx||0,ry||0,rz||0);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;};
  const L=.24,Rr=.085,sy=.92;   // 아치 천막: 길이 약 2.9m, 반지름 1m
  // 아치 덮개(x축 반원통) + 끝벽
  const arch=new T.CylinderGeometry(Rr,Rr,L,20,1,true,-Math.PI/2,Math.PI);arch.rotateZ(Math.PI/2);arch.scale(1,sy,1);add(arch,M.canvas,-.02,0,0).material.side=2;
  for(const s of [-1,1]){const e=new T.CircleGeometry(Rr,20,0,Math.PI);e.scale(1,sy,1);add(e,M.canvasD,-.02+s*L/2,0,0,0,s*Math.PI/2,0).material.side=2;}
  // 갈빗대(알루미늄 아치 틀이 천 밖으로 살짝 도드라짐)
  for(let i=0;i<5;i++){const x=-.02-L/2+.02+i*(L-.04)/4;const rb=new T.TorusGeometry(Rr*1.01,.0022,4,18,Math.PI);rb.scale(1,sy,1);add(rb,M.canvasD,x,0,0,0,Math.PI/2,0);}
  // 지붕 적십자(흰 판 + 붉은 십자), 양 옆면
  const roofY=Rr*sy+.001;add(new T.BoxGeometry(.07,.001,.07),M.white,-.02,roofY,0);add(new T.BoxGeometry(.05,.0015,.016),M.red,-.02,roofY+.001,0);add(new T.BoxGeometry(.016,.0015,.05),M.red,-.02,roofY+.001,0);
  for(const s of [-1,1]){const p=new T.Group();p.position.set(-.02,Rr*sy*.62,s*Rr*.79);p.rotation.x=s*-.66;g.add(p);const a=(geo,m,y)=>{const o=new T.Mesh(geo,m);o.position.y=y||0;p.add(o);};
    a(new T.BoxGeometry(.05,.05,.001),M.white);a(new T.BoxGeometry(.036,.011,.0016),M.red);a(new T.BoxGeometry(.011,.036,.0016),M.red);p.scale.z=s;}
  // 출입 전실(+x): 작은 아치 + 걷어 올린 문 덮개
  const v=new T.CylinderGeometry(Rr*.62,Rr*.62,.05,14,1,true,-Math.PI/2,Math.PI);v.rotateZ(Math.PI/2);v.scale(1,sy,1);add(v,M.canvas,-.02+L/2+.025,0,0).material.side=2;
  add(new T.BoxGeometry(.002,Rr*.5,Rr*.55),M.dark,-.02+L/2+.051,Rr*.25,0);add(new T.CylinderGeometry(.008,.008,Rr*.62,8),M.canvasD,-.02+L/2+.052,Rr*.5,0,Math.PI/2,0,0);
  // 깃대 + 적십자 깃발
  add(new T.CylinderGeometry(.0022,.003,.24,6),M.pole,.15,.12,.1);const fl=new T.Group();fl.position.set(.15,.215,.1);g.add(fl);
  {const a=(geo,m,x,z)=>{const o=new T.Mesh(geo,m);o.position.set(x,0,z||0);fl.add(o);o.castShadow=true;};a(new T.BoxGeometry(.07,.045,.001),M.white,.036);a(new T.BoxGeometry(.03,.009,.0016),M.red,.036);a(new T.BoxGeometry(.009,.03,.0016),M.red,.036);}
  fl.userData.flag=1;
  // 들것 둘(접이식 받침 위): 막대 둘 + 천 + 다리
  for(let i=0;i<2;i++){const s=new T.Group();s.position.set(-.06+i*.1,0,.15);s.rotation.y=(R()-.5)*.2;g.add(s);const a=(geo,m,x,y,z,rz)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);if(rz)o.rotation.z=rz;o.castShadow=true;s.add(o);};
    for(const z of [-.014,.014])a(new T.CylinderGeometry(.0016,.0016,.095,6),M.pole,0,.022,z,Math.PI/2);a(new T.BoxGeometry(.075,.002,.026),M.stretch,0,.022,0);
    for(const x of [-.03,.03])for(const z of [-.012,.012])a(new T.CylinderGeometry(.0012,.0012,.022,4),M.pole,x,.011,z);}
  // 발전기·연결선, 흰 의료 상자(적십자), 모래주머니 턱
  add(new T.BoxGeometry(.05,.03,.032),M.gen,-.17,.015,-.06);add(new T.CylinderGeometry(.004,.004,.012,8),M.dark,-.17,.036,-.07);
  for(let i=0;i<3;i++){const x=.09+i*.03,y=.009;add(new T.BoxGeometry(.026,.018,.02),M.crateW,x,y,-.12);add(new T.BoxGeometry(.012,.0015,.004),M.red,x,.0185,-.12);add(new T.BoxGeometry(.004,.0015,.012),M.red,x,.0185,-.12);}
  const bag=v3FortGeos().bag;for(let i=0;i<7;i++){const o=add(bag,R()<.4?FM.bagDark:FM.bag,-.13+i*.045,.012,-.105-R()*.01,(R()-.5)*.08,(R()-.5)*.2,0);o.scale.setScalar(.62);}
  g.position.set(f.x,0,f.z);g.rotation.y=f.ry||0;return rl2Soften(g);}

/* ---------- 벙커 ---------- */
function rl2Bunker(f){const T=V3.T,M=rl2M(),FM=v3FortMats();const g=new T.Group();const R=mulberry(f.id*911+5);
  const add=(geo,m,x,y,z,rx,ry,rz)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx||0,ry||0,rz||0);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;};
  const s=.26;add(vx7RBox(s,.1,s,.012),M.conc,0,.05,0);add(vx7RBox(s+.05,.026,s+.05,.01),M.conc,0,.11,0);   // 벽 + 처마 슬래브
  add(rl2Mound(s+.02,s+.02,.065),M.earth,0,.122,0);   // 흙 덮개(포탄 막이): 처마 안쪽에 불룩하게
  // 총안구: 앞·옆에 안쪽으로 좁아지는 어두운 틈
  for(const [x,z,ry,w] of [[0,-s/2-.001,0,s*.62],[s/2+.001,-.03,Math.PI/2,s*.42],[-s/2-.001,-.03,-Math.PI/2,s*.42]]){add(new T.BoxGeometry(w,.02,.012),M.dark,x,.078,z,0,ry,0);add(new T.BoxGeometry(w*1.15,.006,.02),M.conc,x+Math.sin(ry)*.004,.092,z-Math.cos(ry)*.004,0,ry,0);}
  // 뒷문 + 내려가는 교통호
  add(new T.BoxGeometry(.06,.07,.004),M.steel,0,.035,s/2+.002);add(new T.BoxGeometry(.07,.004,.12),M.pit,0,.003,s/2+.06);for(const x of [-.05,.05])add(rl2Mound(.12,.03,.025),M.earth,x,0,s/2+.06,0,Math.PI/2,0);
  // 앞쪽 모래주머니 말굽(진짜 자루 모양)
  const bag=v3FortGeos().bag;for(let row=0;row<2;row++)for(let i=0;i<11;i++){const a=-1.45+i*.29+(row?.145:0);const r=.2;const o=add(bag,(i+row)%3?FM.bag:FM.bagDark,Math.sin(a)*r,.012+row*.022,-Math.cos(a)*r,0,-a+Math.PI/2,0);o.scale.setScalar(.85);}
  // 위장망 한 자락
  const net=new T.PlaneGeometry(.24,.18,6,5);net.rotateX(-Math.PI/2);{const p=net.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,(R()-.5)*.01-Math.abs(p.getX(i))*.08);}net.computeVertexNormals();add(net,M.net,.04,.18,.02).castShadow=false;
  g.position.set(f.x,0,f.z);g.rotation.y=f.ry||0;return g;}

/* ---------- 공성 시설 ---------- */
function rl2Siege(f){const T=V3.T,M=rl2M(),FM=v3FortMats(),d=FORT[f.k];const g=new T.Group();const R=mulberry(f.id*733+11);
  const add=(geo,m,x,y,z,rx,ry,rz)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx||0,ry||0,rz||0);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;};
  const bag=v3FortGeos().bag;
  if(f.k==='scrape'){add(new T.CircleGeometry(.065,16),M.pit,0,.002,0,-Math.PI/2);add(rl2Ring(.06,.105,.026,Math.PI*1.25),M.earth,0,0,0,0,Math.PI,0);}
  else if(f.k==='vpos'){const L=d.len,W=d.w;add(new T.PlaneGeometry(L*.82,W*.7),M.pit,0,.002,-.02,-Math.PI/2);
    add(rl2Mound(L*1.05,.1,.055),M.earth,0,0,-W/2+.03);for(const s of [-1,1])add(rl2Mound(W*.8,.07,.04),M.earth,s*L/2,0,-.03,0,Math.PI/2,0);
    add(rl2Mound(L*.55,.13,.012,false),M.earth,0,0,W/2+.01);}
  else if(f.k==='ditch'){const L=d.len,W=d.w;add(new T.PlaneGeometry(L,W*.6),M.pit,0,.002,0,-Math.PI/2);for(const s of [-1,1])add(rl2Mound(L,.05,.018,false),M.earth,0,0,s*W*.38);
    add(rl2Mound(L*1.04,.09,.05),M.earth,0,0,W*.75);}
  else if(f.k==='op'){for(let row=0;row<3;row++)for(let i=0;i<9;i++){const a=-1.75+i*.44+(row%2?.22:0);const o=add(bag,(i+row)%3?FM.bag:FM.bagDark,Math.sin(a)*.065,.01+row*.018,Math.cos(a)*.055,0,-a+Math.PI/2,0);o.scale.setScalar(.6);}
    for(let i=0;i<5;i++)add(new T.CylinderGeometry(.007,.008,.15,7),M.log,-.04+i*.02,.064,0,Math.PI/2,0,(R()-.5)*.1);
    add(rl2Mound(.15,.12,.02),M.earth,0,.07,0);const net=new T.PlaneGeometry(.18,.16,5,5);net.rotateX(-Math.PI/2);{const p=net.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,(R()-.5)*.012-Math.hypot(p.getX(i),p.getZ(i))*.25);}net.computeVertexNormals();add(net,M.net,0,.1,0).castShadow=false;
    add(new T.BoxGeometry(.06,.012,.004),M.dark,0,.045,.058);}
  else if(f.k==='ammo'){const box=(x,y,z,ry)=>{add(new T.BoxGeometry(.045,.024,.028),M.crate,x,y+.012,z,0,ry,0);for(const s of [-1,1])add(new T.BoxGeometry(.006,.004,.004),M.rope,x+s*.025*Math.cos(ry),y+.016,z-s*.025*Math.sin(ry),0,ry,0);add(new T.BoxGeometry(.046,.002,.029),M.dark,x,y+.0245,z,0,ry,0);};
    for(let i=0;i<4;i++)box(-.072+i*.048,0,0,(R()-.5)*.06);for(let i=0;i<3;i++)box(-.048+i*.048,.025,0,(R()-.5)*.08);for(let i=0;i<3;i++)box(-.05+i*.05,0,.05,(R()-.5)*.1);
    const tp=new T.PlaneGeometry(.22,.12,8,5);tp.rotateX(-Math.PI/2);{const p=tp.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,.058-Math.max(0,Math.abs(x)-.07)*.5-Math.max(0,Math.abs(z)-.03)*.6+(R()-.5)*.003);}}tp.computeVertexNormals();add(tp,M.tarp,0,0,.01).material.side=2;
    for(let i=0;i<6;i++){const o=add(bag,FM.bag,-.1+i*.04,.01,-.078);o.scale.setScalar(.55);}}
  else if(f.k==='cpost'){// 박공 천막: 벽 + 경사 지붕(앞뒤 박공) + 출입구 + 당김줄, 안테나 둘, 발전기, 모래주머니 둘레
    const L=.2,W=.13,Hw=.05,Hr=.04;add(vx7RBox(L,Hw,W,.006),M.canvas,0,Hw/2,0);
    const sh=new T.Shape();sh.moveTo(-W/2-.006,0);sh.lineTo(W/2+.006,0);sh.lineTo(0,Hr);sh.closePath();const roof=new T.ExtrudeGeometry(sh,{depth:L+.012,bevelEnabled:false});roof.translate(0,0,-(L+.012)/2);roof.rotateY(Math.PI/2);add(roof,M.canvasD,0,Hw,0);
    add(new T.BoxGeometry(.002,.04,.035),M.dark,L/2+.001,.02,0);add(new T.BoxGeometry(.001,.042,.02),M.canvasD,L/2+.003,.021,.028,0,.6,0);
    const pts=[];for(const sx of [-1,1])for(const sz of [-1,1]){pts.push(new T.Vector3(sx*L*.45,Hw+Hr*.3,sz*W*.5),new T.Vector3(sx*L*.6,0,sz*W*.85));}
    const lg=new T.BufferGeometry().setFromPoints(pts);const ln=new T.LineSegments(lg,M.line);g.add(ln);
    add(new T.CylinderGeometry(.0025,.0035,.32,6),M.pole,.12,.16,.08);add(new T.CylinderGeometry(.0025,.0035,.24,6),M.pole,.13,.12,-.06);
    add(new T.BoxGeometry(.05,.03,.032),M.gen,-.14,.015,.06);
    for(let i=0;i<12;i++){const a=-1.65+i*.3;const o=add(bag,i%3?FM.bag:FM.bagDark,Math.sin(a)*.18,.01,-Math.cos(a)*.13,0,-a+Math.PI/2,0);o.scale.setScalar(.62);}}
  else return null;
  g.position.set(f.x,0,f.z);g.rotation.y=f.ry||0;return rl2Soften(g);}

/* 모형 고르기: 가장 바깥에서 감싼다(기지 7920·발사 차량 7930보다 바깥) */
regWrap('v3FortMesh',7990,'real2',(next,f)=>{if(RL2.off)return next(f);let o=null;
  try{if(f.k==='aid')o=rl2Aid(f);else if(f.k==='bunker')o=rl2Bunker(f);else if(typeof SG_KIND!=='undefined'&&SG_KIND.has(f.k)&&f.k!=='camo')o=rl2Siege(f);}catch(e){o=null;}
  if(o)return o;return rl2Soften(next(f));});
/* 깃발 흔들림 */
regHook('v3FortFrame',7990,'real2',()=>{if(RL2.off||!G||!V3.fortObj)return;const t=performance.now()/1000;for(const f of G.forts||[]){if(f.k!=='aid')continue;const o=V3.fortObj.get(f.id);if(!o)continue;
  if(!o.userData.fl){o.traverse(q=>{if(q.userData&&q.userData.flag)o.userData.fl=q;});o.userData.fl=o.userData.fl||0;}if(o.userData.fl)o.userData.fl.rotation.y=Math.sin(t*1.7+f.id)*.35;}});
