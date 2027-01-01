/* ===================== 3D: 잎이 보이는 나무와 풀 =====================
   그래픽 1단계(2026-12-31 "언리얼급으로", "단계별로 계속 진행해"). 공처럼 둥근 덩어리였던 나무를 잎가지 그림을 붙인 판 여러 장으로 바꾼다.
   - 잎가지·침엽·나무껍질·풀 그림은 한 장(1024×1024)에 코드로 그려 둔다. 잎 색은 예전처럼 그루마다 다르고(계절 색 그대로) 껍질은 갈색.
   - 한 그루 삼각형은 예전의 1/3이다. 먼 나무는 판을 적게, 크게 쓴다(07zzn-fast가 거리마다 고른다).
   - 바람에 살짝 흔들리고, 해를 등진 잎은 빛이 비쳐 밝다.
   - 풀: 카메라 둘레 풀밭에만 포기를 심는다(가까이 볼 때만, 보통 그래픽 이상).
   화면만 바꾼다. 자리·판정·난수는 건드리지 않는다. */
const TRE={shK:.75,off:0,sz:1024,tex:null,geo:null,R:{leafA:[0,0,.5,.5],leafB:[.5,0,.5,.5],fir:[0,.5,.5,.5],bark:[.5,.5,.25,.5],grass:[.75,.5,.25,.5]},grass:null,gk:''};
const treOn=()=>!TRE.off&&typeof document!=='undefined'&&typeof rl3On==='function'&&rl3On();

/* ---------- 그림 한 장 ---------- */
function treTex(){if(TRE.tex)return TRE.tex;const T=V3.T,S=TRE.sz,H=S/2,cv=document.createElement('canvas');cv.width=cv.height=S;const g=cv.getContext('2d',{willReadFrequently:true}),R=mulberry(777),rn=(a,b)=>a+R()*(b-a);
  const clip=(x,y,w,h,f)=>{g.save();g.beginPath();g.rect(x+3,y+3,w-6,h-6);g.clip();g.translate(x,y);f();g.restore();};
  const leaf=(x,y,a,l,w,v)=>{g.save();g.translate(x,y);g.rotate(a);const c=(k,h=0)=>`rgb(${Math.min(255,v*k+h)|0},${Math.min(255,v*k)|0},${Math.min(255,v*k*.86)|0})`;
    g.fillStyle=c(1,8);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.45,-w,l,0);g.quadraticCurveTo(l*.45,w,0,0);g.fill();
    g.fillStyle=c(.8);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(l*.45,w,l,0);g.lineTo(0,0);g.fill();g.restore();};
  // 넓은잎 가지: 안쪽은 어둡고 바깥 잎일수록 밝게, 가장자리는 듬성듬성
  const sprig=(n,big)=>{const c=H/2;const tw=[];for(let i=0;i<9;i++){const a=i/9*6.283+rn(-.3,.3),L=H*rn(.3,.45);tw.push([a,L]);g.strokeStyle='#4a4038';g.lineWidth=rn(2,4);g.beginPath();g.moveTo(c,c);g.quadraticCurveTo(c+Math.cos(a+.25)*L*.5,c+Math.sin(a+.25)*L*.5,c+Math.cos(a)*L,c+Math.sin(a)*L);g.stroke();}
    const L=[];for(let i=0;i<n;i++){const t=tw[(R()*9)|0],k=Math.pow(R(),.62),a=t[0]+rn(-.36,.36)*(1.3-k),r=t[1]*k*1.04;L.push([k,c+Math.cos(a)*r,c+Math.sin(a)*r,a+rn(-1.3,1.3)]);}
    L.sort((a,b)=>rn(-.35,.35)+a[0]-b[0]);for(const [k,x,y,a] of L)leaf(x,y,a,rn(17,30)*big,rn(6,10)*big,rn(120,175)+70*k);};
  clip(0,0,H,H,()=>sprig(430,1));clip(H,0,H,H,()=>sprig(300,1.25));
  // 침엽 가지: 가운데 줄기에서 비스듬히 뻗은 잔가지마다 바늘잎
  clip(0,H,H,H,()=>{const c=H/2;for(let i=0;i<34;i++){const y=H*.97-i/33*H*.9,L=H*.46*Math.pow(1-i/36,.75)*rn(.75,1.08);for(const s of [-1,1]){const ex=c+s*L,ey=y-L*rn(.12,.42);g.strokeStyle='#453c31';g.lineWidth=2.4;g.beginPath();g.moveTo(c,y);g.lineTo(ex,ey);g.stroke();
        const n=Math.ceil(L/3.2);for(let j=0;j<n;j++){const k=j/n,px=c+(ex-c)*k,py=y+(ey-y)*k,v=rn(110,165)+75*k;g.strokeStyle=`rgb(${v|0},${v*1.02|0},${v*.9|0})`;g.lineWidth=rn(1.8,3);const nl=rn(9,17);for(const q of [-1,1]){g.beginPath();g.moveTo(px,py);g.lineTo(px+s*nl*.75,py+q*nl*.8-3);g.stroke();}}}}
    g.strokeStyle='#453c31';g.lineWidth=6;g.beginPath();g.moveTo(c,H*.99);g.lineTo(c,H*.08);g.stroke();});
  // 나무껍질: 세로로 갈라진 결
  g.fillStyle='#8a8580';g.fillRect(H,H,H/2,H);g.save();g.beginPath();g.rect(H,H,H/2,H);g.clip();for(let i=0;i<520;i++){const x=H+R()*H/2,y=H+R()*H,l=rn(20,90),v=R()<.6?rn(45,95):rn(150,205);g.strokeStyle=`rgba(${v|0},${v*.95|0},${v*.88|0},.5)`;g.lineWidth=rn(1.5,5);g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+rn(-7,7),y+l*.3,x+rn(-7,7),y+l*.7,x+rn(-5,5),y+l);g.stroke();}g.restore();
  // 풀 포기
  clip(H*1.5,H,H/2,H,()=>{const W=H/2;for(let i=0;i<64;i++){const x=W*rn(.28,.72),l=H*rn(.35,.93),b=(x-W/2)*rn(.4,1.7)+rn(-26,26),w=rn(3.5,7),v=rn(115,225);g.fillStyle=`rgb(${v|0},${v*.98|0},${v*.78|0})`;g.beginPath();g.moveTo(x-w/2,H);g.quadraticCurveTo(x+b*.15-w/2,H-l*.6,Math.max(4,Math.min(W-4,x+b)),H-l);g.quadraticCurveTo(x+b*.15+w/2,H-l*.55,x+w/2,H);g.fill();}});
  // 투명한 곳의 색을 잎 색으로 채운다(멀리서 테두리가 검게 물들지 않게)
  const im=g.getImageData(0,0,S,S),d=im.data;for(let i=0;i<d.length;i+=4)if(d[i+3]<8){d[i]=150;d[i+1]=148;d[i+2]=128;d[i+3]=0;}
  const tx=new T.DataTexture(new Uint8Array(d.buffer),S,S,T.RGBAFormat);tx.colorSpace=T.SRGBColorSpace;tx.generateMipmaps=true;tx.minFilter=T.LinearMipmapLinearFilter;tx.magFilter=T.LinearFilter;tx.anisotropy=4;tx.needsUpdate=true;return TRE.tex=tx;}

/* ---------- 모양: 판과 줄기를 한 덩어리로 ---------- */
function treKit(){const P=[],NN=[],U=[],C=[],I=[];
  const K={P,U,I,
    // 판 하나: 가운데 c, 가로축 a, 세로축 b(길이 = 반쪽 크기). 법선은 수관 중심 o에서 바깥으로 → 덩어리처럼 부드럽게 빛을 받는다
    card(c,a,b,rg,o,sh,base){const r=TRE.R[rg],n0=P.length/3;for(const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const p=[0,1,2].map(i=>c[i]+a[i]*s+b[i]*(base?t+1:t));P.push(...p);const d=[p[0]-o[0],(p[1]-o[1])*1.15+.02,p[2]-o[2]],l=Math.hypot(...d)||1;NN.push(d[0]/l,d[1]/l,d[2]/l);
        U.push(r[0]+r[2]*(.5+.49*s),r[1]+r[3]*(.5-.49*t));const v=typeof sh==='function'?sh(p):sh;C.push(v,v,v);}I.push(n0,n0+1,n0+2,n0,n0+2,n0+3);},
    // 줄기: a에서 b로 가늘어지는 기둥
    stem(a,b,ra,rb,n){const r=TRE.R.bark,n0=P.length/3,d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],L=Math.hypot(...d)||1,w=d.map(v=>v/L);let u=Math.abs(w[1])>.9?[1,0,0]:[0,1,0];const x=[w[1]*u[2]-w[2]*u[1],w[2]*u[0]-w[0]*u[2],w[0]*u[1]-w[1]*u[0]],xl=Math.hypot(...x);for(let i=0;i<3;i++)x[i]/=xl;const y=[w[1]*x[2]-w[2]*x[1],w[2]*x[0]-w[0]*x[2],w[0]*x[1]-w[1]*x[0]];
      for(let i=0;i<=n;i++){const t=i/n*6.2832,e=[0,1,2].map(k=>x[k]*Math.cos(t)+y[k]*Math.sin(t));for(const [p,rr,v] of [[a,ra,0],[b,rb,1]]){P.push(p[0]+e[0]*rr,p[1]+e[1]*rr,p[2]+e[2]*rr);NN.push(...e);U.push(r[0]+r[2]*(.04+.92*i/n),r[1]+r[3]*(.04+.92*v*Math.min(1,L*3)));const c=v?.75:.95;C.push(c,c,c);}}
      for(let i=0;i<n;i++){const q=n0+i*2;I.push(q,q+1,q+2,q+1,q+3,q+2);}K.ns=I.length;},
    done(){const T=V3.T,g=new T.BufferGeometry();for(const [k,A,s] of [['position',P,3],['normal',NN,3],['uv',U,2],['color',C,3]])g.setAttribute(k,new T.BufferAttribute(new Float32Array(A),s));// 삼각형 순서: 줄기 먼저, 잎 판은 고루 섞어서. 그림자는 앞쪽 일부만 그려도 수관 전체가 성기게 덮인다(가벼운 그림자)
      const S=K.ns||0,q=(I.length-S)/6,o=I.slice(0,S),hs=Math.ceil(q*TRE.shK);for(const k of [0,1])for(let i=0;i<q;i++)if((i*TRE.shK%1<TRE.shK-1e-9?0:1)===k)o.push(...I.slice(S+i*6,S+i*6+6));g.setIndex(o);g.userData.shN=S+hs*6;g.userData.shN1=S+Math.ceil(hs*.6)*6;g.computeBoundingSphere();return g;}};return K;}
const treN=v=>{const l=Math.hypot(...v)||1;return v.map(q=>q/l);},treX=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
/* 둥근 수관: 덩어리 L=[x,y,z,반지름,세로비]마다 겉면을 따라 판을 기울여 붙인다 */
function treCrown(K,L,n,sz,seed){const R=mulberry(seed);let y0=1e9,y1=-1e9,cx=0,cy=0,cz=0,w=0;for(const l of L){y0=Math.min(y0,l[1]-l[3]*l[4]);y1=Math.max(y1,l[1]+l[3]*l[4]);const q=l[3]**2;cx+=l[0]*q;cy+=l[1]*q;cz+=l[2]*q;w+=q;}const o=[cx/w,cy/w-(y1-y0)*.12,cz/w],tot=L.reduce((s,l)=>s+l[3]**2,0);
  const sh=p=>{const h=(p[1]-y0)/(y1-y0||1);return .5+.62*Math.pow(Math.max(0,Math.min(1,h)),1.1);};
  for(const l of L){const m=Math.max(2,Math.round(n*l[3]**2/tot));for(let i=0;i<m;i++){const y=1-2*(i+.5)/m,a=i*2.39996+seed,q=Math.sqrt(1-y*y),d=[Math.cos(a)*q,y,Math.sin(a)*q],c=[l[0]+d[0]*l[3]*.72,l[1]+d[1]*l[3]*.72*l[4],l[2]+d[2]*l[3]*.72];
      const nr=treN([d[0]+(R()-.5)*1.1,d[1]+(R()-.5)*.9+.25,d[2]+(R()-.5)*1.1]);let u=treN(treX(nr,Math.abs(nr[1])>.9?[1,0,0]:[0,1,0])),v=treX(nr,u);const t=R()*6.28,ct=Math.cos(t),st=Math.sin(t),s=sz*l[3]*(.85+R()*.35);
      K.card(c,u.map((q,k)=>(q*ct+v[k]*st)*s),u.map((q,k)=>(v[k]*ct-q*st)*s),R()<.5?'leafA':'leafB',o,sh);}}}
function treGeos(){if(TRE.geo)return TRE.geo;const G3={};
  if(!TRE.hook){TRE.hook=1;const P=V3.T.InstancedMesh.prototype;P.onBeforeShadow=function(r,o,c,sc,g){if(g&&g.userData.shN)g.setDrawRange(0,typeof filmQ==='function'&&filmQ()>1?g.userData.shN:g.userData.shN1);};P.onAfterShadow=function(r,o,c,sc,g){if(g&&g.userData.shN)g.setDrawRange(0,Infinity);};}
  const lods=(f)=>{const L=[f(0),f(1),f(2)];if(typeof FAST==='object')FAST.geo.set(L[0],L);return L[0];};
  // 숲의 활엽수(예전 G3.pine 자리)
  const cr=[[0,.64,0,.12,.85],[.075,.71,.03,.1,.85],[-.066,.7,-.045,.098,.85],[.01,.82,-.02,.09,.95],[-.02,.57,.062,.085,.8]];
  G3.pine=lods(q=>{const K=treKit();K.stem([0,0,0],[.012,.6,0],.021,.011,q?4:6);if(!q){K.stem([.004,.34,0],[.08,.62,.03],.009,.004,4);K.stem([.006,.4,0],[-.07,.62,-.05],.008,.004,4);}treCrown(K,cr,[54,26,12][q],[.82,1.08,1.5][q],3.1);return K.done();});
  // 숲의 가문비: 층마다 처진 가지 판
  G3.spruce=lods(q=>{const K=treKit(),R=mulberry(91),T=[11,7,4][q],o=[0,.3,0];K.stem([0,0,0],[0,.86,0],.02,.004,q?4:6);
    for(let i=0;i<T;i++){const h=i/(T-1),y=.12+h*.74,r=.21*Math.pow(1-h,.85)+.035,n=Math.max(3,Math.round([7,5,4][q]*(1-h*.45)));for(let j=0;j<n;j++){const a=j/n*6.283+i*1.9+R()*.4,d=[Math.cos(a),0,Math.sin(a)],dr=-.38+h*.75,rr=r*(.85+R()*.3),ax=[d[0]*rr/2,dr*rr/2,d[2]*rr/2],s=rr*[.42,.55,.72][q];
        K.card([0,y,0],[-d[2]*s,(R()-.5)*s*.5,d[0]*s],ax,'fir',o,p=>.52+.5*h+Math.min(.3,Math.hypot(p[0],p[2])*1.3),1);}}
    K.card([0,.8,0],[.035,0,0],[0,.075,0],'fir',o,1.05,1);K.card([0,.8,0],[0,0,.035],[0,.075,0],'fir',o,1.05,1);return K.done();});
  // 덤불
  G3.bush=(()=>{const K=treKit();treCrown(K,[[0,.03,0,.056,.75],[.038,.026,.018,.042,.8],[-.034,.024,-.02,.042,.8]],20,1.0,5.7);return K.done();})();
  // 길가·공원 나무 수관(줄기는 07p가 따로 놓는다)
  G3.leaf=lods(q=>{const K=treKit(),R=mulberry(41),L=[];for(let i=0;i<6;i++){const a=i/5*6.283;L.push(i<5?[Math.cos(a)*1.25*MU,(6.9+R()*1.5)*MU,Math.sin(a)*1.25*MU,(1.55+R()*.35)*MU,.85]:[0,8.9*MU,0,1.75*MU,.9]);}
    if(!q)for(let i=0;i<5;i++){const a=i/5*6.283;K.stem([0,4.6*MU,0],[Math.cos(a)*1.2*MU,7.2*MU,Math.sin(a)*1.2*MU],.11*MU,.04*MU,4);}treCrown(K,L,[72,32,14][q],[.8,1.1,1.55][q],8.3);return K.done();});
  // 풀 포기: 엇갈린 판 셋
  G3.grass=(()=>{const K=treKit(),o=[0,-.12,0];for(let i=0;i<3;i++){const a=i*1.047+.2;K.card([0,0,0],[Math.cos(a)*.02,0,Math.sin(a)*.02],[(i-1)*.004,.017,(i-1)*.003],'grass',o,p=>p[1]>.01?1.05:.55,1);}return K.done();})();
  return TRE.geo=G3;}

/* ---------- 재질 ---------- */
function treMat(m,o){const T=V3.T;o=o||{};m=m||new T.MeshStandardMaterial();m.color.set('#ffffff');m.roughness=.92;m.metalness=0;m.flatShading=false;m.vertexColors=true;m.map=treTex();m.alphaTest=.42;m.side=T.DoubleSide;m.shadowSide=T.DoubleSide;m.envMapIntensity=.35;m.userData.rl3w=1;m.userData.tre=1;
  v3FowMat(m);const f0=m.onBeforeCompile,k0=m.customProgramCacheKey;
  m.onBeforeCompile=function(sh){f0.apply(this,arguments);sh.uniforms.treT=NAT.wT;
    sh.vertexShader='uniform float treT;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
{float ph=dot(instanceMatrix[3].xz,vec2(1.7,2.3)),hh=${o.grass?'position.y*position.y*170.':'max(0.,position.y-.12)'};transformed.x+=(sin(treT*1.25+ph)+.45*sin(treT*3.1+ph*2.+position.y*9.))*hh*.013;transformed.z+=sin(treT*1.05+ph*1.4)*hh*.009;}
#endif`);
    sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>',`vec4 tq=texture2D(map,vMapUv);vec2 td=fwidth(vMapUv)*${TRE.sz.toFixed(1)};tq.a*=1.+.28*max(0.,log2(max(td.x,td.y)+1e-4));bool tb=vMapUv.x>.5&&vMapUv.x<.75&&vMapUv.y>.5;diffuseColor.a=tb?1.:tq.a;`)
     .replace('#include <color_fragment>',`if(tb)diffuseColor.rgb=vec3(.33,.27,.21)*tq.rgb*1.5;else diffuseColor.rgb*=vColor*tq.rgb*2.05;`)
     .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(vNormal);if(!(dot(normal,normal)>.1))normal=vec3(0.,1.,0.);')
     .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
#if NUM_DIR_LIGHTS>0
if(!tb){float bk=max(0.,-dot(normal,directionalLights[0].direction));reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.,.95,.55)*directionalLights[0].color*bk*.075;}
#endif`);};
  m.customProgramCacheKey=function(){return (k0?k0.call(this):'')+'tre'+(o.grass?1:0);};m.needsUpdate=true;return m;}

/* ---------- 끼워 넣기 ---------- */
{const _g=natGeos;natGeos=function(){const G3=_g.apply(this,arguments);if(!G3.tre&&treOn()){G3.tre=1;try{const t=treGeos();for(const k of ['pine','spruce','bush'])G3[k]=t[k];}catch(e){console.warn('tree',e);}}return G3;};
 const _m=natMats;natMats=function(){const M=_m.apply(this,arguments);if(!M.tre&&treOn()&&natGeos().tre){M.tre=1;M.tree=treMat();M.bush=treMat();}return M;};
 const _p=rl3PropGeos;rl3PropGeos=function(){const P=_p.apply(this,arguments);if(!P.tre&&treOn()){P.tre=1;P.leaf=treGeos().leaf;}return P;};
 const _b=v3BuildProps;v3BuildProps=function(){try{const pm=v3PropMats();if(treOn()&&!pm.leaf.userData.tre)treMat(pm.leaf);}catch(e){console.warn('tree',e);}return _b.apply(this,arguments);};}

/* ---------- 풀: 카메라 둘레 풀밭 ---------- */
const GRS={max:16000,R:8,per:95};
function treGrass(){const s=V3.cs,on=treOn()&&typeof filmQ==='function'&&filmQ()>0&&s&&s.d<15&&!(typeof campPlain==='function'&&campPlain())&&G.map;let o=TRE.grass;if(!on){if(o)o.visible=false;return;}
  const T=V3.T;if(!o){const m=treMat(null,{grass:1});m.roughness=1;o=TRE.grass=new T.InstancedMesh(treGeos().grass,m,GRS.max);o.frustumCulled=false;o.castShadow=false;o.receiveShadow=true;o.raycast=()=>{};o.count=0;o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(GRS.max*3),3);o.userData.keepGeo=o.userData.keepMat=1;o.name='grass';}
  if(o.parent!==V3.scene)V3.scene.add(o);o.visible=true;
  // 카메라 앞쪽으로 치우친 원. 두 칸 움직일 때마다 다시 심는다(자리는 칸마다 정해져 있어 튀지 않는다)
  const f=Math.min(4,s.d*.25),cx=Math.round((s.x-Math.sin(s.yaw||0)*f*0)/2)*2,cz=Math.round(s.z/2)*2,k=[cx,cz,G.seed,N,natCl()].join();if(k===TRE.gk&&TRE.gm===G.map)return;TRE.gk=k;TRE.gm=G.map;
  const M4=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),v=new T.Vector3(),sc=new T.Vector3(),c=new T.Color(),pal=(NAT_PAL[natCl()]||NAT_PAL.temp),cl=natCl(),GC=cl==='winter'?['#aab0a4','#8f957f']:cl==='desert'?['#8f8455','#7d7648']:cl==='autumn'?['#7d7c46','#94833f','#666d3c']:['#5f7038','#6f7a40','#83814a'];
  let n=0;const RR=GRS.R;for(let r=cz-RR;r<=cz+RR;r++)for(let q=cx-RR;q<=cx+RR;q++){if(!inb(r,q)||(r-cz)**2+(q-cx)**2>RR*RR)continue;const x=G.map[r][q];if(x.t!=='park'||x.sq||x.field||x.lot||x.gas||x.dirt||x.crop)continue;
    const kk=key(r,q),m=Math.round(GRS.per*(x.mead?1.4:x.wild?.7:x.yard?.8:1));for(let i=0;i<m&&n<GRS.max;i++){const a=v3Hash(kk,3000+i*3),b=v3Hash(kk,3001+i*3),h=v3Hash(kk,3002+i*3),pt=v3Hash(kk>>1,3900+(a*3|0)*3+(b*3|0));if(pt<.22)continue;   // 군데군데 빈 땅
      E.set((h-.5)*.3,h*39,(a-.5)*.3);v.set(q+a,0,r+b);const z=.55+h*.75;sc.set(z,z*(.7+pt*.7),z);M4.compose(v,Q.setFromEuler(E),sc);o.setMatrixAt(n,M4);c.set(GC[(h*GC.length*7|0)%GC.length]).multiplyScalar(.75+.5*b);o.instanceColor.setXYZ(n,c.r,c.g,c.b);n++;}}
  o.count=n;o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true;}
{const _e=v3EnvFrame;v3EnvFrame=function(){const r=_e.apply(this,arguments);if(G&&V3.on)try{treGrass();}catch(e){if(!TRE.ge){TRE.ge=1;console.warn('grass',e);}}return r;};}
