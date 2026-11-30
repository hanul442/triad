/* ===================== ESCFIX: 호위 차량 왔다 갔다 =====================
   점검(2026-11-30)에서 차량이 판마다 목적지를 1300번 넘게 바꿨고, 그중 760번이 6초 안에 반대로 되돌았다. 거의 다 호위 차량이었다:
   호위 자리(06g2 escSlot)에 다른 차량이 서 있으면 06i4 교통 규칙이 옆 빈자리로 비켜 보내고, 0.4초 뒤 호위가 다시 원래 자리로 부르는 일이 되풀이됐다.
   - 호위 자리에 다른 지상 차량이 서 있으면: 이미 1.9칸 안이면 그 자리에 선다. 멀면 처음부터 그 둘레 빈자리(교통 규칙과 같은 자리)로 간다. */
{const _es=escSlot;escSlot=function(u,s,K){const sl=_es(u,s,K);try{if(!sl||typeof isGV!=='function'||typeof trfFreeSpot!=='function')return sl;
     const occ=G.units.some(o=>o!==u&&isGV(o)&&Math.hypot(o.x-sl[0],o.z-sl[1])<TRF.occR);if(!occ)return sl;
     if(Math.hypot(u.x-sl[0],u.z-sl[1])<1.9)return [u.x,u.z];const p=trfFreeSpot(u,sl[0],sl[1]);return p||sl;}catch(e){return sl;}};}
