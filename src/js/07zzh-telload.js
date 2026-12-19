/* ===================== 발사 차량(TEL) 위 미사일: 쏜 만큼 사라지고 재장전하면 다시 (2026-12-19) =====================
   한서 "미사일 쏠 때 미사일차에 있는 게 사라지도록".
   전에는 발사대 위에 미사일 모형이 하나뿐이었고, 차량은 2발을 싣는데(GEAR.tel.ammo) 첫 발을 쏜 뒤에도 남은 탄이 있으니
   같은 모형이 그대로 보였다(07zzb: ms.visible = am>0 …). 그래서 쏘아도 차량 위 미사일이 안 줄어 보였다.
   - 발사대 위에 싣는 수만큼 미사일을 나란히 얹는다(9K720 이스칸데르처럼 한 발사대에 두 발).
   - 칸 i는 남은 탄(f.tl.am)이 i보다 많을 때만 보인다. telLaunch가 am을 줄이는 바로 그 순간(이륙) 한 발이 사라지고,
     그 자리에서 날아가는 미사일(07zzb FXH.strikeM)이 이어받는다.
   - 다 쏘면 빈 발사대, 탄약 보급소에서 재장전이 끝나(am=ammo) 다시 나타난다.
   - 아군 발사 차량 이름표에 '미사일 n/2'를 붙인다.
   TLD.off=1이면 예전 모습(07zzb·07zzf 그대로). */
const TLD={off:0,gap:.56};   // gap: 두 미사일 사이 반 간격(m)
function tldN(){return (typeof GEAR==='object'&&GEAR.tel&&GEAR.tel.ammo)||2;}
if(typeof grTel==='function'){const _t=grTel;grTel=function(f){const o=_t.apply(this,arguments);if(TLD.off)return o;
  try{const ms=o.userData.ms;if(!ms)return o;
    const one=[...ms.children];if(!one.length)return o;
    const N=tldN(),slots=[];
    for(const c of one)ms.remove(c);
    for(let i=0;i<N;i++){const s=new V3.T.Group();s.name='tldSlot'+i;
      for(const c of one){const k=i?c.clone():c;s.add(k);}
      s.position.z=N>1?(i-(N-1)/2)*2*TLD.gap*GRM:0;ms.add(s);slots.push(s);}
    o.userData.slots=slots;}catch(e){}
  return o;};}
/* 한 칸 한 칸 보이기: 07zzb(7930) 다음에 돌아 그 판단을 덮어쓴다 */
regHook('v3FortFrame',7932,'tel-load',()=>{if(TLD.off||!G||!V3.fortObj)return;
  for(const f of G.forts||[]){if(f.k!=='tel'||!f.base)continue;const o=V3.fortObj.get(f.id);if(!o||!o.userData.slots)continue;
    const am=f.tl?Math.max(0,f.tl.am):tldN();
    if(o.userData.ms)o.userData.ms.visible=true;
    o.userData.slots.forEach((s,i)=>{s.visible=i<am;});}});
/* 아군 발사 차량 이름표: 남은 미사일 수 */
regHook('occLabels',8871,'tel-load-lbl',function(want){if(TLD.off||!G||G.viewer==null)return;
  const e=want&&want.get&&want.get('ownbase_tel');if(!e)return;const f=typeof baseF==='function'?baseF(G.viewer,'tel'):null;if(!f||f.prog<1)return;
  const am=f.tl?Math.max(0,f.tl.am):tldN();let s=` · 미사일 ${am}/${tldN()}`;
  if(am<=0&&f.tl&&f.tl.rl)s+=` (재장전 ${Math.max(0,Math.ceil(f.tl.rl-(typeof gearT==='function'?gearT():G.time||0)))}초)`;
  e.html=e.html.replace('</span>',s+'</span>');});
