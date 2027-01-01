/* ===================== 3D: 사진 재질 =====================
   그래픽 1단계. 코드로 찍던 얼룩무늬 위에 실제 표면 사진(색·요철·거칠기)을 입힌다. 재질은 tex/ 폴더(Poly Haven, CC0).
   - 색은 예전 그림(차선·얼룩·그을음·계절 색)을 바탕으로 두고 사진의 결만 곱한다. 풀밭·흙은 사진 색을 더 섞는다.
   - 8가지 재질을 층이 있는 그림 한 장(512×512×8)으로 묶어 바인딩 두 개로 끝낸다. 한 점에서 실제로 읽는 층은 보통 하나다.
   - 어느 칸이 무슨 땅인지는 작은 그림(칸마다 4×4)에 적어 두고 경계에서 자연스럽게 섞는다.
   - 게임이 시작된 뒤 뒤에서 받는다. 못 받거나 저사양이면 예전 그대로 그린다.
   화면만 바꾼다. */
const TXR={off:0,S:512,L:['asphalt','conc','grass','dirt','debris','plaster','wall','metal'],url:['tex/surf-c.webp','tex/surf-n.webp'],R:4,st:0,u:{txC:{value:null},txN:{value:null},txS:{value:null},txK:{value:0},txQ:{value:1},txM:{value:null}}};
const TXR_GLSL=`uniform mediump sampler2DArray txC,txN;uniform float txK,txQ;uniform vec3 txM[8];
vec3 txGN=vec3(0.);float txGR=-1.;
float txH(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float txV(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(txH(i),txH(i+vec2(1.,0.)),f.x),mix(txH(i+vec2(0.,1.)),txH(i+vec2(1.,1.)),f.x),f.y);}
// 같은 무늬가 바둑판처럼 되풀이되어 보이지 않게, 돌린 다른 크기의 결과 얼룩지게 섞는다
// 멀어서 한 점에 무늬가 통째로 들어가는 곳은 평균색이라 읽지 않는다. 가벼운 단계(txQ 1)는 한 번만 읽는다
void txL(int l,vec2 uv,vec2 dx,vec2 dy,float mixn,out vec3 c,out vec3 n){float L=float(l),far=max(dot(dx,dx),dot(dy,dy));c=txM[l];n=vec3(0.,0.,.73);if(far>.09)return;float k=1.-smoothstep(.02,.09,far);
  vec3 a=textureGrad(txC,vec3(uv,L),dx,dy).rgb;if(txQ>1.5&&far<.002){const mat2 q=mat2(.6,.8,-.8,.6);a=mix(a,textureGrad(txC,vec3(q*uv*.41+.37,L),q*dx*.41,q*dy*.41).rgb,mixn);}c=mix(c,a,k);
  if(far<(txQ>1.5?.004:.0012)){vec3 m=textureGrad(txN,vec3(uv,L),dx,dy).rgb;m.xy=m.xy*2.-1.;n=mix(n,m,1.-smoothstep(.001,.004,far));}}
`;
function txSplat(){if(!G||!G.map||!V3.T)return;const T=V3.T,R=TXR.R,M=N*R,d=new Uint8Array(M*M*4);
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){const x=G.map[r][c],t=x.t;let w;   // [아스팔트, 콘크리트, 풀, 흙], 나머지는 잔해
    if(t==='road')w=x.dirt||x.rural?[60,0,0,195]:x.al?[90,165,0,0]:[255,0,0,0];else if(t==='plaza')w=x.lot?[255,0,0,0]:x.field||x.fy?[0,30,0,225]:[0,255,0,0];else if(t==='park')w=x.crop||x.dirt?[0,0,40,215]:x.sq?[0,255,0,0]:[0,0,255,0];
    else if(t==='bldg')w=[0,90,60,60];else if(t==='water')w=[0,0,0,255];else w=[0,40,0,40];
    for(let i=0;i<R;i++)for(let j=0;j<R;j++)d.set(w,((r*R+i)*M+c*R+j)*4);}
  const o=TXR.u.txS.value;const tx=new T.DataTexture(d,M,M,T.RGBAFormat);tx.magFilter=tx.minFilter=T.LinearFilter;tx.needsUpdate=true;TXR.u.txS.value=tx;if(o)o.dispose();}
/* 가벼운 단계(filmQ 0)에서는 사진 재질 코드를 셰이더에 넣지 않는다. 단계가 바뀌면 재질을 다시 짠다 */
const txQ0=()=>!(typeof filmQ==='function'&&filmQ()>0);
function txReg(m){(TXR.ms||(TXR.ms=new Set())).add(m);}
/* 땅 */
function txTerr(){const m=V3.M&&V3.M.terr;if(!m||m.userData.txr)return;m.userData.txr=1;const f0=m.onBeforeCompile,k0=m.customProgramCacheKey;
  txReg(m);m.onBeforeCompile=function(sh){f0.apply(this,arguments);if(txQ0())return;Object.assign(sh.uniforms,TXR.u);
    sh.fragmentShader='uniform sampler2D txS;uniform float txKq;\n'.replace('uniform float txKq;','')+TXR_GLSL+sh.fragmentShader.replace('#include <map_fragment>',`
  vec4 spl=texture2D(txS,vFowW/fowN);float tsoft=txK*clamp(spl.b+spl.a,0.,1.);
  diffuseColor*=texture2D(map,vMapUv,2.6*tsoft);
  if(txK>0.){vec2 wp=vFowW,dx=dFdx(wp),dy=dFdy(wp);float a=txV(wp*.9),b=txV(wp*2.7+9.),e=txQ>1.5?txV(wp*9.):b;float w[5];w[0]=spl.r;w[1]=spl.g;w[2]=spl.b;w[3]=spl.a;w[4]=max(0.,1.-spl.r-spl.g-spl.b-spl.a);
    // 풀밭은 군데군데 흙이 드러난다
    float bare=smoothstep(.58,.8,a*.62+b*.38)*w[2]*.85;w[3]+=bare;w[2]-=bare;
    float s=0.;for(int i=0;i<5;i++){w[i]=smoothstep(.18+.3*(e-.5),.62+.3*(e-.5),w[i]);s+=w[i];}s=max(s,.001);
    vec3 col=vec3(0.),nn=vec3(0.);float sm=0.;
    const float sc[5]=float[5](1.35,1.15,1.7,1.5,1.7);
    for(int i=0;i<5;i++){float k=w[i]/s;if(k<.02)continue;vec3 c,n;txL(i,wp*sc[i],dx*sc[i],dy*sc[i],.25+.5*b,c,n);vec3 rt=c/txM[i];float so=i==2||i==3?1.:0.;
      // 풀·흙: 사진 색을 섞는다(그림 색의 밝기와 계절 색은 지킨다)
      vec3 base=diffuseColor.rgb;if(i==2)base=mix(base,c*dot(base,vec3(.4))/max(.02,dot(txM[2],vec3(.4)))*vec3(1.,1.02,.9),.5);if(i==3){float lu=dot(base,vec3(.33));base=mix(base,txM[3]*(.55+lu*2.4),.72*(1.-spl.a*.35));}
      col+=k*base*mix(vec3(1.),rt,i==2?.75:i==0?.9:.85);nn+=k*n;}
    diffuseColor.rgb=mix(diffuseColor.rgb,col*(.86+.28*a),txK);txGN=vec3(nn.x,0.,-nn.y)*txK*1.1;txGR=nn.z;}
#define TXDONE`)
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nif(txK>0.)normal=normalize(vNormal+(viewMatrix*vec4(txGN,0.)).xyz);')
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nif(txGR>=0.)roughnessFactor*=clamp(.45+txGR*.75,.3,1.15);');};
  m.customProgramCacheKey=function(){return (k0?k0.call(this):'')+(txQ0()?'':'txT');};m.needsUpdate=true;}
/* 벽·지붕·콘크리트: 면이 바라보는 쪽에 맞춰 세계 좌표로 입힌다. 창유리(어두운 곳)는 그대로 둔다 */
function txWall(m,l,sc,k,lr){if(!m||m.userData.txr||!m.onBeforeCompile)return;m.userData.txr=1;const f0=m.onBeforeCompile,k0=m.customProgramCacheKey,key='txW'+[l,sc,k,lr].join();
  txReg(m);m.onBeforeCompile=function(sh){f0.apply(this,arguments);if(txQ0()||!sh.fragmentShader.includes('vFilmY'))return;Object.assign(sh.uniforms,TXR.u);
    sh.fragmentShader=TXR_GLSL+sh.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
  if(txK>0.){vec3 wp=vec3(vFowW.x,vFilmY,vFowW.y),dx=dFdx(wp),dy=dFdy(wp),fn=normalize(cross(dx,dy)+1e-9);vec3 af=abs(fn);int ly=af.y>.6?${lr??l}:${l};bool tp=af.y>.6,sx=af.x>af.z;
    vec2 uv=tp?wp.xz:sx?wp.zy:wp.xy,ux=tp?dx.xz:sx?dx.zy:dx.xy,uy=tp?dy.xz:sx?dy.zy:dy.xy;float s=${sc.toFixed(3)};vec3 c,n;float v=txQ>1.5?txV(uv*1.3):.5;txL(ly,uv*s,ux*s,uy*s,.2+.5*v,c,n);
    float lu=dot(diffuseColor.rgb,vec3(.33)),kk=txK*${k.toFixed(3)}*smoothstep(.02,.09,lu);diffuseColor.rgb*=mix(vec3(1.),c/txM[ly],kk);
    // 벽 아래쪽은 흙먼지가 튀어 어둡다
    if(!tp)diffuseColor.rgb*=mix(1.,.72+.28*smoothstep(.0,.5,vFilmY+.25*(v-.5)),txK);
    txGN=tp?vec3(n.x,0.,-n.y):sx?vec3(0.,n.y,n.x):vec3(n.x,n.y,0.);txGN*=kk;roughnessFactor*=mix(1.,clamp(.45+n.z*.75,.3,1.15),kk);}`)
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nif(txK>0.)normal=normalize(normal+(viewMatrix*vec4(txGN,0.)).xyz*.9);');};
  m.customProgramCacheKey=function(){return (k0?k0.call(this):'')+(txQ0()?'':key);};m.needsUpdate=true;}
function txWalls(){const M=V3.M;if(!M)return;if(Array.isArray(M.walls))[[6,1.1,.8,1],[7,1.6,.25,1],[5,1.2,.75,1],[7,1.3,.6,1]].forEach((a,i)=>txWall(M.walls[i],...a));else txWall(M.wall,6,1.1,.8,1);
  txWall(M.roof,6,1.2,.85,1);txWall(M.rubble,4,2.2,.95);txWall(M.conc,1,1.6,.85);if(typeof GRADE==='object'&&GRADE.pmat)txWall(GRADE.pmat.deb,4,3,.9);}

/* 받기: 색과 요철 두 장. 층마다 잘라 쌓는다 */
async function txLoad(){if(TXR.st||TXR.off||typeof fetch!=='function'||typeof createImageBitmap!=='function')return;TXR.st=1;const T=V3.T,S=TXR.S,L=TXR.L.length;
  try{const im=await Promise.all(TXR.url.map(async u=>{const r=await fetch(u);if(!r.ok)throw new Error(u+' '+r.status);return createImageBitmap(await r.blob(),{premultiplyAlpha:'none',colorSpaceConversion:'none'});}));
    const mk=(b,srgb)=>{const cv=document.createElement('canvas');cv.width=S;cv.height=S*L;const g=cv.getContext('2d',{willReadFrequently:true});g.drawImage(b,0,0,S,S*L);const d=g.getImageData(0,0,S,S*L).data;
      const t=new T.DataArrayTexture(new Uint8Array(d.buffer),S,S,L);t.format=T.RGBAFormat;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=Math.min(filmQ()>1?8:2,V3.ren.capabilities.getMaxAnisotropy());if(srgb)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return [t,d];};
    const [c,d]=mk(im[0],1),[n]=mk(im[1],0);const lin=v=>v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4);
    TXR.u.txM.value=TXR.L.map((_,l)=>{const s=[0,0,0];let k=0;for(let i=l*S*S*4;i<(l+1)*S*S*4;i+=4*97){for(let e=0;e<3;e++)s[e]+=lin(d[i+e]/255);k++;}return new T.Vector3(...s.map(v=>Math.max(.01,v/k)));});
    for(const b of im)b.close&&b.close();TXR.u.txC.value.dispose();TXR.u.txN.value.dispose();TXR.u.txC.value=c;TXR.u.txN.value=n;TXR.st=2;
  }catch(e){TXR.st=-1;}}
function txInit(){const T=V3.T;if(TXR.u.txC.value)return;const one=()=>{const t=new T.DataArrayTexture(new Uint8Array(4*8).fill(128),1,1,8);t.needsUpdate=true;return t;};TXR.u.txC.value=one();TXR.u.txN.value=one();TXR.u.txM.value=TXR.L.map(()=>new T.Vector3(.2,.2,.2));}
const txOn=()=>!TXR.off&&typeof document!=='undefined'&&V3.ren&&V3.ren.capabilities&&V3.ren.capabilities.isWebGL2!==false;
{const _i=v3Init;v3Init=function(){const r=_i.apply(this,arguments);try{if(txOn()){txInit();txWalls();}}catch(e){console.warn('tex',e);}return r;};
 const _w=v3BuildWorld;v3BuildWorld=function(){const r=_w.apply(this,arguments);try{if(txOn()){txInit();txTerr();txLoad();}}catch(e){console.warn('tex',e);}return r;};
 const _c=v3BuildCity;v3BuildCity=function(){const r=_c.apply(this,arguments);try{if(txOn()){txSplat();txWalls();}}catch(e){console.warn('tex',e);}return r;};
 const _e=v3EnvFrame;v3EnvFrame=function(){const r=_e.apply(this,arguments);const q0=txQ0();if(TXR.q0!==q0){TXR.q0=q0;if(TXR.ms)for(const m of TXR.ms)m.needsUpdate=true;}TXR.u.txK.value=TXR.st===2&&typeof filmQ==='function'&&filmQ()>0?1:0;TXR.u.txQ.value=typeof filmQ==='function'?filmQ():1;return r;};}
