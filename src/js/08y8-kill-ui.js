/* ===================== 킬체인 화면 (06zf-kill) =====================
   - 안개 속 적 기지 시설은 우리가 알 때만 보인다(전에는 지형처럼 늘 보였다): 지금 그 칸이 보이거나, 표적 목록의 좌표가 맞을 때.
   - 3D: 알고 있는 적 시설 위에 표적 표시(탐지·식별·사격·평가 단계), 작은 지도: 표적 네모·전파 탐지 원.
   - 사후 평가(AAR) 표에 킬체인 줄. */
const KCV={col:{det:'#d8cfa8',nom:'#ff6a4d',fire:'#ffb347',bda:'#9fc3e6',done:'#8a8f94'},
  ph:{det:'탐지',nom:'표적',fire:'사격 중',bda:'평가 중',done:'사격 중지'},glyph:{fbat:'포',toc:'지',asp:'탄',farp:'헬',cpost:'지'}};
const kcvAll=()=>!G||!G.fog||(typeof specOn==='function'&&specOn()&&UI.specVis==='all');
/* 보는 세력이 이 적 시설을 아는가 */
function kcvKnows(n,f){if(f.nat===n)return true;const V=visSet(n);if(V.has(key(Math.floor(f.z),Math.floor(f.x))))return true;
  const T=G.kc&&G.kc[n]&&G.kc[n].list.get('f'+f.id);return !!(T&&T.lv>=2&&Math.hypot(T.x-f.x,T.z-f.z)<.6);}
regHook('v3FortFrame',8880,'kc-fog',function(){if(KC.off||kcvAll()||!V3.fortObj)return;const n=G.viewer;if(n==null)return;
  for(const f of G.forts||[]){if(!f.base||f.nat===n)continue;const o=V3.fortObj.get(f.id);if(!o||!o.visible)continue;if(!kcvKnows(n,f))o.visible=false;}});
/* 3D 표적 글자 */
regHook('occLabels',8880,'kc',function(want){if(KC.off||kcvAll()||typeof V3==='undefined'||V3.press)return;const n=G.viewer;if(n==null)return;let k=0;
  for(const T of kcList(n)){if(T.k!=='fort'||k>=8)continue;k++;const col=KCV.col[T.ph]||'#ff6a4d';
    const s=T.lv<3?`? ${kcLabel(T)}`:`${KCV.ph[T.ph]||'표적'} · ${kcName(T)}${T.res==='?'?' (평가 불가)':T.res==='dmg'?' (피해)':''}`;
    want.set('kc'+T.key,{html:`<span>${s}</span>`,cls:'v3c v3aw',col,p:[T.x,(typeof v3TopAt==='function'?v3TopAt(T.x,T.z):0)+.45,T.z]});}});
/* 작은 지도 */
regHook('mmOverlay',8880,'kc',function(g){if(KC.off||kcvAll()||typeof mmTo!=='function')return;const n=G.viewer;if(n==null)return;
  g.save();g.font='bold 8px sans-serif';g.textAlign='center';g.textBaseline='middle';
  for(const T of kcList(n)){if(T.k!=='fort')continue;const [x,y]=mmTo(T.x,T.z);const col=KCV.col[T.ph]||'#ff6a4d';
    if(T.lv<3){const R=Math.max(4,Math.abs(mmTo(T.x+(T.err||1.2),T.z)[0]-x));g.setLineDash([2,2]);g.strokeStyle=col;g.lineWidth=1.2;g.beginPath();g.arc(x,y,R,0,6.283);g.stroke();g.setLineDash([]);
      g.fillStyle=col;g.fillText('?',x,y);continue;}
    g.fillStyle='rgba(6,9,12,.85)';g.fillRect(x-5,y-5,10,10);g.strokeStyle=col;g.lineWidth=1.5;g.strokeRect(x-5,y-5,10,10);g.fillStyle=col;g.fillText(KCV.glyph[T.ty]||'◆',x,y+.5);}
  g.restore();});
/* 사후 평가 자료: 세력별 킬체인 */
regWrap('chronRecord',9810,'kc-aar',function(next){const r=next();try{if(r&&r.aar&&r.aar.nat&&G.kc)for(const n in r.aar.nat){const K=G.kc[n];if(!K)continue;const s=K.st;
    r.aar.nat[n].kc={det:s.det,id:s.id,fire:s.fire,kill:s.kill,unk:s.unk,s2s:s.s2sN?Math.round(s.s2s/s.s2sN):null,lost:Object.values((G.base&&G.base[n])||{}).reduce((a,S)=>a+(S.lost||0),0)};}}catch(e){hookErr('chronRecord','kc-aar',e);}return r;});
function kcvAarRow(x){const k=x&&x.kc;if(!k||!(k.id||k.fire||k.lost))return '—';
  return `${k.kill}<small> 파괴 · 사격 ${k.fire} · 식별 ${k.id}${k.s2s!=null?` · 식별→사격 ${k.s2s}초`:''}${k.lost?` · 우리 시설 피해 ${k.lost}`:''}</small>`;}
/* 설명서 */
regWrap('manualHtml',8880,'kc-man',function(next){let h=next.apply(this,arguments);try{h+=manSec('kc','킬체인 · 탐지 → 식별 → 사격 → 피해 평가',manL([
  '적 기지 시설(지휘소·탄약 보급소·포병 화력진지·헬기 전진기지·야전 지휘소)과 고가치 장비(다연장·자주포·박격포 차량·자주대공포·지휘 차량)는 세력마다 <b>표적 목록</b>에 올라 단계를 밟습니다.',
  `<b>탐지</b>: 무언가 있다. 우리 전자전팀이 ${KC.df.R}칸 안 적 지휘소의 무전 전파 방향을 잡으면(오차 1~2칸) 작은 지도에 점선 원과 '?'가 뜹니다. 멀리서 시설 모양만 보여도 '미상 시설'입니다.`,
  `<b>식별</b>: 무슨 시설인지 압니다. ${KC.idR}칸 안에서 보거나, 드론·항공기로 ${KC.idAir}칸 안에서 보거나, 적 포병 진지에서 날아온 포탄이 우리 곁에 떨어지면 대포병 레이더가 ${KC.cbr.delay}초 뒤 진지를 잡습니다.`,
  '<b>안개</b>: 적 기지 시설은 이제 우리가 알 때만 보입니다. 식별한 시설은 지금 안 보여도 그 좌표로 포병·전투기·미사일을 부를 수 있습니다(움직이는 장비는 방금 본 것만).',
  `<b>알아서 하는 일</b>: 쉬고 있는 정찰드론은 탐지만 된 시설과 평가 못 한 표적을 보러 갑니다. 지휘소가 살아 있으면 ${KC.uav.every}초마다 지휘소 무인기가 떠서 적 출발 지역의 시설이 있을 만한 곳을 보고 돌아옵니다. 쉬고 있는 곡사 화기(박격포 차량·다연장 등)는 사거리 안의 식별된 표적을 스스로 쏩니다(직접 명령한 부대는 빼고). AI와 부관은 지휘점수로 전투기·포병·미사일을 불러 시설을 칩니다.`,
  `<b>피해 평가</b>: 탄착 뒤 누가 그 자리를 보고 있으면 파괴·피해·빗나감·이미 옮겨 감을 압니다. 피해·빗나감이면 다시 칩니다(최대 ${KC.reatk}번 더). 아무도 못 보면 '평가 불가'로 드론을 보내 확인하고, ${KC.bdaWait}초 뒤에도 모르면 한 번 더 칠 수 있습니다.`,
  '포병 화력진지는 쏘고 나서 자리를 옮기므로, 옛 좌표로 쏜 대포병 사격은 빗나갈 수 있습니다. 우리 진지도 마찬가지입니다.',
  '사후 평가 표의 <b>킬체인</b> 줄에서 파괴한 표적, 사격 횟수, 식별부터 첫 사격까지 걸린 평균 시간, 우리 시설이 부서진 횟수를 봅니다.']));}catch(e){}return h;});
