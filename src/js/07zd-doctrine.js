/* ===================== DOCTRINE 화면·무전 (05zd-doctrine 규칙의 보이는 쪽) =====================
   지휘 승계·강화 보고(ACE)·총열 교체·매복 돌격을 무전과 전투 기록으로 알린다. 규칙에는 손대지 않는다. */
if(typeof VOX_P==='object')Object.assign(VOX_P,{succ:3,ace:2,barrel:1,amb:3});
/* 무전 문장(succ·ace·barrel·amb)은 07z-vox2 문장표에 있다 */
function docSay(k,o){if(typeof voxEv!=='function'||typeof voxGap!=='function')return;const u=o.u;if(!u)return;
  try{if(!voxHears(u.nat))return;if(isAI(u.nat)&&!voxNear(u)&&k!=='ace')return;if(!voxGap(k+u.nat,k==='barrel'?20:8))return;voxEv(k,o);}catch(e){}}
function docMine(n){return typeof G==='object'&&G&&n===G.viewer&&!isAI(n);}
/* 05zd가 부르는 화면 쪽 갈고리 */
function docSuccFx(u,li){docSay('succ',{u});if(docMine(u.nat)&&typeof L==='function')L(`${UT[u.type].n}: 분대장 쓰러짐, ${li+1}번 병사가 지휘를 넘겨받음`);}
function docAceFx(rep,u){docSay('ace',{u,rep});if(docMine(rep.n)&&typeof L==='function'){const a={green:'충분',amber:'보통',red:'부족'}[rep.ammo];
  L(`${rep.obj.name} 강화·재편성: 탄약 나눔(${a}), 사상자 ${rep.cas}명, 15초 경계`);}}
regHook('rtTick',7900,'doctrine-say',function(dt){if(!G||!G.units||G.over)return;const t=G.time||0;
  for(const u of G.units){if(u._swap>t&&!u._vSw){u._vSw=1;docSay('barrel',{u});}else if(!(u._swap>t))u._vSw=0;
    if(u._ambT===t&&u._ambR&&u._ambR!=='stay')docSay('amb',{u,near:u._ambR==='assault'||u._ambR==='gren'});}});
