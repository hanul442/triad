/* ===================== 안 쏘는 이유 표시 (2026-12-27, 2단계 1) =====================
   사격(rtFight)은 감싸기 16개·훅 4개가 겹겹이 '이번엔 안 쏨'을 정한다. 플레이어 눈에는 부대가 그냥 멍하니 서 있는 것처럼 보였다.
   이제 거부하는 곳마다 이유 코드를 남긴다(nfSet). 맨 바깥(rtFight order 1e9)에서 한 번 정리해 u._noFire에 둔다:
     - 쏘았으면 null. 쏘는 사이 쿨다운(u.cd>0)은 정상 사격이라 앞 이유를 그대로 둔다.
     - 거부한 곳이 이유를 남겼으면 그 이유(가장 바깥 거부가 먼저).
     - 아무도 안 남겼는데 표적이 없으면: 아는 적(적 인지 기록 06zb, 안개 없으면 실제 적) 중 가장 가까운 것이
       사거리 안이면 '시야 없음'(보이지 않거나 사선이 막힘), 사거리 1.6배 안이면 '사거리 밖', 그보다 멀거나 없으면 null(쏠 일 없음).
   화면만 바꾼다: seen()·난수를 부르지 않고(시야 캐시 순서가 바뀌면 판 결과가 바뀐다) 게임 상태를 건드리지 않는다.
   보이는 곳: 부대 정보(uInfo) 한 줄, 3D 이름표 옆 작은 딱지(07zz7 자리, 우리 부대만), ?debug면 모든 부대 머리 위에
   이유 + 지금 길을 정한 출처(02c2-want u._wantSrc, want 밖 옛 코드가 바꿨으면 '옛 코드'). */
const NOFIRE={L:{range:'사거리 밖',nosee:'시야 없음',roe:'사격 금지',supp:'제압',panic:'공황',freeze:'얼어붙음',ammo:'탄약 없음',ff:'아군이 사선에',
  reload:'재장전·총열 교체',move:'이동 중',aim:'조준 중',setup:'거치·방렬 중',ambush:'매복 대기',gun:'무장 파손'},
  rngK:1.6,show:6,debug:false};
try{if(typeof location!=='undefined'&&/[?&]debug\b/.test(location.search))NOFIRE.debug=true;}catch(e){}
/* 거부한 곳이 부른다. 한 번 사격 판단(rtFight 한 번) 안에서 처음 남긴 이유만 쓴다 */
function nfSet(u,code){if(u&&u._nfIn&&!u._nfNow)u._nfNow=code;}
function nfLabel(c){return c?NOFIRE.L[c]||c:'';}
/* 표적이 없을 때: 아는 적까지 거리로 사거리 밖 / 시야 없음을 가른다(seen 안 씀) */
function nfDerive(u){const t=UT[u.type];const R=t&&t.rng?t.rng[1]:0;if(!R)return null;
  if(u._ffB&&u._ffB.t===(G.time||0))return 'ff';   // 06x-ff: 아군이 사선에 있어 거름
  let best=1e9;const air=((t.atk&&t.atk.air)||0)>0;
  if(G.fog&&G._aw&&G._aw[u.nat]){for(const [id,r] of G._aw[u.nat]){if(r.x==null)continue;const d=Math.hypot(r.x-u.x,r.z-u.z);if(d<best)best=d;}}
  else if(!G.fog){for(const e of G.units){if(!hostile(e.nat,u.nat)||e.hp<=0||UT[e.type].fly&&!air)continue;const d=Math.hypot(e.x-u.x,e.z-u.z);if(d<best)best=d;}}
  if(best<=R)return 'nosee';if(best<=R*NOFIRE.rngK)return 'range';return null;}
regWrap('rtFight',1e9,'nofire',function(next,u){if(!u||!G)return next(u);
  const cd0=u.cd||0,f0=u.firedT,a0=u.am;u._nfIn=1;u._nfNow=null;let r;
  try{r=next(u);}finally{u._nfIn=0;}
  if(u.firedT!==f0||a0!=null&&u.am<a0)u._noFire=null;            // 쐈다
  else if(u._nfNow)u._noFire=u._nfNow;                    // 거부한 곳이 이유를 남김(곡사 조준 대기는 cd를 올려도 안 쏜 것)
  else if((u.cd||0)>cd0+.01)u._noFire=null;               // 다른 무기(분대 로켓 등)로 쐈다
  else if(cd0>0){/* 쏘는 사이: 그대로 */}
  else u._noFire=u.hp>0?nfDerive(u):null;
  u._nfNow=null;return r;});
/* 부대 정보 한 줄: 우리 부대만(적의 사정을 알려 주지 않는다) */
{const _ui=uInfo;uInfo=function(u){let s=_ui(u);try{if(u&&G&&u._noFire&&(u.nat===G.viewer||!G.fog))s+=` · 안 쏨: ${nfLabel(u._noFire)}`;}catch(e){}return s;};}
/* ?debug: 지금 이 부대 길을 정한 출처 */
function nfWantSrc(u){const w=u._want;if(!u._wantSrc)return u.path&&u.path.length?'옛 코드':'';return w&&u.path===w.path?u._wantSrc:'옛 코드';}
/* 3D 딱지: 07zz7-plan-viz의 '제압·탄약부족' 자리를 이유 표시로 바꾼다(그 코드는 u.sup를 봐서 제압을 한 번도 못 띄웠다) */
regHook('occLabels',8876,'nofire',function(want){
  if(!G||typeof V3==='undefined'||V3.press)return;const n=G.viewer;
  let shown=0;
  for(const u of G.units||[]){if(UT[u.type].fly||u.inV)continue;
    const mine=n!=null&&u.nat===n;if(!NOFIRE.debug&&(!mine||shown>=NOFIRE.show))continue;
    const c=u._noFire;let txt=c?nfLabel(c):'';
    if(NOFIRE.debug){const s=nfWantSrc(u);if(s)txt+=(txt?' · ':'')+'길: '+s;if(!txt)continue;}
    else{const dry=typeof amFrac==='function'&&amMax(u)>0&&amFrac(u)<.25;
      if(!c||c==='move'||c==='aim'){if(!dry)continue;txt='탄약부족';}}   // 움직이거나 겨누는 건 늘 있는 일이라 평소엔 안 띄운다
    const y=(typeof v3TopAt==='function'?v3TopAt(u.x,u.z):0)+.48;
    const col=c==='ammo'||txt==='탄약부족'?'#ff9838':c==='supp'||c==='panic'||c==='freeze'?'#ff5a52':c==='roe'||c==='ambush'?'#8fd3ff':'#e8d58a';
    want.set('unf_'+u.id,{html:`<span>${txt}</span>`,cls:'v3c v3aw',col,p:[u.x,y,u.z]});shown++;}
});
