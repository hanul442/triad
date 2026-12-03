/* ===================== 3D: 땅 위 영역 색조와 전선 띠 =====================
   05p-front의 영역(지금 화면이 보는 세력이 아는 영역)을 땅에 옅게 칠한다. 작전 지도에 색연필로 칠한 느낌.
   - 땅 셰이더(07-view3d 안개와 같은 방식)에 영역 텍스처 둘을 얹는다: 세력 색(칸마다)과 전선·교전 표시(칸을 2×2로 나눠 띠를 가늘게).
   - 세력 땅: 그 세력 색으로 살짝 물든다. 교전 지역: 붉은 빗금. 전선(서로 적인 땅이 맞닿은 곳): 밝은 띠가 천천히 숨 쉬듯 빛난다.
   - 높이 볼수록 진하고, 낮게 내려 보면 거의 안 보인다(눈높이에서는 땅 질감이 먼저). 기자 카메라·종군 시점에서는 끈다.
   - J 키(또는 작은 지도의 [전선] 버튼)로 켜고 끈다. 상태는 localStorage triad-fr. 건물·나무·부대는 건드리지 않는다. */
const FR3={on:true,ver:-1,src:null,R:2,k:0};
function fr3Load(){try{const v=localStorage.getItem('triad-fr');if(v!=null)FR3.on=v!=='0';}catch(e){}}
function fr3Save(){try{localStorage.setItem('triad-fr',FR3.on?'1':'0');}catch(e){}}
function fr3Set(on){FR3.on=on==null?!FR3.on:!!on;fr3Save();FR3.ver=-1;if(typeof mmDraw==='function')try{mmDraw();}catch(e){}
  if(typeof toast==='function'&&typeof document!=='undefined')toast(FR3.on?'영역·전선 표시 켬 (J)':'영역·전선 표시 끔 (J)');}
const fr3Hex=h=>{const s=String(h).replace('#','');return [parseInt(s.slice(0,2),16),parseInt(s.slice(2,4),16),parseInt(s.slice(4,6),16)];};
function fr3Tex(){const T=V3.T;const R=FR3.R,W=N*R;
  if(!FR3.cT||FR3.cT.image.width!==N){if(FR3.cT)FR3.cT.dispose();FR3.cD=new Uint8Array(N*N*4);FR3.cT=new T.DataTexture(FR3.cD,N,N);FR3.cT.magFilter=FR3.cT.minFilter=T.LinearFilter;FR3.cT.needsUpdate=true;FR3.ver=-1;}
  if(!FR3.lT||FR3.lT.image.width!==W){if(FR3.lT)FR3.lT.dispose();FR3.lD=new Uint8Array(W*W*4);FR3.lT=new T.DataTexture(FR3.lD,W,W);FR3.lT.magFilter=FR3.lT.minFilter=T.LinearFilter;FR3.lT.needsUpdate=true;FR3.ver=-1;}
  FR3.u=FR3.u||{map:{value:null},line:{value:null},n:{value:N},k:{value:0},t:{value:0}};FR3.u.map.value=FR3.cT;FR3.u.line.value=FR3.lT;FR3.u.n.value=N;}
/* 영역이 바뀌면 텍스처를 다시 채운다 */
function fr3Upd(){if(!V3.T||!G||typeof frView!=='function')return;fr3Tex();const F=frView();if(!F)return;const key=F.ver+'|'+frViewer();if(FR3.ver===key&&FR3.src===F)return;FR3.ver=key;FR3.src=F;
  const C=MAPCOL.map(fr3Hex);const d=FR3.cD;
  for(let i=0;i<N*N;i++){const o=F.own[i];const j=i*4;if(o>=0&&!F.con[i]){const c=C[o]||[200,200,200];d[j]=c[0];d[j+1]=c[1];d[j+2]=c[2];d[j+3]=255;}else{d[j]=d[j+1]=d[j+2]=0;d[j+3]=0;}}
  // 경계 없는 칸은 이웃 색을 빌려 와서(알파 0) 선형 보간 때 검게 번지지 않게
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){const j=(r*N+c)*4;if(d[j+3])continue;for(const [a,b] of [[0,1],[1,0],[0,-1],[-1,0]]){const R2=r+a,C2=c+b;if(R2<0||C2<0||R2>=N||C2>=N)continue;const k=(R2*N+C2)*4;if(d[k+3]){d[j]=d[k];d[j+1]=d[k+1];d[j+2]=d[k+2];break;}}}
  FR3.cT.needsUpdate=true;
  const R=FR3.R,W=N*R,L=FR3.lD;L.fill(0);const own=(r,c)=>r<0||c<0||r>=N||c>=N?-1:F.con[r*N+c]?-2:F.own[r*N+c];
  for(let y=0;y<W;y++)for(let x=0;x<W;x++){const r=(y/R)|0,c=(x/R)|0;const a=own(r,c);const j=(y*W+x)*4;
    if(a===-2){L[j+1]=255;continue;}if(a<0)continue;
    // 이 작은 칸이 붙은 이웃 칸(같은 칸 안이면 건너뜀)
    let edge=0;for(const [dy,dx] of [[0,1],[1,0],[0,-1],[-1,0]]){const r2=((y+dy)/R)|0,c2=((x+dx)/R)|0;if(y+dy<0||x+dx<0||y+dy>=W||x+dx>=W)continue;if(r2===r&&c2===c)continue;
      const b=own(r2,c2);if(b===-2||b>=0&&b!==a&&frFoe(a,b)){edge=1;break;}}
    if(edge)L[j]=255;}
  FR3.lT.needsUpdate=true;}
const FR3_GLSL='uniform sampler2D frMap;uniform sampler2D frLine;uniform float frN;uniform float frK;uniform float frT;\n';
const FR3_FRAG=`{vec2 fu=vFowW/frN;vec4 fa=texture2D(frMap,fu);vec4 fl=texture2D(frLine,fu);
  float k=frK;vec3 c0=gl_FragColor.rgb;
  vec3 tint=fa.rgb*(.55+.45*dot(c0,vec3(.3,.59,.11))*2.);
  c0=mix(c0,tint,fa.a*k*.26);
  float hs=step(.62,fract((vFowW.x+vFowW.y)*2.2));c0=mix(c0,vec3(.86,.25,.18),fl.g*hs*k*.38);
  float band=smoothstep(.55,.95,fl.r);float pul=.82+.18*sin(frT*2.4+(vFowW.x-vFowW.y)*.7);
  c0=mix(c0,vec3(1.,.93,.78),band*k*.5*pul);
  gl_FragColor.rgb=c0;}
#include <fog_fragment>`;
/* 땅 재질에 한 번만 얹는다 */
function fr3Hook(){const M=V3.M;if(!M||!M.terr||M.terr.userData.frHook)return;fr3Tex();const m=M.terr;m.userData.frHook=1;const prev=m.onBeforeCompile;const pk=m.customProgramCacheKey;
  m.onBeforeCompile=function(sh,ren){if(prev)prev.call(this,sh,ren);if(!sh.fragmentShader.includes('vFowW'))return;
    sh.uniforms.frMap=FR3.u.map;sh.uniforms.frLine=FR3.u.line;sh.uniforms.frN=FR3.u.n;sh.uniforms.frK=FR3.u.k;sh.uniforms.frT=FR3.u.t;
    const i=sh.fragmentShader.lastIndexOf('#include <fog_fragment>');if(i<0)return;
    sh.fragmentShader=FR3_GLSL+sh.fragmentShader.slice(0,i)+FR3_FRAG+sh.fragmentShader.slice(i+'#include <fog_fragment>'.length);};
  m.customProgramCacheKey=function(){return (pk?pk.call(this):'')+'fr';};m.needsUpdate=true;}
if(typeof v3BuildWorld==='function'){const _b=v3BuildWorld;v3BuildWorld=function(){const r=_b.apply(this,arguments);try{fr3Hook();FR3.ver=-1;fr3Upd();}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}return r;};}
/* 매 화면: 세기(카메라 높이)와 텍스처 */
function fr3Frame(now){if(!FR3.u||!V3.cs)return;let k=0;
  if(FR3.on&&G&&!G.boot&&!V3.press){const d=V3.cs.d||14;k=.12+.88*Math.max(0,Math.min(1,(d-8)/24));}
  FR3.k+=(k-FR3.k)*.15;FR3.u.k.value=FR3.k;FR3.u.t.value=(now||0)/1000;
  if(FR3.k>.01)try{fr3Upd();}catch(e){}}
if(typeof v3Frame==='function'){const _f=v3Frame;v3Frame=function(now){try{fr3Frame(now);}catch(e){}return _f.apply(this,arguments);};}
if(typeof document!=='undefined'){fr3Load();
  window.addEventListener('keydown',e=>{if(e.key!=='j'&&e.key!=='J'||e.ctrlKey||e.metaKey||e.altKey||e.target&&/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;if(!G||G.boot&&!G.spec)return;fr3Set();});}
