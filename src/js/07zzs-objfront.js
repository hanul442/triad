/* ===================== 3D: 거점 건물 다듬기 =====================
   거점은 이제 모두 들어가는 건물(05l5)이다. 07l2-lmk가 붙이던 장식 가운데 건물 밖으로 튀어나와 사람·차가 통과하던 것
   (앞마당 비행기·트럭·경찰차, 인도까지 나온 기둥, 공중에 뜬 방벽)은 빼고, 벽에 붙는 실제 건물 요소를 단다:
   받침돌·벽기둥·층 띠·처마·난간, 규칙의 문 자리(05e doorPos)마다 문틀과 열린 문짝·계단·처마·등. 화면만 바꾼다. */
const OBF={out:.04,on:1};
const OBF_ST={dome:'civic',temple:'civic',library:'civic',townhall:'civic',cathedral:'civic',castle:'civic',station:'civic',school:'civic',church:'civic',belltower:'civic'};
function obfTrim(c){const f=c.fp,T=V3.T,x0=f.c0-OBF.out,x1=f.c1+1+OBF.out,z0=f.r0-OBF.out,z1=f.r1+1+OBF.out,b=new T.Box3();c.g.updateMatrixWorld(true);const L=[];
  c.g.traverse(q=>{if(!q.isMesh||!q.geometry)return;b.setFromObject(q);if(b.max.y<c.top+.03&&!(q.material&&q.material.emissiveMap&&q.material.emissiveMap===q.material.map)){L.push(q);return;}   // 벽에 겹쳐 붙인 옛 장식은 간판만 남기고, 지붕 위 모양(돔·첨탑·굴뚝)은 둔다
    if(b.min.x<x0||b.max.x>x1||b.min.z<z0||b.max.z>z1)L.push(q);});for(const q of L){q.parent.remove(q);const i=c.blink.indexOf(q);if(i>=0)c.blink.splice(i,1);}}
function obfMats(){if(V3.obfM)return V3.obfM;const T=V3.T,S=(c,r,o)=>{const m=new T.MeshStandardMaterial(Object.assign({color:c,roughness:r,metalness:0},o||{}));v3FowMat(m);return m;};
  const M=V3.obfM={stone:S('#cfc6b2',.9),pale:S('#d9d8d2',.85),base:S('#7d786e',.95),wood:S('#4b3524',.7),dark:S('#0c0c0d',1),metal:S('#4c5256',.5,{metalness:.6}),brass:S('#a07d3a',.4,{metalness:.7}),lamp:S('#ffe2a8',.6,{emissive:'#ffcf85',emissiveIntensity:.9}),glass:S('#33444f',.12,{metalness:.35})};
  if(typeof txWall==='function'&&typeof txOn==='function'&&txOn()){txWall(M.stone,6,1.6,.7,1);txWall(M.pale,6,1.6,.6,1);txWall(M.base,1,1.6,.9,1);}return M;}
function obfFront(c){const o=c.o,x=c.x,f=c.fp,M=obfMats(),id=c.id,civ=OBF_ST[id],st=civ?M.stone:M.pale,low=x.ks==='ware'||x.ks==='factory',glass=x.ks==='office',top=c.top,nf=Math.max(1,Math.round(bldgH(x))),FH=FLOOR_H,dmg=1-x.bhp/x.bmax;if(dmg>.35)return;
  const wx=(f.c0+f.c1+1)/2,wz=(f.r0+f.r1+1)/2;let fi=0;
  for(const F of c.faces()){const len=F.half*2-.16,d=F.dist,P=F.g;fi++;if(c.ref&&/^(cathedral|church|broadcast|station|library|hangar|apron|ammo|hospital|fire|school|stadium|airport|terminal|mall|power|cooling|warehouse|substation|office)$/.test(id))continue;   // 레퍼런스 정면은 저마다의 벽을 쓴다
    // 받침돌, 층 띠, 처마
    c.box(.03,.075,len+.05,M.base,d+.008,.05,0,P);
    if(!low&&!glass){c.box(.022,.022,len+.04,st,d+.008,.06+FH-.012,0,P);if(nf>2)c.box(.016,.016,len+.03,st,d+.006,.06+(nf-1)*FH-.008,0,P);}
    if(!low){c.box(.05,.024,len+.1,st,d+.012,top-.04,0,P);c.box(.03,.03,len+.06,st,d+.006,top-.07,0,P);if(civ){const n=Math.round(len/.07);for(let i=0;i<=n;i++)c.box(.032,.018,.022,st,d+.012,top-.06,-len/2+i*len/n,P);}}   // 처마 밑 덧니 장식
    // 벽기둥: 창 사이 기둥 자리(칸 경계)
    if(civ||id==='hospital'||id==='police'||id==='milhq'){const n=Math.max(2,Math.round(len/.84));for(let i=0;i<=n;i++){const z=-len/2+i*len/n,w=civ?.05:.035;c.box(.026,top-.2,w,st,d+.008,.12,z,P);if(civ){c.box(.034,.03,w+.02,st,d+.01,top-.1,z,P);c.box(.034,.04,w+.02,st,d+.01,.12,z,P);}}}
    // 옥상 난간
    if(!low)for(const [s,h] of [[.012,.05]])c.box(s,h,len+.02,st,d-.012,top,0,P);}
  // 문: 규칙이 정한 자리마다. 큰 문틀, 안으로 열린 두 짝, 계단, 처마, 양옆 등
  const [fr,fc]=v3LmFront(o.r,o.c,f);
  for(let r=f.r0;r<=f.r1;r++)for(let q=f.c0;q<=f.c1;q++){const ds=doorSides(r,q);if(!ds)continue;for(let s=0;s<4;s++){if(!ds[s])continue;const [a,b]=SIDES[s],[dx,dz]=doorPos(r,q,s),main=a===fr&&b===fc;const G3=new V3.T.Group();G3.position.set(dx-b*.08-wx,0,dz-a*.08-wz);G3.rotation.y=-Math.atan2(a,b);c.g.add(G3);
      const w=.062,h=.185,y0=.06,jm=low?M.metal:st;
      c.box(.006,h,w*2,M.dark,.004,y0,0,G3);
      for(const e of [-1,1]){c.box(.03,h+.012,.018,jm,.012,y0-.01,e*(w+.009),G3);const lf=c.box(.007,h-.006,w*.92,glass?M.glass:low?M.metal:M.wood,.028,y0,e*(w+.03),G3);lf.position.x+=.012;lf.rotation.y=e*.95;if(!low)c.box(.012,.02,.012,M.lamp,.022,y0+h-.05,e*(w+.05),G3);}
      c.box(.034,.026,w*2+.06,jm,.012,y0+h,0,G3);if(main&&civ)c.gable(w*2+.1,.036,.045,jm,.014,y0+h+.026,0,G3,Math.PI/2);else c.box(.075,.01,w*2+.08,M.metal,.036,y0+h+.03,0,G3);
      for(let i=0;i<3;i++)c.box(.022*(3-i),.02,w*2+.05,M.base,.011*(3-i),.0+i*.02,0,G3);}}}
{const _d=lm2Done;lm2Done=function(c,o){if(OBF.on&&c.bl){try{if(!c.M.obf){c.M.obf=1;c.M.glassB.color.set('#5d7480');c.M.glassB.roughness=.28;c.M.glassB.metalness=.3;c.M.brick.color.set('#6f4638');}obfTrim(c);if(typeof rl3On!=='function'||rl3On())obfFront(c);if(typeof refFront==='function')refFront(c);}catch(e){console.warn('objfront',e);}}return _d.apply(this,arguments);};}
/* 관공서 벽은 햇빛에 밝게 보이는 돌·타일이다: 정점 색을 끌어올린다 */
{const _c=v3BuildCity;v3BuildCity=function(){const r=_c.apply(this,arguments);try{const m=V3.cityM&&V3.cityM.w;if(m&&V3.M.walls&&FCD.done){const t=m.userData.tri,C=m.geometry.attributes.color;let k0=-1,g=0;for(let i=0;i<t.length;i++){if(t[i]!==k0){k0=t[i];const x=inb(kr(k0),kc(k0))?cell(kr(k0),kc(k0)):null;g=x&&x.obb&&(x.ks==='civic'||x.ks==='pub')?1.5:0;}
      if(g)for(let v=i*3;v<i*3+3;v++)C.setXYZ(v,C.getX(v)*g,C.getY(v)*g,C.getZ(v)*g*1.05);}C.needsUpdate=true;}}catch(e){console.warn('obj color',e);}return r;};}
