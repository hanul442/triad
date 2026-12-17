/* ===================== 공병 장비: 교량 전차·지뢰 개척 차량 (수치·이름) =====================
   "공병 장비를 실제 차량으로". 실제 돌파(breach) 작전에는 공병전차(cev)만 있는 게 아니다. 교범의 돌파 순서
   SOSRA(제압·차장·확보·축소·돌격, ATP 3-90.4 연합 병과 기동 돌파 2016·2024 개정 방향)에서 '축소(reduce)'를 맡는
   차량이 따로 있다. 여기서는 그중 두 가지를 실제 장비로 지도에 놓는다. 하는 일(자동)은 09e2-engr.js.

   - 교량 전차 avlb: 전차 차체에 접은 가위식(또는 외팔식) 다리를 싣고 와서, 끊긴 다리 경간·좁은 물길·대전차호 위에
     몇 분 만에 다리를 펼쳐 놓는다. 승무원은 내리지 않는다(장갑 안에서 놓음).
       서방: M1074 연합 강습교(JAB, M1A1 차체, 약 18 m 간격) / 국군: K1 교량전차(K1 차체, 다리 22 m, 약 20 m 간격)
       동구권: MTU-72(T-72 차체, 다리 20 m, 약 18 m 간격).
     한 칸 ≈ 12 m이므로 물길은 한 칸까지만 건넌다(두 칸 = 24 m는 어느 교량 전차로도 못 건넌다).
     다리는 하나만 싣는다. 놓고 나면 보급소에 돌아가 다음 다리를 받아 온다(교량 중대가 다리를 갖다 준다).
   - 지뢰 개척 차량 mclv: 로켓에 매단 선형 장약(호스 모양 폭약)을 앞으로 날려 터뜨려, 지뢰와 철조망을 한꺼번에 날린다.
     서방·국군: M58 MICLIC(길이 약 100 m, 폭약 C-4 약 790 kg, 폭 약 8 m 통로)
     동구권: UR-77 메테오리트(2S1 차체, 장약 2발, 한 발에 약 90 m×6 m 통로)
     선형 장약 2발. 앞에 지뢰 롤러를 달아, 터뜨린 통로를 굴러가며 남은 지뢰까지 확인한다(교범의 '통로 확인 proofing').
     선형 장약은 건물도 크게 부순다(우크라이나에서 UR-77을 시가지에 쓴 사례). 아군이 그 줄 근처에 있으면 쏘지 않는다.
   근거(공개 자료): ATP 3-90.4 Combined Arms Mobility(2016), ATP 3-34.22 공병 작전, 각 장비 공개 제원(위키백과·제조사 자료). */
Object.assign(UT,{
  avlb:{n:'교량 전차',cls:'veh',mv:4,vis:9,rng:[1,6],atk:{inf:2,veh:0,air:0},cost:6,hpMax:13,brg:1,
    desc:'전차 차체에 접은 다리를 싣고 다니는 공병 차량. 무기는 기관총뿐. 끊긴 다리 경간·좁은 물길(한 칸, 약 12 m)·대전차호를 만나면 알아서 다가가 다리를 펼쳐 놓아 전차와 차량이 건너게 함. 다리는 하나, 놓은 뒤에는 보급소에서 다음 다리를 받아 옴'},
  mclv:{n:'지뢰 개척 차량',cls:'veh',mv:4,vis:9,rng:[1,8],atk:{inf:3,veh:0,air:0},cost:6,hpMax:11,mclr:1,
    desc:'선형 장약(로켓에 매단 호스 폭약)으로 앞쪽 약 8칸·폭 반 칸 넘는 통로의 지뢰와 철조망을 한꺼번에 터뜨림. 장약 2발, 보급소에서 다시 채움. 앞의 지뢰 롤러로 그 통로를 굴러가며 남은 지뢰도 걷음. 아군 앞에 적 지뢰·철조망이 보이면 알아서 감'},
});
Object.assign(FLEET_REAL,{
  avlb:['M1074 연합 강습교(JAB)','MTU-72 교량 전차'],
  mclv:['M58 MICLIC 개척차·지뢰 롤러','UR-77 메테오리트']});
if(typeof ROK_REAL==='object')Object.assign(ROK_REAL,{avlb:'K1 교량전차(AVLB)',mclv:'M58 MICLIC 선형 장약·지뢰 롤러'});
if(typeof ROK_DESC==='object')Object.assign(ROK_DESC,{
  avlb:'K1 교량전차. K1 전차 차체에 길이 22 m 가위식 다리를 싣고, 약 20 m 간격을 몇 분 만에 잇는다. 다리는 70톤급 차량까지 견딤',
  mclv:'M58 MICLIC 지뢰지대 개척 선형 장약(약 100 m, C-4 약 790 kg)을 로켓으로 날려 폭 약 8 m 통로를 연다. 앞에 지뢰 롤러'});
/* 증원 메뉴: '공병 장비' 병과를 기갑 뒤에 따로 두고 공병전차도 그리로 옮긴다 */
{const arm=BRANCH.find(b=>b.k==='arm');if(arm)arm.ts=arm.ts.filter(t=>t!=='cev');
 const i=BRANCH.findIndex(b=>b.k==='arm');
 BRANCH.splice(i>=0?i+1:BRANCH.length,0,{k:'engr',n:'공병 장비',d:'장애물을 치우고, 다리를 놓고, 지뢰지대를 연다',ts:['cev','avlb','mclv']});}
/* 표는 공병전차(없으면 전차) 값을 빌린다(09e-fleet) */
Object.assign(FLEET_BASE,{avlb:['cev','tank'],mclv:['cev','tank']});
for(const [t,after] of [['avlb','cev'],['mclv','avlb']])
  if(!TYPES.includes(t)){const i=TYPES.indexOf(after);TYPES.splice(i>=0?i+1:TYPES.length,0,t);}
Object.assign(COOL,{avlb:1.2,mclv:1.2});
Object.assign(SELF_RUN,{avlb:1,mclv:1});
