/* ===================== 불 연출 다듬기 (2026-12-15 한서 "포병과 불 이런거에 이펙트 더 개선") =====================
   - 다 타오르는 창에서 불티가 열기를 타고 솟아 바람에 흩날리다 꺼진다(밤에 특히 보인다).
   - 다 타서 속이 빈 건물(x.gut)은 연기 속에 가끔 불똥이 터져 오른다(무너지는 바닥·지붕).
   입자 수는 07q-pfx 품질(PFX.q)과 거리를 따른다. */
const FIRE2={ember:2.2,pop:.08,maxE:4};
if(typeof fivEmit==='function'){const _fe=fivEmit;fivEmit=function(X,k,dt,cs,far){_fe.apply(this,arguments);
  const e=FIV_E.get(k);if(!e||!e.W||!PFX.on)return;const I=X.fire||0;if(I<.35)return;
  const r=kr(k),c=kc(k);const d=Math.hypot(c+.5-cs.x,r+.5-cs.z);if(d>far)return;const lod=(d>far*.6?.4:1)*PFX.q;
  e.em=(e.em||0)+dt*FIRE2.ember*I*lod*Math.min(FIRE2.maxE,1+e.W.length/12);let g=0;
  while(e.em>=1&&g++<6){e.em-=1;const w=e.W[Math.random()*e.W.length|0];if(!w||fivOn(X,w,0)<.5)continue;
    const a=Math.random()*6.283;
    pfx({x:w.x+w.nx*.05,y:w.y0+w.hw,z:w.z+w.nz*.05,vx:w.nx*pfxR(.05,.2)+Math.cos(a)*.08,vy:pfxR(.6,1.3),vz:w.nz*pfxR(.05,.2)+Math.sin(a)*.08,drag:.5,acc:-.05,
      life:pfxR(1.2,2.6),s0:.022,s1:.008,k:PFXK.SPARK,col:Math.random()<.5?'#ffd27a':'#ff8a2a',a:1,fi:.04,wind:.9});}
  // 속이 다 탄 건물: 가끔 안쪽에서 무너지며 불똥이 확 솟는다
  if((X.gut||0)>.5&&Math.random()<dt*FIRE2.pop*I){const b=bldgBox(r,c);const x=(b[0]+b[1])/2+pfxR(-.2,.2),z=(b[2]+b[3])/2+pfxR(-.2,.2),y=v3Top(r,c);
    for(let i=0;i<pfxN(14);i++){const a=Math.random()*6.283,sp=pfxR(.3,1.1);pfx({x,y,z,vx:Math.cos(a)*sp,vy:pfxR(1.2,2.6),vz:Math.sin(a)*sp,drag:.9,acc:-1.2,life:pfxR(1,2),s0:.03,s1:.01,k:PFXK.SPARK,col:'#ffc060',a:1,fi:.02,wind:.6});}
    pfx({x,y:y+.1,z,vx:0,vy:.5,vz:0,drag:.4,life:pfxR(6,9),s0:.3,s1:pfxR(1.2,1.6),col:'#2a2622',a:.55,fi:.05,em:'#ff6a1a',emI:1.4,emK:.12});}};}
