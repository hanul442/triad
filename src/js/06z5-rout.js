/* ===================== ROUT: 겁먹은 분대가 물러나는 길 =====================
   05g morTick은 공황(사기 20 밑)에 빠진 분대를 출발 지역 환자집결지 쪽으로 5칸씩 곧장 보냈다. 적이 어디 있는지 보지 않아서
   점검(2026-11-30)에서 사기가 무너진 분대의 10~17%가 가장 가까운 적 쪽으로 가고 있었다. 또 공황 중엔 코앞의 적에게도 쏘지 않았다.
   실제로 무너진 분대도 아는 적에게서 멀어지는 쪽, 몸을 가릴 수 있는 쪽으로 기어 물러나고, 바로 앞에 적이 오면 살려고 쏜다.
   - 새 후퇴 구간을 고를 때 집결지 방향을 가운데 두고 좌우 45°·90° 갈래(4칸)를 함께 본다.
     아는 적에게서 멀어질수록, 엄폐가 좋을수록, 집결지에 가까워질수록 좋다. 가장 가까운 아는 적에게 더 다가가는 갈래, 가는 길(가운데)이
     아는 적 2.5칸 안을 지나는 갈래는 크게 깎는다. 아는 적이 없으면 예전처럼 곧장.
   - 공황 중이어도 아는 적이 2.5칸 안에 있으면 응사한다(조준은 05g의 흔들림 벌점 그대로). */
const ROUT={leg:4,angs:[0,.785,-.785,1.571,-1.571],pass:2.5,self:2.5};
function routKnown(n){const out=[];const t=G.time||0;for(const e of G.units){if(e.nat===n||UT[e.type].fly)continue;if(typeof hostile==='function'&&!hostile(e.nat,n))continue;if(G.fog&&!seen(e,n))continue;out.push([e.x,e.z]);}
  if(typeof memOf==='function'){const M=memOf(n);for(const id in M){const p=M[id];if(t-p.t<=20)out.push([p.x,p.z]);}}return out;}
function routLeg(u){const K=routKnown(u.nat);if(!K.length)return false;const c=ccpOf(u.nat);const dx=c.x-u.x,dz=c.z-u.z,d=Math.hypot(dx,dz);if(d<1.5)return false;
  const near=(x,z)=>K.reduce((m,k)=>Math.min(m,Math.hypot(k[0]-x,k[1]-z)),1e9);const n0=near(u.x,u.z);const base=Math.atan2(dz,dx);
  let best=null,bs=-1e9;
  for(const a of ROUT.angs){const L=Math.min(ROUT.leg,d);const x=u.x+Math.cos(base+a)*L,z=u.z+Math.sin(base+a)*L;const tl=tileAt(x,z);if(!tl||tl.t==='water'||!navOk(u,x,z))continue;
    const ne=near(x,z),mid=near((u.x+x)/2,(u.z+z)/2);let s=Math.min(ne,12)*1.2-Math.hypot(c.x-x,c.z-z)*.35-Math.abs(a)*.6;
    if(typeof coverAt==='function')s+=coverAt(x,z,'inf')*3;if(ne<n0-.3)s-=8;if(mid<ROUT.pass)s-=6;
    if(s>bs){bs=s;best=[x,z];}}
  if(!best)return false;const P=pathPts(u,best[0],best[1]);if(!P||!P.length)return false;u.path=P;u.tgt=null;u.tgtTile=null;u.dest=null;if(typeof tacN==='function')tacN('routSafe');return true;}
{const _mt=morTick;morTick=function(u,dt){const was=u._rt;_mt(u,dt);if(u.brk&&u._rt!==was&&u.path&&u.path.length){try{routLeg(u);}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}}};}
{const _f=rtFight;rtFight=function(u){if(!u.brk)return _f(u);
   const close=G.units.some(e=>e.nat!==u.nat&&!UT[e.type].fly&&(typeof hostile!=='function'||hostile(e.nat,u.nat))&&(!G.fog||seen(e,u.nat))&&Math.hypot(e.x-u.x,e.z-u.z)<ROUT.self);
   if(!close)return _f(u);u.brk=0;try{return _f(u);}finally{u.brk=1;}};}
