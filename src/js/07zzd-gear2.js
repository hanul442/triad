/* ===================== 포 견인·방렬 장면 + 기지 시설 피격 화면 (2026-12-19, 06zs-gear2) =====================
   한서 "포 옮기는 모습이 너무 조약한데".
   예전: 진지 변환을 누르면 진지 모형의 포가 그대로 서 있다가(방렬 해제 8초 동안 아무 일도 없음) 갑자기 사라지고,
         상자 두 개짜리 트럭과 포신을 하늘로 든 포가 길 위를 미끄러졌다. 새 자리에서는 포가 그냥 나타났다.
   이제 실제 견인포 진지 변환 순서대로:
     방렬 해제  포신을 내려 고정하고(사격 각 → 수평) 벌려 둔 다리(트레일)를 오므린다. 견인 트럭(6×6, 차량 모형과 같은 것)이
                진지 뒤에서 후진해 들어와 포 다리 끝 고리에 건다.
     행군       트럭이 포를 끌고 길을 따라 간다. 포는 트럭 뒤 고리에 매달려 트럭이 지난 자리를 따라 돌고(다리가 트럭 쪽, 포구가 뒤),
                차체가 길 따라 출렁이고 바퀴 뒤로 흙먼지. 맞아서 선 동안은 출렁임·먼지 없이 서 있고 연기가 난다.
     방렬       새 자리에서 고리를 풀고 트럭이 앞으로 빠져나가 숨고, 다리를 벌리고 포신을 사격 각으로 올린다.
   포 한 문을 잃으면 진지·행렬에서 그 포와 트럭이 빠진다.
   기지 시설(지휘소·보급소·포병 진지·헬기장·발사 차량)은 맞을 때마다 불꽃·흙먼지가 튀고, 많이 상하면 연기, 더 상하면 불이 붙는다.
   부서지면 불타는 잔해와 그을음을 남긴다. */
/* ---------- 견인포 모양 표시: 포신(고저)·다리(트레일) ---------- */
{const _h=v3HowitzerMesh;v3HowitzerMesh=function(){const b=_h.apply(this,arguments);try{b.userData.how=1;b.userData.elev=b.children.find(c=>c.isGroup)||null;
  b.userData.trails=b.children.filter(c=>c.isMesh&&Math.abs(Math.abs(c.rotation.y)-.36)<.01).map(o=>({o,ry:o.rotation.y,x:o.position.x}));
  if(b.userData.elev)b.userData.elev0=b.userData.elev.rotation.x;}catch(e){}return b;};}
/* k=0 견인 자세(포신 수평·다리 오므림), 1 사격 자세 */
function g2vPose(b,k){const U=b.userData;if(!U||!U.how)return;if(U._k===k)return;U._k=k;
  if(U.elev)U.elev.rotation.x=(U.elev0??.38)*k-.04*(1-k);
  for(const t of U.trails||[]){t.o.rotation.y=t.ry*k;t.o.position.x=t.x*(.22+.78*k);}}
const g2vEase=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k);};
const g2vCl=k=>Math.max(0,Math.min(1,k));
/* 견인 트럭: 실제 차량 모형(보급 트럭 6×6)을 그대로 */
function g2vTruck(n){const T=V3.T;const g=new T.Group();try{v3VehicleM('sup',g,n);}catch(e){g.add(grTruck());}g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});return g;}
function g2vGun(){const T=V3.T,B=v3BaseMats();const gw=new T.Group();const b=v3HowitzerMesh(T,B,gw,0,0,0,0,1.64);gw.userData.how=b;g2vPose(b,0);return gw;}
/* ---------- 행군 행렬(07zzb grColumn·grColumnFrame을 대신) ---------- */
grColumn=function(f){V3.grCol=V3.grCol||new Map();let C=V3.grCol.get(f.id);const T=V3.T;
  if(!C){C=new T.Group();C.userData.parts=[];for(let i=0;i<2;i++){const tr=g2vTruck(f.nat);tr.userData.truck=1;C.add(tr);const gw=g2vGun();C.add(gw);C.userData.parts.push(tr,gw);}
    V3.fortGrp.add(C);V3.grCol.set(f.id,C);}
  return C;};
// 트럭 중심 → 고리(트럭 뒤 끝) .3칸, 고리 → 포 바퀴 축 .36칸(M777 견인 길이 약 9m), 두 번째 트럭은 첫 포 뒤로 띄움
const G2V_OFF=[0,.66,1.55,2.21];
// 경로 위 거리 s의 자리. s<0(출발점 뒤)이면 첫 구간 방향으로 뒤로 늘인다(행렬이 한 점에 겹치지 않게)
function g2vAt(R,s){if(s>=0)return gearAt(R,s);const [x,z,hd]=gearAt(R,.05);const h=hd??0;return [R.x0+Math.cos(h)*s,R.z0+Math.sin(h)*s,h];}
grColumnFrame=function(f,o){const M=f._mv0;const C=grColumn(f);const march=f.gp==='march'&&M&&M.R;C.visible=!!march&&o.visible!==false;
  if(o)o.visible=o.visible&&!march;if(!march)return;const t=G.time||0,now=performance.now();const s0=M.R.len*f.gk;const stall=(f._stallT||0)>t;
  C.userData.parts.forEach((p,i)=>{const pair=i>>1;p.visible=!(pair===1&&f.guns===1);if(!p.visible)return;
    const s=s0-G2V_OFF[i];const [x,z,hd]=g2vAt(M.R,Math.min(s,M.R.len));let y=v3TopAt(x,z);
    const isTr=!!p.userData.truck;if(isTr&&!stall){y+=Math.abs(Math.sin(t*7.3+i*1.7))*.0035;}
    p.position.set(x,y,z);if(hd!=null)p.rotation.y=isTr?-hd:Math.PI/2-hd;
    if(isTr&&V3.on){const k='_d'+i;if(!stall&&now-(C.userData[k]||0)>220){C.userData[k]=now;const bx=x-Math.cos(hd||0)*.32,bz=z-Math.sin(hd||0)*.32;try{dsDust(bx,bz,.22,1300,1,typeof acDustCol==='function'?acDustCol():'#9c9283',y+.02);}catch(e){}}
      if(stall&&now-(C.userData[k+'s']||0)>420){C.userData[k+'s']=now;try{v3Puff(x+(Math.random()-.5)*.1,y+.25,z+(Math.random()-.5)*.1,'#3a3733',.22,2600,.6);}catch(e){}}}});};
/* ---------- 진지에서: 방렬 해제·방렬 장면과 견인 트럭 ---------- */
function g2vGuns(o){if(o.userData.g2g)return o.userData.g2g;const L=[];o.traverse(m=>{if(m.userData&&m.userData.how&&m.isGroup)L.push(m);});L.sort((a,b)=>a.position.x-b.position.x);o.userData.g2g=L;return L;}
function g2vPit(f,o){V3.g2T=V3.g2T||new Map();let P=V3.g2T.get(f.id);if(!P){P=[g2vTruck(f.nat),g2vTruck(f.nat)];for(const tr of P){tr.visible=false;V3.fortGrp.add(tr);}V3.g2T.set(f.id,P);}return P;}
const _g2v={v:null};
function g2vFbat(f,o){const t=G.time||0;const guns=g2vGuns(o);if(!guns.length)return;const mv=f.mv>t&&f.gp;
  guns.forEach((b,i)=>{b.visible=!(i===1&&f.guns===1&&guns.length>1);});
  let pose=1,tk=-1,dep=0;   // tk: 트럭이 고리까지 남은 거리 비율(0 = 걸림), dep: 떠나는 정도
  if(mv&&f.gp==='pack'){const k=f.gk||0;pose=1-g2vEase((k-.05)/.55);tk=1-g2vEase(k/.8);}
  else if(mv&&f.gp==='emp'){const k=f.gk||0;pose=g2vEase((k-.35)/.6);tk=0;dep=g2vEase((k-.08)/.75);if(k>.93)tk=-1;}
  for(const b of guns)g2vPose(b,Math.round(pose*40)/40);
  const P=(tk>=0)?g2vPit(f,o):V3.g2T&&V3.g2T.get(f.id);if(!P)return;
  if(tk<0){for(const tr of P)tr.visible=false;return;}
  const T=V3.T;_g2v.v=_g2v.v||new T.Vector3();const ry=o.rotation.y||0;const bx=Math.sin(ry),bz=Math.cos(ry);const hd=Math.atan2(bz,bx);
  P.forEach((tr,i)=>{const b=guns[Math.min(i,guns.length-1)];tr.visible=!!(b&&b.visible)&&!(i>=guns.length);if(!tr.visible)return;
    b.getWorldPosition(_g2v.v);const d=.36+.31+tk*2.2+dep*2.6;const x=_g2v.v.x+bx*d,z=_g2v.v.z+bz*d;
    tr.position.set(x,v3TopAt(x,z),z);tr.rotation.y=-hd;});}
regHook('v3FortFrame',7935,'gear2',()=>{if(!G||!V3.fortObj)return;const t=G.time||0,now=performance.now();
  for(const f of G.forts||[]){if(!f.base)continue;const o=V3.fortObj.get(f.id);
    if(f.k==='fbat'&&o)try{g2vFbat(f,o);}catch(e){}
    // 많이 상한 시설: 연기, 더 상하면 불
    const mx=FORT[f.k]&&FORT[f.k].hp||1,r=f.hp/mx;if(f.prog<1||r>=.62||!V3.on)continue;const y=v3TopAt(f.x,f.z);
    if(now-(f._g2s||0)>(r<.35?420:750)){f._g2s=now;try{v3Puff(f.x+(Math.random()-.5)*.5,y+.25,f.z+(Math.random()-.5)*.5,r<.35?'#2b2927':'#4a4743',.18+(1-r)*.14,3600,.45);}catch(e){}}
    if(r<.35&&t-(f._g2f??-99)>12){f._g2f=t;try{dsFires(f.x,f.z,3,14000,.35,y+.05);}catch(e){}}}
  if(V3.g2T)for(const [id,P] of V3.g2T)if(!(G.forts||[]).some(f=>f.id===id)){for(const tr of P)V3.fortGrp.remove(tr);V3.g2T.delete(id);}});
/* 맞을 때 */
FXH.baseHit=function(f,dmg,why){if(typeof V3==='undefined'||!V3.on)return;const now=performance.now();
  if(why==='fire'){if(now-(f._g2h||0)<300)return;f._g2h=now;const a=Math.random()*6.283;const x=f.x+Math.cos(a)*.25,z=f.z+Math.sin(a)*.25;try{v3Burst(x,v3TopAt(x,z)+.15,z,.12,'#ffd27a',0,.3);}catch(e){}return;}
  const y=v3TopAt(f.x,f.z);try{v3Burst(f.x,y+.2,f.z,.45,'#ffb35a',1,1.2);v3Debris(f.x,y+.08,f.z,6,.5);dsDust(f.x,f.z,.5,1800,4,'#6d6558',y);}catch(e){}};
/* 부서졌을 때: 불타는 잔해 */
FXH.baseWreck=function(x,z,k){if(typeof V3==='undefined'||!V3.on)return;const y=v3TopAt(x,z);
  try{dsFires(x,z,k==='toc'||k==='fbat'?6:4,38000,.5,y+.05);dsScar('scorch',x,z,.55);v3Debris(x,y+.1,z,14,.9);
    for(let i=0;i<5;i++)setTimeout(()=>{try{v3Puff(x+(Math.random()-.5)*.6,y+.4+i*.12,z+(Math.random()-.5)*.6,'#24221f',.6,9000,.7);}catch(e){}},i*350);}catch(e){}};
