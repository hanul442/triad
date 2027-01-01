/* ===================== 3D: 관절이 이어진 병사(뼈대 + 실제 사람 동작) =====================
   2026-12-31 "병사들의 움직임도 현실적으로". 07s1-gait까지는 통짜 윗몸에 다리 네 토막을 붙여 움직였다. 여기서는
   1) 몸을 이음매 없는 한 겹으로 짓는다: 뼈 16개(골반·가슴·머리·팔다리·총)에 붙은 살갗이라 무릎·팔꿈치·허리가 꺾이지 않고 휜다.
   2) 걸음은 실제 사람을 찍은 기록에서 뽑았다(CMU Graphics Lab Motion Capture Database, mocap.cs.cmu.edu, 자유 사용.
      35_01 걷기, 16_35 가벼운 뜀, 09_01 달리기, 77_13 몸을 낮춘 경계 이동). 한 바퀴를 24점으로 줄여 두었다:
      f = 발목의 앞뒤·높이·바깥쪽(다리 길이 1000 기준)·발끝 각, b = 골반 높이·기울기·돌림과 가슴의 돌림(반 바퀴, 나머지 반은 좌우 거울).
   3) 총과 두 손, 몸통 방향은 자세가 바뀔 때 순간에 바뀌지 않고 새 자리로 옮겨 간다. 쏘면 반동이 온다. 제자리에서 돌면 발을 번갈아 옮겨 딛는다.
   4) 쓰러질 때는 서 있던 자세 그대로 무릎이 풀리며 무너진다.
   뼈 행렬은 그림 한 장(RIG.tex)에 적어 보내고 병사는 차림마다 한 번에 묶어 그린다(07z-inst2). 저사양(LITE)은 예전 방식 그대로. */
const RIG_CLIP={walk:{v:1.28,c:1.664,f:[[401,366,326,270,204,136,67,-2,-69,-136,-202,-269,-330,-385,-420,-409,-368,-296,-220,-128,-21,96,230,347],[14,3,3,4,6,10,12,13,14,16,18,23,34,58,99,143,182,212,209,176,124,72,31,16],[80,72,75,72,67,65,63,62,60,59,57,56,58,66,73,77,76,69,62,59,62,65,74,80],[168,34,-156,-260,-309,-327,-339,-349,-360,-363,-379,-402,-459,-580,-820,-1207,-1422,-1518,-1308,-1052,-777,-522,-295,-25]],b:{py:[1075,1070,1074,1079,1085,1094,1098,1097,1092,1088,1085,1081],pp:[23,29,40,51,63,70,77,76,71,65,46,32],cp:[33,33,20,6,5,8,5,7,14,23,29,32],pyw:[51,49,45,31,37,28,19,12,1,-12,-19,-32],pr:[95,82,53,29,-8,-36,-47,-53,-65,-78,-87,-95],sw:[12,5,-2,-10,-17,-21,-24,-25,-25,-23,-21,-18],cyw:[-68,-71,-75,-78,-63,-41,-19,6,27,44,58,66],cr:[29,29,30,29,24,14,6,-4,-13,-19,-24,-27]}},jog:{v:2.81,c:2.686,f:[[286,259,175,65,-48,-157,-263,-348,-408,-449,-496,-540,-566,-569,-542,-485,-410,-333,-262,-180,-84,29,149,247],[62,39,17,10,9,16,40,82,122,158,203,254,302,351,394,422,425,406,365,302,231,162,110,80],[79,72,59,47,39,38,40,46,56,72,86,99,113,122,125,121,114,104,94,83,75,71,74,79],[-336,-399,-398,-407,-431,-485,-594,-791,-1068,-1361,-1536,-1569,-1641,-1803,-1934,-2026,-2033,-1914,-1670,-1387,-1086,-803,-577,-410]],b:{py:[1145,1126,1095,1065,1046,1045,1058,1086,1113,1135,1151,1155],pp:[-153,-129,-108,-86,-94,-119,-131,-137,-141,-146,-158,-163],cp:[151,154,162,173,190,203,209,203,191,172,156,154],pyw:[-58,-65,-74,-73,-51,-48,-41,-23,4,29,49,54],pr:[78,66,47,-2,-63,-57,-71,-80,-68,-55,-51,-67],sw:[-9,-9,-8,-10,-10,-11,-9,-5,-1,4,7,9],cyw:[-203,-207,-188,-159,-133,-83,-5,69,119,159,189,205],cr:[-23,-6,8,19,42,48,52,50,48,36,36,31]}},run:{v:3.6,c:3.071,f:[[353,322,230,114,-12,-136,-255,-354,-428,-489,-543,-595,-621,-601,-547,-469,-378,-297,-219,-136,-36,87,211,312],[70,41,15,11,13,21,47,86,125,166,220,283,349,410,464,495,486,454,399,330,254,182,128,92],[80,57,33,18,17,16,18,26,40,57,73,80,87,91,89,87,90,90,90,90,90,91,92,90],[-239,-280,-314,-359,-398,-476,-597,-809,-1107,-1402,-1590,-1691,-1872,-2126,-2288,-2365,-2339,-2159,-1860,-1546,-1221,-896,-620,-403]],b:{py:[1126,1111,1087,1063,1048,1046,1058,1079,1100,1118,1133,1134],pp:[-91,-75,-48,-26,-38,-48,-60,-69,-81,-87,-101,-97],cp:[201,207,208,225,255,270,266,254,236,214,206,202],pyw:[-32,-38,-64,-83,-66,-44,-57,-84,-64,-33,-6,-7],pr:[105,74,38,1,-57,-56,-71,-82,-73,-65,-72,-100],sw:[1,3,3,1,1,-1,-1,1,4,4,3,1],cyw:[-160,-162,-143,-111,-104,-66,0,66,107,134,155,164],cr:[18,34,43,40,40,45,46,33,22,8,-4,-11]}},tac:{v:1.43,c:1.359,f:[[419,386,322,258,190,119,46,-28,-101,-168,-226,-273,-309,-322,-310,-273,-214,-140,-58,33,132,238,337,403],[50,35,23,20,19,19,22,28,43,64,93,123,154,190,219,235,234,217,187,146,105,73,58,54],[126,106,92,86,82,79,76,72,71,72,75,78,79,83,87,93,99,104,108,113,119,126,130,132],[-357,-451,-455,-462,-476,-488,-507,-542,-598,-700,-830,-983,-1134,-1283,-1380,-1431,-1416,-1318,-1153,-935,-684,-481,-368,-313]],b:{py:[1064,1050,1031,1011,996,986,985,993,1008,1029,1049,1062],pp:[-161,-136,-87,-43,-32,-32,-39,-53,-72,-98,-126,-149],cp:[109,103,114,134,154,169,180,180,173,160,141,123],pyw:[66,79,82,71,58,40,19,-6,-22,-30,-35,-49],pr:[104,111,84,19,-24,-43,-60,-69,-74,-73,-81,-89],sw:[-6,-11,-14,-17,-19,-21,-21,-19,-16,-12,-7,-1],cyw:[-89,-86,-65,-43,-29,-17,-4,17,42,63,79,88],cr:[15,26,33,38,43,49,44,34,26,18,9,-3]}}};
const RIG={off:false,NB:16,L1:.46,L2:.45,ank:.08,hip:.1,pel:.99,looks:new Map(),set:new Set(),lod:9};
const rigOn=()=>!RIG.off&&typeof document!=='undefined'&&typeof INST==='object'&&INST.on&&typeof rl3On==='function'&&rl3On()&&!!V3.ren&&V3.ren.capabilities.maxVertexTextures>0;
const RB={pel:0,chest:1,head:2,thL:3,shL:4,ftL:5,thR:6,shR:7,ftR:8,uaL:9,faL:10,uaR:11,faR:12,gun:13,tube:14,ctl:15};
/* 묶을 때(똑바로 서서 팔을 내린 모습)의 관절 자리 */
const RIG_J=[[0,.99,0],[0,1.07,0],[0,1.53,0],[0,.99,-.1],[0,.53,-.1],[0,.08,-.1],[0,.99,.1],[0,.53,.1],[0,.08,.1],[-.01,1.445,-.2],[-.01,1.155,-.2],[-.01,1.445,.2],[-.01,1.155,.2],[0,0,0],[0,0,0],[0,0,0]];
/* ---------- 살갗 짓기 ---------- */
/* 고리를 쌓은 통. R=[축 위치, 가운데a, 가운데b, 반지름a, 반지름b][], ax: 'y'(세로) 또는 'x'(앞뒤, 발) */
function rigLoft(R,n,ax){const T=V3.T,p=[],ix=[],m=R.length;for(const r of R)for(let j=0;j<=n;j++){const a=j/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a);if(ax==='x')p.push(r[0],r[1]+c*r[3],r[2]+s*r[4]);else p.push(r[1]+c*r[3],r[0],r[2]+s*r[4]);}
  const up=(R[m-1][0]>R[0][0])===(ax!=='x');for(let i=0;i<m-1;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j,b=a+n+1;if(up)ix.push(a,b,a+1,a+1,b,b+1);else ix.push(a,a+1,b,a+1,b+1,b);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();
  const N3=g.attributes.normal;for(let i=0;i<m;i++){const a=i*(n+1),b=a+n,x=N3.getX(a)+N3.getX(b),y=N3.getY(a)+N3.getY(b),z=N3.getZ(a)+N3.getZ(b),l=Math.hypot(x,y,z)||1;N3.setXYZ(a,x/l,y/l,z/l);N3.setXYZ(b,x/l,y/l,z/l);}return g;}
/* 고리 사이를 부드럽게 잘게 나눈다(캣멀롬) */
function rigRings(R,k){if(k<2)return R;const o=[];for(let i=0;i<R.length-1;i++){const a=R[Math.max(0,i-1)],b=R[i],c=R[i+1],d=R[Math.min(R.length-1,i+2)];for(let j=0;j<k;j++){const t=j/k,t2=t*t,t3=t2*t;o.push(b.map((_,q)=>q===0?b[0]+(c[0]-b[0])*t:.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t2+(3*b[q]-a[q]-3*c[q]+d[q])*t3)));}}o.push(R[R.length-1]);return o;}
const rigSm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
/* 차림 하나의 형상. hi: 가까이서 볼 때 */
function rigBuild(s,hi){const T=V3.T,P=[],I=new T.Matrix4(),n=hi?12:7,sub=hi?2:1,pc=s.pantsC,tc=s.topC;
  const skin=(g,c,cam,w,ao)=>P.push({g,c,cam:cam?1:0,w,ao});
  const kit=b=>{const L=[],K=solKit(L,hi);K.done=()=>{for(const p of L){p.w=()=>[b,b,0];P.push(p);}};return K;};
  // 몸통(골반→허리→가슴→목)
  skin(rigLoft(rigRings([[.86,0,0,.05,.09],[.885,0,0,.09,.15],[.94,-.008,0,.112,.172],[1.0,-.005,0,.108,.168],[1.07,0,0,.1,.152],[1.15,.002,0,.104,.155],[1.26,.006,0,.116,.17],[1.36,.002,0,.12,.182],[1.42,-.008,0,.108,.178],[1.465,-.012,0,.085,.14],[1.5,-.008,0,.062,.08],[1.525,-.002,0,.054,.058]],sub),hi?16:9),'&',1,(x,y)=>[0,1,rigSm(.98,1.13,y)],(x,y)=>y<.93?.72+.28*rigSm(.86,.93,y):1);
  skin(rigLoft([[1.48,-.004,0,.066,.072],[1.53,.006,0,.058,.06],[1.6,.014,0,.056,.055]],hi?10:6),s.skin,0,(x,y)=>[1,2,rigSm(1.5,1.59,y)],()=>.82);
  // 다리: 헐렁한 군복 바지, 무릎 주름, 장화 위로 부푼 밑단
  for(const e of [-1,1]){const th=e<0?RB.thL:RB.thR,z=.1*e,w=(x,y)=>y>.8?[0,th,1-rigSm(.84,1.0,y)]:[th,th+1,1-rigSm(.44,.62,y)];
    skin(rigLoft(rigRings([[1.0,-.002,z*.9,.07,.06],[.95,-.002,z*.95,.096,.084],[.86,0,z,.096,.088],[.74,.004,z,.087,.082],[.63,.004,z,.077,.074],[.56,.008,z,.072,.07],[.5,.004,z,.069,.067],[.42,-.008,z,.071,.068],[.33,-.012,z,.069,.066],[.25,-.008,z,.063,.061],[.2,-.004,z,.066,.064],[.172,-.002,z,.05,.05]],sub),n),'#',1,w,(x,y)=>.8+.2*rigSm(.99,.84,y)-.1*rigSm(.08,0,Math.abs(y-.53)));
    const ft=th+2,sh=th+1;skin(rigLoft([[.25,-.006,z,.052,.05],[.18,-.002,z,.054,.052],[.1,.0,z,.05,.047],[.05,.004,z,.052,.046]],hi?10:6),'#3b3429',0,(x,y)=>[sh,ft,1-rigSm(.06,.13,y)]);
    skin(rigLoft([[-.07,.05,z,.02,.022],[-.06,.045,z,.042,.04],[0,.048,z,.046,.045],[.07,.042,z,.04,.05],[.13,.032,z,.03,.05],[.175,.026,z,.022,.04],[.195,.022,z,.01,.018]],hi?10:6,'x'),'#3b3429',0,()=>[ft,ft,0]);
    const F=kit(ft);F.box(I,.27,.02,.1,.062,.01,z,'#1c1a17');F.done();
    const C=kit(th);C.box(I,.13,.16,.03,0,.7,z+e*.082,s.pants,pc);if(hi)C.box(I,.135,.045,.034,0,.775,z+e*.084,s.pants,pc);
    if(e>0&&s.rig==='plate'){C.box(I,.1,.15,.035,-.01,.8,z+.1,'#2b2c28');C.box(I,.04,.07,.03,-.03,.9,z+.105,'#1e1f1d');}C.done();
    if(s.knee){const A=kit(sh);A.box(I,.035,.13,.1,.07,.53,z,'#33342e',0,0,0,.05);if(hi)A.box(I,.02,.07,.07,.09,.53,z,'#26272370'.slice(0,7));A.done();}}
  // 팔과 장갑
  for(const e of [-1,1]){const ua=e<0?RB.uaL:RB.uaR,z=.2*e;
    skin(rigLoft(rigRings([[1.515,-.012,z*.72,.03,.03],[1.495,-.012,z*.84,.056,.056],[1.45,-.01,z*.98,.066,.062],[1.38,-.01,z*1.02,.062,.055],[1.28,-.01,z,.055,.05],[1.2,-.01,z,.05,.047],[1.15,-.012,z,.049,.047],[1.09,-.008,z,.049,.046],[1.0,-.008,z,.042,.04],[.92,-.01,z,.036,.035],[.9,-.01,z,.039,.037]],sub),hi?10:6),'@',1,(x,y)=>y>1.3?[1,ua,1-rigSm(1.43,1.53,y)]:[ua,ua+1,1-rigSm(1.09,1.22,y)],(x,y)=>.86+.14*rigSm(0,.12,Math.abs(y-1.155)));
    skin(rigLoft([[.915,-.01,z,.03,.027],[.885,-.008,z,.034,.024],[.85,-.002,z,.043,.024],[.815,.006,z,.04,.023],[.785,.012,z,.03,.02],[.77,.014,z,.012,.01]],hi?10:6),s.glove,0,()=>[ua+1,ua+1,0]);
    if(s.kind==='medic')skin(rigLoft([[1.27,-.01,z,.058,.053],[1.275,-.01,z,.063,.058],[1.34,-.01,z,.067,.06],[1.345,-.01,z,.06,.055]],hi?10:6),'#e9e6dc',0,()=>[ua,ua,0]);const H=kit(ua+1);H.box(I,.022,.06,.02,.04,.85,z-e*.01,s.glove,0,0,0,.5);H.done();const A=kit(ua);A.box(I,.1,.03,.02,-.01,1.405,z+e*.055,s.tape);A.done();
    rigEmb(P,.1,.1,-.01,1.335,z*1.02+e*.07,e>0?0:Math.PI,ua);}   // 어깨 진영 표식
  // 방탄조끼·주머니·허리띠
  const K=kit(RB.chest),pl=s.plate;
  if(s.rig==='plate'){skin(rigLoft(rigRings([[1.085,0,0,.11,.16],[1.09,.004,0,.137,.178],[1.2,.006,0,.146,.184],[1.32,.006,0,.15,.19],[1.4,.0,0,.138,.172],[1.43,-.004,0,.12,.14],[1.435,-.004,0,.09,.11]],sub),hi?16:9),pl,0,()=>[1,1,0]);
    for(const z of [-.11,.11]){K.box(I,.2,.03,.06,-.01,1.475,z,pl);}
    for(const z of [-.085,0,.085]){K.box(I,.05,.13,.07,.165,1.185,z,pl);if(hi)K.box(I,.03,.05,.045,.165,1.262,z,'#232421');}
    K.box(I,.035,.075,.16,.158,1.335,0,pl);if(hi){K.box(I,.03,.1,.05,.14,1.33,-.115,'#2c2d29');K.box(I,.012,.03,.09,.178,1.345,0,s.tape);}
    for(const e of [-1,1])K.box(I,.13,.14,.05,0,1.17,e*.185,pl);}
  else{for(const z of [-.11,-.037,.037,.11])K.box(I,.055,.14,.062,.135,1.18,z,pl);K.box(I,.03,.05,.3,.125,1.12,0,pl);for(const e of [-1,1]){K.box(I,.016,.3,.04,.11,1.31,e*.09,pl,0,0,0,.12);K.box(I,.016,.3,.04,-.115,1.31,e*.09,pl,0,0,0,-.1);K.box(I,.06,.03,.045,-.005,1.495,e*.09,pl);}}
  if(s.scarf)skin(rigLoft([[1.47,.0,0,.09,.11],[1.5,.005,0,.098,.105],[1.54,.01,0,.085,.085],[1.56,.01,0,.06,.06]],n),s.scarf,0,()=>[1,1,0]);
  {const TF=new T.Matrix4().setPosition(0,RIG.pel,0),L=(x,y,z)=>solV(x,y+RIG.pel,z);solGear(K,TF,L,s);}K.done();if(s.kind!=='medic')rigEmb(P,.19,.19,s.pack==='small'?-.281:s.pack==='big'||s.kind==='dteam'||s.kind==='ew'?-.358:s.rig==='plate'?-.154:-.14,s.pack||s.kind==='ew'||s.kind==='dteam'?RIG.pel+.3:1.31,0,-Math.PI/2,RB.chest);   // 등 표식
  skin(rigLoft([[1.02,0,0,.108,.168],[1.025,0,0,.122,.182],[1.07,0,0,.12,.178],[1.075,0,0,.104,.16]],hi?16:9),'#35352e',0,()=>[0,1,.3]);
  const Kb=kit(0);Kb.box(I,.06,.11,.09,-.1,.99,-.12,s.mil?'#3a3a34':pl);Kb.box(I,.07,.13,.06,.0,.98,-.19,s.mil?'#3a3a34':pl);if(hi)Kb.cyl(I,.035,.035,.14,-.13,.98,.06,'#4a4d3c',0);Kb.done();
  // 머리
  {const KH=kit(2);solHead(KH,new T.Matrix4().setPosition(.022,1.655,0),s);if(hi){KH.box(I,.03,.035,.024,.108,1.655,0,s.skin,0,0,0,.25);KH.sph(I,.05,.06,1.598,0,s.skin,0,1,.75,1);}
    if(s.head==='helm'){KH.box(I,.012,.1,.014,.05,1.62,.09,'#26272a',0,0,0,-.5);KH.box(I,.012,.1,.014,.05,1.62,-.09,'#26272a',0,0,0,-.5);KH.box(I,.03,.02,.07,.075,1.575,0,'#26272a');}KH.done();}
  // 무기(자기 좌표). 발사관·조종기도 따로 뼈를 쓴다
  {const KG=kit(RB.gun);solGun(KG,I,s,s.gun);if(hi&&(s.gun==='m4'||s.gun==='gl'||s.gun==='ak')){KG.cyl(I,.013,.013,.05,.555,0,0,'#1b1b1a',0,0,0,Math.PI/2);KG.box(I,.012,.045,.012,.42,.035,0,'#1b1b1a');}KG.done();}
  if(SOL_LAUNCH[s.kind]){const KT=kit(RB.tube);solTube(KT,I,s.kind,s);KT.done();}
  if(s.kind==='dteam'){const KC=kit(RB.ctl);KC.box(I,.12,.03,.2,0,0,0,'#2a2b28');KC.box(I,.008,.14,.008,.02,.08,.07,'#1e1e1c');KC.done();}
  return rigMerge(P,s);}
/* 진영 표식 조각: 가운데(x,y,z), 바라보는 쪽 ry, 붙는 뼈 b */
function rigEmb(P,w,h,x,y,z,ry,b){const g=new V3.T.PlaneGeometry(w,h);g.rotateY(ry);g.translate(x,y,z);P.push({g,c:'#ffffff',cam:0,emb:1,w:()=>[b,b,0]});}
/* 합치기: 색·위장 좌표·뼈 번호와 무게 */
function rigMerge(P,s){const T=V3.T;let nv=0,ni=0;for(const p of P){if(p.M)p.g.applyMatrix4(p.M);nv+=p.g.attributes.position.count;ni+=p.g.index?p.g.index.count:p.g.attributes.position.count;}
  const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),col=new Float32Array(nv*3),uv=new Float32Array(nv*2),cam=new Float32Array(nv),bn=new Float32Array(nv*3),ix=nv>65535?new Uint32Array(ni):new Uint16Array(ni),c=new T.Color();let o=0,q=0;
  for(const p of P){const g=p.g,a=g.attributes.position.array,b=g.attributes.normal.array,n=a.length/3,C=p.c==='@'||p.c==='&'?s.top:p.c==='#'?s.pants:p.c,cm=p.c==='@'||p.c==='&'?s.topC:p.c==='#'?s.pantsC:p.cam;c.set(C);
    for(let i=0;i<n;i++){const j=o+i,x=a[i*3],y=a[i*3+1],z=a[i*3+2],w=p.w(x,y,z),k=p.ao?p.ao(x,y,z):1;pos[j*3]=x*MU;pos[j*3+1]=y*MU;pos[j*3+2]=z*MU;nor[j*3]=b[i*3];nor[j*3+1]=b[i*3+1];nor[j*3+2]=b[i*3+2];
      const hip=p.c==='&'&&y<1.05,hc=hip?(RIG._c||(RIG._c=new T.Color())).set(s.pants):c;col[j*3]=hc.r*k;col[j*3+1]=hc.g*k;col[j*3+2]=hc.b*k;cam[j]=hip?s.pantsC?1:0:cm?1:0;uv[j*2]=(x*.8+z)*1.7;uv[j*2+1]=(y+x*.45)*1.7;if(p.emb){cam[j]=2;uv[j*2]=g.attributes.uv.array[i*2];uv[j*2+1]=g.attributes.uv.array[i*2+1];}bn[j*3]=w[0];bn[j*3+1]=w[1];bn[j*3+2]=w[2];}
    if(g.index){const d=g.index.array;for(let i=0;i<d.length;i++)ix[q++]=d[i]+o;}else for(let i=0;i<n;i++)ix[q++]=o+i;o+=n;g.dispose();}
  const G2=new T.BufferGeometry();for(const [k,v,z] of [['position',pos,3],['normal',nor,3],['color',col,3],['uv',uv,2],['camo',cam,1],['rbn',bn,3]])G2.setAttribute(k,new T.BufferAttribute(v,z));G2.setIndex(new T.BufferAttribute(ix,1));G2.boundingSphere=new T.Sphere(new T.Vector3(0,.07,0),.3);return G2;}
/* ---------- 움직임 ---------- */
/* 기록 읽기: 위상 u(0~1)에서 부드럽게 */
function rigAt(A,u){const n=A.length,x=(u-Math.floor(u))*n,i=x|0,f=x-i;return (A[i%n]*(1-f)+A[(i+1)%n]*f)/1000;}
function rigHalf(A,u,odd){const n=A.length,x=(u-Math.floor(u))*n*2,i=x|0,f=x-i,g=j=>{j%=n*2;return j<n?A[j]:odd?-A[j-n]:A[j-n];};return (g(i)*(1-f)+g(i+1)*f)/1000;}
/* 빠르기에 맞춰 섞을 기록: [이름, 비율]. cr = 몸을 낮춘 정도(0~1) */
function rigMix(v,cr){const C=RIG_CLIP,M=[];if(v<C.walk.v)M.push(['walk',1]);else if(v<C.jog.v){const k=(v-C.walk.v)/(C.jog.v-C.walk.v);M.push(['walk',1-k],['jog',k]);}else{const k=Math.min(1,(v-C.jog.v)/(C.run.v-C.jog.v));M.push(['jog',1-k],['run',k]);}
  const t=cr*Math.max(0,Math.min(1,(3.2-v)/.8));if(t>0){for(const m of M)m[1]*=1-t;M.push(['tac',t]);}return M;}
const rigLen=RIG.L1+RIG.L2;
/* 한 바퀴에 가는 거리(m)와 보폭 배율. 디딘 발이 미끄러지지 않게 보폭 = 기록의 보폭 × 배율 */
function rigStride(v,M){let c0=0;for(const [k,w] of M)c0+=RIG_CLIP[k].c*w*rigLen;let c=c0;if(v<1.28)c=c0*(.5+.5*v/1.28);c=Math.max(c,v*.58);return [c,Math.min(1.55,c/c0)];}
/* 발 하나: [앞, 높이, 바깥, 발끝 각] */
function rigFoot(u,M,o){let x=0,y=0,z=0,p=0;for(const [k,w] of M){const f=RIG_CLIP[k].f;x+=rigAt(f[0],u)*w;y+=rigAt(f[1],u)*w;z+=rigAt(f[2],u)*w;p+=rigAt(f[3],u)*w;}o[0]=x*rigLen;o[1]=y*rigLen;o[2]=z*rigLen;o[3]=p;return o;}
/* 자세가 정하는 몸·손 자리를 몸통 좌표로 한 번만 계산해 둔다 */
function rigTarget(s,pose){const key=pose+'|'+s.kind+'|'+s.gun;const C=RIG.tg||(RIG.tg=new Map());let t=C.get(key);if(t)return t;const T=V3.T,Q=SOL_POSE[pose]||SOL_POSE.move;
  const TF=solFrameY(solV(...Q.pel),Q.chest?solV(...Q.chest):solV(1,0,0),solV(...Q.tor).normalize()),TR=new T.Matrix3().setFromMatrix4(TF),IV=TF.clone().invert();
  const h=solHold(s,Q.up,(x,y,z)=>solV(x,y,z).applyMatrix4(TF),(x,y,z)=>solV(x,y,z).applyMatrix3(TR)),e=TF.elements;
  const Lc=(x,y,z)=>solV(x,y,z).applyMatrix4(TF),Ld=(x,y,z)=>solV(x,y,z).applyMatrix3(TR);
  let gun=h.gunF;if(!gun)gun=solFrameX(Lc(-.2,.25,-.05),Ld(.15,.75,.6),Ld(-1,0,0));
  let tube=h.tube;if(!tube)tube=solFrameX(Lc(-.27,.36,.02),Ld(.2,1,-.55),Ld(-1,0,0));
  const ctl=solFrameX(h.ctrl||Lc(.13,.02,0),h.ctrl?Ld(1,.6,0):Ld(0,1,0),h.ctrl?Ld(-.6,1,0):Ld(-1,0,0));
  const fr=m=>{const q=IV.clone().multiply(m).elements;return [q[12],q[13],q[14],q[0],q[1],q[2],q[4],q[5],q[6]];},pt=v=>{const q=v.clone().applyMatrix4(IV);return [q.x,q.y,q.z];},dr=v=>{const q=v.clone().normalize().applyMatrix3(TR.clone().transpose());return [q.x,q.y,q.z];};
  let hY,hX;if(Q.head==='body'){hY=Ld(0,1,0);hX=Ld(1,0,0);}else if(Q.head){hY=solV(...Q.head).normalize();hX=solV(1,-.1,0);}else{hY=null;}
  t={pel:Q.pel,up:[e[4],e[5],e[6]],fw:[e[0],e[1],e[2]],hR:pt(h.hR),hL:pt(h.hLft),pR:dr(h.poleR),pL:dr(h.poleL),gun:fr(gun),tube:fr(tube),ctl:fr(ctl),hd:hY?[hY.x,hY.y,hY.z,hX.x,hX.y,hX.z]:null,legs:Q.legs,held:!!h.gunF};C.set(key,t);return t;}
/* 다리 자리: [발목 xyz, 무릎이 향하는 쪽 xyz, 발끝 각] 왼·오른 */
const RIG_LEG={sep:[[.12,.08,-.13,1,0,-.12,0],[-.12,.08,.15,1,0,.3,0]],kneel:[[.38,.08,-.14,1,.2,-.1,0],[-.36,.12,.16,1,-1,.1,-1.15]],prone:[[-1.48,.08,-.24,0,-1,-.3,-1.35],[-1.48,.08,.24,0,-1,.3,-1.35]],
  crawlA:[[-1.3,.09,-.28,.1,-.6,-.8,-1.3],[-1.3,.09,.28,.1,-.6,.8,-1.3]],down:[[-1.33,.07,-.16,0,1,0,.9],[-1.02,.08,.25,.2,1,.3,.5]]};
/* 쓰러진 모습 셋: 뒤로, 앞으로, 옆으로 */
const RIG_DEAD=[{pel:[-.25,.11,0],up:[-1,.02,.12],fw:[.05,1,-.12],hR:[.02,.42,.62],hL:[.06,-.05,-.42],legs:[[.5,.09,-.2,.2,1,-.4,.7],[.62,.07,.22,.2,1,.5,.9]]},
  {pel:[.42,.12,0],up:[1,.0,-.16],fw:[.06,-1,.05],hR:[.1,.75,.35],hL:[.09,.1,-.48],legs:[[-.42,.08,-.2,0,-1,-.5,-1.3],[-.2,.1,.24,.5,-.6,1,-1.1]]},
  {pel:[.12,.15,.1],up:[.42,.04,.9],fw:[.72,.55,-.35],hR:[.3,.5,.1],hL:[.34,.12,-.12],legs:[[.2,.08,-.55,1,.3,-.2,-.5],[-.34,.08,-.42,1,.2,.1,-.9]]}];
const rN=(a,i)=>{const l=Math.hypot(a[i],a[i+1],a[i+2])||1;a[i]/=l;a[i+1]/=l;a[i+2]/=l;};
/* 3x4 행렬(열 우선 기저 + 자리)을 뼈 그림 자리에 적는다. 묶은 자리 J를 빼서 살갗 행렬로 */
function rigPut(B,b,X,Y,Z,p){const o=b*12,j=RIG_J[b];B[o]=X[0];B[o+1]=Y[0];B[o+2]=Z[0];B[o+3]=(p[0]-(X[0]*j[0]+Y[0]*j[1]+Z[0]*j[2]))*MU;B[o+4]=X[1];B[o+5]=Y[1];B[o+6]=Z[1];B[o+7]=(p[1]-(X[1]*j[0]+Y[1]*j[1]+Z[1]*j[2]))*MU;B[o+8]=X[2];B[o+9]=Y[2];B[o+10]=Z[2];B[o+11]=(p[2]-(X[2]*j[0]+Y[2]*j[1]+Z[2]*j[2]))*MU;}
const _rX=[0,0,0],_rY=[0,0,0],_rZ=[0,0,0],_rK=[0,0,0],_rF=[0,0,0,0];
/* 마디: a→b를 -Y로, 앞쪽(pole)을 X로 */
function rigSeg(B,b,a,c,px,py,pz){const Y=_rY,X=_rX,Z=_rZ;Y[0]=a[0]-c[0];Y[1]=a[1]-c[1];Y[2]=a[2]-c[2];rN(Y,0);const d=px*Y[0]+py*Y[1]+pz*Y[2];X[0]=px-Y[0]*d;X[1]=py-Y[1]*d;X[2]=pz-Y[2]*d;if(X[0]*X[0]+X[1]*X[1]+X[2]*X[2]<1e-6){X[0]=Y[1];X[1]=-Y[0];X[2]=0.01;}rN(X,0);Z[0]=X[1]*Y[2]-X[2]*Y[1];Z[1]=X[2]*Y[0]-X[0]*Y[2];Z[2]=X[0]*Y[1]-X[1]*Y[0];rigPut(B,b,X,Y,Z,a);}
/* 두 마디 IK: 결과 가운데 관절 o. e는 닿지 않으면 당겨 온다 */
function rigIK(a,e,L1,L2,px,py,pz,o){let dx=e[0]-a[0],dy=e[1]-a[1],dz=e[2]-a[2],L=Math.hypot(dx,dy,dz)||1e-4;const mx=L1+L2-.004;dx/=L;dy/=L;dz/=L;if(L>mx){L=mx;e[0]=a[0]+dx*L;e[1]=a[1]+dy*L;e[2]=a[2]+dz*L;}else if(L<.17){L=.17;e[0]=a[0]+dx*L;e[1]=a[1]+dy*L;e[2]=a[2]+dz*L;}
  const q=(L1*L1-L2*L2+L*L)/(2*L),h=Math.sqrt(Math.max(0,L1*L1-q*q)),d=px*dx+py*dy+pz*dz;let x=px-dx*d,y=py-dy*d,z=pz-dz*d,l=Math.hypot(x,y,z);if(l<1e-4){x=0;y=0;z=1;l=1;}o[0]=a[0]+dx*q+x/l*h;o[1]=a[1]+dy*q+y/l*h;o[2]=a[2]+dz*q+z/l*h;return o;}
function rigNew(R,t,ph){const g={R,B:new Float32Array(RIG.NB*12),ph,pose:'',P:t.pel.slice(),U:t.up.slice(),F:t.fw.slice(),H:[0,1,0,1,0,0],hR:t.hR.slice(),hL:t.hL.slice(),pR:t.pR.slice(),pL:t.pL.slice(),gun:t.gun.slice(),tube:t.tube.slice(),ctl:t.ctl.slice(),ft:(RIG_LEG[t.legs]||RIG_LEG.sep).map(a=>a.slice()),w:0,cr:0,tw:[0,0],st:[0,0],yaw:null,hy:0,t:Math.random()*60,ry:0,dd:0,bk:0};return g;}
const rigMv=(a,b,k)=>{for(let i=0;i<b.length;i++)a[i]+=(b[i]-a[i])*k;};
/* 한 프레임. 쓰러지는 중(dd>0)이면 RIG_DEAD로 */
function rigStep(g,pz,v,dir,dt,o){const s=g.R.s,t=rigTarget(s,pz==='crawl2'?'crawl':pz),low=pz==='crawl'||pz==='crawl2'||pz==='prone'||pz==='down',kn=pz==='kneel'||pz==='reload',crawl=low&&pz[0]==='c'&&pz!=='carry';g.t+=dt;
  const want=rigSm(.1,.5,v);g.w+=(want-g.w)*(1-Math.exp(-dt*9));const w=g.w,act=o.act||pz==='aim'||pz==='leanL'||pz==='leanR';g.cr+=((act?1:0)-g.cr)*(1-Math.exp(-dt*4));
  // 뒷걸음이면 기록을 거꾸로 돌리고, 옆걸음이면 골반을 가는 쪽으로 튼다
  let d=dir;while(d>Math.PI)d-=6.2832;while(d<-Math.PI)d+=6.2832;const back=Math.abs(d)>1.9;if(back)d+=d>0?-Math.PI:Math.PI;const sg=back?-1:1;g.hy+=((w>.05?Math.max(-.75,Math.min(.75,d)):0)-g.hy)*(1-Math.exp(-dt*6));
  const M=low?null:rigMix(back?Math.min(v,2):v,g.cr),[cyc,sc]=low?[Math.max(.95,v/1.4),1]:rigStride(v,M);g.ph=(g.ph+sg*v*dt/cyc+1)%1;const u=g.ph,br=Math.sin(g.t*1.55)*.5+.5;
  // 골반·가슴의 흔들림(기록)
  let py=0,pp=0,cp=0,pyw=0,pr=0,sw=0,cyw=0,cr=0;if(M)for(const [k,m] of M){const b=RIG_CLIP[k].b;py+=rigHalf(b.py,u)*m;pp+=rigHalf(b.pp,u)*m;cp+=rigHalf(b.cp,u)*m;pyw+=rigHalf(b.pyw,u,1)*m;pr+=rigHalf(b.pr,u,1)*m;sw+=rigHalf(b.sw,u,1)*m;cyw+=rigHalf(b.cyw,u,1)*m;cr+=rigHalf(b.cr,u,1)*m;}
  const fast=low?(pz==='down'?3:4.2):kn||g.P[1]<.75?6.5:9,k=1-Math.exp(-dt*fast);
  const idle=low||kn?0:1-w,sx=Math.sin(g.t*.43)*.014*idle,sz=Math.sin(g.t*.31+1)*.022*idle;
  const tP=[t.pel[0]+sx,t.pel[1]-(low||kn?0:.006+.035*g.cr*idle),t.pel[2]+sz];if(M){const y=RIG.ank+rigLen*(py-.126);tP[1]=tP[1]*(1-w)+(kn?Math.max(t.pel[1],y-.12):y)*w;tP[2]+=sw*rigLen*w;tP[0]*=1-w;}
  if(crawl){tP[1]+=.02*w*Math.sin(u*12.566);tP[2]+=.05*w*Math.sin(u*6.283);}
  const kp=w>.5&&!low&&g.P[1]>.8?1-Math.exp(-dt*22):k;rigMv(g.P,tP,kp);
  // 몸통 방향: 자세 + 숨 + 달릴 때 숙임·어깨 돌림
  const ln=M?(cp-.02)*w*Math.cos(dir)+(1-w)*(.012*br)+.05*g.cr*(1-w):0;g.rk=(g.rk||0)*Math.exp(-dt*14);if(o.fire)g.rk=Math.min(1,g.rk+dt*(9+Math.sin(g.t*71)*9));
  rigMv(g.U,[t.up[0]+ln-g.rk*.03,t.up[1],t.up[2]],k);rigMv(g.F,t.fw,k);rN(g.U,0);rN(g.F,0);
  const aimK=1-.75*g.cr,tw=M?(cyw*.8*aimK*sg+g.hy*.12)*w:crawl?.16*w*Math.sin(u*6.283):0,rl=M?cr*w*.7:crawl?.1*w*Math.sin(u*6.283+1):0;
  rigMv(g.hR,t.hR,k);rigMv(g.hL,t.hL,k);rigMv(g.pR,t.pR,k);rigMv(g.pL,t.pL,k);rigMv(g.gun,t.gun,k);rigMv(g.tube,t.tube,k);rigMv(g.ctl,t.ctl,k);
  // 제자리에서 몸을 돌리면 발은 땅에 남았다가 번갈아 옮겨 딛는다
  if(o.yaw!=null){let q=g.yaw==null?0:o.yaw-g.yaw;while(q>Math.PI)q-=6.2832;while(q<-Math.PI)q+=6.2832;g.yaw=o.yaw;for(let i=0;i<2;i++){g.tw[i]=Math.max(-1.2,Math.min(1.2,g.tw[i]+q));if(w>.3||low)g.tw[i]*=Math.exp(-dt*10);if(g.st[i]>0){const a=g.st[i];g.st[i]=Math.max(0,a-dt/.3);g.tw[i]*=a>0?g.st[i]/a:0;}else if(Math.abs(g.tw[i])>.38&&g.st[1-i]<.35&&Math.abs(g.tw[i])>=Math.abs(g.tw[1-i])-.01)g.st[i]=1;}}
  // 발
  const LG=RIG_LEG[t.legs]||RIG_LEG.sep,cd=Math.cos(d),sd=Math.sin(d),F=g.fq||(g.fq=[new Array(7),new Array(7)]);
  for(let i=0;i<2;i++){const f=g.ft[i],b=LG[i],e=i?1:-1,h=Math.hypot(b[0]-f[0],b[2]-f[2]);rigMv(f,b,1-Math.exp(-dt*(low?4.2:8)));const q=F[i];for(let a=0;a<7;a++)q[a]=f[a];
    if(!low)q[1]+=Math.min(.1,h*.4);
    if(w<.99&&!low){const c=Math.cos(g.tw[i]),n=Math.sin(g.tw[i]),x=q[0]*c-q[2]*n,z=q[0]*n+q[2]*c;q[0]=x;q[2]=z;if(g.st[i]>0)q[1]+=.07*Math.sin(Math.PI*g.st[i]);}
    if(M&&w>0){const r=rigFoot(u+i*.5,M,_rF),x=r[0]*sc*sg,z=e*(r[2]*.75+.012);const ax=x*cd-z*0,az=z+x*sd,ay=RIG.ank+r[1]*(.55+.45*Math.min(1.2,sc));q[0]+=(ax-q[0])*w;q[1]+=(ay-q[1])*w;q[2]+=(az-q[2])*w;q[3]+=(1-q[3])*w;q[4]+=(0-q[4])*w;q[5]+=(e*.12+g.hy*.9-q[5])*w;q[6]+=((r[3]+.36)*(back?.5:1)-q[6])*w;}
    else if(crawl){const c=Math.sin((u+i*.5)*6.283);q[0]+=w*(.2+.24*c);q[2]+=w*e*.14*(1+c);q[1]+=w*.03*(1+c);}}
  // 기어갈 때 팔: 번갈아 앞으로 뻗는다
  const ho=crawl?.15*w*Math.sin(u*6.283):0;rigSolve(g,tw,rl,g.hy*w+(M?pyw*w*sg:tw),M?pr*w:rl,M?-(pp+.08)*w*.7:0,t.hd,o,ho);}
/* 뼈 행렬 쓰기. tw·rl 가슴 돌림·기울임, hy·hr·hp 골반 */
function rigSolve(g,tw,rl,hy,hr,hp,hd,o,ho){const B=g.B,U=g.U,P=g.P;
  const cX=[0,0,0],cY=[U[0],U[1],U[2]],cZ=[0,0,0];const fr=(X,Y,Z,f)=>{const d=f[0]*Y[0]+f[1]*Y[1]+f[2]*Y[2];X[0]=f[0]-Y[0]*d;X[1]=f[1]-Y[1]*d;X[2]=f[2]-Y[2]*d;if(Math.hypot(X[0],X[1],X[2])<1e-3){X[0]=Y[1];X[1]=-Y[0];X[2]=.01;}rN(X,0);Z[0]=X[1]*Y[2]-X[2]*Y[1];Z[1]=X[2]*Y[0]-X[0]*Y[2];Z[2]=X[0]*Y[1]-X[1]*Y[0];};
  const rot=(X,Z,a)=>{const c=Math.cos(a),n=Math.sin(a);for(let i=0;i<3;i++){const x=X[i],z=Z[i];X[i]=x*c+z*n;Z[i]=z*c-x*n;}};
  // 골반: 서 있으면 곧추, 엎드리면 몸통을 따라간다
  const st=Math.max(0,U[1]),pX=[0,0,0],pY=[U[0]*(1-.75*st),U[1]+.3*st,U[2]*(1-.75*st)],pZ=[0,0,0];rN(pY,0);fr(pX,pY,pZ,g.F);rot(pX,pZ,hy);rot(pY,pZ,hr);rot(pX,pY,hp);rigPut(B,0,pX,pY,pZ,P);
  // 가슴: 허리에서 이어진다
  fr(cX,cY,cZ,g.F);rot(cX,cZ,tw);rot(cY,cZ,rl);const wv=[P[0]+pY[0]*.08,P[1]+pY[1]*.08,P[2]+pY[2]*.08];rigPut(B,1,cX,cY,cZ,wv);
  const at=(x,y,z,r)=>{y-=.08;r[0]=wv[0]+cX[0]*x+cY[0]*y+cZ[0]*z;r[1]=wv[1]+cX[1]*x+cY[1]*y+cZ[1]*z;r[2]=wv[2]+cX[2]*x+cY[2]*y+cZ[2]*z;return r;},dv=(x,y,z)=>[cX[0]*x+cY[0]*y+cZ[0]*z,cX[1]*x+cY[1]*y+cZ[1]*z,cX[2]*x+cY[2]*y+cZ[2]*z];
  // 머리: 눈은 앞을 본다(가슴이 돌아도). 쉬는 동안 천천히 둘러본다
  const H=g.H,lk=(1-g.cr)*(1-.6*g.w)*(Math.sin(g.t*.37+g.ph*3)*.38+Math.sin(g.t*.83)*.2),dn=.1*(1-g.cr);let T6;if(hd)T6=hd;else{const y=[cY[0]*.25,cY[1]*.25+.75,cY[2]*.25];T6=[y[0]+.02,y[1],y[2]+(g.cr>.5?.1:0),Math.cos(lk),-dn,Math.sin(lk)];}
  rigMv(H,T6,g.nw?1:.14);g.nw=0;const hX=[0,0,0],hY=[H[0],H[1],H[2]],hZ=[0,0,0];rN(hY,0);fr(hX,hY,hZ,[H[3],H[4],H[5]]);rigPut(B,2,hX,hY,hZ,at(0,.54,0,[0,0,0]));
  // 다리
  for(let i=0;i<2;i++){const q=g.fq[i],e=i?1:-1,b=i?6:3,h=[P[0]+pZ[0]*.1*e,P[1]+pZ[1]*.1*e,P[2]+pZ[2]*.1*e],a=[q[0],q[1],q[2]],kn=rigIK(h,a,RIG.L1,RIG.L2,q[3],q[4],q[5],[0,0,0]);rigSeg(B,b,h,kn,q[3],q[4],q[5]);rigSeg(B,b+1,kn,a,q[3],q[4],q[5]);
    const yw=Math.atan2(q[5],Math.max(.25,Math.abs(q[3])+.25))*.8,c=Math.cos(q[6]),n=Math.sin(q[6]),X=[Math.cos(yw)*c,n,Math.sin(yw)*c],Y=[-Math.cos(yw)*n,c,-Math.sin(yw)*n],Z=[X[1]*Y[2]-X[2]*Y[1],X[2]*Y[0]-X[0]*Y[2],X[0]*Y[1]-X[1]*Y[0]];rigPut(B,b+2,X,Y,Z,a);}
  // 총과 팔
  const fx=(G2,b,bk)=>{const X=dv(G2[3],G2[4],G2[5]),Y=dv(G2[6],G2[7],G2[8]),Z=[0,0,0];rN(X,0);const d=X[0]*Y[0]+X[1]*Y[1]+X[2]*Y[2];for(let i=0;i<3;i++)Y[i]-=X[i]*d;rN(Y,0);Z[0]=X[1]*Y[2]-X[2]*Y[1];Z[1]=X[2]*Y[0]-X[0]*Y[2];Z[2]=X[0]*Y[1]-X[1]*Y[0];rigPut(B,b,X,Y,Z,at(G2[0]-bk,G2[1],G2[2],[0,0,0]));};
  const rk=(g.rk||0)*.022;fx(g.gun,13,rk);fx(g.tube,14,0);fx(g.ctl,15,0);
  for(let i=0;i<2;i++){const e=i?1:-1,b=i?11:9,h=i?g.hR:g.hL,p=dv(...(i?g.pR:g.pL)),S=at(-.01,.455,.2*e,[0,0,0]),W=at(h[0]-rk+ho*e,h[1],h[2],[0,0,0]);
    // 손목은 손바닥 길이만큼 안쪽
    let dx=S[0]-W[0],dy=S[1]-W[1],dz=S[2]-W[2],l=Math.hypot(dx,dy,dz)||1;W[0]+=dx/l*.035;W[1]+=dy/l*.035;W[2]+=dz/l*.035;const E=rigIK(S,W,.29,.3,p[0],p[1],p[2],[0,0,0]);rigSeg(B,b,S,E,cX[0]-p[0]*.3,cX[1]-p[1]*.3,cX[2]-p[2]*.3);rigSeg(B,b+1,E,W,cX[0],cX[1]+.3,cX[2]);}}
/* 쓰러짐: 무릎이 풀리고(0.3초) 몸통이 넘어가 땅에 닿아 한 번 눌린다 */
function rigFall(g,dt){const D=RIG_DEAD[g.dk],t0=g.dd;g.dd+=dt;if(g.done)return false;const k=Math.min(1,g.dd/g.dl),a=Math.pow(k,1.9),b=rigSm(.1,1,k);const A=g.a0;
  for(let i=0;i<3;i++){g.P[i]=A.P[i]+(D.pel[i]-A.P[i])*(i===1?a:b);g.U[i]=A.U[i]+(D.up[i]-A.U[i])*a;g.F[i]=A.F[i]+(D.fw[i]-A.F[i])*a;const h=rigSm(.15,.95,k);g.hR[i]=A.hR[i]+(D.hR[i]-A.hR[i])*h;g.hL[i]=A.hL[i]+(D.hL[i]-A.hL[i])*h;}
  // 총은 놓쳐서 곁에 떨어진다
  const q=rigSm(.1,.9,k),G1=[.1,.12,.42,.35,.55,.75,.9,-.3,.2];if(D.fw[1]<0)G1[0]=.12;for(let i=0;i<9;i++)g.gun[i]=A.gun[i]+(G1[i]-A.gun[i])*q;
  const s=k>=1?0:0;g.P[1]+=s;rN(g.U,0);rN(g.F,0);g.fq=g.fq||[new Array(7),new Array(7)];for(let i=0;i<2;i++)for(let j=0;j<7;j++)g.fq[i][j]=A.fq[i][j]+(D.legs[i][j]-A.fq[i][j])*rigSm(.2,1,k);
  if(k>=1)g.done=1;const hd=[D.up[0],D.up[1]+.05,D.up[2],D.fw[0]*.7+(g.dk===1?0:.1),D.fw[1]*.7,D.fw[2]+.7*(g.dk?1:-1)];g.cr=1;rigSolve(g,0,0,0,0,0,hd,{},0);return true;}
function rigDie(g0,seed){const t=rigTarget(g0.R.s,'move'),g=rigNew(g0.R,t,g0.ph);for(const k of ['P','U','F','H','hR','hL','pR','pL','gun','tube','ctl'])g[k]=g0[k].slice();g.B.set(g0.B);const c=a=>a.slice(),fq=g0.fq||g.ft;
  g.a0={P:c(g.P),U:c(g.U),F:c(g.F),hR:c(g.hR),hL:c(g.hL),gun:c(g.gun),fq:[c(fq[0]),c(fq[1])]};g.dk=seed%3;const low=g.P[1]<.4;if(low)g.dk=g.F[1]<0?1:0;g.dl=low?.5:g.P[1]<.75?.6:.85;g.dd=0;return g;}
/* ---------- 이어 붙이기: 예전 걸음(gaitPose)과 같은 자리에서 불린다 ---------- */
{const _g=gaitPose;gaitPose=function(fig,s,pz,v,dir,dt,now,m){const U=fig.userData,R=U.tor&&U.tor.userData.rec;if(!R||!rigOn()){if(U.rig){rigDrop(fig);s.g=null;}return _g.apply(this,arguments);}
  if(pz==='dead')pz='down';let g=U.rig;if(!g){g=U.rig=rigNew(R,rigTarget(R.s,pz),(s.ph||0)%1);g.nw=1;g.fig=fig;RIG.set.add(fig);for(const q of [U.tor,U.legL,U.legR,U.legL.userData.shin,U.legR.userData.shin])if(q)q.userData.rh=1;dt=Math.max(dt,.001);}
  s.g=g;g.pose=pz;U.pose=pz;if(g.pz!==pz){g.pz=pz;}
  // 멀면 관절은 띄엄띄엄 푼다
  const cd=V3.cs?V3.cs.d:0,gap=cd>22?.1:cd>13?.05:0;g.ga=(g.ga||0)+dt;if(gap&&g.ga<gap&&!g.nw)return true;dt=Math.min(.12,g.ga);g.ga=0;
  const o=g.o||(g.o={});o.yaw=fig.rotation.y;o.fire=!!m&&(G.time||0)-m.ft<.35&&!SOL_LAUNCH[R.s.kind];o.act=!!m&&(G.time||0)-m.ft<4||pz==='kneel';rigStep(g,pz,v,dir,dt,o);return true;};}
function rigDrop(fig){const U=fig.userData;RIG.set.delete(fig);U.rig=null;for(const q of [U.tor,U.legL,U.legR,U.legL&&U.legL.userData.shin,U.legR&&U.legR.userData.shin])if(q)q.userData.rh=0;if(U.tor){U.tor.position.set(0,0,0);U.tor.rotation.set(0,0,0);}U.pose=null;}
/* 그 밖의 곳(들것·소대 구호소·수송)에서 자세를 정하는 병사도 같은 몸을 쓴다 */
{const _p=v3FigPose;v3FigPose=function(fig,pose){const U=fig&&fig.userData;if(!U||!U.tor||!U.tor.userData.rec||!rigOn())return _p.apply(this,arguments);if(U.rig&&U.pose===pose)return;const R=U.tor.userData.rec;if(pose==='dead')pose='down';const g=U.rig=rigNew(R,rigTarget(R.s,pose),.1);g.nw=1;g.fig=fig;g.still=1;U.pose=pose;RIG.set.add(fig);for(const q of [U.tor,U.legL,U.legR,U.legL.userData.shin,U.legR.userData.shin])if(q)q.userData.rh=1;rigStep(g,pose,0,0,.001,{});};}
/* 시신: 서 있던 자세에서 무너진다 */
{const _d=v3SoldierDead;v3SoldierDead=function(fig,nat){const g0=fig&&fig.userData&&fig.userData.rig;if(!g0||!rigOn())return _d.apply(this,arguments);const o=new V3.T.Group();const g=rigDie(g0,Math.floor((fig.position.x*997+fig.position.z*313+g0.t*7)%997+997));g.fig=o;g.dead=1;g.n=g0.R.n;g.yw=fig.rotation.y;g.last=performance.now();o.userData={rig:g,fell:1,keepGeo:1};RIG.set.add(o);return o;};}
