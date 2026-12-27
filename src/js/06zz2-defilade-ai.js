/* ===================== V7-2: Defilade형 자율 보병 AI · 3단계 자세 · CQB 수류탄 · 기계화 하차 (06zz2-defilade-ai) =====================
   1) 개별 분대 3단계 자세(stand / crouch / prone) 자동·수동 제어
   2) 포탄 낙하 감지 시 다이빙 회피(Dive Reflex) + 경고 말풍선
   3) 화재/붕괴 직전 건물 자동 긴급 탈출
   4) CQB 건물 돌입 전 자동 수류탄 투척(G.grenades) + 플레이어 수동 단축키(연막 Y / 수류탄 I)
   5) 개활지 위기 시 분대장 자율 연막 전개 & 전차/장갑차 피격 시 방어 연막 + 후진 이탈
   6) 산개/밀집(wide / tight) 대형 토글 및 기계화 하차 분산 */

const DEF_AI={
  diveLead:1.4, diveR:2.3,
  grnRange:2.4, grnCd:9, grnRad:1.25, grnDmg:2.2,
  smkCd:14, bldgEscHp:.3
};

function defInitUnit(u){
  if(!u||u._defInit)return;
  u._defInit=1;
  if(UT[u.type].cls==='inf'){
    u._stance='stand';
    u._spread='wide';
    u._smk=2;
    u._grn=3;
  }else if(u.type==='tank'||u.type==='ifv'||u.type==='bmp'){
    u._smk=2;
  }
}

/* 수동/자동 연막탄 투척 */
function defThrowSmoke(u,tx,tz){
  if(!u||!G||u.hp<=0)return false;
  defInitUnit(u);
  const t=G.time||0;
  if((u._smk||0)<=0||(u._smkT||0)>t)return false;
  const x=tx??u.x, z=tz??u.z;
  const r=Math.floor(z), c=Math.floor(x);
  if(!inb(r,c))return false;
  u._smk--; u._smkT=t+DEF_AI.smkCd;
  for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){
    if(Math.abs(dr)+Math.abs(dc)>1)continue;
    if(inb(r+dr,c+dc))G.map[r+dr][c+dc].smoke=Math.max(G.map[r+dr][c+dc].smoke||0,1.2);
  }
  if(typeof pushCallout==='function')pushCallout(u,'연막 전개!');
  bump();
  return true;
}

/* 수동/자동 수류탄 투척 (3D 포물선 아크용 G.grenades 기록) */
function defThrowGrenade(u,tx,tz){
  if(!u||!G||u.hp<=0||UT[u.type].cls!=='inf')return false;
  defInitUnit(u);
  const t=G.time||0;
  if((u._grn||0)<=0||(u._grnT||0)>t)return false;
  const d=Math.hypot(tx-u.x,tz-u.z);
  if(d>DEF_AI.grnRange+.6||d<.3)return false;
  u._grn--; u._grnT=t+DEF_AI.grnCd;
  G.grenades=G.grenades||[];
  G.grenades.push({
    id:(G._gid=(G._gid||0)+1), nat:u.nat, src:u.id,
    x0:u.x, z0:u.z, x1:tx, z1:tz, t0:t, T:.65
  });
  if(typeof pushCallout==='function')pushCallout(u,'수류탄 투척!');
  return true;
}

/* 수류탄 비행·폭발 처리 */
function defGrenadeTick(){
  if(!G.grenades||!G.grenades.length)return;
  const t=G.time||0, keep=[];
  for(const g of G.grenades){
    if(t<g.t0+g.T){keep.push(g);continue;}
    const by=G.units.find(u=>u.id===g.src)||null;
    for(const e of G.units.slice()){
      if(UT[e.type].fly||e.hp<=0)continue;
      const d=Math.hypot(e.x-g.x1,e.z-g.z1);
      if(d<=DEF_AI.grnRad){
        e.supp=Math.max(e.supp||0,2.2);
        const f=Math.max(.25,1-d/DEF_AI.grnRad);
        if(hostile(g.nat,e.nat))harm(e,DEF_AI.grnDmg*f,by,{kind:'blast',x:g.x1,z:g.z1,rad:DEF_AI.grnRad});
      }
    }
    if(typeof FXH==='object'&&typeof FXH.boom==='function'){
      try{FXH.boom(g.x1,g.z1,.25,false,{type:'mortar',pw:.45});}catch(e){}
    }
    bump();
  }
  G.grenades=keep;
}

/* 3단계 자세 갱신 + 자율 생존 행동 */
function defAiTick(dt){
  if(!G||!G.units||G.over)return;
  const t=G.time||0;
  defGrenadeTick();

  for(const u of G.units){
    if(u.hp<=0)continue;
    defInitUnit(u);

    // 1) 보병 3단계 자세 결정 (플레이어 수동 잠금 _stanceLock 우선)
    if(UT[u.type].cls==='inf'){
      const moving=u.path&&u.path.length>0;
      const tile=G.map[u.r]&&G.map[u.r][u.c];
      const inCover=(tile&&tile.t==='bldg')||(typeof dynCoverOf==='function'&&!!dynCoverOf(u))||(typeof trenchAt==='function'&&trenchAt(u.x,u.z));
      if(u._stanceLock){
        u._stance=u._stanceLock;
      }else if((u._diveT||0)>t||(u.supp||0)>.85){
        u._stance='prone';
      }else if(moving){
        u._stance='stand';
      }else if(inCover){
        u._stance='crouch';
      }else if(u.tgt){
        u._stance='prone';
      }else{
        u._stance='crouch';
      }

      // 포복 상태 이동 속도 감속 보정
      if(u._stance==='prone'&&moving){
        u._proneSlow=1;
      }else{
        u._proneSlow=0;
      }
    }
  }

  // 0.4초 주기 전술 자율 판단 (포탄 다이빙, 건물 긴급 탈출, CQB 수류탄, 위기 연막)
  if((G._defT||0)>t)return;
  G._defT=t+.4;

  const shells=G.shells||[];
  for(const u of G.units){
    if(u.hp<=0)continue;

    // A) 보병 자율 생존
    if(UT[u.type].cls==='inf'){
      // A-1. 낙하 임박 포탄 다이빙 회피
      if(shells.length&&(u._diveT||0)<t){
        for(const s of shells){
          const left=s.t0+s.T-t;
          if(left>0&&left<=DEF_AI.diveLead&&Math.hypot(s.x1-u.x,s.z1-u.z)<=DEF_AI.diveR){
            u._diveT=t+2.2;
            u._stance='prone';
            // 예전엔 여기서 x,z를 0.45칸 순간 이동시켰다(벽 검사 없이, 한 틱에). 엎드리기만 한다:
            // 몸을 던져 피하는 움직임은 05zc-cover 포격 피하기가 길찾기로 한다.
            if(typeof pushCallout==='function')pushCallout(u,'포탄! 엎드려!');
            break;
          }
        }
      }

      // A-2. 화재·붕괴 임박 건물 긴급 탈출
      const tile=G.map[u.r]&&G.map[u.r][u.c];
      if(tile&&tile.t==='bldg'&&((tile.fire||0)>.6||(tile.bmax&&tile.bhp/tile.bmax<=DEF_AI.bldgEscHp))){
        let esc=null;
        for(const [dr,dc] of [[1,0],[-1,0],[0,1],[0,-1]]){
          const rr=u.r+dr, cc=u.c+dc;
          const nt=inb(rr,cc)&&G.map[rr][cc];
          if(nt&&nt.t!=='bldg'&&nt.t!=='water'){esc=[cc+.5,rr+.5];break;}
        }
        // 한 건물에서 한 번만: 예전엔 0.4초마다 경로를 [바로 옆 칸] 하나로 덮어써서
        // 위층 병사가 계단 없이 벽을 지나가려 하거나 다른 명령을 계속 잃었다.
        const ek=key(u.r,u.c);
        if(esc&&u._defEsc!==ek){
          const p=typeof pathPts==='function'?pathPts(u,esc[0],esc[1]):[esc];
          if(p&&p.length&&want(u,'reflex','def-bldg-escape',p)){
            u._defEsc=ek;
            if(typeof pushCallout==='function')pushCallout(u,'건물 붕괴! 탈출!');
          }
        }
      }

      // A-3. 건물 안/근접 적에게 자동 수류탄 투척 (CQB 진입 전 제압)
      if((u._grn||0)>0&&(u._grnT||0)<=t){
        const nearE=G.units.find(e=>hostile(u.nat,e.nat)&&e.hp>0&&!UT[e.type].fly&&UT[e.type].cls==='inf'&&Math.hypot(e.x-u.x,e.z-u.z)<=DEF_AI.grnRange&&(!G.fog||typeof seen!=='function'||seen(e,u.nat)));   // 모르는 적(안개 속)에게는 던지지 않는다
        if(nearE){
          const et=G.map[nearE.r]&&G.map[nearE.r][nearE.c];
          if((et&&et.t==='bldg')||(u.supp||0)<1.2)defThrowGrenade(u,nearE.x,nearE.z);
        }
      }

      // A-4. 개활지에서 적 전차/중화기 조우 시 자율 연막 전개
      if((u._smk||0)>0&&(u._smkT||0)<=t&&(u.supp||0)>1.1&&!(tile&&tile.t==='bldg')){
        const threat=G.units.find(e=>hostile(u.nat,e.nat)&&e.hp>0&&(e.type==='tank'||e.type==='ifv'||e.type==='mg')&&Math.hypot(e.x-u.x,e.z-u.z)<7);
        if(threat)defThrowSmoke(u,(u.x+threat.x)/2,(u.z+threat.z)/2);
      }
    }

    // B) 전차·장갑차 피격 시 자동 방어 연막
    if((u.type==='tank'||u.type==='ifv'||u.type==='bmp')&&(u._smk||0)>0&&(u._smkT||0)<=t){
      if(u.hp<UT[u.type].hpMax*.62&&(u.supp||0)>.5){
        defThrowSmoke(u,u.x,u.z);
      }
    }
  }
}

/* 포복 시 이동 속도 감속 훅 */
if(typeof rtMove==='function'){
  const _mv=rtMove;
  rtMove=function(u,dt){
    if(u&&u._proneSlow)dt*=.48;
    return _mv(u,dt);
  };
}

regHook('rtTick',59,'tick:06zz2-defilade-ai',function(dt){
  try{defAiTick(dt);}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}
});
