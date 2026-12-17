/* ===================== 공병 장비 모형: 교량 전차·지뢰 개척 차량 + 펼친 다리·선형 장약 화면 =====================
   07zv-vehicles의 도구(vxKit)를 쓴다. 치수 m, 앞이 +x. 짝수 세력·국군은 서방 꼴, 홀수 세력은 동구권 꼴.
   - 교량 전차: M1074 JAB·K1 교량전차 꼴(전차 차체 + 위에 반으로 접은 가위식 다리, 앞 받침 삽) /
                MTU-72 꼴(T-72 차체 + 위에 납작하게 겹쳐 실은 두 토막 다리)
     싣고 있는 다리는 userData.avBr 무리라서, 다리를 놓은 차(u.brg===0)는 그 무리를 숨긴다.
   - 지뢰 개척 차량: MICLIC 꼴(상자형 궤도 차체 + 뒤 선형 장약 발사 상자 + 앞 지뢰 롤러) /
                    UR-77 꼴(2S1 차체 + 뒤로 젖혀 세운 2연 발사 상자, 롤러는 앞에 KMT형)
   - 물길에 펼친 다리(x.avlb): 07zx-bridge가 그리는 콘크리트 다리 대신 국방색 알루미늄 두 줄 바퀴 길과 양끝 경사판.
   - 대전차호 위 다리(G.avBr): 같은 모양을 호 위에 건다.
   - 선형 장약: 발사 때 로켓에서 땅까지 늘어진 호스(어두운 선)를 잠깐 그린다(터지는 장면은 시뮬이 FXH.boom을 줄지어 부름). */
function vxAvlb(K,n){const east=natEast(n);const {B,C,Cx,P,G}=K;
  if(!east){
    for(const s of [-1,1])K.track({xf:3.25,yf:.72,rf:.38,xr:-3.4,yr:.75,rr:.42,gf:2.75,gr:-2.8,w:.64,z:s*1.53,t:.08,nw:7,rw:.33});
    P([[-3.7,.5],[3.35,.5],[3.9,1.12],[-3.75,1.12]],2.3,0,0,0);
    P([[-3.9,1.1],[3.85,1.1],[3.95,1.25],[1.6,1.62],[-3.9,1.6]],3.66,0,0,0);
    for(const s of [-1,1]){B(6.9,.62,.07,.3,.82,s*1.86);K.lamp(3.86,1.23,s*1.45);}
    B(1.2,.5,1.6,-1.0,1.85,-.6,'body');B(.04,.3,.9,-.38,1.9,-.6,'glass');                                                 // 낮은 조종실(포탑 대신)
    B(.25,.9,3.2,4.0,.7,0,'steel',null,[0,0,-.15]);for(const s of [-1,1])B(1.0,.14,.14,3.55,1.0,s*1.3,'dark');         // 앞 받침 삽(다리 놓을 때 땅을 짚음)
    B(.5,1.2,.5,3.2,1.75,0,'dark');Cx(.06,1.3,2.6,2.3,0,'steel');                                                       // 발사 기둥·유압 팔
    K.ant(-3.3,1.6,1.3,2.0);K.bag(-3.2,1.75,-1.2,1.0);
    K.mark(n,[-2.4,.84,1.92],'z+',.45);K.mark(n,[-2.4,.84,-1.92],'z-',.45);K.mark(n,[-3.93,1.35,0],'x-',.45);
    const br=G(0,1.65,0);br.userData.avBr=1;                                                                           // 반으로 접은 가위식 다리(앞뒤로 펼침)
    for(const y of [.12,.52]){B(8.6,.34,1.45,-.1,y,1.05,'body',br);B(8.6,.34,1.45,-.1,y,-1.05,'body',br);
      for(const s of [-1,1])B(8.6,.06,.04,-.1,y+.12,s*1.79,'dark',br);}
    for(const s of [-1,1]){B(.5,.6,.06,4.15,.32,s*1.78,'steel',br);Cx(.14,.06,4.3,.62,s*1.6,'steel',br,10);}               // 접힌 경첩
    for(let i=0;i<8;i++)B(.04,.02,1.3,-4.0+i*1.1,.7,1.05,'dark',br),B(.04,.02,1.3,-4.0+i*1.1,.7,-1.05,'dark',br);         // 바퀴 길 미끄럼 막이
  }else{
    for(const s of [-1,1])K.track({xf:3.15,yf:.62,rf:.36,xr:-3.3,yr:.66,rr:.38,gf:2.7,gr:-2.85,w:.6,z:s*1.53,t:.08,nw:6,rw:.37});
    P([[-3.7,.5],[3.35,.5],[3.9,1.12],[-3.75,1.12]],2.3,0,0,0);
    P([[-3.7,1.1],[3.45,1.1],[3.9,1.18],[1.8,1.5],[-3.7,1.5]],3.5,0,0,0);
    for(const s of [-1,1]){B(6.2,.55,.04,0,.86,s*1.79,'rubber');K.Cz(.3,1.1,-3.95,1.4,s*.75,'drum');K.lamp(3.5,1.5,s*1.2);}
    B(1.0,.45,1.3,1.6,1.72,.7,'body');B(.04,.28,.7,2.1,1.78,.7,'glass');
    B(.3,.6,3.0,3.95,.7,0,'steel',null,[0,0,-.12]);
    K.ant(-3.2,1.5,1.2,1.8);
    K.mark(n,[-1.5,.98,1.86],'z+',.5);K.mark(n,[-1.5,.98,-1.86],'z-',.5);K.mark(n,[-3.75,1.32,0],'x-',.4);
    const br=G(-.4,1.55,0);br.userData.avBr=1;                                                                         // 두 토막을 겹쳐 실은 외팔식 다리(MTU-72)
    for(const y of [.1,.42]){B(10.0,.3,3.3,0,y,0,'body',br);for(const s of [-1,1])B(10.0,.08,.06,0,y+.12,s*1.62,'dark',br);}
    B(.6,.25,3.3,5.2,.1,0,'body',br,[0,0,.25]);B(.6,.25,3.3,-5.2,.42,0,'body',br,[0,0,-.25]);
    for(let i=0;i<6;i++)B(.05,.02,3.0,-4.2+i*1.7,.58,0,'dark',br);
  }}
function vxMclv(K,n){const east=natEast(n);const {B,C,Cx,P,G}=K;
  if(!east){
    for(const s of [-1,1])K.track({xf:2.6,yf:.55,rf:.3,xr:-2.7,yr:.58,rr:.32,gf:2.2,gr:-2.3,w:.48,z:s*1.25,t:.07,nw:5,rw:.3});
    P([[-2.9,.45],[2.4,.45],[2.95,.95],[2.75,1.75],[-2.9,1.75]],2.6,0,0,0);                                            // 상자형 차체
    for(const s of [-1,1]){K.lamp(2.85,1.2,s*1.0);B(5.4,.07,.4,-.1,.95,s*1.42,'body');}
    B(.6,.06,.6,1.6,1.77,-.6,'dark');K.ant(-2.6,1.75,1.05,2.0);K.can(-2.7,1.9,-1.0);
    K.mark(n,[-.8,1.25,1.31],'z+',.45);K.mark(n,[-.8,1.25,-1.31],'z-',.45);K.mark(n,[-2.92,1.25,0],'x-',.4);
    // 뒤 선형 장약 발사 상자(로켓 발사 레일이 위로 45°)
    B(2.2,.7,1.9,-1.6,2.1,0,'body');B(.05,.55,1.7,-.48,2.1,0,'dark');
    const rk=G(-.6,2.5,0);rk.rotation.z=.75;B(1.6,.12,.25,.8,0,.4,'steel',rk);B(1.6,.12,.25,.8,0,-.4,'steel',rk);Cx(.09,.9,1.5,.12,.4,'drum',rk,8);
    // 앞 지뢰 롤러 두 무리
    for(const s of [-1,1]){B(1.0,.12,.12,3.25,.65,s*.8,'dark');for(let i=0;i<3;i++)K.Cz(.3,.18,3.85,.32,s*(.5+i*.24),'steel');}
    B(.12,.12,2.4,3.85,.32,0,'dark');
    const tur=G(.6,1.78,.55);tur.userData.turret=1;C(.3,.33,.2,0,.1,0,'dark',tur,null,10);K.mg(.2,.3,0,1.0,tur,true);
  }else{
    for(const s of [-1,1])K.track({xf:2.9,yf:.52,rf:.3,xr:-3.0,yr:.56,rr:.32,gf:2.5,gr:-2.6,w:.48,z:s*1.3,t:.07,nw:7,rw:.3});
    P([[-3.1,.45],[2.65,.45],[3.15,.95],[2.9,1.25],[-3.1,1.3]],2.85,0,0,0);                                            // 2S1 차체(낮고 납작)
    for(const s of [-1,1]){B(5.8,.08,.4,-.15,1.0,s*1.45,'body');K.lamp(2.95,1.05,s*.9);}
    B(.9,.3,1.0,1.7,1.4,.65,'body');B(.04,.2,.6,2.16,1.45,.65,'glass');K.ant(-2.8,1.3,-1.1,1.8);
    K.mark(n,[-1.2,.95,1.46],'z+',.45);K.mark(n,[-1.2,.95,-1.46],'z-',.45);K.mark(n,[-3.12,.95,0],'x-',.38);
    const rk=G(-1.2,1.3,0);rk.rotation.z=.55;B(2.6,.55,2.3,-.2,.35,0,'body',rk);for(const s of [-1,1])Cx(.17,2.5,-.1,.65,s*.55,'drum',rk,8);   // 2연 발사 상자(젖혀 세움)
    for(const s of [-1,1]){B(1.0,.12,.12,3.3,.6,s*.8,'dark');for(let i=0;i<3;i++)K.Cz(.28,.17,3.9,.3,s*(.48+i*.23),'steel');}
    B(.12,.12,2.3,3.9,.3,0,'dark');
  }}
Object.assign(VX_BUILD,{avlb:vxAvlb,mclv:vxMclv});
Object.assign(MNT,{avlb:{w:{main:[1.6,.4,0]},e:{main:[1.6,.4,0]}},mclv:{w:{main:[1.5,.3,0]},e:{main:[2.0,1.4,.65]}}});
/* 다리를 놓은 교량 전차는 위에 싣던 다리를 숨긴다 */
if(typeof v3AnimUnits==='function'){const _a=v3AnimUnits;v3AnimUnits=function(dt,now){_a(dt,now);if(!V3.uo)return;
  for(const o of V3.uo.values()){const u=o.userData.u,b=o.userData.body;if(!u||!b||u.type!=='avlb')continue;const on=u.brg!==0;if(o.userData._avOn===on)continue;o.userData._avOn=on;
    b.traverse(q=>{if(q.userData&&q.userData.avBr)q.visible=on;});}};}
/* ---------- 펼친 다리 ---------- */
/* 다리 한 장(중심 cx,cz, 방향 각 a, 길이 L 칸)의 상자들 */
function avbParts(cx,cz,a,L,out){const ca=Math.cos(a),sa=Math.sin(a);const P=(f,l,y,sf,sy,sl,col,tilt)=>out.push({x:cx+ca*f-sa*l,y,z:cz+sa*f+ca*l,sx:sf,sy,sz:sl,ry:-a,rz:tilt||0,col});
  for(const s of [-1,1]){P(0,s*.1,.085,L,.045,.13,'#4d5236');P(0,s*.175,.12,L,.03,.012,'#3a3e2a');P(0,s*.025,.11,L,.02,.01,'#3a3e2a');   // 두 줄 바퀴 길 + 연석
    for(const e of [-1,1])P(e*(L/2+.08),s*.1,.05,.18,.03,.13,'#4d5236',-e*.35);}                                         // 양끝 경사
  for(let i=0;i<Math.round(L*6);i++)for(const s of [-1,1])P(-L/2+.08+i/6,s*.1,.11,.012,.008,.12,'#2f3324');}           // 미끄럼 막이
function avbBuild(){const T=V3.T;if(!V3.avbG){V3.avbG=new T.Group();V3.avbG.name='avlb-bridges';V3.scene.add(V3.avbG);}const g=V3.avbG;
  for(const o of [...g.children]){g.remove(o);if(o.dispose)o.dispose();}
  const L=[];
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){const x=G.map[r][c];if(!x.avlb||x.t==='water')continue;const [cx,cz]=v3x(r,c);avbParts(cx,cz,x.ro==='v'?Math.PI/2:0,1.45,L);}
  for(const b of G.avBr||[])avbParts(b.x,b.z,b.ry,.9,L);
  const M=V3.avbM||(V3.avbM=(()=>{const m=new T.MeshStandardMaterial({color:'#ffffff',roughness:.6,metalness:.35});if(typeof v3FowMat==='function')v3FowMat(m);return m;})());
  const box=V3.brBox||(V3.brBox=new T.BoxGeometry(1,1,1));const im=L.length?v3Inst(g,box,M,L):null;if(im){im.userData.keepGeo=1;im.userData.keepMat=1;}
  V3.avbSeen=(G.brV||0)+':'+(G.avBrV||0);V3.avbOf=G;}
if(typeof dsFrame==='function'){const _f=dsFrame;dsFrame=function(now,dt){_f(now,dt);if(!V3.on||!G||!V3.scene)return;
  if(V3.avbSeen!==(G.brV||0)+':'+(G.avBrV||0)||V3.avbOf!==G)try{avbBuild();}catch(e){console.warn(e);}};}
/* 선형 장약 발사: 로켓이 끌고 가는 호스 */
FXH.mclFire=function(u,L0){if(typeof V3==='undefined'||!V3.on||!V3.scene)return;const T=V3.T;
  const {x0,z0,x1,z1}=L0;const len=Math.hypot(x1-x0,z1-z0);
  const m=new T.Mesh(V3.brBox||(V3.brBox=new T.BoxGeometry(1,1,1)),new T.MeshBasicMaterial({color:'#2b2a24'}));
  m.scale.set(len,.012,.02);m.position.set((x0+x1)/2,.03,(z0+z1)/2);m.rotation.y=-Math.atan2(z1-z0,x1-x0);V3.scene.add(m);
  if(typeof dsDust==='function')try{dsDust(x0,z0,.4,3000,4,'#8a8174',.08);}catch(e){}
  setTimeout(()=>{V3.scene.remove(m);m.material.dispose();},MCLV.fuse*1000+400);};
