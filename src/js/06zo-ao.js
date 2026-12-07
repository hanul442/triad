/* ===================== AO: 후방 거점 경계 정리 (계획 v2 묶음 L-3, 명세 M5-2 · '가만히 노는 보병') =====================
   잰 것(main d04aab7, AI 2판 m): 30초 넘게 서 있고 쏘지도 않는 보병이 13~16%인데, 그 가운데 가장 큰 몫(5.5~6.2%p)이
   점령한 거점에 경계로 남긴 분대(06c-tactics 'garrison')였다. 이 분대는 전선이 한참 앞으로 나간 뒤에도
   게임 끝까지 그 거점에 서 있었다(거점 주인은 적이 들어와 점령해야 바뀌므로, 후방 거점에 지킬 사람이 꼭 있어야 하지는 않다).
   교범(ATP 3-21.10 중대 방어·후방 경계, FM 3-0 2025 전투력 집중): 위협이 없는 후방 지형에 전투 분대를 묶어 두지 않고
   전방 소대에 다시 붙이며, 후방 지역은 경계·예비대가 맡는다.
   규칙(AI·부관 세력만, 사람이 만든 소대는 그대로):
     - 거점 경계 소대가 그 거점을 90초 넘게 지켰고, 모두 가만히 있고,
     - 그 거점 둘레 AO.rear칸 안에 아는 적도, 적 거점도 없고(= 전선이 한참 앞),
     - AO.join칸 안에 자리가 남는 우리 공격 소대가 있으면
     → 경계 분대를 그 공격 소대로 돌려보낸다. 적이 다시 다가오면 작전 계획(06i-plan)의 방어 과제가 거점을 다시 지킨다.
   끄기: AO.off=1 (tools/tac.mjs L_OFF=ao). */
const AO={off:0,hold:90,rear:12,join:18,every:5};
function aoRear(p,t){const M=tacMembers(p);if(!M.length||!M.every(tacIdle))return false;if(t-(p.objT??t)<AO.hold)return false;
  const [or,oc]=p.obj;const X=G.map[or]&&G.map[or][oc];if(!X||X.owner!==p.nat)return false;const ox=oc+.5,oz=or+.5;
  if(tacKnown(p.nat).some(k=>Math.hypot(k.x-ox,k.z-oz)<AO.rear))return false;
  for(const o of G.objs||[]){if(o.r==null)continue;const Y=G.map[o.r]&&G.map[o.r][o.c];if(!Y||Y.owner==null||Y.owner===p.nat)continue;if(Math.hypot(o.c+.5-ox,o.r+.5-oz)<AO.rear)return false;}
  let best=null,bd=AO.join;for(const q of tacPl()){if(q===p||q.nat!==p.nat||q.human||q.mode!=='attack'||q._culm||q._dep)continue;const Q=tacMembers(q);if(!Q.length||Q.length+M.length>TAC.size+1)continue;
    const qc=tacCtr(q);const d=qc?Math.hypot(qc[0]-ox,qc[1]-oz):1e9;if(d<bd){bd=d;best=q;}}
  if(!best)return false;
  for(const u of M){p.mem=p.mem.filter(id=>id!==u.id);best.mem.push(u.id);u.pl=best.id;u.tk={role:'move',at:t};u.hold=false;}
  tacN('ao_rear',M.length);if(typeof planLog==='function')planLog(p.nat,`후방 거점 경계 해제: 전선 ${AO.rear}칸 밖, 분대 ${M.length}개를 전방 소대로`);return true;}
regWrap('tacPlatoon',6999,'ao-rear',function(next,p,K,objs){try{if(!AO.off&&p.mode==='defend'&&p.obj&&!p._pd&&!p._dep&&!p.human&&aiRun(p.nat)){const t=G.time||0;
    if((p._aoT??-99)<=t){p._aoT=t+AO.every;if(aoRear(p,t))return;}}}catch(e){hookErr('tacPlatoon','ao-rear',e);}
  return next(p,K,objs);});
