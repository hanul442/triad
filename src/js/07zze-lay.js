/* ===================== LAY 화면: 포신이 실제로 올라가고 견인포가 천천히 돈다 (2026-12-19, 06zt-lay) =====================
   - 자주포·박격포 차량·다연장: 포탑 안 고각 관절(자주포 포신, 박격포 포신, 발사 상자)을 시뮬레이션 사각(u._ly.el)만큼 올린다.
     움직이는 동안은 내려서 주행 고정. 포구 화염 자리(07q3 mntAt 'main')도 올라간 포신 끝을 따라간다.
   - 화력진지 견인포: 사격 자세일 때 매 화면 06zt layFbCur의 방위·사각으로 포를 돌리고 포신을 올린다(쏘는 순간 휙 돌지 않는다).
   포탑 선회 자체는 07x2-motion이 u.tf를 따라 이미 그린다. */
const LAYV={off:0};
// 포탑 안 첫 무리 = 고각 관절. 처음 찾을 때 모형의 기본 각을 적어 둔다
function layvElev(o){if(o.userData._lyE!==undefined)return o.userData._lyE;let tur=null;o.traverse(q=>{if(!tur&&q.userData&&q.userData.turret)tur=q;});
  let g=null;if(tur)for(const c of tur.children)if(c.isGroup){g=c;break;}
  if(g&&g.userData.el0==null)g.userData.el0=g.rotation.z;o.userData._lyE=g;return g;}
regHook('v3AnimUnits',7950,'lay-elev',function(dt){if(LAYV.off||!V3.uo||!(dt>0))return;const k=Math.min(1,dt*8);
  for(const o of V3.uo.values()){const u=o.userData.u;if(!u||!UT[u.type]||!UT[u.type].ind||o.userData.inf||o.userData.air)continue;const g=layvElev(o);if(!g)continue;
    const want=(u._ly&&u._ly.el||0)*Math.PI/180;g.rotation.z+=(want-g.rotation.z)*k;}});
// 포구 자리: 모형 기본 각으로 적힌 총구 좌표를 관절 기준으로 바꿔 올라간 포신 끝에서 구한다
{const _m=mntAt;mntAt=function(a,id){const r=_m(a,id);if(LAYV.off||id!=='main'||!r||!a||!UT[a.type]||!UT[a.type].ind)return r;try{const T=MNT[a.type];const p=T&&((natEast(a.nat)&&T.e)?T.e:T.w).main;const o=V3.uo.get(a.id);if(!p||!o)return r;
    const g=layvElev(o);if(!g||p[3]==='hull')return r;const e0=g.userData.el0||0,c=Math.cos(-e0),s=Math.sin(-e0);const V=V3.T.Vector3;
    const vx=p[0]*MU-g.position.x,vy=p[1]*MU-g.position.y,lz=p[2]*MU-g.position.z;const lx=vx*c-vy*s,ly=vx*s+vy*c;
    g.updateWorldMatrix(true,false);const P=g.localToWorld(new V(lx,ly,lz)),Q=g.localToWorld(new V(lx-MU,ly,lz));
    const dx=P.x-Q.x,dy=P.y-Q.y,dz=P.z-Q.z,L=Math.hypot(dx,dy,dz)||1;return {x:P.x,y:P.y,z:P.z,dx:dx/L,dy:dy/L,dz:dz/L,B:null};}catch(e){return r;}};}
/* 화력진지 견인포 */
const _layv={v:null};
function layvFbat(f,o){if(typeof layFbCur!=='function'||typeof g2vGuns!=='function')return;const guns=g2vGuns(o);if(!guns.length)return;
  if(f.mv>(G.time||0))return;   // 진지 변환 중은 07zzd가 견인·방렬 자세를 그린다
  const C=layFbCur(f);const T=V3.T;_layv.v=_layv.v||new T.Vector3();const a=C.a*Math.PI/180;
  o.updateMatrixWorld(true);
  for(const b of guns){const U=b.userData;if(U._k!=null&&U._k!==1)continue;
    const p=b.parent.worldToLocal(_layv.v.set(f.x+Math.cos(a)*20,0,f.z+Math.sin(a)*20));b.rotation.y=Math.atan2(-(p.x-b.position.x),-(p.z-b.position.z));
    const el=U.elev;if(el)el.rotation.x=C.e*Math.PI/180;}}
regHook('v3FortFrame',7936,'lay-fbat',()=>{if(LAYV.off||!G||!V3.fortObj)return;for(const f of G.forts||[]){if(f.k!=='fbat'||!f.base)continue;const o=V3.fortObj.get(f.id);if(o)try{layvFbat(f,o);}catch(e){}}});
