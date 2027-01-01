/* ===================== 3D: 또렷한 그림자와 땅에서 되비치는 빛 =====================
   그래픽 4단계.
   1) 그림자 지도를 둘로 나눈다. 가까운 것은 화면 가운데만 좁게 잡아 또렷하게(칸당 점이 두 배쯤), 먼 것은 전장을 넓게 잡아 가끔만 다시 그린다.
      매번 그리는 쪽이 좁아져서 그릴 물체가 줄고, 예전에는 그림자가 없던 먼 건물에도 그림자가 생긴다.
      둘째 지도는 밝기 0인 빛 하나로 three.js에 맡기고, 셰이더 조각에서 그 빛의 조명 계산은 건너뛴다.
   2) 되비치는 빛: 햇빛이 닿는 땅을 미리 계산해(건물 높이로 해를 가리는지) 흐린 그림을 안개 그림의 남는 칸(A)에 적어 둔다.
      그늘진 벽이라도 앞 길이 환하면 아래쪽부터 따뜻하게 밝아지고, 좁은 골목은 어둡게 남는다.
   저사양 모드에서는 둘 다 쓰지 않는다. 화면만 바꾼다. */
const CSM={off:0,far:null,ext:38,ms:1024,t:-1e9,x:1e9,z:1e9,sa:null,v:null,bk:{value:0},bsa:null,bt:0};
const csmOn=()=>!CSM.off&&!(typeof LITE==='object'&&LITE.on)&&!!V3.sun&&V3.sun.castShadow;
/* 빛 쪽에서 본 점 칸에 가운데를 맞춘다: 카메라가 움직여도 그림자 가장자리가 지글거리지 않는다 */
function csmSnap(L,x,z,off,ext){const v=CSM.v||(CSM.v=[0,1,2,3].map(()=>new V3.T.Vector3())),[d,r,u,p]=v,st=2*ext/L.shadow.mapSize.x;d.set(...off).normalize();r.set(0,1,0).cross(d).normalize();u.copy(d).cross(r);p.set(x,0,z);
  const a=p.dot(r),b=p.dot(u);p.addScaledVector(r,Math.round(a/st)*st-a).addScaledVector(u,Math.round(b/st)*st-b);L.target.position.copy(p);L.position.set(p.x+off[0],p.y+off[1],p.z+off[2]);}
function csmBox(L,e){const c=L.shadow.camera;if(c.right!==e){c.left=-e;c.right=e;c.top=e;c.bottom=-e;c.updateProjectionMatrix();}}
/* 매 화면: 가까운 지도를 맞추고 그 반폭을 돌려준다(0이면 예전 방식) */
function csmFit(s,pe,now){const F=CSM.far;if(!F)return 0;const on=csmOn();if(F.visible!==on){F.visible=F.castShadow=on;CSM.t=-1e9;}if(!on||V3.press)return 0;
  const q=filmQ(),ms=q>1?2048:q>0?1536:1024,sh=V3.sun.shadow;if(sh.mapSize.x!==ms){sh.mapSize.set(ms,ms);if(sh.map){sh.map.dispose();sh.map=null;}}
  const sa=V3.sunAng||0,off=[-12*sa-4,18-Math.abs(sa)*10,8],e=Math.round(Math.max(3.6,Math.min(22,s.d*.6+1.2))*2)/2,f=e*.3*Math.cos(pe),fx=-Math.sin(s.yaw),fz=-Math.cos(s.yaw);
  csmSnap(V3.sun,s.x+fx*f,s.z+fz*f,off,e);csmBox(V3.sun,e);
  const x=s.x+fx*12,z=s.z+fz*12,age=now-CSM.t;if(age<0||age>1500||Math.hypot(x-CSM.x,z-CSM.z)>7||CSM.sa!==sa&&age>300){CSM.t=now;CSM.x=x;CSM.z=z;CSM.sa=sa;csmSnap(F,x,z,off.map(v=>v*1.6),CSM.ext);csmBox(F,CSM.ext);F.shadow.needsUpdate=true;}
  return e;}
/* 셰이더 조각: 첫 빛은 가까운 지도, 가장자리에서는 먼 지도로 넘어간다. 둘째 빛은 건너뛴다 */
function csmChunk(S){if(CSM.ch)return;const k='lights_fragment_begin',a=`		directionalLight = directionalLights[ i ];`,b=S[k].indexOf(a),e=S[k].indexOf('#pragma unroll_loop_end',b);if(b<0||e<0)return;
  let body=S[k].slice(b,e);const q=body.lastIndexOf('}');let inn=body.slice(0,q);const call=inn.match(/directLight\.color \*= \( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap[^;]*;/);if(!call)return;CSM.ch=1;
  inn=inn.replace(call[0],`
		#if NUM_DIR_LIGHT_SHADOWS > 1
		if(directLight.visible&&receiveShadow){vec3 cq=vDirectionalShadowCoord[ 0 ].xyz/vDirectionalShadowCoord[ 0 ].w;float cw=smoothstep(.43,.49,max(abs(cq.x-.5),abs(cq.y-.5))),c0=1.,c1=1.;
		if(cw<1.)c0=getShadow(directionalShadowMap[ 0 ],directionalLightShadow.shadowMapSize,directionalLightShadow.shadowBias,directionalLightShadow.shadowRadius,vDirectionalShadowCoord[ 0 ]);
		if(cw>0.)c1=getShadow(directionalShadowMap[ 1 ],directionalLightShadows[ 1 ].shadowMapSize,directionalLightShadows[ 1 ].shadowBias,directionalLightShadows[ 1 ].shadowRadius,vDirectionalShadowCoord[ 1 ]);
		directLight.color*=mix(c0,c1,cw);}
		#else
		${call[0]}
		#endif`);
  S[k]=S[k].slice(0,b)+`#if !( defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 1 && UNROLLED_LOOP_INDEX == 1 )\n`+inn+`\n#endif\n`+body.slice(q)+S[k].slice(e);}
{const _i=v3Init;v3Init=function(){try{if(!CSM.off&&V3.T&&V3.T.ShaderChunk)csmChunk(V3.T.ShaderChunk);}catch(e){console.warn('csm',e);}const r=_i.apply(this,arguments);
  if(CSM.ch&&V3.scene&&V3.sun&&!(CSM.far&&CSM.far.parent===V3.scene)){const L=CSM.far=new V3.T.DirectionalLight('#000000',0);L.castShadow=L.visible=csmOn();L.shadow.mapSize.set(CSM.ms,CSM.ms);L.shadow.bias=-.0008;L.shadow.normalBias=.09;L.shadow.radius=2;L.shadow.autoUpdate=false;const c=L.shadow.camera;c.near=1;c.far=120;V3.scene.add(L);V3.scene.add(L.target);CSM.t=-1e9;}return r;};}

/* ---------- 되비치는 빛 ---------- */
function csmBounce(){const d=V3.fowD;if(!d||!G||!G.map)return;const R=FOW_R,M=N*R;if(d.length!==M*M*4)return;const sa=V3.sunAng||0;CSM.bsa=sa;
  const sx=(-12*sa-4),sy=18-Math.abs(sa)*10,sz=8,h=Math.hypot(sx,sz),ux=sx/h,uz=sz/h,tan=sy/h,H=new Float32Array(N*N);for(let r=0;r<N;r++)for(let c=0;c<N;c++)H[r*N+c]=bldgH(G.map[r][c])*FLOOR_H;
  let a=new Float32Array(M*M),b=new Float32Array(M*M);
  for(let i=0;i<M;i++)for(let j=0;j<M;j++){const z=(i+.5)/R,x=(j+.5)/R;if(H[(z|0)*N+(x|0)])continue;let lit=1;for(let t=.3;t<7;t+=.35){const q=Math.floor(x+ux*t),w=Math.floor(z+uz*t);if(q<0||w<0||q>=N||w>=N)break;if(H[w*N+q]>t*tan){lit=0;break;}}a[i*M+j]=lit;}
  const blur=(s,o,w,st,ln)=>{for(let l=0;l<M;l++)for(let i=0,t=0;i<M;i++){if(!i)for(let k=-w;k<=w;k++)t+=s[l*ln+Math.max(0,Math.min(M-1,k))*st];o[l*ln+i*st]=t/(2*w+1);t+=s[l*ln+Math.min(M-1,i+w+1)*st]-s[l*ln+Math.max(0,i-w)*st];}};
  for(const w of [1,2]){blur(a,b,w,1,M);blur(b,a,w,M,1);}
  for(let i=0;i<M*M;i++)d[i*4+3]=255*Math.min(1,a[i]*1.25);V3.fowT.needsUpdate=true;}
{const _b=filmBake;filmBake=function(){const r=_b.apply(this,arguments);if(!CSM.off)csmBounce();return r;};
 const _e=v3EnvFrame;v3EnvFrame=function(now){const r=_e.apply(this,arguments);const on=csmOn();CSM.bk.value=on&&typeof filmQ==='function'?1:0;if(on&&CSM.bsa!=null&&Math.abs((V3.sunAng||0)-CSM.bsa)>.12&&now-CSM.bt>4000){CSM.bt=now;try{csmBounce();}catch(e){CSM.bsa=null;}}return r;};
 const _f=v3FowMat;v3FowMat=function(mat){_f(mat);txReg(mat);const b=mat.onBeforeCompile,k0=mat.customProgramCacheKey;mat.customProgramCacheKey=function(){return k0.call(this)+(txQ0()?'':'b');};mat.onBeforeCompile=function(sh){b.apply(this,arguments);if(CSM.off||txQ0()||!sh.fragmentShader.includes('#include <lights_fragment_end>'))return;sh.uniforms.csB=CSM.bk;
   sh.fragmentShader='uniform float csB;\n'+sh.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
#if NUM_DIR_LIGHTS > 0
  if(csB>0.){vec3 cn=inverseTransformDirection(geometryNormal,viewMatrix);float cb=clamp(.55-.55*cn.y,0.,1.);if(cb>.02){float cl=texture2D(fowMap,(vFowW+cn.xz*.6)/fowN).a;
   reflectedLight.indirectDiffuse+=directionalLights[0].color*vec3(1.,.93,.8)*cl*cb*exp(-max(vFilmY,0.)*.55)*.1*csB*diffuseColor.rgb;}}
#endif`);};};}
