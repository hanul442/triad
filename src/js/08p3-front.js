/* ===================== 전황 보고: 전선이 밀림·전진, 고립 =====================
   08p-sitrep 카드에 전선 보고를 더한다(사람이 지휘하는 내 세력, 내가 아는 영역 기준).
   - 전선 밀림: 30초 동안 내 땅을 적 땅·교전 지역으로 많이 내줌(12칸 또는 땅의 2.5% 이상) → 그 자리(내준 칸 가운데)와 연막·증원 버튼.
   - 전선 전진: 30초 동안 적 땅을 그만큼 빼앗음(짧게 알림).
   - 고립: 내 전투 부대가 내 땅에서 3칸 넘게 적 땅 안에 혼자 있음 → 연막 버튼. AI 세력 부대는 06z8-front가 스스로 물러난다. */
const SITF={win:30,every:5,min:12,frac:.025,isoD:3,isoFr:2.5};
function sitFront(){const n=G.viewer,t=G.time||0;if(typeof frOf!=='function')return;const F=frOf(n);if(!F)return;const S=G.sit;
  S.frH=S.frH||[];if(!S.frH.length||t-S.frH[S.frH.length-1].t>=SITF.every)S.frH.push({t,own:F.own.slice(),con:F.con.slice()});
  while(S.frH.length>1&&t-S.frH[1].t>=SITF.win)S.frH.shift();
  const old=S.frH[0];if(old&&t-old.t>=SITF.win*.8){const need=Math.max(SITF.min,F.share.land*SITF.frac);
    let lx=0,lz=0,ln=0,gx=0,gz=0,gn=0;
    for(let i=0;i<N*N;i++){const was=old.con[i]?-2:old.own[i],now=F.con[i]?-2:F.own[i];if(was===now)continue;const x=i%N+.5,z=((i/N)|0)+.5;
      if(was===n&&now!==n&&now!==-1){lx+=x;lz+=z;ln++;}else if(now===n&&was!==n&&was!==-1){gx+=x;gz+=z;gn++;}}
    if(ln>=need){const x=lx/ln,z=lz/ln;const pl=sitPlace(x,z)||'전선';sitPut('frLost',{pri:2,x,z,txt:`${pl}: 전선이 밀림`,sub:`${SITF.win}초 동안 영역 ${ln}칸을 내줬습니다`,acts:[['sup','smoke',x,z],['buy','rifle',x,z]],ttl:30});S.frH=[S.frH[S.frH.length-1]];}
    else if(gn>=need){const x=gx/gn,z=gz/gn;const pl=sitPlace(x,z)||'전선';sitPut('frGain',{pri:1,x,z,txt:`${pl}: 전선 전진`,sub:`${SITF.win}초 동안 영역 ${gn}칸을 넓혔습니다`,acts:[],ttl:12});S.frH=[S.frH[S.frH.length-1]];}}
  // 고립된 내 부대
  const mine=G.units.filter(u=>u.nat===n&&!u.dead&&UT[u.type]&&!UT[u.type].fly&&!UT[u.type].logi&&u.type!=='amb');let iso=null;
  for(const u of mine){if(frDistAt(n,n,u.x,u.z)<SITF.isoD)continue;if(mine.some(o=>o!==u&&!UT[o.type].ind&&Math.hypot(o.x-u.x,o.z-u.z)<SITF.isoFr))continue;iso=u;break;}
  if(iso){const k='frIso';sitPut(k,{pri:2,x:iso.x,z:iso.z,txt:`고립: ${UT[iso.type].n} 적 지역 안`,sub:'내 영역에서 떨어져 혼자 있습니다 · 물러나거나 증원을 붙이세요',acts:[['sup','smoke',iso.x,iso.z],['buy',sitReinf([]),iso.x,iso.z]],hold:6});S.frIsoT=t;}
  else if(S.r.has('frIso')&&t-(S.frIsoT||0)>6)sitDrop('frIso');}
if(typeof sitScan==='function'){const _s=sitScan;sitScan=function(){const r=_s.apply(this,arguments);try{sitFront();}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}return r;};}
