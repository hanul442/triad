/* ===================== 3D·조작: 교량 실루엣·무너진 다리·임시 다리 (05o2-bridge의 화면 쪽) =====================
   - 온전한 다리: 수면 아래 콘크리트 교각, 양측 연석·강철 가드레일·지주, 강 위 경간 워런 트러스 보강대, 가로등
   - 끊긴 경간: 남은 다리 쪽에서 상판 조각이 꺾여 강물에 처박히고, 절단면에서 휘어진 철근이 튀어나오며 콘크리트 잔해 산재
   - 임시 다리(공병이 놓은 것): 베일리교 스타일 측면 강철 트러스 + 상판 철판 띠
   - 공병 버튼 [다리 복구], 폭약 버튼은 다리에도 쓴다. 무너질 때 물보라와 먼지. */
/* 도로교 칸(철교·끊긴 칸 제외) */
const brRoad=x=>!!(x&&x.br&&x.br!==3&&x.t!=='water');
/* 접속 경사판 길이(칸): 다리 끝에서 뭍 칸 안쪽으로 이만큼 교대가 들어가고, 상판 높이에서 길 높이로 내려온다 */
const BRG_APP=.3;
function brvBuild(){const T=V3.T;if(!V3.brG){V3.brG=new T.Group();V3.brG.name='bridges';V3.scene.add(V3.brG);}const g=V3.brG;
  for(const o of [...g.children]){g.remove(o);if(o.dispose)o.dispose();}
  const slab=[],chunk=[],plate=[],pier=[],steel=[],lamp=[],paint=[];const at=(r,c)=>inb(r,c)?G.map[r][c]:null;

  for(let r=0;r<N;r++)for(let c=0;c<N;c++){const x=G.map[r][c];const [cx,cz]=v3x(r,c);
    if(x.t==='water'&&x.brX){
      const H2=(x.brX.ro||'h')!=='v';
      // 이웃 다리(또는 강가) 쪽에서 상판 반쪽이 꺾여 물에 처박히고 절단면에 휘어진 철근 노출
      for(const s of [-1,1]){const y=H2?at(r,c+s):at(r+s,c);if(!y||y.t==='water'&&!y.br)continue;const h=v3Hash(key(r,c),900+s);
        const L=.32+h*.06,ang=.24+h*.16,dy=Math.sin(ang)*L,dh=Math.cos(ang)*L;const ox=H2?s*(.5-dh):0,oz=H2?0:s*(.5-dh);
        slab.push({x:cx+ox,y:.05-dy,z:cz+oz,sx:H2?L*2:.94,sy:.055,sz:H2?.94:L*2,rz:H2?s*ang:0,rx:H2?0:-s*ang,col:x.brX.rail?'#55524d':'#6f6c66'});
        // 절단면 노출 철근 5가닥
        for(let k=0;k<5;k++){
          const off=(k-2)*.16,rh=v3Hash(key(r,c),960+k*7+s);
          const rx0=H2?cx+ox-s*dh*.95:cx+off,rz0=H2?cz+off:cz+oz-s*dh*.95;
          steel.push({x:rx0,y:.04-dy*1.65+(rh-.5)*.02,z:rz0,
            sx:H2?.22:.01,sy:.01,sz:H2?.01:.22,
            rz:H2?s*(ang+.25+(rh-.5)*.3):0,rx:H2?0:-s*(ang+.25+(rh-.5)*.3),ry:(rh-.5)*.35,col:'#3a2d25'});
        }
      }
      // 물속 부서진 교각 잔재 + 콘크리트 덩어리
      pier.push({x:cx,y:-.08,z:cz,sx:.24,sy:.22,sz:.24,ry:v3Hash(key(r,c),905)*3,col:'#6e6a62'});
      for(let i=0;i<11;i++){const h1=v3Hash(key(r,c),910+i),h2=v3Hash(key(r,c),930+i),h3=v3Hash(key(r,c),950+i);const s=.04+h3*.065;
        chunk.push({x:cx+(h1-.5)*.82,y:.01,z:cz+(h2-.5)*.82,s,sy:s*.55,ry:h1*6,rx:(h2-.5),col:h3<.5?'#6f6b63':'#8c877d'});}
    }
    else if(brRoad(x)&&x.avlb)continue;   // 교량 전차가 펼친 다리는 07zv6-engr가 그린다
    else if(brRoad(x)){
      // 도로교(콘크리트 거더교). 바깥 가장자리에만 난간을 두고(두 줄 다리 가운데엔 없다), 머리 위에 걸리는 구조물은 없다.
      const H2=x.ro!=='v',[ar,ac]=H2?[0,1]:[1,0],[lr,lc]=H2?[1,0]:[0,1];
      const P=(a,l,y,sa,sy,sl,col,ex)=>Object.assign(H2?{x:cx+a,y,z:cz+l,sx:sa,sy,sz:sl,col}:{x:cx+l,y,z:cz+a,sx:sl,sy,sz:sa,col},ex||{});
      const idx=H2?c:r;const run0=!brRoad(at(r-ar,c-ac)),run1=!brRoad(at(r+ar,c+ac));
      // 1. 교각: 두 경간마다(다리 끝 칸은 교대가 받친다) 기둥 둘과 머리 보, 물속 기초
      if(!run0&&!run1&&idx%2===0){for(const s of [-.3,.3]){pier.push(P(0,s,-.15,.13,.34,.13,'#77736b'));pier.push(P(0,s,(typeof WS!=='undefined'?WS.lv:-.19)-.02,.22,.07,.22,'#5f5b54'));}
        pier.push(P(0,0,.0,.16,.05,.96,'#6b6760'));}
      // 1b. 운하 다리(강 칸이 아니라 07g가 상판을 안 그린다): 상판·거더·가운데 점선. 난간은 돌 난간(07g5 rail2)
      if(!x.rv){slab.push(P(0,0,.045,1,.05,1,'#4a4a47'));pier.push(P(0,0,-.025,1,.09,.86,'#8a857b'));
        const L1=brRoad(at(r+lr,c+lc)),L0=brRoad(at(r-lr,c-lc));if(!L0&&!L1)for(const o of [-.25,.25])paint.push(P(o,0,.072,.2,.004,.02,'#e8e4d8'));   // 가운데 점선
        else if(L1&&!L0)for(const d of [-.012,.012])paint.push(P(0,.5+d,.072,1,.004,.012,'#d9b23a'));}   // 두 줄 다리 중앙선
      // 2. 바깥 가장자리: 콘크리트 방호벽 + 강철 난간(지주 셋, 가로대 둘) + 가로등(두 칸마다 엇갈려)
      for(const s of [-1,1]){if(brRoad(at(r+lr*s,c+lc*s)))continue;const e=s*.465;
        if(!x.cnl){slab.push(P(0,e,.09,1.0,.05,.06,'#858178'));
        for(const hY of [.15,.185])steel.push(P(0,e,hY,1.0,.01,.014,'#4c5256'));
        for(const q of [-.33,0,.33])steel.push(P(q,e,.145,.016,.08,.016,'#43484c'));}
        if((idx+(s>0?1:0))%2===0){steel.push(P(0,e,.29,.018,.38,.018,'#5c6368'));steel.push(P(0,e-s*.06,.475,.018,.014,.12,'#5c6368'));lamp.push(P(0,e-s*.12,.465,.07,.016,.05,'#f0e6c8'));}}
      // 3. 다리 끝: 교대(둑에 묻힌 콘크리트 받침)와 접속 경사판. 강이 비스듬하면 둑이 칸 안쪽으로 파여 상판 끝이 떠 보였다
      for(const [end,d] of [[run0,-1],[run1,1]]){if(!end)continue;const nb=at(r+ar*d,c+ac*d);if(!nb||nb.t==='water'&&!nb.br)continue;
        const E=BRG_APP,ang=Math.atan2(.07,E);const a=d*(.5+E/2);
        pier.push(P(a,0,-.16,E,.32,.98,'#7a766e'));
        slab.push(P(a,0,.018,E/Math.cos(ang),.035,.98,'#4a4a47',H2?{rz:-d*ang}:{rx:d*ang}));
        for(const s of [-1,1]){if(brRoad(at(r+lr*s,c+lc*s)))continue;slab.push(P(a,s*.465,.06,E,.05,.06,'#858178',H2?{rz:-d*ang}:{rx:d*ang}));}}
      // 4. 임시 복구 다리(베일리교): 철판 상판 + 양옆 강철 트러스(바깥 가장자리만)
      if(x.rep){
        for(let i=-2;i<=2;i++)plate.push(P(i*.19,0,.078,.17,.014,.8,'#3e423f'));
        for(const s of [-1,1]){if(brRoad(at(r+lr*s,c+lc*s)))continue;const e=s*.44;steel.push(P(0,e,.22,1.0,.02,.024,'#525750'));
          for(const dd of [-.25,.25])steel.push(P(dd,e,.155,.24,.016,.016,'#525750',H2?{rz:dd>0?.65:-.65}:{rx:dd>0?-.65:.65}));}
      }
    }
  }
  const maps=typeof pbrMakeMaps==='function'?pbrMakeMaps(T):null;
  const M=V3.brM||(V3.brM=(()=>{const opt={color:'#ffffff',roughness:.92,flatShading:true};if(maps&&maps.concN){opt.normalMap=maps.concN;opt.roughnessMap=maps.concR;}const m=new T.MeshStandardMaterial(opt);if(typeof v3FowMat==='function')v3FowMat(m);return m;})());
  const Ms=V3.brMs||(V3.brMs=(()=>{const opt={color:'#ffffff',roughness:.52,metalness:.55};if(maps&&maps.armorN){opt.normalMap=maps.armorN;opt.roughnessMap=maps.armorR;}const m=new T.MeshStandardMaterial(opt);if(typeof v3FowMat==='function')v3FowMat(m);return m;})());
  const Ml=V3.brMl||(V3.brMl=(()=>{const m=new T.MeshStandardMaterial({color:'#f5ebd0',emissive:'#ffe8a8',emissiveIntensity:.5,roughness:.4});return m;})());
  const box=V3.brBox||(V3.brBox=new T.BoxGeometry(1,1,1)),dod=V3.brDod||(V3.brDod=new T.DodecahedronGeometry(1,0));
  for(const [L,geo,mat] of [[slab,box,M],[pier,box,M],[chunk,dod,M],[plate,box,Ms],[steel,box,Ms],[lamp,box,Ml],[paint,box,M]]){
    const im=v3Inst(g,geo,mat,L);if(im){im.userData.keepGeo=1;im.userData.keepMat=1;}
  }
  V3.brSeen=G.brV||0;V3.brOf=G;}
if(typeof dsFrame==='function'){const _f=dsFrame;dsFrame=function(now,dt){_f(now,dt);if(V3.on&&G&&V3.scene&&((V3.brSeen!==(G.brV||0))||V3.brOf!==G))try{brvBuild();}catch(e){console.warn(e);}};}
Object.assign(FXH,{
  brFall(r,c,B){if(typeof V3==='undefined'||!V3.on)return;const [x,z]=v3x(r,c);
    if(FXH.splash)try{FXH.splash(x,z,2);}catch(e){}
    if(typeof v3Debris==='function')v3Debris(x,.15,z,18,1.2);if(typeof dsDust==='function')dsDust(x,z,1.4,14000,9,'#9c9384',.1);
    if(typeof v3Burst==='function')v3Burst(x,.2,z,1,'#d8d2c4',3,0);V3.shake=Math.max(V3.shake||0,.12);},
  brFix(r,c){if(typeof V3==='undefined'||!V3.on)return;const [x,z]=v3x(r,c);if(typeof dsDust==='function')dsDust(x,z,.5,4000,3,'#7a7368');}});
/* ---------- 조작 ---------- */
if(typeof ugBar==='function'){const _b=ugBar;ugBar=function(s){let h=_b(s);if(!s||s.nat!==G.viewer||s.type!=='eng')return h;const on=UI.phase==='ug:brfix';
  return h+`<button class="btn sm${on?' primary':''}" data-act="ug:brfix" id="ab-ug-brfix" ${G.nats[s.nat].cp<BRG.fixCost?'disabled':''} title="끊긴 다리 경간에 ${BRG.fixT}초 동안 임시 다리를 놓는다">다리 복구 ${BRG.fixCost}</button>`;};}
if(typeof fortTip==='function'){const _ft=fortTip;fortTip=function(){const p=UI.phase;if(p==='ug:brfix')return '끊긴 다리(강가나 남은 다리에 붙은 칸)를 탭하세요';if(p==='ug:demo')return '폭약을 심을 건물이나 다리를 탭하세요';return _ft();};}
{const _tap=tap;tap=function(k){const p=UI.phase;if(!G||p!=='ug:brfix'||!UI.sel)return _tap(k);const r=kr(k),c=kc(k);
  const grp=typeof ugSel==='function'?ugSel():[UI.sel];let msg=null,ok=0;for(const u of grp){if(u.type!=='eng')continue;const m=brFixOrder(u,r,c);if(m)msg=msg||m;else{ok++;break;}}
  if(!ok&&msg)toast(msg);else if(ok){sfx('click',.6);if(typeof sndRadio==='function')sndRadio('ack');if(typeof v3Ping==='function')v3Ping(c+.5,r+.5,'#e8dcc0');UI.phase='select';}render();};}
if(typeof uInfo==='function'){const _ui=uInfo;uInfo=function(u){let s=_ui(u);if(u.brFix)s+=u.brFix.paid?` · 다리 놓는 중 ${Math.round(u.brFix.t/BRG.fixT*100)}%`:' · 다리 놓으러 가는 중';else if(u.demo&&u.demo.br)s=s.replace(' · 폭약 설치 중','')+' · 다리에 폭약 설치 중';return s;};}
