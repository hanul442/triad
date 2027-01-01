/* ===================== 3D: 정밀한 외벽 =====================
   2026-12-31 "레고처럼 퀄리티가 조잡해보이는 문제". 외벽 그림은 창 하나가 64픽셀이라 가까이서 뭉개졌다.
   창 자리·칸 수(8×8, 07-view3d)는 그대로 두고 4배 정밀하게 다시 그린다: 실제 크기 벽돌과 줄눈, 콘크리트 판 이음매,
   창틀·창살·창턱·인방, 유리의 하늘빛, 창 밑 빗물 자국, 금 간 곳·칠이 벗겨진 곳. 높낮이 그림에서 요철(노멀)도 만든다.
   창은 유리가 남은 것·반쯤 열린 것·깨져 뚫린 것이 섞여 있다(뚫린 창으로는 안의 병사가 보인다).
   저사양 모드는 예전 그림을 그대로 쓴다. 화면만 바꾼다. */
const FCD={done:0,q:0};
function fcdDraw(kind,S){const mk=(s,w)=>{const c=document.createElement('canvas');c.width=c.height=s;const g=c.getContext('2d',{willReadFrequently:!!w});g.scale(s/512,s/512);return [c,g];};
  const NS=Math.min(kind>3?512:1024,S),[cc,g]=mk(S),[hc,h]=mk(NS,1),[ac,a]=mk(NS),[rc,q]=mk(512);const R=mulberry(9100+kind*77),rn=(x,y)=>x+R()*(y-x);
  const gray=v=>`rgb(${v|0},${v|0},${v|0})`;const F=(c,x,y,w,hh)=>{g.fillStyle=c;g.fillRect(x,y,w,hh);},Hh=(v,x,y,w,hh)=>{h.fillStyle=gray(v);h.fillRect(x,y,w,hh);};
  const both=(c,v,x,y,w,hh)=>{F(c,x,y,w,hh);Hh(v,x,y,w,hh);};
  a.fillStyle='#fff';a.fillRect(0,0,512,512);q.fillStyle='rgb(0,225,0)';q.fillRect(0,0,512,512);Hh(150,0,0,512,512);
  const wrap=(x,y,rx,ry,f)=>{for(const ox of [-512,0,512])for(const oy of [-512,0,512])if(x+ox+rx>0&&x+ox-rx<512&&y+oy+ry>0&&y+oy-ry<512)f(x+ox,y+oy);};
  // 얼룩: 크기를 바꿔 가며 옅게 겹친다
  const mottle=(n,dark,amt)=>{for(let i=0;i<n;i++){const r=rn(8,70),x=R()*512,y=R()*512,al=rn(.02,amt),d=R()<dark;wrap(x,y,r,r,(X,Y)=>{const gr=g.createRadialGradient(X,Y,0,X,Y,r);gr.addColorStop(0,d?`rgba(38,34,28,${al})`:`rgba(255,250,238,${al})`);gr.addColorStop(1,d?'rgba(38,34,28,0)':'rgba(255,250,238,0)');g.fillStyle=gr;g.fillRect(X-r,Y-r,r*2,r*2);});}};
  const streak=(x,y,w,l,al,c='38,34,28')=>{wrap(x,y,w,l,(X,Y)=>{const gr=g.createLinearGradient(0,Y,0,Y+l);gr.addColorStop(0,`rgba(${c},${al})`);gr.addColorStop(1,`rgba(${c},0)`);g.fillStyle=gr;g.fillRect(X,Y,w,l);});};
  const crack=(x,y,l)=>{let px=x,py=y;g.lineWidth=.45;h.lineWidth=.8;g.strokeStyle='rgba(30,27,24,.6)';h.strokeStyle=gray(95);for(const c of [g,h]){c.beginPath();c.moveTo(x,y);}for(let i=0;i<l;i++){px+=rn(-3,3);py+=rn(1,5);g.lineTo(px,py);h.lineTo(px,py);}g.stroke();h.stroke();};
  // 유리창 한 짝. 상태: 0 유리, 1 뚫림
  const pane=(x,y,w,hh,open)=>{Hh(40,x,y,w,hh);if(open){F('#0b0c0d',x,y,w,hh);a.fillStyle='#000';a.fillRect(x+.3,y+.3,w-.6,hh-.6);
      if(R()<.6){a.fillStyle='#fff';g.fillStyle='#5b6a74';for(let i=0;i<3;i++){const e=R()*4|0,s=rn(2,5),t=rn(.1,.8);const p=e===0?[[x+w*t,y],[x+w*t+s,y],[x+w*t+s*.4,y+s*1.2]]:e===1?[[x+w*t,y+hh],[x+w*t+s,y+hh],[x+w*t+s*.6,y+hh-s*1.3]]:e===2?[[x,y+hh*t],[x,y+hh*t+s],[x+s*1.1,y+hh*t+s*.5]]:[[x+w,y+hh*t],[x+w,y+hh*t+s],[x+w-s*1.1,y+hh*t+s*.3]];for(const c of [a,g]){c.beginPath();p.forEach((v,k)=>c[k?'lineTo':'moveTo'](...v));c.fill();}}}   // 깨진 유리 조각
      return;}
    const t=R(),gr=g.createLinearGradient(x,y,x+w*.6,y+hh);gr.addColorStop(0,t<.4?'#5f7282':'#46555f');gr.addColorStop(.55,'#2a333a');gr.addColorStop(1,'#1b2126');g.fillStyle=gr;g.fillRect(x,y,w,hh);
    if(t>.62){F(t>.85?'rgba(196,184,160,.75)':'rgba(170,176,176,.6)',x,y,w,hh*rn(.25,1));for(let i=1;i<6;i++)F('rgba(0,0,0,.12)',x+w*i/6,y,.5,hh*.5);}   // 커튼·블라인드
    g.save();g.beginPath();g.rect(x,y,w,hh);g.clip();g.fillStyle='rgba(205,222,232,.13)';g.beginPath();g.moveTo(x+w*.1,y);g.lineTo(x+w*.45,y);g.lineTo(x+w*.1,y+hh);g.lineTo(x-w*.25,y+hh);g.fill();g.restore();
    q.fillStyle='rgb(0,45,90)';q.fillRect(x,y,w,hh);};
  const win=(x,y,w,hh,o)=>{o=o||{};const fr=o.fr||'#d9d6cd';   // 창 둘레 그늘(깊이) → 틀 → 짝
    both('rgba(20,18,16,.85)',62,x-1,y-1,w+2,hh+2);both(fr,96,x,y,w,hh);const s=R(),n=o.n||2,bar=1.3,ty=o.top?hh*.3:0,W=(w-bar*(n+1))/n;
    for(let i=0;i<n;i++){const op=s<.2||s<.5&&i===(s*100&1);pane(x+bar+i*(W+bar),y+bar+(ty?ty+bar*.5:0),W,hh-bar*2-(ty?ty+bar*.5:0),op);if(ty)pane(x+bar+i*(W+bar),y+bar,W,ty-bar*.5,s<.12);}
    F('rgba(0,0,0,.42)',x,y,w,2.2);F('rgba(0,0,0,.2)',x,y,1.6,hh);if(s<.1)for(let i=0;i<14;i++){const r=rn(5,16),X=x+w/2+rn(-w/2,w/2),Y=y-rn(-2,16);const gr=g.createRadialGradient(X,Y,0,X,Y,r);gr.addColorStop(0,'rgba(14,12,10,.32)');gr.addColorStop(1,'rgba(14,12,10,0)');g.fillStyle=gr;g.fillRect(X-r,Y-r,r*2,r*2);}};   // 불난 창 위 그을음
  const sill=(x,y,w,c)=>{both(c,205,x,y,w,3);F('rgba(255,255,255,.28)',x,y,w,.6);F('rgba(0,0,0,.4)',x,y+3,w,1.6);for(let i=0;i<4;i++)streak(x+rn(0,w-3),y+3.5,rn(1,3.5),rn(8,26),rn(.1,.3));};

  if(kind===0){// 콘크리트 판
    F('#aeaaa1',0,0,512,512);for(let y=0;y<8;y++)for(let x=0;x<8;x++){const v=rn(-9,9);F(v>0?`rgba(255,250,240,${v*.012})`:`rgba(40,36,30,${-v*.012})`,x*64,y*64,64,64);Hh(150+v*.7,x*64,y*64,64,64);}
    mottle(150,.62,.1);for(let i=0;i<9000;i++){F(R()<.5?'rgba(255,255,255,.07)':'rgba(0,0,0,.08)',R()*512,R()*512,rn(.4,1.3),rn(.4,1.3));}
    for(let y=0;y<8;y++){both('#8f8b82',185,0,y*64+58,512,5);F('rgba(255,255,255,.18)',0,y*64+58,512,.7);both('rgba(28,25,21,.75)',70,0,y*64+63,512,1);for(let i=0;i<9;i++)streak(R()*512,y*64+64,rn(1,5),rn(10,46),rn(.08,.24));}
    for(let x=0;x<8;x++)both('rgba(34,30,26,.55)',90,x*64+63.3,0,.9,512);
    for(let y=0;y<8;y++)for(let x=0;x<8;x++){const X=x*64+15,Y=y*64+14;both('#c6c2b8',182,X-3,Y-3.5,40,3);win(X,Y,34,30,{top:R()<.5});sill(X-3,Y+30,40,'#c3beb3');}
    for(let i=0;i<9;i++)crack(R()*512,R()*512,rn(5,14)|0);
    for(let i=0;i<14;i++){const x=R()*512,y=R()*512;for(let k=0;k<7;k++){const r=rn(1,3.4),X=x+rn(-7,7),Y=y+rn(-7,7);g.fillStyle='#8a857a';h.fillStyle=gray(88);for(const c of [g,h]){c.beginPath();c.arc(X,Y,r,0,7);c.fill();}}}}   // 떨어져 나간 자리
  else if(kind===2){// 벽돌: 한 장 6×2 (약 0.24×0.08 m)
    F('#9c948a',0,0,512,512);Hh(105,0,0,512,512);const bw=512/84,bh=2;for(let y=0;y<256;y++)for(let x=-1;x<85;x++){const v=R(),k=rn(-13,13)+(v<.06?-32:v>.95?20:0),X=x*bw+(y%2?bw/2:0);g.fillStyle=`rgb(${148+k|0},${122+k*.9|0},${106+k*.8|0})`;g.fillRect(X+.25,y*bh+.22,bw-.5,bh-.44);h.fillStyle=gray(150+k*1.3);h.fillRect(X+.25,y*bh+.22,bw-.5,bh-.44);}
    mottle(130,.6,.12);for(let y=0;y<8;y++){both('#b7afa1',195,0,y*64+59.5,512,3.6);F('rgba(255,255,255,.2)',0,y*64+59.5,512,.6);F('rgba(0,0,0,.45)',0,y*64+63,512,1.2);for(let i=0;i<7;i++)streak(R()*512,y*64+64,rn(1,5),rn(8,40),rn(.08,.25));}
    for(let y=0;y<8;y++)for(let x=0;x<8;x++){if(x%4===3)continue;const X=x*64+18,Y=y*64+16;both('#c9c1b2',190,X-3.5,Y-5,35,4.6);F('rgba(0,0,0,.25)',X-3.5,Y-.6,35,.8);win(X,Y,28,32,{top:R()<.4,fr:R()<.5?'#e2ddd2':'#6d5c4b'});sill(X-3.5,Y+32,35,'#bfb7a8');
      if(R()<.16){for(let i=0;i<7;i++)both('#4c4a45',215,X+1+i*4.1,Y+12,.9,20);both('#4c4a45',215,X,Y+12,28,.9);both('#4c4a45',215,X,Y+31,28,.9);}}   // 방범창
    for(let i=0;i<10;i++){let x=R()*512,y=R()*512;for(let k=0;k<16;k++)F('rgba(196,186,170,.5)',x+rn(-12,12),y+rn(-9,9),rn(2,9),rn(1,5));}   // 덧바른 모르타르
    for(let i=0;i<8;i++)crack(R()*512,R()*512,rn(5,12)|0);}
  else if(kind===1){// 유리 커튼월: 층 사이 판(스팬드럴)과 알루미늄 살
    F('#71787e',0,0,512,512);for(let y=0;y<8;y++){for(let x=0;x<8;x++){const X=x*64,Y=y*64;both(R()<.5?'#89929a':'#7d868e',140,X+1.4,Y+1,61.6,12.5);F('rgba(255,255,255,.1)',X+1.4,Y+1,61.6,2);for(let k=0;k<2;k++){const s=R();pane(X+1.6+k*31.2,Y+16,29.8,46,s<.13);if(s>.13&&s<.2){g.strokeStyle='rgba(225,235,240,.5)';g.lineWidth=.35;const cx=X+1.6+k*31.2+rn(6,24),cy=Y+rn(24,52);g.save();g.beginPath();g.rect(X+1.6+k*31.2,Y+16,29.8,46);g.clip();for(let i=0;i<13;i++){const t=R()*6.3,l=rn(6,26);g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(t)*l,cy+Math.sin(t)*l);g.stroke();}g.restore();}}}   // 금 간 유리
        both('#a4abb0',205,0,y*64+13.6,512,2.2);both('#a4abb0',205,0,y*64+62.4,512,1.4);F('rgba(0,0,0,.35)',0,y*64+15.8,512,1);}
    for(let x=0;x<16;x++){both(x%2?'#969da2':'#b0b6ba',x%2?195:225,x*32-1,0,x%2?1.4:2.6,512);F('rgba(0,0,0,.3)',x*32+(x%2?.4:1.6),0,.9,512);}mottle(70,.7,.09);for(let i=0;i<40;i++)streak(R()*512,R()*512,rn(1,3),rn(20,70),rn(.05,.16));}
  else if(kind>3)RCTW[kind]({g,h,a,q,R,rn,F,Hh,both,gray,mottle,streak,crack});
  else{// 골함석: 세로 골, 이음새, 나사, 녹물
    F('#a2a5a4',0,0,512,512);for(let x=0;x<128;x++){const X=x*4;const gr=g.createLinearGradient(X,0,X+4,0);gr.addColorStop(0,'rgba(0,0,0,.22)');gr.addColorStop(.35,'rgba(255,255,255,.16)');gr.addColorStop(.7,'rgba(255,255,255,.05)');gr.addColorStop(1,'rgba(0,0,0,.2)');g.fillStyle=gr;g.fillRect(X,0,4,512);const gh=h.createLinearGradient(X,0,X+4,0);gh.addColorStop(0,gray(95));gh.addColorStop(.4,gray(180));gh.addColorStop(.65,gray(180));gh.addColorStop(1,gray(95));h.fillStyle=gh;h.fillRect(X,0,4,512);}
    mottle(110,.6,.1);for(let y=0;y<8;y++){F('rgba(25,24,22,.55)',0,y*64+62.6,512,1.2);F('rgba(255,255,255,.14)',0,y*64+63.8,512,.5);Hh(70,0,y*64+62.6,512,1.2);for(let x=0;x<64;x++)F('rgba(50,42,36,.7)',x*8+1.6,y*64+60.6,.8,.8);
      for(let x=0;x<8;x++){const X=x*64,Y=y*64+6;if(x%2===0){both('#5d6365',185,X+4.5,Y-1.5,55,13);for(let k=0;k<4;k++)pane(X+6+k*13.1,Y,12.1,10,R()<.22);sill(X+4.5,Y+11.5,55,'#8b9090');}
        if(x%4===1){both('#6b6f70',120,X+4,Y+20,56,38);for(let i=0;i<13;i++){F('rgba(0,0,0,.3)',X+5,Y+21+i*2.85,54,.9);F('rgba(255,255,255,.1)',X+5,Y+22+i*2.85,54,.5);Hh(i%2?100:150,X+5,Y+21+i*2.85,54,1.4);}both('#4e5254',200,X+3,Y+18.6,58,2);}}}
    for(let i=0;i<70;i++){const x=(R()*128|0)*4+rn(0,3),y=R()*512;streak(x,y,rn(.8,3),rn(10,60),rn(.12,.42),'122,66,32');}for(let i=0;i<26;i++){const r=rn(3,13),x=R()*512,y=R()*512;wrap(x,y,r,r,(X,Y)=>{const gr=g.createRadialGradient(X,Y,0,X,Y,r);gr.addColorStop(0,'rgba(112,60,30,.45)');gr.addColorStop(1,'rgba(112,60,30,0)');g.fillStyle=gr;g.fillRect(X-r,Y-r,r*2,r*2);});}}
  // 높낮이 → 요철
  const src=h.getImageData(0,0,NS,NS).data,nr=new Uint8Array(NS*NS*4),k=2.4*NS/1024;for(let y=0;y<NS;y++)for(let x=0;x<NS;x++){const H=(X,Y)=>src[(((Y+NS)%NS)*NS+(X+NS)%NS)*4];const dx=(H(x-1,y)-H(x+1,y))/255*k,dy=(H(x,y+1)-H(x,y-1))/255*k,l=Math.hypot(dx,dy,1),i=(y*NS+x)*4;nr[i]=(dx/l*.5+.5)*255;nr[i+1]=(dy/l*.5+.5)*255;nr[i+2]=(1/l*.5+.5)*255;nr[i+3]=255;}
  return {cc,ac,rc,nr,NS};}
function fcdApply(){const T=V3.T,M=V3.M;if(!M||!Array.isArray(M.walls)||typeof filmQ!=='function')return;const q=filmQ();if(q<1||FCD.done&&FCD.q>=q&&FCD.M===M)return;FCD.done=1;FCD.q=q;FCD.M=M;
  const an=Math.min(q>1?8:2,V3.ren.capabilities.getMaxAnisotropy()),tx=(c,s)=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=an;if(s)t.colorSpace=T.SRGBColorSpace;return t;};
  for(let i=0;i<4;i++){const m=M.walls[i];if(!m)continue;const D=fcdDraw(i,q>1?2048:1024);const n=new T.DataTexture(D.nr,D.NS,D.NS,T.RGBAFormat);n.wrapS=n.wrapT=T.RepeatWrapping;n.generateMipmaps=true;n.minFilter=T.LinearMipmapLinearFilter;n.magFilter=T.LinearFilter;n.anisotropy=an;n.flipY=true;n.needsUpdate=true;
    for(const k of ['map','alphaMap'])if(m[k]&&m[k].userData&&m[k].userData.fcd)m[k].dispose();
    m.map=tx(D.cc,1);m.map.userData={fcd:1};m.alphaMap=tx(D.ac);m.alphaMap.userData={fcd:1};m.normalMap=n;m.normalScale=new T.Vector2(1.5,1.5);const r=tx(D.rc);m.roughnessMap=r;m.metalnessMap=r;m.roughness=1;m.metalness=1;m.envMapIntensity=.8;m.needsUpdate=true;}}
{const _c=v3BuildCity;v3BuildCity=function(){try{fcdApply();}catch(e){console.warn('facade',e);}return _c.apply(this,arguments);};}
