/* ===================== 성능: 뼈대 병사(07s1b-rig)를 묶어 그리기 =====================
   병사마다 뼈 16개의 행렬(3x4)을 그림 한 장(가로 48점 × 병사 수)에 적고, 차림·재질이 같은 병사는 한 번에 그린다.
   예전에는 병사 한 명이 다섯 덩어리였다. 이제 한 덩어리라 그리기 호출이 줄고, 살갗은 그래픽카드가 구부린다. */
const RIGD={tex:null,H:0,u:{rigT:{value:null}},grp:new Map(),root:null,mat:new Map(),last:0};
const RIG_GLSL='attribute vec3 rbn;attribute float rsl;uniform highp sampler2D rigT;\nmat4 rigB(float b){int y=int(rsl+.5),x=int(b+.5)*3;return transpose(mat4(texelFetch(rigT,ivec2(x,y),0),texelFetch(rigT,ivec2(x+1,y),0),texelFetch(rigT,ivec2(x+2,y),0),vec4(0.,0.,0.,1.)));}\nmat4 rigM(){mat4 a=rigB(rbn.x);return rbn.z>.002?a*(1.-rbn.z)+rigB(rbn.y)*rbn.z:a;}\n';
function rigPatch(m,depth){const f0=m.onBeforeCompile,k0=m.customProgramCacheKey;m.onBeforeCompile=function(sh,r){if(f0)f0.call(this,sh,r);sh.uniforms.rigT=RIGD.u.rigT;let v=RIG_GLSL+sh.vertexShader;
  if(depth)v=v.replace('#include <begin_vertex>','vec3 transformed=(rigM()*vec4(position,1.)).xyz;');
  else v=v.replace('#include <beginnormal_vertex>','mat4 rgM=rigM();vec3 objectNormal=mat3(rgM)*normal;').replace('#include <begin_vertex>','vec3 transformed=(rgM*vec4(position,1.)).xyz;');
  sh.vertexShader=v;if(!depth){
    // 천의 잔주름: 몸에 붙은 좌표로 결을 살짝 흔든다
    sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n#ifdef USE_MAP\n{vec2 q=vMapUv*vec2(9.,5.);float h=sin(q.y*3.1+sin(q.x*2.3+q.y)*1.7)*.5+sin(q.x*5.3-q.y*4.1+sin(q.y*3.7)*1.3)*.5;vec2 d=vec2(dFdx(h),dFdy(h));vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition),r1=cross(py,normal),r2=cross(normal,px);float dt=dot(px,r1);normal=normalize(abs(dt)*normal-.0011*(.35+vCamo)*sign(dt)*(d.x*r1+d.y*r2));}\n#endif');}};
  m.customProgramCacheKey=function(){return (k0?k0.call(this):'')+(depth?'rigd':'rig');};return m;}
function rigMat(n,dead){const k=n+(isRok(n)?'r':'')+(dead?'d':'');let m=RIGD.mat.get(k);if(m)return m;const b=solMat(n,dead);m=solShader(new V3.T.MeshStandardMaterial({vertexColors:true,roughness:.88,map:b.map,color:b.color}));m.userData.embN=n;rigPatch(m,false);RIGD.mat.set(k,m);return m;}
function rigDepth(){return RIGD.dm||(RIGD.dm=rigPatch(new V3.T.MeshDepthMaterial({depthPacking:V3.T.RGBADepthPacking}),true));}
function rigGeo(R,hi){R.rg=R.rg||{};const k=hi?'hi':'lo';if(R.rg[k])return R.rg[k];return R.rg[k]=rigBuild(R.s,hi);}
function rigGroup(R,hi,dead){const k=(R.rid||(R.rid=RIGD.n=(RIGD.n||0)+1))+(hi?'h':'l')+(dead?'d':'');let g=RIGD.grp.get(k);if(!g){g={R,hi,dead,im:null,cap:0,L:[]};RIGD.grp.set(k,g);}return g;}
function rigEnsure(g,need){if(g.im&&g.cap>=need)return;const T=V3.T;let cap=Math.max(8,g.cap||8);while(cap<need)cap*=2;if(g.im){RIGD.root.remove(g.im);g.im.geometry.dispose();g.im.dispose();}
  const b=rigGeo(g.R,g.hi),geo=new T.BufferGeometry();for(const k in b.attributes)geo.setAttribute(k,b.attributes[k]);geo.setIndex(b.index);geo.boundingSphere=b.boundingSphere;const sl=new T.InstancedBufferAttribute(new Float32Array(cap),1);sl.setUsage(T.DynamicDrawUsage);geo.setAttribute('rsl',sl);
  const im=new T.InstancedMesh(geo,rigMat(g.R.n,g.dead),cap);im.customDepthMaterial=rigDepth();im.castShadow=true;im.receiveShadow=true;im.frustumCulled=false;im.instanceMatrix.setUsage(T.DynamicDrawUsage);im.userData.keepGeo=1;im.userData.keepMat=1;im.raycast=()=>{};RIGD.root.add(im);g.im=im;g.cap=cap;g.sl=sl;}
function rigTexFit(n){if(RIGD.tex&&RIGD.H>=n)return;const T=V3.T;let h=Math.max(64,RIGD.H);while(h<n)h*=2;if(RIGD.tex)RIGD.tex.dispose();const t=new T.DataTexture(new Float32Array(RIG.NB*3*h*4),RIG.NB*3,h,T.RGBAFormat,T.FloatType);t.minFilter=t.magFilter=T.NearestFilter;t.generateMipmaps=false;RIGD.tex=t;RIGD.H=h;RIGD.u.rigT.value=t;}
function rigGather(scene){const T=V3.T;if(!RIGD.root){RIGD.root=new T.Group();RIGD.root.name='rig';RIGD.root.matrixAutoUpdate=false;}if(RIGD.root.parent!==scene)scene.add(RIGD.root);
  const now=performance.now(),dt=Math.min(.1,Math.max(0,(now-RIGD.last)/1000));RIGD.last=now;const on=INST.on&&rigOn(),cs=V3.cs,near=cs?cs.d<RIG.lod:true;
  for(const g of RIGD.grp.values())g.L.length=0;let n=0;const sp=INST.sp,fr=INST.fr;
  if(on)for(const f of RIG.set){const g=f.userData.rig;if(!g){RIG.set.delete(f);continue;}let o=f,vis=true;while(o.parent){if(!o.visible)vis=false;o=o.parent;}if(!o.visible)vis=false;
    if(o!==scene){g.lost=(g.lost||0)+1;if(g.lost>300)RIG.set.delete(f);continue;}g.lost=0;
    if(g.dead&&!g.done){if(g.yw!=null){f.rotation.y=g.yw-(f.parent?f.parent.rotation.y:0);g.yw=null;f.updateMatrixWorld(true);}rigFall(g,G&&G.paused?0:Math.min(.1,(now-g.last)/1000)*Math.max(1,G&&G.spd||1));g.last=now;}
    if(!vis)continue;sp.center.setFromMatrixPosition(f.matrixWorld);if(!fr.intersectsSphere(sp))continue;
    const gr=rigGroup(g.R,near,g.dead?1:0);gr.L.push(f);n++;}
  if(n){rigTexFit(n);const d=RIGD.tex.image.data,W=RIG.NB*12;let row=0;for(const g of RIGD.grp.values()){if(!g.L.length)continue;rigEnsure(g,g.L.length);let i=0;for(const f of g.L){d.set(f.userData.rig.B,row*W);g.sl.array[i]=row++;const w=instPad(f,f.matrixWorld);g.im.setMatrixAt(i++,f.matrixWorld);f.matrixWorld.elements[15]=w;}g.sl.needsUpdate=true;g.im.instanceMatrix.needsUpdate=true;}RIGD.tex.needsUpdate=true;}
  for(const g of RIGD.grp.values())if(g.im){g.im.count=g.L.length;g.im.visible=g.L.length>0;}}
{const _g=instGather;instGather=function(scene,cam){const r=_g.apply(this,arguments);try{rigGather(scene);}catch(e){RIG.off=true;console.error('rig',e);for(const f of [...RIG.set])if(f.userData.tor)rigDrop(f);if(RIGD.root)RIGD.root.visible=false;}return r;};}
