/* ===================== 3D: 이어지는 병사 움직임 =====================
   2026-12-31 "보병 움직임을 실제처럼. 너무 레고 같이 뚝딱뚝딱 움직여". 예전 병사는 통짜 다리 두 개를 시계에 맞춰 흔들고,
   자세가 바뀌면 다른 모형으로 순간에 바뀌었다. 이제
   1) 다리는 허벅지·정강이 두 마디다. 발이 땅을 디딘 동안에는 그 자리에 붙어 있고(미끄러지지 않음), 보폭은 실제로 간 거리에서 나온다.
      빠르면 보폭이 커지고 몸이 앞으로 숙는다. 옆걸음·뒷걸음은 가는 방향으로 발을 뗀다.
   2) 자세(서기·무릎·엎드림·기기)가 바뀌면 골반 높이·몸통 기울기·발 자리가 지금 자세에서 새 자세로 이어진다.
   3) 위치는 시뮬레이션이 0.1초마다 옮기는 것을 부드럽게 따라간다.
   그리는 덩어리는 여전히 묶어 그린다(07z-inst). 단위는 미터(MU를 곱해 칸), 병사 모형 좌표: X 앞, Y 위, Z 오른쪽. */
const GAIT={hip:.1,ank:.08,L1:.46,L2:.45,v0:.12,v1:.55,tau:.15};
/* 자세마다 발(왼·오른) 자리. y는 발목 높이 */
const GAIT_FT={sep:[[.13,.08,-.13],[-.12,.08,.14]],kneel:[[.38,.09,-.14],[-.36,.19,.15]],prone:[[-1.38,.2,-.26],[-1.38,.2,.26]],crawlA:[[-1.25,.18,-.3],[-1.25,.18,.3]]};
function gaitThigh(s){const P=[],K=solKit(P),pc=s.pantsC;K.seg(solV(0,.03,0),solV(0,-GAIT.L1,0),.165,.17,s.pants,pc);return solMerge(P);}
function gaitShin(s){const P=[],K=solKit(P),pc=s.pantsC;K.sph(new V3.T.Matrix4(),.078,0,0,0,s.pants,pc);K.seg(solV(0,.02,0),solV(0,-GAIT.L2+.04,0),.125,.13,s.pants,pc);
  if(s.knee)K.at(solV(.06,-.01,0),solV(0,-1,0),solV(1,0,0),.12,.05,.12,'#2d2e2a');
  K.at(solV(.05,-GAIT.L2-.035,0),solV(1,0,0),solV(0,1,0),.27,.09,.105,'#2e2a24');K.seg(solV(0,-GAIT.L2+.12,0),solV(0,-GAIT.L2-.02,0),.12,.12,'#2e2a24');return solMerge(P);}
/* 다리를 두 마디로 바꿔 끼운다. 다른 코드가 쓰는 legL·legR(엉덩이 축)은 그대로 */
{const _s=v3SoldierM;v3SoldierM=function(n,kind){const g=_s(n,kind),U=g.userData,R=V3.solByGeo&&V3.solByGeo.get(U.tor.geometry);if(!R)return g;
  U.tor.userData.rec=R;if(!R.th){R.th=gaitThigh(R.s);R.sh=gaitShin(R.s);}
  for(const l of [U.legL,U.legR]){l.geometry=R.th;const k=new V3.T.Mesh(R.sh,l.material);k.castShadow=true;k.position.y=-GAIT.L1*MU;k.userData.keepGeo=1;l.add(k);l.userData.shin=k;if(typeof instReg==='function')instReg(k);}
  return g;};}
const gaitTilt=Q=>Math.atan2(Q.tor[0],Q.tor[1]);
function gaitGeo(R,pose){R.up=R.up||{};return R.up[pose]||(R.up[pose]=solBody(R.s,pose,true));}
/* 엉덩이(hx,hy,hz)에서 발목(ax,ay,az)까지 두 마디로 잇는다. 무릎은 앞(또는 아래)으로 굽는다 */
function gaitLeg(l,hx,hy,hz,ax,ay,az){const a=GAIT.L1,b=GAIT.L2,dx=ax-hx,dy=ay-hy,dz=az-hz,h=Math.hypot(dy,dz)||1e-4,L=Math.max(.16,Math.min(a+b-.004,Math.hypot(dx,h)));
  const sw=Math.atan2(dx,h),A=Math.acos(Math.max(-1,Math.min(1,(a*a+L*L-b*b)/(2*a*L)))),K=Math.PI-Math.acos(Math.max(-1,Math.min(1,(a*a+b*b-L*L)/(2*a*b))));
  l.position.set(hx*MU,hy*MU,hz*MU);l.rotation.set(Math.atan2(-dz,Math.max(.02,-dy)),0,sw+A);l.userData.shin.rotation.z=-K;}
/* 걸음 한 발: 위상 u(0~1)에서 [앞뒤 자리, 높이]. d = 땅에 붙어 있는 비율, S = 그동안 몸이 나아가는 거리 */
function gaitFoot(u,d,S,lift){if(u<d)return [S*(.5-u/d),0];const w=(u-d)/(1-d),e=w*w*(3-2*w);return [S*(e-.5),lift*Math.sin(Math.PI*Math.pow(w,.8))];}
/* 병사 하나, 한 프레임. pz 자세, v 빠르기(m/s), dir 가는 방향(병사 정면 기준 각), act: 겨누는 중 */
function gaitPose(fig,s,pz,v,dir,dt,now){const U=fig.userData,body=U.tor,R=body.userData.rec;if(!R)return false;
  // 멀거나(카메라 거리) 저사양이면 관절은 띄엄띄엄 푼다. 자리 이동은 매 화면 이어지므로 눈에 띄지 않는다
  const cd0=V3.cs?V3.cs.d:0,gap=cd0>26?.1:cd0>16?.06:typeof LITE==='object'&&LITE.on?.03:0;s.ga=(s.ga||0)+dt;if(gap&&s.g&&s.g.pose===pz&&s.ga<gap)return true;dt=Math.min(.12,s.ga);s.ga=0;
  let g=s.g;
  if(pz==='down'||pz==='dead'){if(g){s.g=null;body.position.set(0,0,0);body.rotation.set(0,0,0);U.pose=null;}v3FigPose(fig,pz);return true;}
  if(pz==='crawl2')pz='crawl';const Q=SOL_POSE[pz]||SOL_POSE.move,crawl=pz==='crawl',low=crawl||pz==='prone',kn=pz==='kneel'||pz==='reload';
  const ft=GAIT_FT[Q.legs]||GAIT_FT.sep;
  if(!g){g=s.g={ph:(s.ph||0)%1,pose:null,th:gaitTilt(Q),ro:0,px:Q.pel[0],py:Q.pel[1],f:ft.map(a=>a.slice()),w:0,yaw:0};body.rotation.order='YXZ';U.legL.visible=U.legR.visible=true;U.legL.rotation.order=U.legR.rotation.order='XYZ';}
  if(g.pose!==pz){body.geometry=gaitGeo(R,pz);g.pose=U.pose=pz;U.legL.visible=U.legR.visible=true;}
  const run=Math.max(0,Math.min(1,(v-1.4)/2.6)),want=Math.max(0,Math.min(1,(v-GAIT.v0)/(GAIT.v1-GAIT.v0)));g.w+=(want-g.w)*(1-Math.exp(-dt*11));
  // 한 바퀴(두 걸음) 거리. 1초에 두 바퀴 남짓보다 빨리 구르지 않게 빠르면 보폭을 늘리고, 그만큼 땅을 딛는 시간을 줄인다(전력 질주)
  const cyc=low?Math.max(.95,v/1.5):Math.max(.86+.5*Math.min(v,4),v/2.15),d=low?.6:Math.min(.62-.2*run,.98/cyc),S=low?Math.min(.6,d*cyc):d*cyc;
  g.ph=(g.ph+v*dt/cyc)%1;const p2=g.ph*Math.PI*2,w=g.w;
  // 몸통·골반이 갈 곳
  const lean=low?0:(.05+.17*run+.1*Math.min(1,Math.max(0,v-4)/8))*w*Math.cos(dir),th=gaitTilt(Q)+lean+(low?0:Math.sin(now/1100+(s.ph||0)*3)*.012),ro=Math.atan2(Q.tor[2],Q.tor[1]);
  const reach=low?9:Math.sqrt(Math.max(.2,.81-S*S*.2))+GAIT.ank,py=low||kn?Q.pel[1]+(kn?w*.12:0):Math.min(Q.pel[1],Q.pel[1]*(1-w)+Math.min(Q.pel[1],reach)*w);
  const k=1-Math.exp(-dt*(low||g.py<.4?4.6:7.5));g.th+=(th-g.th)*k;g.ro+=(ro-g.ro)*k;g.px+=(Q.pel[0]-g.px)*k;g.py+=(py-g.py)*k;
  // 걸음에 맞춘 출렁임: 한 걸음에 한 번 오르내리고, 딛는 쪽으로 기울고, 어깨가 다리와 엇갈려 돈다
  const bob=low?0:w*(.018+.03*run)*Math.sin(p2*2+.6),sway=(low?.05:.022)*w*Math.sin(p2),tw=(low?.13:.07+.07*run)*w*Math.sin(p2+.4);
  const hy=g.py+bob,cd=Math.cos(dir),sd=Math.sin(dir);
  // 몸통: 구운 자세(기울기 Q.tor, 골반 Q.pel)를 지금 기울기·골반으로 옮긴다
  const dz=-(g.th-gaitTilt(Q)),c=Math.cos(dz),n=Math.sin(dz);body.rotation.set(g.ro-ro+sway*1.4,tw,dz);
  body.position.set((g.px-(Q.pel[0]*c-Q.pel[1]*n))*MU,(hy-(Q.pel[0]*n+Q.pel[1]*c))*MU,sway*MU);
  // 발
  const sk=1-Math.exp(-dt*9),liftH=low?.05:.07+.2*run+.14*Math.min(1,Math.max(0,v-4)/8);
  for(let i=0;i<2;i++){const f=g.f[i],b=ft[i],G2=gaitFoot((g.ph+i*.5)%1,d,S,liftH),sg=i?1:-1;
    for(let a=0;a<3;a++)f[a]+=(b[a]-f[a])*sk;
    const step=Math.min(.09,Math.hypot(b[0]-f[0],b[2]-f[2])*.35);   // 자세를 바꿀 때는 발을 살짝 들어 옮긴다
    let ax,ay,az;if(low){ax=f[0]+w*(G2[0]*.75+.12);ay=f[1]+w*G2[1];az=f[2]+w*sg*.1*(1+Math.sin(p2+i*Math.PI));}
    else{const gx=g.px*.5-.02+G2[0]*cd,gz=sg*(.1-.03*run)+G2[0]*sd;ax=f[0]*(1-w)+gx*w;ay=f[1]*(1-w)+(GAIT.ank+G2[1])*w+step*(1-w);az=f[2]*(1-w)+gz*w;}
    const hx=g.px+Math.sin(tw)*-sg*.05,hz=sg*GAIT.hip+sway;
    gaitLeg(i?U.legR:U.legL,hx,hy,hz,ax,ay,az);}
  return true;}
/* 부드럽게 따라가기(임계 감쇠): [새 값, 새 속도] */
function gaitDamp(x,to,v,tau,dt){const o=2/tau,q=o*dt,e=1/(1+q+.48*q*q+.235*q*q*q),c=x-to,t=(v+o*c)*dt;return [to+(c+t)*e,(v-o*t)*e];}
