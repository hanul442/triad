/* ===================== 화면: 길게 이어진 참호선 (06zz4-trline) =====================
   토막마다 수십 개 조각을 따로 그리던 참호(07f)를, 선 하나에 그물 하나로 합쳐 모서리까지 이어 그린다(그리기 한 번).
   단면: 바깥 흙둔덕 → 앞턱 → 판자를 댄 벽 → 어두운 바닥과 발판 → 반대쪽 벽. 앞쪽 턱에는 모래주머니를 얹는다 */
const TLV={m:new Map(),of:null};
function trvMat(){if(TLV.mat)return TLV.mat;const m=new V3.T.MeshStandardMaterial({vertexColors:true,roughness:.97,metalness:0,side:V3.T.DoubleSide});v3FowMat(m);m.userData.keep=1;return TLV.mat=m;}
const TLV_C={foot:[.13,.105,.055],soil:[.15,.105,.06],soil2:[.19,.135,.08],lip:[.13,.09,.055],wood:[.155,.105,.062],wood2:[.2,.14,.085],pit:[.03,.024,.018],bag:[.27,.215,.135],bag2:[.215,.17,.11]};
/* 선 l에서 다 팠거나 파는 중인 토막들을 그물 하나로 */
function trvGeo(l,show){const T=V3.T,m=MU,P=[],C=[];const H=(a,b)=>v3Hash((a*977)|0,(b*977)|0);
  const SM=[];const quad=(a,b,c,d,k,j)=>{const so=k===TLV_C.foot||k===TLV_C.soil||k===TLV_C.soil2||k===TLV_C.lip,g0=1+(H(a[0]+c[0]+j,a[2]+c[2])-.5)*.3;for(const v of [a,b,c,a,c,d]){const g=so?1+(H(v[0]*1.9+v[1]*40,v[2]*1.9)-.5)*.34:g0;SM.push(so);P.push(v[0],v[1],v[2]);C.push(k[0]*g,k[1]*g,k[2]*g);}};
  const box=(x,y,z,ux,uz,hl,hh,hw,k,j)=>{const q=(a,b,c)=>[x+ux*a*hl-uz*c*hw,y+b*hh,z+uz*a*hl+ux*c*hw];
    quad(q(-1,1,-1),q(-1,1,1),q(1,1,1),q(1,1,-1),k,j);quad(q(-1,-1,1),q(1,-1,1),q(1,1,1),q(-1,1,1),k,j+1);quad(q(-1,-1,-1),q(-1,1,-1),q(1,1,-1),q(1,-1,-1),k,j+2);quad(q(-1,-1,-1),q(-1,-1,1),q(-1,1,1),q(-1,1,-1),k,j+3);quad(q(1,-1,-1),q(1,1,-1),q(1,1,1),q(1,-1,1),k,j+4);};
  // 모래주머니: 가운데가 부푼 여덟 모 자루
  const bag=(x,y,z,ux,uz,k,j)=>{const L=[[-.34,.45],[-.2,.92],[.2,.92],[.34,.45]],n=6,pt=(i,q)=>{const a=q/n*6.283;return [x+ux*L[i][0]*m-uz*Math.cos(a)*.16*m*L[i][1],y+Math.sin(a)*.115*m*L[i][1],z+uz*L[i][0]*m+ux*Math.cos(a)*.16*m*L[i][1]];};
    for(let i=0;i<3;i++)for(let q=0;q<n;q++)quad(pt(i,q),pt(i+1,q),pt(i+1,q+1),pt(i,q+1),k,j+q*.13);};
  const V=l.V,N1=V.length,w=FORT.trench.w*.5;
  // 꼭짓점마다 옆 방향(모서리는 두 토막의 가운데 각): 이어진 쪽끼리만 맞춘다
  const nm=i=>{const a=V[i],b=V[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);return [-(b[1]-a[1])/L,(b[0]-a[0])/L];};
  const side=(i,s)=>{const o=i===s?s-1:s+1,n=nm(s);if(o<0||o>=N1-1||!show[o])return n;const q=nm(o),x=n[0]+q[0],z=n[1]+q[1],k=2/(x*x+z*z);return [x*k,z*k];};
  for(let s=0;s<N1-1;s++){const pr=show[s];if(!pr)continue;const A=V[s],B=V[s+1],na=side(s,s),nb=side(s+1,s),L=Math.hypot(B[0]-A[0],B[1]-A[1]),ux=(B[0]-A[0])/L,uz=(B[1]-A[1])/L,h=pr;
    const fr=Math.sign(nm(s)[0]*l.f[0]+nm(s)[1]*l.f[1])||1;   // 옆 방향이 앞쪽(적 쪽)이면 +1
    const at=(k,o,y)=>{const a=k===0?A:B,n=k===0?na:nb;return [a[0]+n[0]*o,y*h,a[1]+n[1]*o];};
    const rf=typeof refOn==='function'&&refOn();for(const sd of [-1,1]){const hi=sd===fr?.62:.46,K=[[w*3.9,-.003,0],[w*2.9,hi*.3*m,TLV_C.foot],[w*1.95,hi*.78*m,TLV_C.soil],[w*1.35,hi*m,TLV_C.soil2],[w*.86,hi*.9*m,TLV_C.lip],[w*.78,.003,TLV_C.wood]];
      // 바깥 둔덕은 삽으로 퍼 올린 흙: 토막을 다섯으로 나눠 높이와 너비를 흔든다(모서리와 안벽은 그대로)
      const nK=5,pt=(i,q)=>{const t=q/nK,a=at(0,sd*K[i][0],K[i][1]),b=at(1,sd*K[i][0],K[i][1]),p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
        if(i<4){const e=q===0||q===nK?(V[s+(q?1:0)][0]*7.3+V[s+(q?1:0)][1]*3.1):s*5+q+.5,j=H(e*1.7+i*3.1,sd*9+i)-.5,z=i<3?j*w*.75:0;p[0]+=nm(s)[0]*sd*z;p[2]+=nm(s)[1]*sd*z;if(i)p[1]*=1+(H(e*2.9+i,sd*4)-.5)*.5;}return p;};
      for(let i=1;i<K.length;i++)for(let q=0;q<nK;q++)quad(pt(i-1,q),pt(i-1,q+1),pt(i,q+1),pt(i,q),K[i][2],s+i+sd+q*.7);
      // 선 끝은 흙으로 막는다
      for(const [e,o] of [[0,s-1],[1,s+1]])if(o<0||o>=N1-1||!show[o])for(let i=1;i<K.length-1;i++)quad(at(e,sd*K[i-1][0],0),at(e,sd*K[i-1][0],K[i-1][1]),at(e,sd*K[i][0],K[i][1]),at(e,sd*K[i][0],0),TLV_C.soil,s+i);
      const px=nm(s)[0]*sd,pz=nm(s)[1]*sd;
      for(let i=0;i<4;i++){const q=(i+.5)/4;box(A[0]+(B[0]-A[0])*q+px*w*.74,hi*.46*m*h,A[1]+(B[1]-A[1])*q+pz*w*.74,ux,uz,.05*m,hi*.5*m*h,.045*m,TLV_C.wood2,i+s);}
      for(const y of rf?[.16,.38,.6,.82]:[.3,.66])box((A[0]+B[0])/2+px*w*.79,hi*y*m*h,(A[1]+B[1])/2+pz*w*.79,ux,uz,L*.47,(rf?.095:.05)*m*h,.02*m,rf&&H(y*9,s)>.5?TLV_C.wood:TLV_C.wood2,y+s);
      if(pr>=1){const nB=sd===fr?Math.round(L/(.66*m)):Math.round(L/(1.5*m));for(let r=0;r<(sd===fr?rf?3:2:rf?2:1);r++)for(let i=0;i<nB-r;i++){const q=(i+.5+r*.5)/nB,j=H(s*3.1+i+r*9,sd*5+l.id);if(j<(r>1?.72:r?rf?.3:.45:.07))continue;
        bag(A[0]+(B[0]-A[0])*q+px*w*(1.2+.1*j),(hi+.1+r*.19)*m,A[1]+(B[1]-A[1])*q+pz*w*(1.2+.1*j),ux+(j-.5)*.16,uz+(.5-j)*.16,j>.5?TLV_C.bag:TLV_C.bag2,i);}}}
    if(rf&&pr>=1){const Q=(q,o)=>[A[0]+(B[0]-A[0])*q+nm(s)[0]*o,A[1]+(B[1]-A[1])*q+nm(s)[1]*o],e=H(s*5.3,l.id+2);
      if(e<.5){const [x,z]=Q(.25+e,fr*w*1.25);box(x,(.62+.34)*m,z,ux,uz,.42*m,.13*m,.17*m,[.05,.085,.07],s);box(x,(.62+.48)*m,z,ux,uz,.44*m,.02*m,.19*m,[.04,.065,.055],s+1);}   // 흉벽 위 초록 탄약 상자
      if(e>.35){const q=.2+e*.5;for(const a of [-.2,.2]){const [x,z]=Q(q,-fr*w*.66);box(x+ux*a*m,.34*m,z+uz*a*m,ux,uz,.035*m,.36*m,.035*m,TLV_C.wood2,s+a);}for(let i=0;i<4;i++){const [x,z]=Q(q,-fr*w*.66);box(x,(.1+i*.17)*m,z,ux,uz,.22*m,.022*m,.03*m,TLV_C.wood2,s+i);}}   // 뒤쪽 나무 사다리
      for(const q of [.12,.88]){const [x,z]=Q(q,-fr*w*1.02);box(x,.5*m,z,ux,uz,.04*m,.52*m,.04*m,TLV_C.wood,s+q);}}   // 벽 말뚝
    quad(at(0,-w*.8,.004),at(1,-w*.8,.004),at(1,w*.8,.004),at(0,w*.8,.004),TLV_C.pit,s);
    const nS=Math.round(L/(.34*m));for(let i=0;i<nS;i++){const q=(i+.5)/nS;box(A[0]+(B[0]-A[0])*q,.011,A[1]+(B[1]-A[1])*q,ux,uz,.11*m,.004,w*.5,TLV_C.wood,i+s);}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.computeVertexNormals();
  // 흙은 면이 각져 보이지 않게 같은 자리 꼭짓점의 법선을 고른다
  const n=g.attributes.normal.array,A=new Map(),K=i=>Math.round(P[i*3]*2e3)+'_'+Math.round(P[i*3+1]*2e3)+'_'+Math.round(P[i*3+2]*2e3);
  for(let i=0;i<SM.length;i++){if(!SM[i])continue;const q=n[i*3+1]<0?-1:1;for(let j=0;j<3;j++)n[i*3+j]*=q;const k=K(i),a=A.get(k);if(a){a[0]+=n[i*3];a[1]+=n[i*3+1];a[2]+=n[i*3+2];}else A.set(k,[n[i*3],n[i*3+1],n[i*3+2]]);}
  for(let i=0;i<SM.length;i++){if(!SM[i])continue;const a=A.get(K(i)),L=Math.hypot(a[0],a[1],a[2])||1;for(let j=0;j<3;j++)n[i*3+j]=a[j]/L;}return g;}
function trvFrame(){if(!G||!V3.T||!V3.fortGrp)return;if(TLV.of!==G){for(const e of TLV.m.values()){V3.fortGrp.remove(e.o);e.o.geometry.dispose();}TLV.m.clear();TLV.of=G;}
  const live=new Set();for(const l of G.trl||[]){live.add(l.id);let sig='';const show=l.S.map(s=>{const f=trlFort(s);const k=!f||f.prog<1&&G.fog&&f.nat!==G.viewer?0:f.prog>=1?1:.2+.2*Math.floor(f.prog*4);sig+=k.toFixed(1)+',';return k;});
    let e=TLV.m.get(l.id);if(e&&e.sig===sig)continue;if(e){V3.fortGrp.remove(e.o);e.o.geometry.dispose();TLV.m.delete(l.id);}if(!show.some(k=>k))continue;
    const o=new V3.T.Mesh(trvGeo(l,show),trvMat());o.castShadow=o.receiveShadow=true;o.userData.keepMat=1;V3.fortGrp.add(o);TLV.m.set(l.id,{o,sig});}
  for(const [id,e] of TLV.m)if(!live.has(id)){V3.fortGrp.remove(e.o);e.o.geometry.dispose();TLV.m.delete(id);}}
{const _m=v3FortMesh;v3FortMesh=function(f){return f.ln!=null&&f.k==='trench'?new V3.T.Group():_m.apply(this,arguments);};}
regHook('v3FortFrame',7995,'trline',()=>{try{trvFrame();}catch(e){if(!TLV.err){TLV.err=1;console.error('trline',e);}}});
