/* ===================== 의무후송 헬기·보급 헬기 화면 (2026-12-19) =====================
   06zu-airlift의 기체를 그린다. 모형은 07x3 휴이·아파치와 같은 방식(단면을 이어 붙인 동체, 실제 치수 m → MU).
     - HH-60M 블랙호크(서방 의무후송): 4날 로터 16.4m, 꼬리 쪽 큰 수평 안정판, 오른쪽 기운 꼬리 로터, 바퀴, 기수 열상 장비,
       오른쪽 구조 호이스트, 미닫이 문·기수·꼬리에 흰 바탕 적십자.
     - 수리온 KUH-1M(국군 의무후송): 07zv4의 수리온 모형에 적십자.
     - Mi-8MTV(동구권 의무후송·보급): 5날 로터 21.3m, 둥근 유리 기수, 옆 연료 탱크, 왼쪽 꼬리 로터.
     - CH-47F 치누크(서방·국군 보급): 앞뒤 3날 로터 18.3m 둘, 높은 뒤 기둥, 옆 연료 주머니(스폰슨), 바퀴 넷.
   - 보급 헬기는 짐을 내려놓기 전까지 배 밑 갈고리에 그물 팔레트와 연료 주머니를 매달고 난다.
   - 지상(시동·착륙·탑승)에서는 기체가 땅에 붙어 흔들리지 않고, 낮게 뜨면 로터 바람에 먼지가 인다.
   - 헬기를 부르면 LZ에 보라색 연막(9-라인 7번: 연막 표시)이 피어오르고, LZ에서 기다리는 부상자는 들것에 누워 있다.
   - FARP 넷째·다섯째 패드에 쉬고 있는 의무후송·보급 헬기가 서 있다.
   - 헬기 보급점: 그물 팔레트(탄약 상자)와 검은 연료 주머니 둘. 쓰는 만큼 줄어든다. */
function alMats(){acMats();if(ACM.alw)return ACM;const T=V3.T;const S=(c,r,m)=>new T.MeshStandardMaterial({color:c,roughness:r??.8,metalness:m??.1,flatShading:true,side:T.DoubleSide});
  Object.assign(ACM,{alw:S('#e9e6dc',.7),alr:S('#b01e28',.65),hawk:S('#4a4f3d',.78,.15),ch47:S('#4c5139',.8,.12),mi8:S('#5d6a50',.8,.12),
    net:S('#3d3a2c',.95,0),crate:S('#5a5a3c',.85,.05),blad:S('#1c1c1b',.55,.05),strap:S('#7a6a40',.9,0),litter:S('#4d5142',.9,.05)});return ACM;}
/* 흰 바탕 적십자(옆면 z=±zs 바깥을 보게) */
function alCross(par,x,y,zs,s,side){const T=V3.T,M=alMats();const d=.03,z=side*(Math.abs(zs)+d/2);
  acMesh(par,new T.BoxGeometry(s,s,d),M.alw,x,y,z,false);acMesh(par,new T.BoxGeometry(s*.72,s*.22,d*1.4),M.alr,x,y,z+side*.01,false);acMesh(par,new T.BoxGeometry(s*.22,s*.72,d*1.4),M.alr,x,y,z+side*.01,false);}
function alCrossTop(par,x,y,s){const T=V3.T,M=alMats();acMesh(par,new T.BoxGeometry(s,.03,s),M.alw,x,y,0,false);acMesh(par,new T.BoxGeometry(s*.72,.045,s*.22),M.alr,x,y+.005,0,false);acMesh(par,new T.BoxGeometry(s*.22,.045,s*.72),M.alr,x,y+.005,0,false);}
const AL_FIN=g=>{g.traverse(m=>{if(m.isMesh){m.userData.keepGeo=1;m.userData.keepMat=1;}});return g;};

/* ---------- HH-60M 블랙호크 ---------- */
const HAWK_ST=[[6.25,1.55,.14,.14,2],[5.85,1.6,.58,.62,2.2],[5.05,1.75,.86,.95,2.6],[4.0,1.85,.98,1.1,3.4],[2.6,1.9,1.0,1.16,4.6],[-1.5,1.9,1.0,1.16,4.8],[-2.6,1.98,.8,.95,3.4],[-3.5,2.08,.52,.55,2.6],[-6.5,2.05,.32,.32,2.2],[-9.3,2.2,.2,.2,2]];
function alHawkTpl(){if(ACM.hawk60)return ACM.hawk60;alMats();const T=V3.T,M=ACM,S=M.hawk;const g=new T.Group();
  acMesh(g,acLoft(HAWK_ST,{seg:20}),S);
  acMesh(g,acLoft(HAWK_ST,{x0:5.95,x1:4.5,a0:.4,a1:2.74,seg:10,sc:1.025}),M.glass,0,0,0,false);                          // 앞유리
  for(const [a0,a1] of [[.2,1.0],[2.14,2.94]])acMesh(g,acLoft(HAWK_ST,{x0:4.45,x1:3.35,a0,a1,seg:4,sc:1.02}),M.glass,0,0,0,false);  // 조종석 문 창
  for(const s of [-1,1]){acMesh(g,new T.BoxGeometry(2.3,1.55,.06),S,1.3,1.85,s*1.18);acMesh(g,new T.BoxGeometry(.55,.45,.07),M.glass,1.85,2.2,s*1.2,false);   // 미닫이 문(닫힘)
    acMesh(g,new T.BoxGeometry(.55,.45,.07),M.glass,-.4,2.2,s*1.17,false);
    alCross(g,1.0,1.75,1.2,.95,s);alCross(g,-5.4,2.1,.34,.5,s);                                                          // 문·꼬리 적십자
    acRod(g,M.metal,[3.35,.95,s*.9],[3.3,.4,s*1.25],.07,5);acMesh(g,new T.CylinderGeometry(.33,.33,.2,12),M.blk,3.3,.34,s*1.3).rotation.x=Math.PI/2;}   // 주바퀴
  alCrossTop(g,.9,2.93,1.0);alCross(g,4.9,1.55,.9,.5,1);alCross(g,4.9,1.55,.9,.5,-1);
  // 엔진 둘·변속기 덮개, 배기
  acMesh(g,acLoft([[1.9,2.85,.05,.6,3],[1.5,3.12,.38,.82,4],[-2.4,3.12,.36,.82,4],[-3.1,2.95,.18,.45,3]],{seg:12}),S);
  for(const s of [-1,1]){acRod(g,S,[1.2,3.2,s*.6],[-1.9,3.2,s*.6],.3,8);acRod(g,M.nozzle,[-2.0,3.2,s*.62],[-2.6,3.25,s*.95],.2,8);}
  acRod(g,M.metal,[.2,3.4,0],[.2,3.95,0],.14,8);acRotor(g,.2,4.0,8.18,4,.53);
  // 꼬리: 수직핀, 큰 수평 안정판(스태빌레이터), 오른쪽 기운 꼬리 로터, 꼬리바퀴
  acMesh(g,acPlate([[-8.3,2.1],[-9.5,4.0],[-10.15,4.0],[-9.6,2.0]],.22),S);acMesh(g,new T.BoxGeometry(.85,.08,4.4),S,-9.2,2.25,0);
  acTail(g,-9.85,3.6,.32,1.67,2);acRod(g,M.metal,[-7.4,1.8,0],[-7.55,.35,0],.06,5);acRod(g,M.metal,[-6.6,1.8,0],[-7.5,.4,0],.04,4);acMesh(g,new T.CylinderGeometry(.2,.2,.14,10),M.blk,-7.55,.25,0).rotation.x=Math.PI/2;
  // 의무후송 장비: 오른쪽 구조 호이스트, 기수 아래 열상 볼, 와이어 커터
  acRod(g,M.metal,[2.9,2.85,1.0],[2.9,2.85,1.6],.07,5);acMesh(g,new T.BoxGeometry(.5,.32,.32),M.metal,2.9,2.8,1.68);
  acMesh(g,new T.SphereGeometry(.22,10,8),M.blk,5.45,1.0,0);acRod(g,M.blk,[5.6,2.35,0],[5.2,2.75,0],.03,4);acRod(g,M.blk,[5.9,.95,0],[6.15,.55,0],.03,4);
  return ACM.hawk60=AL_FIN(g);}

/* ---------- Mi-8MTV ---------- */
const MI8_ST=[[7.1,1.65,.3,.3,2],[6.7,1.72,.82,.82,2.2],[5.9,1.85,1.05,1.1,2.8],[4.6,1.9,1.15,1.2,3.6],[-2.5,1.9,1.15,1.2,4.2],[-3.6,1.98,1.0,1.08,3.6],[-4.5,2.25,.55,.55,2.6],[-9.0,2.6,.32,.3,2.2],[-11.3,2.8,.2,.2,2]];
function alMi8Tpl(){if(ACM.mi8t)return ACM.mi8t;alMats();const T=V3.T,M=ACM,S=M.mi8;const g=new T.Group();
  acMesh(g,acLoft(MI8_ST,{seg:20}),S);
  acMesh(g,acLoft(MI8_ST,{x0:7.0,x1:5.4,a0:-.5,a1:3.64,seg:12,sc:1.02}),M.glass,0,0,0,false);                            // 둥근 유리 기수
  for(const s of [-1,1]){for(const x of [3.4,2.4,1.4,.4,-.6,-1.6])acMesh(g,new T.CylinderGeometry(.22,.22,.06,12),M.glass,x,2.1,s*1.21,false).rotation.x=Math.PI/2;   // 둥근 창
    acMesh(g,acLoft([[1.8,1.25,.05,.05,2],[1.4,1.25,.42,.4,2.6],[-1.6,1.25,.42,.4,2.6],[-2.0,1.25,.05,.05,2]],{seg:10}),S,0,0,s*1.48);   // 옆 연료 탱크
    acRod(g,M.metal,[-1.0,1.0,s*1.2],[-1.0,.38,s*1.75],.07,5);acMesh(g,new T.CylinderGeometry(.4,.4,.25,12),M.blk,-1.0,.4,s*1.8).rotation.x=Math.PI/2;}
  for(const s of [-1,1])acMesh(g,new T.CylinderGeometry(.27,.27,.2,10),M.blk,5.0,.3,s*.35).rotation.x=Math.PI/2;acRod(g,M.metal,[5.0,1.0,0],[5.0,.35,0],.06,5);
  // 엔진 덮개(앞쪽 흡입구 둘), 배기, 주로터 5날
  acMesh(g,acLoft([[4.8,3.0,.05,.6,3],[4.3,3.25,.4,.85,4],[-2.2,3.25,.42,.85,4],[-3.2,3.05,.2,.5,3]],{seg:12}),S);
  for(const s of [-1,1]){acMesh(g,new T.CylinderGeometry(.3,.3,.1,12),M.inside,4.32,3.25,s*.45,false).rotation.z=Math.PI/2;acRod(g,M.nozzle,[-.8,3.3,s*.7],[-1.6,3.25,s*1.15],.25,8);}
  acRod(g,M.metal,[.5,3.6,0],[.5,4.2,0],.16,8);acRotor(g,.5,4.25,10.65,5,.52);
  acMesh(g,acPlate([[-10.0,2.6],[-11.2,4.3],[-11.8,4.3],[-11.3,2.5]],.24),S);acMesh(g,new T.BoxGeometry(.6,.07,2.6),S,-8.6,2.55,0);
  acTail(g,-11.3,3.9,-.33,1.95,3);acRod(g,M.metal,[-9.6,2.3,0],[-9.8,1.35,0],.05,4);
  return ACM.mi8t=AL_FIN(g);}
function alMi8Med(){if(ACM.mi8m)return ACM.mi8m;const g=alMi8Tpl().clone();for(const s of [-1,1]){alCross(g,-1.9,2.0,1.15,.9,s);alCross(g,-6.5,2.45,.31,.55,s);}alCrossTop(g,-1.2,3.06,1.0);return ACM.mi8m=AL_FIN(g);}
function alSurionMed(){if(ACM.kuhm)return ACM.kuhm;const g=(typeof acSurionTpl==='function'?acSurionTpl():alHawkTpl()).clone();
  for(const s of [-1,1]){alCross(g,-1.45,1.55,1.28,.85,s);alCross(g,3.9,1.55,1.02,.55,s);alCross(g,-7.6,2.5,.33,.55,s);}alCrossTop(g,-.6,2.93,1.0);return ACM.kuhm=AL_FIN(g);}

/* ---------- CH-47F 치누크 ---------- */
const CH47_ST=[[8.1,1.7,.18,.28,2],[7.6,1.8,.78,.85,2.4],[6.7,2.0,1.15,1.25,3.4],[5.6,2.1,1.3,1.35,6],[-5.6,2.1,1.3,1.35,6],[-7.1,2.3,1.08,1.28,5],[-8.0,2.45,.78,1.1,4]];
function alChinookTpl(){if(ACM.ch47t)return ACM.ch47t;alMats();const T=V3.T,M=ACM,S=M.ch47;const g=new T.Group();
  acMesh(g,acLoft(CH47_ST,{seg:20}),S);
  acMesh(g,acLoft(CH47_ST,{x0:7.85,x1:6.5,a0:.35,a1:2.79,seg:10,sc:1.02}),M.glass,0,0,0,false);
  for(const [a0,a1] of [[-.1,.7],[2.44,3.24]])acMesh(g,acLoft(CH47_ST,{x0:7.2,x1:6.2,a0,a1,seg:3,sc:1.02}),M.glass,0,0,0,false);
  for(const s of [-1,1]){for(const x of [4.6,3.2,1.8,.4,-1.0,-2.4,-3.8])acMesh(g,new T.CylinderGeometry(.2,.2,.06,12),M.glass,x,2.55,s*1.37,false).rotation.x=Math.PI/2;
    acMesh(g,acLoft([[4.6,1.05,.05,.05,2],[4.2,1.05,.5,.42,3],[-4.8,1.05,.5,.42,3],[-5.3,1.05,.05,.05,2]],{seg:10}),S,0,0,s*1.62);   // 옆 연료 주머니(스폰슨)
    acRod(g,M.metal,[4.6,.9,s*1.4],[4.6,.38,s*1.55],.08,5);acMesh(g,new T.CylinderGeometry(.42,.42,.3,12),M.blk,4.6,.42,s*1.6).rotation.x=Math.PI/2;
    acRod(g,M.metal,[-4.4,.9,s*1.4],[-4.4,.38,s*1.6],.08,5);acMesh(g,new T.CylinderGeometry(.42,.42,.3,12),M.blk,-4.4,.42,s*1.68).rotation.x=Math.PI/2;
    acMesh(g,acLoft([[-4.5,3.75,.05,.05,2],[-4.9,3.75,.42,.42,2.4],[-7.4,3.75,.42,.42,2.4],[-7.8,3.7,.3,.3,2]],{seg:10}),M.nozzle,0,0,s*1.35);}   // 뒤 기둥 옆 엔진 둘
  // 앞 혹(변속기)과 높은 뒤 기둥, 위 통로
  acMesh(g,acLoft([[7.4,3.2,.05,.4,3],[6.8,3.55,.4,.6,4],[5.3,3.55,.4,.6,4],[4.6,3.3,.1,.4,3]],{seg:10}),S);
  acMesh(g,acPlate([[-4.6,3.3],[-5.6,5.1],[-8.0,5.1],[-8.3,2.6],[-6.5,2.8]],1.0),S);
  acMesh(g,new T.BoxGeometry(10.5,.35,.9),S,-.6,3.48,0);
  acRod(g,M.metal,[6.1,3.9,0],[6.1,4.4,0],.16,8);acRotor(g,6.1,4.45,9.15,3,.64);
  acRod(g,M.metal,[-6.9,5.0,0],[-6.9,5.5,0],.16,8);acRotor(g,-6.9,5.55,9.15,3,.64);
  // 뒤 짐 내리는 문(닫힘)과 배 밑 갈고리 셋
  acMesh(g,new T.BoxGeometry(.1,1.4,1.9),M.inside,-7.98,2.35,0,false);
  for(const x of [1.6,0,-1.6])acMesh(g,new T.BoxGeometry(.25,.25,.25),M.metal,x,.75,0);
  acRod(g,M.blk,[7.8,2.6,.2],[8.9,2.3,.2],.05,4);   // 공중 급유 관 자리(앞 막대)
  return ACM.ch47t=AL_FIN(g);}
/* 슬링 짐: 그물 팔레트(탄약 상자)와 연료 주머니 둘, 줄 */
function alSlingTpl(){if(ACM.slng)return ACM.slng;alMats();const T=V3.T,M=ACM;const g=new T.Group();const y=-6.5;
  for(const [x,z] of [[-.6,-.5],[-.6,.5],[.6,-.5],[.6,.5]])for(let k=0;k<2;k++)acMesh(g,new T.BoxGeometry(1.0,.55,.85),M.crate,x,y+.3+k*.56,z);
  acMesh(g,new T.BoxGeometry(2.4,1.25,2.0),M.net,0,y+.6,0).material=M.net.clone();g.children[g.children.length-1].material.transparent=true;g.children[g.children.length-1].material.opacity=.35;
  for(const z of [-.6,.6])acMesh(g,new T.BoxGeometry(2.5,.06,.08),M.strap,0,y+1.27,z);
  for(const x of [-2.6,2.6]){const b=acMesh(g,new T.SphereGeometry(1,14,10),M.blad,x,y+.45,0);b.scale.set(1.15,.45,.9);}
  for(const p of [[0,y+1.3,0],[-2.6,y+.9,0],[2.6,y+.9,0]])acRod(g,M.blk,p,[0,-.3,0],.03,3);
  return ACM.slng=AL_FIN(g);}

/* ---------- 부대 모형에 끼우기 ---------- */
function alModelFor(u){const east=typeof natEast==='function'&&natEast(u.nat),rok=typeof isRok==='function'&&isRok(u.nat);
  if(u.type==='medh')return rok?alSurionMed():east?alMi8Med():(()=>{const g=alHawkTpl();return g;})();
  return east?alMi8Tpl():alChinookTpl();}
{const _m=v3AirModel;v3AirModel=function(u,g){if(u.type!=='medh'&&u.type!=='cargoh')return _m(u,g);
  const c=alModelFor(u).clone();c.scale.setScalar(MU);g.add(c);g.userData.trots=[];c.traverse(m=>{if(m.userData.trot)g.userData.trots.push(m);});
  if(u.type==='cargoh'){const s=alSlingTpl().clone();s.scale.setScalar(MU);g.add(s);g.userData.sling=s;}
  return true;};}

/* ---------- 높이: 지상·이착륙·제자리 비행·순항 ---------- */
const AL_GRD=new Set(['spool','ground','unload']);
{const _y=v3AirY;v3AirY=function(u){if(!V3.on||!G||!u.mh||!u.mh.load)return _y(u);const M=u.mh,t=G.time||0,gy=v3TopAt(u.x,u.z);
  const cruise=()=>{let hx,hz;const A=u.air;if(A&&A.vx!=null&&Math.hypot(A.vx,A.vz)>.05){const s=Math.hypot(A.vx,A.vz);hx=A.vx/s;hz=A.vz/s;}else{const f=(u.hd??u.face??0)*Math.PI/180;hx=Math.cos(f);hz=Math.sin(f);}
    const y=acAltSmooth(u,Math.max(1.3,acLook(u.x,u.z,hx,hz,3,1.2)+.8),t);u._alC=y;return y;};
  const k=(dur)=>{const q=1-Math.max(0,(M.T-t)/dur);return q*q*(3-2*q);};
  if(AL_GRD.has(M.ph)){acAltSmooth(u,gy,t);u._alC=null;return gy;}
  if(M.ph==='lift'||(M.ph==='up')){const c=Math.max(1.3,acLook(u.x,u.z,0,0,0,1.2)+.8);const y=gy+(c-gy)*k(AL.lift);acAltSmooth(u,y,t);return y;}
  if(M.ph==='desc'||M.ph==='desc2'||M.ph==='land'){if(u._alC==null)u._alC=cruise();const y=u._alC+(gy-u._alC)*k(AL.desc);acAltSmooth(u,y,t);return y;}
  if(M.ph==='sling'){if(u._alC==null)u._alC=cruise();const y=gy+.95+(u._alC-gy-.95)*Math.max(0,1-(t-(M.T-AL.cargo.sling))/2);acAltSmooth(u,y,t);return y;}
  return cruise();};}
/* 매 프레임: 지상이면 붙여 세우고, 날면 속도만큼 기수를 숙이고 돌 때 기운다. 슬링 짐은 내려놓으면 감춘다. 낮으면 먼지 */
{const _a=v3AnimUnits;v3AnimUnits=function(dt,now){_a(dt,now);if(!V3.uo||!G||!(dt>0))return;
  for(const o of V3.uo.values()){const u=o.userData.u;if(!u||!u.mh||!u.mh.load)continue;const b=o.userData.body,M=u.mh;if(!b)continue;
    const grd=AL_GRD.has(M.ph)||M.ph==='lift'||M.ph==='land'||M.ph==='desc'||M.ph==='desc2'||M.ph==='up';
    if(b.userData.sling){const ag0=o.position.y-v3TopAt(u.x,u.z);b.userData.sling.visible=(M.ph==='sling'?(G.time||0)<M.T-.4:!['rtb','land','spool'].includes(M.ph))&&ag0>.5;}
    b.rotation.order='YZX';const ud=o.userData;const kk=Math.min(1,dt*3);
    if(grd){o.position.x=u.x;o.position.z=u.z;o.position.y=v3UnitY(u);ud.alp=(ud.alp||0)*(1-kk);ud.alr=(ud.alr||0)*(1-kk);
      if(M.ph==='spool'){const sp=Math.min(1,1-(M.T-(G.time||0))/AL.spool);b.traverse(x=>{if(x.userData.rotor)x.rotation.y-=dt*30*(1-sp*sp);});}}
    else{const vm=UT[u.type].mv*SPD_K;const v=M.v||0;const hd=u.hd??0;const dh=ud.alh==null?0:((hd-ud.alh+540)%360)-180;ud.alh=hd;
      const wp=-.16*Math.min(1,v/vm)+(M.ph==='hold'||M.ph==='sling'?.03:0);const wr=Math.max(-.4,Math.min(.4,-dh/dt*.006*Math.min(1,v/vm)));
      ud.alp=(ud.alp||0)+(wp-(ud.alp||0))*kk;ud.alr=(ud.alr||0)+(wr-(ud.alr||0))*kk;}
    b.rotation.z=ud.alp||0;b.rotation.x=ud.alr||0;b.rotation.y=-(u.face||0)*Math.PI/180;
    if(b.userData.trots)for(const tr of b.userData.trots)tr.rotation.z+=dt*42;
    const ag=o.position.y-v3TopAt(u.x,u.z);const onG=ag<.05;if(ag<1.3&&M.ph!=='spool'&&typeof dsDust==='function'&&now-(ud.alD||0)>(onG?600:170-ag*60)){ud.alD=now;const I=1-ag/1.3;const gy=v3TopAt(u.x,u.z)+.03;
      for(let i=0;i<1+Math.round(I*2);i++){const a=Math.random()*6.283,d=.4+Math.random()*.5;dsDust(u.x+Math.cos(a)*d,u.z+Math.sin(a)*d,(onG?.2:.35)+I*.4,1200+I*700,1,acDustCol(),gy);if(onG)break;}}}};}

/* ---------- 땅 위의 것들: FARP 주기 헬기, 헬기 보급점, LZ 연막·들것 ---------- */
function alScene(){if(V3.alG&&V3.alG.parent)return V3.alG;const T=V3.T;V3.alG=new T.Group();V3.G.fx.add(V3.alG);V3.alPk={};V3.alHc=new Map();V3.alLzM=new Map();return V3.alG;}
function alParked(n,k,F){const T=V3.T;const key=n+k;let o=V3.alPk[key];
  if(!o){const fake={nat:n,type:k==='med'?'medh':'cargoh'};o=new T.Group();const c=alModelFor(fake).clone();c.scale.setScalar(MU);o.add(c);if(k==='cargo'){/* 짐은 패드 곁 */}
    alScene().add(o);V3.alPk[key]=o;}
  const p=farpSlots(F)[k==='med'?3:4];o.position.set(p[0],v3TopAt(p[0],p[1])+.004,p[1]);o.rotation.y=F.ry||0;return o;}
function alHcMesh(c){const T=V3.T;let o=V3.alHc.get(c.id);if(o)return o;alMats();o=new T.Group();const M=ACM;
  const s=alSlingTpl().clone();s.position.y=6.5*MU;s.scale.setScalar(MU);s.traverse(m=>{if(m.isMesh&&m.geometry.type==='CylinderGeometry')m.visible=false;});o.add(s);o.userData.s=s;
  const bl=[];s.traverse(m=>{if(m.isMesh&&m.geometry.type==='SphereGeometry')bl.push(m);});o.userData.bl=bl;
  const cr=[];s.traverse(m=>{if(m.isMesh&&m.geometry.type==='BoxGeometry'&&m.material===M.crate)cr.push(m);});o.userData.cr=cr;
  o.rotation.y=(c.x*7+c.z*3)%6.28;alScene().add(o);V3.alHc.set(c.id,o);return o;}
function alFrame(){if(!V3.on||!G||!G.units)return;alScene();const t=G.time||0;
  // FARP에서 쉬는 헬기
  const seenK=new Set();
  if(G.base)for(const k0 in G.base){const n=+k0;const F=typeof ohpFarpReal==='function'?ohpFarpReal(n):null;
    for(const k of ['med','cargo']){const S=alS(n,k);const vis=!!F&&F.prog>=1&&!(F.mv>t)&&S.st!=='out'&&S.st!=='lost'&&(!G.fog||n===G.viewer||(typeof visSet==='function'&&visSet(G.viewer).has(key(Math.floor(F.z),Math.floor(F.x)))));
      if(vis){alParked(n,k,F).visible=true;seenK.add(n+k);}}}
  for(const kk in V3.alPk)V3.alPk[kk].visible=seenK.has(kk);
  // 헬기 보급점
  const live=new Set();for(const c of G.hcache||[]){live.add(c.id);const o=alHcMesh(c);o.position.set(c.x,v3TopAt(c.x,c.z)+.002,c.z);
    const C=AL.cargo;const f=Math.max(.08,c.fu/C.fu);for(const b of o.userData.bl)b.scale.set(1.15,.45*f,.9*(.6+.4*f));
    const nv=Math.ceil(o.userData.cr.length*Math.max(0,c.ld)/C.ld);o.userData.cr.forEach((m,i)=>{m.visible=i<nv;});
    o.visible=!G.fog||c.n===G.viewer||(typeof visSet==='function'&&visSet(G.viewer).has(key(Math.floor(c.z),Math.floor(c.x))));}
  for(const [id,o] of V3.alHc)if(!live.has(id)){V3.alG.remove(o);V3.alHc.delete(id);}
  // LZ에서 기다리는 부상자(들것)
  const lv=new Set();for(const w of G.alLz||[]){lv.add(w);let o=V3.alLzM.get(w);
    if(!o){const T=V3.T;o=new T.Group();alMats();acMesh(o,new T.BoxGeometry(.19,.008,.05),ACM.litter,0,.006,0,false);let fig=v3Soldier(w.n,'rifle');
      if(typeof v3SoldierDead==='function'){const d=v3SoldierDead(fig,w.n);d.scale.copy(fig.scale);fig=d;}else fig.rotation.z=Math.PI/2;fig.position.y=.012;o.add(fig);
      o.rotation.y=Math.random()*6.28;alScene().add(o);V3.alLzM.set(w,o);}
    o.position.set(w.x,v3TopAt(w.x,w.z)+.002,w.z);o.visible=!G.fog||w.n===G.viewer;}
  for(const [w,o] of V3.alLzM)if(!lv.has(w)){V3.alG.remove(o);V3.alLzM.delete(w);}
  // LZ 표시 연막(보라): 헬기가 가까이 오면 피운다
  const now=performance.now();if(G.al&&now-(V3.alSmk||0)>260){V3.alSmk=now;for(const k0 in G.al){const n=+k0;if(G.fog&&n!==G.viewer)continue;const S=G.al[n].med;if(!S||S.st!=='out'||!S.lz||S.hold)continue;
    const h=alUnit(n,'med');if(!h||!['go','desc','ground'].includes(h.mh.ph)||Math.hypot(h.x-S.lz[0],h.z-S.lz[1])>7)continue;
    const ox=S.lz[0]+.45,oz=S.lz[1]+.35;v3Puff(ox+(Math.random()-.5)*.06,v3TopAt(ox,oz)+.04,oz+(Math.random()-.5)*.06,'#8f63b8',.07,2600,.42);}}}
{const _f=v3AirFrame;v3AirFrame=function(now,dt){_f.apply(this,arguments);try{alFrame();}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}};}
FXH.hcacheBoom=o=>{if(!V3.on)return;const y=v3TopAt(o.x,o.z)+.05;if(typeof pfxBlast==='function')pfxBlast(o.x,y,o.z,o.fu>50?1.4:.7,{fire:o.fu>50?2.5:1});};
