/* ===================== 3D: 건물 평면도 (06zp-plan과 짝) =====================
   1) 내벽: 보병이 든 건물 칸(과 같은 건물 옆 칸)은 층마다 칸막이 벽과 방문(문 위 인방)을 그린다.
      창 구멍으로 들여다보면 방이 나뉘어 있고, 병사들이 방문을 지나 다니는 것이 보인다.
   2) 층 평면도: 고른 보병 분대(관전이면 따라가는 부대)와 내 편 돌입 분대가 든 건물은, 그 분대가 선 층의
      평면도를 벽 너머로 비쳐 보이게 그린다: 외벽·칸막이·방문·바깥 문·계단실, 방마다 색
        초록 = 확인한 방, 노랑 = 지금 들어가는 방, 빨강 = 보이는 적이 있는 방, 회색 = 아직 모르는 방.
      병사 점(07s2-bldg)이 같은 높이에 있어 누가 어느 방에 있는지 한눈에 보인다. */
const FPV={wallH:.92,lintel:.66,th:.006,fillOp:.4,lineOp:.95};
/* 내벽을 그릴 칸: 보이는 보병이 든 칸 + 같은 건물 옆 칸 */
function fpvTiles(occ){const S=new Set();for(const k of occ.keys()){const r=kr(k),c=kc(k);const x=G.map[r][c];if(!fpOn(x))continue;S.add(k);
    for(const [a,b] of [[r-1,c],[r+1,c],[r,c-1],[r,c+1]])if(inb(a,b)&&sameBlk(G.map[a][b],x)&&fpOn(G.map[a][b]))S.add(key(a,b));}
  return S;}
/* 벽 W를 문 자리를 빼고 [시작, 끝] 조각으로 */
function fpvSegs(W){const out=[];let p=W.lo;for(const g of W.g.slice().sort((a,b)=>a[0]-b[0])){if(g[0]>p)out.push([p,g[0]]);p=Math.max(p,g[1]);}if(W.hi>p)out.push([p,W.hi]);return out;}
function fpvWalls(occ){const T=V3.T;const S=fpvTiles(occ);
  const tag=[...S].sort((a,b)=>a-b).map(k=>{const x=G.map[kr(k)][kc(k)];return k+':'+roofFl(x)+(breached(x)?'b':'');}).join(';');
  if(tag===V3.fpvTag)return;V3.fpvTag=tag;
  if(V3.fpvG){V3.fpvG.traverse(o=>{if(o.geometry)o.geometry.dispose();});V3.scene.remove(V3.fpvG);V3.fpvG=null;}
  if(!S.size||FP.off)return;const g=new T.Group();V3.fpvG=g;V3.scene.add(g);const D={P:[],C:[],K:[]};
  const wc=new T.Color('#cfc8ba'),lc=new T.Color('#b9b2a4'),th=FPV.th;
  for(const k of S){const r=kr(k),c=kc(k),x=G.map[r][c];const P=fpOf(r,c);if(!P)continue;const nf=roofFl(x);
    const W=[...P.walls,...P.bw.filter(w=>fpOn(G.map[kr(w.bd)][kc(w.bd)]))];
    for(let f=0;f<nf;f++){const y0=.06+f*FLOOR_H+.01,y1=y0+FLOOR_H*FPV.wallH,yl=y0+FLOOR_H*FPV.lintel;
      for(const w of W){const box=(a0,a1,b0,b1,col)=>w.a?v3DBox(D,a0,a1,b0,b1,w.v-th,w.v+th,col,k):v3DBox(D,w.v-th,w.v+th,b0,b1,a0,a1,col,k);
        for(const [s0,s1] of fpvSegs(w))box(s0,s1,y0,y1,wc);
        for(const gp of w.g)box(gp[0],gp[1],yl,y1,lc);}}}   // 문 위 인방
  if(typeof v3FloorMesh==='function')v3FloorMesh(g,D,[]);}
/* 평면도를 보일 분대: 고른 분대·묶음, 관전에서 따라가는 부대, 내 편 돌입 분대 */
function fpvFocus(){const out=[];if(!G||V3.press)return out;const spec=typeof specOn==='function'&&specOn();
  const ok=u=>u&&G.units.includes(u)&&UT[u.type].cls==='inf'&&!UT[u.type].fly&&(spec||!G.fog||u.nat===G.viewer)&&fpOn(cell(u.r,u.c))&&!onRoof(u)&&!u.climb;
  const add=u=>{if(ok(u)&&!out.includes(u))out.push(u);};
  if(typeof UI==='object'&&UI){add(UI.sel);for(const u of UI.group||[])add(u);}
  if(spec&&typeof specFollowed==='function')add(specFollowed());
  for(const u of G.units)if(u.cqb&&u.cqb.st==='clear'&&(spec||u.nat===G.viewer))add(u);
  return out.slice(0,6);}
/* 한 건물 블록의 칸들(최대 40) */
function fpvBlock(r,c){const x=G.map[r][c];const out=[key(r,c)],seen=new Set(out);for(let i=0;i<out.length&&out.length<40;i++){const a=kr(out[i]),b=kc(out[i]);
    for(const [p,q] of [[a-1,b],[a+1,b],[a,b-1],[a,b+1]]){if(!inb(p,q))continue;const k=key(p,q);if(seen.has(k)||!sameBlk(G.map[p][q],x))continue;seen.add(k);out.push(k);}}
  return out;}
function fpvSync(vs,vn){const T=V3.T;const F=fpvFocus();const t=G.time||0;
  const items=[];for(const u of F){const fl=flOf(u);const B=fpvBlock(u.r,u.c);
    // 보이는 적이 있는 방
    const foe=new Set();for(const e of G.units){if(e.nat===u.nat||UT[e.type].cls!=='inf'||UT[e.type].fly||e.climb)continue;if(!B.includes(key(e.r,e.c))||flOf(e)!==fl)continue;
      if(G.fog&&!seen(e,vn,vs))continue;const P=fpOf(e.r,e.c);if(P)foe.add(key(e.r,e.c)+':'+fpRoomAt(P,...posOf(e)));}
    const S=u.cqb&&u.cqb.ps&&u.cqb.ps.id===u.cqb.k+':'+fl?u.cqb.ps:null;
    const done=new Set(),cur=new Set();if(S){const k=u.cqb.k;S.ord.forEach((ri,i)=>{if(i<S.j||S.done)done.add(k+':'+ri);else if(i===S.j)cur.add(k+':'+ri);});}
    items.push({u,fl,B,foe,done,cur});}
  const tag=items.map(o=>o.u.id+'@'+o.fl+'|'+o.B[0]+'|'+[...o.foe].sort()+'|'+[...o.done].sort()+'|'+[...o.cur]).sort().join(';')+'|'+(FP.off?1:0);
  if(tag===V3.fpvPT)return;V3.fpvPT=tag;
  if(V3.fpvP){V3.fpvP.traverse(o=>{if(o.geometry)o.geometry.dispose();});V3.scene.remove(V3.fpvP);V3.fpvP=null;}
  if(!items.length||FP.off)return;
  const g=new T.Group();V3.fpvP=g;V3.scene.add(g);const FP3=[],FC=[],L=[],LC=[];const col=new T.Color();const drawn=new Set();
  const WQ=[],WC=[];
  const line=(ax,az,bx,bz,y,cs,w)=>{L.push(ax,y,az,bx,y,bz);col.set(cs);LC.push(col.r,col.g,col.b,col.r,col.g,col.b);
    if(w){const dx=bx-ax,dz=bz-az,l=Math.hypot(dx,dz)||1,nx=-dz/l*w,nz=dx/l*w;   // 벽은 두께 있는 띠로(선 하나는 너무 가늘다)
      for(const q of [[ax-nx,az-nz],[ax+nx,az+nz],[bx+nx,bz+nz],[ax-nx,az-nz],[bx+nx,bz+nz],[bx-nx,bz-nz]]){WQ.push(q[0],y+.001,q[1]);WC.push(col.r,col.g,col.b);}}};
  for(const it of items){const y=.06+it.fl*FLOOR_H+.014;
    for(const k of it.B){const id=k+'@'+it.fl;if(drawn.has(id))continue;drawn.add(id);const r=kr(k),c=kc(k);const P=fpOf(r,c);if(!P)continue;const b=P.b,e=.004;
      P.rooms.forEach((R,ri)=>{const rk=k+':'+ri;const cs=it.foe.has(rk)?'#ff4a3a':it.cur.has(rk)?'#ffd34d':it.done.has(rk)?'#5fd16a':'#6f8296';col.set(cs);
        const x0=R[0]+e,x1=R[1]-e,z0=R[2]+e,z1=R[3]-e;for(const p of [[x0,z0],[x0,z1],[x1,z1],[x0,z0],[x1,z1],[x1,z0]]){FP3.push(p[0],y,p[1]);FC.push(col.r,col.g,col.b);}});
      // 외벽(같은 건물 옆 칸과 붙은 면은 빼고)
      const X=G.map[r][c];const sb=(a,bb)=>inb(a,bb)&&sameBlk(G.map[a][bb],X);
      if(!sb(r-1,c))line(b[0],b[2],b[1],b[2],y,'#ffffff',.009);if(!sb(r+1,c))line(b[0],b[3],b[1],b[3],y,'#ffffff',.009);
      if(!sb(r,c-1))line(b[0],b[2],b[0],b[3],y,'#ffffff',.009);if(!sb(r,c+1))line(b[1],b[2],b[1],b[3],y,'#ffffff',.009);
      // 칸막이·옆 칸 벽(문 자리 비움)
      for(const w of [...P.walls,...P.bw.filter(q=>fpOn(G.map[kr(q.bd)][kc(q.bd)]))])for(const [s0,s1] of fpvSegs(w)){if(w.a)line(s0,w.v,s1,w.v,y,'#f2ede2',.006);else line(w.v,s0,w.v,s1,y,'#f2ede2',.006);}
      // 바깥 문: 밝은 짧은 선 두 개(문틀)
      const ds=doorSides(r,c);if(ds)for(let s=0;s<4;s++){if(!ds[s])continue;const p=doorPos(r,c,s);const [a,bb]=SIDES[s];const w=DOOR_W*.8;
        const ix=s===1?b[1]:s===3?b[0]:p[0],iz=s===0?b[2]:s===2?b[3]:p[1];
        if(a)for(const sg of [-1,1])line(ix+sg*w,iz-a*.03,ix+sg*w,iz+a*.03,y,'#7fd3ff');else for(const sg of [-1,1])line(ix-bb*.03,iz+sg*w,ix+bb*.03,iz+sg*w,y,'#7fd3ff');}
      // 계단실: 테두리와 디딤판 줄
      const [sx,sz]=stairPos(r,c);const ax=sx>c+.5?-1:1;const hx0=Math.min(sx,sx+ax*.18),hx1=Math.max(sx,sx+ax*.18),hz0=sz-.085,hz1=sz+.085;
      line(hx0,hz0,hx1,hz0,y,'#c8c0ff');line(hx1,hz0,hx1,hz1,y,'#c8c0ff');line(hx1,hz1,hx0,hz1,y,'#c8c0ff');line(hx0,hz1,hx0,hz0,y,'#c8c0ff');
      for(let i=1;i<6;i++){const xx=hx0+(hx1-hx0)*i/6;line(xx,hz0,xx,hz1,y,'#c8c0ff');}}}
  if(FP3.length){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(FP3,3));geo.setAttribute('color',new T.Float32BufferAttribute(FC,3));
    const m=new T.Mesh(geo,V3.M.fpvF||(V3.M.fpvF=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:FPV.fillOp,depthTest:false,depthWrite:false,side:T.DoubleSide})));m.renderOrder=6;g.add(m);}
  if(WQ.length){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(WQ,3));geo.setAttribute('color',new T.Float32BufferAttribute(WC,3));
    const m=new T.Mesh(geo,V3.M.fpvW||(V3.M.fpvW=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.92,depthTest:false,depthWrite:false,side:T.DoubleSide})));m.renderOrder=6;g.add(m);}
  if(L.length){const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(L,3));geo.setAttribute('color',new T.Float32BufferAttribute(LC,3));
    const m=new T.LineSegments(geo,V3.M.fpvL||(V3.M.fpvL=new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:FPV.lineOp,depthTest:false,depthWrite:false})));m.renderOrder=6;g.add(m);}}
{const _so0=v3SyncOcc;v3SyncOcc=function(vs,vn){const m=_so0.apply(this,arguments);try{fpvWalls(m);fpvSync(vs,vn);}catch(e){console.error(e);}return m;};}
