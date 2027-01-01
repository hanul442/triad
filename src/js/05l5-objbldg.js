/* ===================== 거점은 모두 들어갈 수 있는 진짜 건물 =====================
   2026-12-31 "거점 모습도 이상해서 실제 들어갈 수도 있는 건물로 만들어주고 차량이나 병사가 뚫고 지나가는 문제".
   예전 거점의 44%(발전소·통신탑·시장·경기장·일부 병원…)는 빈 광장에 모형만 얹은 것이라, 규칙에는 빈 땅이어서
   병사와 차가 건물 속을 그대로 지나다녔다. 이제 거점 땅(o.fp)을 건물 칸으로 짓는다. 그러면 문으로 들어가 계단을 오르고,
   창에서 쏘고, 벽이 막고, 맞으면 무너지는 규칙(05e·05k·05o4…)이 그대로 적용된다.
   건물 종류(외벽)와 층수도 시설에 맞춘다: 관공서는 돌·벽돌, 터미널·방송국은 유리, 창고·격납고·발전소는 낮고 넓은 공장 건물.
   경기장·공항 터미널·쇼핑몰은 넓고 낮은 2층(hall)이다. */
const OBJB={
  // [건물 종류(ks), 최소 층, 최대 층]
  ware:['ware',2,2],plant:['factory',2,3],glass:['office',3,5],hall:['office',2,2],stone:['civic',3,5],block:['pub',3,6],low:['civic',2,3],
  of:{hangar:'ware',apron:'ware',airstrip:'ware',warehouse:'ware',freight:'ware',truckdepot:'ware',ammo:'ware',granary:'ware',sawmill:'ware',logyard:'ware',boathouse:'ware',tanks:'plant',
    power:'plant',cooling:'plant',substation:'plant',hydro:'plant',water:'plant',stack:'plant',watermill:'low',windmill:'low',
    airport:'hall',terminal:'hall',broadcast:'glass',telecom:'glass',office:'glass',mall:'hall',port:'glass',stadium:'hall',tvtower:'glass',ctower:'glass',
    dome:'stone',temple:'stone',library:'stone',townhall:'stone',school:'stone',cathedral:'stone',church:'low',castle:'stone',belltower:'low',square:'low',chalet:'low',rescue:'low',halt:'low',market:'low',station:'stone',
    hospital:'block',police:'block',fire:'low',milhq:'block',commtower:'block',celltower:'block',radar:'block',weather:'block',lookout:'block',beacon:'block',lighthouse:'block',firetower:'block',helipad:'block',checkpoint:'block',cablecar:'block'}};
function objbStyle(o){const id=typeof lmkOf==='function'?lmkOf(o):null;return OBJB[OBJB.of[id]||'block'];}
/* 층수는 이름이 아니라 자리로 정한다: 90도 돌려 겹치는 거점들(대칭 지도)은 같은 층수라야 어느 세력에도 치우치지 않는다 */
function objbFl(map,objs,o){const n=map.length;let r=o.r,c=o.c,b=o;for(let i=0;i<3;i++){[r,c]=[c,n-1-r];const q=objs.find(x=>x.r===r&&x.c===c);if(q&&q.r*n+q.c<b.r*n+b.c)b=q;}return objbStyle(b);}
/* 물가 거점은 물가와 나란한 한 줄만 건물로 짓는다: 나머지 줄은 차가 지나는 부두(발자국 o.fp도 줄인다) */
function objbShore(map,o,f){if(f.n<4)return;const w=(r,c)=>{const y=map[r]&&map[r][c];return y&&y.t==='water'?1:0;};let h=0,v=0;for(let c=f.c0;c<=f.c1;c++)h+=w(f.r0-1,c)+w(f.r1+1,c);for(let r=f.r0;r<=f.r1;r++)v+=w(r,f.c0-1)+w(r,f.c1+1);
  if(h)f.r0=f.r1=o.r;if(v&&!h||h&&v>h)f.c0=f.c1=o.c;f.n=(f.r1-f.r0+1)*(f.c1-f.c0+1);}
/* 거점 하나를 건물로. 이미 건물이면 외벽 종류와 층수만 맞춘다 */
function objbMake(map,o,i,objs){const x=map[o.r][o.c];if(x.stn||x.br||x.rv||x.rail||x.t==='water'||x.t==='rubble')return false;const ks=objbStyle(o)[0],[,lo,hi]=objbFl(map,objs,o),f0=o.fp||{r0:o.r,r1:o.r,c0:o.c,c1:o.c,n:1};
  if(x.t==='bldg'){const f=Math.max(lo,Math.min(hi,x.f));for(const row of map)for(const y of row)if(y.t==='bldg'&&(y===x||x.blk!=null&&y.blk===x.blk)){y.ks=ks;y.obb=1;delete y.ind;if(y===x||y.f===x.f){y._f=f;}}
    for(const row of map)for(const y of row)if(y._f!=null){y.f=y._f;y.bmax=8+y.f*3;y.bhp=y.bmax;delete y._f;}return true;}
  if(x.t==='road')return false;objbShore(map,o,f0);const L=[];for(let r=f0.r0;r<=f0.r1;r++)for(let c=f0.c0;c<=f0.c1;c++){const y=map[r]&&map[r][c];if(!y||y.t==='road'||y.t==='water'||y.t==='bldg'||y.br||y.rv||y.rail||y.stn)return false;L.push(y);}
  const f=Math.max(lo,Math.min(hi,lo+(L.length>=9?1:0)));
  for(const y of L){y.t='bldg';y.blk=900001+i*7;y.f=f;y.bmax=8+f*3;y.bhp=y.bmax;y.ks=ks;y.obb=1;y.lk=x.lk;y.lkc=x.lkc||'#d8d2c4';for(const k of ['lot','yard','sq','mead','wild','crop','court','field','fy','site','dirt','hill','bank','ind','dist'])delete y[k];}
  return true;}
/* 새로 선 건물 둘레 한 칸은 앞마당(차가 지나는 길): 주차장이면 비운다. 예전에는 거점 칸을 가로질러 다녔다 */
function objbYard(map,objs){for(const o of objs){const f=o.fp||{r0:o.r,r1:o.r,c0:o.c,c1:o.c};for(let r=f.r0-1;r<=f.r1+1;r++)for(let c=f.c0-1;c<=f.c1+1;c++){const y=map[r]&&map[r][c];if(y&&y.t==='plaza'&&y.lot)delete y.lot;}}}
/* 새로 선 건물 곁의 작은 연못(넉 칸까지)은 광장 바닥으로 메운다: 건물과 연못 사이가 막혀 차가 먼 길로 돌아가던 것 */
function objbPond(map,objs){const n=map.length,W=(r,c)=>{const y=map[r]&&map[r][c];return y&&y.t==='water'&&!y.br&&!y.rv?y:null;};
  for(const o of objs){const f=o.fp||{r0:o.r,r1:o.r,c0:o.c,c1:o.c};for(let r=f.r0-1;r<=f.r1+1;r++)for(let c=f.c0-1;c<=f.c1+1;c++){if(!W(r,c))continue;const L=[[r,c]],S=new Set([r*n+c]);
    for(let i=0;i<L.length&&L.length<=4;i++)for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const q=L[i][0]+a,w=L[i][1]+b,k=q*n+w;if(W(q,w)&&!S.has(k)){S.add(k);L.push([q,w]);}}
    if(L.length<=4)for(const [q,w] of L)map[q][w].t='plaza';}}}
{const _gm=genMap;genMap=function(){const out=_gm.apply(this,arguments);try{const nb=[];out.objs.forEach((o,i)=>{const was=out.map[o.r][o.c].t==='bldg';if(objbMake(out.map,o,i,out.objs)&&!was)nb.push(o);});objbYard(out.map,nb);objbPond(out.map,nb);}catch(e){if(typeof console!=='undefined')console.warn('objb',e);}return out;};}

/* ---------- 병사는 차량을 뚫지 않는다 ----------
   움직이거나 서 있는 차량(아군·적·부서진 차) 차체 안으로는 걸어 들어가지 않고 둘레로 돌아간다. 차가 다가와 겹치면 옆으로 비켜난다.
   타고 내리는 중(차에 붙은 병사)은 그대로 둔다. */
const MVB={pad:.022,g:null,t:-1};
function mvbGrid(){const t=G.time||0;if(MVB.t===t&&MVB.G===G)return MVB.g;MVB.t=t;MVB.G=G;const g=MVB.g=new Map();
  const put=(x,z,h,hl,hw,v)=>{const o={x,z,c:Math.cos(h),n:Math.sin(h),hl:hl+MVB.pad,hw:hw+MVB.pad,v};const R=Math.hypot(o.hl,o.hw);for(let r=Math.floor(z-R);r<=Math.floor(z+R);r++)for(let c=Math.floor(x-R);c<=Math.floor(x+R);c++){const k=r*1000+c;let L=g.get(k);if(!L)g.set(k,L=[]);L.push(o);}};
  for(const u of G.units)if(!u.dead&&typeof isGV==='function'&&isGV(u)&&u.hd!=null){const s=vSpec(u);put(u.x,u.z,u.hd*Math.PI/180,s.hl,s.hw,u);}
  return g;}
function mvbIn(x,z){const L=mvbGrid().get(Math.floor(z)*1000+Math.floor(x));if(L)for(const o of L){const dx=x-o.x,dz=z-o.z;if(Math.abs(dx*o.c+dz*o.n)<o.hl&&Math.abs(-dx*o.n+dz*o.c)<o.hw)return o;}return null;}
/* 차체 밖 가장 가까운 자리(옆면 먼저) */
function mvbOut(o,x,z){const dx=x-o.x,dz=z-o.z;let l=dx*o.c+dz*o.n,w=-dx*o.n+dz*o.c;if(o.hw-Math.abs(w)<=(o.hl-Math.abs(l))*1.6)w=(w>=0?1:-1)*(o.hw+.003);else l=(l>=0?1:-1)*(o.hl+.003);return [o.x+l*o.c-w*o.n,o.z+l*o.n+w*o.c];}
/* 한 걸음: 새 자리가 차체 안이면 차체를 따라 미끄러진다 */
{const _vs=vegStep;vegStep=function(u,m,nx,nz){[nx,nz]=_vs(u,m,nx,nz);const o=mvbIn(nx,nz);if(!o||mvbIn(m.x,m.z)===o)return [nx,nz];
  const st=Math.hypot(nx-m.x,nz-m.z)||.001,dx=m.x-o.x,dz=m.z-o.z,l=dx*o.c+dz*o.n,w=-dx*o.n+dz*o.c,side=Math.abs(w)>=o.hw-.004;   // 지금 옆면에 있나 앞뒤에 있나
  // 돌아가는 쪽: 가려는 곳에 가까운 모서리로
  const gx=nx+(nx-m.x)*20-o.x,gz=nz+(nz-m.z)*20-o.z,gl=gx*o.c+gz*o.n,gw=-gx*o.n+gz*o.c;let sg=side?Math.sign(gl-l)||1:Math.sign(gw-w)||1;if(m.mvS&&(G.time||0)<m.mvT)sg=m.mvS;else m.mvS=sg;m.mvT=(G.time||0)+1.5;
  const [ax,az]=side?[o.c*sg,o.n*sg]:[-o.n*sg,o.c*sg];const px=m.x+ax*st,pz=m.z+az*st;
  if(!MVB.off&&!mvbIn(px,pz)&&menClear(u,m.x,m.z,px,pz)){m.mvK=0;return [px,pz];}
  // 벽과 차 사이에 끼었다: 반대쪽으로 돌아 보고, 그래도 1.5초 넘게 막히면 차에 바짝 붙어 비집고 지나간다
  const tn=G.time||0;if(!m.mvK||tn-m.mvL>1)m.mvK=tn;m.mvL=tn;if(tn-m.mvK>.5&&tn-m.mvK<.7)m.mvS=-sg;return MVB.off||tn-m.mvK>1.5?[nx,nz]:[m.x,m.z];};}
/* 차가 와서 겹치면 옆으로 비켜난다(한 번에 순간 이동하지 않고 뛰는 빠르기로) */
regHook('rtTick',14.5,'tick:men-veh',function(dt){if(!G||!G.units)return;for(const u of G.units){if(!u._men||u.inv!=null||u.ride!=null||UT[u.type].cls!=='inf')continue;for(const m of u._men){if(m.dead||m.down||m.gone)continue;const o=mvbIn(m.x,m.z);if(!o)continue;
    const [x,z]=mvbOut(o,m.x,m.z),d=Math.hypot(x-m.x,z-m.z),s=Math.min(d,.55*dt);if(d<1e-5)continue;const nx=m.x+(x-m.x)/d*s,nz=m.z+(z-m.z)/d*s;if(menClear(u,m.x,m.z,nx,nz)){m.x=nx;m.z=nz;m.spd=Math.max(m.spd||0,s/dt);}}}});
