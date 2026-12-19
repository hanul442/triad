/* ===================== 거점 헬기장 화면 (06zt-ohp) =====================
   - 거점 헬기장에 내려앉은 공격헬기·수송헬기를 그 패드(옥상이면 옥상 위)에 세워 둔다. 내려앉은 직후엔 회전날개가 천천히 멈춘다.
   - 그동안 헬기 전진기지(FARP)의 주기 자리는 비운다(같은 헬기가 두 곳에 보이지 않게).
   - 헬기 증원: 수송헬기가 FARP(또는 다른 거점 헬기장)에서 시동·이륙해 날아와 내려놓고 돌아간다(07zzb v3Heli를 그대로 씀). */
FXH.ohpLift=(r,c,n)=>{if(typeof V3==='object'&&V3.on&&typeof v3Heli==='function')v3Heli(r,c,n);};
function ohpvSet(){if(V3.ohpG!==G||!V3.ohpGrp||!V3.ohpGrp.parent){if(V3.ohpGrp&&V3.ohpGrp.parent)V3.ohpGrp.parent.remove(V3.ohpGrp);V3.ohpGrp=new V3.T.Group();V3.ohpGrp.name='ohp';(V3.fortGrp||V3.G.fx).add(V3.ohpGrp);V3.ohpM=new Map();V3.ohpG=G;}return V3.ohpM;}
function ohpvGet(k,mk){const M=ohpvSet();let o=M.get(k);if(!o){o=mk();V3.ohpGrp.add(o);M.set(k,o);o.userData.land=G.time||0;}o.userData.seen=1;return o;}
function ohpvPlace(o,x,z,hd){o.position.set(x,v3TopAt(x,z)+.004,z);o.rotation.set(0,-(hd||0)*Math.PI/180,0);const k=Math.max(0,1-((G.time||0)-(o.userData.land||0))/8);if(k>0&&typeof grSpin==='function')grSpin(o,k*k*.9);}
function ohpvFrame(){if(!G||!G.gear||typeof OHP!=='object'||OHP.off||typeof acApacheTpl!=='function')return;const M=ohpvSet();for(const o of M.values())o.userData.seen=0;
  for(const k in G.gear){const n=+k,S=G.gear[n];
    // 공격헬기: 거점 패드에 내려앉아 있고 지금 날고 있지 않은 기체
    for(const id in S.atk.at||{}){const a=S.atk.at[id];if(a.i==null||!G.objs[a.i])continue;if(G.units.some(u=>u.id===+id))continue;const g=ohpGeo(a.i);const p=g.slots[Math.min(1,a.slot||0)];
      const o=ohpvGet('a'+n+':'+id,()=>{const w=new V3.T.Group();const c=acApacheTpl().clone();c.scale.setScalar(MU);w.add(c);return w;});ohpvPlace(o,p[0],p[1],(g.ry)*180/Math.PI);}
    // 수송헬기: 거점 패드에서 떠났다가 돌아와 있는 동안
    const T=S.trn.at;if(T&&T.i!=null&&G.objs[T.i]){const q=S.trn.q,hm=(V3.grHome||{})[n];const back=S.trn.st==='out'&&q&&hm!=null&&hm>=q.t0;
      const show=S.trn.st!=='lost'&&!((V3.grFly||{})[n]>0)&&(S.trn.st!=='out'||back);
      if(show){const g=ohpGeo(T.i);const o=ohpvGet('t'+n+':'+T.i,()=>{const h=acHuey(n);for(const p of h.userData.pax||[])p.visible=false;return h;});ohpvPlace(o,T.x,T.z,(g.ry)*180/Math.PI);}}}
  for(const [k,o] of M)if(!o.userData.seen){V3.ohpGrp.remove(o);M.delete(k);}}
regHook('v3FortFrame',7940,'ohp',()=>{try{ohpvFrame();}catch(e){}});
/* FARP 주기 자리: 거점 패드에 가 있는 기체는 비운다 */
if(typeof grPark==='function'){const _gp=grPark;grPark=function(o,f){const r=_gp.apply(this,arguments);try{if(typeof OHP!=='object'||OHP.off||!G.gear||!G.gear[f.nat])return r;const S=G.gear[f.nat],P=o.userData.park;if(!P)return r;
    const at=S.atk.at||{};for(const id in at){const s=Math.min(1,at[id].slot||0);if(P.a&&P.a[s])P.a[s].visible=false;}
    if(S.trn.at&&P.t)P.t.visible=false;}catch(e){}return r;};}
