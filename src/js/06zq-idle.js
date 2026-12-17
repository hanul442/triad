/* ===================== IDLE: 가만히 선 보병 깨우기 (2026-12-17) =====================
   잰 것(main 618093a, AI끼리 8판 m, tools/idle.mjs): 30초 넘게 서 있고 쏘지도 않는 보병 9.5~12%.
   거점 경계(06zo-ao가 더 넓게 풀도록 고침) 다음으로 큰 몫은 이랬다.
     - 접적 중인데 화력 기반(bof)·측면조가 자리에서 30초 넘게 한 발도 못 쏨(1.1%p): 기억 속 적 자리로 시야만 트였지 실제로 맞힐 적이 없다.
     - 후퇴 뒤 재편성(regroup)에서 사기·전력이 안 돌아와 끝없이 엄폐만(0.8%p): 남은 분대끼리 다시 일어서지 못한다.
     - 행군 목표점이 건물·물 칸이라 길이 안 나와 제자리(0.6%p).
   교범(ATP 3-21.8 2024 분대·소대: 대체·보조 사격 진지, 통합 재편성; FM 3-90 공격: 끊임없는 압박)대로,
   AI 소대의 분대가 오래 놀면 스스로 다음 일을 찾는다(사람 소대는 그대로 — 사람이 시킨 자리를 지킨다).
     1) 접적 중 IW.quiet초 동안 못 쏘면: 초점 적(없으면 가장 가까운 아는 적)이 보이고 사거리 안인 엄폐 자리로 옮긴다(대체 진지).
        방어 소대는 지키는 곳(p.pt·거점) 3.2칸 밖으로 나가지 않는다.
     2) 재편성이 IW.regroup초 넘게 이어지면: 가까운 공격 소대에 붙는다(통합 재편성). 없으면 그대로 기다린다.
     3) 행군 중 IW.quiet초 동안 길을 못 얻으면: 목표 둘레 걸을 수 있는 칸으로 바로 간다.
   끄기: IW.off=1 (tools/tac.mjs L_OFF=iw). */
const IW={off:0,quiet:20,regroup:40,every:3,cd:15,join:20};
function iwNow(){return G.time||0;}
function iwAlt(p,u,K,objs,t){if(!K.length)return false;const R=UT[u.type].rng[1]||4;
  let F=K.find(k=>k.id===p.foc)||null;if(!F||Math.hypot(F.x-u.x,F.z-u.z)>R+6){F=null;let bd=R+6;for(const k of K){const d=Math.hypot(k.x-u.x,k.z-u.z);if(d<bd){bd=d;F=k;}}}
  if(!F)return false;const fx=F.x,fz=F.z;const d0=Math.hypot(fx-u.x,fz-u.z);
  const hold=p.mode==='defend'?(p.pt||(p.obj?[p.obj[1]+.5,p.obj[0]+.5]:null)):null;
  // 적 쪽으로 조금 나아간 곳을 가운데로 찾는다(지금 자리에서는 못 쐈으니)
  const f=d0>R*.75?Math.min(.6,(d0-R*.65)/d0):0;const cx=u.x+(fx-u.x)*f,cz=u.z+(fz-u.z)*f;
  const s=tacSpot(u,cx,cz,[0,.5,1,1.6,2.3],(x,z)=>{const d=Math.hypot(x-fx,z-fz);if(d<1.4||d>R*.9)return -1e9;if(hold&&Math.hypot(x-hold[0],z-hold[1])>3.2)return -1e9;
    if(Math.hypot(x-u.x,z-u.z)<.35)return -1e9;if(!losPt(x,z,tacEye(x,z),fx,fz,F.h))return -1e8;
    return tacCov(x,z,fx,fz,objs)*8-tacExpo(x,z,K,objs,F)*.6-Math.abs(d-R*.65)*.6-Math.hypot(x-u.x,z-u.z)*.7;});
  if(!s||s[0]<-1e7)return false;if(!tacGo(u,s[0],s[1],p.roles&&p.roles[u.id]==='man'?'flank':'bof'))return false;tacN('iw_alt');return true;}
function iwMerge(p,t){const M=tacMembers(p);const c=tacCtr(p);if(!M.length||!c)return false;
  let best=null,bd=IW.join;for(const q of tacPl()){if(q===p||q.nat!==p.nat||q.human||q.mode!=='attack'||q._culm||q._dep||q.st==='retreat'||q.st==='regroup')continue;
    const Q=tacMembers(q);if(!Q.length||Q.length+M.length>TAC.size+2)continue;const qc=tacCtr(q);const d=qc?Math.hypot(qc[0]-c[0],qc[1]-c[1]):1e9;if(d<bd){bd=d;best=q;}}
  if(!best)return false;for(const u of M){p.mem=p.mem.filter(id=>id!==u.id);best.mem.push(u.id);u.pl=best.id;u.tk={role:'move',at:t};u.hold=false;}
  tacN('iw_merge',M.length);if(typeof planLog==='function')planLog(p.nat,`재편성이 길어져 남은 분대 ${M.length}개를 옆 소대로 통합`);return true;}
function iwMarch(p,u,t){if(!p.obj)return false;const [or,oc]=p.obj;const gx=p.pt?p.pt[0]:oc+.5,gz=p.pt?p.pt[1]:or+.5;
  const s=tacSpot(u,gx,gz,[0,.5,1,1.5,2.2,3],(x,z)=>-Math.hypot(x-gx,z-gz));if(!s)return false;
  const P=pathPts(u,s[0],s[1]);if(!P.length)return false;u.path=P;u.dest=[s[0],s[1]];u.tgt=null;u.tgtTile=null;u.tk.at=t;u.tk.role='move';tacN('iw_march');return true;}
function iwPlatoon(p,K0,objs){if(IW.off||p.human||!aiRun(p.nat))return;const t=iwNow();if((p._iwT??-99)>t)return;p._iwT=t+IW.every;
  if(p._stallT&&t<p._stallT)return;
  if(p.st==='regroup'&&t-(p.stT??t)>IW.regroup&&!p._pd&&p.mode!=='defend'){if(iwMerge(p,t))return;}
  const M=tacMembers(p);if(!M.length)return;
  for(const u of M){if(!tacIdle(u)||u.climb||!u.tk){u._iw0=null;continue;}if(u._iw0==null)u._iw0=t;if(u.brk||(u._iwT??-99)>t)continue;
    if(t-(u.firedT??-99)<IW.quiet||t-u._iw0<IW.quiet)continue;   // tk.at은 제자리 지키기(tacHold)가 계속 새로 적으므로 따로 잰다
    let ok=false;
    if(p.st==='contact'||p.st==='assault'){const K=K0.filter(k=>Math.hypot(k.x-u.x,k.z-u.z)<(UT[u.type].rng[1]||4)+6);ok=iwAlt(p,u,K,objs,t);}
    else if(p.st==='move'&&p.mode==='attack'&&u.tk.role==='move'&&!K0.some(k=>Math.hypot(k.x-u.x,k.z-u.z)<TAC.near))ok=iwMarch(p,u,t);
    u._iwT=t+(ok?IW.cd:IW.cd/2);}}
regWrap('tacPlatoon',7000,'idle-wake',function(next,p,K,objs){const r=next(p,K,objs);try{if(tacPl().includes(p))iwPlatoon(p,K,objs);}catch(e){hookErr('tacPlatoon','idle-wake',e);}return r;});
