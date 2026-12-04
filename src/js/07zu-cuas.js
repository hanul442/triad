/* ===================== 대드론 화면·무전 (06za-cuas 규칙의 보이는 쪽) =====================
   - 위장망: 망을 덮은 차량 위에 얼룩무늬 망이 늘어진다(내가 볼 수 있는 차량만).
   - 광섬유 FPV: 조종수에서 드론까지 가는 회색 줄(아군만, 전파 신호선 대신).
   - 공중 감시병이 적 드론을 처음 알아채면 분대가 무전으로 보고한다(07z-vox 'contact').
   규칙에는 손대지 않는다. */
FXH.uasSpot=function(u,d){if(typeof voxEv!=='function'||typeof voxGap!=='function'||typeof document==='undefined')return;
  try{if(!voxHears(u.nat))return;if(isAI(u.nat)&&!voxNear(u))return;if(!voxGap('uas'+u.nat,10))return;voxEv('contact',{u,e:d,f0:u.face});}catch(e){}};
function v3NetTex(){if(V3.netTex)return V3.netTex;V3.netTex=v3Tex(64,64,(g,w,h)=>{g.fillStyle='rgba(0,0,0,0)';g.clearRect(0,0,w,h);
  const C=['#4d5a33','#6b6a3f','#3b4429','#7d7450'];for(let i=0;i<90;i++){g.fillStyle=C[i%4];const x=(i*37)%w,y=(i*53)%h,r=3+(i*7)%6;g.beginPath();g.arc(x,y,r,0,6.283);g.fill();}
  g.strokeStyle='rgba(30,34,20,.8)';g.lineWidth=1;for(let i=0;i<=w;i+=6){g.beginPath();g.moveTo(i,0);g.lineTo(i,h);g.stroke();g.beginPath();g.moveTo(0,i);g.lineTo(w,i);g.stroke();}});return V3.netTex;}
function v3Nets(){const T=V3.T;for(const o of V3.uo.values()){const u=o.userData.u;if(!u||UT[u.type].cls!=='veh'||UT[u.type].fly)continue;let n=o.userData.cuNet;
    if(u.net&&!n){const g=new T.PlaneGeometry(.62,.42,4,3);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,-(Math.abs(x)>.25||Math.abs(y)>.16?.07:0)+.012*Math.sin(i*1.7));}
      g.computeVertexNormals();n=new T.Mesh(g,new T.MeshLambertMaterial({map:v3NetTex(),transparent:true,alphaTest:.25,side:T.DoubleSide}));n.rotation.x=-Math.PI/2;n.position.y=.2;n.renderOrder=3;o.add(n);o.userData.cuNet=n;}
    if(n)n.visible=!!u.net;}}
function v3FiberLines(){const T=V3.T,vn=G.viewer;const L=[];for(const f of G.units){if(!f.fo||f.op==null||f.nat!==vn)continue;const a=V3.uo.get(f.op),b=V3.uo.get(f.id);
    if(a&&b)L.push(a.position.x,a.position.y+.08,a.position.z,(a.position.x+b.position.x)/2,Math.max(a.position.y,b.position.y)*.55,(a.position.z+b.position.z)/2,
      (a.position.x+b.position.x)/2,Math.max(a.position.y,b.position.y)*.55,(a.position.z+b.position.z)/2,b.position.x,b.position.y,b.position.z);}
  let ln=V3.fiberLn;if(!ln||!ln.parent){ln=V3.fiberLn=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color:'#d9dcd2',transparent:true,opacity:.55,depthWrite:false}));ln.userData.keepGeo=1;ln.renderOrder=7;V3.G.fx.add(ln);}
  ln.geometry.setAttribute('position',new T.Float32BufferAttribute(L,3));ln.visible=L.length>0;}
regHook('v3AirFrame',7995,'cuas',function(now,dt){if(!G||typeof V3==='undefined'||!V3.on||!V3.uo)return;try{v3Nets();v3FiberLines();}catch(e){}});
