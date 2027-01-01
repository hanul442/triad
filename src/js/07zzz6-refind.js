/* ===================== 화면: 레퍼런스 사진대로 다시 지은 산업 시설 (2027-01-05) =====================
   발전소(골판 보일러동·벽돌 굴뚝 둘·은색 굴뚝과 굵은 배관·남색 관리동), 냉각탑(기둥 다리와 골이 진 쌍곡면),
   공단 관리소·제철소 본관(흰 판벽과 긴 창 띠·옥상 철골·빨강·흰 굴뚝), 물류 창고(트럭 접안대), 변전소(변압기·애자·철 구조물),
   보통 공장의 옥상(배관 다리·철골 틀·집진기).
   07zzz-ref.js의 도구와 규칙을 그대로 쓴다: 벽 장식은 벽에서 .1칸 안쪽, 규칙의 문 자리는 비움, LITE는 예전 모양, 실제 상표·이름은 넣지 않는다. */
function refIndM(R){if(R.ind)return R.ind;const S=(c,r,o)=>{const m=new V3.T.MeshStandardMaterial(Object.assign({color:c,roughness:r??.7,metalness:0},o||{}));v3FowMat(m);return m;};
  const P=R.ind={clad:S('#c9c9bd',.55,{metalness:.2}),cladW:S('#dfe1df',.5,{metalness:.2}),rib:S('#a9aaa2',.55,{metalness:.25}),navy:S('#2b3646',.5,{metalness:.25}),navyD:S('#1e2733',.55,{metalness:.25}),blue:S('#3f6f9e',.5,{metalness:.35}),duct:S('#b4b9ba',.3,{metalness:.75}),ductD:S('#8a9092',.4,{metalness:.7}),
    stack:S('#7d3f31',.92),stackD:S('#55291f',.92),frame:S('#6f767a',.55,{metalness:.5}),red:S('#b23a30',.6),sign:S('#1f4f93',.5),door:S('#e6e7e4',.6),dock:S('#23272a',.9),shade:S('#565b57',.95),ctw:S('#bdb8ac',.95,{side:V3.T.DoubleSide}),ctwD:S('#8f8a7e',.97,{side:V3.T.DoubleSide}),hole:S('#1b1c1c',1)};
  if(typeof txWall==='function'&&typeof txOn==='function'&&txOn()){txWall(P.stack,5,1.2,.8,1);for(const k of ['ctw','ctwD'])txWall(P[k],6,1.4,.7,1);}return P;}
/* 세로 골판 벽: 바탕판과 골 */
function refClad(c,g,d,y0,y1,z0,z1,mat,rib){const w=z1-z0,h=y1-y0;if(w<.03||h<.03)return;c.box(.014,h,w,mat,d+.002,y0,(z0+z1)/2,g);const n=Math.max(2,Math.round(w/.05));for(let i=0;i<=n;i++)c.box(.014,h,.012,rib,d+.012,y0,z0+i*w/n,g);}
/* 골판 상자(옥상 건물): 네 면에 골, 위에 테 */
function refCladBox(c,w,h,l,mat,rib,x,y,z,hz){c.box(w,h,l,mat,x,y,z);const st=.055;if(hz){const n=Math.round(h/.045);for(let i=1;i<n;i++)c.box(w+.02,.009,l+.02,rib,x,y+i*h/n,z);}else{for(let i=0,n=Math.round(l/st);i<=n;i++)c.box(w+.02,h,.012,rib,x,y,z-l/2+i*l/n);for(let i=0,n=Math.round(w/st);i<=n;i++)c.box(.012,h,l+.02,rib,x-w/2+i*w/n,y,z);}c.box(w+.03,.02,l+.03,rib,x,y+h-.004,z);}
/* 난간 */
function refRail(c,mat,x0,z0,x1,z1,y){const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/.14));for(const h of [.035,.07])c.rod([x0,y+h,z0],[x1,y+h,z1],.0035,mat);for(let i=0;i<=n;i++){const t=i/n;c.rod([x0+(x1-x0)*t,y,z0+(z1-z0)*t],[x0+(x1-x0)*t,y+.07,z0+(z1-z0)*t],.0035,mat);}}
/* 철골 틀: 기둥·보·가새 */
function refFrame(c,mat,x,y,z,w,l,h,nl,r){r=r||.008;const a=w/2,b=l/2,m=Math.max(1,Math.round(l/.22));for(let i=0;i<=m;i++)for(const s of [-1,1])c.box(r*2,h,r*2,mat,x+s*a,y,z-b+i*l/m);for(let k=1;k<=nl;k++){const q=y+h*k/nl;for(const s of [-1,1])c.box(r*1.6,r*1.6,l,mat,x+s*a,q-r,z);for(let i=0;i<=m;i++)c.box(w,r*1.6,r*1.6,mat,x,q-r,z-b+i*l/m);
    for(let i=0;i<m;i++)for(const s of [-1,1]){const p=y+h*(k-1)/nl;if((i+k)%2)c.rod([x+s*a,p,z-b+i*l/m],[x+s*a,q,z-b+(i+1)*l/m],r*.5,mat);else c.rod([x+s*a,q,z-b+i*l/m],[x+s*a,p,z-b+(i+1)*l/m],r*.5,mat);}}}
/* 벽돌 굴뚝: 위로 갈수록 가늘고 테가 둘린다. rw=1이면 빨강·흰 줄무늬 */
function refStack(c,P,R,x,y,z,r,h,rw){const n=rw?7:10;for(let i=0;i<n;i++){const a=1-i/n*.36,b=1-(i+1)/n*.36;c.cyl(r*b,r*a,h/n,rw?(i<3?R.conc:i%2?P.red:R.white):i===n-1?P.stackD:P.stack,x,y+i*h/n,z,16);if(!rw)c.cyl(r*a+.004,r*a+.004,.008,P.stackD,x,y+i*h/n,z,16);}c.cyl(r*.7,r*.66,.025,rw?R.grayD:P.stackD,x,y+h-.012,z,16);c.cyl(r*.5,r*.5,.006,P.hole,x,y+h+.013,z,12);for(const s of [-1,1])c.box(.004,h*.96,.004,R.grayD,x+r*.98-.01,y,z+s*.012);}
/* 은색 배관: 꺾인 점마다 공, 사이는 관 */
function refDuct(c,mat,pts,r){for(let i=0;i<pts.length;i++){if(i){const a=pts[i-1],b=pts[i],L=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const q=c.cyl(r,r,L,mat,0,0,0,12);q.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);q.quaternion.setFromUnitVectors(new V3.T.Vector3(0,1,0),new V3.T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize());for(let k=1;k<Math.floor(L/.2);k++){const t=k/Math.floor(L/.2),w=c.cyl(r*1.12,r*1.12,.012,mat,0,0,0,12);w.position.set(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t);w.quaternion.copy(q.quaternion);}}if(i&&i<pts.length-1)c.sph(r*1.02,mat,pts[i][0],pts[i][1],pts[i][2]);}}
/* 벽 사다리와 층참 */
function refLadder(c,mat,d,z,y0,y1,g){for(const s of [-1,1])c.box(.006,y1-y0,.006,mat,d+.035,y0,z+s*.022,g);for(let y=y0+.03;y<y1;y+=.035)c.box(.005,.004,.044,mat,d+.035,y,z,g);for(let y=y0+FLOOR_H;y<y1-.05;y+=FLOOR_H){c.box(.07,.008,.16,mat,d+.04,y,z+.08,g);c.box(.004,.05,.16,mat,d+.074,y,z+.08,g);}}

/* ---------- 발전소 ---------- */
REF_F.power=(c,F,R)=>{const P=refIndM(R);for(const G0 of c.faces()){const d=G0.dist,L=G0.half*2,g=G0.g,dz=refDoorZ(c,G0),nf=Math.max(1,Math.round((c.top-.06)/FLOOR_H)),cut=G0.front?L*.06:L/2;   // 앞면 오른쪽은 남색 관리동, 나머지는 베이지 골판
    c.box(.03,.05,L+.04,R.conc,d+.006,.05,0,g);refClad(c,g,d,.1,c.top,-L/2-.01,cut,P.clad,P.rib);if(G0.front)refClad(c,g,d+.002,.1,c.top,cut,L/2+.01,P.navy,P.navyD);c.box(.045,.03,L+.05,G0.front?P.navyD:P.rib,d+.014,c.top-.02,0,g);
    for(let l=0;l<nf;l++){const y=refFh(c,l);if(G0.front){const w=L/2-cut,q=Math.max(1,Math.floor(w/.24));for(let i=0;i<q;i++){const z=cut+(i+.5)*w/q;if(!l&&refHit(dz,z,.17))continue;c.box(.02,.15,.17,R.white,d+.01,y+.06,z,g);c.box(.024,.13,.15,l?R.glass:P.door,d+.011,y+.07,z,g);c.box(.028,.13,.006,R.white,d+.011,y+.07,z,g);}}
      for(let i=0,q=Math.max(1,Math.floor((cut+L/2)/.42));i<q;i++){const z=-L/2+(i+.5)*(cut+L/2)/q;if(!l){if(refHit(dz,z,.2))continue;if(i%2){c.box(.02,.2,.24,P.rib,d+.008,.06,z,g);c.box(.024,.18,.2,P.door,d+.009,.06,z,g);for(let k=1;k<6;k++)c.box(.027,.004,.2,P.rib,d+.009,.06+k*.03,z,g);}else{c.box(.02,.1,.22,P.shade,d+.008,.14,z,g);for(let k=0;k<5;k++)c.box(.03,.008,.22,P.rib,d+.012,.15+k*.018,z,g);}}
        else if((i+l)%2){c.box(.02,.1,.26,P.rib,d+.008,y+.09,z,g);c.box(.024,.08,.24,R.dark,d+.009,y+.1,z,g);for(let k=-1;k<2;k++)c.box(.027,.08,.005,P.rib,d+.009,y+.1,z+k*.08,g);}}}
    let lz=-L/2+.1;if(!refHit(dz,lz,.22))refLadder(c,P.blue,d,lz,.12,c.top+.06,g);
    // 벽을 따라 눕힌 굵은 은색 배관(머리 위 높이)
    if(!G0.front){const q=c.cyl(.045,.045,L*.72,P.duct,d+.05,.3,0,14,g);q.rotation.x=Math.PI/2;q.position.y=.36;for(const e of [-.3,0,.3]){const w=c.cyl(.052,.052,.014,P.ductD,d+.05,.3,0,14,g);w.rotation.x=Math.PI/2;w.position.set(d+.05,.36,e*L);c.box(.06,.012,.02,P.frame,d+.03,.305,e*L,g);}}}
  const w=F.half-F.half*.12;refSign(c,Math.min(.62,w*.85),.1,F.dist+.034,c.top-.1,F.half*.06+w/2,F.g,'#1e2733','#f2f4f5');};
REF_R.power=(c,R)=>{const P=refIndM(R),b=c.b,w=c.LX,l=c.LZ,k=Math.min(1,Math.min(w,l)/.95);c.box(w*1.9,.03,l*1.9,R.grayD,0,b,0);refRail(c,P.blue,w*.94,-l*.94,w*.94,l*.94,b+.03);refRail(c,P.blue,-w*.9,l*.94,w*.94,l*.94,b+.03);refRail(c,P.blue,-w*.9,-l*.94,w*.94,-l*.94,b+.03);
  // 보일러동(높은 골판 상자)과 집진동(철골 다리 위에 얹힌 흰 상자)
  const bx=-w*.34,bz=l*.48,bh=.62*k+.1;refCladBox(c,w*.95,bh,l*.8,P.cladW,P.rib,bx,b+.03,bz);refRail(c,P.blue,bx-w*.47,bz-l*.4,bx+w*.47,bz-l*.4,b+.03+bh);refRail(c,P.blue,bx+w*.47,bz-l*.4,bx+w*.47,bz+l*.4,b+.03+bh);
  const ex=-w*.4,ez=-l*.5,eh=.26*k;refFrame(c,P.frame,ex,b+.03,ez,w*.8,l*.72,eh,1,.01);for(let i=0;i<3;i++)for(const s of [-1,1]){const q=c.cone(.09*k,.2*k,P.ductD,ex+s*w*.19,b+.05,ez+(i-1)*l*.23,4,null,Math.PI/4);q.rotation.x=Math.PI;}refCladBox(c,w*.84,.34*k,l*.78,P.cladW,P.rib,ex,b+.03+eh,ez,1);
  // 집진동 지붕에서 벽을 타고 내려와 보일러동으로 드는 굵은 은색 배관
  const ty=b+.03+eh+.34*k,pr=.06*k;refDuct(c,P.duct,[[ex-w*.3,ty+pr,ez+l*.3],[ex-w*.3,ty+pr,ez-l*.3],[ex+w*.46,ty+pr,ez-l*.3],[ex+w*.52,b+.2*k,ez-l*.3],[ex+w*.52,b+.1*k,ez+l*.24]],pr);refDuct(c,P.duct,[[ex,ty+pr*.8,ez-l*.3],[ex,ty+pr*.8,ez+l*.42],[bx,ty+pr*.8,bz-l*.3]],pr*.75);
  // 비스듬한 흡기 두건 둘
  for(const s of [0,1]){const hx=w*.42,hz=l*(.02+s*.34),H=.17*k;c.box(.3*k,H,.24*k,P.cladW,hx,b+.03,hz);const q=refPlate(c,[[-.15*k,0],[.15*k,0],[.24*k,H*.9],[.24*k,H*1.02],[-.15*k,H*.75]],.24*k,P.cladW,hx,b+.03+H,hz);q.castShadow=true;c.box(.012,H*.55,.2*k,P.hole,hx+.15*k,b+.05+H*.2,hz);for(let i=0;i<4;i++)c.box(.018,.006,.2*k,P.rib,hx+.155*k,b+.05+H*(.25+i*.13),hz);}
  // 벽돌 굴뚝 둘
  const sh=1.9*k;refStack(c,P,R,-w*.78,b+.03,-l*.02,.085*k,sh*1.1);refStack(c,P,R,-w*.78,b+.03,-l*.34+.02,.075*k,sh*.9);c.plumeAt(-w*.78,b+sh*1.1,-l*.02,'smoke',1);c.plumeAt(-w*.78,b+sh*.9,-l*.34,'steam',.7);
  // 은색 굴뚝: 아래가 벌어지고 위에 네모 점검대
  const gx=bx+w*.12,gz=bz+l*.08,gy=b+.03+bh;c.cyl(.075*k,.11*k,.14*k,P.duct,gx,gy,gz,18);c.cyl(.07*k,.075*k,.42*k,P.duct,gx,gy+.14*k,gz,18);c.box(.26*k,.05*k,.26*k,P.cladW,gx,gy+.5*k,gz);c.box(.22*k,.02,.22*k,P.ductD,gx,gy+.47*k,gz);c.cyl(.062*k,.062*k,.17*k,P.duct,gx,gy+.55*k,gz,18);c.cyl(.05*k,.05*k,.004,P.hole,gx,gy+.721*k,gz,14);for(const [a,e] of [[-.3,-.24],[-.3,.02],[.34,-.2],[.34,.16],[.02,-.28]]){const hh=(.12+c.R()*.12)*k;c.cyl(.03*k,.03*k,hh,P.ductD,bx+a*w,gy,bz+e*l,10);c.cyl(.038*k,.038*k,.012,P.duct,bx+a*w,gy+hh,bz+e*l,10);}
  // 옥상 변압기와 철탑
  for(let i=0;i<2;i++){const px=w*.55+i*.2*k,pz=-l*.55;c.box(.13*k,.12*k,.16*k,P.frame,px,b+.03,pz);for(let j=0;j<5;j++)c.box(.15*k,.09*k,.006,R.gray,px,b+.045,pz-.06*k+j*.03*k);for(const s of [-1,0,1])c.cyl(.006,.011,.07*k,R.white,px,b+.03+.12*k,pz+s*.045*k,6);}c.pylon(w*.74,-l*.8,.55*k);const q=c.box(.03,.02,.03,c.M.lamp,-w*.78,b+sh*1.1+.05,-l*.02);q.userData.keep=1;c.blink.push(q);};

/* ---------- 냉각탑 ---------- */
/* 골이 진 쌍곡면 통, X자 기둥 다리, 어두운 속. r: 밑 반지름, h: 높이 */
function refCool(c,P,x,y,z,r,h){const T=V3.T,leg=h*.085,n=72,m=14,prof=t=>r*(.95-.36*Math.sin(Math.min(1,t*1.08)*Math.PI*.62)+(t>.8?(t-.8)*.28:0));const mk=(k0,k1,off,mat)=>{const V=[];for(let j=k0;j<k1;j++)for(let i=0;i<n;i++){const pt=(a,b)=>{const t=b/m,q=prof(t)*(1+(off?0:(a%2?.012:0)))-off,A=a/n*6.28318;return [Math.cos(A)*q,leg+t*(h-leg),Math.sin(A)*q];};const a=pt(i,j),b2=pt(i+1,j),d=pt(i+1,j+1),e=pt(i,j+1);if(off)V.push(...a,...b2,...d,...a,...d,...e);else V.push(...a,...d,...b2,...a,...e,...d);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(V,3));g.computeVertexNormals();c.add(g,mat,x,y,z);};
  mk(0,1,0,P.ctwD);mk(1,m-1,0,P.ctw);mk(m-1,m,0,P.ctwD);mk(Math.round(m*.6),m,.025,P.hole);
  const top=prof(1),q=c.add(new T.TorusGeometry(top,.014*r,6,48),P.ctwD,x,y+h,z,null,Math.PI/2);q.castShadow=true;const r0=prof(0),c0=18;for(let i=0;i<c0;i++){const a=i/c0*6.28318,b2=(i+.5)/c0*6.28318,e=(i+1)/c0*6.28318,o=r0*1.07;const p0=[x+Math.cos(b2)*o,y,z+Math.sin(b2)*o];c.rod(p0,[x+Math.cos(a)*r0,y+leg+.01,z+Math.sin(a)*r0],.016*r,P.ctwD);c.rod(p0,[x+Math.cos(e)*r0,y+leg+.01,z+Math.sin(e)*r0],.016*r,P.ctwD);}
  c.cyl(r0*.96,r0*.96,leg*.9,P.hole,x,y,z,36);c.cyl(r0*1.1,r0*1.12,.02,P.ctwD,x,y,z,40);}
REF_F.cooling=(c,F,R)=>REF_F.power(c,F,R);
REF_R.cooling=(c,R)=>{const P=refIndM(R),b=c.b,w=c.LX,l=c.LZ;c.box(w*1.9,.03,l*1.9,R.grayD,0,b,0);const r=Math.min(l*.44,w*.62,.6);for(const s of [-1,1]){refCool(c,P,-w*.3,b+.03,s*l*.47,r,r*2.7);c.plumeAt(-w*.3,b+r*2.7,s*l*.47,'steam',2);}
  refDuct(c,P.duct,[[w*.62,b+.1,-l*.8],[w*.62,b+.1,l*.8]],.05);for(const s of [-1,1])refDuct(c,P.duct,[[w*.62,b+.1,s*l*.47],[-w*.3+r*.9,b+.1,s*l*.47]],.04);for(let i=0;i<5;i++)c.box(.05,.06,.02,P.frame,w*.62,b+.02,-l*.7+i*l*.35);
  for(let i=0;i<3;i++){c.box(.16,.13,.2,P.blue,w*.82,b+.03,(i-1)*l*.5);c.cyl(.04,.04,.1,P.ductD,w*.82,b+.16,(i-1)*l*.5,10);}refRail(c,P.blue,w*.94,-l*.94,w*.94,l*.94,b+.03);c.H=Math.max(c.H,b+r*2.7);};

/* ---------- 공단 사무동·제철소 본관: 흰 판벽, 층마다 긴 창 띠, 옥상 철골과 빨강·흰 굴뚝 ---------- */
const REF_PLANT=/^(공단 관리소|노조 회관|제철소 본관|설계 사무소)$/;
function refPlantF(c,F,R){const P=refIndM(R);for(const G0 of c.faces()){const d=G0.dist,L=G0.half*2,g=G0.g,dz=refDoorZ(c,G0),nf=Math.max(1,Math.round((c.top-.06)/FLOOR_H)),tw=G0.front?Math.min(.3,L*.18):0;
    c.box(.03,.05,L+.04,R.conc,d+.006,.05,0,g);c.box(.012,c.top-.1,L+.02,P.cladW,d+.001,.1,0,g);for(let i=0,n=Math.round(L/.2);i<=n;i++)c.box(.016,c.top-.1,.004,P.rib,d+.001,.1,-L/2+i*L/n,g);
    for(let l=0;l<nf;l++){const y=refFh(c,l)+(l?.07:.08),seg=Math.max(1,Math.round(L/.5)),sw=L/seg;for(let i=0;i<seg;i++){const z=-L/2+(i+.5)*sw,ww=sw-.05;if(!l&&refHit(dz,z,ww/2+.06))continue;if(G0.front&&Math.abs(Math.abs(z)-L*.28)<tw*.5)continue;c.box(.018,.15,ww,R.dark,d+.004,y,z,g);c.box(.02,.135,ww-.02,R.glass,d+.005,y+.008,z,g);const m=Math.round(ww/.065);for(let k=0;k<=m;k++)c.box(.026,.15,.006,R.white,d+.006,y,z-ww/2+k*ww/m,g);c.box(.026,.006,ww,R.white,d+.006,y+.075,z,g);}c.box(.03,.014,L+.03,R.white,d+.008,refFh(c,l+1)-.02,0,g);}
    c.box(.05,.04,L+.06,R.white,d+.015,c.top-.03,0,g);}
  // 현관 양옆의 흰 탑과 그 사이 걸린 간판
  const d=F.dist,x=F.half*.56,H=c.top+.2;for(const s of [-1,1]){if(!refHit(refDoorZ(c,F),s*x,.17))c.box(.06,c.top-.06,.16,P.cladW,d+.03,.06,s*x,F.g);c.box(.2,.22,.18,P.cladW,d-.05,c.top-.02,s*x,F.g);c.box(.012,.06,.06,R.dark,d+.056,c.top+.08,s*x,F.g);}c.box(.05,.13,x*2-.16,R.white,d-.01,c.top+.03,0,F.g);refSign(c,Math.min(.95,x*1.6),.1,d+.018,c.top+.095,0,F.g,'#f2f4f6','#1f4f93');
  c.box(.1,.018,Math.min(.9,x*1.5),R.grayD,d+.05,refFh(c,1)-.03,0,F.g);}
function refPlantR(c,R){const P=refIndM(R),b=c.b,w=c.LX,l=c.LZ,k=Math.min(1,Math.min(w,l)/.95);c.box(w*1.9,.03,l*1.9,R.grayD,0,b,0);
  // 뒤쪽 공정 철골 둘: 층마다 통과 배관이 들어 있다
  for(const s of [-1,1]){const x=-w*.45,z=s*l*.5,W=w*.72,L=l*.66,h=.5*k;refFrame(c,P.frame,x,b+.03,z,W,L,h,3,.009);for(let j=0;j<3;j++){c.box(W*.92,.008,L*.96,P.ductD,x,b+.03+h*(j+1)/3-.012,z);if(j<2)for(let i=0;i<3;i++)if(c.R()<.8){const r=(.05+c.R()*.03)*k;if(c.R()<.5)c.cyl(r,r,h*.26,P.duct,x+(c.R()-.5)*W*.5,b+.03+h*j/3,z+(i-1)*L*.3,12);else c.box(r*2.4,h*.2,r*2,i%2?P.clad:P.red,x+(c.R()-.5)*W*.4,b+.03+h*j/3,z+(i-1)*L*.3);}}for(let i=0;i<4;i++)c.cyl(.018*k,.018*k,.12*k,P.duct,x-W*.3+i*W*.2,b+.03+h,z,8);}
  refStack(c,P,R,-w*.8,b+.03,0,.07*k,1.25*k,1);c.plumeAt(-w*.8,b+1.25*k,0,'steam',.8);
  // 가운데 배관 다리: 앞 현관에서 뒤 공정까지
  const y=b+.16*k;for(const s of [-1,1]){for(let i=0;i<3;i++)refDuct(c,i===1?P.ductD:P.duct,[[-w*.2,y+i*.025,s*(l*.1+i*.03)],[w*.6,y+i*.025,s*(l*.1+i*.03)],[w*.6,b+.05,s*(l*.1+i*.03)]],.012);for(let i=0;i<4;i++){c.box(.01,y-b,.01,P.frame,-w*.1+i*w*.22,b+.03,s*l*.1);c.box(.01,y-b,.01,P.frame,-w*.1+i*w*.22,b+.03,s*(l*.1+.07));c.box(.012,.01,.09,P.frame,-w*.1+i*w*.22,y-.02,s*(l*.1+.035));}}
  for(let i=0;i<5;i++)c.box(.12,.07+c.R()*.04,.12,i%2?R.gray:P.clad,w*(.35+c.R()*.4),b+.03,(i-2)*l*.34+.05);
  // 이름 없는 파란 기둥 간판
  const px=w*.72,pz=l*.78;c.box(.05,.5*k,.09,P.cladW,px,b+.03,pz);c.box(.06,.17*k,.17*k,R.white,px,b+.03+.5*k,pz);c.box(.066,.15*k,.15*k,P.sign,px,b+.04+.5*k,pz);c.box(.07,.02,.09*k,R.white,px,b+.1+.5*k,pz);c.box(.07,.02,.09*k,R.white,px,b+.1+.56*k,pz);}
REF_F.office=refPlantF;

/* ---------- 물류 창고: 흰 골판·파란 띠·트럭 접안대 ---------- */
REF_F.warehouse=(c,F,R)=>{const P=refIndM(R);for(const G0 of c.faces()){const d=G0.dist,L=G0.half*2,g=G0.g,dz=refDoorZ(c,G0);c.box(.03,.05,L+.04,R.conc,d+.006,.05,0,g);refClad(c,g,d,.1,c.top,-L/2-.01,L/2+.01,P.cladW,P.rib);c.box(.03,.09,L+.04,P.sign,d+.01,c.top-.13,0,g);c.box(.045,.025,L+.06,R.white,d+.014,c.top-.02,0,g);
    const q=Math.max(1,Math.floor(L/.34));for(let i=0;i<q;i++){const z=-L/2+(i+.5)*L/q;if(refHit(dz,z,.2))continue;if(G0.front||i%2){c.box(.05,.24,.24,P.dock,d+.02,.07,z,g);c.box(.054,.18,.18,i%3===1?P.shade:P.door,d+.021,.08,z,g);for(let k=1;k<6;k++)c.box(.057,.004,.18,P.rib,d+.021,.08+k*.03,z,g);for(const s of [-1,1]){c.box(.04,.05,.016,R.goodsB,d+.06,.03,z+s*.11,g);c.box(.03,.014,.014,R.red,d+.05,.32,z+s*.1,g);}c.box(.02,.03,.05,R.white,d+.03,.32,z,g);}
      else c.box(.022,.07,.26,R.glass,d+.01,c.top*.6,z,g);}}
  refSign(c,Math.min(.9,F.half*1.2),.085,F.dist+.03,c.top-.085,0,F.g,'#1f4f93','#ffffff');};
REF_R.warehouse=(c,R)=>{const P=refIndM(R),b=c.b,w=c.LX,l=c.LZ;c.box(w*1.9,.02,l*1.9,P.rib,0,b,0);const n=Math.max(2,Math.round(l*2/.62)),s=l*1.86/n;for(let i=0;i<n;i++){const z=-l*.93+(i+.5)*s;const q=refPlate(c,[[-s/2,0],[s/2,0],[-s/2+.02,.2],[-s/2,.2]],w*1.84,P.cladW,0,b+.02,z,null,Math.PI/2);q.castShadow=true;c.box(w*1.7,.13,.008,R.glass,0,b+.045,z+s/2-.006);for(let k=0;k<=8;k++)c.box(.01,.15,.012,R.white,-w*.85+k*w*1.7/8,b+.035,z+s/2-.006);}   // 톱니 지붕: 북쪽 채광창
  for(let i=0;i<3;i++){c.cyl(.045,.05,.07,P.duct,-w*.6+i*w*.55,b+.18,-l*.5,12);c.sph(.05,P.ductD,-w*.6+i*w*.55,b+.25,-l*.5,null,1);}};

/* ---------- 변전소: 벽은 낮은 콘크리트, 옥상에 변압기·애자·문형 철 구조물 ---------- */
REF_F.substation=(c,F,R)=>{const P=refIndM(R);for(const G0 of c.faces()){const d=G0.dist,L=G0.half*2,g=G0.g,dz=refDoorZ(c,G0),nf=Math.max(1,Math.round((c.top-.06)/FLOOR_H));c.box(.014,c.top-.06,L+.02,R.conc,d+.001,.06,0,g);for(let i=0,n=Math.round(L/.45);i<=n;i++)c.box(.035,c.top-.06,.04,R.gray,d+.006,.06,-L/2+i*L/n,g);
    for(let l=0;l<nf;l++)for(let i=0,q=Math.max(1,Math.round(L/.45));i<q;i++){const z=-L/2+(i+.5)*L/q;if(!l&&refHit(dz,z,.2))continue;c.box(.02,.15,.28,P.frame,d+.006,refFh(c,l)+.06,z,g);for(let k=0;k<8;k++)c.box(.03,.006,.27,R.gray,d+.01,refFh(c,l)+.07+k*.017,z,g);if(!l&&i%2===0){c.box(.034,.045,.045,R.goodsB,d+.012,.16,z,g);c.box(.037,.026,.006,R.black,d+.012,.169,z,g);}}c.box(.05,.03,L+.06,R.gray,d+.015,c.top-.02,0,g);}
  refSign(c,Math.min(.6,F.half),.08,F.dist+.04,c.top-.08,0,F.g,'#3a4248','#f4f2e6');};
REF_R.substation=(c,R)=>{const P=refIndM(R),b=c.b,w=c.LX,l=c.LZ;c.box(w*1.9,.02,l*1.9,R.gray,0,b,0);const ins=(x,y,z,h)=>{c.cyl(.005,.005,h,R.white,x,y,z,6);for(let i=0;i<5;i++)c.cyl(.013,.016,h*.09,P.stack,x,y+h*(.1+i*.17),z,8);};
  for(let i=0;i<2;i++){const z=(i-.5)*l*.95,x=w*.3;c.box(.34,.2,.22,P.frame,x,b+.04,z);c.box(.38,.02,.26,R.grayD,x,b+.02,z);for(const s of [-1,1])for(let k=0;k<8;k++)c.box(.3,.16,.005,R.gray,x,b+.05,z+s*(.125+.006)+s*k*.008);const t=c.cyl(.045,.045,.28,P.duct,0,0,0,12);t.rotation.z=Math.PI/2;t.position.set(x,b+.33,z);for(const s of [-1,0,1])ins(x+s*.1,b+.24,z,.14);c.box(.05,.18,.34,R.conc,x-.27,b+.02,z);}
  for(const x of [-w*.3,-w*.8]){for(const z of [-l*.8,0,l*.8]){c.lattice(.55,.035,.02,x,z,b+.02,null,P.frame,.006);}c.box(.035,.035,l*1.64,P.frame,x,b+.56,0);for(let i=0;i<6;i++){const z=-l*.66+i*l*.264;const q=c.cyl(.012,.012,.1,P.stack,x,b+.45,z,8);q.castShadow=true;}}
  for(let i=0;i<6;i++){const z=-l*.66+i*l*.264;c.rod([-w*.8,b+.45,z],[-w*.3,b+.45,z],.003,R.dark);c.rod([-w*.3,b+.45,z],[w*.3,b+.38,(i<3?-1:1)*l*.475+((i%3)-1)*.08],.003,R.dark);ins(-w*.55,b+.02,z,.2);}
  refRail(c,P.frame,w*.94,-l*.94,w*.94,l*.94,b+.02);};

/* 옥상·정면을 레퍼런스 체계에 끼운다 */
for(const k of ['power','cooling','warehouse','substation','office']){const f=LMKB[k];if(!f)continue;LMKB[k]=function(c){if(!c.bl||!refOn()||k==='office'&&!REF_PLANT.test(c.o.name))return f(c);const P0=[...c.P.children];try{c._front=1;c.ref=1;(REF_R[k]||refPlantR)(c,refMats());}catch(e){console.warn('ref roof',k,e);for(const o of [...c.P.children])if(!P0.includes(o))c.P.remove(o);c.ref=0;c._front=0;f(c);}};}

/* ---------- 지도 소품: 공업 단지의 큰 냉각탑과 굴뚝 ---------- */
const refIndProp=p=>refOn()&&!p.burnt&&(p.k==='ctower'||p.k==='stack');
{const _p=refTpl;refTpl=function(k){if(k!=='ctower'&&k!=='istack'||REF.inst[k])return _p(k);const R=refMats(),P=refIndM(R),c=refCtx();if(k==='ctower')refCool(c,P,0,0,0,.95,3);else{refStack(c,P,R,0,.18,0,.14,4.9,1);c.box(.4,.2,.4,R.conc,0,0,0);c.cyl(.19,.19,.012,P.frame,0,3.3,0,16);c.cyl(.18,.18,.012,P.frame,0,4.6,0,16);}refMerge(c);return REF.inst[k]=c.g.children.filter(o=>o.isMesh);};}
{const _p=refProps;refProps=function(g){_p(g);if(!G||!G.props||!refOn())return;const A=[],B=[];for(const p of G.props)if(refIndProp(p))(p.k==='stack'?B:A).push({x:p.x,z:p.z,ry:p.x*2});refInst(g,'ctower',A);refInst(g,'istack',B);};}
