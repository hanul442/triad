/* ===================== 에셋 모양 다듬기 3차: 남은 '상자·레고' 느낌 없애기 (2026-12-19) =====================
   한서 "모양 다듬는 거 에셋 전체적으로". #230(지상 차량)·#232(미사일·진지·구호소·기지)·#229(거점)·#161(거리 자동차)·#81(보병) 뒤에
   장면을 전수 조사(모든 메시를 형상 종류·면 수·flatShading으로 집계)해서 아직 날 선 상자·6각 기둥·면마다 한 색이던 것을 고친다.
     1) 항공기(휴이·아파치·수리온·전투기·정찰 드론·FPV): 단면 사이를 부드럽게 잇고(캣멀롬) 단면·둘레를 촘촘히, 면마다 한 색 → 매끈한 음영,
        상자 부품은 모서리를 깎고, 원통은 면을 늘린다. 셰이더로 외판 이음매·리벳 줄·얼룩·배기 그을음.
     2) 함정: 구축함(상자+4각 원뿔) → 뱃머리가 뾰족하고 옆으로 벌어진 선체, 경사진 스텔스 함교, 위상배열 레이더 판, 격자 돛대·레이더,
        타원 연돌, 각진 함포 포탑, 수직발사대, 구명정. 수송선 → 화물선 선체·선교 여러 층·창 띠·컨테이너·하역 크레인·구명정 달대.
        상륙정 → 위가 트인 배(선체 안이 보임)·뱃전 테·장갑 조타실·늑골 달린 램프. 흘수선 아래는 짙은 색, 녹물 자국.
     3) 거리 소품: 신호등(차양 달린 신호기·둥근 팔), 가로등(코브라형 등갓), 쓰레기 컨테이너(위가 넓은 통·바퀴·손잡이), 벤치(나무 살·주물 다리),
        생울타리(울퉁불퉁 잎 덩어리), 공원 나무·돌, 공원 가로등 등갓, 기둥 면 늘림.
     4) 건물 외벽 장식(07w: 실외기·발코니·홈통·셔터 등)과 다리·분수·보급소: 상자는 모서리를 깎고 원통은 면을 늘린다.
     5) 숲 나무·덤불: 면마다 한 색(각진 원뿔 장난감) → 이웃 면 법선을 평균한 부드러운 음영 + 잎 무늬 셰이더(면 수는 그대로).
   규칙·충돌·판정은 그대로(보이는 모양만). 끄기: RL3.off=1(다음 판부터). 저사양 모드면 면 수가 느는 것과 셰이더는 건너뛴다. */
const RL3={off:0};
function rl3Lo(){try{return typeof liteOn==='function'&&liteOn();}catch(e){return false;}}
function rl3On(){return !RL3.off&&!rl3Lo();}

/* ---------- 공통: 모서리 깎은 상자(44면) ----------
   면 6장은 안쪽으로 c만큼 줄인 사각형, 모서리 12개는 두 면 법선을 양 끝에 가진 띠(빛이 둥글게 꺾여 보임), 꼭짓점 8개는 세 면 법선 삼각형. */
const RL3_GC=new Map();
function rl3Geo(k,mk){let g=RL3_GC.get(k);if(!g){g=mk();g.userData.rl3=1;RL3_GC.set(k,g);}return g;}
function rl3Cham(w,h,d,c){return rl3Geo(`ch${w.toFixed(5)},${h.toFixed(5)},${d.toFixed(5)},${c.toFixed(5)}`,()=>{const T=V3.T;const H=[w/2,h/2,d/2];c=Math.min(c,H[0]*.45,H[1]*.45,H[2]*.45);
  const P=[],Nn=[];const pt=(s,a)=>{const v=[0,0,0];for(let k=0;k<3;k++)v[k]=k===a?s[k]*H[k]:s[k]*(H[k]-c);return v;};const nr=(s,a)=>{const v=[0,0,0];v[a]=s[a];return v;};
  const tri=(A,B,C)=>{const ab=[B[0][0]-A[0][0],B[0][1]-A[0][1],B[0][2]-A[0][2]],ac=[C[0][0]-A[0][0],C[0][1]-A[0][1],C[0][2]-A[0][2]];
    const cr=[ab[1]*ac[2]-ab[2]*ac[1],ab[2]*ac[0]-ab[0]*ac[2],ab[0]*ac[1]-ab[1]*ac[0]];const ce=[A[0][0]+B[0][0]+C[0][0],A[0][1]+B[0][1]+C[0][1],A[0][2]+B[0][2]+C[0][2]];
    if(cr[0]*ce[0]+cr[1]*ce[1]+cr[2]*ce[2]<0){const t=B;B=C;C=t;}for(const V of [A,B,C]){P.push(...V[0]);Nn.push(...V[1]);}};
  const quad=(A,B,C,D)=>{tri(A,B,C);tri(A,C,D);};const S=[-1,1];
  for(let a=0;a<3;a++){const b=(a+1)%3,e=(a+2)%3;for(const sa of S){const V=[];for(const [sb,se] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const s=[0,0,0];s[a]=sa;s[b]=sb;s[e]=se;V.push([pt(s,a),nr(s,a)]);}quad(...V);}}
  for(let a=0;a<3;a++){const b=(a+1)%3,e=(a+2)%3;for(const sa of S)for(const sb of S){const s0=[0,0,0],s1=[0,0,0];s0[a]=s1[a]=sa;s0[b]=s1[b]=sb;s0[e]=-1;s1[e]=1;
    quad([pt(s0,a),nr(s0,a)],[pt(s1,a),nr(s1,a)],[pt(s1,b),nr(s1,b)],[pt(s0,b),nr(s0,b)]);}}
  for(const sx of S)for(const sy of S)for(const sz of S){const s=[sx,sy,sz];tri([pt(s,0),nr(s,0)],[pt(s,1),nr(s,1)],[pt(s,2),nr(s,2)]);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(Nn,3));
  const uv=new Float32Array(P.length/3*2);g.setAttribute('uv',new T.BufferAttribute(uv,2));g.computeBoundingBox();g.computeBoundingSphere();return g;});}
/* 여러 형상을 하나로(위치·법선만). 변환은 미리 적용해 둔 형상 */
function rl3Merge(list){const T=V3.T;let n=0;const ps=list.map(g=>{let x=g.index?g.toNonIndexed():g;if(!x.attributes.normal)x.computeVertexNormals();return x;});
  for(const g of ps)n+=g.attributes.position.count;const P=new Float32Array(n*3),Nn=new Float32Array(n*3);let o=0;
  for(const g of ps){P.set(g.attributes.position.array,o);Nn.set(g.attributes.normal.array,o);o+=g.attributes.position.count*3;}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(Nn,3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2));
  g.computeBoundingBox();g.computeBoundingSphere();return g;}
/* 같은 자리 꼭짓점의 법선을 평균(면 수 그대로, 각진 면 → 부드러운 음영). 비인덱스 형상용 */
function rl3SmoothN(g,q){const p=g.attributes.position,n=g.attributes.normal;if(!p||!n)return g;q=q||1e4;const acc=new Map();const K=i=>`${Math.round(p.getX(i)*q)},${Math.round(p.getY(i)*q)},${Math.round(p.getZ(i)*q)}`;
  for(let i=0;i<p.count;i++){const k=K(i);let a=acc.get(k);if(!a)acc.set(k,a=[0,0,0]);a[0]+=n.getX(i);a[1]+=n.getY(i);a[2]+=n.getZ(i);}
  for(let i=0;i<p.count;i++){const a=acc.get(K(i));const l=Math.hypot(a[0],a[1],a[2])||1;n.setXYZ(i,a[0]/l,a[1]/l,a[2]/l);}n.needsUpdate=true;return g;}
/* 옆모습(x,y) 다각형을 두께 d로, 모서리를 깎아(bev) */
function rl3Ext(pts,d,bev){const T=V3.T;const s=new T.Shape();pts.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));s.closePath();bev=Math.min(bev||0,d*.3);
  const g=new T.ExtrudeGeometry(s,bev>0?{depth:d-2*bev,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelOffset:-bev,bevelSegments:2,curveSegments:8}:{depth:d,bevelEnabled:false});
  g.translate(0,0,-d/2+(bev>0?bev:0));g.computeVertexNormals();return g;}
function rl3Ext1(pts,d,bev){const T=V3.T;const s=new T.Shape();pts.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));s.closePath();bev=Math.min(bev,d*.3);
  const g=new T.ExtrudeGeometry(s,{depth:d-2*bev,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelOffset:-bev,bevelSegments:1});g.translate(0,0,-d/2+bev);g.computeVertexNormals();return g;}
const rl3Mx=(g,o)=>{if(o.rx)g.rotateX(o.rx);if(o.ry)g.rotateY(o.ry);if(o.rz)g.rotateZ(o.rz);if(o.s)g.scale(...o.s);g.translate(o.x||0,o.y||0,o.z||0);return g;};

/* ---------- 공통: 무른 상자 정리(모형 그룹) ----------
   k: 상자 가장 짧은 변 대비 깎는 비율, cmax: 깎는 최대 길이(모형 단위), seg: 원통 최소 둘레 면 수. 인스턴스 묶음의 단위 상자(1×1×1)는 비율로 깎는다 */
function rl3Soften(root,o){if(!root||!rl3On())return root;o=o||{};const k=o.k??.16,cmax=o.cmax??.012,seg=o.seg||12,T=V3.T;
  root.traverse(m=>{if(!m.isMesh||!m.geometry||m.userData.rl3keep)return;const ge=m.geometry;if(ge.userData.rl3||ge.userData.rl2)return;const p=ge.parameters||{};
    if(ge.type==='BoxGeometry'){if(!ge.boundingBox)ge.computeBoundingBox();const bb=ge.boundingBox;if(Math.abs(bb.max.x-bb.min.x-p.width)>1e-5||Math.abs(bb.max.y-bb.min.y-p.height)>1e-5||Math.abs(bb.max.z-bb.min.z-p.depth)>1e-5)return;
      const mn=Math.min(p.width,p.height,p.depth);const unit=m.isInstancedMesh&&p.width===1&&p.height===1&&p.depth===1;const c=unit?.05:Math.min(cmax,mn*k);if(c<=mn*.02)return;
      const off=[(bb.max.x+bb.min.x)/2,(bb.max.y+bb.min.y)/2,(bb.max.z+bb.min.z)/2];let g=rl3Cham(p.width,p.height,p.depth,c);
      if(Math.abs(off[0])+Math.abs(off[1])+Math.abs(off[2])>1e-6){g=g.clone();g.translate(...off);g.userData.rl3=1;}m.geometry=g;}
    else if(ge.type==='CylinderGeometry'){if(p.radialSegments>=seg)return;m.geometry=rl3Geo(`cy${p.radiusTop},${p.radiusBottom},${p.height},${seg},${p.heightSegments},${p.openEnded},${p.thetaStart},${p.thetaLength}`,()=>new T.CylinderGeometry(p.radiusTop,p.radiusBottom,p.height,seg,p.heightSegments,p.openEnded,p.thetaStart,p.thetaLength));
      if(!ge.boundingBox)ge.computeBoundingBox();const bb=ge.boundingBox;if(Math.abs(bb.max.y+bb.min.y)>1e-6&&Math.abs(bb.max.y-bb.min.y-p.height)<1e-6){const g=m.geometry.clone();g.translate(0,(bb.max.y+bb.min.y)/2,0);g.userData.rl3=1;m.geometry=g;}}
    else if(ge.type==='SphereGeometry'){if(p.widthSegments>=12)return;m.geometry=rl3Geo(`sp${p.radius},${p.phiStart},${p.phiLength},${p.thetaStart},${p.thetaLength}`,()=>new T.SphereGeometry(p.radius,14,10,p.phiStart,p.phiLength,p.thetaStart,p.thetaLength));}
    else if(ge.type==='ConeGeometry'){if(p.radialSegments>=seg||p.radialSegments<5)return;m.geometry=rl3Geo(`co${p.radius},${p.height},${seg},${p.openEnded}`,()=>new T.ConeGeometry(p.radius,p.height,seg,p.heightSegments,p.openEnded));}
    else return;
    const ms=Array.isArray(m.material)?m.material:[m.material];for(const x of ms)if(x&&x.flatShading){x.flatShading=false;x.needsUpdate=true;}});
  root.traverse(m=>{if(m.isMesh&&m.material&&!Array.isArray(m.material)&&m.material.flatShading&&!m.userData.rl3keep){m.material.flatShading=false;m.material.needsUpdate=true;}});
  return root;}

/* ---------- 공통: 표면 흔적 셰이더 ----------
   sc: 모형 좌표 → m 배율(항공기 틀 1, 장면 단위 12). 옵션: panel(외판 이음매 간격 m), rivet, boot(흘수선 높이 m, 그 아래 짙게), rust(녹물), leaf(잎 무늬), soot(배기 그을음 x 위치 m 이하)
   다른 훅(안개·전장의 안개 v3FowMat)은 그대로 이어 부른다 */
const RL3_GLSL=`
float rl3H(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float rl3N(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
  return mix(mix(mix(rl3H(i),rl3H(i+vec3(1,0,0)),f.x),mix(rl3H(i+vec3(0,1,0)),rl3H(i+vec3(1,1,0)),f.x),f.y),mix(mix(rl3H(i+vec3(0,0,1)),rl3H(i+vec3(1,0,1)),f.x),mix(rl3H(i+vec3(0,1,1)),rl3H(i+vec3(1,1,1)),f.x),f.y),f.z);}
float rl3L(float v,float per){float f=fract(v/per);float d=min(f,1.-f)*per;float w=fwidth(v)*.8+.0005;return 1.-smoothstep(w*.5,w*1.7,d);}`;
function rl3Wear(mat,o){if(!mat||mat.userData.rl3w||!rl3On())return mat;mat.userData.rl3w=1;o=o||{};const sc=(o.sc??1).toFixed(4);
  const f0=mat.onBeforeCompile,k0=mat.customProgramCacheKey;const key='rl3'+JSON.stringify(o);
  mat.onBeforeCompile=function(sh,r){if(f0)f0.call(this,sh,r);
    sh.vertexShader='varying vec3 vR3P;varying vec3 vR3N;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  {vec4 rp=vec4(transformed,1.);
  ${o.world?`#ifdef USE_INSTANCING
  rp=instanceMatrix*rp;
  #endif
  rp=modelMatrix*rp;`:''}
  vR3P=rp.xyz*${sc};vR3N=normalize(objectNormal);}`);
    let F=`{vec3 q=vR3P;float side=1.-smoothstep(.45,.8,abs(vR3N.y));
   float mt=rl3N(q*.55)*.6+rl3N(q*2.3)*.4;diffuseColor.rgb*=.93+.13*mt;`;
    if(o.panel)F+=`
   {float pl=rl3L(q.x+.37,${(+o.panel).toFixed(3)})*.8+rl3L(q.y+.21,${(o.panel*.62).toFixed(3)})*side*.55+rl3L(q.z+.13,${(o.panel*.8).toFixed(3)})*(1.-side)*.5;diffuseColor.rgb*=1.-.16*clamp(pl,0.,1.);}`;
    if(o.rivet)F+=`
   {vec2 rv=fract(vec2(q.x,q.y)/${(+o.rivet).toFixed(3)})-.5;float rd=length(rv);diffuseColor.rgb*=1.-.08*side*(1.-smoothstep(.08,.16,rd))*step(.5,fract(q.y/${(o.rivet*4).toFixed(3)}+.25));}`;
    if(o.soot!=null)F+=`
   diffuseColor.rgb*=1.-.45*smoothstep(${(+o.soot).toFixed(3)},${(o.soot-1.6).toFixed(3)},q.x)*smoothstep(.2,.8,rl3N(q*3.1+2.));`;
    if(o.boot!=null)F+=`
   {float bl=smoothstep(${(o.boot+.06).toFixed(3)},${(o.boot-.02).toFixed(3)},q.y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.12,.12),bl*.85);
    float bt=rl3L(q.y-${(o.boot+.35).toFixed(3)},1000.)*side;diffuseColor.rgb*=1.-.3*bt;}`;
    if(o.rust)F+=`
   {float rs=rl3N(vec3(q.x*5.,q.y*.22,q.z*5.));float rb=rl3N(q*1.3+5.);float run=side*smoothstep(.68,.86,rs)*smoothstep(.35,.7,rb);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.22,.15),run*${(+o.rust).toFixed(3)}*.6);}`;
    if(o.leaf)F+=`
   {float lv=rl3N(q*${(+o.leaf).toFixed(3)})*.55+rl3N(q*${(o.leaf*2.7).toFixed(3)})*.45;diffuseColor.rgb*=.72+.5*lv;float gap=smoothstep(.62,.8,rl3N(q*${(o.leaf*1.6).toFixed(3)}+7.));diffuseColor.rgb*=1.-.35*gap;
    #ifndef FILM_LO
    float ed=abs(dot(normalize(vNormal),normalize(vViewPosition)));float hl=rl3N(q*${(o.leaf*1.15).toFixed(3)}+3.)*.6+rl3N(q*${(o.leaf*2.6).toFixed(3)})*.4;if(hl>.42+ed*.75)discard;diffuseColor.rgb*=.8+.35*smoothstep(-.2,.9,vR3N.y);
    #endif
    }`;
    else F+=`
   {float st=rl3N(vec3(q.x*4.,q.y*.3,q.z*4.));diffuseColor.rgb*=1.-side*.1*smoothstep(.5,.85,st);diffuseColor.rgb*=1.+.05*smoothstep(.75,.98,vR3N.y);}`;
    F+='}';
    sh.fragmentShader='varying vec3 vR3P;varying vec3 vR3N;\n'+RL3_GLSL+'\n'+sh.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+F);};
  mat.customProgramCacheKey=function(){return (k0?k0.call(this):'')+key;};mat.needsUpdate=true;return mat;}

/* ===================== 1) 항공기 ===================== */
/* 단면 사이를 캣멀롬으로(이웃 단면 범위로 묶어 부풀지 않게) */
if(typeof acStAt==='function'){const _st=acStAt;acStAt=function(st,x){if(RL3.off||rl3Lo()||st.length<3)return _st(st,x);
  if(x>=st[0][0])return st[0];const n=st.length;if(x<=st[n-1][0])return st[n-1];
  for(let i=1;i<n;i++)if(x>=st[i][0]){const a=st[i-1],b=st[i],a0=st[i-2]||a,b1=st[i+1]||b;const span=a[0]-b[0];if(span<=1e-9)return b;const t=(a[0]-x)/span,t2=t*t,t3=t2*t;
    const out=[x];for(let j=1;j<a.length;j++){const p0=a0[j],p1=a[j],p2=b[j],p3=b1[j];let v=.5*(2*p1+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t2+(-p0+3*p1-3*p2+p3)*t3);
      const lo=Math.min(p1,p2),hi=Math.max(p1,p2);v=Math.min(hi,Math.max(lo,v));out.push(v);}return out;}
  return st[n-1];};}
/* 단면을 촘촘히(단면 사이 2개씩 더) + 둘레 면 2배 */
if(typeof acLoft==='function'){const _l=acLoft;acLoft=function(st,o){if(RL3.off||rl3Lo())return _l(st,o);o=Object.assign({},o||{});
  const xs=st.map(s=>s[0]);let lo=Math.min(...xs),hi=Math.max(...xs);if(o.x0!=null){hi=Math.min(hi,o.x0);lo=Math.max(lo,o.x1);}
  const set=new Set();for(const x of xs)if(x<=hi&&x>=lo)set.add(x);set.add(hi);set.add(lo);const base=[...set].sort((a,b)=>b-a);const dense=[];
  for(let i=0;i<base.length;i++){dense.push(base[i]);if(i<base.length-1)for(let k=1;k<=2;k++)dense.push(base[i]+(base[i+1]-base[i])*k/3);}
  const S=dense.map(x=>{const s=acStAt(st,x);return [x,s[1],s[2],s[3],s[4]];});
  const full=(o.a1??Math.PI*2)-(o.a0??0)>=6.28;o.seg=Math.max(full?24:6,Math.round((o.seg||14)*(full?2:1.6)));delete o.x0;delete o.x1;return _l(S,o);};}
if(typeof acRod==='function'){const _r=acRod;acRod=function(par,mat,a,b,r,seg){return _r(par,mat,a,b,r,RL3.off||rl3Lo()?seg:Math.max(seg||6,10));};}
if(typeof acMats==='function'){const _m=acMats;acMats=function(){const had=!!ACM.od;const M=_m.apply(this,arguments);if(had||RL3.off)return M;
  for(const k of ['od','ah','gray','dg','blk','metal','inside','glass','nozzle','war']){const m=M[k];if(!m)continue;if(!rl3Lo())m.flatShading=false;m.needsUpdate=true;}
  if(rl3On()){rl3Wear(M.od,{panel:1.15,rivet:.18,soot:-1.2});rl3Wear(M.ah,{panel:1.0,rivet:.16,soot:-1.6});rl3Wear(M.gray,{panel:1.4,rivet:.22,soot:-6.5});rl3Wear(M.dg,{panel:.12});rl3Wear(M.metal,{});rl3Wear(M.war,{panel:.5});}
  return M;};}
/* 틀을 처음 만들 때 한 번: 상자 모서리 깎기·원통 면 늘리기. 로터 날(얇은 판)·회전면은 그대로 */
function rl3TplW(f,key,sm){return function(){const was=!!ACM[key];const g=f.apply(this,arguments);
  if(!was&&!RL3.off){g.traverse(m=>{if(m.isMesh&&m.material&&(m.material===ACM.blade||m.material===ACM.disc||m.material===ACM.pdisc))m.userData.rl3keep=1;});rl3Soften(g,{k:.2,cmax:sm?.012:.08,seg:sm?10:14});}
  return g;};}
if(typeof acHueyTpl==='function')acHueyTpl=rl3TplW(acHueyTpl,'huey');
if(typeof acApacheTpl==='function')acApacheTpl=rl3TplW(acApacheTpl,'ah64');
if(typeof acJetTpl==='function')acJetTpl=rl3TplW(acJetTpl,'jet');
if(typeof acQuadTpl==='function')acQuadTpl=rl3TplW(acQuadTpl,'quad',1);
if(typeof acFpvTpl==='function')acFpvTpl=rl3TplW(acFpvTpl,'fpv',1);
if(typeof acSurionTpl==='function')acSurionTpl=rl3TplW(acSurionTpl,'kuh');

/* ===================== 2) 함정 ===================== */
function rl3NavM(){if(V3.rl3nav)return V3.rl3nav;const T=V3.T;const S=(c,r,m,o)=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:r??.7,metalness:m??.25},o||{}));
  const M={haze:S('#6f777c',.62,.3),haze2:S('#596167',.66,.3),deck:S('#474c4d',.92,.05),dark:S('#262829',.8,.3),black:S('#151617',.75,.2),glass:S('#1d272d',.2,.6),
    red:S('#7a2a22',.8,.1),hullC:S('#55594a',.82,.2),hullIn:S('#555a48',.9,.1,{side:2}),cont:['#8c3b2c','#2f5d7c','#c99a3a','#3f6b45','#7d7d78','#a5562c'].map(c=>S(c,.8,.25)),
    crane:S('#c9a23a',.6,.3),boat:S('#d87a2a',.6,.1),white:S('#d8d6cf',.6,.1)};
  if(rl3On()){rl3Wear(M.haze,{sc:12,panel:6,boot:.4,rust:.5});rl3Wear(M.haze2,{sc:12,panel:4.5,rust:.35});rl3Wear(M.hullC,{sc:12,panel:6.5,boot:.6,rust:.6});
    rl3Wear(M.hullIn,{sc:12,rust:.4});for(const c of M.cont)rl3Wear(c,{sc:12,panel:.6,rust:.35});rl3Wear(M.crane,{sc:12,rust:.6});}
  return V3.rl3nav=M;}
const rl3Mesh=(g,geo,mat,x,y,z,o)=>{const m=new V3.T.Mesh(geo,mat);m.position.set(x||0,y||0,z||0);if(o){if(o.rx)m.rotation.x=o.rx;if(o.ry)m.rotation.y=o.ry;if(o.rz)m.rotation.z=o.rz;}m.castShadow=true;m.receiveShadow=true;g.add(m);return m;};
/* 선체: x가 앞(+x 뱃머리). 단면 [x, 중심높이, 반높이, 반폭, 각진 정도]를 acLoft로 → 뱃머리가 -z로 오게 돌린다 */
function rl3Hull(st,seg){const g=acLoft(st,{seg:seg||28});g.rotateY(Math.PI/2);g.computeVertexNormals();return g;}
/* 갑판 윤곽(위에서 본 판): 단면 반폭을 따라 */
function rl3DeckGeo(st,yTop,k){const T=V3.T;const xs=[];const x0=st[0][0],x1=st[st.length-1][0];for(let i=0;i<=40;i++)xs.push(x0+(x1-x0)*i/40);
  const s=new T.Shape();xs.forEach((x,i)=>{const v=acStAt(st,x);const pt=[x,v[3]*k];i?s.lineTo(...pt):s.moveTo(...pt);});for(let i=xs.length-1;i>=0;i--){const v=acStAt(st,xs[i]);s.lineTo(xs[i],-v[3]*k);}
  const g=new T.ShapeGeometry(s);g.rotateX(Math.PI/2);g.rotateY(Math.PI/2);g.translate(0,yTop,0);return g;}
/* 정적 부품을 재질별로 한 메시로 합친다(그리기 수 줄이기) */
function rl3Bake(g){const T=V3.T;const by=new Map();g.updateMatrixWorld(true);const inv=new T.Matrix4().copy(g.matrixWorld).invert();
  for(const m of [...g.children]){if(!m.isMesh||m.userData.live)continue;const geo=m.geometry.clone();geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,m.matrixWorld));
    let L=by.get(m.material);if(!L)by.set(m.material,L=[]);L.push(geo);g.remove(m);}
  for(const [mat,L] of by){const o=new T.Mesh(rl3Merge(L),mat);o.castShadow=true;o.receiveShadow=true;g.add(o);}return g;}

/* 구축함(이지스함 꼴): 길이 약 8.3, 폭 .82 (예전 7+뱃머리와 같은 자리). 함포 자리 userData.guns는 예전과 같다 */
function rl3Destroyer(){const T=V3.T,M=rl3NavM();const g=new T.Group();
  const ST=[[4.85,.16,.16,.006,2],[4.55,.11,.2,.1,2.2],[3.9,.07,.22,.25,2.8],[3.0,.05,.22,.35,3.6],[2.0,.04,.22,.4,4.8],[0,.04,.22,.41,6],[-2.2,.04,.22,.41,6],[-3.2,.05,.21,.38,6],[-3.55,.06,.2,.36,7]];
  rl3Mesh(g,rl3Hull(ST,32),M.haze);
  rl3Mesh(g,rl3DeckGeo(ST,.252,.93),M.deck);
  // 함교·상부 구조물: 앞이 기운 스텔스 덩어리, 위에 함교 창 띠, 네 모서리에 위상배열 레이더 판
  const sup=(pts,d,x,y,z,m)=>rl3Mesh(g,rl3Ext(pts,d,.02).rotateY(Math.PI/2),m||M.haze,x,y,z);
  sup([[.85,0],[.55,.42],[.42,.6],[-.75,.6],[-.85,0]],.58,0,.25,-1.25);                                       // 앞 상부 구조물
  sup([[.4,0],[.22,.22],[-.4,.22],[-.45,0]],.46,0,.85,-1.45,M.haze2);                                          // 함교
  rl3Mesh(g,rl3Cham(.47,.045,.2,.01),M.glass,0,.98,-1.66,{rx:-.5});                                            // 함교 창
  for(const [sx,sz,ry] of [[1,-1,Math.PI*.25],[-1,-1,-Math.PI*.25]]){rl3Mesh(g,new T.CylinderGeometry(.11,.11,.015,8),M.haze2,sx*.25,.62,-1.82,{rx:Math.PI/2-.3,rz:sx*.45});}   // SPY 판(앞 둘)
  for(const sx of [1,-1])rl3Mesh(g,new T.CylinderGeometry(.11,.11,.015,8),M.haze2,sx*.26,.6,-.75,{rx:-Math.PI/2+.3,rz:-sx*.45});           // SPY 판(뒤 둘)
  sup([[1.1,0],[.95,.38],[-1.1,.38],[-1.2,0]],.54,0,.25,.9);                                                    // 뒤 상부 구조물(격납고)
  // 격자 돛대 + 활대 + 회전 레이더
  rl3Mesh(g,new T.CylinderGeometry(.03,.07,.95,6),M.haze2,0,1.3,-1.15);for(const s of [-1,1])rl3Mesh(g,new T.CylinderGeometry(.014,.02,.9,6),M.haze2,s*.09,1.25,-1.05,{rz:s*.12});
  rl3Mesh(g,new T.CylinderGeometry(.012,.012,.5,6),M.dark,0,1.55,-1.15,{rz:Math.PI/2});rl3Mesh(g,new T.CylinderGeometry(.008,.008,.38,6),M.dark,0,1.38,-1.15,{rz:Math.PI/2});
  rl3Mesh(g,rl3Cham(.2,.06,.04,.008),M.dark,0,1.72,-1.15);rl3Mesh(g,new T.CylinderGeometry(.006,.006,.35,5),M.dark,0,1.92,-1.15);
  // 타원 연돌(검은 꼭대기) 둘
  for(const z of [-.2,.8]){rl3Mesh(g,new T.CylinderGeometry(.12,.15,.42,16).scale(1,1,1.6),M.haze2,0,.83,z);rl3Mesh(g,new T.CylinderGeometry(.118,.12,.06,16).scale(1,1,1.6),M.black,0,1.07,z);}
  // 함포(각진 스텔스 포탑 + 포신) — 예전 자리 그대로(앞 둘, 뒤 둘), 포신은 해안(+x) 쪽
  g.userData.guns=[];for(const z of [-2.7,-2,2.2,2.9]){const t=new T.Group();t.position.set(0,.25,z);g.add(t);
    rl3Mesh(t,rl3Ext([[.17,0],[.1,.12],[-.14,.12],[-.18,0]],.26,.012),M.haze2,0,0,0);rl3Mesh(t,new T.CylinderGeometry(.13,.15,.03,16),M.haze,0,0,0);
    rl3Mesh(t,new T.CylinderGeometry(.016,.022,.42,10),M.dark,.36,.065,0,{rz:Math.PI/2});rl3Mesh(t,new T.CylinderGeometry(.03,.03,.05,10),M.haze2,.17,.065,0,{rz:Math.PI/2});
    g.userData.guns.push([.55,.31,z]);}
  // 수직발사대(앞·뒤 갑판의 칸 판), 구명 뗏목 통, 내화정
  for(const [z,n] of [[-2.35,6],[1.95,4]])for(let i=0;i<n;i++)rl3Mesh(g,rl3Cham(.13,.012,.1,.004),M.dark,((i%2)-.5)*.15,.258,z+((i>>1)-(n/4-.5))*.12);
  for(const s of [-1,1])for(let i=0;i<5;i++)rl3Mesh(g,new T.CylinderGeometry(.022,.022,.08,10),M.white,s*.36,.3,-.4+i*.11,{rx:Math.PI/2});
  for(const s of [-1,1]){const b=new T.Group();b.position.set(s*.31,.48,.35);g.add(b);rl3Mesh(b,acLoft([[.16,0,.03,.005,2],[.12,0,.04,.05,3],[-.12,0,.04,.055,4],[-.16,0,.035,.05,4]],{seg:12}).rotateY(Math.PI/2),M.boat);}
  // 함수 닻·계류 기둥
  for(const s of [-1,1])rl3Mesh(g,new T.CylinderGeometry(.018,.018,.03,10),M.dark,s*.12,.27,-3.6);
  rl3Bake(g);g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});return g;}

/* 수송선(화물선): 길이 약 9.3, 폭 1.4, 갑판 높이 .45 (예전 상자와 같은 자리). 뒤(+z)에 선교, 앞엔 화물창과 크레인 */
function rl3Transport(){const T=V3.T,M=rl3NavM();const g=new T.Group();
  const ST=[[4.7,.3,.22,.01,2],[4.45,.26,.27,.3,2.4],[3.8,.18,.33,.56,3.4],[2.8,.12,.36,.68,5],[0,.1,.36,.7,7],[-3.0,.1,.36,.7,7],[-3.9,.13,.33,.62,5],[-4.4,.18,.28,.5,4],[-4.55,.2,.26,.46,4]];
  rl3Mesh(g,rl3Hull(ST,32),M.hullC);rl3Mesh(g,rl3DeckGeo(ST,.452,.95),M.deck);
  rl3Mesh(g,rl3Ext([[.75,0],[.62,.18],[-.1,.18],[-.1,0]],1.0,.02).rotateY(Math.PI/2),M.hullC,0,.44,-3.85);     // 앞 갑판 단(선수루)
  // 선교: 층층이(창 띠), 날개, 연돌
  for(const [w,h,d,y] of [[1.25,.26,1.5,.58],[1.15,.24,1.25,.83],[1.05,.22,1.0,1.06]]){rl3Mesh(g,rl3Cham(w,h,d,.02),M.white,0,y,3.3);rl3Mesh(g,rl3Cham(w+.004,.05,d*.94,.006),M.glass,0,y+.04,3.3);}
  rl3Mesh(g,rl3Cham(1.5,.04,.32,.01),M.white,0,1.18,2.9);rl3Mesh(g,rl3Cham(1.4,.06,.3,.01),M.glass,0,1.12,2.86);
  rl3Mesh(g,new T.CylinderGeometry(.2,.26,.7,18).scale(1,1,1.3),M.white,0,1.45,3.7);rl3Mesh(g,new T.CylinderGeometry(.205,.21,.12,18).scale(1,1,1.3),M.red,0,1.62,3.7);rl3Mesh(g,new T.CylinderGeometry(.19,.2,.06,18).scale(1,1,1.3),M.black,0,1.81,3.7);
  rl3Mesh(g,new T.CylinderGeometry(.015,.02,.55,6),M.dark,0,1.5,3.05);
  // 화물창 덮개와 컨테이너 더미
  for(const z of [-2.8,-1.6,-.4,.8,2.0]){rl3Mesh(g,rl3Cham(1.05,.07,1.0,.015),M.haze2,0,.49,z);
    const R=mulberry(Math.round(z*10)+50);const rows=1+Math.floor(R()*2.2);for(let rr=0;rr<rows;rr++)for(let c=-1;c<=1;c++){if(R()<.18)continue;rl3Mesh(g,rl3Cham(.2,.2,.48,.012),M.cont[Math.floor(R()*M.cont.length)],c*.33,.63+rr*.205,z+(R()<.5?-.24:.24));}}
  // 하역 크레인 셋(기둥 + 비스듬한 붐)
  for(const z of [-2.2,-.95,1.4]){rl3Mesh(g,new T.CylinderGeometry(.06,.08,.5,12),M.crane,.5,.7,z);rl3Mesh(g,rl3Cham(.18,.14,.18,.02),M.crane,.5,.98,z);
    rl3Mesh(g,new T.CylinderGeometry(.025,.035,1.3,8),M.crane,.12,1.2,z,{rz:Math.PI/2-.35});}
  // 상륙정 달대(예전 검은 상자 자리): 달대 팔 + 매달린 상륙정
  for(const z of [-3,-1,1])for(const s of [-1,1]){rl3Mesh(g,new T.CylinderGeometry(.015,.015,.32,6),M.dark,s*.66,.62,z,{rz:-s*.5});
    rl3Mesh(g,acLoft([[.22,0,.06,.06,4],[-.2,0,.07,.08,4],[-.24,0,.06,.07,3]],{seg:12}).rotateY(Math.PI/2),M.hullC,s*.8,.52,z);}
  rl3Bake(g);g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});return g;}

/* 상륙정(LCVP/LCM): 앞(+x)에 경첩 램프. 위가 트인 배(안쪽 바닥이 보임), 뱃전 테, 뒤에 장갑 조타실 */
function rl3Boat(b,M0){const T=V3.T,M=rl3NavM();const g=new T.Group();const big=b.k==='lcm';const L=big?1.15:.72,W=big?.42:.28,H=big?.15:.12;
  const hw=W/2,hl=L/2;const ST=[[hl,H*.45,H*.62,hw*.98,7],[hl*.6,H*.45,H*.64,hw,6],[-hl*.5,H*.45,H*.64,hw,6],[-hl*.9,H*.46,H*.6,hw*.92,4],[-hl,H*.48,H*.55,hw*.82,3]];
  const a0=Math.PI/2+.42,a1=Math.PI/2-.42+Math.PI*2;
  const hullG=acLoft(ST,{seg:22,a0,a1});const hull=rl3Mesh(g,hullG,M.hullIn,0,-.03,0);
  rl3Mesh(g,rl3Cham(L*.92,.008,W*.82,.003),M.dark,-.02,H*.18-.03,0);                                           // 안쪽 바닥
  for(const s of [-1,1])rl3Mesh(g,new T.CylinderGeometry(.008,.008,L*.97,8),M.hullC,-.01,H*1.05-.03,s*hw*.92,{rz:Math.PI/2});   // 뱃전 테
  rl3Mesh(g,rl3Cham(.012,H*1.02,W*.84,.004),M.hullC,-hl+.004,H*.47-.03,0);                                    // 고물 판
  rl3Mesh(g,rl3Cham(.1,.09,W*.55,.012),M.hullC,-hl+.08,H+.015,0);rl3Mesh(g,rl3Cham(.012,.03,W*.4,.004),M.glass,-hl+.135,H+.05,0);   // 조타실·창
  if(!big)for(const s of [-1,1])rl3Mesh(g,new T.CylinderGeometry(.004,.004,.05,6),M.dark,-hl+.1,H+.08,s*W*.18);   // 기관총 거치대
  const ramp=new T.Group();ramp.position.set(hl,-.03,0);rl3Mesh(ramp,rl3Cham(.025,H+.02,W*.98,.006),M.hullC,0,(H+.02)/2,0).userData.live=1;
  for(const z of [-.3,0,.3])rl3Mesh(ramp,rl3Cham(.012,H,.014,.003),M.hullC,.016,(H+.02)/2,z*W).userData.live=1;
  rl3Mesh(ramp,new T.CylinderGeometry(.01,.01,W*.98,8),M.dark,0,.006,0,{rx:Math.PI/2}).userData.live=1;g.add(ramp);
  if(big){const tk=new T.Group();tk.position.set(0,H*.18-.02,0);g.add(tk);const tm=b.t==='tank'||b.t==='ifv'?M0.man:M0.ship;
    rl3Mesh(tk,rl3Cham(.5,.08,.24,.015),tm,0,.06,0);rl3Mesh(tk,rl3Cham(.22,.06,.16,.015),tm,-.02,.13,0);rl3Mesh(tk,new T.CylinderGeometry(.008,.01,.28,8),M.dark,.2,.13,0,{rz:Math.PI/2});
    for(const s of [-1,1])rl3Mesh(tk,rl3Cham(.52,.05,.05,.012),M.dark,0,.025,s*.1);}
  else{const hm=M0.man;for(let i=0;i<8;i++){const x=-L*.3+(i%4)*L*.18,z=((i/4|0)-.5)*W*.4;rl3Mesh(g,new T.SphereGeometry(.022,10,8),hm,x,H+.0,z);rl3Mesh(g,new T.CylinderGeometry(.016,.02,.05,8),hm,x,H-.04,z);}}
  const wk=new T.Mesh(new T.PlaneGeometry(L*.9,W*.7),M0.wake);wk.rotation.x=-Math.PI/2;wk.position.set(-L*.85,.005,0);g.add(wk);
  g.traverse(o=>{if(o.isMesh&&o!==wk){o.castShadow=true;o.receiveShadow=true;}});g.userData={ramp,wk,ph:b.id*1.7};return g;}
if(typeof v3Destroyer==='function'){const _d=v3Destroyer;v3Destroyer=function(M){if(!rl3On())return _d.apply(this,arguments);try{return rl3Destroyer();}catch(e){console.warn('rl3Destroyer',e);return _d.apply(this,arguments);}};}
if(typeof v3Transport==='function'){const _t=v3Transport;v3Transport=function(M){if(!rl3On())return _t.apply(this,arguments);try{return rl3Transport();}catch(e){console.warn('rl3Transport',e);return _t.apply(this,arguments);}};}
if(typeof v3Boat==='function'){const _b=v3Boat;v3Boat=function(b,M){if(!rl3On())return _b.apply(this,arguments);try{return rl3Boat(b,M);}catch(e){console.warn('rl3Boat',e);return _b.apply(this,arguments);}};}

/* ===================== 3) 거리 소품 ===================== */
const RL3P={on:0};
function rl3PropGeos(){if(V3.rl3pg)return V3.rl3pg;const T=V3.T,m=MU;const G3={};
  // 신호기: 모서리 깎은 함(앞뒤로 얇아 불빛이 비침) + 등마다 차양(반원 띠) 앞뒤
  {const L=[rl3Cham(.36*m,1.15*m,.24*m,.05*m).clone()];
    const hood=()=>{const c=new T.CylinderGeometry(.15*m,.15*m,.13*m,5,1,true,-Math.PI/2,Math.PI);c.rotateX(Math.PI/2);const f=c.clone();const ix=f.index.array;for(let i=0;i<ix.length;i+=3){const t=ix[i+1];ix[i+1]=ix[i+2];ix[i+2]=t;}const nn=f.attributes.normal;for(let i=0;i<nn.count;i++)nn.setXYZ(i,-nn.getX(i),-nn.getY(i),-nn.getZ(i));return [c,f];};
    for(const y of [-.35,-.05,.25])for(const s of [1,-1]){if(s<0&&y!==.25)continue;for(const v of hood()){v.translate(0,y*m+.02*m,s*.165*m);L.push(v);}}
    L.push(rl3Cham(.06*m,.3*m,.06*m,.02*m).clone().translate(0,.72*m,0));G3.sig=rl3Merge(L);}
  G3.arm=new T.CylinderGeometry(.06*m,.075*m,4.4*m,10).rotateZ(Math.PI/2);
  G3.pole=(rt,rb,h)=>rl3Geo(`pp${rt},${rb},${h}`,()=>{const L=[new T.CylinderGeometry(rt,rb,h,10,1,true),new T.CylinderGeometry(rb*1.7,rb*1.9,.35*m,10,1,true).translate(0,-h/2+.175*m,0),new T.CylinderGeometry(rb*1.25,rb*1.7,.15*m,10,1,true).translate(0,-h/2+.42*m,0),new T.CircleGeometry(rt,10).rotateX(-Math.PI/2).translate(0,h/2,0)];return rl3Merge(L);});
  // 코브라형 가로등 머리: 휘어진 팔 + 납작한 등갓(구를 눌러) + 아래 유리
  {const L=[];const P=[[0,0,0],[.25,.06,0],[.5,.09,0],[.75,.08,0]];for(let i=0;i<P.length-1;i++){const a=new T.Vector3(...P[i]).multiplyScalar(m),b=new T.Vector3(...P[i+1]).multiplyScalar(m);const c=new T.CylinderGeometry(.05*m,.055*m,a.distanceTo(b)+.02*m,6,1,true);
      const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize());c.applyQuaternion(q);c.translate(...a.clone().add(b).multiplyScalar(.5).toArray());L.push(c);}
    L.push(new T.SphereGeometry(1,12,6).scale(.42*m,.11*m,.19*m).translate(1.05*m,.1*m,0));
    G3.lampHead=rl3Merge(L);}
  // 쓰레기 컨테이너: 위가 조금 넓은 통 + 윗 테 + 옆 들개 주머니 + 바퀴 넷
  {const L=[rl3Ext1([[-.47*m,-.7*m],[.47*m,-.7*m],[.53*m,.62*m],[-.53*m,.62*m]],1.9*m,.04*m)];
    L.push(rl3Cham(1.12*m,.08*m,1.98*m,.03*m).clone().translate(0,.62*m,0));for(const s of [-1,1])for(const z of [-.5,.5])L.push(rl3Cham(.1*m,.12*m,.36*m,.02*m).clone().translate(s*.53*m,.25*m,z*m));
    for(const sx of [-1,1])for(const sz of [-1,1])L.push(new T.CylinderGeometry(.09*m,.09*m,.07*m,6).rotateX(Math.PI/2).translate(sx*.35*m,-.72*m,sz*.75*m));
    G3.bin=rl3Merge(L);}
  G3.lid=rl3Cham(1.1*m,.1*m,2.0*m,.035*m);
  // 생울타리: 잘게 나눈 상자를 울퉁불퉁 부풀린다(법선은 매끈하게)
  {const g=new T.BoxGeometry(12*m,1*m,.9*m,16,3,2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const n=1+.13*Math.sin(x*190+y*80)+.1*Math.cos(z*230-x*120)+.07*Math.sin(x*410+z*300);const yy=y>0?y*(n*1.04):y;p.setXYZ(i,x,yy,z*(y>-.3*m?n:1));}
    g.computeVertexNormals();G3.hedge=g;}
  // 벤치: 나무 살 셋(앉는 자리) + 등받이 살 둘 + 주물 다리 둘(같은 나무 재질 한 덩어리, 다리는 짙게 보이도록 얇게)
  {const L=[];for(const z of [-.18,-.04,.1])L.push(rl3Cham(1.8*m,.05*m,.12*m,.015*m).clone().translate(0,.2*m,z*m));
    for(const y of [.4,.55])L.push(rl3Cham(1.8*m,.1*m,.04*m,.015*m).clone().rotateX(-.25).translate(0,y*m,.26*m));
    for(const s of [-1,1]){L.push(rl3Ext([[-.25,-.25],[-.18,-.25],[-.05,.17],[.12,.17],[.22,-.25],[.28,-.25],[.18,.22],[.3,.6],[.25,.61],[.13,.25],[-.12,.25]].map(([a,b])=>[a*m,b*m]),.05*m,.008*m).rotateY(Math.PI/2).translate(s*.78*m,0,0));}
    G3.bench=rl3Merge(L);}
  // 공원 나무 수관: 둥근 덩어리 다섯(잘게 나눈 20면체를 부풀려), 법선 매끈
  {const R=mulberry(41);const L=[];for(let i=0;i<5;i++){const s=(.8+R()*.6)*MU*2.1;const g=new T.IcosahedronGeometry(s,1);const p=g.attributes.position;const sd=R()*9;
      for(let j=0;j<p.count;j++){const x=p.getX(j),y=p.getY(j),z=p.getZ(j);const n=1+.16*Math.sin(x*90+sd)+.13*Math.cos(z*110-sd)+.1*Math.sin(y*130+sd*2);p.setXYZ(j,x*n,y*n*.85,z*n);}
      g.translate((R()-.5)*2.4*MU,7*MU+R()*2.2*MU,(R()-.5)*2.4*MU);L.push(g);}
    G3.leaf=rl3SmoothN(rl3Merge(L),2e5);}
  G3.trunk=(()=>{const L=[new T.CylinderGeometry(.16*m,.26*m,7*m,9),new T.CylinderGeometry(.26*m,.42*m,.5*m,9).translate(0,-3.25*m,0)];for(const [a,h] of [[.4,2.2],[2.6,2.8],[4.5,1.9]])L.push(new T.CylinderGeometry(.05*m,.09*m,1.8*m,6).rotateZ(.75).rotateY(a).translate(Math.cos(a)*.45*m,h*m,-Math.sin(a)*.45*m));return rl3Merge(L);})();
  G3.stone=(()=>{const g=new T.IcosahedronGeometry(1,1);const p=g.attributes.position;for(let j=0;j<p.count;j++){const x=p.getX(j),y=p.getY(j),z=p.getZ(j);const n=1+.18*Math.sin(x*5.1+1)+.14*Math.cos(z*4.3+y*3)+.1*Math.sin(y*7.7);p.setXYZ(j,x*n,y*n*.75,z*n);}g.computeVertexNormals();return g;})();
  G3.plampHead=rl3Merge([new T.CylinderGeometry(.05*m,.05*m,.2*m,8).translate(0,2.1*m,0),new T.SphereGeometry(.22*m,14,10).scale(1,1.25,1).translate(0,2.42*m,0),new T.CylinderGeometry(.04*m,.3*m,.16*m,14).translate(0,2.72*m,0)]);
  G3.lit=new T.SphereGeometry(.17*m,12,8);
  return V3.rl3pg=G3;}
if(typeof v3Inst==='function'){const _i=v3Inst;v3Inst=function(g,geo,mat,list,opt){if(!RL3P.on||!list||!list.length||!rl3On()||!geo)return _i(g,geo,mat,list,opt);
  try{const pm=V3.pm,m=MU,P=rl3PropGeos(),p=geo.parameters||{},ty=geo.type;const near=(a,b)=>Math.abs(a-b)<1e-6;
    if(pm&&mat===pm.sig&&ty==='BoxGeometry'&&near(p.height,1.2*m))return _i(g,P.sig,mat,list,opt);
    if(pm&&mat===pm.pole&&ty==='BoxGeometry'&&near(p.width,4.4*m))return _i(g,P.arm,mat,list,opt);
    if(pm&&mat===pm.pole&&ty==='BoxGeometry'&&near(p.width,1.2*m))return _i(g,P.lampHead,mat,list,opt);
    if(pm&&mat===pm.pole&&ty==='CylinderGeometry'){const r=_i(g,P.pole(p.radiusTop,p.radiusBottom,p.height),mat,list,opt);
      if(near(p.height,4*m))_i(g,P.plampHead,mat,list.map(it=>Object.assign({},it,{y:(it.y||0)})),{noShadow:1});return r;}
    if(pm&&mat===pm.bin&&ty==='BoxGeometry')return _i(g,P.bin,mat,list,opt);
    if(pm&&mat===pm.sig&&ty==='BoxGeometry'&&near(p.width,1.1*m))return _i(g,P.lid,mat,list,opt);
    if(pm&&mat===pm.hedge&&ty==='BoxGeometry'){if(mat.flatShading){mat.flatShading=false;mat.needsUpdate=true;rl3Wear(mat,{world:1,sc:12,leaf:9});}return _i(g,P.hedge,mat,list,opt);}
    if(pm&&mat===pm.wood&&ty==='BoxGeometry')return _i(g,P.bench,mat,list,opt);
    if(pm&&mat===pm.bark&&ty==='CylinderGeometry')return _i(g,P.trunk,mat,list,opt);
    if(pm&&mat===pm.leaf&&geo===V3.leafG){if(mat.flatShading){mat.flatShading=false;mat.needsUpdate=true;rl3Wear(mat,{world:1,sc:12,leaf:7});}return _i(g,P.leaf,mat,list,opt);}
    if(pm&&mat===pm.stone&&ty==='DodecahedronGeometry'){if(mat.flatShading){mat.flatShading=false;mat.needsUpdate=true;}return _i(g,P.stone,mat,list,opt);}
    if(ty==='SphereGeometry'&&mat===V3.litM)return _i(g,P.lit,mat,list,opt);
  }catch(e){console.warn('rl3 prop',e);}
  return _i(g,geo,mat,list,opt);};}
if(typeof v3BuildProps==='function'){const _b=v3BuildProps;v3BuildProps=function(){RL3P.on=1;try{const pm=v3PropMats();if(rl3On()&&!pm._rl3){pm._rl3=1;for(const k of ['pole','bin','sig'])rl3Wear(pm[k],{world:1,sc:12,rust:k==='bin'?.5:.25});rl3Wear(pm.wood,{world:1,sc:12});}
  return _b.apply(this,arguments);}finally{RL3P.on=0;}};}

/* ===================== 4) 외벽 장식·다리·분수·보급소 ===================== */
if(typeof cxGeos==='function'){const _g=cxGeos;cxGeos=function(){const had=!!CX.g;const G3=_g.apply(this,arguments);if(had||!rl3On())return G3;
  G3.cyl=new V3.T.CylinderGeometry(.5,.5,1,8);return G3;};}   // 상자(실외기·발코니 등 수천 개)는 멀리서 보는 작은 것이라 그대로: 깎으면 도시 삼각형이 두 배가 된다
if(typeof brvBuild==='function'){const _b=brvBuild;brvBuild=function(){const r=_b.apply(this,arguments);try{if(V3.brG)rl3Soften(V3.brG,{k:.16,cmax:.01});}catch(e){}return r;};}
if(typeof wBuildFountains==='function'){const _f=wBuildFountains;wBuildFountains=function(g){const n0=g&&g.children?g.children.length:0;const r=_f.apply(this,arguments);try{if(g&&rl3On()){const T=V3.T;const tmp=new T.Group();for(const o of g.children.slice(n0))tmp.children.push(o);rl3Soften(tmp,{cmax:.01,seg:28});tmp.children.length=0;}}catch(e){}return r;};}
if(typeof v3DepotMesh==='function'){const _d=v3DepotMesh;v3DepotMesh=function(){return rl3Soften(_d.apply(this,arguments),{cmax:.008});};}

/* ===================== 5) 숲 나무·덤불 ===================== */
if(typeof natGeos==='function'){const _g=natGeos;natGeos=function(){const had=!!NAT.geo;const G3=_g.apply(this,arguments);if(had||RL3.off)return G3;
  for(const k in G3){const g=G3[k];if(g&&g.attributes&&!g.index)rl3SmoothN(g,4e4);}return G3;};}
if(typeof natMats==='function'){const _m=natMats;natMats=function(){const had=!!NAT.mat;const M=_m.apply(this,arguments);if(had||RL3.off)return M;
  for(const k of ['tree','bush','far']){const m=M[k];if(m&&m.flatShading){m.flatShading=false;m.needsUpdate=true;}}
  if(rl3On()){rl3Wear(M.tree,{world:1,sc:12,leaf:6});rl3Wear(M.bush,{world:1,sc:12,leaf:8});}return M;};}

/* ===================== 1b) 의무후송·보급 헬기(07zzg-airlift, #233): 블랙호크·Mi-8·치누크·매단 짐 ===================== */
if(typeof alMats==='function'){const _m=alMats;alMats=function(){const had=!!ACM.alw;const M=_m.apply(this,arguments);if(had||RL3.off)return M;
  for(const k of ['alw','alr','hawk','ch47','mi8','net','crate','blad','strap','litter']){const m=M[k];if(m&&!rl3Lo()){m.flatShading=false;m.needsUpdate=true;}}
  if(rl3On()){rl3Wear(M.hawk,{panel:1.05,rivet:.17,soot:-1.4});rl3Wear(M.ch47,{panel:1.2,rivet:.18});rl3Wear(M.mi8,{panel:1.1,rivet:.17,soot:-1.5});rl3Wear(M.crate,{});}
  return M;};}
if(typeof alHawkTpl==='function')alHawkTpl=rl3TplW(alHawkTpl,'hawk60');
if(typeof alMi8Tpl==='function')alMi8Tpl=rl3TplW(alMi8Tpl,'mi8t');
if(typeof alChinookTpl==='function')alChinookTpl=rl3TplW(alChinookTpl,'ch47t');
if(typeof alSlingTpl==='function')alSlingTpl=rl3TplW(alSlingTpl,'slng',1);
