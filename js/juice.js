/* 9.3판: 갈래마다 다른 그림, 등급마다 다른 뽑기 연출과 소리, 성장 단추의 손맛 */

/* ---------- 갈래 그림: branch = 무기 24종 x 돌파 5갈래, evo = 초월 무기 24종, evmark = 초월 갈래 문양 7개 + 여섯째 돌파 2개 ---------- */
const EVC={pow:[0,'#ff5136'],rap:[1,'#ffd21e'],wide:[2,'#4cdc6f'],long:[3,'#4fc8ff'],crit:[4,'#ff9d2e'],hunt:[5,'#7a8cff'],full:[6,'#ffe98a']},BRX={gun_big:7,orb_fast:8};
const wpI=(k,c='')=>ic('weapons',WEAP[k].i,c),evoI=(k,c='')=>ok('evo')?ic('evo',WEAP[k].i,c):wpI(k,c);
function brI(k,b,c=''){const x=BRX[k+'_'+b],j=Object.keys(WEAP[k].br).indexOf(b);return x!==undefined?ok('evmark')?ic('evmark',x,c):wpI(k,c):j>=0&&ok('branch')?ic('branch',WEAP[k].i*5+j,c):wpI(k,c)}
/* 초월 갈래: 같은 무기라도 바탕색, 배치, 문양이 갈래마다 다르다 */
const evI=(k,v)=>`<span class="evk e-${v}" style="--e:${EVC[v][1]}">${v==='rap'?evoI(k,'g1')+evoI(k,'g2'):''}${evoI(k,'mn')}${ok('evmark')?ic('evmark',EVC[v][0],'mk'):''}</span>`;
/* 지금 전투에서 든 무기: 초월했으면 초월 그림 */
const gwI=(k,c='')=>G?.W[k]?.evo?evoI(k,c):wpI(k,c);
/* 초월하는 순간 전투 화면을 가로지르는 그림 */
function evCut(k,v){if(still)return;setTimeout(()=>{const e=D('evc',`<div>${evoI(k)}<b>${EVV[v]?EVV[v][0]+' ':''}${EVO[k][0]}</b></div>`);e.style.setProperty('--e',EVC[v]?.[1]||'#5ff5e0');$('hud').append(e);setTimeout(()=>e.remove(),1300)},30)}

/* ---------- 소리 ---------- */
SND.plop[0]=.04;
Object.assign(SND,{
 // 등급이 드러날 때: 희귀 = 물방울 두 음, 영웅 = 번개, 전설 = 북소리 뒤 금관, 신화 = 유리가 깨지고 합창
 rar2:[.04,.42,.6,k=>{bell(k,83,0,.4,.7);bell(k,90,.07,.5,.7);k.o('sine',420,900,0,.1,.5)},.02],
 rar3:[.08,.52,1,k=>{k.n('highpass',3000,1400,.8,0,.16,.9);k.o('sawtooth',2400,140,0,.18,.5,{lp:6000});[69,76,81,88].forEach((m,i)=>{bell(k,m,.08+i*.05,.6,.6);k.o('sawtooth',midi(m-12),midi(m-12),.08+i*.05,.4,.15,{lp:2600})})},0],
 rise4:[.3,.55,1.1,k=>{for(let i=0;i<16;i++){const t=.95*(1-(1-i/16)**1.5);k.o('sine',130,62,t,.08,.4+i*.05);k.n('lowpass',1400+i*120,400,.9,t,.05,.2+i*.03)}k.o('sawtooth',110,440,0,1,.3,{a:.7,lp:2600});k.n('bandpass',400,7000,1.2,0,1,.35,{a:.8})},0],
 leg4:[.3,.68,2.6,k=>{k.n('lowpass',6500,70,.8,0,.8,1.2);k.o('sine',130,28,0,.8,1.3);[[60,64,67],[60,64,67],[65,69,72],[67,71,74,79]].forEach((c,i)=>{const t=[0,.16,.3,.52][i],d=i>2?1.6:.15;c.forEach(m=>{for(const e of[-7,7])k.o('sawtooth',midi(m),midi(m),t,d,.17,{lp:3800,det:e,a:.01,hold:.65})});bell(k,c[c.length-1]+12,t,d+.2,.35)});for(let i=0;i<14;i++)bell(k,86+(i*5)%12,.7+i*.08,.2,.25)},0],
 crk:[.08,.55,.5,k=>{for(let i=0;i<8;i++)k.n('bandpass',1500+R()*3500,900,5,R()*.12,.03,1);k.o('square',700,120,0,.05,.6);k.o('sine',90,40,0,.25,1)},.12],
 myth5:[.3,.72,3.4,k=>{for(let i=0;i<18;i++)k.o('sine',2000+R()*4500,1400+R()*1800,R()*.3,.2,.24);k.n('highpass',3500,9000,.8,0,.5,.9);k.o('sine',98,24,0,1.4,1.4);k.n('lowpass',5000,60,.8,0,1.2,1);[[57,60,64,69],[53,57,60,65],[60,64,67,72],[67,71,74,79,83,86]].forEach((c,i)=>{const t=.12+i*.32,d=i>2?2:.5;c.forEach(m=>{for(const e of[-9,0,9])k.o('sawtooth',midi(m),midi(m),t,d,.1,{lp:3000,det:e,a:.05,hold:.7,vib:10});k.o('triangle',midi(m+12),midi(m+12),t,d,.12,{a:.06})})});for(let i=0;i<20;i++)bell(k,84+(i*7)%19,1.1+i*.075,.3,.25)},0],
 // 성장: 이어 누르면 음이 올라간다
 grw:[.03,.45,.5,k=>{k.o('square',320,150,0,.04,.5);k.n('bandpass',2600,1700,3,0,.05,.8);bell(k,72,.03,.35,.8);bell(k,79,.07,.4,.6)},0],
 grwA:[.2,.55,1.4,k=>{for(let i=0;i<9;i++){const m=60+[0,2,4,7,9,12,14,16,19][i];k.o('square',midi(m),midi(m),i*.055,.06,.22,{lp:3600});bell(k,m+12,i*.055,.2,.4)}[72,76,79,84].forEach(m=>{k.o('sawtooth',midi(m),midi(m),.52,.8,.16,{lp:3200,hold:.5});bell(k,m+12,.52,.8,.3)});k.o('sine',120,45,.5,.3,1)},0],
 eqp:[.06,.5,.4,k=>{k.o('square',420,180,0,.03,.6);k.n('bandpass',3400,2200,4,0,.05,1);k.o('square',260,110,.09,.05,.7);k.n('bandpass',1900,1200,3,.09,.07,1);k.o('triangle',1560,1540,.1,.28,.45)},.03],
 dig1:[.05,.5,.3,k=>{k.n('lowpass',1500,400,1,0,.12,1.1);k.n('bandpass',3200,1800,2,.01,.06,.6);k.o('sine',170,80,0,.09,.7)},.1],
 stmp:[.1,.6,.5,k=>{k.o('sine',170,48,0,.22,1.3);k.n('lowpass',2600,300,1,0,.1,1.2);bell(k,79,.06,.35,.4)},0],
 fpl:[.03,.4,.4,k=>{bell(k,76,0,.3,.8);k.o('sine',300,760,0,.08,.6)},0]});

/* ---------- 큰 연출: 전설은 북소리와 빛기둥 뒤에 그림자가 드러나고, 신화는 화면이 금 가며 깨진다 ----------
   누르면 바로 넘어간다. 끝나면 cb를 한 번 부른다. */
const ptcH=(n,x,y0,y1,s0=6,s1=16)=>Array.from({length:n},()=>`<i style="--x:${rnd(-x,x)|0}px;--y:${rnd(y0,y1)|0}px;--d:${rnd(.6,1.3).toFixed(2)}s;--s:${rnd(s0,s1)|0}px"></i>`).join('');
const VCR=['M200 400 L150 330 L170 270 L90 190 L60 90 L0 40','M200 400 L262 352 L250 280 L330 200 L345 110 L400 60','M200 400 L140 470 L160 560 L70 640 L40 800 M200 400 L280 470 L262 570 L350 660 L380 800'];
function cutIn(box,r,h,name,sub,cb,word){const my=r>4,V=D('gxv '+(my?'v5':'v4'),`<div class="vd"></div>${my?`<svg class="vc" viewBox="0 0 400 800" preserveAspectRatio="none">${VCR.map(d=>`<path d="${d}"/>`).join('')}</svg><div class="vrb"></div>`:'<b class="vb b1"></b><b class="vb b2"></b><b class="vb b3"></b><div class="vry"></div>'}<div class="vi">${h}</div><div class="vt">${word||(my?'신화!':'전설!')}</div><div class="vn">${name}${sub?`<small>${sub}</small>`:''}</div>`),tm=[],T=(ms,f)=>tm.push(setTimeout(f,ms)),t1=my?1150:850;let over=0;V.style.setProperty('--c',my?'#ff5136':'#ffb21e');
 const end=()=>{if(over)return;over=1;tm.forEach(clearTimeout);V.remove();cb?.()};box.append(V);
 if(my){V.querySelectorAll('path').forEach((p,i)=>T(120+i*330,()=>{p.classList.add('on');sfx('crk',1-i*.1);navigator.vibrate?.(25);V.classList.remove('jolt');void V.offsetWidth;V.classList.add('jolt')}))}else sfx('rise4');
 T(t1,()=>{V.classList.add('on');sfx(my?'myth5':'leg4');navigator.vibrate?.(my?[60,40,120]:70);const P=D('ptc');P.innerHTML=ptcH(my?64:44,210,-380,330,7,19);V.append(P);if(my)for(let i=0;i<12;i++){const s=D('vs'),a=i/12*TAU;V.append(s);s.style.clipPath=`polygon(${rnd(0,30)|0}% 0,100% ${rnd(10,50)|0}%,${rnd(30,80)|0}% 100%)`;s.animate([{transform:'translate(0,0)',opacity:.95},{transform:`translate(${Math.cos(a)*330|0}px,${Math.sin(a)*480|0}px) rotate(${rnd(-300,300)|0}deg)`,opacity:0}],{duration:900,easing:'ease-out',fill:'both'})}});
 T(t1+(my?2100:1550),end);return end}

/* 카드 한 장이 뒤집힐 때: 등급마다 다른 효과와 소리 */
const ZAP='<svg class="zap" viewBox="0 0 100 130"><path d="M58 -8 L30 58 L52 58 L34 138 L82 46 L56 46 L76 -8Z"/></svg>';
function flipFx(box,c,r,sz,j){if(r<2){sfx(sz===undefined?'flip':'f'+sz,1+(j%6)*.05);return}
 c.classList.add('x'+Math.min(5,r));const P=D('ptc');P.innerHTML=ptcH(r>3?22:r>2?16:8,r>2?110:62,r>2?-130:-70,r>2?120:70,5,r>2?14:9);c.append(P);setTimeout(()=>P.remove(),1400);
 if(r<3){sfx('rar2',1+(j%4)*.06);return}if(r<4){c.insertAdjacentHTML('beforeend',ZAP);setTimeout(()=>c.querySelector('.zap')?.remove(),520)}
 sfx(r>4?'land':r>3?'dnum':'rar3');box.style.setProperty('--c',GR[Math.min(7,r)][1]);box.classList.remove('hit');void box.offsetWidth;box.classList.add('hit')}

/* ---------- 성장 손맛: 누른 줄이 번쩍이고, 조각이 튀고, 전투력이 얼마나 올랐는지 보인다 ---------- */
let jT=null,jP=0,jC=0,jA=0;
document.addEventListener('click',e=>{const b=e.target.closest?.('#list button,#dtB button');if(!b)return;const x=b.closest('#list,#dtB');jT={dt:x.id==='dtB',i:[...x.children].findIndex(c=>c.contains(b)),k:b.dataset.k,j:[...(b.parentNode?.children||[])].indexOf(b),art:b.closest('.ln')?.querySelector('.ic')?.outerHTML||b.querySelector('.ic')?.outerHTML||''};jP=power()},true);
/* 화면 좌표를 게임 판 좌표로 */
function jAt(e){const A=$('app'),a=A.getBoundingClientRect(),z=a.width/A.offsetWidth||1,q=e.getBoundingClientRect();return[(q.left+q.width/2-a.left)/z,(q.top+q.height/2-a.top)/z]}
function jBurst(e,n,c,cls=''){const[x,y]=jAt(e),d=D('jbx '+cls,`<div class="ptc">${ptcH(n,n>16?150:90,n>16?-170:-90,n>16?130:70,5,n>16?16:11)}</div>`);d.style.left=x+'px';d.style.top=y+'px';d.style.setProperty('--c',c);$('app').append(d);setTimeout(()=>d.remove(),1400)}
const jHit=(e,c)=>{if(!e)return;e.classList.remove(c);void e.offsetWidth;e.classList.add(c);setTimeout(()=>e.classList.remove(c),700)};
function jPow(){const p=power(),d=p-jP;if(d<=0)return;jP=p;document.querySelectorAll('.pwu').forEach(e=>e.remove());const e=D('pwu',`전투력 ${fmt(p)} <b>▲ ${fmt(d)}</b>`);$('app').append(e);setTimeout(()=>e.remove(),1500)}
/* 보석이나 금화가 위쪽 지갑으로 날아간다 */
function jFly(e,k,n=14){const pill=document.querySelector(`#shop [data-${k==='m'?'gem':'gold'}]`);if(!pill||!e)return;const[x,y]=jAt(e),[a,b]=jAt(pill);for(let i=0;i<n;i++){const s=D('jfl',cic(k)),u=rnd(-70,70),v=rnd(-60,50);$('app').append(s);s.animate([{transform:`translate(${x}px,${y}px) scale(.3)`},{transform:`translate(${x+u}px,${y+v}px) scale(1.15)`,offset:.35,easing:'ease-in'},{transform:`translate(${a}px,${b}px) scale(.6)`}],{duration:620+i*38,easing:'ease-out',fill:'both'}).onfinish=()=>{s.remove();if(i%3===0){sfx('coin',1+i*.03);jHit(pill,'jw')}}}}
/* k: lv 한 단계, win 한꺼번에, merge 끼우기, epic 별 올리기, build 짓기, gem 보석 받기, legend 새 동료나 각성(ti = 큰 글자) */
function juice(k,ti=''){const t=jT,n=performance.now();jC=n-jA<1100?Math.min(10,jC+1):0;jA=n;
 if(k==='lv')sfx('grw',2**(PENTA[jC]/12));else if(k==='win')sfx('grwA');else if(k==='merge')sfx('eqp');else if(k==='gem')sfx('ggem');else if(k!=='legend')sfx(k);else if(still)sfx('legend');
 if(!t)return;setTimeout(()=>{if(mode!=='shop')return;jPow();if(still)return;const L=$('list'),row=L.children[t.i],inD=t.dt&&!$('dt').hidden,da=inD?document.querySelector('#dtB .da'):null,sub=!t.dt&&row&&!row.matches('.ln')?row.children[t.j]||row:row,e=da||(t.k&&L.querySelector(`[data-k="${t.k}"]`))||sub||L;
  if(k==='legend'){const h=(da||e).querySelector('.ic')?.outerHTML||t.art,nm=(da?document.querySelector('#dtB h3'):e.querySelector('b'))?.textContent||'';if(h){cutIn($('app'),4,h,nm,'',()=>{},ti||'각성!');return}sfx('legend')}
  if(k==='gem'){jFly(e,'m');return}
  if(k==='win'){const a=[...L.querySelectorAll('.ln,.wc,.gs,.gi,.trc')].filter(x=>{const r=x.getBoundingClientRect();return r.height&&r.top<innerHeight&&r.bottom>0}).slice(0,18);a.forEach((x,i)=>setTimeout(()=>jHit(x,'jf'),i*38));jBurst(e,22,'#ffd21e','rg');return}
  jHit(e,k==='merge'||k==='build'?'jm':'jf');const ar=da||e.querySelector('.ic');if(k==='lv'){jBurst(ar||e,9+jC*2,'#8dff78');const p=D('jpl','+1'),[x,y]=jAt(ar||e);p.style.left=x+'px';p.style.top=y+'px';$('app').append(p);setTimeout(()=>p.remove(),800)}else jBurst(ar||e,k==='epic'?26:k==='build'?20:12,k==='epic'?'#ffd21e':k==='build'?'#d9b98a':'#9fd8ff','rg')},0)}

/* ---------- 보물찾기와 출석: 받기 전에 한 박자 ---------- */
function digFx(b,h,fin){if(still){fin();return}document.querySelectorAll('.dig button').forEach(x=>x.disabled=true);let n=0;const hit=()=>{if(!b.isConnected)return;if(n<3){sfx('dig1',1+n*.12);b.animate([{transform:'none'},{transform:`translateY(4px) rotate(${n%2?5:-5}deg) scale(.93)`},{transform:'none'}],{duration:150});jBurst(b,7,'#b98a5a');b.firstChild&&(b.firstChild.style.opacity=1-n*.3);n++;setTimeout(hit,210);return}
  b.innerHTML=h;b.className='got pop';sfx('pick2');jBurst(b,24,'#ffd21e','rg');setTimeout(()=>{if(b.isConnected&&mode==='shop')fin()},650)};hit()}
function stampFx(fin){const c=document.querySelector('.g7 .now');if(still||!c){fin();return}document.querySelectorAll('#list .go').forEach(b=>b.disabled=true);c.scrollIntoView({block:'nearest'});const s=D('stm','받음');c.style.position='relative';c.append(s);setTimeout(()=>{if(!c.isConnected)return;sfx('stmp');navigator.vibrate?.(40);jHit(c,'jm');jBurst(c,20,'#ff6a4a','rg')},230);setTimeout(()=>{if(c.isConnected&&mode==='shop')fin()},950)}

/* ---------- 여러 마리 낚시: 찌를 한꺼번에 던지고 물고기가 줄줄이 튀어 오른다 ---------- */
/* fl[0]은 원래 찌(장면이 그린다). L = 보여 줄 물고기(귀한 것이 뒤), n = 모두 몇 마리 */
function fmSet(F,n){const k=Math.min(8,n),xs=[150,60,235,105,275,195,30,128];F.m={t:0,n,L:null,s:0,fl:Array.from({length:k},(_,j)=>({x:xs[j],y:j?148+[0,20,6,34,26,40,30,56][j]:148,in:0}))}}
function fmDraw(F,g,dt,im,tx,ty){const M=F.m;M.t+=dt;
 const out=(s,x,y,z,c)=>{g.font=z+'px Jua,sans-serif';g.textAlign='center';g.lineWidth=z*.24;g.strokeStyle='#101a38';g.strokeText(s,x,y);g.fillStyle=c;g.fillText(s,x,y)};
 M.fl.forEach((f,j)=>{if(!j)return;let x=f.x,y=f.y+Math.sin(F.T*2.4+j)*3;const p=(M.t-.36-j*.07)/.42;if(p<0)return;if(p<1){x=tx+(f.x-tx)*p;y=ty+20+(f.y-ty-20)*p-Math.sin(p*PI)*66}else if(!f.in){f.in=1;sfx('plop',1+j*.08);F.rp(f.x,f.y+2,2);F.spl(f.x,f.y,8,130)}
  if(F.st===2&&f.in&&R()<dt*.45){F.rp(f.x,f.y+2);sfx('nib',.9+j*.05)}if(F.st===3){y+=13+Math.sin(F.T*46+j)*4;x+=Math.sin(F.T*37+j*2)*3}if(F.st===4){if(F.t>.7+j*.1)return;y+=12;x+=Math.sin(F.T*30+j)*13;if(R()<.3)F.spl(x,f.y,1,120)}
  g.strokeStyle='#ffffffb0';g.lineWidth=1.4;g.beginPath();g.moveTo(tx,ty);g.quadraticCurveTo((tx+x)/2,(ty+y)/2+(F.st>2?0:22),x,y-7);g.stroke();g.fillStyle='#101a38';g.beginPath();g.arc(x,y,9.5,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x,y,7,0,TAU);g.fill();g.fillStyle=['#ff4a3a','#ffb21e','#35d07a','#3f9df5'][j%4];g.beginPath();g.arc(x,y,7,PI,TAU);g.fill();if(F.st===3)out('!',x,y-20+Math.sin(F.T*26+j)*3,34,'#ffd84a')});
 if(F.st!==4||!M.L)return;const L=M.L,k=L.length,cl=k<4?k:k<7?3:4,rw=Math.ceil(k/cl),z=k<4?92:k<7?80:64;let up=0;
 L.forEach((q,i)=>{const wh=q.i===2,s=.75+i*.13+(wh?.4:0),u=F.t-s;if(u<0)return;const f=M.fl[i%M.fl.length],r=i/cl|0,c=i%cl,nc=Math.min(cl,k-r*cl),X=168+(c-(nc-1)/2)*z*1.08,Y=(k<4?100:94)+(r-(rw-1)/2)*z*.86,p=Math.min(1,u/.5);
  if(!q.up){q.up=1;F.sh=wh?15:4;F.spl(f.x,f.y,wh?60:14,wh?430:270);F.rp(f.x,f.y+2,3);sfx(wh||!i?'splash':'plop',1+i*.05);if(wh){M.w=.9;navigator.vibrate?.(60)}}
  if(wh&&p>.6){g.save();g.translate(X,Y);g.globalAlpha=.55;for(let j=0;j<12;j++){g.rotate(TAU/12);g.fillStyle=`hsl(${j*30+F.T*120},95%,68%)`;g.beginPath();g.moveTo(0,0);g.lineTo(-13,-150);g.lineTo(13,-150);g.fill()}g.restore()}
  const zz=z*(wh?1.45:1)*(.45+.55*p+.25*Math.sin(p*PI));im('fair',FSH[q.i][2],f.x+(X-f.x)*p,f.y+(Y-f.y)*p-Math.sin(p*PI)*58+(p>=1?Math.sin(F.T*4+i)*3:0),zz,p<1?p*TAU:Math.sin(F.T*6+i)*.09);
  if(p>=1){up++;if(!q.sg){q.sg=1;if(wh||k<4&&q.i)sfx('fish'+q.i);else sfx('fpl',2**(PENTA[Math.min(10,i)]/12))}}});
 if(M.w>0){M.w-=dt*1.8;g.fillStyle=`rgba(255,255,255,${Math.max(0,M.w)})`;g.fillRect(-20,-20,400,310)}
 if(up){const all=up===k;out(`${Math.round(M.n*up/k)}마리${all?'!':''}`,180,all?222:216,all?38:28,all?'#ffe14a':'#fff');if(all&&M.good)out('완벽! 보상 2배',180,250,20,'#ffd84a')}}
