/* ===================== 3D: 거점 시설이 맞은 만큼 부서진 모습 (05o5-lmdmg) =====================
   07l2-lmk가 거점 모형을 다 지은 뒤(합치기 전) lmBreak가 부서진 정도(lmdLevel)와 맞은 자리(o.lmd.h)대로 부순다.
   - 맞은 자리 둘레: 높고 가는 것(조명탑·철탑·굴뚝·깃대·안테나)은 바깥으로 쓰러지거나 기울고, 작은 것(간판·등·차양·소품)은
     날아가거나 땅에 떨어지고, 가운데 크기 것은 기울며 주저앉는다. 그을린 색으로 바뀐다.
   - 합친 뒤 lmDent가 큰 덩어리(관중석·지붕·터미널 몸체)의 꼭짓점을 맞은 자리에서 아래로 꺼뜨린다(관중석이 무너져 내린 모양).
   - 맞은 자리마다 콘크리트 덩어리·철근 잔해. 다 부서지면(폐허) 거의 모든 것이 내려앉고 연기가 오른다.
   - 건물 거점은 건물 내구가 깎인 만큼 옥상 장식(돔·첨탑·철탑·간판)이 무작위로 부서진다(맞은 자리 대신).
   - 거점 모형만 다시 짓는다(G.lmdV가 바뀌면, 0.4초에 한 번까지). 도시 전체를 다시 짓지 않는다. */
const LMV={dt:400};
function lmDarkMat(m){if(!m||!m.color||m.emissiveMap||!m.isMeshStandardMaterial)return m;const C=V3.lmDark||(V3.lmDark=new Map());let d=C.get(m);
  if(!d){d=m.clone();d.color=m.color.clone().multiplyScalar(.42);d.color.offsetHSL(0,-.15,0);if(d.emissive&&m.emissiveIntensity)d.emissiveIntensity=0;if(typeof v3FowMat==='function'&&V3.fowU)v3FowMat(d);C.set(m,d);}return d;}
const lmdHashK=o=>(o.r*977+o.c*131+((G&&G.seed)|0))>>>0;
function lmBreak(c,o){const D=typeof lmdLevel==='function'?lmdLevel(o):0;const hits=(o.lmd&&o.lmd.h)||[];if(D<.03&&!hits.length)return;
  const T=V3.T,g=c.g,M=c.M,H=v3Hash,K=lmdHashK(o),ruin=D>=.999;g.updateMatrixWorld(true);const gy=c.bl?c.top:0;const gp=g.position;
  const meshes=[];g.traverse(m=>{if(m.isMesh)meshes.push(m);});
  const info=meshes.map((m,i)=>{const b=new T.Box3().setFromObject(m);const sx=b.max.x-b.min.x,sy=b.max.y-b.min.y,sz=b.max.z-b.min.z;
    const cx=(b.min.x+b.max.x)/2,cz=(b.min.z+b.max.z)/2;let s=0,hx=null,hz=null;
    for(const h of hits){const d=Math.hypot(cx-h.x,cz-h.z);const v=1-d/(h.r+Math.max(sx,sz)*.3);if(v>s){s=v;hx=h.x;hz=h.z;}}
    return {m,i,b,sx,sy,sz,cx,cz,s,hx,hz,big:Math.max(sx,sz)>.3};});
  // 높고 가는 것(철탑은 막대 여러 개)을 xz 자리로 묶어 한 덩어리로 쓰러뜨린다
  // 서로 닿은 것끼리 한 덩어리(철탑의 막대들, 조명탑 기둥과 등 머리): 상자가 겹치면 묶는다
  const sm=info.filter(q=>!q.big);const par=sm.map((q,i)=>i);const fd=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i;};const e=.008;
  for(let i=0;i<sm.length;i++){const A=sm[i].b;for(let k=i+1;k<sm.length;k++){const B=sm[k].b;
    if(A.min.x-e<=B.max.x&&B.min.x-e<=A.max.x&&A.min.z-e<=B.max.z&&B.min.z-e<=A.max.z&&A.min.y-e<=B.max.y&&B.min.y-e<=A.max.y){const a=fd(i),b=fd(k);if(a!==b)par[a]=b;}}}
  const cl=new Map();sm.forEach((q,i)=>{const k=fd(i);let a=cl.get(k);if(!a)cl.set(k,a=[]);a.push(q);});
  const done=new Set();const pivotAt=(x,y,z)=>{const p=new T.Group();p.position.set(x-gp.x,y,z-gp.z);g.add(p);p.updateMatrixWorld(true);return p;};
  const away=(q,seed)=>{if(q.hx!=null&&Math.hypot(q.cx-q.hx,q.cz-q.hz)>.02)return Math.atan2(q.cz-q.hz,q.cx-q.hx);return H(K,seed)*6.283;};
  const tip=(p,dir,ang)=>{// 수평축을 중심으로 dir 쪽으로 ang만큼 넘어진다
    const ax=new T.Vector3(Math.sin(dir),0,-Math.cos(dir));p.quaternion.setFromAxisAngle(ax,-ang);};
  let ci=0;
  for(const [,L] of cl){ci++;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,z0=1e9,z1=-1e9,s=0,hx=null,hz=null;
    for(const q of L){x0=Math.min(x0,q.b.min.x);x1=Math.max(x1,q.b.max.x);y0=Math.min(y0,q.b.min.y);y1=Math.max(y1,q.b.max.y);z0=Math.min(z0,q.b.min.z);z1=Math.max(z1,q.b.max.z);if(q.s>s){s=q.s;hx=q.hx;hz=q.hz;}}
    const sy=y1-y0,w=Math.max(x1-x0,z1-z0);if(!(sy>.14&&sy>1.6*w))continue;
    const r=H(K,ci*13+1);const brk=s>0||r<D*.6||(ruin&&r<.9);if(!brk)continue;
    const cx=(x0+x1)/2,cz=(z0+z1)/2;const p=pivotAt(cx,y0,cz);for(const q of L){p.attach(q.m);done.add(q);if(s>.15||ruin)q.m.material=lmDarkMat(q.m.material);}
    const full=ruin||s>.35||r<D*.3;const dir=away({cx,cz,hx,hz},ci*13+2);tip(p,dir,full?1.25+H(K,ci*13+3)*.3:.18+H(K,ci*13+4)*.3);
    if(full)p.position.y=Math.max(gy,y0-sy*.08);}
  // 나머지 하나씩
  for(const q of info){if(done.has(q))continue;const r=H(K,q.i*7+5);const m=q.m;const isSign=!!(m.material&&m.material.emissiveMap);const isLamp=!!m.userData.keep;
    const brk=q.s>0||r<D*.45||(ruin&&r<.85);if(!brk)continue;
    if(q.s>.1||ruin||r<D*.3)m.material=lmDarkMat(m.material);
    if(q.big)continue;   // 큰 덩어리는 합친 뒤 lmDent가 꺼뜨린다
    const sm=Math.max(q.sx,q.sy,q.sz)<.13;
    if(isLamp||(isSign&&(q.s>.05||ruin||r<D*.5))){m.parent.remove(m);continue;}   // 불 꺼진 등·떨어져 나간 간판
    if(sm){if(H(K,q.i*7+6)<.5){m.parent.remove(m);continue;}   // 날아감
      const p=pivotAt(q.cx,q.b.min.y,q.cz);p.attach(m);const dir=away(q,q.i*7+8),dd=.05+H(K,q.i*7+9)*.25;p.position.set(q.cx-gp.x+Math.cos(dir)*dd,gy,q.cz-gp.z+Math.sin(dir)*dd);
      p.rotation.set((H(K,q.i*7+10)-.5)*2.4,H(K,q.i*7+11)*6.28,(H(K,q.i*7+12)-.5)*2.4);continue;}
    // 가운데 크기: 기울며 주저앉음
    const p=pivotAt(q.cx,q.b.min.y,q.cz);p.attach(m);tip(p,away(q,q.i*7+13),.15+H(K,q.i*7+14)*.35);p.scale.y=ruin?.3:.45+H(K,q.i*7+15)*.35;}
  // 잔해: 맞은 자리마다 콘크리트 덩어리·철근, 폐허면 거점 땅 전체에
  const mats=[M.conc,M.dgrey||M.dark,M.stone,M.dark];const RB=new T.Group();g.add(RB);
  const chunk=(x,z,sz,j)=>{const q=new T.Mesh(new T.BoxGeometry(sz*(.7+H(K,j+1)*.8),sz*(.4+H(K,j+2)*.6),sz*(.7+H(K,j+3)*.8)),mats[(H(K,j+4)*mats.length)|0]);
    q.position.set(x-gp.x,gy+sz*.2,z-gp.z);q.rotation.set((H(K,j+5)-.5)*1.2,H(K,j+6)*6.28,(H(K,j+7)-.5)*1.2);RB.add(q);};
  const rebar=(x,z,j)=>{const l=.05+H(K,j+8)*.09;const q=new T.Mesh(new T.CylinderGeometry(.003,.003,l,3),M.steel);q.position.set(x-gp.x,gy+l*.35,z-gp.z);q.rotation.set((H(K,j+9)-.5)*1.8,0,(H(K,j+10)-.5)*1.8);RB.add(q);};
  let j=0;const lite=c.lite;
  hits.forEach((h,hi)=>{const n=Math.round((lite?5:9)+h.r*(lite?8:16));for(let i=0;i<n;i++){j+=17;const a=H(K,j)*6.283,rr=Math.sqrt(H(K,j+11))*h.r*.85;chunk(h.x+Math.cos(a)*rr,h.z+Math.sin(a)*rr,.025+Math.pow(H(K,j+12),2)*.07,j);if(H(K,j+13)<.25)rebar(h.x+Math.cos(a)*rr*.9,h.z+Math.sin(a)*rr*.9,j);}});
  if(ruin){const f=c.fp;const n=lite?24:60;for(let i=0;i<n;i++){j+=17;chunk(f.c0+H(K,j)*(f.c1-f.c0+1),f.r0+H(K,j+11)*(f.r1-f.r0+1),.03+Math.pow(H(K,j+12),2)*.09,j);if(H(K,j+13)<.3)rebar(f.c0+H(K,j+14)*(f.c1-f.c0+1),f.r0+H(K,j+15)*(f.r1-f.r0+1),j);}
    // 폐허에서 오르는 연기(지도 연기 이미터, 07l2 lmPlume): 거점 땅 가운데 둘레
    const a=-c.fa,ca=Math.cos(a),sa=Math.sin(a);for(let i=0;i<2;i++){const wx=(f.c0+f.c1+1)/2+(H(K,900+i)-.5)*.8,wz=(f.r0+f.r1+1)/2+(H(K,910+i)-.5)*.8;const dx=wx-gp.x,dz=wz-gp.z;
      c.plume.push({l:[dx*ca-dz*sa,gy+.05,dx*sa+dz*ca],kind:'smoke',rate:.9});}}
  // 깜박이·도는 것: 떨어져 나간 것은 목록에서 뺀다
  const alive=q=>{let p=q;while(p&&p!==g)p=p.parent;return p===g;};c.blink=c.blink.filter(alive);c.spin=c.spin.filter(alive);if(ruin)c.spin.length=0;}
/* 합친 뒤: 큰 덩어리의 꼭짓점을 맞은 자리에서 내려앉힌다(관중석·지붕이 꺼진 모양). 폐허면 전체를 낮게 */
function lmDent(c,o){const D=typeof lmdLevel==='function'?lmdLevel(o):0;const hits=(o.lmd&&o.lmd.h)||[];const ruin=D>=.999;if(!hits.length&&!ruin)return;
  const g=c.g,gp=g.position,gy=c.bl?c.top:0,H=v3Hash,K=lmdHashK(o);
  for(const me of g.children){if(!me.isMesh||!me.geometry||!me.geometry.attributes.position)continue;const P=me.geometry.attributes.position.array;let ch=false;
    for(let i=0;i<P.length;i+=3){const y=P[i+1];if(y<=gy+.004)continue;const wx=P[i]+gp.x,wz=P[i+2]+gp.z;let k=ruin?.2+H((Math.round(wx*14)*7919+Math.round(wz*14))>>>0,K%997)*.3:1;   // 같은 자리 꼭짓점은 같은 높이(조각이 튀지 않게)
      for(const h of hits){const d=Math.hypot(wx-h.x,wz-h.z)/(h.r*1.15);if(d<1){const v=.12+.88*d*d;if(v<k)k=v;}}
      if(k<1){P[i+1]=gy+(y-gy)*k;ch=true;}}
    if(ch){me.geometry.attributes.position.needsUpdate=true;me.geometry.computeVertexNormals();me.geometry.computeBoundingSphere();
      if(typeof v3TY==='function'&&G&&G.elv){const ty=v3TY(gp.x,gp.z);if(ty){me.geometry.boundingSphere.center.y+=ty;me.geometry.boundingSphere.radius+=.5;}}}}}
/* 거점 모형만 따로 묶어 두고, 시설 피해가 바뀌면 그것만 다시 짓는다 */
{const _bl=v3BuildLandmarks;v3BuildLandmarks=function(par){if(!par)return _bl(par);const T=V3.T;const sub=new T.Group();sub.name='lmG';par.add(sub);V3.lmG=sub;V3.lmGP=par;V3.lmdV=G?G.lmdV||0:0;return _bl(sub);};}
function lmRebuild(){const old=V3.lmG,par=V3.lmGP;if(!old||!par||old.parent!==par)return;par.remove(old);
  old.traverse(q=>{if(q.geometry)q.geometry.dispose();});
  // 다시 짓는 동안 연기 이미터 열쇠(lm번호_x_z)가 바뀔 수 있으니 거점 연기는 지우고 새로 얹는다
  if(typeof PFX!=='undefined'&&PFX.mapE)for(const k of [...PFX.mapE.keys()])if(String(k).startsWith('lm'))PFX.mapE.delete(k);
  try{v3BuildLandmarks(par);}catch(e){console.warn('lmRebuild',e);}
  if(typeof pfxSyncMap==='function')try{pfxSyncMap();}catch(e){}}
{const _ff=v3FortFrame;v3FortFrame=function(){_ff.apply(this,arguments);if(!G||!V3.lmG)return;const v=G.lmdV||0;if(v===V3.lmdV)return;const t=performance.now();if(t-(V3.lmdT||0)<LMV.dt)return;V3.lmdT=t;V3.lmdV=v;lmRebuild();};}
