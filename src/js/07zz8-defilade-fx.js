/* ===================== V7-3: 3D 전장 디테일 연출 (07zz8-defilade-fx) =====================
   1) 3단계 보병 자세(기립/웅크림/포복) & 산개(wide) 3D 반영
   2) 수류탄 투척 노란 포물선 아크 + 투사체(G.grenades)
   3) 선택 부대 이동 점선 경로(노란/주황 화살표) + 공중보급 투하 상자 마커
   4) 전장 말풍선 무전(G.callouts) & 안개 속 적 최종 목격 고스트 마커(? + 경과초)
   5) 이동 차량 흙먼지/눈먼지 파티클 + 건물 내부 선택 시 지붕 컷어웨이 강조 */

/* 1·2·3·5번(자세·수류탄 아크·경로 점선·차량 먼지·지붕 컷어웨이)의 v3DefSync는 있지도 않은 v3Render를 감싸 한 번도 돌지 않았고,
   돌았다면 매 프레임 재질·도형을 새로 만들어 메모리가 샜다. 2026-12-15 지움. 되살리려면 도형·재질을 한 번만 만들어 재사용할 것. */

/* 3D 라벨 훅: 전장 말풍선 무전(G.callouts) & 안개 속 적 최종 목격 고스트 마커 */
if(typeof occLabels==='function'){
  const _occ=occLabels;
  occLabels=function(want,vs,vn){
    _occ(want,vs,vn);
    if(!G||V3.press)return;
    const t=G.time||0;
    // 말풍선 무전 표시
    for(const c of G.callouts||[]){
      if(c.exp<=t)continue;
      const u=G.units.find(o=>o.id===c.uid);
      if(!u||u.hp<=0)continue;
      if(G.fog&&u.nat!==G.viewer&&vs&&!vs.has(key(u.r,u.c)))continue;
      const y=(typeof v3TopAt==='function'?v3TopAt(u.x,u.z):0)+.95;
      want.set('cal_'+c.uid,{html:`<span>${c.txt}</span>`,cls:'v3c v3aw v3say',col:'#f8fafc',p:[u.x,y,u.z]});   // 예전엔 Map에 push를 불러 이름표 갱신이 통째로 멈췄다(09k-hud)
    }
    // 안개 속 적 최종 목격 고스트 마커(? + 경과초)
    if(G.fog&&typeof memOf==='function'){
      const M=memOf(G.viewer);
      let shown=0;
      for(const id in M){
        if(shown>=8)break;
        const p=M[id];
        if(!p||t-p.t>35||t-p.t<2)continue;
        const r=Math.floor(p.z),c=Math.floor(p.x);
        if(vs&&vs.has(key(r,c)))continue;
        const sec=Math.round(t-p.t);
        const y=(typeof v3TopAt==='function'?v3TopAt(p.x,p.z):0)+.65;
        want.set('gh_'+id,{html:`<span>? ${sec}초 전</span>`,cls:'v3c v3aw v3gh',col:'#fca5a5',p:[p.x,y,p.z]});
        shown++;
      }
    }
  };
}
