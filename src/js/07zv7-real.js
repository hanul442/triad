/* ===================== 차량 모습: '레고' 느낌 없애기 (2026-12-19) =====================
   한서 "차량 모습이 너무 레고 같고 이런 느낌 나는 거 다 없애고 발전시켜줘".
   레고처럼 보이던 까닭: 모든 부품이 날이 선 상자였고(모서리가 칼같이 각짐), 면마다 한 가지 밝기로 칠해졌고(flatShading),
   원통이 8각이라 바퀴·포신이 연필처럼 각졌고, 철판 이음매·용접선·칠 벗겨짐 같은 실제 쇠의 흔적이 없었다.
   여기서 vxKit(07zv-vehicles, 모든 지상 차량 모형이 쓰는 도구)를 감싸서:
     1) 큰 상자는 모서리를 둥글게 깎은 상자로(실제 장갑판 모서리·주조 포탑처럼 빛이 모서리에서 부드럽게 꺾임)
     2) 옆모습·위모습 다각형(차체·쐐기 포탑)도 모서리를 깎는다(extrude bevel)
     3) 원통은 크기에 맞게 면을 늘리고(포신 12각, 바퀴 20각), 타이어는 어깨가 둥근 실제 타이어 단면으로
     4) 재질은 부드러운 음영(곡면이 매끈하게 보임)
     5) 셰이더: 철판 이음매·용접선, 모서리 칠 벗겨짐(금속이 드러남), 빗물 얼룩, 주조·압연 강판의 잔 요철(범프)
   규칙·충돌은 그대로(보이는 모양만). 끄기: VX7.off=1(다음 판부터 새로 만드는 차량 모형). */
const VX7={off:0,minDim:.14,seg:{barrel:10,wheel:18,big:14}};
function vx7Lo(){try{return typeof liteOn==='function'&&liteOn();}catch(e){return false;}}
/* 모서리가 둥근 상자(치수는 장면 단위). r = 둥근 반지름. 면을 3×3으로 나눠 모서리 띠를 만든 뒤 띠의 바깥 꼭짓점을 둥글게 민다 */
function vx7RBox(w,h,d,r){const T=V3.T;const g=new T.BoxGeometry(1,1,1,3,3,3);const p=g.attributes.position,nn=g.attributes.normal;const H=[w/2,h/2,d/2];
  const v=[0,0,0],c=[0,0,0];
  for(let i=0;i<p.count;i++){v[0]=p.getX(i);v[1]=p.getY(i);v[2]=p.getZ(i);
    for(let a=0;a<3;a++){const s=Math.sign(v[a]),q=Math.abs(v[a]);v[a]=s*(q>.4?H[a]:Math.max(0,H[a]-r));}
    let dx=0,dy=0,dz=0;for(let a=0;a<3;a++){const inn=Math.max(0,H[a]-r);c[a]=Math.max(-inn,Math.min(inn,v[a]));}
    dx=v[0]-c[0];dy=v[1]-c[1];dz=v[2]-c[2];const L=Math.hypot(dx,dy,dz);
    if(L>1e-7){const k=r/L;p.setXYZ(i,c[0]+dx*k,c[1]+dy*k,c[2]+dz*k);nn.setXYZ(i,dx/L,dy/L,dz/L);}else p.setXYZ(i,v[0],v[1],v[2]);}
  p.needsUpdate=true;nn.needsUpdate=true;return g;}
/* 다각형 기둥(옆모습/위모습)에 모서리 깎기. pts는 장면 단위, w = 두께 */
function vx7Shape(pts,flipY){const T=V3.T;const s=new T.Shape();pts.forEach(([a,b],i)=>{const y=flipY?-b:b;i?s.lineTo(a,y):s.moveTo(a,y);});s.closePath();return s;}
function vx7Ext(pts,w,flipY){const T=V3.T;let mn=1e9;{let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const [a,b] of pts){x0=Math.min(x0,a);x1=Math.max(x1,a);y0=Math.min(y0,b);y1=Math.max(y1,b);}mn=Math.min(x1-x0,y1-y0);}
  const b=Math.min(.07*MU,w*.12,mn*.12);if(!(b>.004*MU))return null;
  const g=new T.ExtrudeGeometry(vx7Shape(pts,flipY),{depth:Math.max(1e-4,w-2*b),bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:2,curveSegments:6});
  return g;}
/* 실제 타이어 단면: 안쪽 테 → 둥근 어깨 → 트레드 → 둥근 어깨 → 안쪽 테(y축 회전체, Cz가 눕힌다) */
function vx7Tire(r,w,seg){const T=V3.T;const ri=r*.6,sh=Math.min(r*.22,w*.35),P=[];
  P.push(new T.Vector2(ri,-w/2*.86));P.push(new T.Vector2(r-sh,-w/2));
  for(let i=1;i<=2;i++){const a=-Math.PI/2+i/3*Math.PI/2;P.push(new T.Vector2(r-sh+Math.cos(a)*sh,-w/2+sh+Math.sin(a)*sh));}
  P.push(new T.Vector2(r,-w/2+sh));P.push(new T.Vector2(r,w/2-sh));
  for(let i=1;i<=2;i++){const a=i/3*Math.PI/2;P.push(new T.Vector2(r-sh+Math.cos(a)*sh,w/2-sh+Math.sin(a)*sh));}
  P.push(new T.Vector2(r-sh,w/2));P.push(new T.Vector2(ri,w/2*.86));
  return new T.LatheGeometry(P.reverse(),seg);}
/* 둥글게 깎지 않는 재질(유리·표식·등·띠) */
const VX7_SHARP=new Set(['glass','mark','lens','tape','red','white','amber','blue','track']);
{const _k=vxKit;vxKit=function(){const K=_k.apply(this,arguments);if(VX7.off)return K;const m=K.m,lo=vx7Lo();
  const B0=K.B,P0=K.P,PT0=K.PT,C0=K.C,Cx0=K.Cx,Cz0=K.Cz;
  K.B=(w,h,d,x,y,z,k,par,r)=>{const o=B0(w,h,d,x,y,z,k,par,r);const mk=k||'body';const mn=Math.min(w,h,d);
    if(mn>=VX7.minDim&&!VX7_SHARP.has(mk)&&!(lo&&mn<.3)){const rr=Math.min(.09,mn*.2);o.geometry.dispose();o.geometry=vx7RBox(w*m,h*m,d*m,rr*m);}return o;};
  K.P=(pts,w,x,y,z,k,par)=>{const o=P0(pts,w,x,y,z,k,par);if(lo||VX7_SHARP.has(k||'body'))return o;
    const g=vx7Ext(pts.map(([a,b])=>[a*m,b*m]),w*m,false);if(g){g.translate(0,0,-(w*m)/2+g.parameters.options.bevelThickness);o.geometry.dispose();o.geometry=g;}return o;};
  K.PT=(pts,h,x,y,z,k,par)=>{const o=PT0(pts,h,x,y,z,k,par);if(lo||VX7_SHARP.has(k||'body'))return o;
    const g=vx7Ext(pts.map(([a,b])=>[a*m,b*m]),h*m,true);if(g){g.rotateX(-Math.PI/2);g.translate(0,g.parameters.options.bevelThickness,0);o.geometry.dispose();o.geometry=g;}return o;};
  const segFor=(r,seg,def)=>{const R=r/1;if(lo)return seg||def;if(R>=.45)return Math.max(seg||def,VX7.seg.wheel);if(R>=.12)return Math.max(seg||def,VX7.seg.big);if(R>=.04)return Math.max(seg||def,VX7.seg.barrel);return seg||def;};
  K.C=(rt,rb,h,x,y,z,k,par,r,seg)=>C0(rt,rb,h,x,y,z,k,par,r,segFor(Math.max(rt,rb),seg,8));
  K.Cx=(r,len,x0,y,z,k,par,seg,r2)=>Cx0(r,len,x0,y,z,k,par,segFor(Math.max(r,r2??r),seg,8),r2);
  K.Cz=(r,w,x,y,z,k,par,seg)=>{const s2=segFor(r,seg,12);const o=Cz0(r,w,x,y,z,k,par,s2);
    if(k==='tire'&&!lo&&r>=.25){o.geometry.dispose();o.geometry=vx7Tire(r*m,w*m,Math.max(s2,VX7.seg.wheel));}return o;};
  return K;};}
/* 재질: 부드러운 음영 + 쇠의 흔적(이음매·칠 벗겨짐·빗물 얼룩·잔 요철) */
const VX7_GLSL=`
float vx7Line(float v,float per){float f=fract(v/per);float d=min(f,1.-f)*per;float w=fwidth(v)*.9+.0006;return 1.-smoothstep(w*.5,w*1.6,d);}`;
{const _m=vxMat;vxMat=function(key,o){const had=VX.mats.has(key);o=o||{};if(!VX7.off&&o.flat===undefined)o=Object.assign({},o,{flat:false});const m=_m(key,o);
  if(had||VX7.off||m._vx7)return m;m._vx7=1;const f0=m.onBeforeCompile;
  m.onBeforeCompile=function(sh,ren){f0.call(this,sh,ren);
    sh.fragmentShader=sh.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
  {vec3 mV=vV*12.;float side=1.-smoothstep(.45,.75,abs(vON.y));
   float ax=max(abs(vON.x),max(abs(vON.y),abs(vON.z)));float edge=smoothstep(.985,.80,ax);
   // 철판 이음매·용접선(차체 무늬 재질만): 옆면은 1.35m마다 세로 이음매, 윗면은 1.6m마다
   if(uK>.5){float sx=vx7Line(mV.x+.31,1.35)*side+vx7Line(mV.z+.2,1.6)*(1.-side)*.7+vx7Line(mV.x+.9,1.6)*(1.-side)*.5;
     diffuseColor.rgb*=1.-.32*sx;}
   // 모서리 칠 벗겨짐: 모서리·둥근 면에 듬성듬성 쇠가 드러난다
   float chip=smoothstep(.64,.74,vxN(mV*13.+3.1))*smoothstep(.3,.9,edge);
   chip*=step(.5,uK);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.34,.3),chip*.45);roughnessFactor=mix(roughnessFactor,.42,chip*.7);
   // 빗물·기름 얼룩: 옆면에 세로로 흘러내린 자국
   float st=vxN(vec3(mV.x*5.,mV.y*.35,mV.z*5.));diffuseColor.rgb*=1.-side*.13*smoothstep(.45,.85,st)*uDK;
   // 윗면은 햇빛에 바래 약간 밝다
   diffuseColor.rgb*=1.+.06*smoothstep(.8,.98,vON.y);}`)
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  {vec3 mV=vV*12.;float bh=vxN(mV*4.)*.7+vxN(mV*11.)*.3;vec3 dpx=dFdx(-vViewPosition),dpy=dFdy(-vViewPosition);float hx=dFdx(bh),hy=dFdy(bh);
   vec3 r1=cross(dpy,normal),r2=cross(normal,dpx);float det=dot(dpx,r1);vec3 gr=sign(det)*(hx*r1+hy*r2);normal=normalize(abs(det)*normal-gr*.0016);}`)
    .replace('varying vec3 vON;\n','varying vec3 vON;\n'+VX7_GLSL+'\n');};
  m.customProgramCacheKey=()=>'vx7';m.needsUpdate=true;return m;};}
/* 화면: 화면 질감이 '선명'(기본)이면 낮은 해상도 화면을 계단처럼(pixelated) 늘리지 않고 부드럽게 늘린다.
   계단 늘리기는 차량·건물 윤곽을 블록처럼 보이게 하던 큰 까닭. '거칠게·보통'을 고른 사람에겐 예전 그대로 */
function vx7Smooth(){try{const cv=V3&&V3.ren&&V3.ren.domElement;if(!cv)return;const px=typeof GRADE==='object'&&GRADE.levels[GRADE.lv].pr>0;const v=px?'':'auto';if(cv.style.imageRendering!==v)cv.style.imageRendering=v;}catch(e){}}
if(typeof v3Size==='function'){const _s=v3Size;v3Size=function(){const r=_s.apply(this,arguments);vx7Smooth();return r;};}
