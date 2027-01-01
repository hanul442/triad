/* ===================== 3D: 영화 같은 빛 (하늘·대기·빛 번짐·그늘) =====================
   2026-12-31 레퍼런스 사진(발사 순간, 밤하늘에서 쏟아지는 미사일, 흙먼지 속 전차): "빛 질감과 디테일을 이런 식으로".
   비싼 실시간 조명 대신 화면 한 장에 한 번만 하는 계산과 미리 계산해 둔 그림으로 낸다.
   1) 하늘: 지평선은 안개색, 위로 갈수록 하늘색. 해 둘레가 환하고 옅은 구름이 흐른다. 밤에 불이 많으면 지평선이 주황으로 물든다.
   2) 미리 계산한 그늘: 건물 밑·골목의 그늘과 땅의 얼룩을 전장의 안개 그림(V3.fowT)의 남는 칸(G·B)에 한 번 적어 둔다. 그릴 때 드는 값은 없다.
   3) 후처리(FILM.q 1 이상): 낮게 깔린 대기(해 쪽은 따뜻하게), 밝은 빛 번짐, 색보정, 계단 없애기. 2(높음)면 구석 그늘과 높은 해상도까지.
   4) 반사: 차량·유리가 하늘빛을 받는다(작은 하늘 그림 한 장, 시간대가 바뀔 때만 다시 만든다).
   단계 FILM.q: 0 가볍게(하늘과 그늘만) · 1 보통 · 2 높음. 그래픽카드를 보고 고르고, 느리면 07zzn이 재서 한 단계씩 내린다.
   화면만 바꾼다. 규칙과 난수는 건드리지 않는다. */
const FILM={q:1,key:'triad-film',force:null,rt:null,heat:0,glow:0,envT:'',raw:null,soft:false};
try{if(typeof localStorage!=='undefined'){const v=localStorage.getItem(FILM.key);if(v==='2')FILM.force=2;}}catch(e){}
const filmQ=()=>typeof LITE==='object'&&LITE.on?0:FILM.force??FILM.q;

/* 그래픽카드 이름으로 처음 단계를 고른다. CPU로 그리는 환경(가상 PC·드라이버 없음)이면 저사양부터 */
function filmPick(name,cores,touch){const s=String(name||'');if(/swiftshader|llvmpipe|softpipe|basic render|software/i.test(s))return 0;
  if(touch)return 1;if(/nvidia|geforce|quadro|rtx|gtx|radeon (rx|pro)|apple m\d|arc\(?tm|\barc a\d/i.test(s)&&!/geforce (8|9|g|gt )|mx1\d0/i.test(s)&&cores>4)return 2;return 1;}
function filmGpu(ren){try{const g=ren.getContext(),x=g.getExtension('WEBGL_debug_renderer_info');return x?g.getParameter(x.UNMASKED_RENDERER_WEBGL):'';}catch(e){return '';}}

/* ---------- 1) 하늘 ---------- */
const FILM_NOISE=`float fh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.55);}
float fn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(fh(i),fh(i+vec2(1.,0.)),f.x),mix(fh(i+vec2(0.,1.)),fh(i+vec2(1.,1.)),f.x),f.y);}`;
function filmSky(){const T=V3.T;const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,
  uniforms:{hor:{value:new T.Color()},zen:{value:new T.Color()},sunC:{value:new T.Color()},sunD:{value:new T.Vector3(0,1,0)},glow:{value:0},cl:{value:1},t:{value:0},nk:{value:0}},
  vertexShader:'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}',
  fragmentShader:`uniform vec3 hor,zen,sunC,sunD;uniform float glow,cl,t,nk;varying vec3 vD;${FILM_NOISE}
void main(){vec3 d=normalize(vD);float h=max(d.y,0.);vec3 c=mix(hor,zen,1.-exp(-h*7.));
  float s=max(dot(d,sunD),0.);c+=sunC*(pow(s,8.)*.05+pow(s,60.)*.35+smoothstep(.9994,.9998,s)*6.*(1.-nk));
  if(cl>0.&&h>.015){vec2 p=d.xz/(h+.16)*1.1+t;float n=fn(p*1.3)*.5+fn(p*2.9)*.3+fn(p*6.1)*.2;float k=smoothstep(.56,.9,n)*smoothstep(.015,.2,h);
    c=mix(c,mix(hor*1.12,vec3(1.)*dot(hor,vec3(.33))*1.5+sunC*.08*s,.5)*(1.-.35*nk),k*.6);}
  c*=mix(1.,.8,smoothstep(0.,.35,h)*(1.-nk));c*=mix(1.,.45,smoothstep(0.,-.25,d.y));
  c+=vec3(1.,.34,.09)*glow*(exp(-h*6.)*.55+.06)*smoothstep(-.12,.0,d.y)*(.6+.7*fn(d.xz*4.+t));
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`});
  const o=new T.Mesh(new T.SphereGeometry(1,24,12),m);o.frustumCulled=false;o.renderOrder=-100;o.raycast=()=>{};o.userData.keepGeo=1;o.name='film-sky';V3.scene.add(o);FILM.sky=o;}
/* 밤: 새까맣지 않게 옅은 달빛과 도시 불빛 */
if(typeof ENVP==='object')Object.assign(ENVP.night,{fog:'#17161b',sky:'#3d4a68',gr:'#1e1b18',hi:.62,si:.6});
/* 한낮 안개색: 누런 갈색 대신 맑은 회청색 */
if(typeof ENVP==='object'){Object.assign(ENVP.day,{fog:'#a3aaae',sky:'#cdd8e2',sun:'#ffe6c2',si:2.7,hi:1.02});Object.assign(ENVP.dusk,{sun:'#ff9550',si:3.1,fog:'#a87e64',sky:'#c4b3b4'});}
const FILM_ZEN={day:'#41709f',dusk:'#36466e',night:'#0c0d14'};
function filmLight(dt){if(!FILM.sky||!G)return;if(typeof NAT==='object'&&NAT.sky)NAT.sky.visible=false;   // 예전 하늘은 새 하늘 위에 덮이므로 끈다
  const U=FILM.sky.material.uniforms,s=V3;
  const nk=typeof nightK==='function'?nightK():0,dk=typeof duskK==='function'?duskK():0,wr=typeof ENV3==='object'?Math.max(ENV3.wr||0,(ENV3.wf||0)*.9):0;
  // 밤의 불빛: 터질 때마다 달아올랐다가 식고, 불난 건물만큼 남는다
  FILM.heat*=Math.exp(-dt/5);const want=Math.min(1,FILM.heat*.16+(G.fires&&(G.fires.length||G.fires.size)||0)*.025)*Math.max(nk,dk*.35);FILM.glow+=(want-FILM.glow)*Math.min(1,dt*2.5);const g=FILM.glow;
  const C=FILM.c||(FILM.c=[0,1,2,3].map(()=>new s.T.Color()));const nvg=UI.nvg?1:0;
  if(g>.005&&!nvg){s.scene.fog.color.lerp(C[0].set('#38200f'),g*.4);if(s.scene.background&&s.scene.background.isColor)s.scene.background.copy(s.scene.fog.color);s.hemi.color.lerp(C[1].set('#c86a34'),g*.35);s.hemi.intensity+=g*.12;}
  U.hor.value.copy(s.scene.fog.color);C[2].set(FILM_ZEN.day).lerp(C[3].set(FILM_ZEN.dusk),dk).lerp(C[3].set(FILM_ZEN.night),nk).lerp(s.scene.fog.color,.08+.85*Math.min(1,wr));U.zen.value.copy(nvg?s.scene.fog.color:C[2]);
  U.sunC.value.copy(s.sun.color).multiplyScalar(s.sun.intensity*(1-.85*wr)*(nvg?0:1));U.sunD.value.copy(s.sun.position).sub(s.sun.target.position).normalize();
  U.glow.value=nvg?0:g*.16;U.cl.value=filmQ()>0?1:0;U.t.value=(G.time||0)*.004;U.nk.value=nk;
  if(typeof PFX==='object'&&PFX.on&&g>.005)for(const B of [PFX.s,PFX.a]){const a=B.mesh.material.uniforms.uAmb.value;a.r+=g*.95;a.g+=g*.36;a.b+=g*.08;}
  if(s.dust){s.dust.material.opacity=.2*(1-.6*nk);s.dust.material.color.set('#d8d2c4').multiplyScalar(1-.93*nk);}if(s.ash)s.ash.material.opacity=.42;
  filmTrails(dt,nk);filmEnv(nk,dk);}

/* ---------- 5) 미사일 꼬리: 끊기지 않는 연기 띠 ----------
   예전에는 연기 덩어리를 띄엄띄엄 놓아 빠른 미사일의 꼬리가 점선으로 보였다. 이제 지나간 자리를 이은 띠 하나로 그린다
   (미사일 하나에 삼각형 180개, 그리기 한 번). 갈수록 넓게 풀리고 바람에 밀리며, 밤에는 불빛을 받아 오래 밝다. */
const FTR={n:90,max:40,live:[],free:[],t:0,heads:new Set(),life:11};
function filmTrailMk(){const T=V3.T,n=FTR.n,g=new T.BufferGeometry(),A=(k,s)=>{const a=new T.BufferAttribute(new Float32Array(n*2*s),s);a.setUsage(T.DynamicDrawUsage);g.setAttribute(k,a);return a;};
  const o={p:A('position',3),d:A('aD',3),b:A('aB',3)},I=[];for(let i=0;i<n-1;i++)I.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);g.setIndex(I);
  const m=FTR.mat||(FTR.mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{t:{value:0},wind:{value:new T.Vector2()},lit:{value:new T.Color()},hot:{value:new T.Color()},nk:{value:0},life:{value:FTR.life}},
    vertexShader:`attribute vec3 aD,aB;uniform float t;uniform vec2 wind;varying vec3 vB;varying float vA;void main(){float age=max(0.,t-aB.y);vec3 p=position;p.xz+=wind*age*.5;p.y+=age*.012;
  p+=vec3(sin(aB.z*2.1+aB.x),cos(aB.z*1.7),sin(aB.z*2.6+2.))*min(.14,age*.022);vec3 v=normalize(cameraPosition-p),s=cross(normalize(aD+vec3(1e-4)),v);float l=length(s);s=l>.02?s/l:vec3(1.,0.,0.);float w=.035+.085*sqrt(age);
  p+=s*w*aB.x;vB=vec3(aB.x,aB.z,age);vA=age;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:`uniform vec3 lit,hot;uniform float nk,life,t;varying vec3 vB;varying float vA;${FILM_NOISE}
void main(){float e=1.-abs(vB.x);float n=fn(vec2(vB.y*5.,vB.x*1.6+3.))*.55+fn(vec2(vB.y*12.-vA*.2,vB.x*3.))*.45;float a=smoothstep(.0,.62,e*1.25-(1.-n)*min(.9,.5+vA*.09))*(.9*exp(-vA/(life*.42)))*(1.-smoothstep(life*.75,life,vA));
  if(a<.006)discard;float sh=.72+.42*(vB.x*.5+.5)*n+.12;vec3 c=lit*sh+hot*(3.2*exp(-vA*7.)+mix(.04,.62,nk)*exp(-vA*.38));gl_FragColor=vec4(c,a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`}));
  o.m=new T.Mesh(g,m);o.m.frustumCulled=false;o.m.raycast=()=>{};o.m.renderOrder=6;o.m.userData.keepGeo=o.m.userData.keepMat=1;o.m.name='film-trail';return o;}
function filmTrailPush(r,x,y,z){const n=FTR.n;let i=r.k;const L=r.pts;const q=L[L.length-1];const s=q?q[3]+Math.hypot(x-q[0],y-q[1],z-q[2]):0;L.push([x,y,z,s,FTR.t]);if(L.length>n)L.shift();r.end=FTR.t;r.dirty=1;}
function filmTrailUp(r){const L=r.pts,n=L.length,P=r.o.p.array,D=r.o.d.array,B=r.o.b.array;for(let i=0;i<n;i++){const q=L[i],a=L[Math.max(0,i-1)],b=L[Math.min(n-1,i+1)];for(let k=0;k<2;k++){const j=(i*2+k)*3;P[j]=q[0];P[j+1]=q[1];P[j+2]=q[2];D[j]=b[0]-a[0];D[j+1]=b[1]-a[1];D[j+2]=b[2]-a[2];B[j]=k?1:-1;B[j+1]=q[4];B[j+2]=q[3]+r.sd;}}
  for(const a of [r.o.p,r.o.d,r.o.b])a.needsUpdate=true;r.o.m.geometry.setDrawRange(0,Math.max(0,(n-1)*6));r.dirty=0;}
function filmTrails(dt,nk){if(!FTR.live.length&&!FTR.heads.size)return;FTR.t+=G.paused?0:dt*Math.min(3,G.spd||1);
  const W=FTR.w||(FTR.w=new V3.T.Vector3());
  for(const h of FTR.heads){if(!h.parent){if(h.userData.ftSeen)FTR.heads.delete(h);else if((h.userData.ftN=(h.userData.ftN||0)+1)>30)FTR.heads.delete(h);continue;}h.userData.ftSeen=1;if(!h.visible)continue;h.getWorldPosition(W);if(!W.x&&!W.y&&!W.z)continue;
    if(h.isSprite&&h.userData.lt!=null)h.scale.setScalar(.16+.3*nk);let r=h.userData.ft;if(!r){if(FTR.live.length>=FTR.max)continue;r=h.userData.ft={o:FTR.free.pop()||filmTrailMk(),pts:[],sd:(FTR.live.length*7.3)%50,end:FTR.t};V3.scene.add(r.o.m);FTR.live.push(r);}
    const q=r.pts[r.pts.length-1],d=q?Math.hypot(W.x-q[0],W.y-q[1],W.z-q[2]):9;if(d>.03)filmTrailPush(r,W.x,W.y,W.z);}
  FTR.live=FTR.live.filter(r=>{while(r.pts.length&&FTR.t-r.pts[0][4]>FTR.life){r.pts.shift();r.dirty=1;}if(!r.pts.length||FTR.t-r.end>FTR.life){V3.scene.remove(r.o.m);FTR.free.push(r.o);return false;}if(r.dirty)filmTrailUp(r);return true;});
  if(!FTR.mat)return;const U=FTR.mat.uniforms;U.t.value=FTR.t;if(typeof DS==='object'&&DS.wind)U.wind.value.set(DS.wind[0],DS.wind[1]);U.nk.value=nk;U.hot.value.set('#ff8c3a');
  U.lit.value.copy(V3.sun.color).multiplyScalar(V3.sun.intensity*.2).add(FILM.c[3].copy(V3.hemi.color).multiplyScalar(V3.hemi.intensity*.34)).multiplyScalar(.92);}
{const _m=v3MsMesh;v3MsMesh=function(){const g=_m.apply(this,arguments);FTR.heads.add(g);return g;};
 const _p=v3Puff;v3Puff=function(x,y,z){for(const h of FTR.heads)if(h.userData.ft&&h.parent&&Math.abs(h.position.x-x)<.5&&Math.abs(h.position.y-y)<.7&&Math.abs(h.position.z-z)<.5)return;return _p.apply(this,arguments);};}

/* ---------- 4) 반사: 하늘 그림 ---------- */
function filmEnv(nk,dk){const T=V3.T,ren=V3.ren;const on=filmQ()>0;if(!on){if(V3.scene.environment)V3.scene.environment=null;FILM.envT='';return;}
  const k=[Math.round(nk*4),Math.round(dk*4),G.wx||'',G.seed].join();if(FILM.envT===k)return;const now=performance.now();if(FILM.envAt&&now-FILM.envAt<4000&&FILM.envT)return;FILM.envT=k;FILM.envAt=now;
  try{if(!FILM.pm){FILM.pm=new T.PMREMGenerator(ren);FILM.envS=new T.Scene();const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{a:{value:new T.Color()},b:{value:new T.Color()},g:{value:new T.Color()}},
      vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'uniform vec3 a,b,g;varying vec3 vD;void main(){float h=normalize(vD).y;gl_FragColor=vec4(h>0.?mix(a,b,1.-exp(-h*3.)):mix(a,g,1.-exp(h*8.)),1.);}'});
      FILM.envS.add(new T.Mesh(new T.SphereGeometry(5,16,10),m));FILM.envM=m;}
    const U=FILM.envM.uniforms,S=FILM.sky.material.uniforms,q=.42;U.a.value.copy(S.hor.value).multiplyScalar(q*1.25);U.b.value.copy(S.zen.value).multiplyScalar(q);U.g.value.copy(V3.hemi.groundColor).multiplyScalar(q*.35);
    const sm=ren.shadowMap.autoUpdate;ren.shadowMap.autoUpdate=false;const old=FILM.envRT;FILM.envRT=FILM.pm.fromScene(FILM.envS,0,.1,20);ren.shadowMap.autoUpdate=sm;V3.scene.environment=FILM.envRT.texture;if(old)old.dispose();
  }catch(e){V3.scene.environment=null;}}

/* ---------- 2) 미리 계산한 그늘과 땅 얼룩: 안개 그림의 G(그늘)·B(얼룩) ---------- */
function filmBake(){const d=V3.fowD;if(!d||!G||!G.map)return;const R=FOW_R,M=N*R;if(d.length!==M*M*4)return;
  let a=new Float32Array(M*M),b=new Float32Array(M*M);
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){const x=G.map[r][c];let v=0;if(x.t==='bldg')v=Math.min(1,.55+.12*bldgH(x));else if(x.t==='park'||x.wild)v=.12;else if(x.t==='rubble')v=.22;if(!v)continue;
    for(let i=0;i<R;i++)for(let j=0;j<R;j++)a[(r*R+i)*M+c*R+j]=v;}
  const blur=(s,o,w,step,line)=>{for(let l=0;l<M;l++){const b0=l*line;let t=0;for(let i=-w;i<=w;i++)t+=s[b0+Math.max(0,Math.min(M-1,i))*step];
    for(let i=0;i<M;i++){o[b0+i*step]=t/(2*w+1);t+=s[b0+Math.min(M-1,i+w+1)*step]-s[b0+Math.max(0,i-w)*step];}}};
  for(const w of [1,2]){blur(a,b,w,1,M);blur(b,a,w,M,1);}
  const P=i=>{const s=Math.sin(i*127.1+(G.seed|0)%997)*43758.5453;return s-Math.floor(s);},vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),h=(p,q)=>P(p+q*311.7);return (h(i,j)*(1-u)+h(i+1,j)*u)*(1-v)+(h(i,j+1)*(1-u)+h(i+1,j+1)*u)*v;};
  for(let y=0;y<M;y++)for(let x=0;x<M;x++){const i=y*M+x;d[i*4+1]=255*(1-Math.min(.62,a[i]*.78));d[i*4+2]=255*(vn(x/R*.35,y/R*.35)*.45+vn(x/R*1.1+9,y/R*1.1)*.33+vn(x/R*1.5,y/R*1.5+7)*.22);}
  V3.fowT.needsUpdate=true;}
{const _w=v3BuildCity;v3BuildCity=function(){const r=_w.apply(this,arguments);try{filmBake();}catch(e){console.warn('film',e);}return r;};}
/* 안개를 입히는 재질(땅·건물·나무·소품)에 그늘과 얼룩을 같이 입힌다. 땅에서 멀수록 옅다 */
{const _f=v3FowMat;v3FowMat=function(mat){_f(mat);const b=mat.onBeforeCompile;
  mat.onBeforeCompile=function(sh){b.apply(this,arguments);
    sh.vertexShader='varying float vFilmY;\n'+sh.vertexShader.replace('vFowW=(modelMatrix*fowP).xz;','{vec4 fq=modelMatrix*fowP;vFowW=fq.xz;vFilmY=fq.y;}');
    sh.fragmentShader='varying float vFilmY;\n'+sh.fragmentShader.replace('#include <opaque_fragment>','{vec3 fb=texture2D(fowMap,vFowW/fowN).rgb;float fg=exp(-max(vFilmY,0.)*1.7);outgoingLight*=mix(1.,fb.g,fg)*mix(vec3(1.),mix(vec3(.74,.72,.70),vec3(1.16,1.13,1.07),fb.b),fg);}\n#include <opaque_fragment>');};};
}

/* 찌그러진 면(길이 0인 법선)에서 나오던 깨진 픽셀(검은·흰 점)을 막는다: 셰이더 조각에 안전장치를 붙인다 */
{const _i=v3Init;v3Init=function(){const S=V3.T.ShaderChunk;if(S&&!FILM.nf){FILM.nf=1;const fix='\nif(!(dot(normal,normal)>.1))normal=vec3(0.,0.,1.);\n';for(const k of ['normal_fragment_begin','normal_fragment_maps'])S[k]+=fix;}return _i.apply(this,arguments);};}

/* ---------- 3) 후처리 ---------- */
const FILM_VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
function filmInit(){const T=V3.T,ren=V3.ren;if(FILM.rt||!ren)return;
  const H=T.HalfFloatType,L=T.LinearFilter,mk=()=>new T.WebGLRenderTarget(4,4,{type:H,minFilter:L,magFilter:L,depthBuffer:false});
  FILM.rt=new T.WebGLRenderTarget(4,4,{type:H,minFilter:L,magFilter:L,depthBuffer:true});FILM.rt.depthTexture=new T.DepthTexture(4,4);FILM.rt.depthTexture.type=T.UnsignedIntType;
  FILM.b=[mk(),mk(),mk(),mk()];const mat=(fs,u)=>new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:u,vertexShader:FILM_VS,fragmentShader:fs});
  // 밝은 곳만 ¼ 크기로
  FILM.mB=mat(`uniform sampler2D t;uniform vec2 px;uniform float th;varying vec2 vUv;
vec3 s(vec2 o){vec3 c=texture2D(t,vUv+o*px).rgb;if(!(c.r+c.g+c.b<1e4))return vec3(0.);c=min(c,vec3(24.));float l=max(c.r,max(c.g,c.b));return c*smoothstep(th,th*2.2,l)/(1.+l*.12);}
void main(){gl_FragColor=vec4((s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)))*.25,1.);}`,{t:{value:null},px:{value:new T.Vector2()},th:{value:1}});
  FILM.mG=mat(`uniform sampler2D t;uniform vec2 d;varying vec2 vUv;void main(){vec3 c=texture2D(t,vUv).rgb*.227;
  c+=(texture2D(t,vUv+d*1.385).rgb+texture2D(t,vUv-d*1.385).rgb)*.316;c+=(texture2D(t,vUv+d*3.231).rgb+texture2D(t,vUv-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}`,{t:{value:null},d:{value:new T.Vector2()}});
  FILM.mC=mat(`#include <packing>
uniform sampler2D tCol,tDep,b0,b1;uniform float near,far,hK,hD,ao,camY,night,sat,time;uniform vec2 px,proj;uniform vec3 haze,sunC,sunD;uniform mat3 cam;varying vec2 vUv;
float Z(vec2 u){return -perspectiveDepthToViewZ(texture2D(tDep,u).x,near,far);}
float lm(vec3 c){float l=dot(c,vec3(.3,.59,.11));return l/(1.+l);}
void main(){vec3 c=texture2D(tCol,vUv).rgb;if(!(c.r+c.g+c.b<1e4))c=texture2D(tCol,vUv+px*3.).rgb;
  // 계단 없애기: 밝기가 꺾이는 방향을 따라 살짝 섞는다
  {float m=lm(c),a=lm(texture2D(tCol,vUv+px*vec2(-1.,-1.)).rgb),b=lm(texture2D(tCol,vUv+px*vec2(1.,-1.)).rgb),d=lm(texture2D(tCol,vUv+px*vec2(-1.,1.)).rgb),e=lm(texture2D(tCol,vUv+px*vec2(1.,1.)).rgb);
   float lo=min(m,min(min(a,b),min(d,e))),hi=max(m,max(max(a,b),max(d,e)));
   if(hi-lo>max(.03,hi*.12)){vec2 g=vec2(-((a+b)-(d+e)),(a+d)-(b+e));g=clamp(g/(min(abs(g.x),abs(g.y))+.02),-6.,6.)*px;
     vec3 p=.5*(texture2D(tCol,vUv-g*.166).rgb+texture2D(tCol,vUv+g*.166).rgb),q=p*.5+.25*(texture2D(tCol,vUv-g*.5).rgb+texture2D(tCol,vUv+g*.5).rgb);float w=lm(q);c=w<lo||w>hi?p:q;}}
  float dp=texture2D(tDep,vUv).x,tr=clamp(texture2D(tCol,vUv).a,0.,1.);   // tr: 앞에 걸린 연기를 뚫고 보이는 비율(07q 입자가 알파에 적는다). 연기 위에 뒤쪽 건물의 안개·그늘을 덧칠하지 않는다
  if(dp<.99995){float z=-perspectiveDepthToViewZ(dp,near,far);
    if(ao>0.){float n=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*1.5708,o=0.;
      for(int i=0;i<4;i++){float an=n+float(i)*.7854,r=.09+.075*float(i);vec2 v=vec2(cos(an),sin(an))*r*proj/z;v=clamp(v,-.05,.05);
        float k=z-.5*(Z(vUv+v)+Z(vUv-v));o+=smoothstep(.004,r*.55,k)*(1.-smoothstep(r*1.2,r*3.2,k));}
      c*=1.-tr*ao*o*.25*(1.-smoothstep(18.,46.,z));}
    vec3 ray=cam*vec3((vUv*2.-1.)/proj,-1.);float dist=z*length(ray);float y=max(0.,camY+ray.y*z);vec3 rd=normalize(ray);
    float h=(1.-exp(-dist/hD))*hK*mix(.3,1.,exp(-y*.33));float s=max(dot(rd,sunD),0.);
    c=mix(c,haze+sunC*(pow(s,5.)*.13+.012),clamp(h,0.,.8)*tr);}
  vec3 bl=texture2D(b0,vUv).rgb*.55+texture2D(b1,vUv).rgb*.75;c+=bl*mix(.2,.4,night);
  // 불빛: 아주 밝은 곳이 하얗게 타 버리지 않게 누르고, 따뜻한 빛은 주황을 지킨다
  {float mx=max(c.r,max(c.g,c.b));if(mx>1.){float k=1.+(mx-1.)*.2;vec3 q=c/mx;if(c.r>c.b)q=pow(q,mix(vec3(1.),vec3(1.,2.3,3.4),smoothstep(1.1,2.4,mx)*(1.-smoothstep(5.,18.,mx)*.8)));c=q*mx/k;}}
  c=toneMapping(c*mix(1.42,2.1,night));
  // 색: 그늘은 푸른 회색, 밝은 곳은 바랜 모래색. 채도는 조금 빼고 대비는 부드러운 S자로
  float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat);
  c*=mix(vec3(.93,.99,1.07),vec3(1.05,1.,.92),smoothstep(.02,.55,l));c=clamp(c,0.,1.);c=mix(c,c*c*(3.-2.*c),.42)*1.05;
  c=linearToOutputTexel(vec4(c,1.)).rgb;
  c+=(fract(sin(dot(gl_FragCoord.xy+time,vec2(12.9898,78.233)))*43758.5453)-.5)*.018;
  gl_FragColor=vec4(c,1.);}`,{tCol:{value:FILM.rt.texture},tDep:{value:FILM.rt.depthTexture},b0:{value:FILM.b[0].texture},b1:{value:FILM.b[2].texture},near:{value:.1},far:{value:400},hK:{value:0},hD:{value:30},ao:{value:0},camY:{value:0},night:{value:0},sat:{value:.88},time:{value:0},
    px:{value:new T.Vector2()},proj:{value:new T.Vector2()},haze:{value:new T.Color()},sunC:{value:new T.Color()},sunD:{value:new T.Vector3(0,1,0)},cam:{value:new T.Matrix3()}});
  FILM.quad=new T.Mesh(new T.PlaneGeometry(2,2),FILM.mC);FILM.quad.frustumCulled=false;FILM.sc=new T.Scene();FILM.sc.add(FILM.quad);FILM.oc=new T.OrthographicCamera(-1,1,1,-1,0,1);FILM.v2=new T.Vector2();}
const filmWant=(scene,cam)=>!!(FILM.rt&&filmQ()>0&&!FILM.off&&scene===V3.scene&&cam===V3.cam&&!(UI&&UI.nvg));
/* raw: 07z-grade가 감싸기 전의 그리기 */
function filmRender(raw,scene,cam){const ren=V3.ren,s=ren.getDrawingBufferSize(FILM.v2),w=Math.max(4,s.x),h=Math.max(4,s.y);
  if(FILM.rt.width!==w||FILM.rt.height!==h){FILM.rt.setSize(w,h);const a=Math.max(2,w>>2),b=Math.max(2,h>>2);FILM.b[0].setSize(a,b);FILM.b[1].setSize(a,b);FILM.b[2].setSize(Math.max(2,a>>2),Math.max(2,b>>2));FILM.b[3].setSize(Math.max(2,a>>2),Math.max(2,b>>2));}
  const pass=(m,rt)=>{FILM.quad.material=m;ren.setRenderTarget(rt);raw(FILM.sc,FILM.oc);};
  ren.setRenderTarget(FILM.rt);raw(scene,cam);
  const nk=typeof nightK==='function'&&G?nightK():0,[A,B,C,D]=FILM.b;let U=FILM.mB.uniforms;U.t.value=FILM.rt.texture;U.px.value.set(1/w,1/h);U.th.value=1.25-.55*nk;pass(FILM.mB,A);
  U=FILM.mG.uniforms;const bl=(src,dst,x,y)=>{U.t.value=src.texture;U.d.value.set(x,y);pass(FILM.mG,dst);};
  bl(A,B,1/A.width,0);bl(B,A,0,1/A.height);bl(A,C,1.5/C.width,0);bl(C,D,0,1.5/C.height);bl(D,C,1.5/C.width,1.5/C.height);
  U=FILM.mC.uniforms;U.near.value=cam.near;U.far.value=cam.far;U.px.value.set(1/w,1/h);U.proj.value.set(cam.projectionMatrix.elements[0],cam.projectionMatrix.elements[5]);
  U.cam.value.setFromMatrix4(cam.matrixWorld);U.camY.value=cam.position.y;U.night.value=nk;U.ao.value=filmQ()>1?.75:0;U.haze.value.copy(scene.fog.color);U.time.value=performance.now()%977;
  const sk=FILM.sky&&FILM.sky.material.uniforms;if(sk){U.sunC.value.copy(sk.sunC.value);U.sunD.value.copy(sk.sunD.value);}
  const down=cam.matrixWorld.elements[9];   // 내려다볼수록 대기가 옅다
  U.hK.value=.36*(1-.62*nk)*Math.min(1,Math.max(.12,(.95-down)/.6));U.hD.value=Math.max(9,(V3.fogK||1)*34+(V3.cs?V3.cs.d*.9:0));
  pass(FILM.mC,null);ren.setRenderTarget(null);}

/* 해상도: 높음이면 화면 픽셀 그대로(최대 1.5배) */
{const f=v3PixelRatio;v3PixelRatio=function(){const p=f.apply(this,arguments);if(filmQ()<2||GRADE.levels[GRADE.lv].pr>0)return p;return Math.max(p,Math.min(1.5,window.devicePixelRatio||1)*(typeof FAST==='object'&&!FAST.off?FAST.scale:1));};}
/* 느릴 때 07zzn이 먼저 부른다. 단계를 하나 내렸으면 true */
function filmDown(){if(FILM.force!=null||FILM.q<=0)return false;FILM.q--;if(typeof v3Size==='function')v3Size();return true;}
function filmSet(hi){FILM.force=hi?2:null;try{hi?localStorage.setItem(FILM.key,'2'):localStorage.removeItem(FILM.key);}catch(e){}if(V3.on&&typeof v3Size==='function')v3Size();}

{const f=startView;startView=async function(){const r=await f.apply(this,arguments);try{if(V3.ren&&!FILM.sky){
    const nav=typeof navigator!=='undefined'?navigator:{};FILM.gpu=filmGpu(V3.ren);FILM.q=filmPick(FILM.gpu,nav.hardwareConcurrency||4,typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches);
    if(FILM.q===0){FILM.soft=true;FILM.q=1;if(LITE.mode==='auto'&&!LITE.on){LITE.on=true;liteApply();}}   // 그래픽카드 없이 그리는 PC: 처음부터 저사양
    filmSky();filmInit();v3Size();}}catch(e){console.warn('film',e);}return r;};}
{const f=v3EnvFrame;v3EnvFrame=function(now,dt){const r=f.apply(this,arguments);try{filmLight(dt);}catch(e){if(!FILM.err){FILM.err=1;console.error('film',e);}}return r;};}
{const f=pfxBlast;pfxBlast=function(x,y,z,s){FILM.heat=Math.min(9,FILM.heat+(s||1));return f.apply(this,arguments);};}
/* 설정 '그래픽'에 [높음]: 구석 그늘과 높은 해상도까지 항상 켠다. 고르지 않으면(보통·자동) 기기에 맞춰 스스로 고른다 */
if(typeof document!=='undefined'){const row=()=>{const s=document.getElementById('opt-lite');if(!s||s.dataset.film)return;s.dataset.film='1';
  const o=document.createElement('option');o.value='hi';o.textContent='높음 (좋은 그래픽카드용)';s.appendChild(o);if(LITE.mode==='off'&&FILM.force===2)s.value='hi';
  s.addEventListener('change',e=>{const hi=s.value==='hi';filmSet(hi);if(hi){e.stopImmediatePropagation();liteSet('off');}},true);};
  {const _a=liteApply;liteApply=function(){const r=_a.apply(this,arguments);if(LITE.on&&FILM.force===2)filmSet(false);const s=document.getElementById('opt-lite');if(s&&s.dataset.film&&FILM.force===2&&LITE.mode==='off')s.value='hi';return r;};}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',row);else row();}
