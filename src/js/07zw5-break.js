/* ===================== 화면: 맞은 대로 뚫리고 떨어져 나간 외벽 (05o3-scar 구멍·05o5-break 떨어진 외벽) =====================
   예전(07zw2-scar): 벽은 그대로 두고 그 위에 검은 조각·밝은 쪼가리 상자를 붙여 '구멍 스티커'처럼 보였다.
   지금: 외벽 면 자체를 잘라 실제로 뚫는다.
   - 구멍 모양은 맞힌 방식(05o5 q.v)·크기(q.R)·비스듬함(q.a)으로 정한다.
       직사 대전차(RPG·미사일, 1.5 kg 밑): 둥글고 작은 관통 구멍, 가장자리 매끈.
       직사 고폭(전차 포·기관포): 들쭉날쭉한 구멍, 비스듬히 맞으면 쏜 쪽과 반대로 길쭉하다.
       위에서(포탄·폭탄): 위가 넓은 구멍, 지붕을 뚫으면 지붕판에 구멍과 아래층 바닥판이 꺾여 매달린다.
       바깥 폭발(폭약·자폭 차량): 가로로 넓게 벽 밑동까지 터진다.
   - 구멍을 높이 띠로 나눠 띠마다 남은 벽만 그린다(창 무늬 좌표 그대로). 끊긴 자리에는 벽 두께(콘크리트 속살)를 세운다.
   - 구멍·떨어진 외벽 뒤로 실내가 보인다: 층마다 바닥판, 어두운 안쪽 벽, 바닥판 끝의 철근, 바닥에 쏟아진 부스러기.
   - 떨어진 외벽(x.bay): 그 폭만큼 지붕까지 외벽이 없고 층층이 바닥판이 드러난다(단면). 일부 바닥판은 꺾여 길 쪽으로 늘어진다.
   - 구멍 자리에 걸린 발코니·실외기·간판(07w-city)·불탄 창(07zw2)은 그리지 않는다.
   - 건물 단면(07f 잘린 층) 그대로 동작: 새 벽 조각도 6점 사각형이라 v3ApplyCut이 높이를 낮추고, 실내 조각은 keyed 인스턴스.
   - 저사양 모드: 띠를 줄이고 벽 두께·철근·부스러기를 뺀다. */
const BRKV={on:1,th:.022,rowsH:18,rowsL:5,maxRoofN:12};
const brkVOn=()=>BRKV.on&&!(typeof BRK!=='undefined'&&BRK.off);
let BRKP=null;   // Map 칸 key → 자를 계획
const BRK_CONC=['#857f76','#7a746b','#8f897f','#6f6a62'];
/* ---------- 계획: 면마다 높이 띠와 띠 안의 뚫린 구간(세계 좌표) ---------- */
function brkFaceBox(r,c,x){const IN=.08;const dmg=1-x.bhp/x.bmax;
  const same=(a,b)=>inb(a,b)&&G.map[a][b].t==='bldg'&&x.blk!=null&&G.map[a][b].blk===x.blk&&G.map[a][b].bhp/G.map[a][b].bmax>.5&&dmg<.5;   // 07-view3d box()와 같은 외벽 자리
  return [c+(same(r,c-1)?0:IN),c+1-(same(r,c+1)?0:IN),r+(same(r-1,c)?0:IN),r+1-(same(r+1,c)?0:IN)];}
const brkOpenS=(r,c,s)=>{const dr=[-1,0,1,0][s],dc=[0,1,0,-1][s];return !inb(r+dr,c+dc)||G.map[r+dr][c+dc].t!=='bldg';};
function brkPlanTile(r,c){const x=G.map[r][c];if(x.t!=='bldg'||x.lm)return null;const sc=x.scar||[],bays=x.bay||[];if(!sc.length&&!bays.length)return null;
  const H=v3Hash,FH=FLOOR_H,k=key(r,c);const top=.06+bldgH(x)*FH;const [x0,x1,z0,z1]=brkFaceBox(r,c,x);const lite=typeof liteOn==='function'&&liteOn();
  const P={k,r,c,x,top,x0,x1,z0,z1,nf:Math.max(1,Math.round(bldgH(x))),sides:[null,null,null,null],holes:[[],[],[],[]],bays:[[],[],[],[]],roof:[],lite};
  const span=s=>s===0||s===2?[x0,x1]:[z0,z1];
  const tw=(s,t)=>{const [lo,hi]=span(s);const base=s===0||s===2?c:r;return Math.max(lo,Math.min(hi,base+t));};
  // 구멍
  sc.forEach((q,qi)=>{const seed=k*31+qi*7+((q.t*100)|0);const kg=q.kg||1,v=q.v||'d';
    if(q.s===4){P.roof.push({x:c+q.t,z:r+q.u,R:Math.max(.05,q.R*(v==='t'&&kg>=20?1.35:1.1)),seed,kg});return;}
    if(!brkOpenS(r,c,q.s))return;
    let w=2*q.R,h=2*q.R*.86,jit=.6,skew=0;const ap=v==='d'&&kg<1.5;
    if(ap){w=Math.max(.06,w*.9);h=Math.max(.06,h*.95);jit=.12;}
    else if(v==='b'){w*=1.35;h*=1.05;jit=.6;}
    else if(v==='t'){w*=1.1;h*=1.15;jit=.55;}
    if(v==='d'&&!ap&&q.a){w*=1+Math.abs(q.a)*.45;skew=-q.a*.22;}   // 비스듬히 맞으면 반대쪽으로 길쭉하게
    w=Math.min(w,.62);h=Math.min(h,FH*2.6);
    let y=.06+(q.fl+.45+(H(seed,5)-.5)*.2)*FH;
    if(v==='b'&&q.fl===0)y=.06+h*.5-.004;   // 벽 밑 폭발: 밑동까지
    y=Math.min(top-h*.5-.01,Math.max(.06+h*.5,y));
    const u=tw(q.s,q.t);P.holes[q.s].push({u,y,w,h,seed,jit,skew,top:v==='t',ap,kg});
    // 모서리를 맞으면 옆 면까지
    const [lo,hi]=span(q.s);const s2=u-lo<w*.55?(q.s===0||q.s===2?3:0):hi-u<w*.55?(q.s===0||q.s===2?1:2):-1;
    if(s2>=0&&brkOpenS(r,c,s2)){const [lo2,hi2]=span(s2);
      // 옆 면에서 모서리 쪽 끝: 북면·서면 구멍 → 옆 면의 앞(lo) 끝, 남면·동면 → 뒤(hi) 끝
      const end=q.s===0||q.s===3?lo2:hi2;
      P.holes[s2].push({u:end,y,w:w*.75,h:h*.95,seed:seed+5,jit,skew:0,top:false,ap,kg});}});
  // 떨어진 외벽
  for(const b of bays){if(!brkOpenS(r,c,b.s))continue;const [lo,hi]=span(b.s);const seed=k*53+b.s*11+((b.t0*100)|0);
    const u0=b.t0<=0?lo:tw(b.s,b.t0),u1=b.t1>=1?hi:tw(b.s,b.t1);if(u1-u0<.04)continue;
    const yb=.06+(b.fl+.22)*FH;const m=lite?4:7;const bot=[];for(let j=0;j<m;j++)bot.push(yb+(H(seed,60+j)-.5)*FH*.7+(j===0||j===m-1?FH*.35:0));
    P.bays[b.s].push({u0,u1,lo0:b.t0<=0,hi1:b.t1>=1,yb,bot,seed,fl:b.fl});}
  // 띠
  for(let s=0;s<4;s++){const HL=P.holes[s],BL=P.bays[s];if(!HL.length&&!BL.length)continue;const [lo,hi]=span(s);
    const ys=new Set([.06,top]);const nr=lite?BRKV.rowsL:BRKV.rowsH;
    for(const o of HL){const n=Math.max(lite?3:7,Math.round(o.h/(FH/nr)));for(let i=0;i<=n;i++)ys.add(Math.round((o.y-o.h/2+o.h*i/n)*1e4)/1e4);}
    for(const b of BL){const ymin=Math.min(...b.bot)-.01;const n=Math.max(2,Math.round((top-ymin)/(FH/(lite?2:3))));for(let i=0;i<=n;i++)ys.add(Math.round((ymin+(top-ymin)*i/n)*1e4)/1e4);}
    const Y=[...ys].filter(y=>y>=.06-1e-6&&y<=top+1e-6).sort((a,b)=>a-b);const rows=[];
    // 구멍 가장자리: 높이마다 이어지는 들쭉날쭉한 선(높이 y에서의 양 끝). 띠 위·아래 끝 값이 달라 사다리꼴로 이어진다
    const edgeAt=(o,y)=>{const dy=(y-o.y)/(o.h/2);if(Math.abs(dy)>=1)return null;let half=o.w/2*Math.pow(1-dy*dy,.55);if(o.top&&dy>0)half*=1.12;   // 위에서 맞은 구멍은 위가 넓다
      const yk=Math.round(y*2000);const jl=(H(o.seed,yk)-.5)*2*o.jit,jr=(H(o.seed,yk+7777)-.5)*2*o.jit;const cu=o.u+o.skew*o.w*dy+(H(o.seed,yk+3333)-.5)*o.jit*o.w*.25;
      const nl=H(o.seed,yk+999)<.18?o.w*.12*o.jit:0,nr=H(o.seed,yk+1999)<.18?o.w*.12*o.jit:0;   // 가끔 크게 떨어져 나간 자리
      const cap=Math.min(half*o.jit,.03+o.w*.04);   // 큰 구멍도 가장자리 들쭉날쭉함은 1 m 안팎(길쭉한 벽 가시가 생기지 않게)
      return [cu-half-jl/o.jit*cap-nl,cu+half+jr/o.jit*cap+nr];};
    for(let i=0;i+1<Y.length;i++){const y0=Y[i],y1=Y[i+1];if(y1-y0<.004)continue;const ym=(y0+y1)/2;let sp=[];
      for(const o of HL){if(Math.abs(ym-o.y)>=o.h/2)continue;const e0=edgeAt(o,y0)||[o.u+o.skew*o.w*Math.sign(y0-o.y),o.u+o.skew*o.w*Math.sign(y0-o.y)],e1=edgeAt(o,y1)||[o.u+o.skew*o.w*Math.sign(y1-o.y),o.u+o.skew*o.w*Math.sign(y1-o.y)];
        sp.push({a0:e0[0],b0:e0[1],a1:e1[0],b1:e1[1]});}
      for(const b of BL){const m=b.bot.length,w=(b.u1-b.u0)/m;let a=null;
        for(let j=0;j<m;j++){const on=b.bot[j]<ym;const ja=j===0&&!b.lo0?(H(b.seed,300+i)-.5)*.05:0,jb=j===m-1&&!b.hi1?(H(b.seed,400+i)-.5)*.05:0;
          const ua=j===0?(b.lo0?lo-.01:b.u0+ja):b.u0+w*j,ub=j===m-1?(b.hi1?hi+.01:b.u1+jb):b.u0+w*(j+1);
          if(on){if(a){a.b0=a.b1=ub;}else{a={a0:ua,b0:ub,a1:ua,b1:ub,bay:1};sp.push(a);}}else a=null;}}
      if(!sp.length)continue;
      const cl=v=>Math.max(lo-.01,Math.min(hi+.01,v));
      sp=sp.map(o=>({a0:cl(o.a0),b0:cl(Math.max(o.a0,o.b0)),a1:cl(o.a1),b1:cl(Math.max(o.a1,o.b1)),bay:o.bay})).filter(o=>Math.max(o.b0-o.a0,o.b1-o.a1)>.006).sort((p,q)=>(p.a0+p.a1)-(q.a0+q.a1));
      const mg=[];for(const v of sp){const l=mg[mg.length-1];if(l&&(v.a0+v.a1)/2<=(l.b0+l.b1)/2+.006){l.a0=Math.min(l.a0,v.a0);l.a1=Math.min(l.a1,v.a1);l.b0=Math.max(l.b0,v.b0);l.b1=Math.max(l.b1,v.b1);l.bay=l.bay||v.bay;}else mg.push(Object.assign({},v));}
      if(mg.length)rows.push({y0,y1,sp:mg,iv:mg.map(o=>[Math.min(o.a0,o.a1),Math.max(o.b0,o.b1)])});}
    if(rows.length)P.sides[s]={lo,hi,plane:s===0?z0:s===1?x1:s===2?z1:x0,rows};}
  if(!P.sides.some(Boolean)&&!P.roof.length)return null;
  return P;}
function brkPlanAll(){const M=new Map();if(!G||!G.map||!brkVOn())return M;for(let r=0;r<N;r++)for(let c=0;c<N;c++){const x=G.map[r][c];if(x.t!=='bldg'||!(x.scar||x.bay))continue;try{const p=brkPlanTile(r,c);if(p)M.set(p.k,p);}catch(e){console.warn('brk plan',e);}}return M;}
/* 점이 뚫린 자리에 있나(장식 거르기) */
function brkInCut(k,x,y,z,m){const P=BRKP&&BRKP.get(k);if(!P)return false;m=m??.015;
  for(let s=0;s<4;s++){const S=P.sides[s];if(!S)continue;const ns=s===0||s===2;const d=ns?z-S.plane:x-S.plane;if(Math.abs(d)>.09)continue;const u=ns?x:z;
    for(const R of S.rows){if(y<R.y0-m||y>R.y1+m)continue;for(const [a,b] of R.iv)if(u>a-m&&u<b+m)return true;}}
  if(y>P.top-.03)for(const h of P.roof)if(Math.hypot(x-h.x,z-h.z)<h.R*1.1)return true;
  return false;}
/* ---------- 외벽 메시 다시 짜기 ---------- */
/* 안 바뀐 사각형 구간은 통째로 복사하고, 새로 짠 조각만 끼워 넣는다(배열을 하나씩 밀어 넣으면 큰 도시에서 느림) */
function brkJoin(T,parts,nq,P,U,CL,tri,NR){const oP=new Float32Array(nq*18),oC=new Float32Array(nq*18),oN=new Float32Array(nq*18),oU=U?new Float32Array(nq*12):null,oT=new Array(nq*2);let q=0;
  for(const p of parts){if(Array.isArray(p)){const [a,b]=p;oP.set(P.subarray(a*18,b*18),q*18);oC.set(CL.subarray(a*18,b*18),q*18);if(NR)oN.set(NR.subarray(a*18,b*18),q*18);if(oU)oU.set(U.subarray(a*12,b*12),q*12);for(let i=a*2;i<b*2;i++)oT[q*2+i-a*2]=tri[i];q+=b-a;}
    else{const n=p.P.length/18;oP.set(p.P,q*18);oC.set(p.C,q*18);if(oU)oU.set(p.U,q*12);for(let i=0;i<p.T.length;i++)oT[q*2+i]=p.T[i];
      // 새 조각의 법선: 삼각형마다 면 법선
      for(let t=0;t<n*2;t++){const o=(q*2+t)*9;const ax=oP[o+3]-oP[o],ay=oP[o+4]-oP[o+1],az=oP[o+5]-oP[o+2],bx=oP[o+6]-oP[o],by=oP[o+7]-oP[o+1],bz=oP[o+8]-oP[o+2];
        let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;for(let v=0;v<3;v++){oN[o+v*3]=nx;oN[o+v*3+1]=ny;oN[o+v*3+2]=nz;}}
      q+=n;}}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(oP,3));if(oU)geo.setAttribute('uv',new T.BufferAttribute(oU,2));geo.setAttribute('color',new T.BufferAttribute(oC,3));
  if(NR)geo.setAttribute('normal',new T.BufferAttribute(oN,3));else geo.computeVertexNormals();geo.userData.tri=oT;return geo;}
function brkWalls(C){const mw=C&&C.w;if(!mw||!BRKP.size)return false;const T=V3.T;const g0=mw.geometry;const P=g0.attributes.position.array,U=g0.attributes.uv.array,CL=g0.attributes.color.array;const tri=mw.userData.tri;
  const nq=P.length/18;const groups=g0.groups&&g0.groups.length?g0.groups.map(g=>[g.start/6,g.count/6,g.materialIndex]):[[0,nq,0]];
  let oP,oU,oC,oT;const oG=[],parts=[];let changed=false,run=-1,outQ=0;const FH=FLOOR_H;
  const quad=(ax,az,dx,dz,da,db,ya,yb,uA,vA,y0,cr,cg,cb,k)=>{const pA=[ax+dx*da,az+dz*da],pB=[ax+dx*db,az+dz*db];const ua=uA+da/.21/8,ub=uA+db/.21/8,va=vA+(ya-y0)/FH/8,vb=vA+(yb-y0)/FH/8;
    oP.push(pA[0],ya,pA[1],pB[0],ya,pB[1],pB[0],yb,pB[1], pA[0],ya,pA[1],pB[0],yb,pB[1],pA[0],yb,pA[1]);oU.push(ua,va,ub,va,ub,vb, ua,va,ub,vb,ua,vb);for(let v=0;v<6;v++)oC.push(cr,cg,cb);oT.push(k,k);};
  for(const [st,cnt,mi] of groups){
    const n0q=outQ;
    for(let q=st;q<st+cnt;q++){const o=q*18,ou=q*12;const k=tri[2*q];const pl=BRKP.get(k);let done=false;
      if(pl){const ax=P[o],y0=P[o+1],az=P[o+2],bx=P[o+3],bz=P[o+5];let y1=y0;for(let v=0;v<6;v++)y1=Math.max(y1,P[o+v*3+1]);
        const len=Math.hypot(bx-ax,bz-az);
        if(Math.abs(y0-.06)<.01&&len>.05&&(Math.abs(ax-bx)<1e-4||Math.abs(az-bz)<1e-4)){const dx=(bx-ax)/len,dz=(bz-az)/len;const nx=-dz,nz=dx;const s=nz<-.5?0:nx>.5?1:nz>.5?2:3;const S=pl.sides[s];
          if(S&&Math.abs((s===0||s===2?az:ax)-S.plane)<.02){if(run>=0){parts.push([run,q]);outQ+=q-run;run=-1;}const nw={P:[],U:[],C:[],T:[]};parts.push(nw);oP=nw.P;oU=nw.U;oC=nw.C;oT=nw.T;const ns=s===0||s===2;const ua=ns?ax:az,sg=ns?Math.sign(bx-ax):Math.sign(bz-az);const toD=u=>(u-ua)*sg;
            const uA=U[ou],vA=U[ou+1];const cr=CL[o],cg=CL[o+1],cb=CL[o+2];
            const vs=vA+[.1,.88,.1,.4][mi|0]/8;const rr=cr*.78,rg=cg*.76,rb=cb*.74;   // 벽 두께(속살): 창 없는 벽 무늬 자리, 조금 어둡게
            const P0=(d,y)=>[ax+dx*d,y,az+dz*d];
            const trap=(dA0,dB0,dA1,dB1,ya,yb)=>{if(dB0-dA0<.0015&&dB1-dA1<.0015)return;const V=[[dA0,ya],[dB0,ya],[dB1,yb],[dA0,ya],[dB1,yb],[dA1,yb]];
              for(const [d,y] of V){const p=P0(d,y);oP.push(p[0],p[1],p[2]);oU.push(uA+d/.21/8,vA+(y-y0)/FH/8);oC.push(cr,cg,cb);}oT.push(k,k);};
            const reveal=(d0,ya,d1,yb)=>{if(BRKV.noReveal)return;const p0=P0(d0,ya),p1=P0(d1,yb);const ix=-nx*BRKV.th,iz=-nz*BRKV.th;
              const V=[p0,[p0[0]+ix,p0[1],p0[2]+iz],[p1[0]+ix,p1[1],p1[2]+iz],p0,[p1[0]+ix,p1[1],p1[2]+iz],p1];for(const p of V){oP.push(p[0],p[1],p[2]);oU.push(uA+.05,vs);oC.push(rr,rg,rb);}oT.push(k,k);};
            let yc=y0;const flush=yt=>{if(yt-yc>1e-5)quad(ax,az,dx,dz,0,len,yc,yt,uA,vA,y0,cr,cg,cb,k);};
            let prevRow=null;
            for(const R of S.rows){if(R.y1<=y0+1e-6||R.y0>=y1-1e-6)continue;const ya=Math.max(y0,R.y0),yb=Math.min(y1,R.y1);flush(ya);
              const sp=R.sp.map(o=>{let A0=toD(o.a0),B0=toD(o.b0),A1=toD(o.a1),B1=toD(o.b1);if(sg<0){[A0,B0]=[B0,A0];[A1,B1]=[B1,A1];}return {A0,B0,A1,B1,bay:o.bay};}).sort((p,q)=>(p.A0+p.A1)-(q.A0+q.A1));
              let p0=0,p1=0;const cD=v=>Math.max(0,Math.min(len,v));
              for(const o of sp){const A0=cD(o.A0),A1=cD(o.A1),B0=cD(o.B0),B1=cD(o.B1);trap(p0,Math.max(p0,A0),p1,Math.max(p1,A1),ya,yb);
                if(A0>.004||A1>.004)reveal(A0,ya,A1,yb);if(B0<len-.004||B1<len-.004)reveal(B0,ya,B1,yb);
                // 떨어진 외벽 밑단: 아래 띠가 안 뚫린 자리는 가로로 드러난 벽 두께
                if(o.bay&&(!prevRow||Math.abs(prevRow.y1-R.y0)>1e-4||!prevRow.sp.some(q=>Math.max(toD(q.a0),toD(q.b0))>Math.min(A0,B0)&&Math.min(toD(q.a0),toD(q.b0))<Math.max(A0,B0))))reveal(Math.min(A0,B0),ya,Math.max(A0,B0),ya);
                p0=Math.max(p0,B0);p1=Math.max(p1,B1);}
              trap(p0,len,p1,len,ya,yb);yc=yb;prevRow=R;}
            flush(y1);done=true;changed=true;outQ+=nw.P.length/18;}}}
      if(!done&&run<0)run=q;}
    if(run>=0){parts.push([run,st+cnt]);outQ+=st+cnt-run;run=-1;}
    oG.push([n0q,outQ-n0q,mi]);}
  if(!changed)return false;
  const geo=brkJoin(T,parts,outQ,P,U,CL,tri,g0.attributes.normal&&g0.attributes.normal.array);
  if(g0.groups&&g0.groups.length)for(const [a,n,i] of oG)if(n)geo.addGroup(a*6,n*6,i);
  g0.dispose();mw.geometry=geo;mw.userData.tri=geo.userData.tri;return true;}
/* 지붕: 구멍 난 칸의 지붕판을 격자로 나눠 구멍 자리를 비운다 */
function brkRoofs(C){const mr=C&&C.r;if(!mr)return false;const T=V3.T;const g0=mr.geometry;const P=g0.attributes.position.array,U=g0.attributes.uv?g0.attributes.uv.array:null,CL=g0.attributes.color.array;const tri=mr.userData.tri;
  const nq=P.length/18;let oP,oU,oC,oT;const parts=[];let changed=false,run=-1,outQ=0;
  for(let q=0;q<nq;q++){const o=q*18,ou=q*12;const k=tri[2*q];const pl=BRKP.get(k);let done=false;
    if(pl&&pl.roof.length){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,ylo=1e9,yhi=-1e9;for(let v=0;v<6;v++){const X=P[o+v*3],Y=P[o+v*3+1],Z=P[o+v*3+2];x0=Math.min(x0,X);x1=Math.max(x1,X);z0=Math.min(z0,Z);z1=Math.max(z1,Z);ylo=Math.min(ylo,Y);yhi=Math.max(yhi,Y);}
      if(yhi-ylo<1e-4&&Math.abs(yhi-pl.top)<.012&&(x1-x0)*(z1-z0)>.004&&pl.roof.some(h=>h.x+h.R*1.2>x0&&h.x-h.R*1.2<x1&&h.z+h.R*1.2>z0&&h.z-h.R*1.2<z1)){if(run>=0){parts.push([run,q]);outQ+=q-run;run=-1;}const nw={P:[],U:[],C:[],T:[]};parts.push(nw);oP=nw.P;oU=nw.U;oC=nw.C;oT=nw.T;const y=yhi;const cs=pl.lite?.1:.07;const nx=Math.max(2,Math.round((x1-x0)/cs)),nz=Math.max(2,Math.round((z1-z0)/cs));const cw=(x1-x0)/nx,ch=(z1-z0)/nz;const cr=CL[o],cg=CL[o+1],cb=CL[o+2];
        const hole=(i,j)=>{const cx=x0+(i+.5)*cw,cz=z0+(j+.5)*ch;for(const h of pl.roof){const a=Math.atan2(cz-h.z,cx-h.x);const rr=h.R*(.78+v3Hash(h.seed,((a+3.2)*2|0)+7)*.4);if(Math.hypot(cx-h.x,cz-h.z)<rr)return true;}return false;};
        for(let j=0;j<nz;j++){let i=0;while(i<nx){if(hole(i,j)){i++;continue;}let e=i;while(e+1<nx&&!hole(e+1,j))e++;
            const a=x0+i*cw,b=x0+(e+1)*cw,za=z0+j*ch,zb=z0+(j+1)*ch;const V=[[a,y,za],[a,y,zb],[b,y,zb],[a,y,za],[b,y,zb],[b,y,za]];
            for(const p of V){oP.push(p[0],p[1],p[2]);oU.push(p[0]+p[1]*.7,p[2]+p[1]*.7);oC.push(cr,cg,cb);}oT.push(k,k);i=e+1;}}
        done=true;changed=true;outQ+=nw.P.length/18;}}
    if(!done&&run<0)run=q;}
  if(run>=0){parts.push([run,nq]);outQ+=nq-run;}
  if(!changed)return false;
  const geo=brkJoin(T,parts,outQ,P,U,CL,tri,g0.attributes.normal&&g0.attributes.normal.array);
  g0.dispose();mr.geometry=geo;mr.userData.tri=geo.userData.tri;return true;}
/* ---------- 실내·벽 두께·철근·부스러기 ---------- */
function brkInside(g){if(!BRKP.size||typeof cxMats!=='function')return;const m=cxMats(),G2=cxGeos();const H=v3Hash,FH=FLOOR_H,th=BRKV.th;
  const SL=[],CO=[],ED=[],IR=[],RB=[],HS=[],SP=[],SG=[];
  for(const P of BRKP.values()){const {k,x0,x1,z0,z1,top,nf,lite,x}=P;const anyS=P.sides.some(Boolean);
    const conc=BRK_CONC;const ksb=x.ks==='house'||x.ks==='villa'||x.ks==='shop';   // 벽돌·블록 벽은 붉은 속살
    const ecol=i=>ksb&&H(k,900+i)<.6?['#8e5b47','#9c6a54','#7c5244'][(H(k,910+i)*3)|0]:conc[(H(k,920+i)*4)|0];
    // 안쪽 어두운 벽(방 깊이 약 4 m)과 층 바닥판
    const ins=Math.min(.3,(x1-x0)*.3,(z1-z0)*.3);
    CO.push({x:(x0+x1)/2,y:(top+.06)/2,z:(z0+z1)/2,sx:Math.max(.05,x1-x0-2*ins),sy:top-.07,sz:Math.max(.05,z1-z0-2*ins),col:'#403b35',k,cy:.06});
    const roofBig=P.roof.find(h=>h.R>=.11);
    for(let i=1;i<nf;i++){const y=.06+i*FH-.011;const col=['#8a857c','#7f7a71','#938d83'][(H(k,700+i)*3)|0];
      if(roofBig&&i===nf-1){// 지붕을 뚫은 큰 폭발: 맨 위층 바닥판도 가운데가 뚫리고 조각이 매달린다
        const h=roofBig,R=h.R*.85;const pc=[[x0,Math.max(x0,h.x-R),z0,z1],[Math.min(x1,h.x+R),x1,z0,z1],[Math.max(x0,h.x-R),Math.min(x1,h.x+R),z0,Math.max(z0,h.z-R)],[Math.max(x0,h.x-R),Math.min(x1,h.x+R),Math.min(z1,h.z+R),z1]];
        for(const [a,b,c2,d] of pc)if(b-a>.01&&d-c2>.01)SL.push({x:(a+b)/2,y,z:(c2+d)/2,sx:b-a-.006,sy:.02,sz:d-c2-.006,col,k,cy:y-.01});
        for(let j=0;j<3;j++){const an=H(h.seed,800+j)*6.283;HS.push({x:h.x+Math.cos(an)*R*.75,y:y-.05,z:h.z+Math.sin(an)*R*.75,sx:R*.8,sy:.018,sz:R*.5,rx:(H(h.seed,810+j)-.5)*1.6,ry:an,rz:.5+H(h.seed,820+j)*.6,col,k,cy:y-.1});}
        continue;}
      SL.push({x:(x0+x1)/2,y,z:(z0+z1)/2,sx:x1-x0-.006,sy:.02,sz:z1-z0-.006,col,k,cy:y-.01});}
    if(!anyS&&!P.roof.length)continue;
    for(let s=0;s<4;s++){const S=P.sides[s];if(!S)continue;const ns=s===0||s===2;const nx=s===1?1:s===3?-1:0,nz=s===0?-1:s===2?1:0;
      const at=(u,o)=>ns?[u,S.plane+nz*o]:[S.plane+nx*o,u];const ry=ns?0:Math.PI/2;
      // 방 칸막이: 뚫린 면 안쪽을 방으로 나눈다(옆으로 들여다봐도 반대편 벽 창이 비치지 않게). 층마다 몇 군데는 문·트인 자리
      {const np=Math.max(2,Math.round((S.hi-S.lo)/.27));for(let j=1;j<np;j++){const u=S.lo+(S.hi-S.lo)*(j+(H(k*3+s,880+j)-.5)*.35)/np;const [px,pz]=at(u,-ins*.5-.005);
        for(let i=0;i<nf;i++){const y0=.06+i*FH;const op=H(k*3+s,890+j*13+i);const hh=op<.22?FH*.25:FH-.022;   // 22%는 문 위 상인방만
          SL.push({x:px,y:op<.22?y0+FH-.011-hh/2:y0+FH*.5-.011,z:pz,sx:ns?.012:ins+.01,sy:hh,sz:ns?ins+.01:.012,col:['#4a453e','#413c36','#524c44'][(H(k*3+s,900+i+j)*3)|0],k,cy:y0});}}}
      // 끊긴 가장자리에 걸린 콘크리트 덩이(벽 두께보다 튀어나와 가장자리를 거칠게)
      if(!lite)S.rows.forEach((R,ri)=>{for(const o of R.sp)for(const [u,sd] of [[(o.a0+o.a1)/2,1],[(o.b0+o.b1)/2,-1]]){if(u<=S.lo+.006||u>=S.hi-.006)continue;const hs=H(k*7+s,ri*31+(sd>0?1:2));if(hs<.55)continue;
          const sz=.006+H(k*7+s,ri*31+5)*.01;const [px,pz]=at(u+sd*sz*.3,-th*(.2+H(k,ri)*.8));ED.push({x:px,y:(R.y0+R.y1)/2+(H(k,ri*3)-.5)*(R.y1-R.y0),z:pz,sx:sz*1.3,sy:sz,sz:sz*1.1,rx:H(k,ri*5)*3,ry:H(k,ri*7)*3,rz:H(k,ri*9)*3,col:ecol(ri),k,cy:R.y0});}});
      // 구멍마다: 철근, 바닥 부스러기, 벽 밑 잔해
      for(const o of P.holes[s]){if(o.ap&&o.w<.09)continue;const seed=o.seed;
        if(!lite&&!o.ap){const nr=3+((H(seed,500)*4)|0)+(o.kg>=10?3:0);for(let i=0;i<nr;i++){const an=H(seed,510+i)*6.283;const [px,pz]=at(o.u+Math.cos(an)*o.w*.42,-.005);const l=.035+H(seed,520+i)*.07;
            IR.push({x:px,y:o.y+Math.sin(an)*o.h*.42,z:pz,sx:.0035,sy:l,sz:.0035,rx:ns?(H(seed,530+i)-.5)*1.2:0,ry,rz:an-Math.PI/2+(H(seed,540+i)-.5)*1.1,col:'#4a3a2e',k,cy:o.y-o.h/2});}}
        // 구멍 안쪽 바닥(그 층 바닥판 위)에 떨어진 부스러기
        const fy=.06+Math.max(0,Math.floor((o.y-.06)/FH))*FH+.004;if(fy<o.y+o.h/2&&!lite){const nd=3+((H(seed,600)*4)|0);for(let i=0;i<nd;i++){const [px,pz]=at(o.u+(H(seed,610+i)-.5)*o.w,-(.02+H(seed,620+i)*.1));const sz=.008+H(seed,630+i)*.018;
            RB.push({x:px,y:fy+sz*.3,z:pz,sx:sz*1.4,sy:sz*.6,sz:sz,rx:H(seed,640+i)*3,ry:H(seed,650+i)*6,col:conc[(H(seed,660+i)*4)|0],k,cy:fy});}}
        // 벽 밑 길에 쏟아진 조각
        const ng=o.ap?1:3+((H(seed,700)*3)|0)+(o.kg>=20?6:0);for(let i=0;i<ng;i++){const [px,pz]=at(o.u+(H(seed,710+i)-.5)*o.w*1.6,.03+H(seed,720+i)*.12*(o.kg>=20?2:1));const sz=.007+Math.pow(H(seed,730+i),2)*.022*(o.kg>=20?1.4:1);
          RB.push({x:px,y:sz*.3,z:pz,sx:sz*1.4,sy:sz*.6,sz:sz,rx:H(seed,740+i)*3,ry:H(seed,750+i)*6,col:conc[(H(seed,760+i)*4)|0]});}}
      // 떨어진 외벽: 드러난 바닥판 끝, 늘어진 바닥판, 철근, 길에 쌓인 외벽 더미
      for(const b of P.bays[s]){const seed=b.seed;const w=b.u1-b.u0;
        for(let i=b.fl+1;i<nf;i++){const y=.06+i*FH-.011;
          // 바닥판 끝 부서진 덩이
          const nchk=lite?1:2+((H(seed,i*7)*3)|0);for(let j=0;j<nchk;j++){const u=b.u0+w*H(seed,i*7+j+1);const [px,pz]=at(u,-.01);const sz=.012+H(seed,i*9+j)*.02;ED.push({x:px,y:y-.012,z:pz,sx:ns?sz*2:sz,sy:sz,sz:ns?sz:sz*2,col:ecol(i+j),k,cy:y-.02});}
          // 꺾여 길 쪽으로 늘어진 바닥판
          if(H(seed,i*13)<.4){const u=b.u0+w*(.2+H(seed,i*13+1)*.6),pl=w*(.2+H(seed,i*13+2)*.3),dep=.08+H(seed,i*13+3)*.08;const an=.35+H(seed,i*13+4)*.6;const [px,pz]=at(u,dep*.5*Math.cos(an)-.02);
            HS.push({x:px,y:y-dep*.5*Math.sin(an),z:pz,sx:ns?pl:dep,sy:.018,sz:ns?dep:pl,rx:ns?an*nz:0,rz:ns?0:-an*nx,col:['#8a857c','#7f7a71'][i%2],k,cy:y-dep});}
          // 바닥판 끝 철근
          if(!lite){const n=3+((H(seed,i*17)*3)|0);for(let j=0;j<n;j++){const u=b.u0+w*H(seed,i*17+j+1);const l=.025+H(seed,i*19+j)*.045;const [px,pz]=at(u,l*.4);
              IR.push({x:px,y:y-.01-l*.2,z:pz,sx:ns?.0035:l,sy:.0035,sz:ns?l:.0035,rx:ns?(H(seed,i*23+j)-.3)*.9*nz:0,rz:ns?0:-(H(seed,i*23+j)-.3)*.9*nx,col:'#4a3a2e',k,cy:y-.03});}}}
        // 길에 쌓인 외벽 더미
        const nr=lite?6:10+Math.round(w*30);for(let i=0;i<nr;i++){const [px,pz]=at(b.u0+H(seed,950+i)*w,.02+Math.pow(H(seed,960+i),1.4)*(.12+.025*(nf-b.fl)));const sz=.015+Math.pow(H(seed,970+i),2)*.05;
          RB.push({x:px,y:sz*.32,z:pz,sx:sz*1.5,sy:sz*.65,sz:sz*1.1,rx:H(seed,980+i)*3,ry:H(seed,990+i)*6,col:ecol(i)});}}}
    // 지붕 구멍 가장자리 부스러기·철근
    for(const h of P.roof){const n=lite?3:8;for(let i=0;i<n;i++){const an=i/n*6.283+H(h.seed,1000+i);const sz=.008+H(h.seed,1010+i)*.015;RB.push({x:h.x+Math.cos(an)*h.R*1.05,y:top+sz*.35,z:h.z+Math.sin(an)*h.R*1.05,sx:sz*1.4,sy:sz*.6,sz:sz,rx:H(h.seed,1020+i)*3,ry:H(h.seed,1030+i)*6,col:conc[i%4],k,cy:top-.02});}
      if(!lite)for(let i=0;i<4;i++){const an=H(h.seed,1040+i)*6.283;IR.push({x:h.x+Math.cos(an)*h.R*.9,y:top-.005,z:h.z+Math.sin(an)*h.R*.9,sx:.0035,sy:.05,sz:.0035,rx:(H(h.seed,1050+i)-.5)*1.8,ry:an,rz:(H(h.seed,1060+i)-.5)*1.8,col:'#4a3a2e',k,cy:top-.04});}
      // 구멍 아래 바닥(맨 위층 바닥판)에 떨어진 지붕 조각
      const fy=.06+Math.max(0,nf-1)*FH+.004;for(let i=0;i<(lite?2:5);i++){const sz=.015+H(h.seed,1070+i)*.025;RB.push({x:h.x+(H(h.seed,1080+i)-.5)*h.R,y:fy+sz*.3,z:h.z+(H(h.seed,1090+i)-.5)*h.R,sx:sz*1.5,sy:sz*.5,sz:sz,rx:H(h.seed,1100+i)*3,ry:H(h.seed,1110+i)*6,col:conc[(i+1)%4],k,cy:fy});}}}
  const I=BRKV.inst||cxInst;
  I(g,G2.box,m.paint,CO,{keyed:1,noShadow:1,noRecv:1});I(g,G2.box,m.paint,SL,{keyed:1,noRecv:1});I(g,G2.box,m.deb,ED,{keyed:1,noShadow:1});I(g,G2.box,m.paint,HS,{keyed:1});
  I(g,G2.box,m.iron,IR,{keyed:1,noShadow:1});I(g,G2.dode,m.deb,RB,{keyed:1});}
/* ---------- 연결 ---------- */
// 뚫린 자리에 걸린 장식은 거른다(우리 것은 거르지 않는다)
if(typeof cxInst==='function'){const f=cxInst;BRKV.inst=f;cxInst=function(g,geo,mat,L,opt){if(BRKP&&BRKP.size&&L&&L.length){const n=L.filter(it=>!(it.k!=null&&brkInCut(it.k,it.x,it.y,it.z)));if(n.length!==L.length)L=n;}return f.call(this,g,geo,mat,L,opt);};}
if(typeof v3BuildCity==='function'){const f=v3BuildCity;v3BuildCity=function(){BRKP=brkVOn()&&V3.T?brkPlanAll():new Map();const res=f.apply(this,arguments);
  if(BRKP.size){try{const C=V3.cityM;const a=brkWalls(C),b=brkRoofs(C);if((a||b)&&typeof v3CutPrep==='function')v3CutPrep();brkInside(V3.G.city);}catch(e){console.warn('brk view',e);}}
  return res;};}
/* 떨어지는 외벽: 그 폭·그 층부터 지붕까지 벽 조각이 길로 쏟아진다(07zw3-fall 조각 물리) */
function brkBayFx(r,c,b){if(!V3.on||!V3.T||typeof chkBreak!=='function')return;const X=G.map[r][c];if(!X||X.t!=='bldg')return;const FH=FLOOR_H;const [x0,x1,z0,z1]=brkFaceBox(r,c,X);
  const ns=b.s===0||b.s===2;const lo=ns?x0:z0,hi=ns?x1:z1;const base=ns?c:r;const u0=b.t0<=0?lo:Math.max(lo,base+b.t0),u1=b.t1>=1?hi:Math.min(hi,base+b.t1);
  const nx=b.s===1?1:b.s===3?-1:0,nz=b.s===0?-1:b.s===2?1:0;const plane=b.s===0?z0:b.s===1?x1:b.s===2?z1:x0;const top=.06+bldgH(X)*FH;
  const st=(typeof KSTY!=='undefined'&&KSTY[X.ks])||null;const col=st?st.c[(v3Hash(X.blk??key(r,c),7)*st.c.length)|0]:null;
  const w=u1-u0,nu=Math.max(1,Math.round(w/.18));let tot=0;
  for(let y=.06+(b.fl+.4)*FH;y<top&&tot<60;y+=FH)for(let i=0;i<nu&&tot<60;i++){const u=u0+(i+.5)*w/nu;const px=ns?u:plane+nx*.02,pz=ns?plane+nz*.02:u;const n=Math.max(3,Math.round(8*(LITE&&LITE.on?.5:1)));tot+=n;
    const sp=.25+Math.random()*.5;chkBreak(px,y,pz,ns?w/nu:.03,FH*.9,ns?.03:w/nu,nx*sp,-.1,nz*sp,col,null,n);}
  if(typeof falDust==='function')falDust((ns?(u0+u1)/2:plane)+nx*.15,.1,(ns?plane:(u0+u1)/2)+nz*.15,.6+w,6);
  V3.shake=Math.max(V3.shake||0,.06);if(typeof sndCrumble==='function')setTimeout(()=>{try{sndCrumble(c+.5,r+.5,Math.max(1,bldgH(X)-b.fl));}catch(e){}},250);}
FXH.bay=brkBayFx;
