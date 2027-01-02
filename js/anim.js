/* 13판: 짧은 장면들. 로봇 팔 용접 불꽃, 출격, 보스 등장, 승리와 패배, 재화 날아가기, 장착, 건물 짓기
   화면을 막는 장면은 2초를 넘기지 않고, 누르면 빨라지거나 넘어간다 */
const AN=(e,k,o)=>e.animate(k,{duration:400,easing:'ease-out',...o}),rmq=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- 불꽃 판 ---------- 용접 광선, 튀는 쇳물, 모이는 빛, 퍼지는 고리. 그릴 것이 없으면 쉰다 */
function wfx(h,yo=166){const c=document.createElement('canvas'),q=Math.min(2,devicePixelRatio||1),w=h.clientWidth||340,hh=h.clientHeight||360,g=c.getContext('2d'),P=[],B=[],O=[],X=w/2,Y=hh-yo;c.className='wfx';c.width=w*q;c.height=hh*q;h.append(c);let on=0,lt=0;
 const f=t=>{if(!c.isConnected)return;const d=Math.min(.04,(t-lt)/1e3||.016);lt=t;g.setTransform(q,0,0,q,0,0);g.clearRect(0,0,w,hh);g.globalCompositeOperation='lighter';g.lineCap='round';
  for(const b of B){b.t+=d;const k=1-b.t/b.l;if(k<=0)continue;const x0=X+b.d*86,y0=Y-26,n=7;for(const[m,col,a]of[[16,b.c,.3],[7,b.c,.85],[2.6,'#fff',1]]){g.globalAlpha=a*Math.min(1,k*2);g.strokeStyle=col;g.lineWidth=m*(.6+k*.6);g.beginPath();g.moveTo(x0,y0);for(let i=1;i<n;i++)g.lineTo(x0+(X-x0)*i/n+rnd(-5,5),y0+(Y-y0)*i/n+rnd(-5,5));g.lineTo(X+b.d*8,Y);g.stroke()}g.globalAlpha=k;const r=26+R()*20,G0=g.createRadialGradient(X+b.d*8,Y,0,X+b.d*8,Y,r);G0.addColorStop(0,'#fff');G0.addColorStop(.4,b.c);G0.addColorStop(1,'#0000');g.fillStyle=G0;g.fillRect(X+b.d*8-r,Y-r,r*2,r*2)}
  for(const o of O){o.t+=d;const k=o.t/o.l;if(k<0||k>=1)continue;g.globalAlpha=1-k;g.strokeStyle=o.c;g.lineWidth=12*(1-k);g.beginPath();g.ellipse(X,o.y??Y,o.r*k,o.r*k*(o.f||1),0,0,TAU);g.stroke()}
  for(const p of P){p.t+=d;if(p.pl){const k=Math.min(1,p.t/p.l),x=p.x+(X-p.x)*k*k,y=p.y+(Y-p.y)*k*k;g.globalAlpha=k;g.strokeStyle=p.c;g.lineWidth=3;g.beginPath();g.moveTo(x,y);g.lineTo(x+(p.x-X)*.12,y+(p.y-Y)*.12);g.stroke();continue}p.vy+=p.g*d;p.x+=p.vx*d;p.y+=p.vy*d;if(p.y>hh-34&&p.vy>0){p.vy*=-.42;p.vx*=.7}g.globalAlpha=Math.min(1,(p.l-p.t)*4);g.strokeStyle=p.t<.1?'#fff':p.c;g.lineWidth=p.z;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x-p.vx*.025,p.y-p.vy*.025);g.stroke()}
  for(const L of[P,B,O])for(let i=L.length;i--;)if(L[i].t>=L[i].l)L.splice(i,1);if(P.length||B.length||O.length)requestAnimationFrame(f);else{on=0;g.clearRect(0,0,w,hh)}},go=()=>{if(!on){on=1;lt=performance.now();requestAnimationFrame(f)}};
 const o={X,Y,w,h:hh,sp(n,col,v=300,x=X,y=Y,gr=900){for(let i=0;i<n&&P.length<260;i++){const a=R()*TAU,s=v*rnd(.3,1);P.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-v*.35,g:gr,t:0,l:rnd(.35,.9),z:rnd(1.6,4),c:R()<.3?'#ffe9a0':col})}go()},beam(d,col,l=.17){for(const s of d?[d]:[-1,1]){B.push({d:s,c:col,t:0,l});o.sp(11,col,330,X+s*8)}go()},ring(col,r=190,y,f,t=0){O.push({c:col,r,y,f,t:-t,l:.5});go()},pull(n,col){for(let i=0;i<n;i++){const a=R()*TAU,r=rnd(120,220);P.push({pl:1,x:X+Math.cos(a)*r,y:Y+Math.sin(a)*r,t:-R()*.12,l:rnd(.22,.4),c:col})}go()},
  conf(n){for(let i=0;i<n;i++)P.push({x:R()*w,y:-10,vx:rnd(-60,60),vy:rnd(40,260),g:120,t:0,l:rnd(1,2),z:rnd(3,7),c:pick(['#ffcf24','#ff5a4a','#3fd0ff','#5dff7a','#d68aff'])});go()}};return o}

/* ---------- 강화실 ---------- 팔이 번갈아 광선을 쏘고, 함께 움켜쥐었다 놓으면 빛기둥이 솟는다 */
let lw=null;const lbW=ms=>zz(lb.fast?ms*.3:ms),lbS0=()=>fe.querySelector('.lbs');
const lbFx=()=>{const s=lbS0();lw=s?wfx(s):null};
async function lbUp(){const s=lbS0();if(!s)return;s.classList.add('amg','lfu');sfx('arm');await lbW(230)}
function lbHit(i,c){const s=lbS0();if(!s)return;const d=i%3===2?0:i%3?1:-1;cls(s,d?d<0?'zL':'zR':'zB','zL','zR','zB');cls(s.querySelector('.lbo'),'hitk');lw?.beam(d,i%2?'#9ff2ff':c);if(!d)lw?.ring(c,130);sfx('weld',1+i*.07);sfx(d?'zap':'hit',1+i*.05);const n=$('lbn');if(n)cls(n,'bmp')}
async function lbFin(t,c,big1){const s=lbS0();if(!s)return;s.classList.remove('zL','zR','zB','amg');s.classList.add('arms','hold');lw?.pull(big1?46:26,c);sfx('charge',big1?1:1.5);await lbW(big1?380:240);if(!lbOn())return;s.classList.remove('arms','hold','lfu');s.classList.add('opn2');cls(s.querySelector('.lbo'),'spn3','hitk');s.insertAdjacentHTML('beforeend',`<i class="lcol"></i><div class="lup">${t}</div>`);lw?.sp(big1?80:46,c,520);lw?.ring('#fff',230);lw?.ring(c,300,lw.h-60,.34,.06);sfx('forge');sfx('merge');if(big1){cls(fe,'shk2');sfx('epic')}await lbW(560);s.classList.remove('opn2')}

/* ---------- 출격 ---------- 격납고 문이 닫히며 장 이름이 찍히고, 문이 열리면 비행기가 날아오른다 */
function takeoff(t,sub,f){document.querySelector('.hgr')?.remove();const e=document.createElement('div');let go=0,sk=0;e.className='hgr';e.innerHTML=`<i class="hgd l"></i><i class="hgd r"></i><div class="hgt"><small>${sub}</small><b>${t}</b></div>`;app.append(e);e.onpointerdown=()=>{sk=1;if(go)open()};sfx('arm');setTimeout(()=>{sfx('slam');cls(e,'sht')},200);let op=0;
 const open=()=>{if(op)return;op=1;e.classList.add('opn');sfx('whip');sfx('rocket');setTimeout(()=>e.remove(),330)};
 setTimeout(()=>{f();if(G){G.inn=-.12;mode='intro'}go=1;setTimeout(open,sk?0:480)},260);}
/* 비행기 입장: 아래에서 불꽃을 끌며 솟아 제자리로 */
function introT(d){const g=G,p=g.p,y1=H*.76;if(document.querySelector('.hgr:not(.opn)')){p.y=H+70;return}g.inn+=d;g.bg+=d*(620-500*clamp(g.inn/.8,0,1));const q=clamp(g.inn/.62,0,1),b=1+2.2*(q-1)**3+1.2*(q-1)**2;p.y=H+70+(y1-H-70)*b;if(q<1){spark(p.x+rnd(-6,6),p.y+26,2,150,pick(['#ffb02a','#ff6a2a','#fff2a0']));fx('puff',p.x+rnd(-7,7),p.y+66,15,{l:.3,a:R()*6})}else if(!g.inR){g.inR=1;fx('rg',p.x,p.y,110,{l:.35,w:6});sfx('mech')}fxT(d);if(g.inn>.82){p.y=y1;mode='play';ask()}}

/* ---------- 보스 등장 ---------- 판을 잠깐 세우고 사선 띠로 얼굴을 보여 준다 */
function bossCut(c){document.querySelector('.bct')?.remove();const e=document.createElement('div'),g=G,B=BOSS[c.i];e.className='bct'+(c.fin?'':' sml');e.innerHTML=`<i class="bsp a"></i><div class="bcm"><div class="bcf">${ic('bosses',c.i)}</div><div class="bcn"><small>${c.fin?'보스 등장':'정예 등장'}</small><b>${B.n}</b></div></div><i class="bsp b"></i>`;app.append(e);sfx('slam',c.fin?.8:1.1);const end0=()=>{if(!e.isConnected)return;e.remove();if(G===g&&mode==='cut'){mode='play';g.shake=Math.max(g.shake,10);g.p.inv=Math.max(g.p.inv,.4)}};if(c.fin){mode='cut';g.warn=0;setTimeout(()=>sfx('boom'),180);e.onpointerdown=end0}setTimeout(end0,c.fin?1150:900)}
/* 조종사 기술: 판은 멈추지 않고 얼굴 띠만 스친다 */
function pilCut(){if(document.querySelector('.bct,.pct'))return;const e=document.createElement('div'),p=PILOT[S.pilot];e.className='pct';e.style.setProperty('--c',EL[p.el][1]);e.innerHTML=`<i></i>${ic('pilots',S.pilot)}<b>${p.n}!</b>`;app.append(e);setTimeout(()=>e.remove(),760)}
/* loop가 그리기 전에 부른다 */
function animT(d){if(mode==='intro')introT(d);else if(mode==='play'){if(G.bct){const c=G.bct;G.bct=0;if(c.fin||!document.querySelector('.bct'))bossCut(c)}if(G.cut){G.cut=0;pilCut()}}}

/* ---------- 판 끝 ---------- 별이 하나씩 찍히고 보상이 차례로 튀어나온다 */
async function endFx(o){const box=pk.querySelector('.box'),on=()=>box.isConnected&&!pk.hidden;if(!box)return;box.insertAdjacentHTML('beforebegin',`<div class="vic ${o.win?'w':'l'}">${ic('planes',S.plane,'vp')}${ic('heads',S.pilot,'vh')}</div>`);const F=o.win?wfx(pk):null,st=[...pk.querySelectorAll('.s3 i.on')],T=[...pk.querySelectorAll('.tls .tl')];st.forEach(e=>e.classList.add('wt'));T.forEach(e=>e.classList.add('wt'));if(F){F.conf(70);sfx('whip')}await zz(430);
 for(const[i,e]of st.entries()){if(!on())return;e.classList.replace('wt','stm');sfx('slam',1.1+i*.2);sfx('crystal',1+i*.15);const a=e.getBoundingClientRect(),b=pk.getBoundingClientRect();F?.sp(22,'#ffcf24',320,a.left-b.left+a.width/2,a.top-b.top+18);await zz(200)}
 for(const[i,e]of T.entries()){if(!on())return;e.classList.replace('wt','pop3');sfx('card',1+i*.07);await zz(80)}if(o.win&&on())F.conf(50);ui.fly=(o.got||[])}

/* ---------- 재화 날아가기 ---------- 얻은 것이 위쪽 칸이나 아래 탭으로 빨려 들어간다 */
const flyT=c=>{const i=['en','gold','gem'].indexOf(c);return i>=0?$('top').children[i+1]:$('tabs').children[/^k/.test(c)||!c?0:c==='tk'?2:/^(core|rb)$/.test(c)?3:1]};
function flyR(L){if(rmq||$('home').hidden)return;const A=app.getBoundingClientRect(),z=app.clientWidth/A.width||1;let n=0;for(const{o,x,y}of L.slice(0,9)){const e=flyT(o.c);if(!e)continue;const b=e.getBoundingClientRect(),tx=(b.left-A.left+b.width*.3)*z,ty=(b.top-A.top+b.height/2)*z,sx=(x-A.left)*z,sy=(y-A.top)*z,m=o.c?Math.min(7,2+Math.log10(Math.max(1,o.n||1))*1.6|0):1;
  for(let i=0;i<m;i++){const d=document.createElement('div');d.className='flc';d.innerHTML=o.c?cu(o.c,''):itB(o);app.append(d);const a=R()*TAU,r=m>1?rnd(24,66):0,mx=sx+Math.cos(a)*r,my=sy+Math.sin(a)*r,w=AN(d,[{transform:`translate(${sx}px,${sy}px) scale(.4)`},{transform:`translate(${mx}px,${my}px) scale(1.15)`,offset:.34,easing:'cubic-bezier(.6,0,.9,.5)'},{transform:`translate(${tx}px,${ty}px) scale(.55)`}],{duration:620+i*45+n*35,fill:'both'});w.onfinish=()=>{d.remove();const q=flyT(o.c);if(q)cls(q,'bmp2');if(!i||i===m-1)sfx(o.c==='gem'?'gem':'coin',1+i*.06)}}n++}}
const flyC=e=>{const b=e.getBoundingClientRect();return{x:b.left+b.width/2,y:b.top+b.height/2}};
/* 얻은 것 창의 칸 자리를 기억했다가 닫을 때 날린다 */
const flyG=(root,list)=>{if(!list?.length)return[];const T=[...root.querySelectorAll('.tls .tl')];return list.map((o,i)=>T[i]?{o,...flyC(T[i])}:0).filter(Boolean)};
document.addEventListener('pointerdown',e=>{ui.px=e.clientX;ui.py=e.clientY;if(lb.run)lb.fast=1},true);

/* ---------- 장착 ---------- */
const eqFx=(q,c='din')=>{const e=pg.querySelector(q);if(!e)return;cls(e,c);e.insertAdjacentHTML('afterend','<i class="eqf"></i>');const f=e.nextElementSibling;setTimeout(()=>f.remove(),600)};
const slFx=async L=>{for(const s of L){const e=pg.querySelectorAll('.dl .es')[s];if(!e)return;cls(e,'clk');sfx('mech',1+s*.06);e.insertAdjacentHTML('beforeend',burst(10,'#ffe45c',70));await zz(110)}};

/* ---------- 건물 짓기 ---------- 로봇 팔이 지지고 먼지가 걷히면 새 모습이 나온다 */
async function bldFx(was){const e=md.querySelector('.bld');if(!e)return;const now0=e.className,ok=()=>e.isConnected&&!md.hidden,B=[...md.querySelectorAll('.bd .bt')],D=B.map(b=>b.disabled);B.forEach(b=>b.disabled=true);e.className=was+' wrk';e.insertAdjacentHTML('beforeend',ic('forge',0,'arm1 L')+ic('forge',0,'arm1 R'));const F=wfx(e,e.clientHeight/2);await zz(200);for(let i=0;i<4;i++){if(!ok())return;const d=i>2?0:i%2?1:-1;cls(e,d?d<0?'zL':'zR':'zB','zL','zR','zB');F.beam(d,'#ffb02a');sfx('build',1+i*.1);sfx('weld',1+i*.1);await zz(150)}if(!ok())return;F.pull(20,'#ffe45c');await zz(160);e.className=now0+' up2';F.sp(60,'#ffcf24',420);F.sp(26,'#d8c8a8',200,F.X,F.h-20,200);F.ring('#fff',180);sfx('forge');B.forEach((b,i)=>b.disabled=D[i]);await zz(420);if(ok())e.querySelectorAll('.arm1').forEach(x=>x.remove())}
