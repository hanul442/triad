/* ===================== 화면: 진영 표식 (2027-01-01) =====================
   판마다 두 진영의 표식(테두리 모양 + 그림 + 색)과 깃발 무늬를 무작위로 뽑는다. 지도 번호에서 뽑으므로 같은 판은 늘 같은 표식이다.
   붙는 곳: 병사 양 어깨와 등, 차량 옆·뒤·지붕과 안테나 깃발, 헬기 옆구리, 전투기 날개와 꼬리, 거점·보급소 깃발, 위쪽 점수판.
   그림은 진영마다 캔버스 두 장뿐이고 새 판에서 그 자리에 다시 그린다: 모형을 다시 만들지 않는다. 바탕색은 진영 색 계열이라 멀리서도 구분된다.
   실제 나라·군대·단체의 표식은 쓰지 않는다. 규칙과 게임 난수는 건드리지 않는다. */
const EMB={tx:{},of:null,S:[null,null,null,null],mat:{},air:{},u:{value:0}};
const EMB_FIELD=[['#1f4e9c','#183a73','#2b66b8','#1d5f8f'],['#a8241e','#7f1a16','#bf3a22','#8f2336'],['#a87a1c'],['#5b3f8f']];
const EMB_INK=['#f4f1e6','#f0c84a','#f4f1e6','#e9dcae','#f7a93b'];
const EMB_EDGE=['#f4f1e6','#15171a','#f0c84a','#15171a'];
/* 그림: -1~1 좌표에 다각형으로. 여러 조각이면 배열 여러 개 */
const embStar=(n,a,b,o)=>Array.from({length:n*2},(_,i)=>{const r=i%2?b:a,t=(o||0)-Math.PI/2+i*Math.PI/n;return [Math.cos(t)*r,Math.sin(t)*r];});
const embMir=p=>[p,p.map(([x,y])=>[-x,y])];
const EMB_SYM={
  star:['별',()=>[embStar(5,.78,.32)]],
  bolt:['번개',()=>[[[.16,-.85],[-.5,.12],[-.06,.12],[-.2,.85],[.5,-.2],[.06,-.2]]]],
  sun:['해',()=>[embStar(12,.82,.5)]],
  peak:['산',()=>[[[-.85,.55],[-.28,-.5],[0,-.05],[.22,-.35],[.85,.55]],[[-.85,.64],[.85,.64],[.85,.76],[-.85,.76]]]],
  trident:['삼지창',()=>[[[-.07,-.85],[.07,-.85],[.07,.85],[-.07,.85]],...embMir([[.58,-.75],[.44,-.5],[.44,-.1],[.07,.1],[.07,.28],[.6,0],[.6,-.5]])]],
  swords:['교차 검',()=>embMir([[-.72,-.78],[-.55,-.72],[.28,.3],[.42,.16],[.52,.26],[.38,.4],[.66,.68],[.56,.78],[.28,.5],[.14,.64],[.04,.54],[.18,.4],[-.72,-.6]])],
  wing:['날개',()=>embMir([[.04,-.1],[.9,-.6],[.78,-.28],[.62,-.2],[.66,.02],[.46,.06],[.46,.28],[.24,.28],[.04,.62]])],
  wolf:['늑대',()=>[[[-.62,-.8],[-.28,-.42],[.28,-.42],[.62,-.8],[.66,-.1],[.34,.3],[.16,.78],[-.16,.78],[-.34,.3],[-.66,-.1]]]],
  crown:['왕관',()=>[[[-.74,-.5],[-.38,0],[0,-.66],[.38,0],[.74,-.5],[.6,.42],[-.6,.42]],[[-.6,.52],[.6,.52],[.6,.68],[-.6,.68]]]],
  tower:['성탑',()=>[[[-.56,-.75],[-.34,-.75],[-.34,-.55],[-.12,-.55],[-.12,-.75],[.12,-.75],[.12,-.55],[.34,-.55],[.34,-.75],[.56,-.75],[.56,-.3],[.4,-.16],[.4,.6],[.58,.76],[-.58,.76],[-.4,.6],[-.4,-.16],[-.56,-.3]]]],
  arrow:['화살촉',()=>[[[0,-.85],[.6,.3],[.18,.14],[0,.8],[-.18,.14],[-.6,.3]]]],
  chev:['갈매기',()=>[0,.42,.84].map(y=>[[0,-.75+y],[.66,-.15+y],[.66,.12+y],[0,-.46+y],[-.66,.12+y],[-.66,-.15+y]])],
  spear:['창날',()=>[[[0,-.9],[.3,-.3],[.1,.02],[.1,.86],[-.1,.86],[-.1,.02],[-.3,-.3]],...embMir([[.24,.1],[.62,-.28],[.62,.05],[.24,.4]])]],
  gem:['마름돌',()=>[[[0,-.8],[.5,0],[0,.8],[-.5,0]]]],
};
const EMB_FRAME=['round','shield','hex','dia','square','octa'],EMB_FLAG=['bars','pales','diag','tri','canton','plain','chevron','quart'];
/* 판 번호 → 두 진영의 표식. 그림·테두리·무늬가 서로 겹치지 않는다 */
function embPick(seed){const r=mulberry((Math.imul((seed|0)+77,2654435761)^0x5bd1e995)|0);for(let i=0;i<4;i++)r();const bag=a=>{a=a.slice();return ()=>a.splice(Math.floor(r()*a.length),1)[0];};
  const S=bag(Object.keys(EMB_SYM)),F=bag(EMB_FRAME),P=bag(EMB_FLAG),pk=a=>a[Math.floor(r()*a.length)];
  return [0,1,2,3].map(n=>{const sym=S();return {n,sym,name:EMB_SYM[sym][0],frame:F(),flag:P(),field:pk(EMB_FIELD[n]),ink:pk(EMB_INK),edge:pk(EMB_EDGE),alt:pk(['#f1eee2','#1b1d20','#e8d9a8','#dfe3e6'])};});}
function embPath(x,p,cx,cy,R){x.beginPath();p.forEach(([a,b],i)=>i?x.lineTo(cx+a*R,cy+b*R):x.moveTo(cx+a*R,cy+b*R));x.closePath();}
function embSym(x,s,cx,cy,R,ink){x.fillStyle=ink;for(const p of EMB_SYM[s.sym][1]()){embPath(x,p,cx,cy,R);x.fill();}
  if(s.sym==='sun'){x.beginPath();x.arc(cx,cy,R*.34,0,7);x.fillStyle=s.field;x.fill();x.beginPath();x.arc(cx,cy,R*.24,0,7);x.fillStyle=ink;x.fill();}
  if(s.sym==='wolf'){x.fillStyle=s.field;for(const q of embMir([[.16,-.08],[.46,-.24],[.36,.06]])){embPath(x,q,cx,cy,R);x.fill();}}
  if(s.sym==='tower'){x.fillStyle=s.field;embPath(x,[[-.14,.76],[-.14,.34],[0,.2],[.14,.34],[.14,.76]],cx,cy,R);x.fill();}
  if(s.sym==='gem'){x.fillStyle=s.field;embPath(x,[[0,-.44],[.27,0],[0,.44],[-.27,0]],cx,cy,R);x.fill();}}
function embFrame(x,f,c,R){const ng=(n,o)=>Array.from({length:n},(_,i)=>{const t=o+i/n*Math.PI*2;return [Math.cos(t),Math.sin(t)];});
  if(f==='round'){x.beginPath();x.arc(c,c,R,0,7);return;}
  if(f==='shield'){x.beginPath();x.moveTo(c-R*.86,c-R*.9);x.lineTo(c+R*.86,c-R*.9);x.lineTo(c+R*.86,c+R*.1);x.quadraticCurveTo(c+R*.8,c+R*.68,c,c+R);x.quadraticCurveTo(c-R*.8,c+R*.68,c-R*.86,c+R*.1);x.closePath();return;}
  embPath(x,f==='hex'?ng(6,Math.PI/6):f==='octa'?ng(8,Math.PI/8):f==='dia'?[[0,-1.06],[1.06,0],[0,1.06],[-1.06,0]]:[[-.84,-.84],[.84,-.84],[.84,.84],[-.84,.84]],c,c,R);}
function embBadge(cv,s){const S=cv.width,x=cv.getContext('2d'),c=S/2,R=S*.455;x.clearRect(0,0,S,S);
  embFrame(x,s.frame,c,R);x.fillStyle=s.edge;x.fill();embFrame(x,s.frame,c,R*.87);x.fillStyle=s.field;x.fill();
  embSym(x,s,c,c+(s.frame==='shield'?-R*.06:0),R*(s.frame==='dia'?.52:.66),s.ink);}
function embFlag(cv,s){const W=cv.width,H=cv.height,x=cv.getContext('2d'),a=s.field,b=s.alt;x.fillStyle=a;x.fillRect(0,0,W,H);x.fillStyle=b;
  const po=p=>{x.beginPath();p.forEach(([u,v],i)=>i?x.lineTo(u*W,v*H):x.moveTo(u*W,v*H));x.closePath();x.fill();};
  if(s.flag==='bars'){x.fillRect(0,0,W,H*.16);x.fillRect(0,H*.84,W,H*.16);}else if(s.flag==='pales'){x.fillRect(0,0,W*.16,H);x.fillRect(W*.84,0,W*.16,H);}
  else if(s.flag==='diag'){po([[0,.72],[.72,0],[1,0],[1,.28],[.28,1],[0,1]]);x.fillStyle=a;po([[0,.84],[.84,0],[1,0],[1,.16],[.16,1],[0,1]]);}
  else if(s.flag==='tri')po([[0,0],[.3,.5],[0,1]]);else if(s.flag==='canton')x.fillRect(0,H*.78,W,H*.22);
  else if(s.flag==='chevron'){po([[0,0],[.2,0],[.46,.5],[.2,1],[0,1],[.26,.5]]);}else if(s.flag==='quart'){x.fillRect(W*.75,0,W*.25,H*.5);x.fillRect(0,H*.5,W*.25,H*.5);}
  const cx=W*(s.flag==='tri'||s.flag==='chevron'?.66:.5),cy=H*(s.flag==='canton'?.4:.5);if(s.flag==='diag'){x.beginPath();x.arc(cx,cy,H*.34,0,7);x.fillStyle=a;x.fill();}
  embSym(x,s,cx,cy,H*(s.flag==='canton'?.3:.34),s.ink);
  // 천 주름과 솔기
  for(let i=0;i<5;i++){const g=x.createLinearGradient(W*i/5,0,W*(i+1)/5,0);g.addColorStop(0,'rgba(0,0,0,.13)');g.addColorStop(.5,'rgba(255,255,255,.07)');g.addColorStop(1,'rgba(0,0,0,.13)');x.fillStyle=g;x.fillRect(W*i/5,0,W/5+1,H);}
  x.fillStyle='rgba(20,18,14,.35)';x.fillRect(0,0,W*.025,H);}
/* 진영 n의 그림 두 장 {badge, flag}. 새 판이면 같은 캔버스에 다시 그린다 */
function embTex(n){if(typeof document==='undefined'||!V3.T)return null;const T=V3.T;n=(n|0)%4;if(EMB.of!==G&&G){EMB.of=G;EMB.S=embPick(G.seed|0);for(const k in EMB.tx)embDraw(+k);}
  if(!EMB.tx[n]){const mk=(w,h)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;};EMB.tx[n]={badge:mk(128,128),flag:mk(192,120)};embDraw(n);}
  return EMB.tx[n];}
function embDraw(n){const t=EMB.tx[n],s=EMB.S[n]||embPick(0)[n];embBadge(t.badge.image,s);embFlag(t.flag.image,s);t.badge.needsUpdate=t.flag.needsUpdate=true;t.url=null;}
/* ---------- 차량 ---------- */
function embVehMat(k,n){const t=embTex(n),had=VX.mats.has(k+n),m=vxMat(k+n,{c:'#ffffff',map:t&&t[k==='flg'?'flag':'badge'],r:.75,mt:.05,dk:k==='flg'?.1:.45});if(!had){m.alphaTest=.45;if(k==='flg')m.side=V3.T.DoubleSide;else{m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-2;}}return m;}
{const _k=vxKit;vxKit=function(){const K=_k.apply(this,arguments),m=K.m,T=V3.T;
  const pl=(w,h,x,y,z,k,par,r)=>{const o=K.B(w,.02,h,x,y,z,k,par,r);o.geometry.dispose();o.geometry=new T.PlaneGeometry(w*m,h*m);o.castShadow=false;return o;};
  K.mark=(n,at,face,s,par)=>{const S=s*1.55,e=.03,H=Math.PI/2;
    if(face==='y')pl(S,S,at[0],at[1]+e,at[2],'emb',par,[-H,0,-H]);else if(face[0]==='z'){const g=face[1]==='+'?1:-1;pl(S,S,at[0],at[1],at[2]+e*g,'emb',par,[0,g>0?0:Math.PI,0]);}
    else{const g=face[1]==='+'?1:-1;pl(S,S,at[0]+e*g,at[1],at[2],'emb',par,[0,g*H,0]);}};
  const an=K.ant;let nf=0;K.ant=(x,y,z,h,par)=>{an(x,y,z,h,par);if(!nf++&&h>=1.2)pl(.78,.48,x-.42,y+h*.84,z,'flg',par,[0,Math.PI,0]);};   // 첫 안테나에 작은 깃발
  return K;};}
/* ---------- 항공기: 겉면에 광선을 쏘아 평평한 자리를 찾아 붙인다(모형마다 한 번만) ---------- */
function embAirMat(n){if(EMB.mat[n])return EMB.mat[n];const t=embTex(n);return EMB.mat[n]=new V3.T.MeshStandardMaterial({map:t&&t.badge,alphaTest:.45,roughness:.7,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});}
function embAirSpots(key,tpl){if(EMB.air[key])return EMB.air[key];const T=V3.T,c=tpl.clone();c.position.set(0,0,0);c.rotation.set(0,0,0);c.scale.set(1,1,1);c.updateMatrixWorld(true);const M=[],box=new T.Box3();
  const walk=(o,rot)=>{rot=rot||o.userData.rotor||o.userData.trot;if(o.isMesh&&!rot&&o.material&&!o.material.transparent){M.push(o);box.expandByObject(o);}for(const q of o.children)walk(q,rot);};walk(c,false);
  const ry=new T.Raycaster(),out=[],hit=(x,y,z,d)=>{ry.set(new T.Vector3(x,y,z),d);const h=ry.intersectObjects(M,false)[0];return h||null;},Z=box.max.z+2,Y=box.max.y+2;
  // 자리 하나의 점수: 가운데와 네 귀가 얼마나 고른가
  const try_=(f,s,lim)=>{const C=f(0,0);if(!C)return null;let dv=0;for(const [a,b] of [[1,1],[1,-1],[-1,1],[-1,-1]]){const h=f(a*s*.36,b*s*.36);if(!h)return null;dv=Math.max(dv,Math.abs(h.distance-C.distance));}return dv>lim?null:{p:C.point,d:C.distance,dv};};
  if(key==='jet'){for(const s of [-1,1]){for(const up of [1,-1]){const q=try_((a,b)=>hit(-1.7+a,up>0?Y:box.min.y-2,s*3+b,new T.Vector3(0,-up,0)),1.5,.5);if(q)out.push({x:q.p.x,y:q.p.y+up*.04,z:q.p.z,f:up>0?'y+':'y-',s:1.5});}
      const q=try_((a,b)=>hit(-6.5+a,2.1+b,s*Z,new T.Vector3(0,0,-s)),1,.3);if(q)out.push({x:q.p.x,y:q.p.y,z:q.p.z+s*.04,f:s>0?'z+':'z-',s:1});}}
  else for(const s of [-1,1]){let best=null;for(const sz of [1.5,1.15,.8]){for(let x=box.max.x*.55;x>box.min.x*.6;x-=.35)for(let y=box.min.y+.7;y<box.max.y-.5;y+=.25){const q=try_((a,b)=>hit(x+a,y+b,s*Z,new T.Vector3(0,0,-s)),sz,.16);if(!q)continue;const sc=-q.dv*4-Math.abs(x+1)*.12+Math.abs(q.p.z)*.15;if(!best||sc>best.sc)best={sc,x:q.p.x,y:q.p.y,z:q.p.z+s*(.04+q.dv),f:s>0?'z+':'z-',s:sz};}if(best)break;}if(best)out.push(best);}
  return EMB.air[key]=out;}
function embAir(c,key,n){if(!V3.T||typeof document==='undefined')return c;try{const T=V3.T,H=Math.PI/2;for(const a of embAirSpots(key,c)){const g=EMB.pg||(EMB.pg=new T.PlaneGeometry(1,1)),o=new T.Mesh(g,embAirMat(n));o.scale.setScalar(a.s);o.position.set(a.x,a.y,a.z);
    o.rotation.set(a.f==='y+'?-H:a.f==='y-'?H:0,a.f==='z-'?Math.PI:0,a.f==='y+'?-H:a.f==='y-'?H:0);o.userData.keepGeo=o.userData.keepMat=o.userData.emb=1;c.add(o);}}catch(e){if(!EMB.err){EMB.err=1;console.error('emblem',e);}}return c;}
{const _m=v3AirModel;v3AirModel=function(u,g){const r=_m.apply(this,arguments);if(u.type==='gunship'){const c=g.children[g.children.length-1];if(c)embAir(c,'ah64',u.nat);}return r;};}
if(typeof alModelFor==='function'){const _a=alModelFor;alModelFor=function(u){const t=_a(u),k='al'+u.type+(typeof natEast==='function'&&natEast(u.nat)?'e':'w')+(typeof isRok==='function'&&isRok(u.nat)?'r':'')+u.nat,C=EMB.al||(EMB.al={});if(!C[k])C[k]=embAir(t.clone(),k,u.nat);return C[k];};}
if(typeof acHuey==='function'){const _h=acHuey;acHuey=function(n){const r=_h(n);embAir(r.userData.body,'huey',n);return r;};}
if(typeof acSurion==='function'){const _h=acSurion;acSurion=function(n){const r=_h(n);embAir(r.userData.body,'kuh',n);return r;};}
{const _j=v3JetModel;v3JetModel=function(){const g=_j.apply(this,arguments);if(EMB.cur!=null&&g.children[0])embAir(g.children[0],'jet',EMB.cur);return g;};
 const wr=f=>function(j){const q=EMB.cur;EMB.cur=j&&j.n!=null?j.n:null;try{return f.apply(this,arguments);}finally{EMB.cur=q;}};v3StrikeJet=wr(v3StrikeJet);v3Jet=wr(v3Jet);}
/* ---------- 깃발: 바람에 물결친다 ---------- */
function embFlagMat(n){const k='fl'+n;if(EMB.mat[k])return EMB.mat[k];const T=V3.T,t=embTex(n),m=new T.MeshStandardMaterial({map:t&&t.flag,roughness:.9,side:T.DoubleSide});
  m.onBeforeCompile=function(s,r){const P=T.Material.prototype.onBeforeCompile;if(P)P.call(this,s,r);s.uniforms.fT=EMB.u;
    s.vertexShader='uniform float fT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{float k=-position.x;float ph=k*17.-fT*6.+modelMatrix[3].x*3.;transformed.z+=sin(ph)*.085*k+sin(ph*.53+position.y*9.)*.05*k;transformed.y-=k*k*.16;}');};
  m.customProgramCacheKey=()=>'flag'+(T.Material.prototype.customProgramCacheKey.call(m)||'');return EMB.mat[k]=m;}
function embFlagGeo(w,h){const k=w+'x'+h,C=EMB.fg||(EMB.fg={});if(C[k])return C[k];const g=new V3.T.PlaneGeometry(w,h,12,3),u=g.attributes.uv;g.translate(-w/2,0,0);for(let i=0;i<u.count;i++)u.setX(i,1-u.getX(i));return C[k]=g;}
{const _b=v3BuildSites;v3BuildSites=function(){const r=_b.apply(this,arguments);if(!G||typeof document==='undefined')return r;const T=V3.T,g=V3.G.sites;
  const F=g.children.filter(o=>o.userData.flag&&o.geometry.type==='PlaneGeometry'),W=G.objs.map(o=>G.map[o.r][o.c]).filter(x=>x.owner!=null&&x.t!=='rubble').map(x=>x.owner);
  if(F.length===W.length)F.forEach((o,i)=>{o.geometry.dispose();o.material.dispose();o.geometry=embFlagGeo(.5,.31);o.material=embFlagMat(W[i]);o.position.y-=.05;o.userData.keepGeo=o.userData.keepMat=1;});
  // 보급소(출발 지역)마다 높은 깃대 하나
  for(const n of G.order){let d=null;try{d=depotOf(n);}catch(e){}if(!d)continue;const y=v3TopAt(d.x,d.z),x=d.x+.42,z=d.z-.42;const p=new T.Mesh(new T.CylinderGeometry(.012,.016,1.15,6),V3.M.steel);p.position.set(x,y+.575,z);p.castShadow=true;g.add(p);
    const o=new T.Mesh(embFlagGeo(.62,.39),embFlagMat(n));o.position.set(x,y+.92,z);o.userData.flag=o.userData.keepGeo=o.userData.keepMat=1;o.castShadow=true;g.add(o);}
  return r;};}
{const _f=v3Frame;v3Frame=function(now){EMB.u.value=((now||0)/1000)%3600;if(EMB.of!==G)embTex(0);return _f.apply(this,arguments);};}
/* ---------- 위쪽 점수판: 점수 옆에 표식 ---------- */
function embHud(el){for(const [i,n] of G.order.entries()){const e=el.querySelectorAll('.spec-sc')[i];if(!e||e.querySelector('img'))continue;const t=embTex(n);if(!t)return;if(!t.url)t.url=t.badge.image.toDataURL();
  e.insertAdjacentHTML('afterbegin',`<img src="${t.url}" alt="${EMB.S[n].name} 표식" title="${NATS[n].name}: ${EMB.S[n].name} 표식" style="width:1.15em;height:1.15em;vertical-align:-.2em;margin-right:.2em">`);}}
