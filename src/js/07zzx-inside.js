/* ===================== 화면: 실내 보기 (2027-01-01) =====================
   지붕을 걷어 안의 방·가구·병사를 본다. 예전 단면도(07f v3CutMap)는 도시 그물을 칸마다 고쳐 써서, 그 뒤에 붙은 벽 무늬·창·옥상 소품이
   공중에 남았다. 지금은 재질 셰이더에서 보고 있는 건물 한 채의 자르는 높이 위쪽 조각을 버린다: 무엇이 붙어 있든 함께 걷히고,
   그물을 다시 만들지 않아 렉이 없다. 안쪽(벽·칸막이·계단·가구)은 그 건물 몫만 작은 그물 하나로 만든다.
   관전 중 '실내 보기' 단추나 I 키. 화면 가운데에 가장 가까운, 병사가 든 건물을 고른다. */
const INS={on:0,box:{value:null},y:{value:0},y0:{value:0},sig:'',g:null,t:0,R:3.2};
function insClip(mat){const b=mat.onBeforeCompile,k0=mat.customProgramCacheKey;mat._ins=1;if(!INS.box.value)INS.box.value=new V3.T.Vector4();
  mat.onBeforeCompile=function(sh){if(b)b.apply(this,arguments);if(!sh.fragmentShader.includes('#include <clipping_planes_fragment>'))return;sh.uniforms.insB=INS.box;sh.uniforms.insY=mat===V3.M.slab?INS.y0:INS.y;
    sh.vertexShader='varying vec3 vIns;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{vec4 iq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\niq=instanceMatrix*iq;\n#endif\nvIns=(modelMatrix*iq).xyz;}');
    sh.fragmentShader='varying vec3 vIns;uniform vec4 insB;uniform float insY;\n'+sh.fragmentShader.replace('#include <clipping_planes_fragment>','if(insY>0.&&vIns.y>insY&&vIns.x>insB.x&&vIns.x<insB.y&&vIns.z>insB.z&&vIns.z<insB.w)discard;\n#include <clipping_planes_fragment>');};
  mat.customProgramCacheKey=function(){return k0.call(this)+'I';};}
{const _f=v3FowMat;v3FowMat=function(mat){_f(mat);insClip(mat);};}
/* 안개를 안 입히는 재질(유리·층 바닥·간판)도 처음 지붕을 걷을 때 한 번 같이 묶는다 */
function insAll(){for(const k of ['city','sites']){const g=V3.G[k];if(g)g.traverse(o=>{for(const m of o.material?[].concat(o.material):[])if(!m._ins&&!m.isShaderMaterial&&!m.isSpriteMaterial){insClip(m);m.needsUpdate=true;}});}}
/* 같은 건물 칸만으로 된 네모를 (r,c)에서부터 넓혀 간다 */
function insRect(r,c){const b=G.map[r][c].blk,same=(a,d)=>inb(a,d)&&G.map[a][d].t==='bldg'&&(a===r&&d===c||b!=null&&G.map[a][d].blk===b);let r0=r,r1=r,c0=c,c1=c;
  for(let k=0;k<8;k++){let ch=false;const row=a=>{for(let d=c0;d<=c1;d++)if(!same(a,d))return false;return true;},col=d=>{for(let a=r0;a<=r1;a++)if(!same(a,d))return false;return true;};
    if(r1-r0<3){if(row(r0-1)){r0--;ch=true;}else if(row(r1+1)){r1++;ch=true;}}if(c1-c0<3){if(col(c0-1)){c0--;ch=true;}else if(col(c1+1)){c1++;ch=true;}}if(!ch)break;}
  return {r0,r1,c0,c1};}
function insPick(){const s=V3.cs,vs=G.fog?visSet(G.viewer):null;let b=null,bd=INS.R+Math.min(3,s.d*.12);
  for(const u of G.units){if(UT[u.type].cls!=='inf'||u.inV||G.fog&&!seen(u,G.viewer,vs))continue;const x=cell(u.r,u.c);if(x.t!=='bldg')continue;const d=Math.hypot(u.x-s.x,u.z-s.z)-(INS.u===u.id?.8:0);if(d<bd){bd=d;b=u;}}
  if(b)INS.u=b.id;else INS.u=null;return b?{r:b.r,c:b.c,lv:Math.max(0,Math.min(Math.floor(curFl(b)+.05),roofFl(cell(b.r,b.c))-1))}:null;}
function insDrop(){if(INS.g){V3.scene.remove(INS.g);INS.g.traverse(o=>{if(o.geometry)o.geometry.dispose();});INS.g=null;}INS.y.value=INS.y0.value=0;INS.sig='';}
function insBuild(p){const q=insRect(p.r,p.c),T=V3.T;const D={P:[],C:[],K:[]},L=[],sh=new T.Color('#b4afa6');const g=new T.Group();let a=null;
  for(let r=q.r0;r<=q.r1;r++)for(let c=q.c0;c<=q.c1;c++){const x=G.map[r][c];if(roofFl(x)<=p.lv)continue;const b=bldgBox(r,c);a=a?[Math.min(a[0],b[0]),Math.max(a[1],b[1]),Math.min(a[2],b[2]),Math.max(a[3],b[3])]:b.slice();
    insTile(D,r,c,x,b,p.lv,sh,q);}
  if(!a)return insDrop();insAll();v3FloorMesh(g,D,L);g.traverse(o=>{if(o.isMesh)o.receiveShadow=false;});   // 걷어 낸 지붕의 그림자가 방 바닥을 까맣게 덮지 않게
  V3.scene.add(g);INS.g=g;const e=.16;INS.box.value.set(a[0]-e,a[1]+e,a[2]-e,a[3]+e);INS.y.value=.06+p.lv*FLOOR_H+FLOOR_H*CUT_SILL;INS.y0.value=.0605;}   // 건물 밑 기초판(윗면 .07)은 방 바닥(.062)을 덮지 않게 걷는다
function insHide(v){for(const k of ['fpvG','fpvP','occG'])if(V3[k])V3[k].visible=!v;}   // 도면식 겹침 표시는 진짜 안이 보이는 동안 끈다
/* 칸 하나의 속: 바닥과 계단은 예전 단면 코드(v3CutTile)를 쓰고, 같은 건물로 이어진 칸 사이 벽은 가운데를 터서 방을 잇는다. 가구를 더한다 */
function insTile(D,r,c,x,b,lv,sh,q){const T=V3.T,k=key(r,c);v3CutTile(D,[],r,c,x,b[0],b[1],b[2],b[3],lv,bldgH(x)*FLOOR_H,sh);
  const y=.063+lv*FLOOR_H,m=MU,st=v3Stair(r,c),R=i=>v3Hash(k,700+lv*31+i),C=s=>new T.Color(s);
  const free=(px,pz,w)=>!(Math.abs(px-(st.sx+st.ax*STAIR_L/2))<STAIR_L/2+w+.02&&Math.abs(pz-st.sz)<STAIR_W+w+.02);
  const box=(px,pz,w,h,d,col,y0)=>v3DBox(D,px-w/2,px+w/2,y+(y0||0),y+(y0||0)+h,pz-d/2,pz+d/2,C(col),k);
  // 벽을 따라 책상·의자·침대·선반·소파
  for(let i=0;i<5;i++){const sd=i%4,f=.2+.6*R(i),in_=.1+.03*R(i+9);const px=sd===0?b[0]+in_:sd===1?b[1]-in_:b[0]+(b[1]-b[0])*f,pz=sd===2?b[2]+in_:sd===3?b[3]-in_:b[2]+(b[3]-b[2])*f;if(!free(px,pz,.08)||R(i+20)<.15)continue;
    const al=sd<2,w=(a,d)=>al?[d,a]:[a,d],t=Math.floor(R(i+30)*4),nx=sd===0?1:sd===1?-1:0,nz=sd===2?1:sd===3?-1:0;
    if(t===0){const [W,Z]=w(1.3*m,.65*m);box(px,pz,W,.05*m,Z,'#8a6a45',.7*m);box(px,pz,W*.9,.68*m,Z*.16,'#5c4630');box(px,pz,.38*m,.26*m,.06*m,'#1d2023',.76*m);box(px+nx*.6*m,pz+nz*.6*m,.42*m,.42*m,.42*m,'#3f4a55');}
    else if(t===1){const [W,Z]=w(1.95*m,.9*m);box(px,pz,W,.36*m,Z,'#5d5348');box(px,pz,W*.96,.14*m,Z*.94,'#b9b3a4',.36*m);box(px+(al?0:W*.38),pz+(al?Z*.38:0),al?Z*.5*.6:.3*m,.1*m,al?.3*m:Z*.6,'#dad6cb',.5*m);}
    else if(t===2){const [W,Z]=w(1.1*m,.35*m);for(const h of [.05,.55,1.05])box(px,pz,W,.05*m,Z,'#6a5237',h*m);box(px,pz,W*.8,.3*m,Z*.7,['#7d3b2f','#35506a','#4d6140'][i%3],.1*m);box(px,pz,W*.6,.25*m,Z*.7,'#a08d5c',.6*m);}
    else{const [W,Z]=w(1.7*m,.75*m);box(px,pz,W,.4*m,Z,'#4d5a4b');box(px-nx*.28*m,pz-nz*.28*m,al?.2*m:W,.45*m,al?Z:.2*m,'#435042',.4*m);}}
  const mx=(b[0]+b[1])/2+(R(50)-.5)*.3,mz=(b[2]+b[3])/2+(R(51)-.5)*.3;if(free(mx,mz,.12)){box(mx,mz,2.4*m,.02*m,1.7*m,['#6b3d34','#39495c','#6d6246'][Math.floor(R(52)*3)],.005*m);
    if(R(53)<.6){box(mx,mz,1.2*m,.05*m,.8*m,'#7c6040',.68*m);for(const [a,d] of [[-.5,-.3],[.5,-.3],[-.5,.3],[.5,.3]])box(mx+a*m,mz+d*m,.06*m,.68*m,.06*m,'#4c3a27');}}}
function insFrame(){if(V3.press&&G&&V3.on&&typeof PR!=='undefined'&&PR.in)return insPress();if(!INS.on||!G||!V3.on||V3.press){if(INS.g||INS.y.value)insDrop();return;}const now=performance.now();if(now-INS.t<200)return;INS.t=now;
  const p=insPick();if(!p)return insDrop();const x=G.map[p.r][p.c],sig=[G.seed,p.r,p.c,p.lv,Math.round(x.bhp/x.bmax*6)].join();if(sig===INS.sig)return;insDrop();INS.sig=sig;
  try{insBuild(p);}catch(e){INS.on=0;insDrop();console.error('inside',e);}}
/* 기자가 방 안에 있을 때: 지붕은 걷지 않고(천장·창이 그대로) 방·가구만 깐다. 층 바닥판 바로 위에 놓는다 */
function insPress(){const now=performance.now();if(now-INS.t<200)return;INS.t=now;const p=PR.in,x=G.map[p.r][p.c];if(x.t!=='bldg'){insDrop();return;}const sig=['P',G.seed,p.r,p.c,p.lv,Math.round(x.bhp/x.bmax*6)].join();if(sig===INS.sig)return;insDrop();INS.sig=sig;
  try{INS.full=1;try{insBuild(p);}finally{INS.full=0;}if(INS.g){INS.g.position.y=.0085;const m=V3.M.inner;if(!V3.M.innerP){const q=V3.M.innerP=new V3.T.MeshStandardMaterial({vertexColors:true,roughness:.95,side:V3.T.DoubleSide,emissive:'#5a5145',emissiveIntensity:.5});q.customProgramCacheKey=()=>'innP';v3FowMat(q);}INS.g.traverse(o=>{if(o.material===m)o.material=V3.M.innerP;});}INS.y.value=INS.y0.value=0;}catch(e){insDrop();INS.sig=sig;console.error('inside',e);}}
{const _v=v3Frame;v3Frame=function(){insFrame();insHide(!!INS.g);return _v.apply(this,arguments);};}
function insToggle(v){INS.on=v==null?!INS.on:!!v;INS.t=0;if(INS.on&&typeof toast==='function'&&!insPick())toast('화면 가까이에 병사가 든 건물이 없습니다. 건물 쪽으로 옮기면 지붕이 걷힙니다');if(typeof renderActbar==='function')renderActbar();}
if(typeof document!=='undefined'&&document.addEventListener){
  document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-act="inside"]'))insToggle();});
  document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.target.closest&&e.target.closest('input,select,textarea')||!G||!specOn())return;if(e.key==='i'||e.key==='I')insToggle();},true);}
