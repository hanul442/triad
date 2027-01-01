/* ===================== 화면: 레퍼런스 사진대로 다시 지은 거점 2 (2027-01-04) =====================
   병원(응급실 차양·짙은 유리와 흰 줄·하늘색에서 이끼색으로 바뀌는 판 무늬·빛나는 계단실), 소방서(붉은 벽돌·아치 차고와 소방차·박공),
   학교(붉은 벽돌 본관·기둥 현관·시계탑), 경기장(주름 지붕 고리·흰 나무 모양 기둥·잔디), 공항 터미널(층층이 흐르는 흰 별 지붕·유리 벽),
   쇼핑몰(아래 두 층만 가게·가운데 유리 현관과 둥근 흰 지붕·야자수 테라스).
   07zzz-ref.js의 도구와 규칙을 그대로 쓴다: 장식은 벽에서 .1칸 안쪽, 문 자리는 비움, LITE는 예전 모양, 실제 상표·이름은 넣지 않는다. */
function refPubM(R){if(R.pub)return R.pub;const S=(c,r,o)=>{const m=new V3.T.MeshStandardMaterial(Object.assign({color:c,roughness:r??.8,metalness:0},o||{}));v3FowMat(m);return m;},T=V3.T;
  const P=R.pub={brick:S('#7c4a3e',.92),trim:S('#dcd5c4',.85),sky:['#c3cfe2','#aebfdc','#93a9cf','#7590c0','#56719f','#465f86','#7c7c68','#98906f','#b5ab8a'].map(c=>S(c,.38,{metalness:.2})),beige:S('#c9bda3',.9),
    eng:S('#9c1c1a',.35,{metalness:.25}),bay:S('#2a2522',.8,{emissive:'#ffcf8a',emissiveIntensity:.12}),neon:S('#e8442e',.4,{emissive:'#ff4a30',emissiveIntensity:.9}),shell:S('#eef0ef',.38,{metalness:.12,side:T.DoubleSide}),shellD:S('#aeb6ba',.5,{metalness:.2,side:T.DoubleSide}),
    turf:S('#3f7a3a',.95),turf2:S('#4b8a44',.95),seat:S('#33527c',.8),seat2:S('#c9ccd0',.8),slat:S('#8d8b84',.5,{metalness:.35})};
  if(typeof txWall==='function'&&typeof txOn==='function'&&txOn()){txWall(P.brick,5,1.2,.75,1);txWall(P.trim,6,1.6,.5,1);txWall(P.beige,6,1.3,.5,1);}return P;}
const refHit=(dz,z,w)=>dz.some(q=>Math.abs(q-z)<w);
/* 빛나는 글자판: 짙은 판 없이 글자만 */
function refGlow(c,text,w,h,x,y,z,par,col){const k='g|'+text+col;const C=REF.glow||(REF.glow={});let m=C[k];if(!m){const cv=document.createElement('canvas');cv.width=512;cv.height=96;const g=cv.getContext('2d');let s=80;const F=n=>`900 ${n}px "Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif`;g.font=F(s);while(g.measureText(text).width>500&&s>20){s-=4;g.font=F(s);}g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,50);
    const t=new V3.T.CanvasTexture(cv);t.colorSpace=V3.T.SRGBColorSpace;m=C[k]=new V3.T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.35});if(typeof v3FowMat==='function')try{v3FowMat(m);}catch(e){}}
  return c.add(new V3.T.PlaneGeometry(w,h),m,x,y,z,par,0,Math.PI/2,0);}
/* 흰 창틀을 두른 창: 벽돌집·학교 */
function refWin(c,w,h,R,P,x,y,z,par,n){c.box(.016,h+.03,w+.03,P.trim,x,y-.015,z,par);c.box(.02,h,w,R.dark,x+.001,y,z,par);for(let i=1;i<(n||2);i++)c.box(.024,h,.007,P.trim,x+.002,y,z-w/2+i*w/(n||2),par);c.box(.024,.007,w,P.trim,x+.002,y+h*.5,z,par);c.box(.03,.014,w+.05,P.trim,x+.004,y-.022,z,par);}

/* ---------- 병원 ---------- */
REF_F.hospital=(c,F,R)=>{const P=refPubM(R);for(const G0 of c.faces()){const d=G0.dist,L=G0.half*2,low=Math.min(c.top*.5,refFh(c,3)),g=G0.g;
    c.box(.012,low-.06,L+.02,R.black,d+.001,.06,0,g);const n=Math.round((low-.06)/.07);for(let i=1;i<n;i++)c.box(.018,.005,L+.03,i%5===0?R.white:R.steel,d+.004,.06+i*(low-.06)/n,0,g);for(const q of [.45,.85])if(low*q>.3)c.box(.05,.014,L*.92,R.white,d+.024,low*q,0,g);
    c.box(.014,low*.1,L*.7,R.lit,d+.003,low*.62,-L*.05,g);
    // 위층: 판마다 색이 조금씩 다른 무늬. 아래 이끼색 → 짙은 파랑 → 옅은 하늘색
    const ph=.09,rows=Math.max(1,Math.ceil((c.top-low)/ph)),cols=Math.max(4,Math.round(L/.14));for(let r=0;r<rows;r++){const t=(r+.5)/rows;let run=-1,z0=0;for(let i=0;i<=cols;i++){const j=(i*37+r*53+((i*r)%5)*11)%10;const v=i===cols?-2:Math.max(0,Math.min(8,Math.round((1-t)*8+(j-4.5)*.2)));if(v!==run){if(run>=0)c.box(.014,ph-.004,(i-z0)*L/cols-.004,P.sky[run],d+.002,low+r*ph,-L/2+(z0+i)/2*L/cols,g);run=v;z0=i;}}}
    for(let l=Math.round(low/FLOOR_H);l*FLOOR_H+.2<c.top;l++)for(let i=0;i<Math.max(2,Math.round(L/.5));i++){const z=-L/2+.2+i*.5+((l*3)%4)*.06;if(z>L/2-.12)continue;c.box(.02,.08,.2,(i+l)%3?R.dark:R.lit,d+.003,refFh(c,l)+.09,z,g);}
    c.box(.07,.03,L+.1,R.panel,d+.02,c.top-.02,0,g);}
  // 응급실 차양: 둥근 기둥 위 두꺼운 베이지 판, 붉게 빛나는 글자
  const d=F.dist,w=Math.min(F.half*1.7,1.7);c.box(.1,.1,w,P.beige,d+.05,.3,0,F.g);c.box(.09,.006,w*.94,R.lit,d+.05,.293,0,F.g);refGlow(c,'응급실  EMERGENCY',Math.min(w*.8,1.1),.09,d+.103,.352,0,F.g,'#ff5038');
  const dz=refDoorZ(c,F),m=Math.max(3,Math.round(w/.34));for(let i=0;i<=m;i++){const z=-w/2+.05+i*(w-.1)/m;if(refHit(dz,z,.13))continue;c.cyl(.022,.025,.3,P.beige,d+.065,0,z,10,F.g);}refSign(c,.5,.1,d+.022,c.top-.16,F.half*.35,F.g,'#f4f6f8','#1f5fa8');};
REF_R.hospital=(c,R)=>{const P=refPubM(R),b=c.b,x=-c.LX*.55,z=-c.LZ*.5,tw=c.LX*.62,td=c.LZ*.7;
  c.box(tw,.55,td,P.beige,x,b,z);c.box(tw+.1,.025,td+.12,P.trim,x,b+.55,z);for(let i=0;i<14;i++)c.box(.05,.008,td*.24,R.white,x+tw/2+.02,b+.03+i*.037,z+td*.33);c.box(.012,.5,td*.2,R.lit,x+tw/2+.004,b+.02,z+td*.33);for(let i=1;i<4;i++)c.box(tw+.004,.004,td+.004,R.gray,x,b+i*.14,z);
  c.box(c.LX*.7,.2,c.LZ*.6,R.panel,x,b,c.LZ*.5);for(let i=0;i<9;i++)c.box(.01,.16,.012,R.dark,x+c.LX*.35,b+.02,c.LZ*(.24+i*.065));c.box(c.LX*.76,.018,c.LZ*.66,R.grayD,x,b+.2,c.LZ*.5);
  // 헬기장
  const r=Math.min(c.LX,c.LZ)*.48,hx=c.LX*.42,hz=c.LZ*.12;c.cyl(r,r*.94,.05,R.grayD,hx,b+.06,hz,28);for(const [a,e] of [[1,1],[1,-1],[-1,1],[-1,-1]])c.cyl(.014,.014,.06,R.steel,hx+a*r*.6,b,hz+e*r*.6,6);const y=b+.113;
  const ring=c.add(new V3.T.RingGeometry(r*.8,r*.86,36),R.white,hx,y,hz,null,-Math.PI/2);ring.receiveShadow=true;for(const s of [-1,1])c.box(r*.9,.004,r*.16,R.white,hx,y,hz+s*r*.3);c.box(r*.16,.004,r*.6,R.white,hx,y,hz);for(let i=0;i<8;i++){const a=i/8*6.283;c.cyl(.006,.006,.02,R.gold,hx+Math.cos(a)*r*.95,b+.11,hz+Math.sin(a)*r*.95,5);}
  const s=.24;c.box(.012,s,s,R.white,x+tw/2+.006,b+.22,z-td*.12);c.box(.014,s*.72,s*.24,R.red,x+tw/2+.008,b+.22+s*.14,z-td*.12);c.box(.014,s*.24,s*.72,R.red,x+tw/2+.008,b+.22+s*.38,z-td*.12);};

/* ---------- 소방서 ---------- */
/* 차고 문 안에 선 소방차의 앞모습(얇은 판) */
function refEngine(c,R,P,x,y,z,par,w){const k=w/.2;c.box(.03,.15*k,.17*k,P.eng,x,y+.03*k,z,par);c.box(.034,.06*k,.15*k,R.glass,x+.001,y+.1*k,z,par);c.box(.036,.014*k,.17*k,R.white,x+.001,y+.078*k,z,par);c.box(.04,.026*k,.18*k,R.steel,x+.002,y+.022*k,z,par);c.box(.034,.03*k,.07*k,R.grayD,x+.002,y+.047*k,z,par);for(const s of [-1,1]){c.box(.036,.016*k,.024*k,R.lit,x+.003,y+.054*k,z+s*.06*k,par);c.box(.03,.045*k,.03*k,R.tire,x-.002,y,z+s*.065*k,par);}c.box(.026,.016*k,.1*k,R.red,x,y+.18*k,z,par);}
REF_F.fire=(c,F,R)=>{const P=refPubM(R),y1=Math.min(refFh(c,1)+.06,c.top*.45);for(const G0 of c.faces()){const d=G0.dist,L=G0.half*2,g=G0.g,dz=refDoorZ(c,G0);
    c.box(.012,c.top-.06,L+.02,P.brick,d+.001,.06,0,g);if(G0.front)c.box(.02,y1-.06,L+.03,P.trim,d+.001,.06,0,g);c.box(.045,.035,L+.06,P.trim,d+.015,y1-.02,0,g);
    for(const s of [-1,1])for(let y=y1+.03,i=0;y<c.top-.12;y+=.06,i++)c.box(.022,.052,i%2?.07:.11,P.trim,d+.003,y,s*(L/2-.045+(i%2?.02:0)),g);   // 모서리 귀돌
    const q=Math.max(2,Math.round(L/.46)),nf=Math.round((c.top-.06)/FLOOR_H);for(let l=1;l<nf;l++)for(let i=0;i<q;i++){const z=-L/2+(i+.5)*L/q;refWin(c,i%2||q<3?.2:.12,.17,R,P,d+.005,refFh(c,l)+(l===1?.09:.06),z,g,2);if(l===1)c.box(.05,.022,.28,P.trim,d+.018,refFh(c,l)+.28,z,g);}
    if(G0.front){const m=Math.max(2,Math.round(L/.42)),bw=L/m;for(let i=0;i<m;i++){const z=-L/2+(i+.5)*bw,w=bw*.72,h=y1-.1;if(refHit(dz,z,w/2+.03))continue;refArch(c,w+.05,h+.02,.018,P.trim,d+.008,.04,z,g);refArch(c,w,h,.022,P.eng,d+.008,.03,z,g);refArch(c,w-.03,h-.02,.026,P.bay,d+.008,.03,z,g);c.box(.034,.012,w,P.eng,d+.018,h*.72,z,g);for(const e of [-.25,0,.25])c.box(.034,h*.2,.007,P.eng,d+.018,h*.73,z+e*w,g);refEngine(c,R,P,d+.036,.02,z,g,Math.min(.26,w*.82));for(const s of [-1,1])c.cyl(.008,.008,.07,P.eng,d+.085,0,z+s*w*.52,6,g);}}
    c.box(.08,.05,L+.1,P.trim,d+.025,c.top-.06,0,g);const t=Math.round(L/.06);for(let i=0;i<=t;i++)c.box(.03,.022,.026,P.trim,d+.045,c.top-.085,-L/2+i*L/t,g);}
  const d=F.dist,w=Math.min(F.half*1.3,1.4);refPed(c,w,.13,w*.17,P.brick,d+.02,c.top-.01,F.g,0);c.cyl(.075,.075,.02,P.trim,d+.07,c.top+w*.075-.012,0,20,F.g).rotation.z=Math.PI/2;refGlow(c,'119',.11,.05,d+.088,c.top+w*.075,0,F.g,'#a3261f');refGlow(c,c.o.name,Math.min(.8,w*.7),.1,d+.026,y1-.065,0,F.g,'#3a2c24');};
REF_R.fire=(c,R)=>{const P=refPubM(R),b=c.b,x=-c.LX*.6,z=c.LZ*.55;c.box(.3,.75,.3,P.brick,x,b,z);for(let i=1;i<4;i++)c.box(.31,.02,.31,P.trim,x,b+i*.18,z);for(let k=0;k<4;k++){const q=new V3.T.Group();q.position.set(x,b,z);q.rotation.y=k*Math.PI/2;c.P.add(q);refArch(c,.16,.2,.012,P.trim,.148,.5,0,q);refArch(c,.12,.17,.016,R.dark,.148,.51,0,q);}c.box(.36,.03,.36,P.trim,x,b+.75,z);c.cone(.26,.2,R.slate,x,b+.78,z,4,null,Math.PI/4);
  c.cyl(.03,.045,.06,P.eng,x+.5,b+.05,z,12);c.cyl(.01,.01,.06,R.steel,x+.5,b,z,6);const l=c.box(.05,.03,.05,c.M.lamp,c.LX*.2,b+.02,-c.LZ*.4);l.userData.keep=1;c.blink.push(l);c.box(c.LX*.5,.1,c.LZ*.4,R.gray,-c.LX*.2,b,-c.LZ*.45);c.flag(c.LX-.18,b,c.LZ*.7,.4,'#b0302a');};

/* ---------- 학교 ---------- */
REF_F.school=(c,F,R)=>{const P=refPubM(R),st=R.lime;for(const G0 of c.faces()){const d=G0.dist,L=G0.half*2,g=G0.g,dz=refDoorZ(c,G0),y1=refFh(c,1),nf=Math.round((c.top-.06)/FLOOR_H),q=Math.max(3,Math.round(L/.27)),pw=G0.front?Math.min(F.half*.85,.75):0;
    c.box(.012,c.top-y1,L+.02,P.brick,d+.001,y1,0,g);c.box(.022,y1-.06,L+.04,st,d+.002,.06,0,g);c.box(.04,.025,L+.06,st,d+.012,y1-.01,0,g);
    for(let l=0;l<nf;l++)for(let i=0;i<q;i++){const z=-L/2+(i+.5)*L/q;if(Math.abs(z)<pw/2+.1&&G0.front||!l&&refHit(dz,z,.17))continue;refWin(c,.13,.18,R,P,d+(l?.005:.01),refFh(c,l)+.06,z,g,2);}
    c.box(.07,.045,L+.1,st,d+.022,c.top-.05,0,g);refBal(c,d,c.top,G0.half,st,g);}
  // 기둥 현관과 박공
  const d=F.dist,y0=refFh(c,1),w=Math.min(F.half*.85,.75),n=Math.max(4,Math.round(w/.15)),y1=c.top-.04;c.box(.014,y1-y0,w+.06,st,d+.003,y0,0,F.g);for(let i=0;i<n-1;i++)for(let l=1;l<Math.round((c.top-.06)/FLOOR_H);l++)c.box(.02,.17,.07,R.dark,d+.004,refFh(c,l)+.06,-w/2+(i+.5)*w/(n-1),F.g);
  c.box(.1,.035,w+.14,st,d+.05,y0,0,F.g);for(let i=0;i<n;i++)refCol(c,.025,y1-y0-.035,st,d+.065,y0+.035,-w/2+i*w/(n-1),F.g,1);c.box(.1,.08,w+.14,st,d+.05,y1,0,F.g);refGlow(c,c.o.name,w*.8,.07,d+.102,y1+.04,0,F.g,'#4a3f2c');refPed(c,w+.18,.13,.17,st,d+.045,c.top+.04,F.g,1);};
REF_R.school=(c,R)=>{const P=refPubM(R),st=R.lime,b=c.b,x=c.LX*.35;let y=b;c.box(.5,.2,.5,st,x,y,0);y+=.2;for(const [w,h,nn] of [[.36,.34,1],[.27,.26,1],[.2,.2,0]]){c.box(w,h,w,st,x,y,0);c.box(w+.06,.025,w+.06,st,x,y+h-.01,0);for(let k=0;k<4;k++){const q=new V3.T.Group();q.position.set(x,y,0);q.rotation.y=k*Math.PI/2;c.P.add(q);refArch(c,w*.42,h*.66,.012,R.dark,w/2-.004,.04,0,q);for(const s of [-1,1]){refCol(c,w*.05,h-.03,st,w/2+.012,0,s*w*.36,q);if(nn)c.cone(.018,.08,st,w/2,h+.015,s*w*.46,6,q);}if(w===.27){c.cyl(.07,.07,.01,R.white,w/2+.02,h*.5,0,18,q).rotation.z=Math.PI/2;c.box(.004,.04,.006,R.dark,w/2+.03,h*.5,0,q);c.box(.004,.006,.03,R.dark,w/2+.03,h*.5,.014,q);}}y+=h+.015;}
  const dm=c.sph(.11,R.lead,x,y,0,null,1);dm.scale.y=1.15;c.cyl(.006,.01,.16,R.gold,x,y+.12,0,6);
  for(const s of [-1,1]){const L=c.LZ*.66;c.gable(c.LX*1.2,L,.16,P.brick,-.05,b,s*(c.LZ-L/2-.1),null);for(let i=0;i<3;i++)c.box(.07,.3,.07,P.brick,-c.LX*.55,b,s*(c.LZ*(.35+i*.22)));}c.flag(c.LX-.16,b,c.LZ*.45,.5,'#3a5f9a');};

/* ---------- 경기장 ---------- */
/* 둥근 네모 위의 점(초타원) */
const refSq=(t,a,b2,p)=>{const C=Math.cos(t),S=Math.sin(t),e=2/p;return [Math.sign(C)*Math.pow(Math.abs(C),e)*a,Math.sign(S)*Math.pow(Math.abs(S),e)*b2];};
/* 둘레를 따라 같은 간격으로 놓은 점 m개(단위 네모). 각도로 나누면 모서리에만 몰린다 */
function refSqPts(m,p){const C=REF.sq||(REF.sq={}),k=m+'|'+p;if(C[k])return C[k];const Q=[],n=720;for(let i=0;i<=n;i++)Q.push(refSq(i/n*6.28318531,1,1,p));const S=[0];for(let i=1;i<=n;i++)S.push(S[i-1]+Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]));const O=[];let j=0;for(let i=0;i<m;i++){const t=S[n]*i/m;while(S[j+1]<t)j++;const f=(t-S[j])/((S[j+1]-S[j])||1);O.push([Q[j][0]+(Q[j+1][0]-Q[j][0])*f,Q[j][1]+(Q[j+1][1]-Q[j][1])*f]);}return C[k]=O;}
function refTri(c,V,mat,y){const g=new V3.T.BufferGeometry();g.setAttribute('position',new V3.T.Float32BufferAttribute(V,3));g.computeVertexNormals();return c.add(g,mat,0,y||0,0);}
REF_F.stadium=(c,F,R)=>{const P=refPubM(R);for(const G0 of c.faces()){const d=G0.dist,L=G0.half*2,g=G0.g,dz=refDoorZ(c,G0),y0=Math.min(refFh(c,1),c.top*.4);
    c.box(.01,c.top-.06,L+.01,R.glass,d+.001,.06,0,g);c.box(.012,y0*.6,L*.96,R.lit,d+.002,.08,0,g);for(let k=1;k<Math.round(c.top/FLOOR_H);k++)c.box(.02,.014,L+.02,R.white,d+.004,refFh(c,k)-.01,0,g);
    const m=Math.max(4,Math.round(L/.26)),bw=L/m;for(let i=0;i<m;i++){const z=-L/2+(i+.5)*bw;if(!refHit(dz,z,.13))c.rod([d+.06,0,z],[d+.05,c.top*.5,z],.014,P.shell,g);else c.rod([d+.055,c.top*.36,z],[d+.05,c.top*.5,z],.014,P.shell,g);for(const s of [-1,1]){c.rod([d+.05,c.top*.5,z],[d+.07,c.top+.04,z+s*bw*.5],.012,P.shell,g);c.rod([d+.05,c.top*.5,z],[d+.065,c.top+.02,z+s*bw*.17],.008,P.shell,g);}}
    c.box(.06,.03,L+.06,P.shell,d+.03,c.top-.01,0,g);}
  refSign(c,Math.min(.9,F.half*1.3),.11,F.dist+.03,y0r(c),0,F.g,'#f2f4f4','#26405e');};
const y0r=c=>Math.min(refFh(c,1),c.top*.4)+.07;
REF_R.stadium=(c,R)=>{const P=refPubM(R),b=c.b+.05,A=c.LX+.02,B=c.LZ+.02,ia=A*.56,ib=B*.56,pa=A*.5,pb=B*.5;
  c.box(c.LX*1.9,.012,c.LZ*1.9,R.grayD,0,b-.012,0);for(let i=0;i<8;i++)c.box(pa*2,.01,pb*2/8,i%2?P.turf:P.turf2,0,b+.004,-pb+(i+.5)*pb*2/8);
  const ln=(w,d,x,z)=>c.box(w,.003,d,R.white,x,b+.015,z),e=.92;for(const s of [-1,1]){ln(pa*2*e,.008,0,s*pb*e);ln(.008,pb*2*e,s*pa*e,0);ln(pa*.5,.006,0,s*pb*.68);for(const q of [-1,1])ln(.006,pb*.24,q*pa*.25,s*pb*.8);c.box(.16,.06,.012,R.white,0,b+.015,s*pb*.94);}ln(pa*2*e,.006,0,0);c.add(new V3.T.TorusGeometry(Math.min(pa,pb)*.24,.004,4,28),R.white,0,b+.016,0,null,Math.PI/2);
  // 관중석 단(안에서 밖으로 오른다)과 주름 지붕 고리
  const n=56,U=refSqPts(n,7),Z=refSqPts(144,7),ring=(a0,b0,y0,a1,b1,y1,mat)=>{const V=[];for(let i=0;i<n;i++){const t=U[i],u=U[(i+1)%n],p=[t[0]*a0,t[1]*b0],q=[u[0]*a0,u[1]*b0],r=[u[0]*a1,u[1]*b1],s=[t[0]*a1,t[1]*b1];V.push(p[0],y0,p[1],r[0],y1,r[1],q[0],y0,q[1],p[0],y0,p[1],s[0],y1,s[1],r[0],y1,r[1]);}return refTri(c,V,mat,b);};
  for(let k=0;k<5;k++){const f=k/5,g=(k+1)/5,w=(v,t)=>v*(.53+.33*t),y=.02+k*.05;ring(w(A,f),w(B,f),y,w(A,f),w(B,f),y+.05,k%2?P.seat:P.seat2);ring(w(A,f),w(B,f),y+.05,w(A,g),w(B,g),y+.05,k%2?P.seat2:P.seat);}
  const m=72,V=[],W=[];for(let i=0;i<m;i++){const at=(k,q)=>{const t=Z[Math.round(k*2)%144];return [[t[0]*A,t[1]*B],[t[0]*ia,t[1]*ib]];};const [o0,j0]=at(i),[o1,j1]=at(i+.5),[o2,j2]=at(i+1),yo=.26,yi=.36,h=.07;const f=(p,y)=>[p[0],y,p[1]];
    // 마루(가운데)는 높고 골은 낮다: 한쪽 면은 희고 다른 면은 그늘색
    V.push(...f(o0,yo),...f(j1,yi+h),...f(j0,yi),...f(o0,yo),...f(o1,yo+h),...f(j1,yi+h));W.push(...f(o1,yo+h),...f(j2,yi),...f(j1,yi+h),...f(o1,yo+h),...f(o2,yo),...f(j2,yi));}
  refTri(c,V,P.shell,b);refTri(c,W,P.shellD,b);ring(ia,ib,.3,ia,ib,.38,P.shellD);
  // 관중석 등벽과, 지붕을 받치는 기둥 줄(골마다 하나)
  ring(A*.865,B*.865,0,A*.865,B*.865,.3,P.shellD);for(let i=0;i<36;i++){const t=Z[i*4];c.cyl(.009,.009,.29,R.white,t[0]*A*.95,b,t[1]*B*.95,5);}
  for(const [a,e2] of [[1,1],[1,-1],[-1,1],[-1,-1]])for(let i=0;i<4;i++)c.box(.02,.02,.05,R.lit,a*ia*(.5+i*.1),b+.35,e2*ib*1.0);c.box(.03,.13,.36,R.black,-ia*1.02,b+.2,0);c.box(.034,.1,.32,R.glassG,-ia*1.02+.002,b+.215,0);c.H=Math.max(c.H,b+.45);};

/* ---------- 공항 터미널 ---------- */
function refStarRoof(c,R,P,y){const T=V3.T,A=c.LX+.05,B=c.LZ+.05,n=72,lv=9;const rad=(t,k)=>{const q=refSq(t,1,1,14),s=.5-.5*Math.cos(4*t),o=1-.34*(1-s)*(1-k*.5);return [q[0]*o,q[1]*o];};   // 네 모서리로 팔이 뻗은 별
  for(let l=0;l<lv;l++){const k=l/(lv-1),f=1-k*.8,s=new T.Shape();for(let i=0;i<n;i++){const [x,z]=rad(i/n*6.28318,k);i?s.lineTo(x*A*f,z*B*f):s.moveTo(x*A*f,z*B*f);}s.closePath();const h=.03;const g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false});g.rotateX(-Math.PI/2);c.add(g,P.shell,0,y+l*.036-Math.pow(k,3)*.02,0);if(l<lv-1){const g2=new T.ExtrudeGeometry(s,{depth:.008,bevelEnabled:false});g2.rotateX(-Math.PI/2);const q=c.add(g2,R.gray,0,y+l*.036+.027,0);q.scale.set(.835+.01*l,1,.835+.01*l);}}
  c.sph(Math.min(A,B)*.15,R.dark,0,y+lv*.036-.03,0,null,1).scale.y=.45;for(const [a,e] of [[1,1],[1,-1],[-1,1],[-1,-1]])for(let i=0;i<3;i++){const q=c.box(.15,.01,.03,R.dark,a*A*(.34+i*.16),y+.245-i*.072,e*B*(.34+i*.16));q.rotation.y=-Math.atan2(e*B,a*A);}}
REF_F.airport=(c,F,R)=>{const P=refPubM(R);for(const G0 of c.faces()){const d=G0.dist,L=G0.half*2,g=G0.g,dz=refDoorZ(c,G0);c.box(.01,c.top-.08,L+.01,R.glass,d+.001,.06,0,g);c.box(.012,FLOOR_H*.6,L*.98,R.lit,d+.002,.09,0,g);const m=Math.round(L/.14);for(let i=0;i<=m;i++)c.box(.018,c.top-.08,.005,R.white,d+.004,.06,-L/2+i*L/m,g);for(let k=1;k<Math.round(c.top/FLOOR_H);k++)c.box(.05,.024,L+.04,P.shell,d+.02,refFh(c,k)-.012,0,g);
    const q=Math.max(2,Math.round(L/.5));for(let i=0;i<=q;i++){const z=-L/2+.05+i*(L-.1)/q;if(!refHit(dz,z,.13))c.rod([d+.045,0,z],[d+.08,c.top,z],.016,P.shell,g);}
    // 탑승교 머리: 2층에서 내민 회색 통로
    if(!G0.front)for(let i=0;i<q;i++){const z=-L/2+(i+.5)*L/q;c.box(.1,.085,.09,P.shellD,d+.05,refFh(c,1)+.03,z,g);c.box(.012,.05,.07,R.dark,d+.1,refFh(c,1)+.045,z,g);}}
  const w=Math.min(1.1,F.half*1.5);c.box(.1,.02,w+.1,P.shell,F.dist+.05,refFh(c,1)-.03,0,F.g);refSign(c,w,.13,F.dist+.055,refFh(c,1)+.09,0,F.g,'#1c3f78','#ffffff');};
REF_R.airport=(c,R)=>{const P=refPubM(R);c.box(c.LX*1.92,.05,c.LZ*1.92,R.grayD,0,c.b,0);refStarRoof(c,R,P,c.b+.05);};
REF_F.terminal=REF_F.airport;REF_R.terminal=REF_R.airport;

/* ---------- 쇼핑몰(07zzz-ref.js의 것을 바꾼다) ---------- */
function refPalm(c,R,x,y,z,h){c.cyl(.008,.014,h,R.timberD,x,y,z,6);for(let k=0;k<9;k++){const t=k/9*6.283+.3,r=.1;c.rod([x,y+h,z],[x+Math.cos(t)*r*.6,y+h+.03,z+Math.sin(t)*r*.6],.007,R.leaf);c.rod([x+Math.cos(t)*r*.6,y+h+.03,z+Math.sin(t)*r*.6],[x+Math.cos(t)*r*1.15,y+h-.025,z+Math.sin(t)*r*1.15],.005,R.leaf);}}
REF_F.mall=(c,F,R)=>{const P=refPubM(R),nf=Math.max(1,Math.round((c.top-.06)/FLOOR_H)),shop=Math.min(2,nf),y2=refFh(c,shop);let n=0;for(const G0 of c.faces()){const d=G0.dist,L=G0.half*2,g=G0.g,dz=refDoorZ(c,G0),aw=G0.front?Math.min(.62,L*.32):0,m=Math.max(2,Math.round(L/.42)),bw=L/m;
    for(let l=0;l<shop;l++){const y=refFh(c,l);c.box(.03,.07,L+.05,R.lime,d+.012,y+FLOOR_H-.07,0,g);if(l){c.box(.008,.06,L+.04,R.glass,d+.045,y,0,g);c.box(.012,.006,L+.04,R.steel,d+.045,y+.06,0,g);}
      for(let i=0;i<m;i++){const z=-L/2+(i+.5)*bw,k=n++%5;if(!l&&refHit(dz,z,bw*.55)||aw&&Math.abs(z)<aw/2+.05)continue;c.box(.01,.235,bw*.94,R.dark,d+.003,y+.005,z,g);c.box(.013,.16,bw*.82,R.lit,d+.005,y+.012,z,g);if(k===3)c.box(.012,.225,bw*.9,R.pink,d+.003,y+.008,z,g);for(let e=-1;e<2;e++)c.box(.016,.16,.005,R.dark,d+.006,y+.012,z+e*bw*.27,g);c.box(.018,.022,bw*.36,k===1?R.gold:R.white,d+.005,y+.192,z,g);}}
    // 윗층: 세로 살을 댄 회색 벽과 긴 유리 띠
    if(c.top-y2>.1){const H=c.top-y2;c.box(.014,H,L+.02,P.slat,d+.001,y2,0,g);const q=Math.round(L/.045);for(let i=0;i<=q;i++)c.box(.022,H-.03,.01,R.gray,d+.006,y2,-L/2+i*L/q,g);for(let l=shop;l<nf;l++)c.box(.026,.12,L*.62,R.dark,d+.007,refFh(c,l)+.08,0,g);c.box(.07,.05,L+.08,R.white,d+.02,c.top-.04,0,g);}
    for(let i=0;i<=m;i++)if(!refHit(dz,-L/2+i*bw,.1))c.cyl(.014,.014,y2-.06,R.grayD,d+.04,.06,-L/2+i*bw,8,g);}
  // 가운데 유리 현관
  const d=F.dist,w=Math.min(.62,F.half*.64),dz=refDoorZ(c,F);c.box(.05,c.top+.1-.34,w,R.glass,d+.03,.34,0,F.g);if(!dz.length||!refHit(dz,0,w/2))c.box(.04,.3,w,R.lit,d+.02,.04,0,F.g);for(let i=0;i<=6;i++)c.box(.06,c.top-.24,.008,R.white,d+.032,.34,-w/2+i*w/6,F.g);for(let k=0;k<6;k++)c.box(.06,.008,w,R.white,d+.032,.34+k*(c.top-.3)/6,0,F.g);refSign(c,Math.min(.9,w*1.3),.13,d+.075,Math.min(.44,c.top*.5),0,F.g,'#f4f6f8','#1d4f9c');};
REF_R.mall=(c,R)=>{const P=refPubM(R),b=c.b+.05,w=c.LX,l=c.LZ;c.box(w*1.92,.05,l*1.92,R.conc,0,c.b,0);
  // 앞쪽: 유리 북 위에 얹힌 둥근 흰 지붕
  const r=Math.min(w,l)*.62,x=w-r*.84;c.cyl(r*.72,r*.72,.3,R.glass,x-r*.2,b,0,28);for(let i=0;i<20;i++){const a=i/20*6.283;c.cyl(.007,.007,.3,R.white,x-r*.2+Math.cos(a)*r*.725,b,Math.sin(a)*r*.725,5);}c.cyl(r,r*.94,.05,P.shell,x-r*.2,b+.3,0,44);c.cyl(r*.97,r,.014,P.shellD,x-r*.2,b+.35,0,44);c.cyl(r*.6,r*.6,.012,R.glassG,x-r*.2,b+.364,0,28);for(let i=-3;i<=3;i++)c.box(2*Math.sqrt(Math.max(.01,.36-i*i*.0289))*r,.014,.012,P.shell,x-r*.2,b+.366,i*r*.17);
  // 뒤쪽: 하늘이 트인 안마당과 강철 살 차양, 화단·긴 의자·야자수
  const cx=-w*.5;c.box(w*.7,.006,l*1.4,R.grayD,cx,b+.008,0);for(const s of [-1,1]){const z=s*l*.42;c.box(w*.5,.04,l*.16,R.granite,cx,b+.01,z);const m=Math.max(4,Math.round(w*.5/.06));for(let i=0;i<m;i++)c.sph(.034+c.R()*.01,i%3?R.leaf:R.od,cx-w*.23+i*w*.46/(m-1),b+.055,z);refPalm(c,R,cx,b+.04,z,.24);c.box(.2,.02,.05,R.timber,cx,b+.03,z-s*l*.14);
    c.box(w*.9,.02,l*.2,R.gray,cx,b+.27,s*l*.82);for(let i=0;i<=8;i++)c.box(.012,.026,l*.22,R.grayD,cx-w*.44+i*w*.11,b+.285,s*l*.82);for(const e of [-1,1])c.cyl(.01,.01,.27,R.grayD,cx+e*w*.38,b,s*l*.74,6);
    for(const e of [.45,.85])refPalm(c,R,w*e,b,s*l*.84,.2);c.box(w*.75,.05,.05,R.leaf,w*.55,b,s*(l-.08));}};

for(const k of ['hospital','fire','school','stadium','airport','terminal']){const f=LMKB[k];if(!f)continue;LMKB[k]=function(c){if(!c.bl||!refOn())return f(c);const P0=[...c.P.children];try{c._front=1;c.ref=1;REF_R[k](c,refMats());}catch(e){console.warn('ref roof',k,e);for(const o of [...c.P.children])if(!P0.includes(o))c.P.remove(o);c.ref=0;c._front=0;f(c);}};}
