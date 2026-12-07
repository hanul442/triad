/* ===================== ROOM: 방 구조와 교범식 실내 소탕 (계획 v2 묶음 L-1, 명세 M4-2) =====================
   전에는 건물 칸 한 층이 방 하나였다: 돌입한 분대는 그 층에 적이 없으면 바로 다음 층으로 올라갔고,
   들어가는 방식도 하나(수류탄 → 진입)뿐이었다. ATP 3-21.8(2024) BD6 '건물 진입·방 소탕'과 ATP 3-06.11(2024)을 따라
     1) 방 구조: 건물 칸 한 층에 방이 2~4개 있다(판 시드로 칸마다 정해짐). 둘레가 모두 같은 건물인 안쪽 칸은
        창이 없는 안쪽 방이라 낮에도 어둡다. 밤에는 모든 방이 어둡다.
     2) 층마다 방 확인: 적이 안 보여도 그 층의 방을 하나씩 확인해야 다음 층·다음 칸으로 간다.
     3) 소탕 방식 두 가지(분대 SOP cqbStance, 따로 정하지 않으면 알아서 고름):
          신중(문턱 평가·파이 자르기, Limited Penetration): 방마다 문턱에서 각도를 나눠 확인. 느리지만(방당 2.6초)
            방 안에서 맞받아 쏘는 적의 명중이 40% 줄어든다.
          신속(동적 돌입, Dynamic Entry): 섬광·수류탄 직후 둘이 엇갈려 뛰어든다. 빠르고(방당 1.2초) 들어간 뒤 3초 동안
            명중이 25% 오르지만 엄폐 이득은 없다.
        자동 선택: 문 앞 수류탄에 적이 맞았거나(놀라 있음) 그 칸 적이 하나뿐이면 신속, 아니면 신중.
     4) 하향 소탕(Top-Down): 위층에서 아래로 내려가며 치는 분대는 계단을 내려오는 동안 아래층 적의 첫 사격을
        덜 받는다(명중 ×0.55). 수류탄은 아래로 굴러 떨어진다. 같은 건물 위층(옆 칸 옥상·마우스홀)에 이미 있으면
        그 층에서 시작하니 저절로 하향 소탕이 된다.
     5) 어둠·피아 식별: 어두운 방에서 야간투시경이 없는 쪽(민병 세력)은 처음 마주친 적을 0.8초 안에 못 쏜다(피아 식별).
        상대가 먼저 쏘면 총구 섬광으로 바로 안다. 어두운 방 안 사격은 맨눈이면 명중 ×0.7.
     6) 청각 마비: 방 안에 터진 수류탄·폭약은 그 층 적을 1.2초 동안 못 쏘게 한다.
   끄기: ROOM.off=1 (측정용). 숫자는 교범에 없는 게임 값(실측으로 맞춤). */
const ROOM={off:0,
  per:{deliberate:2.6,dynamic:1.2},     // 방 하나 확인에 걸리는 초
  darkSlow:1.35,                        // 어두운 방(야간투시경 없음)은 확인이 더 걸린다
  delibIn:.6,dynOut:1.25,dynT:3,         // 신중: 방 안에서 맞받는 명중 배수 / 신속: 들어간 뒤 몇 초 동안 명중 배수
  topIn:.55,                             // 하향 소탕: 계단을 내려오는 분대를 아래층 적이 쏠 때 명중 배수
  dark:.7,pidT:.8,stun:1.2,              // 어둠 명중 배수, 피아 식별 시간, 청각 마비 시간
};
const roomHash=(r,c,k)=>{const s=Math.sin(((G.seed|0)%9973)*.7+r*127.1+c*311.7+k*74.7)*43758.5453;return s-Math.floor(s);};
/* 칸 (r,c) 한 층의 방 수: 2~4 */
function roomsOf(r,c){const x=G.map[r]&&G.map[r][c];if(!isB(x))return 0;return 2+Math.floor(roomHash(r,c,1)*3);}
/* 창 없는 안쪽 칸: 둘레 네 칸이 모두 같은 건물 */
function roomInner(r,c){const x=G.map[r][c];if(!isB(x)||x.blk==null)return false;
  for(const [a,b] of [[r-1,c],[r+1,c],[r,c-1],[r,c+1]]){if(!inb(a,b))return false;const y=G.map[a][b];if(!isB(y)||y.blk!==x.blk)return false;}return true;}
/* 이 부대가 선 방이 어두운가: 안쪽 칸이거나 밤(옥상은 바깥) */
function roomDark(u){const x=cell(u.r,u.c);if(!isB(x)||UT[u.type].cls!=='inf')return false;if(flOf(u)>=topFl(x))return false;
  return roomInner(u.r,u.c)||(typeof nightK==='function'&&nightK()>=.5);}
/* 야간투시경: 정규군은 있고 민병(06y2 seeMil)은 없다 */
const roomNvg=u=>!(typeof seeMil==='function'&&seeMil(u));
/* 소탕 방식: 사람이 SOP로 정했으면 그대로, 아니면 자동 */
function roomSty(u){const C=u.cqb;if(u.sop&&u.sop.cqbStance)return u.sop.cqbStance;if(!C)return 'deliberate';
  const r=kr(C.k),c=kc(C.k);let n=0;for(const e of G.units)if(e.nat!==u.nat&&e.r===r&&e.c===c&&UT[e.type].cls==='inf'&&!UT[e.type].fly)n++;
  return (C.bh>0||n<=1)?'dynamic':'deliberate';}
function roomTime(u,r,c){const C=u.cqb;const k=ROOM.per[C.sty]||ROOM.per.deliberate;return roomsOf(r,c)*k*(roomDark(u)&&!roomNvg(u)?ROOM.darkSlow:1);}
/* 층마다 방 확인: 이 층에 적이 없으면 방을 다 확인하기 전에는 다음 층·다음 칸으로 가지 않는다 */
regWrap('cqbStep',6999,'room',function(next,u,t){const C=u.cqb;if(ROOM.off||!C||C.st!=='clear'||u.climb)return next(u,t);
  const r=kr(C.k),c=kc(C.k);if(u.r!==r||u.c!==c||!isB(G.map[r][c]))return next(u,t);
  if(!C.sty){C.sty=roomSty(u);tacN('room_'+C.sty);
    const cf=flOf(u);if(G.units.some(e=>e.nat!==u.nat&&e.r===r&&e.c===c&&UT[e.type].cls==='inf'&&!UT[e.type].fly)&&G.units.every(e=>e.nat===u.nat||e.r!==r||e.c!==c||UT[e.type].cls!=='inf'||UT[e.type].fly||flOf(e)<cf))tacN('room_top');}   // 모든 적보다 위에서 시작: 하향 소탕
  const cf=flOf(u);
  if(G.units.some(e=>e.nat!==u.nat&&e.r===r&&e.c===c&&UT[e.type].cls==='inf'&&!UT[e.type].fly&&!e.climb&&flOf(e)===cf)){C.swF=null;return next(u,t);}   // 같은 방에 적: 싸운다
  const id=C.k+':'+cf;const sw=C.sw||(C.sw={});if(sw[id])return next(u,t);
  if(C.swF!==id){C.swF=id;C.swT0=t;C.swT=t+roomTime(u,r,c);C.swN=roomsOf(r,c);}
  if(t<C.swT)return;                                                               // 방을 하나씩 확인하는 중
  sw[id]=1;tacN('room_floor');return next(u,t);});
/* 문 앞 수류탄이 적을 맞혔는지 적어 두고(자동 방식 고르기), 방 안 폭발은 그 층 적의 귀를 멀게 한다 */
regWrap('cqbBang',6999,'room',function(next,a,r,c,fl,entry){const hit=next(a,r,c,fl,entry);if(ROOM.off)return hit;const t=G.time||0;
  if(entry&&a.cqb)a.cqb.bh=(a.cqb.bh||0)+hit;
  if(hit)for(const e of G.units){if(e.nat===a.nat||e.r!==r||e.c!==c||UT[e.type].cls!=='inf'||UT[e.type].fly||flOf(e)!==fl)continue;e.cd=Math.max(e.cd||0,ROOM.stun);e._stun=t+ROOM.stun;}
  if(entry&&a.cqb){const s=roomSty(a);if(s==='dynamic')a._dynT=t+ROOM.dynT+1;}   // 신속 돌입: 수류탄 직후 뛰어든다
  return hit;});
/* 명중 배수: 신중(맞받는 쪽 −40%), 신속(들어간 뒤 +25%), 하향 소탕, 어둠 */
regWrap('hitP',6999,'room',function(next,a,d){const h=next(a,d);if(ROOM.off||!h||!(h.p>0))return h;
  if(UT[a.type].cls!=='inf'||UT[d.type].cls!=='inf')return h;let k=1;
  if(d.climb&&d.onSt&&(d.flDir||1)<0&&a.r===d.r&&a.c===d.c&&d.cqb)k*=ROOM.topIn;   // 위에서 내려오며 치는 분대
  const rm=typeof cqbRoom==='function'?cqbRoom(a,d):0;
  if(rm){const t=G.time||0;
    if(d.cqb&&d.cqb.sty==='deliberate'&&(d.cqb.st==='clear'||d.cqb.st==='entry'))k*=ROOM.delibIn;
    if(a.cqb&&(a._dynT||0)>t)k*=ROOM.dynOut;
    if(roomDark(a)&&!roomNvg(a))k*=ROOM.dark;}
  if(k===1)return h;return Object.assign({},h,{p:h.p*k});});
/* 어둠 속 피아 식별: 어두운 방에서 야간투시경 없이 처음 마주친 적은 잠깐 못 쏜다(먼저 쏘면 섬광으로 안다) */
regWrap('rtShoot',6999,'room-pid',function(next,a,d){if(ROOM.off||UT[a.type].cls!=='inf'||UT[a.type].ind)return next(a,d);
  const t=G.time||0;if((a._stun||0)>t)return 0;
  if(!roomNvg(a)&&typeof cqbRoom==='function'&&cqbRoom(a,d)&&roomDark(a)){const P=a._pid&&a._pid.id===d.id?a._pid:(a._pid={id:d.id,t0:t});
    if(t-P.t0<ROOM.pidT&&!(t-(d.firedT??-99)<.6)){tacN('room_pid');return 0;}}
  return next(a,d);});
/* 패널 글: 방식·방 확인 */
regWrap('cqbTxt',6999,'room',function(next,u){const s=next(u);const C=u.cqb;if(ROOM.off||!C||!s)return s;
  const sty=C.sty?(C.sty==='dynamic'?' · 신속 돌입':' · 신중(문턱 평가)'):'';let rm='';
  if(C.st==='clear'&&C.swF&&C.swT>(G.time||0)){const n=C.swN||1;const k=Math.min(n,1+Math.floor(((G.time||0)-C.swT0)/Math.max(.1,(C.swT-C.swT0)/n)));rm=` · 방 ${k}/${n} 확인`;}
  return s+sty+rm+(roomDark(u)?(roomNvg(u)?' · 어두움(야투경)':' · 어두움'):'');});
