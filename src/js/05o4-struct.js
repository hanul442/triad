/* ===================== ST: 건물 뼈대(기둥·내력벽)가 무너져야 건물이 무너진다 =====================
   예전: 맞을 때마다 같은 크기의 구멍이 났고, 50 kg 넘는 폭탄은 55% 확률로 위층 몇 개를 통째로 '날렸다'.
        내구가 30% 밑이면 맨 위층이 한 번 내려앉았고, 다 탄 건물은 주사위로 지붕이 꺼졌다. 맞은 자리와 무너지는 자리가 따로 놀았다.
   지금: 층마다 바깥 네 벽(기둥 줄)과 안쪽 기둥의 남은 힘(0~1)을 적는다(x.st).
   - 맞은 자리: 05o3-scar 구멍(지름 ≈ 1.4 m × kg^⅓)이 그 층 그 벽의 기둥을 끊는다. 큰 구멍은 위아래 층 벽도 조금 상한다.
     지붕을 뚫고 안에서 터진 폭탄(지연 신관·50 kg↑)은 맨 위층 안쪽 기둥과 네 벽을 함께 상하게 한다.
   - 버티는 힘: 층의 힘 = 안쪽 기둥 50% + 바깥 벽 평균 50%. 그 층이 받는 무게(위에 얹힌 층 비율)보다 힘이 모자라면 그 층이 꺾인다.
     맨 아래층은 힘의 60%, 맨 위층은 약 25%만 있으면 버틴다(설계 안전율 약 1.6~2를 게임 어림으로).
     한 벽이 거의 다 끊기면(12% 밑) 위에 두 층 넘게 얹혀 있을 때 그쪽으로 꺾인다.
   - 꺾인 뒤: 위층이 떨어져 아래층을 때린다(떨어진 층 하나마다 아래층이 더 버텨야 한다) → 견디면 거기서 멈추고(위층만 내려앉음, x.lost),
     못 견디면 한 층씩 내려가며 계속 무너진다(진행성 붕괴). 땅까지 가면 건물 칸 전체가 무너진다(약한 벽이 있으면 그쪽으로 쓰러짐, 05q3-fall).
   - 불: 타는 층의 기둥이 약해진다. 목조 주택·강철 트러스 창고는 빨리(지붕부터), 철근 콘크리트는 아주 느리게.
   - 재질 배수(mat): 같은 폭약에 기둥이 끊기는 정도. 판상 조립식(이음매 약함)·벽돌·목조는 크게, 철골 철근 콘크리트 고층은 작게.
   숫자는 공개 자료(구조 안전율, 폭발 구멍 크기 어림)를 바탕으로 한 게임 어림값이다. */
const BSTR={off:0,
  mat:{tower:.42,office:.5,school:.62,apt:.72,panel:.85,shop:.85,factory:.8,ware:.9,villa:1.05,house:1.2},matDef:.75,
  burn:{house:.0095,villa:.0062,ware:.0068,shop:.003,factory:.0035,school:.0022},burnDef:.0016,   // 불 세기 1일 때 타는 층 기둥이 초당 잃는 힘
  need0:.22,needK:.38,      // 버티는 데 필요한 힘 = need0 + needK × (위에 얹힌 층 ÷ 전체 층)
  impact:.09,               // 위층이 떨어져 부딪힐 때 아래층이 더 버텨야 하는 몫(떨어진 층 하나마다)
  sideFail:.08,             // 한 벽 기둥이 이만큼 밑이면 그쪽으로 꺾인다
  sideK:1.5,                // 벽 구멍 지름(m) ÷ 칸 너비(12 m) × 이 값만큼 그 벽 힘이 준다
};
const BSTR_W=12;   // 한 칸 너비(m), 05o3-scar SC.R과 같은 어림
function stMat(x){return BSTR.mat[x.ks]??(x.ind?BSTR.mat.ware:x.dist==='res'&&x.f<=2?BSTR.mat.house:BSTR.matDef);}
function stOf(x){let s=x.st;const n=Math.max(1,x.f);if(!s){s=x.st={o:[],i:[]};}while(s.o.length<n){s.o.push([1,1,1,1]);s.i.push(1);}return s;}
const stR=v=>Math.max(0,Math.round(v*1000)/1000);
/* 층 fl의 힘(0~1). 같은 건물 옆 칸과 맞닿은 벽은 안쪽 벽처럼 친다 */
function stCap(x,fl){const s=stOf(x);const o=s.o[fl]||[1,1,1,1];return .5*(s.i[fl]??1)+.5*(o[0]+o[1]+o[2]+o[3])/4;}
function stNeed(fl,rf,extra){return BSTR.need0+BSTR.needK*Math.max(0,rf-fl)/Math.max(1,rf)+(extra||0);}
/* 맞은 구멍 q(05o3-scar)로 기둥을 끊는다 */
function stHit(r,c,q,kg){const x=G.map[r][c];if(!x||x.t!=='bldg'||!q||BSTR.off)return;const s=stOf(x);const m=stMat(x);const rf=Math.max(1,roofFl(x));
  if(q.s===4){// 지붕: 작은 것은 지붕판만, 큰 폭탄(지연 신관)은 맨 위층 안에서 터진다
    const top=rf-1;if(q._stR>0&&q.R<=q._stR*1.01)return;q._stR=q.R;if(kg>=20){const k=m*Math.cbrt(kg)/4;s.i[top]=stR(s.i[top]-k);for(let j=0;j<4;j++)s.o[top][j]=stR(s.o[top][j]-k*.55);
      if(top>0){s.i[top-1]=stR(s.i[top-1]-k*.45);for(let j=0;j<4;j++)s.o[top-1][j]=stR(s.o[top-1][j]-k*.2);}}
    else s.i[top]=stR(s.i[top]-m*Math.cbrt(kg)*.05);
    return;}
  const dm=2*(q.R-(q._stR||0))*BSTR_W;q._stR=q.R;if(!(dm>.05))return;   // 새로 끊긴 폭(m): 같은 구멍을 또 맞히면 커진 만큼만
  const fl=Math.max(0,Math.min(rf-1,q.fl|0));const k=m*dm/BSTR_W*BSTR.sideK*(.85+Math.random()*.3);
  s.o[fl][q.s]=stR(s.o[fl][q.s]-k);if(kg>=2)s.i[fl]=stR(s.i[fl]-k*.25);   // 구멍으로 들어간 폭압이 안쪽 기둥도 조금
  if(dm>2.2)for(const f2 of [fl-1,fl+1])if(f2>=0&&f2<rf)s.o[f2][q.s]=stR(s.o[f2][q.s]-k*.3);}
/* 가장 낮은 꺾이는 층을 찾고, 위층이 떨어져 아래로 번지는지 본다. {fs, side} 또는 null */
function stFail(x){const s=stOf(x);const rf=Math.max(1,roofFl(x));let fs=-1,side=-1;
  for(let fl=0;fl<rf;fl++){const o=s.o[fl];let lo=0;for(let j=1;j<4;j++)if(o[j]<o[lo])lo=j;
    if(stCap(x,fl)<stNeed(fl,rf)){fs=fl;side=o[lo]<.5*Math.max(o[(lo+2)%4],.01)?lo:-1;break;}
    if(o[lo]<BSTR.sideFail&&rf-fl>=2){fs=fl;side=lo;break;}}
  if(fs<0)return null;
  // 진행성 붕괴: 떨어진 층들이 아래층을 때린다
  const m=rf-fs;for(let k=fs-1;k>=0;k--){if(stCap(x,k)<stNeed(k,rf,BSTR.impact*m))fs=k;else break;}
  return {fs,side,m:rf-fs};}
/* 무너짐을 실제로 일으킨다 */
function stCheck(r,c){const x=G.map[r][c];if(!x||x.t!=='bldg'||BSTR.off||x._stBusy)return;const F=stFail(x);if(!F)return;
  x._stBusy=1;try{
    if(F.fs===0){// 땅까지: 칸 전체 붕괴(약한 벽이 있으면 그쪽으로)
      x._stDir=F.side;if(typeof tacN==='function')tacN('st_total');
      L(`${x.obj!=null&&G.objs[x.obj]?G.objs[x.obj].name+' ':''}기둥이 꺾여 건물이 무너졌다`);
      const f=()=>damageBldg(r,c,x.bhp+x.bmax+1);if(typeof scAs==='function')scAs({x:c+.5,z:r+.5,kg:1,st:1},f);else f();
      return;}
    // 위층만: 꺾인 층부터 위가 아래층 위로 내려앉는다
    const rf0=roofFl(x);x._stSide=F.side;if(typeof tacN==='function')tacN('st_part');
    const s=stOf(x);const n=rf0-F.fs;if(typeof scLose==='function')scLose(r,c,n);else{x.lost=(x.lost||0)+n;bump();}
    // 떨어진 무게로 새 맨 위층이 상한다
    const top=F.fs-1;if(top>=0){s.i[top]=stR(s.i[top]-.06*n);for(let j=0;j<4;j++)s.o[top][j]=stR(s.o[top][j]-.04*n);}
    // 꺾인 쪽이 트였으면 위층 잔해가 그쪽 길로 더 쏟아진다
    if(F.side>=0&&typeof wrkSpill==='function'){const [dr,dc]=[[-1,0],[0,1],[1,0],[0,-1]][F.side];if(inb(r+dr,c+dc)&&G.map[r+dr][c+dc].t!=='bldg'){wrkSpill(r,c,dr,dc,Math.min(.45,.1+.06*n+.02*F.fs));if(typeof wrkNav==='function')wrkNav();}}
    x._stSide=null;
  }finally{x._stBusy=0;}
  // 내려앉은 뒤에도 남은 층이 못 버티면 한 번 더(드묾)
  if(x.t==='bldg'&&stFail(x))stCheck(r,c);}
/* 불: 타는 층의 기둥이 약해진다 */
function stBurn(r,c,dt){const x=G.map[r][c];if(!x||x.t!=='bldg'||BSTR.off||!(x.fire>0))return;const s=stOf(x);const rf=Math.max(1,roofFl(x));
  const rate=(BSTR.burn[x.ks]??(x.dist==='res'&&x.f<=2?BSTR.burn.house:BSTR.burnDef))*x.fire*dt;
  const lo=Math.max(0,Math.floor(x.fireLo??0)),hi=Math.min(rf-1,Math.floor(x.fireFl??0));
  for(let fl=lo;fl<=hi;fl++){const k=fl===rf-1?rate*1.6:rate*.8;   // 지붕 밑 층이 가장 뜨겁다(연기층)
    s.i[fl]=stR(s.i[fl]-k);for(let j=0;j<4;j++)s.o[fl][j]=stR(s.o[fl][j]-k*.6);}}
/* 무너진 잔해가 덮친 길의 부대: 보병은 다치고 차량은 깔린다 */
function stCrush(r,c){if(!G.debris)return;const D=G.debris.filter(d=>d.r===r&&d.c===c&&d.d>=.15);if(!D.length)return;
  for(const u of G.units.slice()){if(UT[u.type].fly||(u.r===r&&u.c===c))continue;const d=D.find(o=>typeof inBox==='function'&&inBox(o,u.x,u.z,.05));if(!d)continue;
    const inf=UT[u.type].cls==='inf';const k=Math.min(1,d.d/.45);
    if(inf)harm(u,Math.max(.5,u.hp*Math.min(.85,(.15+.5*k)*(.7+Math.random()*.6))),null,{kind:'crush'});
    else harm(u,Math.max(.5,u.hp*(.08+.35*k)*(['tank','ifv','bmp','cev','spg','apc'].includes(u.type)?.3:1)),null,{kind:'crush'});}}
regHook('wrkCollapse',5180,'st-crush',function(r,c){try{stCrush(r,c);}catch(e){}});
