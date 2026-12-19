/* ===================== 빈터 거점 시설의 피해·파괴 =====================
   건물에 들어선 거점(시청·법원…)은 건물 규칙(구멍·위층 붕괴·뼈대 붕괴 05o4)으로 부서진다.
   그런데 빈터(광장)에 지은 시설 단지(스타디움·통신탑·발전소·시장·공항·병원… 07l2-lmk)는 칸이 'plaza'라
   폭탄·미사일을 맞아도 바닥에 구덩이만 생기고 시설은 멀쩡했다. 여기서 시설마다 내구(o.lmd.hp 1→0)를 두고
   폭발(05o-wreck wrkBlast: 폭약량 kg)이 거점 땅이나 그 둘레에 떨어지면 깎는다.
     시설 강도 LMD_K = 시설 하나를 다 부수는 데 드는 폭약량(TNT kg) 어림.
       철근 콘크리트 큰 시설(경기장·발전소·병원·역·공항 터미널·성당 등) 360 kg ≈ Mk82 폭탄 넷, 155 mm 고폭탄 50발
       보통 220 kg / 가벼운 시설(철탑·시장 노점·헬기장·초소·관측소) 110 kg ≈ 폭탄 하나 반, 155 mm 16발
     피해 = kg / LMD_K × (거점 땅 안이면 1, 둘레 r = 3 m × kg^(1/3) 안이면 거리만큼 줄어듦), 한 번에 60%까지.
   맞은 자리(o.lmd.h: x,z,r)를 남겨 화면(07l3-lmdmg)이 그 둘레부터 무너뜨린다: 관중석이 꺼지고 조명탑·철탑이 쓰러지고 잔해가 깔린다.
   큰 폭발(20 kg 이상)이 남긴 잔해 더미는 보병 엄폐(covers kind 'rubble')가 된다.
   내구가 다하면(o.ruin) 시설 기능만 꺼진다(전력망·증원·보급·의료·중계 — 05l-objs objDead). 점령·승점은 그대로:
   폐허도 지켜야 할 땅이다(스탈린그라드 트랙터 공장·바흐무트). 무너진 거점 건물(잔해 칸)도 이제 점령할 수 있다. */
const LMD={pad:.15,kR:3,max:.6,ruin:.06,maxH:14,maxCov:6};
const LMD_HEAVY=new Set(['stadium','power','cooling','hydro','hospital','station','airport','terminal','cathedral','dome','temple','library','castle','mall','milhq','police','fire','school','hangar','port','broadcast','townhall','office','telecom']);
const LMD_LIGHT=new Set(['commtower','celltower','firetower','tvtower','helipad','market','square','apron','airstrip','boathouse','windmill','logyard','checkpoint','lookout','beacon','radar','weather','halt','ctower','belltower','water','watermill','substation','rescue','chalet']);
function lmdK(o){const id=typeof lmkOf==='function'?lmkOf(o):null;return LMD_HEAVY.has(id)?360:LMD_LIGHT.has(id)?110:220;}
/* 빈터 시설인가(건물·잔해·물 칸이 아닌 거점) */
const lmdOpen=o=>{if(!o||!G||!G.map)return false;const x=G.map[o.r]&&G.map[o.r][o.c];return !!x&&x.t!=='bldg'&&x.t!=='rubble'&&x.t!=='water';};
const lmdFp=o=>o.fp||{r0:o.r,r1:o.r,c0:o.c,c1:o.c};
/* 점(x,z)에서 거점 땅 사각형까지 거리(칸) */
function lmdDist(o,x,z){const f=lmdFp(o);const dx=Math.max(f.c0-LMD.pad-x,0,x-(f.c1+1+LMD.pad)),dz=Math.max(f.r0-LMD.pad-z,0,z-(f.r1+1+LMD.pad));return Math.hypot(dx,dz);}
function lmdHit(o,x,z,kg){if(!lmdOpen(o)||o.ruin)return false;const R=LMD.kR*Math.cbrt(kg)/WRK.m;const d=lmdDist(o,x,z);if(d>R)return false;
  const fall=d<=0?1:1-d/R;const loss=Math.min(LMD.max,kg/lmdK(o)*fall);if(loss<.002)return false;
  const D=o.lmd||(o.lmd={hp:1,h:[]});const was=D.hp;D.hp=Math.max(0,Math.round((D.hp-loss)*1000)/1000);
  // 맞은 자리: 거점 땅 안으로 당겨 둔다(둘레 폭발도 가까운 가장자리부터 부서지게)
  const f=lmdFp(o);const hx=Math.max(f.c0,Math.min(f.c1+1,x)),hz=Math.max(f.r0,Math.min(f.r1+1,z));const hr=Math.round((2.2*Math.cbrt(kg)/WRK.m*fall+.08)*1000)/1000;
  const near=D.h.find(h=>Math.hypot(h.x-hx,h.z-hz)<Math.max(h.r,hr)*.5);
  if(near){near.r=Math.min(1.4,Math.round(Math.cbrt(near.r**3+hr**3)*1000)/1000);}else if(hr>=.12){if(D.h.length>=LMD.maxH)D.h.shift();D.h.push({x:Math.round(hx*100)/100,z:Math.round(hz*100)/100,r:hr});}
  // 큰 폭발은 잔해 더미를 남긴다 → 보병 엄폐
  if(kg>=20&&hr>=.2){G.covers=G.covers||[];const mine=G.covers.filter(c=>c.lmd===o.name);
    if(mine.length<LMD.maxCov&&!mine.some(c=>Math.hypot(c.x-hx,c.z-hz)<.35))G.covers.push({x:hx,z:hz,r:.18,kind:'rubble',cov:.35,h:.12,lmd:o.name});}
  if(!o.ruin&&D.hp<=LMD.ruin){D.hp=0;o.ruin=1;const n=G.map[o.r][o.c].owner;L(`${o.name} 시설 파괴: 무너져 기능을 잃었다${n!=null?` (${natName(n)})`:''}`);
    if(typeof sfx==='function')sfx('boom',1.2,(f.c0+f.c1+1)/2,(f.r0+f.r1+1)/2);}
  else if(was>.5&&D.hp<=.5){L(`${o.name} 시설 반파`);}
  G.lmdV=(G.lmdV||0)+1;return true;}
{const _wb=wrkBlast;wrkBlast=function(x,z,kg,o){const v=_wb.apply(this,arguments);
  if(G&&G.objs&&kg>=.5&&Number.isFinite(x)&&Number.isFinite(z)){let any=false;for(const ob of G.objs)if(lmdHit(ob,x,z,kg))any=true;if(any&&typeof bump==='function')bump();}
  return v;};}
/* 거점 피해 정도 0..1 (화면·설명용). 건물 거점은 건물 내구로 */
function lmdLevel(o){if(!o||!G||!G.map)return 0;const x=G.map[o.r][o.c];if(x.t==='rubble')return 1;
  if(x.t==='bldg'){const f=lmdFp(o);let s=0,n=0;for(let r=f.r0;r<=f.r1;r++)for(let c=f.c0;c<=f.c1;c++){const y=G.map[r]&&G.map[r][c];if(!y)continue;n++;s+=y.t==='bldg'?1-y.bhp/y.bmax:1;}return n?s/n:0;}
  return o.ruin?1:o.lmd?1-o.lmd.hp:0;}
/* 거점 이름표: 부서진 정도 */
if(typeof objLabel==='function'){const _ol=objLabel;objLabel=function(o){const s=_ol(o);if(!o||!lmdOpen(o)||!o.lmd)return s;return o.ruin?`${s} · 파괴됨`:o.lmd.hp<=.5?`${s} · 반파`:s;};}
