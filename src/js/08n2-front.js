/* ===================== 작은 지도: 영역·전선, 영역 막대 =====================
   05p-front의 영역을 작은 지도에 칠한다(관전 '모두 보기'면 실제, 아니면 보는 세력이 아는 영역).
   - 세력 땅은 그 색으로 옅게, 교전 지역은 붉은 빗금, 서로 적인 땅이 맞닿은 곳은 밝은 전선(칸 경계를 따라).
   - 작은 지도 아래 영역 막대: 세력별 영역 %와 교전 %. 누르면 영역·전선 표시를 켜고 끈다(J와 같음).
   - 16분 판정(06z8-front)에 영역 점수가 들어가므로 막대에 "+점수"도 함께 보인다(자유 전투만). */
const MMF={c:null,ver:-1,bar:null};
function mmFrCanvas(F){const P=3,W=N*P;let c=MMF.c;if(!c||c.width!==W){c=document.createElement('canvas');c.width=c.height=W;MMF.c=c;MMF.ver=-1;}
  const key=F.ver+'|'+frViewer()+'|'+W;if(MMF.ver===key)return c;MMF.ver=key;const g=c.getContext('2d');g.clearRect(0,0,W,W);
  const own=(r,q)=>r<0||q<0||r>=N||q>=N?-1:F.con[r*N+q]?-2:F.own[r*N+q];
  for(let r=0;r<N;r++)for(let q=0;q<N;q++){const a=own(r,q);if(a>=0){g.fillStyle=mapCol(a);g.globalAlpha=.3;g.fillRect(q*P,r*P,P,P);}
    else if(a===-2){g.globalAlpha=.55;g.fillStyle='#d8432f';g.fillRect(q*P,r*P,P,P);g.globalAlpha=.9;g.fillStyle='#1a0d0b';if((r+q)%2===0)g.fillRect(q*P,r*P+1,P,1);}}
  g.globalAlpha=1;
  // 전선: 서로 적인 두 땅(또는 교전 지역)이 맞닿은 칸 경계
  const seg=[];for(let r=0;r<N;r++)for(let q=0;q<N;q++){const a=own(r,q);if(a===-1)continue;
    for(const [dr,dq] of [[0,1],[1,0]]){const b=own(r+dr,q+dq);if(b===-1||a===b)continue;if(a>=0&&b>=0&&!frFoe(a,b))continue;if(a===-2&&b===-2)continue;
      seg.push(dq?[(q+1)*P,r*P,(q+1)*P,(r+1)*P]:[q*P,(r+1)*P,(q+1)*P,(r+1)*P]);}}
  const line=(w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.beginPath();for(const [x0,y0,x1,y1] of seg){g.moveTo(x0,y0);g.lineTo(x1,y1);}g.stroke();};
  line(2.4,'rgba(0,0,0,.55)');line(1.1,'#fff1d0');
  return c;}
function mmUnder(g){if(typeof frView!=='function'||!FR3.on)return;const F=frView();if(!F)return;const c=mmFrCanvas(F);g.drawImage(c,-N*3/2,-N*3/2);}
/* 영역 막대 */
function mmFrBar(){if(!MM.el)return;let b=MMF.bar;
  if(!b){const st=document.createElement('style');st.textContent=`.fr-bar{pointer-events:auto;cursor:pointer;display:flex;flex-direction:column;gap:3px;padding:5px 6px;background:rgba(9,13,18,.84);border:1px solid rgba(255,255,255,.14);border-radius:6px;color:#e8ecef;font:600 10px/1.2 var(--font-m)}
.fr-bar .fr-s{display:flex;height:6px;border-radius:3px;overflow:hidden;background:#2a2f33}
.fr-bar .fr-s i{display:block;height:100%}
.fr-bar .fr-s i.con{background:repeating-linear-gradient(135deg,#d8432f 0 3px,#3a1612 3px 5px)}
.fr-bar .fr-l{display:flex;flex-wrap:wrap;gap:2px 7px;white-space:nowrap}
.fr-bar.off{opacity:.55}.fr-bar.off .fr-s{display:none}`;document.head.appendChild(st);
    b=document.createElement('div');b.className='fr-bar';b.id='fr-bar';b.setAttribute('role','button');b.tabIndex=0;b.title='영역·전선 표시 켜기/끄기 (J)';
    b.addEventListener('click',e=>{e.stopPropagation();fr3Set();mmFrBar();});b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fr3Set();mmFrBar();}});
    MM.el.appendChild(b);MMF.bar=b;}
  const F=typeof frView==='function'?frView():null;if(!F||!G||!G.order){b.style.display='none';return;}b.style.display='';b.style.width=MM.px+'px';b.style.boxSizing='border-box';
  b.classList.toggle('off',!FR3.on);b.setAttribute('aria-pressed',FR3.on?'true':'false');
  const S=F.share,al=G.order.filter(n=>G.nats[n]&&G.nats[n].alive!==false);const pc=v=>Math.round(v*100);
  const pts=typeof frScore==='function'&&typeof winOn==='function'&&winOn()?frScore:null;
  const key=FR3.on+'|'+al.map(n=>pc(S[n])).join(',')+'|'+pc(S.con/Math.max(1,S.land))+'|'+(pts?al.map(n=>pts(n)).join(','):'')+'|'+MM.px;if(b._k===key)return;b._k=key;
  const segs=al.map(n=>`<i style="width:${(S[n]*100).toFixed(1)}%;background:${mapCol(n)}"></i>`);const cw=S.con/Math.max(1,S.land);
  if(al.length===2){segs.splice(1,0,`<i class="con" style="width:${(cw*100).toFixed(1)}%"></i>`);}else segs.push(`<i class="con" style="width:${(cw*100).toFixed(1)}%"></i>`);
  const lab=al.map(n=>`<span style="color:${mapCol(n)}">${NATS[n].name} ${pc(S[n])}%${pts?` <small style="opacity:.8">+${pts(n)}</small>`:''}</span>`);
  if(cw>=.005)lab.push(`<span style="color:#ff8a76">교전 ${pc(cw)}%</span>`);
  b.innerHTML=FR3.on?`<div class="fr-l"><span style="opacity:.7">영역</span>${lab.join('')}</div><div class="fr-s" aria-hidden="true">${segs.join('')}</div>`:`<div class="fr-l"><span style="opacity:.7">영역·전선 끔 (J)</span></div>`;}
{const _d=mmDraw;mmDraw=function(){const r=_d.apply(this,arguments);try{if(MM.el&&MM.el.style.visibility!=='hidden'&&MM.on)mmFrBar();else if(MMF.bar)MMF.bar.style.display='none';}catch(e){}return r;};}
