/* ===================== 3D: 거점을 이름 그대로의 건물로 =====================
   07l-objs는 거점 종류(쓰임) 12가지마다 한 가지 장식을 얹었다. 그래서 '스타디움'이 건물 칸에 걸리면 관제탑이,
   '등대'·'굴뚝'은 성당 첨탑이, '고등학교'는 관제탑과 바람자루가 서는 등 이름과 모습이 어긋났다.
   여기서는 거점 이름마다 실제 그 시설의 모습(원형 LMK_OF)을 정해, 이름표를 안 봐도 '이거다' 하고 알아보게 짓는다.
   - 빈터(광장) 거점: 거점 땅(o.fp) 전체를 채우는 시설 단지를 짓는다(스타디움 관중석·경기장·조명탑, 공항 터미널과 여객기…).
   - 건물 거점: 건물은 게임 규칙(층·실내 전투·붕괴)을 그대로 쓰므로 바꾸지 않고, 외벽(앞면 간판·기둥 현관·십자)과
     옥상(돔·첨탑·철탑·굴뚝·헬기장)과 건물 앞 땅(구급차·경찰차·소방차)을 그 시설답게 꾸민다.
   - 위에서 봐도 구별되게: 옥상·지붕 모양(타원 경기장, H 헬기장, 십자, 돔, 컨테이너 줄)과 색을 원형마다 다르게.
   - 그리기 부담: 원형 하나를 재질별로 한 메시로 합친다(lmMerge). 깜박이는 등·도는 레이더만 따로 둔다.
     저사양 모드(07z-lite)는 연기를 줄이고 잔 소품(차·나무·가로등)을 뺀다.
   - 이름표(07-view3d)는 높은 모형 위로 올라가도록 V3.lmH(거점 번호별 모형 높이)를 쓴다. */
const LMK_OF={
  // 경기장·학교·광장
  '스타디움':'stadium','체육공원':'stadium','고등학교':'school','성벽 공원':'square','옛 광장':'square','댐 광장':'square',
  // 하늘
  '공항 터미널':'airport','여객 터미널':'terminal','격납고':'hangar','정비 격납고':'hangar','계류장':'apron','농업 비행장':'airstrip',
  '헬기장':'helipad','산악 헬기장':'helipad','수상기 부두':'boathouse','선착장':'boathouse','방앗간 들판':'windmill','벌목장 빈터':'logyard','트럭 차고':'truckdepot',
  // 의료
  '종합병원':'hospital','대학병원':'hospital','선원 병원':'hospital','운하변 병원':'hospital','시골 병원':'hospital','동네 병원':'hospital','산업 보건소':'hospital',
  '기지 의무대':'hospital','수도원 병원':'hospital','산악 구조대':'rescue','고개 구호소':'rescue','산악 구조대 산장':'rescue',
  // 전력·물
  '발전소':'power','화력 발전소':'power','냉각탑':'cooling','변전소':'substation','항만 변전소':'substation','비상 발전소':'substation',
  '소수력 발전소':'hydro','수력 발전소':'hydro','양수장':'water','정수장':'water','물레방아간':'watermill',
  // 통신·방송
  '통신탑':'commtower','통신 중계탑':'commtower','무선 중계탑':'commtower','이동통신 기지국':'celltower','산불 감시탑':'firetower',
  '관제탑':'ctower','항만 관제탑':'ctower','레이더 기지':'radar','정상 레이더 기지':'radar','기상대':'weather','기상 관측소':'weather','정상 관측소':'lookout',
  '우편·전신소':'telecom','전화국':'telecom','방송국':'broadcast','케이블 방송국':'broadcast','해안 무선국':'broadcast','라디오 중계소':'broadcast',
  '산정 중계소':'broadcast','공장 방송실':'broadcast','방송 탑':'tvtower','종루':'belltower',
  // 철도
  '중앙역':'station','구시가 역':'station','전철역':'station','간이역':'halt','산골 간이역':'halt','케이블카 역':'cablecar',
  '부두 화물역':'freight','화물 인입선':'freight','조차장':'freight','보급 하역장':'freight',
  // 시장·물류
  '중앙시장':'market','장터':'market','장터 광장':'market','산골 장터':'market','꽃 시장':'market','어시장':'market',
  '항만청':'port','컨테이너 부두':'port','컨테이너 야적장':'port','화물 터미널':'port',
  '물류 센터':'warehouse','물류 창고':'warehouse','보급 창고':'warehouse','기름 탱크':'tanks','연료 탱크':'tanks','탄약고':'ammo',
  '곡물 창고':'granary','농협 창고':'granary','제재소':'sawmill','쇼핑몰':'mall','대형 마트':'mall',
  // 종교·탑
  '대성당':'cathedral','마을 교회':'church','동네 교회':'church','서교회':'church','교회 첨탑':'church','숲속 예배당':'church',
  '등대':'lighthouse','굴뚝':'stack','항공 등대':'beacon',
  // 관공서
  '시청':'dome','주 의회':'dome','왕궁':'dome','옛 시청':'townhall','마을회관':'townhall','면사무소':'office','주민센터':'office','시청 별관':'office','구청':'office',
  '연방 법원':'temple','세관':'temple','시민 회관':'temple','증권거래소':'temple','은행 지점':'temple','해운 회사':'temple','상인 회관':'temple','동인도 회사':'temple',
  '길드 회관':'temple','계량소':'temple',
  '국립도서관':'library','도서관':'library','시립 박물관':'library','해양 박물관':'library','수도원 도서관':'library','기록 보관소':'library','선박 등록소':'library',
  '영주 성':'castle','영주 저택':'castle','성문 망루':'castle',
  '경찰청':'police','지구대':'police','수상 경찰':'police','산림 경찰서':'police','헌병대':'police','소방서':'fire',
  '헌병 초소':'checkpoint','경비 초소':'checkpoint','국경 경비 초소':'checkpoint','위병소':'checkpoint','해경 초소':'checkpoint','국경 세관':'checkpoint',
  '비행단 본부':'milhq','기지 사령부':'milhq','군 사령부':'milhq','항만 사령부':'milhq','작전 상황실':'milhq',
  '산장':'chalet','산림 관리소':'chalet','휴양림 본부':'chalet','고개 호텔':'chalet','골짜기 여관':'chalet','대피 산장':'chalet',
  '공단 관리소':'office','노조 회관':'office','제철소 본관':'office','설계 사무소':'office','벌목 회사':'office','측량 사무소':'office','해양 관리청':'office','운하 관리청':'office',
};
// 이름이 표에 없으면 쓰임으로
const LMK_KIND={hosp:'hospital',bcast:'broadcast',comm:'commtower',power:'power',rail:'station',supply:'market',spire:'church',gov:'dome',bank:'temple',archive:'library',police:'police',air:'helipad'};
function lmkOf(o){if(!o)return null;return LMK_OF[o.name]||LMK_KIND[objKind(o)]||null;}

function lm2Mats(){if(V3.lm2M)return V3.lm2M;const T=V3.T;const L=v3LmMats();
  const S=(c,o)=>{const m=new T.MeshStandardMaterial(Object.assign({color:c,roughness:.82,flatShading:true},o||{}));if(typeof v3FowMat==='function'&&V3.fowU)v3FowMat(m);return m;};
  const E=(c,i)=>{const m=new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:i||1});if(typeof v3FowMat==='function'&&V3.fowU)v3FowMat(m);return m;};
  return V3.lm2M=Object.assign({},L,{brick:S('#8c4c38'),brickD:S('#6a3a2c'),grass:S('#557d3c'),turf:S('#3d8a3e'),turf2:S('#4a9a48'),track:S('#b0543e'),line:S('#f4f4ee'),
    seatA:S('#2d5ea3'),seatB:S('#c03a32'),seatC:S('#dcdcd6'),roofG:S('#4f7466'),tile:S('#94422e'),slate:S('#3d434a'),wood:S('#7d5b3c'),woodD:S('#4e3a28'),
    asph:S('#34373a'),water:S('#3d7396',{roughness:.15,metalness:.25}),yellow:S('#e8b62a'),orange:S('#dc6c2a'),cream:S('#ece2ca'),sand:S('#cbb68a'),
    glassB:S('#4a7ca6',{metalness:.45,roughness:.18}),glassD:S('#26343f',{metalness:.4,roughness:.25}),olive:S('#5b6142'),tan:S('#b7a27a'),white2:S('#f7f7f3'),
    black:S('#1b1c1d'),silver:S('#c2c5c8',{metalness:.6,roughness:.35}),grey:S('#8e9194'),dgrey:S('#5a5d60'),green:S('#2f7a46'),purple:S('#7a4a8c'),pink:S('#d86a8c'),
    lightW:E('#fff4cc',1.1),greenL:E('#3cff6a',1.2),tick:E('#ffb23a',.9),amber:E('#ffb02a',1.3),
    lineB:new T.LineBasicMaterial({color:'#2a2c2e',transparent:true,opacity:.75})});}

/* 간판: 거점 이름을 그린 판(캔버스 글자). 같은 글자·색은 재질을 같이 쓴다 */
function lmSignMat(text,bg,fg){V3.lmSign=V3.lmSign||{};const key=text+'|'+bg+'|'+fg;if(V3.lmSign[key])return V3.lmSign[key];const T=V3.T;
  const cv=document.createElement('canvas');cv.width=512;cv.height=128;const x=cv.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,512,128);
  x.strokeStyle=fg;x.globalAlpha=.5;x.lineWidth=6;x.strokeRect(8,8,496,112);x.globalAlpha=1;
  let s=78;const F=n=>`bold ${n}px "Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif`;x.font=F(s);while(x.measureText(text).width>470&&s>24){s-=4;x.font=F(s);}
  x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';x.fillText(text,256,68);
  const t=new T.CanvasTexture(cv);if(T.SRGBColorSpace)t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
  const m=new T.MeshStandardMaterial({map:t,roughness:.6,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:.35});if(typeof v3FowMat==='function'&&V3.fowU)v3FowMat(m);
  return V3.lmSign[key]=m;}
const LMK_SIGN={hospital:['#ffffff','#c8322c'],rescue:['#ffffff','#c8322c'],police:['#1f3f7a','#ffffff'],fire:['#b82a22','#ffffff'],station:['#24303a','#f2e6c8'],
  halt:['#24303a','#f2e6c8'],market:['#7a2a22','#ffe9b0'],mall:['#d8282e','#ffffff'],school:['#2a5a3a','#ffffff'],airport:['#1d3557','#ffffff'],terminal:['#1d3557','#ffffff'],
  broadcast:['#1a1a1a','#ff4a3a'],telecom:['#1a1a1a','#7ad0ff'],temple:['#3a3226','#e8d29a'],library:['#3a3226','#e8d29a'],dome:['#3a3226','#e8d29a'],office:['#22303a','#ffffff'],
  milhq:['#3a3f2a','#e6e0c0'],port:['#123a5a','#ffffff'],warehouse:['#d86a1a','#ffffff'],stadium:['#0f2a4a','#ffffff'],chalet:['#4e3a28','#f2e2c0'],checkpoint:['#c8322c','#ffffff']};

/* 원형 하나를 재질별로 합친다(그리기 호출 수십 → 열 남짓). userData.keep(깜박이 등·회전체·선)은 그대로 둔다 */
/* 건물에 붙인 장식을 땅과 건물에 맞춘다. 셰이더는 정점이 건물 칸 안이면 기단 높이를, 밖이면 그 자리 땅 높이를 더한다.
   - 밑동(바닥 높이에서 끝나는 면)은 땅속까지 내려 틈을 없앤다.
   - 건물에 걸친 부재(차양·처마·벽판)에서 칸 밖으로 나온 정점은 기단과 땅의 차이만큼 미리 올려, 비탈에서도 휘지 않고 곧게 둔다.
   - 차양을 받치는 가는 기둥은 밑은 땅에, 위는 차양에 닿게 늘인다. 앞마당의 차·깃대는 땅을 그대로 따른다. */
function lmGround(ge,g){const A=ge.attributes.position.array,ox=g.position.x,oz=g.position.z,o=g.userData.gb,pad=v3TY(o.c+.5,o.r+.5);
  let lo=1e9,hi=-1e9,x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,inb1=false;const isIn=(x,z)=>{const t=tileAt(x,z);return !!t&&t.t==='bldg';};
  for(let i=0;i<A.length;i+=3){const x=A[i],y=A[i+1],z=A[i+2];if(y<lo)lo=y;if(y>hi)hi=y;if(x<x0)x0=x;if(x>x1)x1=x;if(z<z0)z0=z;if(z>z1)z1=z;if(!inb1&&(isIn(x+ox,z+oz)||isIn(x+ox+.12,z+oz)||isIn(x+ox-.12,z+oz)||isIn(x+ox,z+oz+.12)||isIn(x+ox,z+oz-.12)))inb1=true;}   // 벽에서 0.12칸 안이면 벽에 붙인 판
  const foot=lo<=.066&&lo>-.02,post=!inb1&&foot&&hi>.18&&x1-x0<.09&&z1-z0<.09&&hi<.6,high=!inb1&&lo>.2&&hi-lo<.25;
  if(!inb1&&!post&&!high)return;
  for(let i=0;i<A.length;i+=3){const X=A[i]+ox,Z=A[i+2]+oz,y=A[i+1],el=G.elv?elAt(X,Z)*FLOOR_H:0,tin=isIn(X,Z);
    if(foot&&y<=lo+.004){A[i+1]=tin?Math.min(0,el-v3TY(X,Z))-.05:-.05;}
    else if(!tin)A[i+1]=y+Math.max(0,pad-el);}}
function lmMerge(g){const T=V3.T;const ty=typeof v3TY==='function'&&G&&G.elv?v3TY(g.position.x,g.position.z):0;g.updateMatrixWorld(true);const inv=new T.Matrix4().copy(g.matrixWorld).invert();const by=new Map(),keep=[];
  g.traverse(o=>{if(o===g)return;if(o.userData.keep){keep.push(o);return;}if(!o.isMesh)return;let p=o.parent;while(p&&p!==g){if(p.userData.keep)return;p=p.parent;}
    const m=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld);const ge=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone());ge.applyMatrix4(m);
    if(m.determinant()<0){const P=ge.attributes.position.array,Nn=ge.attributes.normal&&ge.attributes.normal.array;for(let i=0;i<P.length;i+=9)for(let j=0;j<3;j++){const t=P[i+3+j];P[i+3+j]=P[i+6+j];P[i+6+j]=t;if(Nn){const u=Nn[i+3+j];Nn[i+3+j]=Nn[i+6+j];Nn[i+6+j]=u;}}}
    if(g.userData.gb)lmGround(ge,g);
    o.geometry.dispose();const a=by.get(o.material);if(a)a.push(ge);else by.set(o.material,[ge]);});
  const kept=keep.map(o=>{o.updateMatrixWorld(true);const m=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld);return [o,m];});
  for(const c of [...g.children])g.remove(c);
  for(const [mat,list] of by){let n=0;for(const ge of list)n+=ge.attributes.position.count;const P=new Float32Array(n*3),Nn=new Float32Array(n*3),U=new Float32Array(n*2);let i=0;
    for(const ge of list){P.set(ge.attributes.position.array,i*3);if(ge.attributes.normal)Nn.set(ge.attributes.normal.array,i*3);if(ge.attributes.uv)U.set(ge.attributes.uv.array,i*2);i+=ge.attributes.position.count;ge.dispose();}
    const mg=new T.BufferGeometry();mg.setAttribute('position',new T.BufferAttribute(P,3));mg.setAttribute('normal',new T.BufferAttribute(Nn,3));mg.setAttribute('uv',new T.BufferAttribute(U,2));mg.computeBoundingSphere();
    const me=new T.Mesh(mg,mat);me.castShadow=!mat.emissiveMap;me.receiveShadow=true;
    // 지형 높이는 셰이더(07g v3TerrHook)가 올리므로 경계 구를 그만큼 올려야 산꼭대기 거점이 화면 밖으로 잘려 나가지 않는다
    if(ty){mg.boundingSphere.center.y+=ty;mg.boundingSphere.radius+=.5;}g.add(me);}
  for(const [o,m] of kept){m.decompose(o.position,o.quaternion,o.scale);if(ty)o.traverse(q=>{q.frustumCulled=false;});g.add(o);}}

/* ---------- 짓는 도구 ---------- */
function lmCtx(o){const T=V3.T,M=lm2Mats();const x=G.map[o.r][o.c];const bl=x.t==='bldg';const fp=o.fp||{r0:o.r,r1:o.r,c0:o.c,c1:o.c,n:1};
  const W=fp.c1-fp.c0+1,D=fp.r1-fp.r0+1;const [fr,fc]=v3LmFront(o.r,o.c,fp);const fa=Math.atan2(fr,fc);
  const g=new T.Group();g.position.set((fp.c0+fp.c1+1)/2,0,(fp.r0+fp.r1+1)/2);const F=new T.Group();F.rotation.y=-fa;g.add(F);
  const top=bl?.06+bldgH(x)*FLOOR_H:0;const lite=typeof LITE!=='undefined'&&LITE.on;
  const LX=(fr?D:W)/2,LZ=(fr?W:D)/2;
  const c={T,M,o,x,bl,fp,W,D,g,F,P:F,top,b:top,lite,LX,LZ,fa,blink:[],spin:[],plume:[],H:top,R:mulberry((o.r*131+o.c*7+(G.seed|0))>>>0)};
  if(bl)g.userData.gb=o;const hi=y=>{if(y>c.H)c.H=y;};
  c.add=(geo,mat,px,py,pz,par,rx,ry,rz)=>{const q=new T.Mesh(geo,mat);q.position.set(px,py,pz);if(rx||ry||rz)q.rotation.set(rx||0,ry||0,rz||0);(par||c.P).add(q);if(!par||par===F)hi(py);return q;};
  c.box=(w,h,d,mat,px,py,pz,par,ry)=>{const q=c.add(new T.BoxGeometry(w,h,d),mat,px,py+h/2,pz,par,0,ry||0,0);if(!par||par===F)hi(py+h);return q;};   // py = 밑면
  c.cyl=(r1,r2,h,mat,px,py,pz,seg,par)=>{const q=c.add(new T.CylinderGeometry(r1,r2,h,seg||12),mat,px,py+h/2,pz,par);if(!par||par===F)hi(py+h);return q;};
  c.cone=(r,h,mat,px,py,pz,seg,par,ry)=>{const q=c.add(new T.ConeGeometry(r,h,seg||8),mat,px,py+h/2,pz,par,0,ry||0,0);if(!par||par===F)hi(py+h);return q;};
  c.sph=(r,mat,px,py,pz,par,half)=>{const q=c.add(half?new T.SphereGeometry(r,16,8,0,Math.PI*2,0,Math.PI/2):new T.SphereGeometry(r,14,10),mat,px,py,pz,par);if(!par||par===F)hi(py+r);return q;};
  c.rod=(a,b,r,mat,par)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b);const len=A.distanceTo(B);const q=new T.Mesh(new T.CylinderGeometry(r,r,len,5),mat);q.position.copy(A.clone().add(B).multiplyScalar(.5));q.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.clone().sub(A).normalize());(par||c.P).add(q);if(!par||par===F)hi(Math.max(a[1],b[1]));return q;};
  // 박공 지붕(용마루가 z축): 밑변 w(x) × 길이 d(z), 높이 h
  c.gable=(w,d,h,mat,px,py,pz,par,ry)=>{const a=w/2,z=d/2;const P=[-a,0,-z,0,h,z,0,h,-z, -a,0,-z,-a,0,z,0,h,z, a,0,-z,0,h,-z,0,h,z, a,0,-z,0,h,z,a,0,z, -a,0,z,a,0,z,0,h,z, a,0,-z,-a,0,-z,0,h,-z];
    const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(P,3));ge.computeVertexNormals();const q=c.add(ge,mat,px,py,pz,par,0,ry||0,0);if(!par||par===F)hi(py+h);return q;};
  // 반원통 지붕(아치): 길이 len(z), 반지름 r, 납작 sy
  c.vault=(r,len,mat,px,py,pz,par,ry,sy)=>{const ge=new T.CylinderGeometry(r,r,len,14,1,false,-Math.PI/2,Math.PI);ge.rotateX(-Math.PI/2);const q=c.add(ge,mat,px,py,pz,par,0,ry||0,0);q.scale.y=sy||1;if(!par||par===F)hi(py+r*(sy||1));return q;};
  // 비스듬히 오르는 타원 고리(관중석·둑): 안쪽 (ri,yi) → 바깥 (ro,yo), 바깥벽은 땅까지
  c.bowl=(rxi,rzi,rxo,rzo,yi,yo,mat,py,n,wallMat,par)=>{n=n||40;const P=[];const pt=(t,rx,rz,y)=>[Math.cos(t)*rx,y,Math.sin(t)*rz];
    for(let i=0;i<n;i++){const t0=i/n*6.2832,t1=(i+1)/n*6.2832;const a=pt(t0,rxi,rzi,yi),b=pt(t1,rxi,rzi,yi),c2=pt(t1,rxo,rzo,yo),d=pt(t0,rxo,rzo,yo);P.push(...a,...b,...c2,...a,...c2,...d);}
    const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(P,3));ge.computeVertexNormals();c.add(ge,mat,0,py,0,par);
    const W2=[];for(let i=0;i<n;i++){const t0=i/n*6.2832,t1=(i+1)/n*6.2832;const a=pt(t0,rxo,rzo,0),b=pt(t1,rxo,rzo,0),c2=pt(t1,rxo,rzo,yo),d=pt(t0,rxo,rzo,yo);W2.push(...a,...c2,...b,...a,...d,...c2);
      if(yi>0.001){const e=pt(t0,rxi,rzi,0),f=pt(t1,rxi,rzi,0),h=pt(t1,rxi,rzi,yi),k=pt(t0,rxi,rzi,yi);W2.push(...e,...f,...h,...e,...h,...k);}}
    const gw=new T.BufferGeometry();gw.setAttribute('position',new T.Float32BufferAttribute(W2,3));gw.computeVertexNormals();c.add(gw,wallMat||mat,0,py,0,par);hi(py+Math.max(yi,yo));};
  c.lattice=(h,w0,w1,px,pz,py,par,mat,r)=>{mat=mat||M.steel;r=r||.012;const pr=par||c.P;const n=Math.max(3,Math.round(h/.22));const C=[[1,1],[1,-1],[-1,-1],[-1,1]];
    const at=(i,k)=>{const w=w0+(w1-w0)*i/n;return [px+C[k][0]*w,py+h*i/n,pz+C[k][1]*w];};
    for(let k=0;k<4;k++)c.rod(at(0,k),at(n,k),r,mat,pr);
    for(let i=0;i<n;i++)for(let k=0;k<4;k++){c.rod(at(i,k),at(i+1,(k+1)%4),r*.6,mat,pr);if(i%2===0)c.rod(at(i+1,k),at(i+1,(k+1)%4),r*.6,mat,pr);}
    if(!par||par===F)hi(py+h);};
  c.lamp=(px,py,pz,par,r,mat)=>{const q=new T.Mesh(new T.SphereGeometry(r||.025,6,5),mat||M.lamp);q.position.set(px,py,pz);q.userData.keep=1;(par||c.P).add(q);c.blink.push(q);return q;};
  c.sign=(text,w,h,px,py,pz,par,ry)=>{const col=LMK_SIGN[c.id]||['#2a2a2a','#ffffff'];const q=c.add(new T.PlaneGeometry(w,h),lmSignMat(text,col[0],col[1]),px,py,pz,par,0,(ry??0)+Math.PI/2,0);return q;};
  c.flag=(px,py,pz,h,col,par)=>{c.cyl(.008,.01,h,M.silver,px,py,pz,5,par);const fm=V3.lmFlagM||(V3.lmFlagM={});const m=fm[col]||(fm[col]=new T.MeshStandardMaterial({color:col,roughness:.9,side:T.DoubleSide}));c.box(.004,.1,.16,m,px,py+h-.11,pz+.08,par);};
  c.tree=(px,pz,s,par,pine)=>{if(c.lite)return;s=s||1;c.cyl(.015*s,.02*s,.12*s,M.woodD,px,c.b,pz,5,par);if(pine)c.cone(.11*s,.32*s,M.green,px,c.b+.08*s,pz,7,par);else c.add(new T.IcosahedronGeometry(.12*s,0),M.grass,px,c.b+.2*s,pz,par);};
  c.car=(px,pz,ry,mat,par,y)=>{if(c.lite)return;const p=new T.Group();p.position.set(px,y??c.b,pz);p.rotation.y=ry||0;(par||c.P).add(p);c.box(.16,.05,.075,mat||M.grey,0,.02,0,p);c.box(.09,.04,.068,M.glassD,-.01,.07,0,p);return p;};
  c.truck=(px,pz,ry,mat,par,len,y)=>{const p=new T.Group();p.position.set(px,y??c.b,pz);p.rotation.y=ry||0;(par||c.P).add(p);len=len||.36;c.box(.09,.09,.1,mat||M.white,len/2-.045,.02,0,p);c.box(.02,.04,.09,M.glassD,len/2+.002,.07,0,p);
    c.box(len-.1,.11,.1,M.grey,-.05,.025,0,p);for(const sx of [len/2-.05,-len/2+.06,-len/2+.13])for(const s of [-1,1])c.add(new T.CylinderGeometry(.022,.022,.012,8),M.black,sx,.022,s*.05,p,Math.PI/2);return p;};
  c.container=(px,py,pz,ry,mat,par,l)=>{l=l||.24;c.box(l,.1,.095,mat,px,py,pz,par,ry);};
  c.plane=(px,pz,ry,s,par,kind,y)=>{// kind: 'jet'(여객기) 'prop'(소형기) 'mil'(수송기)
    const p=new T.Group();p.position.set(px,y??c.b,pz);p.rotation.y=ry||0;p.scale.setScalar(s||1);(par||c.P).add(p);const body=kind==='mil'?M.dgrey:M.white2;
    const L=kind==='prop'?.5:1.2,R=kind==='prop'?.035:.065;const fu=c.add(new T.CylinderGeometry(R,R*.8,L,12),body,0,R+.05,0,p,0,0,Math.PI/2);
    c.add(new T.SphereGeometry(R,10,8),body,L/2,R+.05,0,p);c.cone(R*.8,.2,body,-L/2-.08,R+.05-.1,0,10,p).rotation.z=Math.PI/2;
    c.box(L*.28,.012,L*1.05,body,kind==='prop'?.05:.02,R+.04+(kind==='mil'?R:0),0,p);c.box(.16*L,.012,.38*L,body,-L/2+.02,R+.1,0,p);c.box(.14*L,.2*L,.012,kind==='jet'?M.blue:body,-L/2+.02,R+.1,0,p);
    if(kind==='jet'){c.box(L*.92,.02,.006,M.blue,0,R+.04,R*.98,p);c.box(L*.92,.02,.006,M.blue,0,R+.04,-R*.98,p);for(const s2 of [-1,1])c.add(new T.CylinderGeometry(.03,.03,.12,10),M.silver,.08,R-.01,s2*.28,p,0,0,Math.PI/2);}
    if(kind==='mil')for(const s2 of [-1,1])for(const e of [.22,.4])c.add(new T.CylinderGeometry(.022,.022,.09,8),M.dgrey,.1,R*2+.02,s2*e*L,p,0,0,Math.PI/2);
    if(kind==='prop')c.box(.004,.12,.012,M.black,L/2+.04,R+.05,0,p);
    for(const [gx,gz] of [[L*.3,0],[-.05,R*1.3],[-.05,-R*1.3]])c.cyl(.006,.006,.05,M.black,gx,0,gz,5,p);return p;};
  c.heli=(px,pz,ry,s,mat,par,y)=>{const p=new T.Group();p.position.set(px,y??c.b,pz);p.rotation.y=ry||0;p.scale.setScalar(s||1);(par||c.P).add(p);mat=mat||M.white2;
    c.add(new T.SphereGeometry(.08,10,8),mat,0,.1,0,p).scale.set(1.5,.9,.9);c.add(new T.SphereGeometry(.06,8,6),M.glassD,.08,.11,0,p).scale.set(1,.7,.9);
    c.rod([-.08,.11,0],[-.42,.14,0],.02,mat,p);c.box(.06,.08,.008,mat,-.42,.12,0,p);for(const s2 of [-1,1])c.rod([.06,0,s2*.06],[-.08,0,s2*.06],.008,M.black,p);
    c.cyl(.01,.01,.05,M.black,0,.16,0,5,p);for(const a of [0,Math.PI/2])c.box(.56,.006,.022,M.black,0,.21,0,p,a+.4);return p;};
  c.fence=(x0,z0,x1,z1,h,par)=>{const n=Math.max(2,Math.round(Math.hypot(x1-x0,z1-z0)/.15));for(let i=0;i<=n;i++){const t=i/n;c.cyl(.005,.005,h,M.dgrey,x0+(x1-x0)*t,c.b,z0+(z1-z0)*t,4,par);}
    for(const y of [h*.5,h*.95])c.rod([x0,c.b+y,z0],[x1,c.b+y,z1],.003,M.dgrey,par);};
  c.pylon=(px,pz,h,par)=>{c.lattice(h,.06,.015,px,pz,c.b,par,M.silver,.008);for(const y of [h*.7,h*.88])c.box(.03,.012,.36,M.silver,px,c.b+y,pz,par);};
  c.wires=(pts,par)=>{const ge=new T.BufferGeometry().setFromPoints(pts.map(p=>new T.Vector3(...p)));const l=new T.Line(ge,M.lineB);l.userData.keep=1;(par||c.P).add(l);};
  c.plumeAt=(lx,ly,lz,kind,rate)=>{c.plume.push({l:[lx,ly,lz],kind,rate:rate||1.2});};
  c.spinAdd=(mesh,sp,ax)=>{mesh.userData.keep=1;mesh.userData.spin=sp||1;mesh.userData.ax=ax||'y';c.spin.push(mesh);};
  // 바깥으로 드러난 면마다 판(로컬 +x = 바깥, z = 면을 따라), 앞면 먼저. 건물 블록이 fp 밖으로 이어지는 면은 뺀다
  c.faces=()=>{const out=[];const f=fp;const ex=(R,C)=>!inb(R,C)||!(G.map[R][C].t==='bldg'&&x.blk!=null&&G.map[R][C].blk===x.blk);
    for(const [a,b2] of [[fr,fc],[-fr,-fc],[fc,fr],[-fc,-fr]]){let n=0,t=0;if(a){const R=a>0?f.r1+1:f.r0-1;for(let C=f.c0;C<=f.c1;C++){t++;n+=ex(R,C)?1:0;}}else{const C=b2>0?f.c1+1:f.c0-1;for(let R=f.r0;R<=f.r1;R++){t++;n+=ex(R,C)?1:0;}}
      if(n<t*.5&&out.length)continue;const ang=Math.atan2(a,b2);const Fg=new T.Group();Fg.rotation.y=-ang;g.add(Fg);const half=(a?W:D)/2,dist=(a?D:W)/2-(bl?.08:0);out.push({g:Fg,half,dist,front:!out.length});}
    return out;};
  return c;}

/* ---------- 원형들: c.P(앞이 +x로 돌아간 무리)에 c.b(빈터 0 / 옥상 높이)부터 짓는다 ---------- */
const LMKB={};
// 건물 거점 공통: 앞면 1층 위 이름 간판과 출입구 차양
function lmFront(c,o2){const f=c.faces()[0];if(!f)return null;c._front=1;const y=Math.min(c.top-.08,.06+FLOOR_H*1.15);const w=Math.min(f.half*1.5,.95);
  c.sign(o2&&o2.text||c.o.name,w,w/4,f.dist+.012,y+w/8,0,f.g);if(!(o2&&o2.noCanopy)){c.box(.12,.012,Math.min(.5,f.half),c.M.dgrey,f.dist+.06,.3,0,f.g);for(const s of [-1,1])c.cyl(.006,.006,.3,c.M.silver,f.dist+.11,.0,s*Math.min(.22,f.half*.45),5,f.g);}return f;}

LMKB.stadium=c=>{const {M}=c;const ax=c.LX-.06,az=c.LZ-.06;const b=c.b;const hw=c.bl?.22:.42;
  c.add(new V3.T.CircleGeometry(1,40),M.track,0,b+.006,0,null,-Math.PI/2).scale.set(ax*.66,az*.66,1);
  const pw=ax*.88,pd=az*.62;for(let i=0;i<8;i++)c.box(pw/8,.008,pd,i%2?M.turf:M.turf2,-pw/2+pw/16+i*pw/8,b+.006,0);
  c.box(.008,.002,pd,M.line,0,b+.014,0);c.add(new V3.T.TorusGeometry(Math.min(pw,pd)*.16,.004,4,24),M.line,0,b+.016,0,null,Math.PI/2);
  for(const s of [-1,1]){c.box(.004,.002,pd,M.line,s*pw/2,b+.014,0);c.box(pw,.002,.004,M.line,0,b+.014,s*pd/2);c.box(.03,.035,.12,M.white2,s*(pw/2+.01),b+.006,0);c.box(.12,.002,.004,M.line,s*(pw/2-.06),b+.014,.15);c.box(.12,.002,.004,M.line,s*(pw/2-.06),b+.014,-.15);c.box(.004,.002,.3,M.line,s*(pw/2-.12),b+.014,0);}
  // 관중석: 아래층(파랑)·위층(빨강·흰) 두 단 + 지붕 고리
  c.bowl(ax*.7,az*.7,ax*.86,az*.86,.03,hw*.45,M.seatA,b,44,M.conc);c.bowl(ax*.86,az*.86,ax,az,hw*.5,hw,M.seatB,b,44,M.conc);
  c.bowl(ax*.84,az*.84,ax*1.01,az*1.01,hw+.07,hw+.05,M.white2,b,44,M.white2);
  for(let i=0;i<16;i++){const t=i/16*6.2832;c.cyl(.01,.012,.07,M.white2,Math.cos(t)*ax,b+hw,Math.sin(t)*az,5);}
  // 조명탑 넷 + 전광판
  for(const [sx,sz] of [[1,1],[1,-1],[-1,1],[-1,-1]]){const px=sx*ax*.78,pz=sz*az*.78,h=hw+(c.bl?.5:.85);c.lattice(h,.035,.018,px,pz,b);const L=c.box(.03,.09,.2,M.lightW,px,b+h,pz);L.rotation.y=Math.atan2(sz,-sx)+Math.PI/2;}
  c.box(.05,.16,.4,M.black,-ax*.93,b+hw+.05,0);c.box(.052,.12,.36,M.greenL,-ax*.93+.003,b+hw+.07,0);
  if(!c.bl)c.sign(c.o.name,.6,.15,ax*1.012,.2,0);else lmFront(c,{noCanopy:1});};

LMKB.school=c=>{const {M}=c;const b=c.b;
  if(c.bl){lmFront(c);const f=c.faces()[0];if(f){c.cyl(.09,.09,.01,M.white2,f.dist+.01,c.top-.2,0,18,f.g).rotation.z=Math.PI/2;c.box(.012,.06,.006,M.black,f.dist+.02,c.top-.2,0,f.g);}
    c.add(new V3.T.TorusGeometry(.3,.03,4,28),M.track,0,b+.01,0,null,Math.PI/2).scale.set(Math.min(1.6,c.LX*2.2),1,1);c.box(.4,.008,.3,M.turf,0,b,0);c.flag(c.LX-.15,b,c.LZ-.15,.4,'#ffffff');return;}
  const bx=-c.LX+.3;c.box(.45,FLOOR_H*3,c.LZ*1.7,M.cream,bx,b,0);c.box(.46,.03,c.LZ*1.72,M.dgrey,bx,b+FLOOR_H*3,0);
  for(let f2=0;f2<3;f2++)c.box(.005,.07,c.LZ*1.5,M.glassD,bx+.226,b+.08+f2*FLOOR_H,0);c.box(.12,.22,.2,M.cream,bx+.24,b+FLOOR_H*3,0);c.cyl(.06,.06,.01,M.white2,bx+.3,b+FLOOR_H*3+.11,0,16).rotation.z=Math.PI/2;
  c.box(.2,FLOOR_H*2,.4,M.cream,bx+.3,b,c.LZ-.25);
  const ox=.25,rx=c.LX-.35,rz=c.LZ*.62;c.add(new V3.T.TorusGeometry(1,.09,3,30),M.track,ox,b+.008,0,null,Math.PI/2).scale.set(rx*.82,rz,1);c.add(new V3.T.CircleGeometry(1,30),M.turf,ox,b+.01,0,null,-Math.PI/2).scale.set(rx*.72,rz*.88,1);
  for(const s of [-1,1])c.box(.02,.08,.1,M.white2,ox+s*rx*.66,b,0);c.flag(bx+.35,b,-c.LZ+.15,.5,'#ffffff');c.sign(c.o.name,.5,.12,bx+.226,FLOOR_H*2.7,0);};

LMKB.square=c=>{const {M}=c;const b=c.b;c.box(c.LX*1.9,.012,c.LZ*1.9,M.sand,0,b,0);
  if(c.o.name==='댐 광장'||c.o.name==='성벽 공원'){c.box(.18,.06,.18,M.stone,0,b,0);c.box(.07,1.1,.07,M.stone,0,b+.06,0);c.cone(.05,.08,M.stone,0,b+1.16,0,4,null,Math.PI/4);}
  else{c.box(.16,.18,.16,M.stone,0,b,0);c.cyl(.03,.035,.9,M.white,0,b+.18,0,10);c.box(.07,.12,.05,M.copper,0,b+1.08,0);c.sph(.03,M.copper,0,b+1.22,0);}
  c.cyl(.36,.38,.05,M.stone,0,b,0,24);c.cyl(.33,.33,.012,M.water,0,b+.035,0,24);
  for(let i=0;i<8;i++){const t=i/8*6.283;c.tree(Math.cos(t)*c.LX*.78,Math.sin(t)*c.LZ*.78,1.2);if(i%2&&!c.lite)c.box(.12,.025,.035,M.wood,Math.cos(t+.4)*.6,b,Math.sin(t+.4)*.6,null,-t);}
  if(c.o.name==='성벽 공원'){c.box(.16,.45,c.LZ*1.8,M.stone,-c.LX+.12,b,0);for(let i=0;i<9;i++)c.box(.17,.06,.08,M.stone,-c.LX+.12,b+.45,-c.LZ*.9+.08+i*c.LZ*1.8/9);c.cyl(.16,.16,.6,M.stone,-c.LX+.14,b,c.LZ-.2,12);c.cone(.19,.25,M.tile,-c.LX+.14,b+.6,c.LZ-.2,12);}};

LMKB.airport=c=>{const {M}=c;const b=c.b;
  if(c.bl){lmFront(c,{noCanopy:1});const f=c.faces()[0];if(f)c.box(.03,Math.min(c.top-.1,.5),f.half*1.8,M.glassB,f.dist+.012,.06,0,f.g);
    const tx=-c.LX+.22,tz=-c.LZ+.22;c.cyl(.07,.08,.8,M.conc,tx,b,tz,12);c.cyl(.17,.11,.13,M.glassB,tx,b+.8,tz,12);c.cyl(.18,.18,.03,M.white2,tx,b+.93,tz,12);c.cyl(.005,.005,.12,M.silver,tx,b+.96,tz,4);c.lamp(tx,b+1.09,tz);
    c.vault(.3,c.LZ*1.4,M.white2,.1,b,0,null,0,.4);return;}
  // 터미널(뒤) + 유리벽 + 물결 지붕
  const tx=-c.LX+.32;c.box(.5,.32,c.LZ*1.8,M.conc,tx,b,0);c.box(.01,.26,c.LZ*1.76,M.glassB,tx+.255,b+.04,0);c.vault(.34,c.LZ*1.85,M.white2,tx,b+.32,0,null,0,.35);
  c.sign(c.o.name,.6,.13,tx+.262,.36,0);
  const cx2=tx,cz2=c.LZ-.15;c.cyl(.07,.09,1.2,M.conc,cx2,b,cz2,12);c.cyl(.2,.13,.15,M.glassB,cx2,b+1.2,cz2,12);c.cyl(.21,.21,.03,M.white2,cx2,b+1.35,cz2,12);c.cyl(.005,.005,.15,M.silver,cx2,b+1.38,cz2,4);c.lamp(cx2,b+1.53,cz2);
  // 계류장: 노란 유도선 + 여객기 + 탑승교
  c.box(c.LX*1.2,.008,c.LZ*1.9,M.asph,.25,b,0);c.box(c.LX*1.1,.004,.02,M.yellow,.3,b+.01,-.2);c.box(.02,.004,c.LZ*1.6,M.yellow,c.LX-.2,b+.01,0);
  c.plane(.45,-.2,Math.PI/2+.0,Math.min(1,c.LZ*.75),null,'jet');c.box(.5,.08,.08,M.grey,tx+.5,b+.12,-.2);
  if(!c.lite)c.truck(c.LX-.3,.5,0,M.yellow,null,.2);};
LMKB.terminal=c=>{const {M}=c;const b=c.b;if(c.bl){lmFront(c,{noCanopy:1});const f=c.faces()[0];if(f)c.box(.03,Math.min(c.top-.1,.5),f.half*1.8,M.glassB,f.dist+.012,.06,0,f.g);c.vault(.3,c.LZ*1.4,M.white2,0,b,0,null,0,.4);c.cyl(.03,.035,.4,M.orange,-c.LX+.2,b,0,8);c.cyl(.03,.035,.4,M.orange,-c.LX+.2,b,.12,8);return;}
  const tx=-c.LX+.35;c.box(.55,.3,c.LZ*1.8,M.white2,tx,b,0);c.box(.01,.24,c.LZ*1.7,M.glassB,tx+.28,b+.04,0);c.vault(.36,c.LZ*1.85,M.glassB,tx,b+.3,0,null,0,.35);c.sign(c.o.name,.6,.13,tx+.285,.34,0);
  // 부두 쪽: 계선주와 배(여객선) 모형
  c.box(c.LX,.03,c.LZ*1.9,M.conc,.3,b,0);for(let i=0;i<5;i++)c.cyl(.02,.025,.04,M.black,c.LX-.08,b+.03,-c.LZ+.2+i*c.LZ*.4,6);
  const sh=new V3.T.Group();sh.position.set(.45,b+.03,0);c.P.add(sh);c.box(.28,.12,c.LZ*1.6,M.white2,0,0,0,sh);c.box(.2,.12,c.LZ*.9,M.white2,0,.12,0,sh);c.box(.006,.04,c.LZ*.85,M.glassD,.1,.16,0,sh);c.cyl(.05,.06,.14,M.seatB,0,.24,-.1,10,sh);c.box(.285,.03,c.LZ*1.6,M.blue,0,.02,0,sh);};
LMKB.hangar=c=>{const {M}=c;const b=c.b;if(c.bl){lmFront(c,{noCanopy:1});const f=c.faces()[0];if(f){c.box(.02,Math.min(.45,c.top-.1),f.half*1.6,M.grey,f.dist+.01,.06,0,f.g);for(let i=0;i<6;i++)c.box(.024,Math.min(.45,c.top-.1),.006,M.dgrey,f.dist+.012,.06,-f.half*.8+i*f.half*.32,f.g);}
    for(let i=0;i<3;i++)c.vault(c.LX*.32,c.LZ*1.6,M.grey,-c.LX*.66+i*c.LX*.66,b,0,null,Math.PI/2,.55);return;}
  const r=Math.min(c.LZ-.08,.9);c.vault(r,c.LX*1.2,M.grey,-.2,b,0,null,Math.PI/2,.7);for(let i=0;i<7;i++)c.box(c.LX*1.2,.008,.006,M.dgrey,-.2,b+Math.sin((i+.5)/7*Math.PI)*r*.7,Math.cos((i+.5)/7*Math.PI)*r,null);
  c.box(.02,r*.62,r*.55,M.dgrey,-.2+c.LX*.6,b,-r*.55);c.box(.02,r*.62,r*.55,M.dgrey,-.2+c.LX*.6,b,r*.55);c.box(c.LX*.8,.006,c.LZ*1.8,M.asph,c.LX*.55,b,0);
  c.plane(.35,0,0,.75,null,'mil');c.sign(c.o.name,.5,.12,-.2+c.LX*.6+.012,r*.72,0);};
LMKB.apron=c=>{const {M}=c;const b=c.b;c.box(c.LX*1.9,.008,c.LZ*1.9,M.asph,0,b,0);for(const s of [-1,1]){c.box(c.LX*1.8,.004,.02,M.yellow,0,b+.01,s*c.LZ*.45);}
  {const r=.24;c.add(new V3.T.TorusGeometry(r,.012,4,28),M.yellow,0,b+.012,0,null,Math.PI/2);c.box(.04,.004,r*.75,M.white2,-.06,b+.012,0);c.box(.04,.004,r*.75,M.white2,.06,b+.012,0);c.box(.12,.004,.04,M.white2,0,b+.012,0);}   /* 헬기 착륙 표시(06zt-ohp가 여기 헬기를 내린다) */
 
  c.plane(-.1,-c.LZ*.45,0,.7,null,'mil');c.plane(.1,c.LZ*.45,0,.55,null,'jet');c.truck(c.LX-.25,0,Math.PI/2,M.yellow,null,.22);
  for(const [sx,sz] of [[1,1],[-1,-1]]){c.lattice(.9,.03,.015,sx*(c.LX-.1),sz*(c.LZ-.1),b);c.box(.04,.06,.16,M.lightW,sx*(c.LX-.1),b+.9,sz*(c.LZ-.1));}};
LMKB.airstrip=c=>{const {M}=c;const b=c.b;c.box(c.LX*1.9,.006,.5,M.turf,0,b,0);for(let i=0;i<7;i++)c.box(.12,.004,.03,M.line,-c.LX+.2+i*c.LX*.28,b+.008,0);
  c.plane(.1,.0,.3,1.4,null,'prop');c.box(.4,.25,.35,M.wood,-c.LX+.3,b,c.LZ-.3);c.gable(.44,.4,.14,M.tile,-c.LX+.3,b+.25,c.LZ-.3,null,Math.PI/2);
  c.cyl(.005,.005,.4,M.silver,c.LX-.2,b,-c.LZ+.2,4);const ws=c.add(new V3.T.ConeGeometry(.035,.14,8,1,true),M.sock,c.LX-.12,b+.38,-c.LZ+.2,null,0,0,Math.PI/2);};
LMKB.helipad=c=>{const {M}=c;const b=c.b;const r=Math.min(c.LX,c.LZ)*(c.bl?.75:.6);const px=c.bl?0:.15;
  c.cyl(r,r,.02,M.pad,px,b,0,24);c.add(new V3.T.TorusGeometry(r*.85,.018,4,32),M.yellow,px,b+.022,0,null,Math.PI/2);
  c.box(.06,.004,r*.9,M.white2,px-r*.25,b+.022,0);c.box(.06,.004,r*.9,M.white2,px+r*.25,b+.022,0);c.box(r*.5,.004,.06,M.white2,px,b+.022,0);
  for(let i=0;i<8;i++){const t=i/8*6.283;c.cyl(.012,.012,.02,M.amber,px+Math.cos(t)*r,b+.02,Math.sin(t)*r,6);}
  c.cyl(.005,.005,.35,M.silver,px+r+.1,b,-r,4);c.add(new V3.T.ConeGeometry(.03,.12,8,1,true),M.sock,px+r+.17,b+.33,-r,null,0,0,Math.PI/2);
  if(!c.bl){c.box(.3,.2,.26,M.white2,-c.LX+.22,b,c.LZ-.22);c.box(.006,.06,.2,M.glassD,-c.LX+.375,b+.1,c.LZ-.22);}/* 패드 위 헬기는 06zt-ohp가 실제로 내려앉을 때만 그린다 */else lmFront(c,{noCanopy:1});};
LMKB.boathouse=c=>{const {M}=c;const b=c.b;if(c.bl){lmFront(c);c.cyl(.005,.005,.5,M.silver,0,b,0,4);c.flag(0,b,0,.5,'#1f3f7a');return;}
  c.box(.6,.3,.5,M.wood,-c.LX+.4,b,0);c.gable(.65,.55,.2,M.slate,-c.LX+.4,b+.3,0,null,0);c.box(c.LX*1.1,.03,.24,M.woodD,.35,b,0);for(let i=0;i<6;i++)c.cyl(.015,.015,.06,M.woodD,c.LX*.0+i*.2,b,.13,5);
  const bt=new V3.T.Group();bt.position.set(.45,b+.03,-.35);c.P.add(bt);c.box(.5,.06,.15,M.white2,0,0,0,bt);c.cone(.075,.12,M.white2,.3,.0,0,8,bt).rotation.z=-Math.PI/2;c.box(.15,.06,.1,M.glassD,-.05,.06,0,bt);
  if(c.o.name==='수상기 부두')c.plane(.5,.35,0,.6,null,'prop',b+.08);c.sign(c.o.name,.4,.1,-c.LX+.705,.22,0);};
LMKB.windmill=c=>{const {M}=c;const b=c.b;c.cyl(.14,.22,.9,M.cream,0,b,0,10);c.cone(.17,.2,M.woodD,0,b+.9,0,10);
  const s=new V3.T.Group();s.position.set(.2,b+.88,0);c.P.add(s);for(let i=0;i<4;i++){const a=c.box(.01,.55,.08,M.wood,0,0,0,s);a.geometry.translate(0,.0,0);a.position.set(0,Math.cos(i*Math.PI/2)*.3,Math.sin(i*Math.PI/2)*.3);a.rotation.x=-i*Math.PI/2;}
  c.spinAdd(s,.6,'x');for(let i=0;i<4;i++)c.box(c.LX*.8,.01,.3,i%2?M.yellow:M.grass,(i%2?.4:-.4)*c.LX,b,(i<2?-.5:.5)*c.LZ);};
LMKB.logyard=c=>{const {M}=c;const b=c.b;for(let p=0;p<3;p++){const px=-c.LX*.5+p*c.LX*.5,pz=-c.LZ*.4;for(let i=0;i<6;i++){const row=i<3?0:1;c.add(new V3.T.CylinderGeometry(.04,.04,.55,8),M.wood,px+(i%3-1)*.085+row*.04,b+.04+row*.07,pz,null,Math.PI/2);}}
  for(let i=0;i<7;i++)c.cyl(.04,.05,.05,M.woodD,(c.R()-.5)*c.LX*1.6,b,c.LZ*.2+c.R()*c.LZ*.6,7);c.truck(.2,.5,.2,M.yellow,null,.34);c.tree(c.LX-.15,c.LZ-.15,1.5,null,1);c.tree(-c.LX+.15,c.LZ-.15,1.6,null,1);};
LMKB.truckdepot=c=>{const {M}=c;const b=c.b;const bx=-c.LX+.3;c.box(.45,.32,c.LZ*1.7,M.grey,bx,b,0);for(let i=0;i<4;i++)c.box(.01,.22,c.LZ*.3,M.orange,bx+.226,b,-c.LZ*.62+i*c.LZ*.42);c.sign(c.o.name,.5,.12,bx+.227,.28,0);
  c.box(c.LX*1.2,.006,c.LZ*1.8,M.asph,.2,b,0);for(let i=0;i<3;i++)c.truck(.3,-c.LZ*.5+i*c.LZ*.5,0,[M.olive,M.white2,M.blue][i],null,.4);};

LMKB.hospital=c=>{const {M}=c;const b=c.b;const cross=(px,py,pz,s,par,face)=>{if(face==='y'){c.box(s,.006,s,M.white2,px,py,pz,par);c.box(s*.72,.008,s*.24,M.red,px,py,pz,par);c.box(s*.24,.008,s*.72,M.red,px,py,pz,par);return;}
    c.box(.006,s,s,M.white2,px,py-s/2,pz,par);c.box(.01,s*.72,s*.24,M.red,px,py-s*.36,pz,par);c.box(.01,s*.24,s*.72,M.red,px,py-s*.12,pz,par);};
  if(c.bl){const fs=c.faces();for(const f of fs){const s=Math.min(.32,f.half*.5);cross(f.dist+.006,c.top-.05,f.front?f.half*.55:0,s,f.g);}
    const f=lmFront(c,{text:c.o.name});if(f){c.box(.2,.015,.45,M.white2,f.dist+.1,.26,0,f.g);c.box(.21,.03,.46,M.red,f.dist+.1,.24,0,f.g);for(const s of [-1,1])c.cyl(.008,.008,.24,M.silver,f.dist+.19,0,s*.2,5,f.g);
      if(!c.lite){const a=new V3.T.Group();a.position.set(f.dist+.3,0,-.3);a.rotation.y=Math.PI/2;f.g.add(a);c.box(.2,.09,.09,M.white2,0,.02,0,a);c.box(.2,.02,.092,M.red,0,.06,0,a);c.box(.04,.015,.06,M.blueL,.05,.11,0,a);}}
    const r=Math.min(c.LX,c.LZ)*.62;c.cyl(r,r,.015,M.pad,0,b,0,24);c.add(new V3.T.TorusGeometry(r*.85,.012,4,28),M.white2,0,b+.016,0,null,Math.PI/2);c.box(.05,.004,r*.8,M.white2,-r*.22,b+.016,0);c.box(.05,.004,r*.8,M.white2,r*.22,b+.016,0);c.box(r*.44,.004,.05,M.white2,0,b+.016,0);
    for(let i=0;i<6;i++){const t=i/6*6.283;c.cyl(.01,.01,.02,M.amber,Math.cos(t)*r,b+.015,Math.sin(t)*r,6);}return;}
  // 빈터: ㄷ자 하얀 병동(파란 띠창) + 옥상 헬기장 + 응급실 차양 + 구급차
  const H=FLOOR_H*4,wx=-c.LX+.35;c.box(.5,H,c.LZ*1.7,M.white2,wx,b,0);for(const s of [-1,1])c.box(c.LX*.95,H*.75,.4,M.white2,wx+c.LX*.5,b,s*(c.LZ*.85-.2));
  for(let f2=0;f2<4;f2++){c.box(.004,.07,c.LZ*1.6,M.glassB,wx+.253,b+.1+f2*FLOOR_H,0);for(const s of [-1,1])c.box(c.LX*.9,f2<3?.07:0.001,.004,M.glassB,wx+c.LX*.5,b+.1+f2*FLOOR_H,s*(c.LZ*.85-.2)+(s<0?.202:-.202));}
  cross(wx+.256,b+H-.02,0,.34);cross(wx,b+H+.01,0,.3,null,'y');
  // 마당 헬기장(땅): 06zt-ohp가 이 자리에 헬기를 내린다(옛날엔 날개 지붕 위라 헬기가 건물 속에 내려앉아 보였다)
  {const r=.3,px=Math.max(.1,c.LX-.45);c.cyl(r,r,.015,M.pad,px,b,0,24);c.add(new V3.T.TorusGeometry(r*.85,.012,4,28),M.yellow,px,b+.016,0,null,Math.PI/2);c.box(.05,.004,r*.8,M.white2,px-.07,b+.016,0);c.box(.05,.004,r*.8,M.white2,px+.07,b+.016,0);c.box(.14,.004,.05,M.white2,px,b+.016,0);
   for(let i=0;i<6;i++){const t=i/6*6.283;c.cyl(.01,.01,.02,M.amber,px+Math.cos(t)*r,b+.015,Math.sin(t)*r,6);}}
  c.box(.25,.015,.5,M.white2,wx+.38,b+.24,0);c.box(.26,.03,.51,M.red,wx+.38,b+.22,0);c.sign('응급실',.3,.075,wx+.51,.3,0);c.sign(c.o.name,.5,.12,wx+.256,H*.68,0);
  const a=new V3.T.Group();a.position.set(wx+.7,b,.12);c.P.add(a);c.box(.22,.1,.1,M.white2,0,.02,0,a);c.box(.22,.02,.102,M.red,0,.065,0,a);c.box(.05,.015,.07,M.blueL,.06,.12,0,a);};
LMKB.rescue=c=>{LMKB.chalet(c,1);const {M}=c;const b=c.b;if(c.bl)return;const px=c.LX-.32,pz=c.LZ-.32,r=.26;c.cyl(r,r,.015,M.pad,px,b,pz,20);c.box(.05,.004,r*.8,M.white2,px-.07,b+.016,pz);c.box(.05,.004,r*.8,M.white2,px+.07,b+.016,pz);c.box(.14,.004,.05,M.white2,px,b+.016,pz);};

LMKB.power=c=>{const {M}=c;const b=c.b;
  if(c.bl){lmFront(c,{noCanopy:1});for(const [px,pz] of [[-c.LX*.5,c.LZ*.45],[-c.LX*.5,-c.LZ*.1]]){for(let i=0;i<7;i++)c.cyl(.08-i*.004,.085-i*.004,.2,i%2?M.white2:M.red,px,b+i*.2,pz,12);c.plumeAt(px,b+1.4,pz,'smoke',1);}
    c.box(c.LX*.8,.25,c.LZ*.7,M.brickD,c.LX*.3,b,-c.LZ*.3);for(let i=0;i<3;i++){c.box(.1,.12,.08,M.dark,c.LX*.5,b,c.LZ*.3+(i-1)*.14);}c.pylon(c.LX-.15,c.LZ-.15,.6);return;}
  // 빈터: 벽돌 터빈동 + 보일러동 + 줄무늬 굴뚝 둘(연기) + 석탄 컨베이어 + 변전 마당과 철탑
  const hx=-c.LX+.35;c.box(.55,.45,c.LZ*1.3,M.brick,hx,b,-c.LZ*.25);c.gable(.58,c.LZ*1.32,.12,M.dgrey,hx,b+.45,-c.LZ*.25);for(let i=0;i<5;i++)c.box(.005,.25,.08,M.glassD,hx+.277,b+.12,-c.LZ*.8+i*c.LZ*.3);
  c.box(.4,.75,.4,M.brickD,hx+.05,b,c.LZ*.6);c.sign(c.o.name,.5,.12,hx+.278,.62,-c.LZ*.25);
  for(const [px,pz] of [[hx-.05,c.LZ*.12],[hx+.25,c.LZ*.12]]){for(let i=0;i<9;i++)c.cyl(.09-i*.005,.095-i*.005,.22,i%2?M.white2:M.red,px,b+i*.22,pz,12);c.plumeAt(px,b+2,pz,'smoke',1.3);}
  c.rod([hx+.25,b+.6,c.LZ*.6],[c.LX-.2,b+.05,c.LZ*.6],.03,M.dgrey);c.box(.3,.12,.3,M.black,c.LX-.25,b,c.LZ*.6);c.cone(.15,.12,M.black,c.LX-.25,b+.1,c.LZ*.6,8);
  for(let i=0;i<3;i++){const px=c.LX*.15+i*.22,pz=-c.LZ*.45;c.box(.14,.16,.11,M.dgrey,px,b,pz);for(const s of [-1,0,1])c.cyl(.01,.01,.06,M.white2,px+s*.04,b+.16,pz,5);}
  c.pylon(c.LX-.15,-c.LZ+.15,.9);c.fence(c.LX*.05,-c.LZ+.05,c.LX-.05,-c.LZ+.05,.1);c.wires([[c.LX-.15,b+.79,-c.LZ+.0],[c.LX*.15,b+.2,-c.LZ*.45],]);};
LMKB.cooling=c=>{const {M}=c;const b=c.b;const tw=(px,pz,r,h)=>{const P=[];for(let i=0;i<=8;i++){const t=i/8;P.push(new V3.T.Vector2(r*(1-.38*Math.sin(t*Math.PI*.95)+(t>.85?(t-.85)*.6:0)),t*h));}
    const q=c.add(new V3.T.LatheGeometry(P,20),M.conc,px,b,pz);q.material=M.conc;c.plumeAt(px,b+h,pz,'steam',2);hi(b+h);};const hi=()=>{};
  const r=Math.min(c.LZ*.42,c.LX*.42,.55);tw(-c.LX*.4,-c.LZ*.42,r,r*2.6);tw(-c.LX*.4,c.LZ*.45,r,r*2.6);c.H=Math.max(c.H,b+r*2.6);
  if(!c.bl){c.box(.4,.35,.5,M.brick,c.LX*.5,b,0);c.cyl(.06,.07,1.3,M.white2,c.LX*.7,b,-c.LZ*.6,10);c.plumeAt(c.LX*.7,b+1.3,-c.LZ*.6,'smoke',.6);c.sign(c.o.name,.4,.1,c.LX*.5+.205,.27,0);}else lmFront(c,{noCanopy:1});};
LMKB.substation=c=>{const {M}=c;const b=c.b;c.box(c.LX*1.85,.008,c.LZ*1.85,M.grey,0,b,0);
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){const px=-c.LX*.45+i*c.LX*.45,pz=-c.LZ*.35+j*c.LZ*.7;c.box(.16,.15,.12,M.dgrey,px,b,pz);for(let k=0;k<4;k++)c.box(.17,.1,.006,M.grey,px,b+.02,pz-.04+k*.027);for(const s of [-1,0,1])c.cyl(.008,.012,.08,M.cream,px+s*.045,b+.15,pz,6);}
  for(const z of [-c.LZ*.75,c.LZ*.75]){c.cyl(.012,.012,.45,M.silver,-c.LX*.7,b,z,5);c.cyl(.012,.012,.45,M.silver,c.LX*.7,b,z,5);c.box(c.LX*1.42,.02,.02,M.silver,0,b+.45,z);}
  c.pylon(c.LX-.12,0,.9);c.pylon(-c.LX+.12,0,.9);c.wires([[-c.LX+.12,b+.79,-.18],[0,b+.45,-c.LZ*.75],[c.LX-.12,b+.79,-.18]]);c.wires([[-c.LX+.12,b+.79,.18],[0,b+.45,c.LZ*.75],[c.LX-.12,b+.79,.18]]);
  if(!c.bl){c.fence(-c.LX+.04,-c.LZ+.04,c.LX-.04,-c.LZ+.04,.14);c.fence(-c.LX+.04,c.LZ-.04,c.LX-.04,c.LZ-.04,.14);c.fence(c.LX-.04,-c.LZ+.04,c.LX-.04,c.LZ-.04,.14);c.box(.2,.15,.25,M.cream,c.LX*.2,b,0);c.box(.04,.04,.004,M.yellow,c.LX*.2+.1,b+.08,0,null,Math.PI/2);}else lmFront(c,{noCanopy:1});};
LMKB.hydro=c=>{const {M}=c;const b=c.b;if(c.bl){lmFront(c,{noCanopy:1});c.box(c.LX*1.6,.15,c.LZ*.8,M.water,0,b,c.LZ*.4);for(let i=0;i<3;i++)c.rod([-c.LX*.6+i*c.LX*.6,b+.15,c.LZ*.2],[-c.LX*.6+i*c.LX*.6,b+.02,-c.LZ*.3],.04,M.dgrey);c.pylon(c.LX-.15,-c.LZ+.15,.6);return;}
  // 둑(뒤)과 저수지, 아래 발전동, 수압관 셋, 방수로
  const dx=-c.LX*.2;c.box(c.LX*.95,.03,c.LZ*1.9,M.water,-c.LX*.5,b+.55,0);c.add(new V3.T.BoxGeometry(.25,.6,c.LZ*1.9),M.conc,dx,b+.3,0);c.box(.06,.04,c.LZ*1.9,M.conc,dx,b+.6,0);
  c.box(.3,.25,c.LZ,M.conc,c.LX*.45,b,0);c.gable(.32,c.LZ,.08,M.dgrey,c.LX*.45,b+.25,0);for(let i=0;i<3;i++)c.rod([dx,b+.5,(i-1)*c.LZ*.3],[c.LX*.3,b+.12,(i-1)*c.LZ*.3],.035,M.dgrey);
  c.box(c.LX*.7,.02,.18,M.water,c.LX*.6,b,c.LZ*.7);c.pylon(c.LX-.12,-c.LZ+.15,.8);c.sign(c.o.name,.4,.1,c.LX*.45+.153,.2,0);};
LMKB.water=c=>{const {M}=c;const b=c.b;for(const [px,pz] of [[-c.LX*.45,-c.LZ*.45],[-c.LX*.45,c.LZ*.45],[c.LX*.15,-c.LZ*.45]]){c.cyl(.3,.3,.08,M.conc,px,b,pz,20);c.cyl(.28,.28,.01,M.water,px,b+.075,pz,20);c.box(.58,.02,.03,M.silver,px,b+.1,pz);}
  if(!c.bl){c.box(.35,.25,.3,M.cream,c.LX*.45,b,c.LZ*.4);c.sign(c.o.name,.35,.09,c.LX*.45+.176,.2,c.LZ*.4);}else lmFront(c,{noCanopy:1});
  const tx=c.LX*.4,tz=-c.LZ*.2;for(const [sx,sz] of [[1,1],[1,-1],[-1,1],[-1,-1]])c.rod([tx+sx*.1,b,tz+sz*.1],[tx+sx*.06,b+.8,tz+sz*.06],.012,M.silver);c.sph(.16,M.white2,tx,b+.92,tz);c.cyl(.005,.005,.1,M.silver,tx,b+1.06,tz,4);};
LMKB.watermill=c=>{const {M}=c;const b=c.b;c.box(.5,.35,.45,M.stone,-.1,b,0);c.gable(.55,.5,.22,M.tile,-.1,b+.35,0,null,0);c.box(c.LX*1.9,.02,.16,M.water,0,b,.33);
  const w=new V3.T.Group();w.position.set(-.1,b+.22,.33);c.P.add(w);c.add(new V3.T.TorusGeometry(.2,.02,4,18),M.woodD,0,0,0,w);for(let i=0;i<8;i++){const p=c.box(.012,.4,.05,M.wood,0,-.2,0,w);p.rotation.z=i*Math.PI/8;p.position.set(0,0,0);p.geometry.translate(0,0,0);}c.spinAdd(w,-.5,'z');
  c.tree(c.LX-.2,-c.LZ+.2,1.4);c.tree(-c.LX+.2,-c.LZ+.25,1.2);};

LMKB.commtower=c=>{const {M}=c;const b=c.b;const h=c.bl?1.6:2.4;const w0=c.bl?.12:.16;c.lattice(h,w0,.025,0,0,b,null,M.red,.014);for(let i=1;i<6;i+=2)c.lattice(h/6,w0-(w0-.025)*i/6,w0-(w0-.025)*(i+1)/6,0,0,b+h*i/6,null,M.white2,.015);
  for(let i=0;i<3;i++){const a=i*2.1;const d=c.cyl(.06,.06,.03,M.white2,Math.cos(a)*.06,b+h*.72,Math.sin(a)*.06,12);d.rotation.set(0,-a,Math.PI/2);}
  for(let i=0;i<3;i++){const a=i*2.1+1;c.box(.015,.12,.04,M.white2,Math.cos(a)*.04,b+h*.86,Math.sin(a)*.04,null,-a);}
  c.cyl(.005,.005,.3,M.silver,0,b+h,0,4);c.lamp(0,b+h+.3,0);c.lamp(0,b+h*.5,w0*.55,null,.018);
  if(!c.bl){c.box(.3,.16,.22,M.cream,c.LX*.5,b,c.LZ*.4);c.fence(-c.LX*.5,-c.LZ*.5,c.LX*.5,-c.LZ*.5,.12);c.fence(-c.LX*.5,c.LZ*.5,c.LX*.5,c.LZ*.5,.12);c.sign(c.o.name,.3,.075,c.LX*.5+.152,.12,c.LZ*.4);}else lmFront(c,{noCanopy:1});};
LMKB.celltower=c=>{const {M}=c;const b=c.b;const h=c.bl?1.2:1.9;c.cyl(.025,.045,h,M.grey,0,b,0,10);for(const y of [h-.05,h-.3]){c.cyl(.09,.09,.015,M.silver,0,b+y,0,3);for(let i=0;i<3;i++){const a=i*2.094;c.box(.015,.14,.05,M.white2,Math.cos(a)*.08,b+y-.12,Math.sin(a)*.08,null,-a);}}
  c.lamp(0,b+h+.03,0,null,.016);for(let i=0;i<3;i++)c.box(.08,.14,.08,M.grey,-.25+i*.12,b,.25);if(!c.bl){c.fence(-.4,-.4,.4,-.4,.12);c.fence(-.4,.4,.4,.4,.12);c.fence(-.4,-.4,-.4,.4,.12);}else lmFront(c,{noCanopy:1});};
LMKB.firetower=c=>{const {M}=c;const b=c.b;const h=c.bl?.8:1.5;c.lattice(h,.18,.11,0,0,b,null,M.wood,.016);c.box(.3,.18,.3,M.wood,0,b+h,0);c.box(.31,.06,.31,M.glassD,0,b+h+.08,0);c.cone(.26,.14,M.dgrey,0,b+h+.18,0,4,null,Math.PI/4);
  for(let i=0;i<5;i++)c.rod([.18,b+i*h/5,(i%2?.15:-.15)],[.18,b+(i+1)*h/5,(i%2?-.15:.15)],.008,M.woodD);c.cyl(.004,.004,.2,M.silver,0,b+h+.3,0,4);if(!c.bl){c.tree(.5,.4,1.6,null,1);c.tree(-.45,.5,1.4,null,1);c.tree(.4,-.5,1.5,null,1);}else lmFront(c,{noCanopy:1});};
LMKB.ctower=c=>{const {M}=c;const b=c.b;const h=c.bl?.9:1.7;const tx=c.bl?0:-.1;c.cyl(.09,.12,h,M.conc,tx,b,0,14);c.cyl(.24,.15,.16,M.glassB,tx,b+h,0,14);c.cyl(.25,.25,.035,M.white2,tx,b+h+.16,0,14);
  const r=new V3.T.Group();r.position.set(tx,b+h+.24,0);c.P.add(r);c.box(.22,.04,.02,M.white2,0,0,0,r);c.cyl(.006,.006,.05,M.silver,tx,b+h+.19,0,4);c.spinAdd(r,1.4);c.lamp(tx,b+h+.32,0);
  if(!c.bl){c.box(.6,.2,.5,M.white2,c.LX*.35,b,0);c.box(.006,.07,.45,M.glassB,c.LX*.35+.303,b+.08,0);c.sign(c.o.name,.4,.1,c.LX*.35+.304,.18,0);}else lmFront(c,{noCanopy:1});};
LMKB.radar=c=>{const {M}=c;const b=c.b;const r=c.bl?.3:.42;c.cyl(r*.7,r*.75,.25,M.conc,-.1,b,0,16);c.sph(r,M.white2,-.1,b+.25,0);c.H=Math.max(c.H,b+.25+r);
  const a=new V3.T.Group();a.position.set(.35,b,.35);c.P.add(a);c.lattice(.45,.06,.03,0,0,0,a,M.silver,.008);const d=new V3.T.Group();d.position.set(0,.5,0);a.add(d);c.box(.04,.16,.4,M.white2,0,0,0,d);c.box(.04,.03,.02,M.dgrey,-.03,-.06,0,d);c.spinAdd(d,1.2);c.H=Math.max(c.H,b+.6);
  if(!c.bl){c.box(.3,.16,.25,M.olive,c.LX*.5,b,-c.LZ*.4);c.fence(-c.LX+.05,-c.LZ+.05,c.LX-.05,-c.LZ+.05,.12);c.fence(-c.LX+.05,c.LZ-.05,c.LX-.05,c.LZ-.05,.12);}else lmFront(c,{noCanopy:1});};
LMKB.weather=c=>{const {M}=c;const b=c.b;c.box(.4,.2,.3,M.white2,-.15,b,0);c.cyl(.1,.1,.06,M.white2,-.15,b+.2,0,12);c.sph(.12,M.white2,-.15,b+.26,0,null,1);
  c.lattice(.8,.04,.015,.3,-.2,b,null,M.silver,.008);c.cyl(.004,.004,.1,M.silver,.3,b+.8,-.2,4);for(let i=0;i<3;i++){const a=i*2.094;c.rod([.3,b+.88,-.2],[.3+Math.cos(a)*.06,b+.88,-.2+Math.sin(a)*.06],.004,M.silver);c.sph(.015,M.silver,.3+Math.cos(a)*.06,b+.88,-.2+Math.sin(a)*.06);}
  c.box(.12,.1,.1,M.white2,.3,b+.18,.3);for(const s of [-1,1])for(const t of [-1,1])c.cyl(.005,.005,.18,M.white2,.3+s*.05,b,.3+t*.04,4);if(c.bl)lmFront(c,{noCanopy:1});};
LMKB.lookout=c=>{const {M}=c;const b=c.b;c.box(.5,.18,.4,M.conc,0,b,0);c.box(.52,.04,.42,M.conc,0,b+.18,0);c.box(.008,.03,.3,M.black,.252,b+.12,0);for(let i=0;i<12;i++){const t=i/12*6.283;c.box(.08,.03,.04,M.tan,Math.cos(t)*.35,b+.22,Math.sin(t)*.3,null,-t);}
  c.cyl(.006,.006,.6,M.silver,-.15,b+.22,-.12,4);c.cyl(.006,.006,.35,M.silver,.1,b+.22,.12,4);c.box(.08,.03,.03,M.dgrey,.05,b+.25,0);c.flag(-.2,b+.22,.15,.4,'#d9d2c0');if(c.bl)lmFront(c,{noCanopy:1});};
LMKB.telecom=c=>{const {M}=c;const b=c.b;if(c.bl){lmFront(c);c.lattice(1,.08,.03,-c.LX*.4,-c.LZ*.4,b,null,M.silver,.01);for(let i=0;i<3;i++){const d=c.cyl(.06,.06,.03,M.white2,-c.LX*.4+.06,b+.6+i*.13,-c.LZ*.4,12);d.rotation.z=Math.PI/2;}c.lamp(-c.LX*.4,b+1.02,-c.LZ*.4);return;}
  c.box(.6,.4,c.LZ*1.4,M.cream,-c.LX*.3,b,0);c.box(.006,.07,c.LZ*1.2,M.glassD,-c.LX*.3+.303,b+.15,0);c.sign(c.o.name,.5,.12,-c.LX*.3+.304,.32,0);c.lattice(1.3,.1,.03,c.LX*.5,c.LZ*.4,b,null,M.silver,.011);for(let i=0;i<3;i++){const d=c.cyl(.07,.07,.03,M.white2,c.LX*.5+.08,b+.8+i*.14,c.LZ*.4,12);d.rotation.z=Math.PI/2;}c.lamp(c.LX*.5,b+1.33,c.LZ*.4);};
LMKB.broadcast=c=>{const {M}=c;const b=c.b;const h=c.bl?1.5:2.2;const mx=c.bl?-c.LX*.3:c.LX*.35,mz=c.bl?-c.LZ*.3:c.LZ*.35;
  c.lattice(h,c.bl?.07:.1,.02,mx,mz,b,null,M.red,.012);for(let i=1;i<7;i+=2)c.lattice(h/7,.07-(.05)*i/7,.07-(.05)*(i+1)/7,mx,mz,b+h*i/7,null,M.white2,.013);c.lamp(mx,b+h+.02,mz);c.lamp(mx,b+h*.5,mz+.05,null,.016);
  for(let i=0;i<3;i++){const d=c.sph(.1,M.white2,c.bl?c.LX*.2+i*.0:-.2+i*.0,b+.1,(i-1)*.25,null,1);d.rotation.set(0,0,Math.PI/2.6);c.cyl(.01,.01,.1,M.silver,c.bl?c.LX*.2:-.2,b,(i-1)*.25,5);}
  if(c.bl){lmFront(c);const f=c.faces()[0];if(f){c.box(.02,.1,f.half*1.4,M.red,f.dist+.012,c.top-.18,0,f.g);}return;}
  c.box(.6,.35,c.LZ*1.6,M.glassD,-c.LX*.35,b,0);c.box(.62,.03,c.LZ*1.62,M.red,-c.LX*.35,b+.35,0);c.sign(c.o.name,.5,.12,-c.LX*.35+.303,.25,0);
  if(!c.lite){c.truck(c.LX*.2,-c.LZ*.6,0,M.white2,null,.3);c.sph(.05,M.white2,c.LX*.2,b+.16,-c.LZ*.6,null,1);}};
LMKB.tvtower=c=>{const {M}=c;const b=c.b;const h=c.bl?1.4:2.4;c.cyl(.06,.12,h,M.conc,0,b,0,14);c.sph(.2,M.glassD,0,b+h*.82,0).scale.y=.55;c.cyl(.22,.22,.03,M.white2,0,b+h*.82,0,16);c.cyl(.03,.03,.4,M.red,0,b+h,0,8);c.cyl(.015,.015,.25,M.white2,0,b+h+.4,0,6);c.lamp(0,b+h+.66,0);
  if(!c.bl){c.box(.5,.12,.5,M.conc,0,b,0);c.sign(c.o.name,.4,.1,.252,.08,0);}else lmFront(c,{noCanopy:1});};
LMKB.belltower=c=>{const {M}=c;const b=c.b;const h=c.bl?.6:1.2,s=.34;c.box(s,h,s,M.stone,0,b,0);for(const [sx,sz] of [[1,1],[1,-1],[-1,1],[-1,-1]])c.box(.07,.28,.07,M.stone,sx*(s/2-.035),b+h,sz*(s/2-.035));c.box(s+.02,.05,s+.02,M.stone,0,b+h+.28,0);
  c.add(new V3.T.CylinderGeometry(.04,.08,.1,10,1,true),M.gold,0,b+h+.13,0);c.cone(s*.75,.32,M.copper,0,b+h+.33,0,4,null,Math.PI/4);c.box(.008,.08,.008,M.gold,0,b+h+.65,0);
  c.cyl(.07,.07,.008,M.white2,s/2+.005,b+h-.12,0,16).rotation.z=Math.PI/2;if(c.bl)lmFront(c,{noCanopy:1});else{c.box(.6,.22,.4,M.stone,0,b,.35);c.gable(.62,.42,.15,M.tile,0,b+.22,.35,null,Math.PI/2);}};

LMKB.station=c=>{const {M}=c;const b=c.b;
  if(c.bl){const f=lmFront(c,{noCanopy:1});if(f){const r=Math.min(f.half*.6,c.top*.5,.42);const q=c.add(new V3.T.CircleGeometry(r,20,0,Math.PI),M.glassB,f.dist+.012,.15,0,f.g,0,Math.PI/2,0);c.box(.03,.15,r*2.1,M.stone,f.dist+.01,0,0,f.g);}
    for(let i=0;i<2;i++)c.vault(c.LZ*.42,c.LX*1.7,M.glassB,0,b,(i-.5)*c.LZ,null,Math.PI/2,.5);
    const tx=c.LX-.18,tz=c.LZ-.18;c.box(.18,.7,.18,M.stone,tx,b,tz);c.cone(.14,.2,M.copper,tx,b+.7,tz,4,null,Math.PI/4);for(const [a,bb] of [[1,0],[0,1]])c.cyl(.06,.06,.008,M.white2,tx+a*.092,b+.55,tz+bb*.092,16).rotation.set(bb?Math.PI/2:0,0,a?Math.PI/2:0);return;}
  // 빈터: 유리 아치 승강장 지붕 둘 + 철로·열차 + 돌 역사(큰 아치 창·시계탑)
  for(let i=0;i<2;i++){const z=(i-.5)*c.LZ*.95;c.vault(c.LZ*.44,c.LX*1.5,M.glassB,.1,b+.25,z,null,Math.PI/2,.55);for(let k=0;k<5;k++)c.cyl(.012,.012,.25,M.dgrey,-c.LX*.6+k*c.LX*.35,b,z+(k%2?.4:-.4)*c.LZ*.9,5);}
  for(const z of [-c.LZ*.7,-c.LZ*.25,c.LZ*.25,c.LZ*.7]){c.box(c.LX*1.9,.006,.012,M.silver,0,b+.004,z-.04);c.box(c.LX*1.9,.006,.012,M.silver,0,b+.004,z+.04);}
  for(let k=0;k<3;k++){const tr=new V3.T.Group();tr.position.set(-c.LX*.55+k*.42,b+.02,-c.LZ*.25);c.P.add(tr);c.box(.4,.12,.1,M.seatA,0,0,0,tr);c.box(.38,.03,.102,M.white2,0,.06,0,tr);}
  c.box(c.LX*1.9,.04,.12,M.conc,0,b,0);const fx=c.LX-.15;c.box(.25,.5,c.LZ*1.4,M.stone,fx,b,0);c.add(new V3.T.CircleGeometry(.22,20,0,Math.PI),M.glassB,fx+.127,b+.2,0,null,0,Math.PI/2,0);c.sign(c.o.name,.5,.12,fx+.128,.12,0);
  c.box(.2,1.1,.2,M.stone,fx,b,c.LZ-.15);c.cone(.16,.25,M.copper,fx,b+1.1,c.LZ-.15,4,null,Math.PI/4);c.cyl(.07,.07,.008,M.white2,fx+.103,b+.92,c.LZ-.15,16).rotation.z=Math.PI/2;c.box(.004,.05,.006,M.black,fx+.108,b+.93,c.LZ-.15);};
LMKB.halt=c=>{const {M}=c;const b=c.b;if(c.bl){lmFront(c);c.cyl(.006,.006,.35,M.dgrey,c.LX-.1,0,c.LZ-.1,4);return;}
  for(const z of [c.LZ*.45]){c.box(c.LX*1.9,.006,.012,M.silver,0,b+.004,z-.04);c.box(c.LX*1.9,.006,.012,M.silver,0,b+.004,z+.04);}c.box(c.LX*1.6,.05,.2,M.conc,0,b,c.LZ*.1);
  c.box(.5,.28,.32,M.cream,0,b,-c.LZ*.35);c.gable(.6,.42,.14,M.tile,0,b+.28,-c.LZ*.35,null,Math.PI/2);c.box(.35,.01,.15,M.woodD,0,b+.25,c.LZ*.05);for(const s of [-1,1])c.cyl(.008,.008,.25,M.woodD,s*.15,b,c.LZ*.12,5);
  c.cyl(.006,.006,.3,M.dgrey,c.LX*.6,b,c.LZ*.12,4);c.sign(c.o.name,.35,.08,c.LX*.6,b+.3,c.LZ*.12,null,-Math.PI/2);c.box(.1,.03,.035,M.wood,-c.LX*.5,b+.05,c.LZ*.12);};
LMKB.cablecar=c=>{const {M}=c;const b=c.b;c.box(.5,.3,.45,M.conc,-c.LX*.3,b,0);c.add(new V3.T.BoxGeometry(.55,.04,.5),M.dgrey,-c.LX*.3,b+.36,0,null,0,0,.25);c.sign(c.o.name,.35,.09,-c.LX*.3+.253,.22,0);
  c.lattice(1.1,.08,.04,c.LX*.55,0,b,null,M.silver,.01);c.box(.04,.04,.3,M.silver,c.LX*.55,b+1.1,0);c.wires([[-c.LX*.3,b+.3,-.1],[c.LX*.55,b+1.12,-.1],[c.LX*2,b+2,-.1]]);c.wires([[-c.LX*.3,b+.3,.1],[c.LX*.55,b+1.12,.1],[c.LX*2,b+2,.1]]);
  c.box(.12,.1,.1,M.red,c.LX*.15,b+.55,-.1);c.box(.11,.04,.102,M.glassD,c.LX*.15,b+.6,-.1);};
LMKB.freight=c=>{const {M}=c;const b=c.b;const n=c.bl?2:3;for(let t=0;t<n;t++){const z=-c.LZ*.6+t*c.LZ*.6;c.box(c.LX*1.9,.006,.012,M.silver,0,b+.004,z-.04);c.box(c.LX*1.9,.006,.012,M.silver,0,b+.004,z+.04);
    for(let k=0;k<3;k++){const px=-c.LX*.6+k*c.LX*.6;if((t+k)%3===2)continue;if((t+k)%2)c.add(new V3.T.CylinderGeometry(.05,.05,.32,10),M.dgrey,px,b+.08,z,null,0,0,Math.PI/2);else c.box(.34,.12,.1,[M.brick,M.olive,M.blue][k%3],px,b+.02,z);}}
  if(!c.bl){c.box(.06,.6,.06,M.yellow,-c.LX*.3,b,c.LZ*.9);c.box(.06,.6,.06,M.yellow,-c.LX*.3,b,-c.LZ*.9);c.box(.06,.06,c.LZ*1.9,M.yellow,-c.LX*.3,b+.6,0);c.box(.1,.08,.1,M.dgrey,-c.LX*.3,b+.52,.1);}else lmFront(c,{noCanopy:1});
  c.cyl(.006,.006,.35,M.dgrey,c.LX*.85,b,c.LZ*.9,4);c.lamp(c.LX*.85,b+.36,c.LZ*.9,null,.015);};

LMKB.market=c=>{const {M}=c;const b=c.b;const nm=c.o.name;const cols=nm==='꽃 시장'?[M.pink,M.yellow,M.purple,M.awnB]:nm==='어시장'?[M.blue,M.awnB,M.seatA]:[M.awnA,M.awnB,M.awnC,M.yellow];
  const goods=nm==='꽃 시장'?[M.pink,M.yellow,M.purple,M.red]:nm==='어시장'?[M.silver,M.blue,M.white2]:[M.orange,M.green,M.red,M.yellow];
  const stall=(px,pz,ry,i,par)=>{const p=new V3.T.Group();p.position.set(px,c.b,pz);p.rotation.y=ry||0;(par||c.P).add(p);c.box(.2,.07,.12,M.wood,0,0,0,p);const a=c.box(.25,.01,.17,cols[i%cols.length],0,.15,0,p);a.rotation.x=.2;
    for(const s of [-1,1])c.cyl(.004,.004,.15,M.silver,s*.1,0,-.06,4,p);for(let k=0;k<3;k++)c.box(.05,.025,.05,goods[(i+k)%goods.length],-.06+k*.06,.07,0,p);};
  if(c.bl){const f=lmFront(c);const fs=c.faces();let i=0;for(const f2 of fs.slice(0,2)){const n=Math.max(2,Math.floor(f2.half*2/.28));for(let k=0;k<n;k++){const p=new V3.T.Group();p.position.set(f2.dist+.14,0,-f2.half+.14+k*(f2.half*2-.28)/Math.max(1,n-1));f2.g.add(p);c.box(.18,.01,.22,cols[i%cols.length],0,.24,0,p).rotation.z=-.3;c.box(.12,.07,.18,M.wood,-.02,0,0,p);for(let q=0;q<2;q++)c.box(.04,.02,.05,goods[(i+q)%goods.length],0,.07,-.04+q*.08,p);i++;}}
    c.vault(Math.min(c.LX,c.LZ)*.5,c.LX*1.4,M.glassB,0,b,0,null,Math.PI/2,.45);return;}
  // 빈터: 지붕 덮인 시장 건물(기둥·박공) + 줄무늬 노점 줄
  c.box(c.LX*.9,.03,c.LZ*1.6,M.stone,-c.LX*.45,b,0);for(let i=0;i<5;i++)for(const s of [-1,1])c.cyl(.015,.015,.4,M.dgrey,-c.LX*.85+i*c.LX*.2,b,s*c.LZ*.75,6);
  c.gable(c.LX*.95,c.LZ*1.65,.22,M.tile,-c.LX*.45,b+.4,0,null,Math.PI/2);c.sign(c.o.name,.5,.12,-c.LX*.01,.48,0);
  for(let i=0;i<8;i++){const row=i%2,k=Math.floor(i/2);stall(c.LX*.25+row*c.LX*.4,-c.LZ*.75+k*c.LZ*.5,row?Math.PI:0,i);}
  for(let i=0;i<6;i++)c.box(.12,.06,.12,goods[i%goods.length],-c.LX*.7+(i%3)*.25,b+.03,(i<3?-.2:.2));};
LMKB.port=c=>{const {M}=c;const b=c.b;const crane=(px,pz,h,par,ry)=>{const p=new V3.T.Group();p.position.set(px,0,pz);p.rotation.y=ry||0;(par||c.P).add(p);
    for(const s of [-1,1]){c.rod([-.25,c.b,s*.18],[-.05,c.b+h,s*.18],.025,M.orange,p);c.rod([.25,c.b,s*.18],[.05,c.b+h,s*.18],.025,M.orange,p);}c.box(.12,.04,.42,M.orange,0,c.b+h,0,p);c.box(1.1,.05,.08,M.orange,.3,c.b+h+.04,0,p);c.box(.1,.08,.1,M.white2,-.05,c.b+h+.09,0,p);
    c.rod([-.2,c.b+h+.1,0],[0,c.b+h+.35,0],.012,M.orange,p);c.rod([0,c.b+h+.35,0],[.8,c.b+h+.09,0],.006,M.dgrey,p);c.box(.06,.04,.1,M.dgrey,.4,c.b+h-.25,0,p);hi2(c.b+h+.35);};const hi2=y=>{if(y>c.H)c.H=y;};
  const stack=(px,pz,nx,nz,ny)=>{for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const hh=1+Math.floor(c.R()*ny);for(let k=0;k<hh;k++)c.container(px+i*.25,c.b+k*.1,pz+j*.1,0,M.cont[(i*7+j*3+k)%4]);}};
  if(c.bl){const f=lmFront(c);c.box(.35,.18,.35,M.glassB,-c.LX*.3,b,-c.LZ*.3);c.box(.38,.02,.38,M.white2,-c.LX*.3,b+.18,-c.LZ*.3);c.lattice(.6,.04,.01,-c.LX*.3,-c.LZ*.3,b+.2,null,M.silver,.008);
    for(let i=0;i<4;i++)c.box(.004,.06,.07,[M.red,M.yellow,M.blue,M.white2][i],-c.LX*.3+.02,b+.75-i*.08,-c.LZ*.3+.04);
    stack(c.LX*.05,c.LZ*.05,2,3,2);if(f)crane(f.dist+.3,f.half*.4,.55,f.g,0);return;}
  c.box(c.LX*1.9,.006,c.LZ*1.9,M.asph,0,b,0);stack(-c.LX*.85,-c.LZ*.85,4,5,3);stack(-c.LX*.85,c.LZ*.25,4,5,3);crane(c.LX*.5,-c.LZ*.3,.8,null,0);crane(c.LX*.5,c.LZ*.45,.8,null,0);
  if(!c.lite)c.truck(c.LX*.1,c.LZ*.85,0,M.blue,null,.34);c.sign(c.o.name,.45,.11,c.LX*.95,.12,-c.LZ*.85);};
LMKB.warehouse=c=>{const {M}=c;const b=c.b;
  if(c.bl){const f=lmFront(c,{noCanopy:1});if(f){const n=Math.max(2,Math.floor(f.half*2/.3));for(let i=0;i<n;i++){const z=-f.half+.15+i*(f.half*2-.3)/Math.max(1,n-1);c.box(.01,.22,.2,M.grey,f.dist+.006,.06,z,f.g);c.box(.012,.03,.22,M.yellow,f.dist+.008,.04,z,f.g);if(i%2===0&&!c.lite)c.truck(f.dist+.26,z,Math.PI,M.white2,f.g,.38,0);}}
    for(let i=0;i<4;i++)c.box(c.LX*1.6,.02,.02,M.dgrey,0,b,-c.LZ*.6+i*c.LZ*.4);return;}
  c.box(c.LX*1.2,.42,c.LZ*1.8,M.grey,-c.LX*.35,b,0);c.box(c.LX*1.22,.04,c.LZ*1.82,M.orange,-c.LX*.35,b+.42,0);for(let i=0;i<10;i++)c.box(.004,.36,.02,M.dgrey,-c.LX*.35+c.LX*.6+.002,b,-c.LZ*.85+i*c.LZ*.19);
  for(let i=0;i<4;i++){const z=-c.LZ*.7+i*c.LZ*.47;c.box(.01,.25,.2,M.grey,c.LX*.25+.006,b,z);if(i%2===0)c.truck(c.LX*.55,z,Math.PI,M.white2,null,.4);}c.sign(c.o.name,.55,.13,c.LX*.25+.01,.36,0);
  for(let i=0;i<4;i++)c.box(.08,.06,.08,M.wood,c.LX*.75,b,-c.LZ*.2+i*.1);};
LMKB.tanks=c=>{const {M}=c;const b=c.b;const tank=(px,pz,r,h)=>{c.cyl(r,r,h,M.white2,px,b,pz,20);c.sph(r,M.silver,px,b+h,pz,null,1).scale.y=.25;c.box(.01,h,.04,M.dgrey,px+r,b,pz,null);for(let i=0;i<3;i++)c.add(new V3.T.TorusGeometry(r+.004,.004,3,20),M.dgrey,px,b+h*(i+1)/4,pz,null,Math.PI/2);};
  const r=Math.min(c.LX,c.LZ)*(c.bl?.32:.36);tank(-c.LX*.45,-c.LZ*.45,r,r*1.3);tank(-c.LX*.45,c.LZ*.45,r,r*1.3);tank(c.LX*.45,-c.LZ*.45,r,r*1.3);if(!c.bl)tank(c.LX*.45,c.LZ*.45,r*.7,r*1.6);
  c.rod([-c.LX*.45,b+.05,-c.LZ*.45],[c.LX*.45,b+.05,-c.LZ*.45],.02,M.yellow);c.rod([-c.LX*.45,b+.05,-c.LZ*.45],[-c.LX*.45,b+.05,c.LZ*.45],.02,M.yellow);
  if(!c.bl){for(const s of [-1,1]){c.box(c.LX*1.9,.06,.04,M.conc,0,b,s*(c.LZ-.04));c.box(.04,.06,c.LZ*1.9,M.conc,s*(c.LX-.04),b,0);}c.sign(c.o.name,.4,.1,c.LX-.015,.15,0);c.box(.15,.06,.08,M.red,0,b,0);}else lmFront(c,{noCanopy:1});};
LMKB.ammo=c=>{const {M}=c;const b=c.b;for(let i=0;i<3;i++){const z=-c.LZ*.6+i*c.LZ*.6;c.vault(.22,c.LX*.9,M.grass,-c.LX*.25,b,z,null,Math.PI/2,.8);c.box(.03,.2,.44,M.conc,-c.LX*.25+c.LX*.45,b,z);c.box(.035,.12,.16,M.olive,-c.LX*.25+c.LX*.45+.002,b,z);c.box(.036,.04,.04,M.red,-c.LX*.25+c.LX*.45+.003,b+.15,z+.1);}
  for(let i=0;i<6;i++)c.box(.12,.06,.07,M.olive,c.LX*.55,b+Math.floor(i/3)*.06,-.2+(i%3)*.12);if(!c.bl){c.box(.12,.5,.12,M.wood,c.LX-.12,b,c.LZ-.12);c.box(.18,.1,.18,M.wood,c.LX-.12,b+.5,c.LZ-.12);c.cone(.15,.08,M.dgrey,c.LX-.12,b+.6,c.LZ-.12,4,null,Math.PI/4);c.fence(-c.LX+.03,c.LZ-.03,c.LX-.25,c.LZ-.03,.14);}else lmFront(c,{noCanopy:1});};
LMKB.granary=c=>{const {M}=c;const b=c.b;for(let i=0;i<3;i++){const px=-c.LX*.45,pz=-c.LZ*.6+i*c.LZ*.55;c.cyl(.18,.18,c.bl?.6:1,M.silver,px,b,pz,14);c.cone(.19,.14,M.silver,px,b+(c.bl?.6:1),pz,14);for(let k=1;k<5;k++)c.add(new V3.T.TorusGeometry(.182,.004,3,18),M.dgrey,px,b+k*(c.bl?.12:.2),pz,null,Math.PI/2);}
  c.box(.12,c.bl?.85:1.3,.12,M.grey,-c.LX*.45+.25,b,0);c.rod([-c.LX*.45+.25,b+(c.bl?.85:1.3),0],[-c.LX*.45,b+(c.bl?.66:1.1),-c.LZ*.6],.012,M.grey);
  if(!c.bl){c.box(.45,.32,.6,M.brick,c.LX*.45,b,c.LZ*.2);c.gable(.5,.65,.2,M.slate,c.LX*.45,b+.32,c.LZ*.2,null,Math.PI/2);c.box(.006,.2,.2,M.white2,c.LX*.45+.226,b,c.LZ*.2);c.box(.007,.18,.004,M.brick,c.LX*.45+.228,b+.01,c.LZ*.2,null,.8);}else lmFront(c,{noCanopy:1});};
LMKB.sawmill=c=>{const {M}=c;const b=c.b;c.box(c.LX*.9,.03,c.LZ*1.4,M.conc,-c.LX*.3,b,0);for(let i=0;i<4;i++)for(const s of [-1,1])c.cyl(.015,.015,.35,M.woodD,-c.LX*.7+i*c.LX*.27,b,s*c.LZ*.65,5);c.gable(c.LX*.95,c.LZ*1.45,.18,M.dgrey,-c.LX*.3,b+.35,0,null,Math.PI/2);
  c.cyl(.1,.1,.01,M.silver,-c.LX*.3,b+.1,0,16).rotation.x=Math.PI/2;for(let p=0;p<2;p++)for(let i=0;i<6;i++){const row=i<3?0:1;c.add(new V3.T.CylinderGeometry(.04,.04,.5,8),M.wood,c.LX*.5+(i%3-1)*.085+row*.04,b+.04+row*.07,-c.LZ*.5+p*c.LZ,null,Math.PI/2);}
  for(let i=0;i<4;i++)c.box(.3,.03,.12,M.wood,c.LX*.5,b+i*.035,0);c.sign(c.o.name,.4,.1,-c.LX*.3+c.LX*.475,.4,0);c.tree(c.LX-.1,c.LZ-.1,1.5,null,1);};
LMKB.mall=c=>{const {M}=c;const b=c.b;
  if(c.bl){const f=lmFront(c,{noCanopy:1});if(f){c.box(.02,.14,f.half*1.9,M.red,f.dist+.01,c.top-.2,0,f.g);c.sign(c.o.name,Math.min(.9,f.half*1.4),.13,f.dist+.024,c.top-.13,0,f.g);c.box(.03,.3,.5,M.glassB,f.dist+.012,.06,0,f.g);}
    c.box(c.LX*1.6,.006,c.LZ*1.6,M.asph,0,b,0);if(!c.lite)for(let i=0;i<6;i++)c.car(-c.LX*.5+(i%3)*c.LX*.5,(i<3?-.25:.25),Math.PI/2,[M.red,M.white2,M.blue,M.grey,M.black,M.yellow][i]);for(let i=0;i<4;i++)c.box(.01,.004,.4,M.white2,-c.LX*.75+i*c.LX*.5,b+.007,0);return;}
  const mx=-c.LX*.45;c.box(c.LX*1,.34,c.LZ*1.8,M.cream,mx,b,0);c.box(c.LX*1.02,.07,c.LZ*1.82,M.red,mx,b+.34,0);c.box(c.LX*.96,.01,c.LZ*1.74,M.grey,mx,b+.41,0);c.sign(c.o.name,.7,.16,mx+c.LX*.5+.012,.3,0);c.box(.12,.32,.5,M.glassB,mx+c.LX*.5,b,0);c.vault(.22,.6,M.glassB,mx+c.LX*.5,b+.32,0,null,Math.PI/2,.5);
  c.box(c.LX*.85,.006,c.LZ*1.8,M.asph,c.LX*.55,b,0);for(let i=0;i<5;i++)c.box(c.LX*.7,.004,.008,M.white2,c.LX*.55,b+.008,-c.LZ*.8+i*c.LZ*.4);
  for(let i=0;i<8;i++)c.car(c.LX*.35+(i%2)*c.LX*.4,-c.LZ*.6+Math.floor(i/2)*c.LZ*.4,0,[M.red,M.white2,M.blue,M.grey,M.black,M.yellow][i%6]);};

LMKB.cathedral=c=>{const {M}=c;const b=c.b;
  if(c.bl){// 앞 귀퉁이 쌍탑 + 뾰족 첨탑, 블록 위 가파른 지붕, 앞면 장미창
    const f=lmFront(c,{noCanopy:1});const tw=.24,th=.55,ch=.8;for(const s of [-1,1]){const pz=s*(c.LZ-tw/2-.04),px=c.LX-tw/2-.04;c.box(tw,th,tw,M.stone,px,b,pz);for(const [a,bb] of [[1,1],[1,-1],[-1,1],[-1,-1]])c.cone(.025,.12,M.stone,px+a*tw/2,b+th,pz+bb*tw/2,4);c.cone(tw*.6,ch,M.slate,px,b+th,pz,8);c.box(.008,.1,.008,M.gold,px,b+th+ch,pz);c.box(.008,.008,.05,M.gold,px,b+th+ch+.07,pz);}
    c.gable(Math.min(c.LZ*2-.6,c.LZ*1.2),c.LX*1.6,.4,M.slate,-.1,b,0,null,Math.PI/2);if(f){const rr=Math.min(.2,f.half*.35);c.cyl(rr,rr,.01,M.glassB,f.dist+.008,c.top-.125,0,18,f.g).rotation.z=Math.PI/2;c.add(new V3.T.TorusGeometry(rr,.015,4,18),M.stone,f.dist+.012,c.top-.12,0,f.g,0,Math.PI/2,0);
      for(const fz of c.faces()){const n=Math.floor(fz.half*2/.22);for(let i=0;i<n;i++){const z=-fz.half+.11+i*.22;c.box(.006,Math.max(.1,c.top*.45),.05,M.glassD,fz.dist+.004,c.top*.25,z,fz.g);c.cone(.025,.05,M.glassD,fz.dist+.004,c.top*.25+Math.max(.1,c.top*.45),z,4,fz.g);}}}return;}
  // 빈터: 신랑(긴 몸체)·가파른 지붕·십자 날개(익랑)·반원 후진·쌍탑과 첨탑·장미창·버팀벽
  const L=c.LX*1.75,Wd=Math.min(c.LZ*.9,.7),H=.6;c.box(L,H,Wd,M.stone,-.05,b,0);c.gable(Wd+.02,L,.4,M.slate,-.05,b+H,0,null,Math.PI/2);
  c.box(.4,H,Math.min(c.LZ*1.8,Wd*2.1),M.stone,-c.LX*.3,b,0);c.gable(.42,Math.min(c.LZ*1.8,Wd*2.1),.4,M.slate,-c.LX*.3,b+H,0);
  c.cyl(Wd/2,Wd/2,H,M.stone,-.05-L/2,b,0,12);c.cone(Wd/2+.01,.35,M.slate,-.05-L/2,b+H,0,12);
  const fx=-.05+L/2;for(const s of [-1,1]){const pz=s*(Wd/2-.04);c.box(.26,1.05,.26,M.stone,fx-.08,b,pz);c.cone(.17,.8,M.slate,fx-.08,b+1.05,pz,8);c.box(.008,.12,.008,M.gold,fx-.08,b+1.85,pz);c.box(.008,.008,.06,M.gold,fx-.08,b+1.93,pz);c.box(.006,.3,.06,M.glassD,fx+.052,b+.6,pz);}
  c.cyl(.13,.13,.01,M.glassB,fx+.002,b+.62,0,18).rotation.z=Math.PI/2;c.add(new V3.T.TorusGeometry(.13,.015,4,18),M.stone,fx+.006,b+.62,0,null,0,Math.PI/2,0);c.box(.01,.22,.12,M.woodD,fx+.002,b,0);c.gable(.02,.14,.08,M.woodD,fx+.002,b+.22,0,null,Math.PI/2);
  for(let i=0;i<6;i++){const px=-.05-L/2+.2+i*(L-.45)/5;for(const s of [-1,1]){c.box(.06,H*.8,.06,M.stone,px,b,s*(Wd/2+.08));c.rod([px,b+H*.8,s*(Wd/2+.08)],[px,b+H*.95,s*Wd/2],.012,M.stone);c.box(.05,.28,.006,M.glassD,px+.1,b+.18,s*(Wd/2+.002));}}
  c.box(c.LX*1.9,.006,c.LZ*1.9,M.sand,0,b,0);c.cone(.05,.35,M.copper,-c.LX*.3,b+H+.4,0,6);c.sign(c.o.name,.45,.11,fx+.002,.42,-c.LZ*.0+Wd*.0);};
LMKB.church=c=>{const {M}=c;const b=c.b;const nm=c.o.name;const wood=nm==='숲속 예배당';const wall=wood?M.wood:M.white2;const roof=wood?M.woodD:M.tile;
  if(c.bl){lmFront(c,{noCanopy:1});const px=c.LX-.18,tw=.24;c.box(tw,.5,tw,wall,px,b,0);c.cone(tw*.62,.7,M.slate,px,b+.5,0,4,null,Math.PI/4);c.box(.008,.1,.008,M.gold,px,b+1.2,0);c.box(.008,.008,.05,M.gold,px,b+1.27,0);c.cyl(.05,.05,.008,M.white2,px+.125,b+.38,0,14).rotation.z=Math.PI/2;
    c.gable(Math.min(c.LZ*1.5,.8),c.LX*1.3,.3,roof,-c.LX*.2,b,0,null,Math.PI/2);return;}
  const L=c.LX*1.3,Wd=Math.min(c.LZ*.9,.55);c.box(L,.35,Wd,wall,-.1,b,0);c.gable(Wd+.04,L+.04,.28,roof,-.1,b+.35,0,null,Math.PI/2);
  const tx=-.1+L/2+.08;c.box(.24,.75,.24,wall,tx,b,0);c.cone(.17,.7,M.slate,tx,b+.75,0,4,null,Math.PI/4);c.box(.008,.12,.008,M.gold,tx,b+1.45,0);c.box(.008,.008,.06,M.gold,tx,b+1.53,0);
  c.cyl(.05,.05,.008,M.white2,tx+.125,b+.6,0,14).rotation.z=Math.PI/2;c.box(.006,.18,.09,M.woodD,tx+.122,b,0);for(let i=0;i<4;i++)for(const s of [-1,1])c.box(.05,.16,.006,M.glassD,-.1-L/2+.15+i*(L-.3)/3,b+.12,s*(Wd/2+.003));
  if(!wood)c.box(c.LX*1.9,.006,c.LZ*1.9,M.sand,0,b,0);for(let i=0;i<4;i++)c.tree((i%2?1:-1)*c.LX*.75,(i<2?1:-1)*c.LZ*.75,1.3,null,wood);
  if(!wood)for(let i=0;i<5;i++)c.box(.04,.06,.015,M.stone,-c.LX*.7+i*.12,b,-c.LZ*.75);};
LMKB.lighthouse=c=>{const {M}=c;const b=c.b;const h=c.bl?1.1:1.9;const n=6;for(let i=0;i<n;i++)c.cyl(.13-.05*(i+1)/n,.13-.05*i/n,h/n,i%2?M.white2:M.red,0,b+i*h/n,0,14);
  c.cyl(.12,.12,.025,M.dgrey,0,b+h,0,14);for(let i=0;i<10;i++){const t=i/10*6.283;c.cyl(.003,.003,.05,M.dgrey,Math.cos(t)*.11,b+h+.02,Math.sin(t)*.11,4);}
  c.cyl(.065,.065,.12,M.glassB,0,b+h+.025,0,10);const L=c.add(new V3.T.SphereGeometry(.05,8,6),M.amber,0,b+h+.085,0);L.userData.keep=1;c.blink.push(L);c.sph(.07,M.red,0,b+h+.145,0,null,1);c.cyl(.004,.004,.08,M.dgrey,0,b+h+.21,0,4);
  if(!c.bl){c.box(.35,.2,.3,M.white2,.3,b,.25);c.gable(.38,.33,.12,M.red,.3,b+.2,.25,null,Math.PI/2);c.box(c.LX*1.9,.006,c.LZ*1.9,M.stone,0,b,0);c.sign(c.o.name,.3,.075,.477,.12,.25);}else lmFront(c,{noCanopy:1});};
LMKB.stack=c=>{const {M}=c;const b=c.b;const h=c.bl?1.6:2.7;c.cyl(.09,.17,h,M.brick,0,b,0,12);for(const y of [.3,.6,.9])c.cyl(.18-.08*y,.18-.08*y,.04,M.brickD,0,b+h*y,0,12);c.cyl(.1,.09,.08,M.dark,0,b+h,0,12);c.plumeAt(0,b+h+.08,0,'smoke',1.5);
  if(!c.bl){c.box(.6,.35,.45,M.brick,c.LX*.4,b,0);c.gable(.62,.47,.12,M.dgrey,c.LX*.4,b+.35,0,null,Math.PI/2);c.rod([0,b+.15,0],[c.LX*.4-.3,b+.2,0],.04,M.dgrey);c.sign(c.o.name,.35,.09,c.LX*.4+.303,.25,0);}else lmFront(c,{noCanopy:1});};
LMKB.beacon=c=>{const {M}=c;const b=c.b;const h=c.bl?.7:1.4;c.lattice(h,.1,.04,0,0,b,null,M.orange,.01);for(let i=1;i<6;i+=2)c.lattice(h/6,.1-.06*i/6,.1-.06*(i+1)/6,0,0,b+h*i/6,null,M.white2,.011);
  const r=new V3.T.Group();r.position.set(0,b+h+.06,0);c.P.add(r);c.cyl(.05,.05,.06,M.dgrey,0,-.03,0,10,r);c.box(.03,.04,.04,M.greenL,.05,-.02,0,r);c.box(.03,.04,.04,M.lightW,-.05,-.02,0,r);c.spinAdd(r,2);c.H=Math.max(c.H,b+h+.12);
  if(!c.bl){c.box(.3,.14,.25,M.white2,c.LX*.5,b,c.LZ*.4);}else lmFront(c,{noCanopy:1});};

LMKB.dome=c=>{const {M}=c;const b=c.b;const nm=c.o.name;const domeM=nm==='왕궁'?M.gold:nm==='주 의회'?M.white2:M.copper;
  const portico=(par,dist,half,h)=>{const n=6;for(let i=0;i<n;i++)c.cyl(.022,.025,h,M.white2,dist+.1,0,(i/(n-1)-.5)*half*1.4,10,par);c.box(.16,.04,half*1.5,M.stone,dist+.08,h,0,par);c.gable(half*1.5,.16,.13,M.stone,dist+.08,h+.04,0,par,Math.PI/2);
    for(let i=0;i<3;i++)c.box(.05,.015*(3-i),half*1.5,M.stone,dist+.15+i*.04,0,0,par);};
  if(c.bl){const f=lmFront(c,{noCanopy:1});if(f)portico(f.g,f.dist,Math.min(f.half,.6),Math.min(c.top-.06,.06+3*FLOOR_H));
    const r=Math.min(c.LX,c.LZ)*.55;c.cyl(r*1.02,r*1.05,.2,M.stone,0,b,0,20);for(let i=0;i<14;i++){const t=i/14*6.283;c.cyl(.012,.012,.2,M.white2,Math.cos(t)*(r*1.08),b,Math.sin(t)*(r*1.08),5);}
    c.sph(r,domeM,0,b+.2,0,null,1);c.cyl(.05,.05,.12,M.white2,0,b+.2+r-.01,0,8);c.cone(.05,.08,domeM,0,b+.32+r,0,8);c.flag(0,b+.4+r,0,.3,'#d9d2c0');for(const s of [-1,1])c.flag(c.LX-.12,b,s*(c.LZ-.12),.35,'#d9d2c0');return;}
  // 빈터: 돌 본관 + 양 날개 + 기둥 현관 + 큰 돔(드럼·기둥·꼭대기 탑) + 앞마당 국기 셋
  const H=.55,bx=-c.LX*.25;c.box(c.LX*1.1,H,c.LZ*1.2,M.stone,bx,b,0);c.box(c.LX*.7,H*.8,c.LZ*1.85,M.stone,bx-c.LX*.1,b,0);c.box(c.LX*1.12,.04,c.LZ*1.22,M.cream,bx,b+H,0);
  for(let f2=0;f2<2;f2++)for(const s of [-1,1])for(let i=0;i<4;i++)c.box(.05,.1,.006,M.glassD,bx-c.LX*.35+i*.12,b+.12+f2*.22,s*(c.LZ*.925+.003));
  portico(c.P,bx+c.LX*.55-.02,c.LZ*.5,H);c.sign(c.o.name,.45,.1,bx+c.LX*.55+.002,H*.7,c.LZ*.42);
  const r=Math.min(c.LX,c.LZ)*.42;c.cyl(r*1.05,r*1.1,.25,M.stone,bx,b+H,0,20);for(let i=0;i<16;i++){const t=i/16*6.283;c.cyl(.014,.014,.25,M.white2,Math.cos(t)*r*1.14,b+H,Math.sin(t)*r*1.14,5);}
  c.sph(r,domeM,bx,b+H+.25,0,null,1);c.cyl(.05,.05,.14,M.white2,bx,b+H+.24+r,0,8);c.cone(.05,.1,domeM,bx,b+H+.38+r,0,8);c.flag(bx,b+H+.48+r,0,.3,'#d9d2c0');
  for(let i=0;i<3;i++)c.flag(c.LX-.12,b,(i-1)*c.LZ*.5,.55,'#d9d2c0');c.box(c.LX*.5,.006,c.LZ*1.9,M.sand,c.LX*.72,b,0);};
LMKB.townhall=c=>{const {M}=c;const b=c.b;const clock=(px,py,pz,par)=>{c.cyl(.07,.07,.008,M.white2,px,py,pz,16,par).rotation.z=Math.PI/2;c.box(.006,.05,.006,M.black,px+.005,py+.01,pz,par);c.box(.006,.006,.035,M.black,px+.005,py,pz+.012,par);};
  if(c.bl){lmFront(c,{noCanopy:1});const tx=c.LX-.16;c.box(.24,.75,.24,M.stone,tx,b,0);clock(tx+.124,b+.58,0);c.box(.27,.04,.27,M.stone,tx,b+.75,0);c.cone(.18,.45,M.slate,tx,b+.79,0,4,null,Math.PI/4);c.flag(tx,b+1.24,0,.2,'#d9d2c0');
    c.gable(c.LZ*1.4,c.LX*1.3,.3,M.slate,-c.LX*.2,b,0,null,Math.PI/2);return;}
  const H=.45;c.box(c.LX*1.2,H,c.LZ*1.4,M.stone,-c.LX*.2,b,0);c.gable(c.LZ*1.42,c.LX*1.22,.3,M.slate,-c.LX*.2,b+H,0,null,Math.PI/2);
  for(let i=0;i<5;i++)c.box(.006,.14,.07,M.glassD,-c.LX*.2+c.LX*.6+.003,b+.2,-c.LZ*.55+i*c.LZ*.275);for(let i=0;i<4;i++)c.box(.02,.08,.02,M.stone,-c.LX*.2+c.LX*.6,b+H,-c.LZ*.55+i*c.LZ*.37);
  const tx=c.LX*.35;c.box(.26,1.05,.26,M.stone,tx,b,0);clock(tx+.134,b+.85,0);c.box(.3,.05,.3,M.stone,tx,b+1.05,0);c.cone(.19,.5,M.slate,tx,b+1.1,0,4,null,Math.PI/4);c.flag(tx,b+1.6,0,.25,'#d9d2c0');c.box(.006,.2,.12,M.woodD,tx+.133,b,0);c.sign(c.o.name,.4,.1,tx+.134,.3,0);
  c.box(c.LX*.5,.006,c.LZ*1.9,M.sand,c.LX*.72,b,0);};
LMKB.temple=c=>{const {M}=c;const b=c.b;const nm=c.o.name;const gold=nm==='증권거래소'||nm==='은행 지점'||nm==='동인도 회사';const tick=nm==='증권거래소';
  if(c.bl){const f=lmFront(c,{noCanopy:1});if(!f)return;const h=Math.min(c.top-.1,.06+4*FLOOR_H);const n=Math.max(4,Math.min(8,Math.round(f.half*2/.15)));
    for(let i=0;i<n;i++)c.cyl(.034,.04,h-.06,M.white2,f.dist+.1,.06,(i/(n-1)-.5)*f.half*1.7,10,f.g);for(let i=0;i<3;i++)c.box(.06,.02*(3-i),f.half*1.9,M.stone,f.dist+.05+i*.05,0,0,f.g);
    c.box(.18,.05,f.half*1.85,M.stone,f.dist+.09,h,0,f.g);c.gable(f.half*1.85,.18,.15,gold?M.gold:M.stone,f.dist+.09,h+.05,0,f.g,Math.PI/2);if(tick)c.box(.008,.05,f.half*1.7,M.tick,f.dist+.185,h+.004,0,f.g);
    c.flag(0,b,0,.4,gold?'#c6a24a':'#d9d2c0');return;}
  // 빈터: 신전 모양(기단 계단·둘레 기둥·처마·박공)
  const L=c.LX*1.6,Wd=c.LZ*1.4,H=.5;for(let i=0;i<3;i++)c.box(L+.18-i*.06,.03,Wd+.18-i*.06,M.stone,0,b+i*.03,0);const y0=b+.09;
  c.box(L-.3,H-.02,Wd-.3,M.cream,0,y0,0);const nx=8,nz=6;for(let i=0;i<nx;i++)for(const s of [-1,1])c.cyl(.026,.03,H,M.white2,-L/2+.05+i*(L-.1)/(nx-1),y0,s*(Wd/2-.05),10);
  for(let j=1;j<nz-1;j++)for(const s of [-1,1])c.cyl(.026,.03,H,M.white2,s*(L/2-.05),y0,-Wd/2+.05+j*(Wd-.1)/(nz-1),10);
  c.box(L+.04,.06,Wd+.04,M.stone,0,y0+H,0);c.gable(Wd+.04,L+.04,.16,gold?M.gold:M.stone,0,y0+H+.06,0,null,Math.PI/2);if(tick){c.box(.006,.05,Wd*.8,M.tick,L/2+.025,y0+H+.005,0);}
  c.sign(c.o.name,.45,.11,L/2-.15+.002,y0+.3-b,0);if(nm==='연방 법원'){c.box(.08,.08,.08,M.stone,L/2+.25,b,0);c.cyl(.015,.02,.2,M.gold,L/2+.25,b+.08,0,8);c.box(.14,.005,.005,M.gold,L/2+.25,b+.27,0,null,Math.PI/2);}
  c.flag(L/2+.2,b,Wd/2+.05,.5,gold?'#c6a24a':'#d9d2c0');};
LMKB.library=c=>{const {M}=c;const b=c.b;const mus=/박물관/.test(c.o.name);const ban=[M.red,M.blue,M.yellow];
  if(c.bl){const f=lmFront(c,{noCanopy:1});if(f){const h=Math.min(c.top-.1,.06+2*FLOOR_H);for(let i=0;i<6;i++)c.cyl(.022,.025,h,M.white2,f.dist+.12,.0,(i/5-.5)*f.half*1.3,8,f.g);c.box(.16,.04,f.half*1.4,M.stone,f.dist+.1,h,0,f.g);
      for(let i=0;i<5;i++)c.box(.05,.014*(5-i),f.half*1.6,M.stone,f.dist+.06+i*.045,0,0,f.g);if(mus)for(let i=0;i<3;i++)c.box(.006,.35,.08,ban[i],f.dist+.012,c.top-.48,(i-1)*f.half*.6,f.g);}
    c.box(c.LX*1.7,.04,c.LZ*1.7,M.copper,0,b,0);c.cyl(Math.min(c.LX,c.LZ)*.35,Math.min(c.LX,c.LZ)*.35,.06,M.glassB,0,b+.04,0,16);c.sph(Math.min(c.LX,c.LZ)*.34,M.glassB,0,b+.1,0,null,1).scale.y=.45;return;}
  const L=c.LX*1.3,Wd=c.LZ*1.6,H=.45,bx=-c.LX*.25;c.box(L,H,Wd,M.stone,bx,b,0);c.box(L+.04,.05,Wd+.04,M.copper,bx,b+H,0);c.add(new V3.T.BoxGeometry(L*.6,.1,Wd*.6),M.copper,bx,b+H+.1,0);
  const fx=bx+L/2;for(let i=0;i<6;i++)c.cyl(.022,.025,H*.9,M.white2,fx+.08,b+.1,(i/5-.5)*Wd*.55,8);c.box(.14,.04,Wd*.62,M.stone,fx+.07,b+H*.9+.1,0);c.gable(Wd*.62,.14,.1,M.stone,fx+.07,b+H*.9+.14,0,null,Math.PI/2);
  for(let i=0;i<6;i++)c.box(.05,.017*(6-i),Wd*.7,M.stone,fx+.04+i*.045,b,0);if(mus)for(let i=0;i<3;i++)c.box(.006,.28,.08,ban[i],fx+.003,b+.12,(i-1)*Wd*.42+(i===1?0:0));
  c.sign(c.o.name,.45,.1,fx+.004,H*.88,Wd*.38);for(const s of [-1,1]){c.box(.1,.08,.1,M.stone,fx+.35,b,s*Wd*.3);c.box(.08,.06,.04,M.copper,fx+.35,b+.08,s*Wd*.3);}};
LMKB.castle=c=>{const {M}=c;const b=c.b;const crenel=(x0,z0,x1,z1,y,par)=>{const n=Math.max(2,Math.round(Math.hypot(x1-x0,z1-z0)/.1));for(let i=0;i<n;i+=2){const t=(i+.5)/n;c.box(.07,.08,.07,M.stone,x0+(x1-x0)*t,y,z0+(z1-z0)*t,par);}};
  const turret=(px,pz,h,r,par)=>{c.cyl(r,r*1.05,h,M.stone,px,c.b,pz,12,par);c.cyl(r*1.15,r*1.15,.05,M.stone,px,c.b+h,pz,12,par);c.cone(r*1.2,r*2.2,M.slate,px,c.b+h+.05,pz,12,par);};
  if(c.bl){const ex=c.LX-.08,ez=c.LZ-.08;crenel(-ex,-ez,ex,-ez,b);crenel(-ex,ez,ex,ez,b);crenel(-ex,-ez,-ex,ez,b);crenel(ex,-ez,ex,ez,b);c.box(ex*2,.04,.06,M.stone,0,b,-ez);c.box(ex*2,.04,.06,M.stone,0,b,ez);c.box(.06,.04,ez*2,M.stone,-ex,b,0);c.box(.06,.04,ez*2,M.stone,ex,b,0);for(const [sx,sz] of [[1,1],[1,-1],[-1,1],[-1,-1]])turret(sx*ex,sz*ez,.45,.15);
    c.flag(0,b,0,.5,'#9a2a22');lmFront(c,{noCanopy:1});return;}
  const kx=-c.LX*.3,ks=Math.min(c.LZ,c.LX)*.75;c.box(ks,.9,ks,M.stone,kx,b,0);crenel(kx-ks/2,kx===0?0:-ks/2,kx+ks/2,-ks/2,b+.9);crenel(kx-ks/2,ks/2,kx+ks/2,ks/2,b+.9);crenel(kx-ks/2,-ks/2,kx-ks/2,ks/2,b+.9);crenel(kx+ks/2,-ks/2,kx+ks/2,ks/2,b+.9);
  for(let i=0;i<3;i++)c.box(.006,.09,.04,M.black,kx+ks/2+.003,b+.3+i*.2,0);c.flag(kx,b+.9,0,.45,'#9a2a22');
  const wx=c.LX-.1;c.box(.12,.4,c.LZ*1.8,M.stone,wx,b,0);crenel(wx,-c.LZ*.9,wx,c.LZ*.9,b+.4);c.box(.13,.24,.22,M.woodD,wx+.002,b,0);for(const s of [-1,1])turret(wx,s*(c.LZ-.15),.6,.13);
  turret(-c.LX+.15,c.LZ-.15,.7,.12);c.sign(c.o.name,.35,.09,wx+.063,.33,0);c.box(c.LX*1.9,.006,c.LZ*1.9,M.sand,0,b,0);};
LMKB.police=c=>{const {M}=c;const b=c.b;const pcar=(px,pz,ry,par,y)=>{const p=c.car(px,pz,ry,M.white2,par,y);if(!p)return;c.box(.161,.02,.076,M.blue,0,.035,0,p);c.box(.04,.012,.06,M.blueL,-.01,.11,0,p);};
  const bar=(px,pz)=>{for(let i=0;i<3;i++)c.box(.03,.05,.14,i%2?M.white2:M.red,px,c.b,pz+(i-1)*.18);};
  if(c.bl){const f=lmFront(c);for(const fz of c.faces())for(let f2=1;f2<Math.min(4,c.x.f);f2++)c.box(.012,.03,fz.half*1.95,M.blue,fz.dist+.004,.06+f2*FLOOR_H-.02,0,fz.g);
    if(f){pcar(f.dist+.25,-.25,Math.PI/2,f.g,0);pcar(f.dist+.25,.15,Math.PI/2,f.g,0);bar.call(null,0,0);}
    const l1=c.box(.2,.04,.07,M.blueL,c.LX*.3,b,-c.LZ*.3),l2=c.box(.2,.04,.07,M.lamp,c.LX*.3,b,-c.LZ*.3+.08);l2.userData.keep=1;c.blink.push(l2);c.lattice(.7,.05,.012,-c.LX*.4,c.LZ*.4,b,null,M.silver,.007);c.flag(c.LX-.12,b,c.LZ-.12,.4,'#1f3f7a');return;}
  const H=FLOOR_H*3,bx=-c.LX*.3;c.box(c.LX*1.1,H,c.LZ*1.5,M.white2,bx,b,0);for(let f2=0;f2<3;f2++){c.box(c.LX*1.12,.035,c.LZ*1.52,M.blue,bx,b+.04+f2*FLOOR_H,0);c.box(.004,.08,c.LZ*1.3,M.glassD,bx+c.LX*.55+.003,b+.12+f2*FLOOR_H,0);}
  c.sign(c.o.name,.5,.12,bx+c.LX*.55+.006,H-.08,0);const l1=c.box(.2,.04,.07,M.blueL,bx,b+H,-.1),l2=c.box(.2,.04,.07,M.lamp,bx,b+H,.0);l2.userData.keep=1;c.blink.push(l2);
  c.lattice(.7,.05,.012,bx-.2,c.LZ*.5,b+H,null,M.silver,.007);for(let i=0;i<3;i++)pcar(c.LX*.55,-c.LZ*.6+i*c.LZ*.5,0);bar(c.LX-.05,0);c.flag(c.LX-.12,b,c.LZ-.12,.55,'#1f3f7a');c.box(c.LX*.8,.006,c.LZ*1.9,M.asph,c.LX*.55,b,0);};
LMKB.fire=c=>{const {M}=c;const b=c.b;const engine=(px,pz,ry,par,y)=>{const p=c.truck(px,pz,ry,M.red,par,.45,y);c.box(.3,.015,.04,M.silver,-.05,.155,0,p);c.box(.04,.012,.06,M.lamp,.17,.12,0,p);};
  if(c.bl){const f=lmFront(c,{noCanopy:1});if(f){const n=Math.max(2,Math.min(4,Math.floor(f.half*2/.32)));for(let i=0;i<n;i++){const z=-f.half+.16+i*(f.half*2-.32)/Math.max(1,n-1);c.box(.01,.26,.24,M.red,f.dist+.006,.06,z,f.g);for(let k=1;k<5;k++)c.box(.012,.006,.24,M.white2,f.dist+.008,.06+k*.05,z,f.g);}engine(f.dist+.32,-f.half*.3,0,f.g,0);}
    c.box(.18,.8,.18,M.brick,-c.LX*.5,b,-c.LZ*.5);c.box(.2,.04,.2,M.red,-c.LX*.5,b+.8,-c.LZ*.5);return;}
  const bx=-c.LX*.25;c.box(c.LX*1.2,.4,c.LZ*1.6,M.brick,bx,b,0);c.box(c.LX*1.22,.05,c.LZ*1.62,M.red,bx,b+.4,0);for(let i=0;i<3;i++){const z=-c.LZ*.5+i*c.LZ*.5;c.box(.01,.28,.3,M.red,bx+c.LX*.6+.006,b,z);for(let k=1;k<6;k++)c.box(.012,.006,.3,M.white2,bx+c.LX*.6+.008,b+k*.047,z);}
  c.sign(c.o.name,.45,.1,bx+c.LX*.6+.012,.36,0);c.box(.2,1,.2,M.brick,bx-c.LX*.4,b,-c.LZ*.6);c.box(.22,.05,.22,M.red,bx-c.LX*.4,b+1,-c.LZ*.6);engine(c.LX*.65,-c.LZ*.4,0);engine(c.LX*.65,c.LZ*.25,0);c.box(c.LX*.7,.006,c.LZ*1.9,M.asph,c.LX*.6,b,0);};
LMKB.checkpoint=c=>{const {M}=c;const b=c.b;const big=c.o.name==='국경 세관';
  if(c.bl){const f=lmFront(c,{noCanopy:1});if(f){c.box(.2,.2,.18,M.white2,f.dist+.2,0,-f.half*.4,f.g);c.box(.21,.03,.19,M.red,f.dist+.2,.17,-f.half*.4,f.g);c.box(.4,.012,.012,M.red,f.dist+.45,.08,-f.half*.4+.1,f.g);for(let i=0;i<10;i++)c.box(.06,.035,.035,M.tan,f.dist+.12,i%5*.0+Math.floor(i/5)*.035,f.half*.1+(i%5)*.07,f.g);}c.flag(0,b,0,.45,'#d9d2c0');return;}
  // 차단봉·초소·차양(세관은 차로 위 큰 지붕)·콘크리트 방벽·모래주머니
  c.box(c.LX*1.9,.006,c.LZ*1.2,M.asph,0,b,0);c.box(.26,.2,.22,M.white2,0,b,0);c.box(.27,.03,.23,M.red,0,b+.17,0);c.box(.005,.07,.18,M.glassD,.133,b+.09,0);c.box(.28,.02,.24,M.dgrey,0,b+.2,0);
  if(big){c.box(c.LX*1.5,.03,c.LZ*1.3,M.white2,0,b+.5,0);for(const [sx,sz] of [[1,1],[1,-1],[-1,1],[-1,-1]])c.cyl(.02,.02,.5,M.silver,sx*c.LX*.65,b,sz*c.LZ*.55,6);c.sign(c.o.name,.5,.1,c.LX*.75+.002,.46,0);}else c.sign(c.o.name,.35,.08,.135,.2,0,null);
  for(const s of [-1,1]){c.box(.025,.07,.025,M.dark,.3*s,b,s*c.LZ*.25);c.box(.5,.014,.014,M.red,.3*s,b+.07,s*c.LZ*.25-s*.25,null,Math.PI/2);}
  for(let i=0;i<5;i++)c.box(.04,.08,.16,M.conc,c.LX*.75,b,-c.LZ*.8+i*c.LZ*.4,null,Math.PI/2);for(let i=0;i<10;i++){const t=-1+i*.2;c.box(.08,.035,.04,M.tan,-c.LX*.6+Math.cos(t)*.15,b+Math.floor(i/5)*.035,c.LZ*.7+Math.sin(t)*.15,null,-t);}c.flag(-c.LX*.6,b,-c.LZ*.7,.5,'#d9d2c0');};
LMKB.milhq=c=>{const {M}=c;const b=c.b;const hesco=(x0,z0,x1,z1,par)=>{const n=Math.max(2,Math.round(Math.hypot(x1-x0,z1-z0)/.1));for(let i=0;i<n;i++){const t=(i+.5)/n;c.box(.09,.1,.09,M.tan,x0+(x1-x0)*t,c.b,z0+(z1-z0)*t,par);}};
  const ant=(px,pz,h)=>{c.cyl(.004,.006,h,M.dgrey,px,b,pz,4);};
  if(c.bl){lmFront(c,{noCanopy:1});ant(-c.LX*.5,-c.LZ*.4,.8);ant(-c.LX*.3,-c.LZ*.5,.6);ant(c.LX*.2,c.LZ*.4,.7);c.sph(.1,M.white2,c.LX*.4,b+.05,-c.LZ*.4,null,1).rotation.z=.7;c.box(c.LX*.8,.01,c.LZ*.8,M.olive,-c.LX*.2,b+.2,c.LZ*.1);for(const [sx,sz] of [[1,1],[-1,-1]])c.cyl(.005,.005,.2,M.dgrey,sx*c.LX*.2-c.LX*.2,b,sz*c.LZ*.3+c.LZ*.1,4);
    const f=c.faces()[0];if(f)hesco(f.dist+.12,-f.half*.8,f.dist+.12,f.half*.8,f.g);for(let i=0;i<2;i++)c.flag(c.LX-.12,b,(i?1:-1)*(c.LZ-.12),.4,i?'#3a5f2a':'#d9d2c0');return;}
  const bx=-c.LX*.3;c.box(c.LX*1.1,.4,c.LZ*1.4,M.olive,bx,b,0);c.box(.004,.07,c.LZ*1.2,M.glassD,bx+c.LX*.55+.003,b+.2,0);c.sign(c.o.name,.45,.1,bx+c.LX*.55+.005,.34,0);ant(bx-.2,-.3,1);ant(bx,-.35,.8);ant(bx+.2,.3,.9);
  c.sph(.12,M.white2,bx+.1,b+.4,.1,null,1).rotation.z=.6;hesco(-c.LX+.06,-c.LZ+.06,c.LX-.06,-c.LZ+.06);hesco(-c.LX+.06,c.LZ-.06,c.LX-.06,c.LZ-.06);hesco(c.LX-.06,-c.LZ+.15,c.LX-.06,-.15);hesco(c.LX-.06,.15,c.LX-.06,c.LZ-.15);
  for(let i=0;i<2;i++)c.flag(c.LX-.2,b,(i?1:-1)*.25,.55,i?'#3a5f2a':'#d9d2c0');c.truck(c.LX*.45,-c.LZ*.4,0,M.olive,null,.3);c.car(c.LX*.45,c.LZ*.35,0,M.olive);};
LMKB.chalet=(c,rescue)=>{const {M}=c;const b=c.b;const big=/호텔|여관|본부/.test(c.o.name);
  if(c.bl){lmFront(c,{noCanopy:1});c.gable(c.LZ*1.8,c.LX*1.8,.45,M.woodD,0,b,0,null,Math.PI/2);c.box(.08,.25,.08,M.stone,c.LX*.3,b+.15,c.LZ*.3);if(rescue){const f=c.faces()[0];if(f){c.box(.006,.3,.3,M.white2,f.dist+.006,c.top-.4,0,f.g);c.box(.01,.22,.07,M.red,f.dist+.01,c.top-.36,0,f.g);c.box(.01,.07,.22,M.red,f.dist+.01,c.top-.29,0,f.g);}}return;}
  const L=big?c.LX*1.4:c.LX*1.0,Wd=big?c.LZ*1.4:c.LZ*1.0,cx=-c.LX*.2;c.box(L,.16,Wd,M.stone,cx,b,0);c.box(L,big?.4:.25,Wd,M.wood,cx,b+.16,0);c.gable(Wd+.16,L+.12,.32,M.woodD,cx,b+(big?.56:.41),0,null,Math.PI/2);
  for(let f2=0;f2<(big?2:1);f2++){c.box(.08,.012,Wd*.8,M.woodD,cx+L/2+.04,b+.16+f2*.2,0);for(let i=0;i<4;i++)c.box(.005,.08,.06,M.glassD,cx+L/2+.003,b+.2+f2*.2,-Wd*.3+i*Wd*.2);}
  c.box(.08,.3,.08,M.stone,cx-L*.3,b+.4,Wd*.25);for(let i=0;i<8;i++)c.add(new V3.T.CylinderGeometry(.02,.02,.12,6),M.wood,cx-L/2-.06,b+.02+Math.floor(i/4)*.04,-Wd*.3+(i%4)*.04,null,Math.PI/2);
  if(rescue){c.box(.006,.18,.18,M.white2,cx+L/2+.004,b+(big?.42:.27),Wd*.3);c.box(.01,.13,.04,M.red,cx+L/2+.008,b+(big?.445:.295),Wd*.3);c.box(.01,.04,.13,M.red,cx+L/2+.008,b+(big?.49:.34),Wd*.3);}
  c.sign(c.o.name,.4,.1,cx+L/2+.006,big?.5:.36,-Wd*.2);for(let i=0;i<4;i++)c.tree((i%2?1:-1)*c.LX*.8,(i<2?1:-1)*c.LZ*.8,1.6,null,1);};
LMKB.office=c=>{const {M}=c;const b=c.b;
  if(c.bl){const f=lmFront(c);if(f){c.box(.02,Math.min(c.top-.15,.06+3*FLOOR_H),f.half*.6,M.glassB,f.dist+.01,.06,0,f.g);for(let i=0;i<3;i++)c.flag(f.dist+.35,0,(i-1)*.18,.5,['#d9d2c0','#2f6fb0','#d9d2c0'][i],f.g);}return;}
  const bx=-c.LX*.3;c.box(c.LX*1.1,.5,c.LZ*1.4,M.cream,bx,b,0);c.box(.012,.44,c.LZ*.6,M.glassB,bx+c.LX*.55,b+.03,0);for(let f2=0;f2<3;f2++)for(const s of [-1,1])c.box(.004,.08,c.LZ*.35,M.glassD,bx+c.LX*.55+.003,b+.1+f2*FLOOR_H*.95,s*c.LZ*.5);
  c.box(.2,.02,c.LZ*.7,M.dgrey,bx+c.LX*.55+.1,b+.2,0);c.sign(c.o.name,.5,.12,bx+c.LX*.55+.008,.58-.06,0);for(let i=0;i<3;i++)c.flag(c.LX*.55,b,(i-1)*.22,.55,['#d9d2c0','#2f6fb0','#d9d2c0'][i]);
  c.box(c.LX*.6,.006,c.LZ*1.9,M.sand,c.LX*.65,b,0);for(let i=0;i<3;i++)c.tree(c.LX*.8,-c.LZ*.75+i*c.LZ*.75,1.1);};

/* ---------- 짓기·갈아 끼우기 ---------- */
// 땅 위에 펼치는 시설(철로·탄약고·저수지…)이 건물 칸에 걸리면 지붕 위에 늘어놓지 않고, 물류동처럼 앞면에 하역문·트럭을 두고 옥상에 그 시설 표지 하나만 얹는다
const LMK_GROUNDY={freight:c=>{c.cyl(.006,.006,.4,c.M.dgrey,c.LX-.12,c.b,c.LZ-.12,4);c.box(.05,.1,.04,c.M.black,c.LX-.12,c.b+.36,c.LZ-.12);c.lamp(c.LX-.1,c.b+.43,c.LZ-.12,null,.015);c.lamp(c.LX-.1,c.b+.38,c.LZ-.12,null,.015,c.M.greenL);},
  ammo:c=>{c.box(.04,.04,.04,c.M.red,c.LX*.3,c.b,0);c.flag(c.LX-.12,c.b,c.LZ-.12,.4,'#c8322c');},truckdepot:c=>{c.flag(c.LX-.12,c.b,c.LZ-.12,.3,'#d86a1a');},
  logyard:c=>{for(let i=0;i<5;i++)c.add(new V3.T.CylinderGeometry(.04,.04,.5,8),c.M.wood,(i%3-1)*.085,c.b+.04+(i>2?.07:0),0,null,Math.PI/2);},
  water:c=>{const tx=0,tz=0;for(const [sx,sz] of [[1,1],[1,-1],[-1,1],[-1,-1]])c.rod([tx+sx*.1,c.b,tz+sz*.1],[tx+sx*.06,c.b+.5,tz+sz*.06],.012,c.M.silver);c.sph(.16,c.M.white2,tx,c.b+.62,tz);},
  hydro:c=>{c.pylon(c.LX-.15,c.LZ-.15,.7);c.wires([[c.LX-.15,c.b+.62,c.LZ-.33],[c.LX+1.5,c.b+.3,c.LZ-.33]]);},
  boathouse:c=>{c.flag(0,c.b,0,.5,'#1f3f7a');},apron:c=>{LMKB.ctower(Object.assign(c,{LX:.3,LZ:.3}));},airstrip:c=>{c.cyl(.005,.005,.35,c.M.silver,0,c.b,0,4);c.add(new V3.T.ConeGeometry(.03,.12,8,1,true),c.M.sock,.07,c.b+.33,0,null,0,0,Math.PI/2);},
  square:c=>{c.box(.16,.18,.16,c.M.stone,0,c.b,0);c.cyl(.03,.035,.7,c.M.white,0,c.b+.18,0,10);c.box(.07,.12,.05,c.M.copper,0,c.b+.88,0);}};
function v3Lm2Build(o){let id=lmkOf(o);const x0=G.map[o.r][o.c];if(!id||x0.t==='rubble'||x0.t==='water')return null;   // 반 넘게 부서진 건물도 장식은 남기고 07l3-lmdmg가 부순다
  if(x0.t==='bldg'&&LMK_GROUNDY[id]&&!(id==='square'&&o.name==='성벽 공원')){const c=lmCtx(o);c.id='warehouse';LMKB.warehouse(c);c.id=id;LMK_GROUNDY[id](c);return lm2Done(c,o);}
  if(x0.t==='bldg'&&id==='square')id='castle';const fn=id&&LMKB[id];if(!fn)return null;const x=G.map[o.r][o.c];if(x.t==='rubble'||x.t==='water')return null;
  const c=lmCtx(o);c.id=id;fn(c);if(c.bl&&!c._front)lmFront(c,{noCanopy:1});return lm2Done(c,o);}
function lm2Done(c,o){if(typeof lmBreak==='function')try{lmBreak(c,o);}catch(e){console.warn('lmBreak',o&&o.name,e);}lmMerge(c.g);if(typeof lmDent==='function')try{lmDent(c,o);}catch(e){console.warn('lmDent',e);}const id=c.id;c.g.userData.blink=c.blink;c.g.userData.spin=c.spin;c.g.userData.ok=o;c.g.userData.lmk=id;
  c.g.userData.H=c.H;c.g.userData.plume=c.plume.map(p=>{const v=new V3.T.Vector3(...p.l);const a=-c.fa;const wx=c.g.position.x+v.x*Math.cos(a)+v.z*Math.sin(a),wz=c.g.position.z-v.x*Math.sin(a)+v.z*Math.cos(a);return {x:wx,y:v.y,z:wz,kind:p.kind,rate:p.rate};});
  return c.g;}
{const _lb=v3LmBuild;v3LmBuild=function(o){let g=null;try{g=v3Lm2Build(o);}catch(e){console.warn('lm2',o&&o.name,e);g=null;}return g||_lb(o);};}
{const _bl=v3BuildLandmarks;v3BuildLandmarks=function(par){V3.lmH={};V3.lmSpin=[];V3.lmPlume=[];_bl(par);if(!G||!G.objs)return;
   for(const ch of par.children){const o=ch.userData&&ch.userData.ok;if(!o)continue;const i=G.objs.indexOf(o);if(i<0)continue;
     if(ch.userData.H!=null)V3.lmH[i]=ch.userData.H;if(ch.userData.spin)V3.lmSpin.push(...ch.userData.spin);if(ch.userData.plume)for(const p of ch.userData.plume)V3.lmPlume.push(Object.assign({i},p));}};}
// 도는 레이더·풍차·등대 불빛
{const _ff=v3FortFrame;v3FortFrame=function(){_ff();if(V3.lmSpin&&V3.lmSpin.length){const t=performance.now()/1000,dt=Math.min(.1,t-(V3.lmT||t));V3.lmT=t;for(const s of V3.lmSpin)s.rotation[s.userData.ax||'y']+=dt*(s.userData.spin||1);}};}
// 굴뚝 연기·냉각탑 김: 지도 연기 이미터(PFX.mapE)에 얹는다. 저사양은 PFX.q가 알아서 줄이고, 여기서도 반으로.
if(typeof pfxSyncMap==='function'){const _ps=pfxSyncMap;pfxSyncMap=function(){_ps.apply(this,arguments);if(!PFX.on||!V3.lmPlume)return;const lite=typeof LITE!=='undefined'&&LITE.on;
  for(const p of V3.lmPlume){const k='lm'+p.i+'_'+p.x.toFixed(2)+'_'+p.z.toFixed(2);if(PFX.mapE.has(k))continue;const steam=p.kind==='steam';
    PFX.mapE.set(k,{x:p.x,z:p.z,y:p.y,acc:0,rate:p.rate*(lite?.5:1),fn:e=>pfx({x:e.x+pfxR(-.05,.05),y:e.y+.02,z:e.z+pfxR(-.05,.05),vy:pfxR(.25,.45),drag:.1,acc:.02,life:pfxR(7,11),s0:steam?.3:.12,s1:steam?pfxR(1.4,2):pfxR(.8,1.2),col:steam?(Math.random()<.5?'#f2f1ec':'#dcdcd6'):(Math.random()<.5?'#5a5650':'#787268'),a:steam?.45:.4,fi:.1,wind:.8})});}}; }
