/* ===================== MEN2: 분대원 개별 판단 1단계 (계획 v2 묶음 L-2, 명세 M4-3) =====================
   지금까지 분대 사격은 분대 기준점(분대장 자리)에서 판정했다: 병사 한 명이라도 표적을 보면 분대 전체(VOLLEY발)가
   같은 명중률로 쐈다(05f-men은 '누가 쏘는 모습인지'만 골랐다). 명세 M4-3은 판정 주체를 분대(u)에서 병사(m)로
   단계적으로 옮기라고 한다. 이 파일이 그 1단계다(이동·길찾기는 여전히 분대 점이 한다):
     1) 개별 시야 화력: 분대 화력 = 지금 쏠 수 있는 병사 중 자기 자리에서 표적이 직접 보이는 병사 몫.
        장전 중·출발 대기·엎드려 기는 중(개별 제압)·쓰러진 병사는 빼고, 자기 자리에서 표적이 보이는 병사 수가
        한 번에 쏘는 수(VOLLEY)보다 적으면 그만큼 명중이 준다(최소 40%: 안 보이는 병사도 소리·섬광 쪽으로 쏜다).
        → 모퉁이 하나 뒤에 반쯤 숨은 분대, 창가 한 곳만 트인 분대는 화력이 약하다.
     2) 개별 근접 응사: 병사 바로 곁(0.35칸 ≈ 4m) 적은 분대가 다른 적을 겨누는 중이라도 그 병사가 먼저 쏜다
        (자기 방어, 판정은 그 병사 몫 한 발).
     3) 개별 경계 반응: 분대가 움직이는 중에 병사 한 명이 2.5칸 안 적을 처음 보면 분대에 위협 방향을 알린다
        (05f-men 번갈아 이동·엎드림이 그 방향으로 돈다).
   끄기: MEN2.off=1 (측정용). */
const MEN2={off:0,minK:.4,near:.35,warnR:2.5,selfCd:1.1};
/* 지금 쏠 수 있는 병사(쓰러짐·장전·출발 대기·기는 중 제외) */
const men2Ready=m=>menAct(m)&&m.rl<=0&&m.lag<=0&&!(m.pr>0&&m.crawl);
/* 이 분대가 이 표적에 낼 수 있는 화력 비율 [MEN2.minK, 1] */
function men2Frac(a,d){const M=a._men;if(!M)return 1;const R=M.filter(men2Ready);
  const need=Math.min(R.length,(typeof volleyOf==='function'?volleyOf(a):VOLLEY[a.type])||1);
  // 3단계(06zn3-mfire): 병사들이 표적을 나눠 쏘면 이 표적을 맡은 병사 몫만큼(나눠도 분대 전체 화력은 한 번 일제사격을 넘지 않는다)
  const SP=a._mSplit;if(SP){let v=0;for(const m of R)if(SP.set.has(m.i))v++;return Math.max(.05,Math.min(1,v/Math.max(need,SP.T,1)));}
  if(R.length<2)return 1;
  const see=menSees(a,d);let v=0;for(const m of R)if(see(m))v++;
  return Math.max(MEN2.minK,Math.min(1,MEN2.minK+(1-MEN2.minK)*v/need));}
regWrap('rtShoot',6999.5,'men2',function(next,a,d){if(MEN2.off||UT[a.type].cls!=='inf'||UT[a.type].ind||UT[a.type].fly||!a._men||UT[d.type].fly)return next(a,d);
  const k=men2Frac(a,d);if(k>=1)return next(a,d);
  a._mk=k;tacN('men2_part');try{return next(a,d);}finally{a._mk=null;}});
regWrap('hitP',6999.5,'men2',function(next,a,d){const h=next(a,d);if(!a._mk||!h||!(h.p>0))return h;return Object.assign({},h,{p:h.p*a._mk});});
/* 근접 응사·경계 반응 (0.5초마다) */
function men2Tick(){if(MEN2.off||!G||!G.units)return;const t=G.time||0;if((G._m2T||0)>t)return;G._m2T=t+.5;
  for(const u of G.units.slice()){const ty=UT[u.type];if(ty.cls!=="inf"||ty.ind||ty.fly||!u._men||u.climb||!G.units.includes(u))continue;
    const R=MEN2.warnR;let near=null,nd=1e9,warn=null;
    for(const e of G.units){if(e.nat===u.nat||UT[e.type].fly)continue;const dx=e.x-u.x,dz=e.z-u.z;if(dx*dx+dz*dz>R*R)continue;
      if(G.fog&&!seen(e,u.nat))continue;const see=menSees(u,e);
      for(const m of u._men){if(!men2Ready(m))continue;const q=Math.hypot(m.x-e.x,m.z-e.z);
        if(q<MEN2.near&&q<nd&&UT[e.type].cls==='inf'&&canHit(u,e)&&see(m)){nd=q;near={e,m};}
        if(!warn&&u.path&&u.path.length&&see(m))warn=e;}}
    if(warn&&!(t-(u._thr?u._thr[2]:-99)<3)){u._thr=[warn.x,warn.z,t];tacN('men2_warn');}
    if(near&&(u._m2s||0)<=t&&(u.cd||0)>0&&u.tgt!==near.e.id){// 분대는 다른 데를 겨누는 중(재장전 대기): 곁의 병사 혼자 응사
      u._m2s=t+MEN2.selfCd;const {e,m}=near;const h=hitP(u,e);const k=(typeof volleyOf==='function'?volleyOf(u):VOLLEY[u.type])||1;
      m.aim=[e.x,e.z];m.ft=t;u._sh=[m.i];
      if(Math.random()<h.p){const dmg=Math.round(rawDmg(u,e,false)/k*DPS_K*COOL[u.type]*10)/10;if(dmg>0){harm(e,dmg,u,{kind:'bullet',hits:1});if(e.hp<=0&&G.units.includes(e))kill(e,u);}}
      e._thr=[u.x,u.z,t];e._hitT=t;tacN('men2_self');}}}
regHook('rtTick',6999.5,'men2',function(){men2Tick();});
