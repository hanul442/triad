/* ===================== 화면: 레퍼런스 사진대로 헬기 (2027-01-01) =====================
   수송헬기 투입은 땅에 내려앉지 않고 낮게 떠서 양쪽 문으로 굵은 줄을 내리고 병사들이 줄을 타고 내려온다(부대가 생기는 때는 규칙 그대로).
   서방 진영의 수송헬기는 검은 블랙호크, 치누크는 배 밑 앞뒤 갈고리 둘에 줄 넷으로 긴 상자 짐(부교 조각)을 매단다. */
const RFA={hov:.8,out:1.9,hold:3.5};
/* 검은 블랙호크: 의무후송 모형에서 적십자를 떼고 옆문을 연 모양 */
function rfaHawkTpl(){if(RFA.hawk)return RFA.hawk;const T=V3.T,src=alHawkTpl(),M=ACM,g=src.clone(),fr=new Map(),rm=[];
  const root=m=>{for(const k of ['alw','alr','hawk','metal','glass','blk'])if(M[k]&&(M[k]===m||M[k].userData.front===m))return k;return null;};
  g.traverse(o=>{if(!o.isMesh)return;const k=root(o.material);if(k==='alw'||k==='alr')rm.push(o);else if(k==='hawk'){if(!fr.has(o.material)){const q=o.material.clone();q.userData={};q.side=o.material.side;q.color.set('#2c3033');fr.set(o.material,q);}o.material=fr.get(o.material);if(Math.abs(o.position.x-1.3)<.01&&Math.abs(Math.abs(o.position.z)-1.18)<.01)o.position.x=-1.15;}
    else if(k==='glass'&&Math.abs(o.position.x-1.85)<.01)o.position.x=-.6;});for(const o of rm)o.parent.remove(o);
  for(const s of [-1,1])acMesh(g,new T.BoxGeometry(2.2,1.42,.05),M.inside,1.3,1.85,s*1.17,false);for(const s of [-1,1])acRod(g,M.metal,[.9,2.95,s*.7],[1.0,2.9,s*1.75],.06,5);return RFA.hawk=AL_FIN(g);}
function rfaHawk(n){const T=V3.T,M=acMats(),root=new T.Group(),g=rfaHawkTpl().clone();g.scale.setScalar(MU);root.add(g);root.userData.body=g;const pax=[];
  for(const [x,z] of [[.7,-.6],[.7,.6],[1.6,-.6],[1.6,.6]]){const s=v3Soldier(n,'rifle');s.scale.set(12,9,12);s.position.set(x,1.05,z);s.rotation.y=(z<0?1:-1)*Math.PI/2;g.add(s);pax.push(s);}
  for(const s of [-1,1]){const q=new T.Group();q.position.set(-.75,1.47,s*1.15);g.add(q);acMesh(q,new T.BoxGeometry(.25,.18,.5),M.blk,0,0,0);acRod(q,M.blk,[0,.02,0],[0,.02,s*1.15],.04,4);}
  root.userData.pax=pax;g.traverse(m=>{if(m.userData.trot)root.userData.trot=m;if(m.userData.rotor)root.userData.hub=m;});return root;}
{const _h=acHuey;acHuey=function(n){if(!refOn()||isRok(n)||typeof natEast==='function'&&natEast(n))return _h(n);try{const r=rfaHawk(n);if(typeof embAir==='function')embAir(r.userData.body,'hawkb',n);return r;}catch(e){console.warn('hawk',e);return _h(n);}};}
/* 긴 상자 짐과 네 줄 */
{const _s=alSlingTpl;alSlingTpl=function(){if(!refOn())return _s.apply(this,arguments);if(RFA.slng)return RFA.slng;alMats();const T=V3.T,M=ACM,g=new T.Group(),y=-6.5,k=M.ch47.clone();k.userData={};k.color.set('#7c7a66');k.roughness=.7;const d=k.clone();d.userData={};d.color.set('#5b5a4c');const L=6.4,W=2.5,H=2.3;
  acMesh(g,new T.BoxGeometry(L,H,W),k,0,y+H/2+.1,0);for(const s of [-1,1]){for(let i=0;i<=8;i++)acMesh(g,new T.BoxGeometry(.12,H,.1),d,-L/2+.06+i*(L-.12)/8,y+H/2+.1,s*(W/2+.03));for(const e of [.16,H+.04])acMesh(g,new T.BoxGeometry(L+.06,.16,.14),d,0,y+e,s*(W/2+.02));acMesh(g,new T.BoxGeometry(.12,H+.1,W+.1),d,s*L/2,y+H/2+.1,0);}
  acMesh(g,new T.BoxGeometry(L*.96,.1,W*.3),d,0,y+H+.15,0);for(const s of [-1,1])for(const z of [-1,1])for(const e of [.45,1])acRod(g,M.blk,[s*L/2*e,y+H+.12,z*W/2],[s*1.6,.68,0],.035,4);
  return RFA.slng=AL_FIN(g);};}
/* 줄 타고 내리기: 착륙 자리 위에 닿은 순간부터 잰다 */
{const _v=v3Heli;v3Heli=function(r,c,n){const n0=V3.fx?V3.fx.length:0,out=_v.apply(this,arguments);if(!V3.on||!refOn()||!V3.fx||V3.fx.length<=n0)return out;const f=V3.fx[V3.fx.length-1],H=f.o;if(!H||!H.userData||!H.userData.body)return out;
  const T=V3.T,b=H.userData.body,pax=(H.userData.pax||[]).slice(-4),[x,z]=v3x(r,c),y0=v3Top(r,c),st=H.userData.rp={t:-1,ro:null};
  const home=pax.map(p=>({x:p.position.x,y:p.position.y,z:p.position.z,ry:p.rotation.y,sy:p.scale.y}));const up=f.upd;
  f.upd=function(){const q=up.apply(this,arguments);if(q===false||H.userData.ab){if(st.ro)st.ro.visible=false;return q;}
    if(st.t<0&&Math.hypot(H.position.x-x,H.position.z-z)<.03){st.t=G.time;const g=st.ro=new T.Group();for(const s of [-1,1]){const m=new T.Mesh(new T.CylinderGeometry(.045,.045,1,5).translate(0,-.5,0),acMats().blk);m.position.set(1.0,2.85,s*1.72);g.add(m);}b.add(g);}
    if(st.t<0||st.end)return q;const t=G.time-st.t;if(t>RFA.hold+2){st.end=1;st.ro.visible=false;return q;}
    const yh=y0+HUEY_FLY.hov*RFA.hov+Math.sin(G.time*1.9)*.012;if(t<RFA.hold||H.position.y<yh)H.position.y=Math.max(H.position.y,yh);b.updateMatrixWorld(true);
    const gl=-(H.position.y-y0)/MU,full=2.85-gl,len=t<RFA.hold-.5?full*Math.min(1,Math.max(.02,t/.45)):Math.max(.02,full*(1-(t-RFA.hold+.5)/.5));for(const m of st.ro.children)m.scale.y=len;st.ro.visible=t<RFA.hold;
    pax.forEach((p,i)=>{if(!p.visible)return;const s=i%2?1:-1,h=home[i],q=(t-.35-(i>>1)*.45-(i%2)*.12)/.95;if(q<=0)return;const e=Math.min(1,q),o=Math.max(0,q-1);p.scale.y=12;p.position.set(1.0+(1-e)*.05+(i>>1?1:-1)*Math.min(1,o*3)*.7,1.05+(gl-1.05)*e,s*(1.5+Math.min(1,o*3)*.9));p.rotation.y=s*Math.PI/2;});return q;};return out;};}
