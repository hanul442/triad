/* ===================== 3D·조작: 교량 실루엣·무너진 다리·임시 다리 (05o2-bridge의 화면 쪽) =====================
   - 온전한 다리: 수면 아래 콘크리트 교각, 양측 연석·강철 가드레일·지주, 강 위 경간 워런 트러스 보강대, 가로등
   - 끊긴 경간: 남은 다리 쪽에서 상판 조각이 꺾여 강물에 처박히고, 절단면에서 휘어진 철근이 튀어나오며 콘크리트 잔해 산재
   - 임시 다리(공병이 놓은 것): 베일리교 스타일 측면 강철 트러스 + 상판 철판 띠
   - 공병 버튼 [다리 복구], 폭약 버튼은 다리에도 쓴다. 무너질 때 물보라와 먼지. */
function brvBuild(){const T=V3.T;if(!V3.brG){V3.brG=new T.Group();V3.brG.name='bridges';V3.scene.add(V3.brG);}const g=V3.brG;
  for(const o of [...g.children]){g.remove(o);if(o.dispose)o.dispose();}
  const slab=[],chunk=[],plate=[],pier=[],steel=[],lamp=[];const at=(r,c)=>inb(r,c)?G.map[r][c]:null;
  const nearWater=(r,c)=>{for(const [dr,dc] of [[-1,0],[1,0],[0,-1],[0,1]]){const y=at(r+dr,c+dc);if(y&&y.t==='water')return true;}return false;};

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
    else if(x.br&&x.t!=='water'){
      const H2=x.ro!=='v';
      const overW=nearWater(r,c);
      // 1. 콘크리트 교각(수면 아래까지 기둥 2개 + 상부 교각 보)
      if(overW||(r+c)%2===0){
        for(const s of [-.34,.34]){
          pier.push(H2?{x:cx,y:-.14,z:cz+s,sx:.14,sy:.36,sz:.14,col:'#77736b'}:{x:cx+s,y:-.14,z:cz,sx:.14,sy:.36,sz:.14,col:'#77736b'});
        }
        pier.push(H2?{x:cx,y:.025,z:cz,sx:.18,sy:.05,sz:.9,col:'#6b6760'}:{x:cx,y:.025,z:cz,sx:.9,sy:.05,sz:.18,col:'#6b6760'});
      }
      // 2. 양측 콘크리트 연석 + 강철 가드레일(지주 3개 + 수평 2단 레일)
      for(const s of [-.45,.45]){
        slab.push(H2?{x:cx,y:.072,z:cz+s,sx:1.0,sy:.038,sz:.065,col:'#858178'}:{x:cx+s,y:.072,z:cz,sx:.065,sy:.038,sz:1.0,col:'#858178'});
        for(const hY of [.115,.15]){
          steel.push(H2?{x:cx,y:hY,z:cz+s,sx:1.0,sy:.012,sz:.016,col:'#4c5256'}:{x:cx+s,y:hY,z:cz,sx:.016,sy:.012,sz:1.0,col:'#4c5256'});
        }
        for(const p of [-.35,0,.35]){
          steel.push(H2?{x:cx+p,y:.115,z:cz+s,sx:.018,sy:.085,sz:.018,col:'#43484c'}:{x:cx+s,y:.115,z:cz+p,sx:.018,sy:.085,sz:.018,col:'#43484c'});
        }
      }
      // 3. 임시 복구 다리(베일리교 철판 + 양측 강철 트러스) vs 상설 강교(워런 트러스 측면 빔)
      if(x.rep){
        for(let i=-2;i<=2;i++)plate.push(H2?{x:cx+i*.19,y:.078,z:cz,sx:.17,sy:.014,sz:.8,col:'#3e423f'}:{x:cx,y:.078,z:cz+i*.19,sx:.8,sy:.014,sz:.17,col:'#3e423f'});
        for(const s of [-.44,.44]){
          steel.push(H2?{x:cx,y:.22,z:cz+s,sx:1.0,sy:.02,sz:.024,col:'#525750'}:{x:cx+s,y:.22,z:cz,sx:.024,sy:.02,sz:1.0,col:'#525750'});
          for(const d of [-.25,.25]){
            steel.push(H2?{x:cx+d,y:.155,z:cz+s,sx:.24,sy:.016,sz:.016,rz:d>0?.65:-.65,col:'#525750'}
                        :{x:cx+s,y:.155,z:cz+d,sx:.016,sy:.016,sz:.24,rx:d>0?-.65:.65,col:'#525750'});
          }
        }
      }else if(overW){
        // 상설 강교 측면 강철 트러스 + 교량 가로등(교차 배치)
        for(const s of [-.45,.45]){
          steel.push(H2?{x:cx,y:.27,z:cz+s,sx:1.0,sy:.024,sz:.028,col:'#49525a'}:{x:cx+s,y:.27,z:cz,sx:.028,sy:.024,sz:1.0,col:'#49525a'});
          for(const d of [-.25,.25]){
            steel.push(H2?{x:cx+d,y:.175,z:cz+s,sx:.32,sy:.018,sz:.018,rz:d>0?.72:-.72,col:'#49525a'}
                        :{x:cx+s,y:.175,z:cz+d,sx:.018,sy:.018,sz:.32,rx:d>0?-.72:.72,col:'#49525a'});
          }
        }
        if((r+c)%2===0){
          // 상부 횡방향 트러스 보 + 가로등 기둥
          steel.push(H2?{x:cx,y:.27,z:cz,sx:.024,sy:.024,sz:.92,col:'#49525a'}:{x:cx,y:.27,z:cz,sx:.92,sy:.024,sz:.024,col:'#49525a'});
          const side=(r+c)%4===0?.44:-.44;
          steel.push(H2?{x:cx,y:.22,z:cz+side,sx:.016,sy:.32,sz:.016,col:'#5c6368'}:{x:cx+side,y:.22,z:cz,sx:.016,sy:.32,sz:.016,col:'#5c6368'});
          lamp.push(H2?{x:cx,y:.37,z:cz+side*.84,sx:.05,sy:.016,sz:.07,col:'#f0e6c8'}:{x:cx+side*.84,y:.37,z:cz,sx:.07,sy:.016,sz:.05,col:'#f0e6c8'});
        }
      }
    }
  }
  const maps=typeof pbrMakeMaps==='function'?pbrMakeMaps(T):null;
  const M=V3.brM||(V3.brM=(()=>{const opt={color:'#ffffff',roughness:.92,flatShading:true};if(maps&&maps.concN){opt.normalMap=maps.concN;opt.roughnessMap=maps.concR;}const m=new T.MeshStandardMaterial(opt);if(typeof v3FowMat==='function')v3FowMat(m);return m;})());
  const Ms=V3.brMs||(V3.brMs=(()=>{const opt={color:'#ffffff',roughness:.52,metalness:.55};if(maps&&maps.armorN){opt.normalMap=maps.armorN;opt.roughnessMap=maps.armorR;}const m=new T.MeshStandardMaterial(opt);if(typeof v3FowMat==='function')v3FowMat(m);return m;})());
  const Ml=V3.brMl||(V3.brMl=(()=>{const m=new T.MeshStandardMaterial({color:'#f5ebd0',emissive:'#ffe8a8',emissiveIntensity:.5,roughness:.4});return m;})());
  const box=V3.brBox||(V3.brBox=new T.BoxGeometry(1,1,1)),dod=V3.brDod||(V3.brDod=new T.DodecahedronGeometry(1,0));
  for(const [L,geo,mat] of [[slab,box,M],[pier,box,M],[chunk,dod,M],[plate,box,Ms],[steel,box,Ms],[lamp,box,Ml]]){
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
