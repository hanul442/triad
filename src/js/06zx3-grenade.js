/* ===================== GRENADE: 날아온 수류탄을 보고 피하기·되던지기 (심화 계획 6번, 2026-12-28) =====================
   지금까지 근접 수류탄(06c4 d3Gren)은 던지는 순간 터졌다. 실제 세열 수류탄은 손을 떠난 뒤 약 4초(K413·M67 신관 3~5초) 뒤에 터지고,
   그 사이 떨어진 곳 둘레 병사가 "수류탄!"을 외치며 엎드리거나 몸을 날려 피한다. 가끔은 주워 되던진다.
   - 던지면 GRN.fly초 날아가 떨어지고, 떨어진 뒤 GRN.fuze초 지나 터진다(G.grn, 저장하지 않음).
   - 떨어진 자리 GRN.see칸 안의 적 병사는 떨어진 뒤 GRN.react초 안에 알아챌 수 있다:
     알아챌 확률 = GRN.p + 계급×GRN.rank − 긴장×GRN.stz (건물 밖·안 같은 공간일 때만, 얼어붙은 병사는 못 함).
     알아챈 병사는 엎드리고(m.pr), 수류탄에서 멀어지는 쪽으로 GRN.dive칸까지 몸을 날린다(벽은 넘지 않음).
     첫 번째로 알아챈 병사가 "수류탄!"을 외치면 분대 모두가 알아챌 확률이 오른다.
   - 되던지기: 수류탄 GRN.back칸 안에서 알아챈 숙련 이상 병사는 GRN.backP 확률로 주워 던진 분대 쪽으로 되던진다
     (남은 신관이 짧아 던진 쪽 곁에서 터진다).
   - 터질 때는 예전과 같은 피해(06c4 d3GrenBoom)를 받는다. 엎드림·거리 효과는 05k blastMen이 이미 계산한다.
     표적 분대가 아니어도 터지는 자리 GRN.hit칸 안의 다른 적 분대도 같이 맞는다(같은 편은 06c4가 던지기 전에 거른다). */
const GRN={fly:.7,fuze:3.2,see:1.4,react:1.2,p:.45,rank:.12,stz:.003,shout:.25,dive:.35,back:.25,backP:.18,hit:.8};
function grnList(){if(!G.grn)Object.defineProperty(G,'grn',{value:[],writable:true,configurable:true,enumerable:false});return G.grn;}
function grnThrow(u,e,x,z){if(!G)return false;const t=G.time||0;grnList().push({by:u,e,x,z,land:t+GRN.fly,boom:t+GRN.fly+GRN.fuze,nat:u.nat,seen:{},back:0});return true;}
/* 병사 m(분대 u)이 수류탄 g를 같은 공간에서 볼 수 있는가(밖↔건물 안은 벽이 가린다) */
function grnSame(m,g){const a=tileAt(m.x,m.z),b=tileAt(g.x,g.z);if(!a||!b)return false;if((a.t==='bldg')!==(b.t==='bldg'))return false;return a.t!=='bldg'||a===b||(a.blk!=null&&a.blk===b.blk);}
function grnReact(g,t){for(const u of G.units){if(u.nat===g.nat||!u._men||UT[u.type].cls!=='inf'||u.inV||u.tun)continue;
    if(typeof hostile==='function'&&!hostile(g.nat,u.nat))continue;if(Math.hypot(u.x-g.x,u.z-g.z)>GRN.see+2)continue;
    const S=g.seen[u.id]||(g.seen[u.id]={});const warned=!!S.w;
    for(const m of u._men){if(m.dead||m.down||m.gone||S[m.i]!=null)continue;const d=Math.hypot(m.x-g.x,m.z-g.z);if(d>GRN.see||!grnSame(m,g))continue;
      if((m.lag>0&&t-(m.fz??-99)<4)||u._frz>t){S[m.i]=0;continue;}   // 얼어붙은 병사(06c5·09i)는 못 피한다
      const p=GRN.p+GRN.rank*(u.rank||0)-GRN.stz*(u.stz||0)+(warned?GRN.shout:0);
      if(Math.random()>=p){if(t-g.land>GRN.react)S[m.i]=0;continue;}
      S[m.i]=1;m.pr=Math.max(m.pr||0,g.boom-t+.8);
      if(!g.back&&d<GRN.back&&(u.rank||0)>=1&&Math.random()<GRN.backP&&g.by&&G.units.includes(g.by)){grnBack(g,u,t);return;}
      {const a=d>.01?Math.atan2(m.z-g.z,m.x-g.x):Math.random()*6.283,k=Math.min(GRN.dive,Math.max(0,GRN.see-d));
        // 몸을 날릴 방향: 수류탄 반대쪽, 벽에 막히면 옆으로 조금씩 틀어 본다
        for(const da of [0,.6,-.6,1.2,-1.2]){const nx=m.x+Math.cos(a+da)*k,nz=m.z+Math.sin(a+da)*k;
          if(k>0&&typeof menClear==='function'&&menClear(u,m.x,m.z,nx,nz)){m.x=nx;m.z=nz;m.sp=[nx,nz];break;}}}
      m._gd=[m.x,m.z,g.boom];   // 터질 때까지 엎드린 그 자리에 머문다
      if(!S.w){S.w=1;if(typeof stzSay==='function')stzSay(u,'grenIn');}}}}
/* 주워 되던진다: 던진 분대 곁으로 날아가 남은 신관에 터진다 */
function grnBack(g,u,t){const a=g.by;const ang=Math.random()*6.283,rr=Math.random()*.35;
  g.back=1;g.x=a.x+Math.cos(ang)*rr;g.z=a.z+Math.sin(ang)*rr;g.e=a;g.by=u;g.nat=u.nat;g.seen={};g.land=t+.5;g.boom=Math.max(g.boom,t+1.1);
  if(typeof L==='function')try{L(`${natName(u.nat)} 병사가 수류탄을 되던짐`);}catch(e){}}
function grnBoom(g){const by=g.by&&G.units.includes(g.by)?g.by:null;
  const tg=[];if(g.e&&G.units.includes(g.e))tg.push(g.e);
  for(const o of G.units){if(tg.includes(o)||o.nat===g.nat||!o._men||UT[o.type].cls!=='inf'||o.inV||o.tun)continue;if(typeof hostile==='function'&&!hostile(g.nat,o.nat))continue;
    if(Math.hypot(o.x-g.x,o.z-g.z)<GRN.hit)tg.push(o);}
  if(!tg.length){if(typeof FXH==='object'&&typeof FXH.boom==='function')try{FXH.boom(g.x,g.z,0,false,{pw:.4,gl:1});}catch(e){}return;}
  tg.forEach((e,i)=>{if(!G.units.includes(e))return;if(i===0&&by)d3GrenBoom(by,e,g.x,g.z);
    else{if(i===0&&typeof FXH==='object'&&typeof FXH.boom==='function')try{FXH.boom(g.x,g.z,0,false,{pw:.4,gl:1});}catch(er){}
      e.supp=Math.min(3,(e.supp||0)+1);e._hitT=G.time||0;harm(e,D3.gren.amt,by,{kind:'frag',x:g.x,z:g.z,rad:D3.gren.rad,pk:D3.gren.pk});if(e.hp<=0&&G.units.includes(e))kill(e,by);}});}
regHook('rtTick',1700,'grenade',function(){if(!G||!G.grn||!G.grn.length)return;const t=G.time||0;
  for(const g of G.grn.slice()){if(t>=g.boom){G.grn.splice(G.grn.indexOf(g),1);try{grnBoom(g);}catch(e){(G.errs=G.errs||[]).push(String(e&&e.stack||e));}continue;}
    if(t>=g.land)grnReact(g,t);}
  // 엎드려 피한 병사는 터질 때까지 그 자리에 있다(분대 자리 잡기 05f가 도로 끌고 가지 않게)
  for(const u of G.units){if(!u._men)continue;for(const m of u._men){const p=m._gd;if(!p)continue;if(t>=p[2]+.3||m.dead||m.down){m._gd=null;continue;}m.x=p[0];m.z=p[1];}}});
