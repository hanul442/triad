/* ===================== 무리 이동 다듬기(06i5) =====================
   "무리 이동과 길 찾기 다듬기" + "애들 막 이상하게 움직이는것처럼 보이는것도 손보고". tools/traffic.mjs(실제 지도 무리 이동)에 어색함 지표
   (1초 걸음이 120도 넘게 꺾인 횟수, 차량 후진 시간, 10칸당)를 더해 재고 고쳤다. 05o-form·06i3-street·06i4-traffic을 감싸기만 한다. */
const GRP={xHoldCalm:3};
/* 1) 교차로 정지: 적이 알려진 곳 근처에서만 교범(ATP 3-06.11 2024: 교차로는 교전 지역)대로 길게(8초) 선다. 적 소식이 없는 뒤쪽 행군은 모퉁이를 잡거나 3초면 건넌다 */
{const _x=stXing;stXing=function(P,t){const X=P.R._xg;if(X&&X.ph==='hold'&&t-X.t1>GRP.xHoldCalm&&!formThreat(P.R)){X.ph='go';X.t1=t;}return _x(P,t);};}
/* 2) 선두 기다림: 뒤처진 부대가 따라붙는 중이면(초당 GRP.closeV칸 넘게 거리가 줄면) 늦추지 않는다.
   예전에는 모퉁이를 돌 때 차체 뒤 동행 자리가 옆으로 휙 옮겨 거리가 잠깐 늘어난 것만 보고도 대열 전체가 0.4 걸음으로 줄었다 */
GRP.closeV=.15;
{const _ff=formFollow;formFollow=function(f,t){const a=f._fLag;_ff(f,t);const b=f._fLag;
  if(a!=null&&b!=null&&f._fLagT2!=null&&t>f._fLagT2){const v=(a-b)/(t-f._fLagT2);f._fCl=f._fCl==null?v:f._fCl*.6+v*.4;}if(b!=null)f._fLagT2=t;};}
{const _p=formPace;formPace=function(L){const fs=formLead.get(L.id);const P=typeof stG!=='undefined'&&stG.get(L.id);const all=P?P.veh.concat(P.inf):fs;if(!all||!all.length)return _p(L);
  const bak=[];for(const f of all){if((f._fLag||0)>FORM.lagSlow&&(f._fCl||0)>GRP.closeV&&(f._fLag||0)<FORM.lagWait*2.5){bak.push([f,f._fLag]);f._fLag=FORM.lagSlow*.99;}}
  try{return _p(L);}finally{for(const [f,v] of bak)f._fLag=v;}};}
/* 3) 자리를 지나쳤으면 되돌아가지 않고 선다: 앞 부대가 늦추거나 서면 따르던 차량·동행 보병의 자리가 제 뒤로 오는데,
   예전에는 그리로 후진하거나 뒤돌아 걸었다가 다시 앞으로 가기를 되풀이했다(tools/traffic.mjs 어색함: 차량 되돌기·후진, 보병 되돌기).
   가는 쪽(선두 발자국 방향)으로 자리보다 앞에 있고 많이 벗어나지 않았으면 그 자리에서 기다린다. 뒤처진 것이 아니니 선두도 늦추지 않는다 */
GRP.aheadV=1.3;GRP.aheadI=.75;
{const _ff=formFollow;formFollow=function(f,t){_ff(f,t);const F=f.fol;if(!F||!f.path||f.path.length!==1||f.path!==f._fP)return;const L=formUnit(F.L);if(!L)return;
  const e=f.path[0],dx=e[0]-f.x,dz=e[1]-f.z,d=Math.hypot(dx,dz);if(d<.05)return;const [hx,hz]=formHead(L);const al=dx*hx+dz*hz;
  const gv=formGV(f);if(al>=-.04||d>(gv?GRP.aheadV:GRP.aheadI))return;if(-al<d*.5)return;   // 거의 옆으로 비켜 가는 것이면 그대로
  f.path=[];formP(f,f.path);f._fLag=0;};}
/* 4) 동행 보병: 붙은 차량이 서 있거나 뒤로 빼는 동안은 차체 뒤 자리를 쫓아 이리저리 걷지 않는다(1칸 넘게 벌어졌을 때만 다가간다) */
GRP.escHold=1.0;
{const _ff=formFollow;formFollow=function(f,t){_ff(f,t);const F=f.fol;if(!F||F.k!=='esc'||!f.path||!f.path.length||f.path!==f._fP)return;const L=formUnit(F.L);if(!L||!formGV(L))return;
  if((L.vs||0)>.02&&L.path&&L.path.length)return;const e=f.path[f.path.length-1];if(Math.hypot(e[0]-f.x,e[1]-f.z)>GRP.escHold||Math.hypot(f.x-L.x,f.z-L.z)<formHull(L).hl+.15)return;
  f.path=[];formP(f,f.path);f._fLag=0;};}
/* 5) 대형에서 빠지며 갈 곳을 잃은 부대: 사람이 무리로 보낸 부대(by 'ord')가 대열에서 빠진 뒤(05k가 목적지 곁이 찼다고 길을 지운 경우 포함) 길 없이 2초 넘게 서 있고
   원래 갈 자리(F.end)에서 1.2칸 넘게 떨어져 있으면 그리로 보낸다. 사이에 다른 명령을 받았으면(길 끝이 다른 곳) 잊는다 */
GRP.lostWait=2;
{const _d=formDrop;formDrop=function(f,go){const F=f.fol;_d(f,go);if(F&&F.by==='ord'&&F.end&&G.units.includes(f))f._grpEnd={e:F.end.slice(),t:G.time||0,n:0};};}
function grpLost(){const t=G.time||0;for(const u of G.units){const E=u._grpEnd;if(!E)continue;
  if(u.fol||u.hold||u.climb||u.cqb||u.post){u._grpEnd=null;continue;}
  if(u.path&&u.path.length){const e=u.path[u.path.length-1];if(Math.hypot(e[0]-E.e[0],e[1]-E.e[1])>1.2)u._grpEnd=null;E.t=t;continue;}
  if(Math.hypot(u.x-E.e[0],u.z-E.e[1])<1.2){u._grpEnd=null;continue;}
  if(t-E.t<GRP.lostWait*(1+E.n))continue;E.t=t;if(++E.n>4)u._grpEnd=null;   // 길이 안 나오면(다른 부대가 막음) 조금씩 더 기다렸다 다시, 네 번까지
  const P=pathPts(u,E.e[0],E.e[1]);const e=P[P.length-1];if(P.length&&Math.hypot(e[0]-u.x,e[1]-u.z)>.7){u.path=P;u.dest=E.e;}}}
regHook('rtTick',90,'tick:06i5-group',function(dt){if(!G||G.over||!G.units)return;try{grpLost();}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}});
