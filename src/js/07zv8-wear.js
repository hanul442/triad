/* ===================== 차량: 틈새 그늘·흙·녹·벗겨진 쇠 =====================
   그래픽 2단계. 모양은 07zv·07zv7 그대로 두고 표면과 바퀴를 실제 장비처럼 만든다.
   - 틈새 그늘: 차종마다 형상을 20cm 칸 격자에 찍어 흐린 것을 3D 그림 한 장에 모아 두고, 픽셀마다 바깥쪽 두 점을 읽는다.
     포탑 밑·바퀴 사이·짐 틈이 저절로 어두워진다. 면 수는 늘지 않는다.
   - 사진 쇠 결(07zzq의 재질 묶음)로 잔흠집과 요철, 모서리 칠 벗겨짐과 그 둘레의 녹, 틈에 낀 흙, 아래쪽에 튄 진흙, 흘러내린 녹물.
   - 타이어: 트레드 돌기와 접시꼴 휠, 보기륜은 고무 테를 두른 접시꼴.
   저사양 모드와 WebGL1에서는 예전 그대로다. 규칙과 상관없다. */
const VXW={off:0,X:64,Y:24,Z:24,n:24,cs:.2,tile:new Map(),data:null,tex:{value:null},on:{value:0}};
const vxwOn=()=>!VXW.off&&!VX7.off&&typeof document!=='undefined'&&rl3On()&&V3.ren&&V3.ren.capabilities&&V3.ren.capabilities.isWebGL2!==false;
function vxwTex(){if(VXW.tex.value)return;const T=V3.T,W=VXW;W.data=new Uint8Array(W.X*W.Y*W.Z*W.n);const t=new T.Data3DTexture(W.data,W.X,W.Y,W.Z*W.n);t.format=T.RedFormat;t.type=T.UnsignedByteType;t.minFilter=t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=t.wrapR=T.ClampToEdgeWrapping;t.unpackAlignment=1;t.needsUpdate=true;W.tex.value=t;}
/* 형상 묶음 → 격자에 찍고(삼각형 표본) 흐려서 tile번 자리에 적는다 */
function vxwBake(root,tile){const W=VXW,{X,Y,Z}=W,n=X*Y*Z,A=new Float32Array(n),c=W.cs*MU;
  root.traverse(o=>{const g=o.isMesh&&o.geometry,a=g&&g.attributes.aV;if(!a||o.userData.mk==='glass')return;const p=a.array;
    for(let i=0;i<p.length;i+=9){const e=Math.max(Math.hypot(p[i+3]-p[i],p[i+4]-p[i+1],p[i+5]-p[i+2]),Math.hypot(p[i+6]-p[i],p[i+7]-p[i+1],p[i+8]-p[i+2]),Math.hypot(p[i+6]-p[i+3],p[i+7]-p[i+4],p[i+8]-p[i+5])),m=Math.min(60,Math.max(1,Math.ceil(e/c*1.5)));
      for(let u=0;u<=m;u++)for(let v=0;v<=m-u;v++){const s=u/m,t=v/m,q=1-s-t;const x=Math.floor((p[i]*q+p[i+3]*s+p[i+6]*t)/c+X/2),y=Math.floor((p[i+1]*q+p[i+4]*s+p[i+7]*t)/c),z=Math.floor((p[i+2]*q+p[i+5]*s+p[i+8]*t)/c+Z/2);if(x>0&&y>=0&&z>0&&x<X-1&&y<Y-1&&z<Z-1)A[(z*Y+y)*X+x]=1;}}});
  let S=A,D=new Float32Array(n);for(let pass=0;pass<2;pass++)for(const [d,L] of [[1,X],[X,Y],[X*Y,Z]]){for(let i=0;i<n;i++){const k=(i/d|0)%L;D[i]=S[i]*.5+(k?S[i-d]:0)*.25+(k<L-1?S[i+d]:0)*.25;}[S,D]=[D,S];}
  const o=tile*n;for(let i=0;i<n;i++)W.data[o+i]=Math.min(255,S[i]*255);W.tex.value.needsUpdate=true;}
{const _b=vxBake;vxBake=function(root,n){const r=_b.apply(this,arguments);if(!vxwOn())return r;try{vxwTex();const t=VXW.nx=(VXW.nx||0);if(t>=VXW.n)return r;VXW.nx++;vxwBake(r,t);
  r.traverse(o=>{if(!o.isMesh||!o.geometry.attributes.aV)return;const c=o.geometry.attributes.position.count,a=new Float32Array(c).fill(t+1);o.geometry.setAttribute('aTl',new V3.T.BufferAttribute(a,1));});}catch(e){console.warn('vxw',e);}return r;};}
/* 타이어 돌기, 접시꼴 휠 */
function vxwTire(r,w){const g=vx7Tire(r,w,32),p=g.attributes.position,nn=g.attributes.normal;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),R=Math.hypot(x,z);if(R<r*.93)continue;const a=Math.round((Math.atan2(z,x)+Math.PI)/(2*Math.PI)*32)%32,up=p.getY(i)>0?0:1;if((a+up)%2){const k=.945;p.setX(i,x*k);p.setZ(i,z*k);nn.setXYZ(i,nn.getX(i)*.8,nn.getY(i)+.3*(up?-1:1),nn.getZ(i)*.8);}}return g;}
function vxwDish(r,w){const T=V3.T,P=[],h=w/2;for(const [a,b] of [[.001,.55],[.2,.6],[.3,.5],[.42,.12],[.72,.3],[.9,.86],[1,1],[1,-1],[.9,-.86],[.72,-.3],[.42,-.12],[.3,-.5],[.2,-.6],[.001,-.55]])P.push(new T.Vector2(r*a,h*b));return new T.LatheGeometry(P.reverse(),16);}
{const _k=vxKit;vxKit=function(){const K=_k.apply(this,arguments);if(!vxwOn())return K;const m=K.m,Cz0=K.Cz;
  K.Cz=(r,w,x,y,z,k,par,seg)=>{const o=Cz0(r,w,x,y,z,k,par,seg);if(k==='tire'&&r>=.3){o.geometry.dispose();o.geometry=vxwTire(r*m,w*m);}
    else if(k==='hub'&&r>=.24&&w>=.25){o.geometry.dispose();o.geometry=vxwDish(r*.84*m,w*m);Cz0(r,w*.8,x,y,z,'rubber',par,18);}return o;};
  K.wheel=(r,w,x,y,z,par,big)=>{const s=Math.sign(z)||1;K.Cz(r,w,x,y,z,'tire',par,12);const o=Cz0(r*.62,w*.72,x,y,z+s*w*.14,'hub',par,12);o.geometry.dispose();o.geometry=vxwDish(r*.62*m,w*.72*m);Cz0(r*.58,w*.2,x,y,z,'dark',par,12);
    for(let i=0;i<6;i++){const a=i/6*6.283;Cz0(r*.045,w*.1,x+Math.cos(a)*r*.27,y+Math.sin(a)*r*.27,z+s*w*.24,'steel',par,5);}};
  return K;};}
const VXW_GLSL=`uniform mediump sampler3D vwT;uniform float vwOn;varying float vTl;
float vwO(vec3 p){vec3 g=p*${(12/.2).toFixed(1)}+vec3(32.,0.,12.);g.z=clamp(g.z,.5,23.5);return texture(vwT,vec3(g.x/64.,g.y/24.,(g.z+(vTl-1.)*24.)/576.)).r;}
float vwAo=1.;float vwBr=0.;
`;
{const _m=vxMat;vxMat=function(key,o){const had=VX.mats.has(key),m=_m(key,o);if(had||m._vxw||typeof document==='undefined')return m;m._vxw=1;const f0=m.onBeforeCompile,tire=key==='vc';
  m.onBeforeCompile=function(sh,ren){f0.call(this,sh,ren);if(!vxwOn())return;vxwTex();const tx=typeof txOn==='function'&&txOn();if(tx&&!TXR.u.txC.value)txInit();
    sh.uniforms.vwT=VXW.tex;if(tx)Object.assign(sh.uniforms,TXR.u);
    sh.vertexShader='attribute float aTl;\nvarying float vTl;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvTl=aTl;');
    sh.fragmentShader=(tx?TXR_GLSL:'')+VXW_GLSL.replace('uniform float vwOn;','')+sh.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
  if(vTl>.5){vec3 mV=vV*12.,an=abs(vON);vec3 vn=normalize(vON);
   float o1=vwO(vV+vn*${(.34/12).toFixed(5)}),o2=vwO(vV+vn*${(.75/12).toFixed(5)});float oc=clamp(o1*1.25+o2*.9-.16,0.,1.);
   float gnd=(1.-smoothstep(.0,1.3,mV.y))*(.35+.65*smoothstep(.1,-.6,vn.y));vwAo=clamp(1.-oc*1.15,.16,1.)*(1.-.5*gnd);
   float n1=vxN(mV*2.3+4.),n2=vxN(mV*9.),n3=vxN(mV*31.);
   float body=uK;
   ${tx?`// 사진 쇠 결: 세 축 가운데 많이 바라보는 쪽 하나
   if(txK>0.){vec2 uv=an.y>.6?mV.xz:an.x>an.z?mV.zy:mV.xy,dx=dFdx(uv),dy=dFdy(uv);vec3 c,nn;txL(7,uv*.62,dx*.62,dy*.62,.4,c,nn);float gr=dot(c,vec3(.33))/max(.02,dot(txM[7],vec3(.33)));diffuseColor.rgb*=mix(1.,clamp(gr,.45,1.6),.38*uDK);roughnessFactor*=clamp(.6+nn.z*.55,.5,1.2);
     txGN=an.y>.6?vec3(nn.x,0.,-nn.y):an.x>an.z?vec3(0.,nn.y,nn.x):vec3(nn.x,nn.y,0.);}`:''}
   // 틈에 낀 흙먼지와 아래쪽에 튄 진흙
   float side=1.-smoothstep(.45,.75,an.y);
   float mud=(1.-smoothstep(.25,1.15+n1*.7,mV.y))*smoothstep(.34,.62,n2*.55+n3*.25+.3*n1);
   vec3 mc=uDust*(.42+.35*n2);${tire?'float rb=1.-smoothstep(.03,.06,dot(vColor,vec3(.33)));':'float rb=0.;'}
   diffuseColor.rgb=mix(diffuseColor.rgb,mc,clamp(mud*.8+oc*.35*n1,0.,.85)*min(1.,uDK)*(1.-rb*.55));
   ${tire?'diffuseColor.rgb=mix(diffuseColor.rgb,vColor*(.8+.9*n2),rb*.62);':''}
   roughnessFactor=mix(roughnessFactor,1.,clamp(mud,0.,1.)*.8);
   // 모서리와 밟는 윗면: 칠이 벗겨져 쇠가 드러나고 그 둘레에 녹이 슨다
   float ax=max(an.x,max(an.y,an.z)),ed=smoothstep(.99,.82,ax)*(1.-smoothstep(.0,.35,oc));
   float w=ed*.42+n3*.36+n2*.34+smoothstep(.9,1.,vn.y)*.06;float rs=smoothstep(.62,.72,w)*body,mt=smoothstep(.72,.8,w)*body;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.075,.035)*(.7+.8*n3),rs*.6);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.3,.29,.27),mt*.75);roughnessFactor=mix(roughnessFactor,.38,mt*.8);
   // 흘러내린 녹물·빗물
   float st=vxN(vec3(mV.x*7.,mV.y*.5,mV.z*7.)+9.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.09,.05),side*body*smoothstep(.72,.9,st)*.32);
   // 긁힌 줄
   float sc=vxN(vec3(mV.x*3.,mV.y*60.,mV.z*3.)+2.);diffuseColor.rgb*=1.+side*body*.35*smoothstep(.86,.93,sc);
   diffuseColor.rgb*=mix(.66,1.,vwAo);vwBr=mt;}`)
     .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,.75,vwBr*.7);')
     .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>${tx?'\nif(txK>0.&&vTl>.5){float l=length(vON);if(l>.1){vec3 tn=txGN-vON*dot(txGN,vON);vec3 w1=normalize(vON);vec3 dp=dFdx(vV),dq=dFdy(vV),sp=dFdx(-vViewPosition),sq=dFdy(-vViewPosition);float a=dot(dp,dp),b=dot(dp,dq),c2=dot(dq,dq),e=dot(tn,dp),f=dot(tn,dq),dt=a*c2-b*b;if(dt>1e-20){vec2 k=vec2(e*c2-f*b,f*a-e*b)/dt;vec3 v3=(sp*k.x+sq*k.y);float s=length(sp)/max(1e-9,length(dp));normal=normalize(normal+v3/s*.5);}}}':''}`)
     .replace('#include <aomap_fragment>','#include <aomap_fragment>\nreflectedLight.indirectDiffuse*=vwAo;reflectedLight.indirectSpecular*=vwAo*vwAo;reflectedLight.directDiffuse*=mix(.55,1.,vwAo);reflectedLight.directSpecular*=vwAo;');};
  m.customProgramCacheKey=()=>'vxw'+(vxwOn()?1:0)+(tire?'t':'')+(typeof txOn==='function'&&txOn()?1:0);m.needsUpdate=true;return m;};}
/* 저사양 전환 뒤에 만드는 모형은 그때 상태로 새로 굽는다 */
{const _t=vxTemplate;vxTemplate=function(){const h=vxwOn()?1:0;if(VXW.h!==h){if(VXW.h!=null&&V3.vxT)V3.vxT.clear();VXW.h=h;VXW.nx=0;for(const m of VX.mats.values())m.needsUpdate=true;}return _t.apply(this,arguments);};}
