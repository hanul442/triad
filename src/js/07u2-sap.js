/* ===================== 3D: 공병의 시설 폭파·해체 (06zj-sap) =====================
   폭약은 시설 가장자리에 놓인 작은 꾸러미와 깜빡이는 불빛, 터지면 불기둥·흙기둥·파편. 작업 중인 공병은 무릎을 꿇는다(07s-men의 hold). */
FXH.sapPlant=function(f,u){if(typeof V3==='undefined'||!V3.on)return;try{dsDust(u.x,u.z,.2,900,3,'#8a7a62');}catch(e){}};
FXH.sapUndo=function(f,u){if(typeof V3==='undefined'||!V3.on)return;try{dsDust(f.x,f.z,.45,2200,7,'#9a8c70');v3Debris(f.x,.05,f.z,8,.35);}catch(e){}};
FXH.sapBoom=function(f){if(typeof V3==='undefined'||!V3.on)return;try{const x=f.x,z=f.z,b=sapHalf(f)>.3;v3FxBoom(x,z,0,false,{pw:b?2:1.3});v3Burst(x,.15,z,b?1.5:1,'#ff7a2a',6,3);dsColumn(x,z,b?1.5:.9);dsDust(x,z,b?2:1.3,16000,b?26:14);
  dsSpray(x,.15,z,b?140:80,.9);v3Debris(x,.12,z,b?24:14,1.3);dsScar('crater',x,z,b?.34:.2);if(b)dsFires(x,z,4,30000,.7);V3.shake=Math.max(V3.shake||0,.14);}catch(e){}};
function sapFrame(){const L=G.sapC||[];if(!L.length&&!V3.sapG)return;const T=V3.T;if(!V3.sapG||V3.sapOf!==G){if(V3.sapG)V3.scene.remove(V3.sapG);V3.sapG=new T.Group();V3.sapOf=G;V3.scene.add(V3.sapG);}
  const g=V3.sapG;while(g.children.length>L.length)g.remove(g.children[g.children.length-1]);
  if(!V3.sapM)V3.sapM={box:new T.BoxGeometry(.045,.028,.03),led:new T.SphereGeometry(.007,6,4),m:new T.MeshStandardMaterial({color:'#5d5a3a',roughness:.9}),l:new T.MeshBasicMaterial({color:'#ff3a22'})};
  L.forEach((c,i)=>{let o=g.children[i];if(!o){o=new T.Group();for(const [dx,dz] of [[0,0],[.05,.02],[.015,-.045]]){const b=new T.Mesh(V3.sapM.box,V3.sapM.m);b.position.set(dx,.016,dz);b.rotation.y=dx*20;b.castShadow=true;o.add(b);}const l=new T.Mesh(V3.sapM.led,V3.sapM.l);l.position.y=.038;o.add(l);g.add(o);}
    const f=sapFort(c.fid);if(!f)return;const h=sapHalf(f)*.8,x=f.x+h*.7,z=f.z+h*.7,gy=typeof v3TY==='function'?v3TY(x,z):0;o.position.set(x,gy+(gy>0?0:.005),z);o.children[3].visible=Math.floor((G.time||0)*((c.fuse-(G.time||0))<2?8:2))%2===0;});}
if(typeof v3FortFrame==='function'){const _f=v3FortFrame;v3FortFrame=function(){_f.apply(this,arguments);if(G)try{sapFrame();}catch(e){if(!UGV.sap){UGV.sap=1;console.warn('sapFrame',e);}}};}
