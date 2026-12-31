/* 9.2판: 놀이 연출. 하늘 여행(구르는 주사위, 한 칸씩 뛰는 말), 구름 낚시(던지기부터 낚아 올리기까지), 상자마다 다른 소리.
   결과와 보상은 굴리거나 낚는 순간 저장되고, 여기서는 보여 주기만 한다. 판을 누르면 건너뛴다. */

/* ---------- 소리 ---------- */
Object.assign(SND,{
 // 주사위와 말
 dthr:[.1,.4,.35,k=>{k.n('bandpass',500,2600,1.2,0,.26,.9,{a:.08});for(let i=0;i<5;i++)k.o('square',1500+i*90,900,i*.05,.02,.3)},.05],
 dhit:[.03,.5,.16,k=>{k.o('square',1250,520,0,.025,.7);k.n('bandpass',2900,1500,3,0,.045,1);k.o('triangle',330,170,0,.08,.7)},.12],
 dnum:[.1,.45,.7,k=>{[76,83,88].forEach((m,i)=>bell(k,m,i*.03,.5,.7));k.o('sine',190,90,0,.16,.8)},0],
 step:[.03,.42,.2,k=>{k.o('sine',520,820,0,.09,.8);k.o('triangle',1040,1300,.01,.07,.35);k.n('lowpass',900,300,1,.07,.05,.5)},0],
 land:[.1,.5,.8,k=>{k.o('sine',170,55,0,.2,1.1);k.n('lowpass',2200,300,1,0,.12,.8);[79,84,88].forEach((m,i)=>bell(k,m,.06+i*.06,.5,.6))},0],
 lap:[.3,.55,1.7,k=>{[60,64,67,72,76,79,84].forEach((m,i)=>{for(const e of[-6,6])k.o('sawtooth',midi(m),midi(m),i*.07,i>5?1:.16,.18,{lp:3400,det:e,hold:.6,a:.01});bell(k,m+12,i*.07,.4,.35)});k.n('highpass',6000,12000,.7,.45,1.1,.25,{a:.2})},0],
 // 낚시
 cast:[.1,.45,.8,k=>{k.n('bandpass',400,4200,1.3,0,.3,1,{a:.12});for(let i=0;i<14;i++)k.o('square',900-i*24,700,.24+i*.036,.014,.28)},.04],
 plop:[.1,.5,.6,k=>{k.o('sine',300,900,0,.09,.9);k.o('sine',520,1300,.07,.08,.5);k.n('lowpass',2600,500,.9,0,.3,.7)},.05],
 nib:[.05,.35,.14,k=>{k.o('sine',620,380,0,.08,.9);k.n('lowpass',1500,500,1,0,.05,.4)},.08],
 bite:[.2,.6,.6,k=>{[0,.11,.22].forEach(t=>{bell(k,93,t,.1,.9);k.o('square',midi(81),midi(81),t,.05,.3)});k.n('lowpass',3000,400,.9,0,.35,.9)},0],
 reel:[.1,.42,.9,k=>{for(let i=0;i<22;i++){const t=.8*(1-(1-i/22)**1.4);k.o('square',700+i*36,500+i*30,t,.018,.5);k.n('bandpass',2600+i*70,2000,4,t,.02,.6)}k.o('sawtooth',90,190,0,.8,.18,{lp:900})},0],
 splash:[.2,.62,1.1,k=>{k.n('lowpass',6500,300,.7,0,.75,1.2);k.n('highpass',2600,6000,.7,.1,.6,.4,{a:.12});k.o('sine',150,48,0,.3,1)},.05],
 fish0:[.2,.45,.8,k=>[74,79,83].forEach((m,i)=>bell(k,m,i*.1,.4,.8)),0],
 fish1:[.2,.5,1.1,k=>[76,80,83,88,92].forEach((m,i)=>{bell(k,m,i*.075,.5,.7);k.o('triangle',midi(m-12),midi(m-12),i*.075,.3,.3)}),0],
 fish2:[.2,.62,2.4,k=>{k.o('sine',190,420,0,.7,.7,{a:.2,vib:40});k.o('sine',420,230,.6,.8,.6,{a:.1,vib:50});[60,67,72,76,79,84,88,91].forEach((m,i)=>{for(const e of[-7,7])k.o('sawtooth',midi(m),midi(m),.5+i*.07,1.2,.1,{lp:3000,det:e,a:.02,hold:.5});bell(k,m+12,.5+i*.07,.8,.35)})},0],
 fish3:[.2,.55,1.2,k=>{for(let i=0;i<9;i++)bell(k,88+(i*5)%9,.12+i*.055,.16,.6);k.o('square',150,70,0,.12,.6);k.n('bandpass',900,500,2,0,.2,.8);bell(k,79,.65,.5,.7)},0],
 // 상자: k0 장비, k1 무기, k2 조종사, k3 드론, k4 전설, k5 카드 / c 두근두근, u 등급이 오를 때, o 열릴 때, f 한 장 뒤집기
 c0:[.2,.5,.6,k=>{for(const t of[0,.12,.2,.34,.42]){k.o('square',480,260,t,.03,.5);k.n('bandpass',2300,1500,3,t,.04,.8)}},.04],
 c2:[.2,.45,1.1,k=>{for(let i=0;i<9;i++)bell(k,79+i*2,i*.1,.35,.4)},0],
 c3:[.2,.42,1.1,k=>{for(let i=0;i<8;i++){const f=[660,880,990,1320][i%4];k.o('square',f,f,i*.11,.05,.32)}k.o('sawtooth',80,420,0,1,.35,{lp:1600,a:.3})},0],
 c4:[.3,.55,1.8,k=>{[55,62,67,71,74].forEach((m,i)=>{for(const e of[-9,0,9])k.o('triangle',midi(m),midi(m),i*.1,1.6-i*.1,.2,{det:e,a:.4,vib:12,hold:.7})});for(let i=0;i<6;i++)k.o('sine',62,40,i*.28,.2,1.1)},0],
 c5:[.2,.5,.7,k=>{for(let i=0;i<20;i++)k.n('bandpass',1800+i*130,2600+i*130,2.2,i*.028,.02,.9)},.03],
 u0:[.05,.42,.35,k=>{k.o('triangle',392,392,0,.25,.7);k.o('square',210,110,0,.05,.5)},0],
 u1:[.05,.45,.45,k=>{k.o('triangle',620,612,0,.35,.7);k.o('sine',1730,1700,0,.3,.4);k.n('bandpass',3600,2800,5,0,.06,1)},0],
 u2:[.05,.42,.6,k=>{bell(k,79,0,.5,.8);bell(k,86,.04,.45,.5)},0],
 u3:[.05,.36,.3,k=>{k.o('square',440,440,0,.07,.4);k.o('square',660,660,.07,.12,.4)},0],
 u4:[.05,.52,1,k=>{[60,67,72].forEach(m=>k.o('sawtooth',midi(m),midi(m),0,.6,.24,{lp:2400,hold:.5,a:.02}));k.o('sine',98,60,0,.6,1.1);bell(k,84,0,.8,.4)},0],
 u5:[.05,.42,.35,k=>{k.n('bandpass',900,5000,1.2,0,.1,.9,{a:.03});bell(k,81,.06,.26,.6)},0],
 o0:[.2,.58,1,k=>{k.o('square',330,120,0,.07,.7);k.n('bandpass',2500,900,2,0,.16,1.1);k.o('sawtooth',130,210,.05,.28,.3,{lp:900});[67,72,76,79].forEach((m,i)=>bell(k,m,.22+i*.05,.6,.7))},0],
 o1:[.2,.65,1.3,k=>{k.n('lowpass',6000,90,.8,0,.7,1.3);k.o('sine',140,30,0,.55,1.2);k.o('triangle',1240,1225,.06,1,.45);k.o('sine',2790,2760,.06,.8,.25);[52,59,64].forEach(m=>k.o('sawtooth',midi(m),midi(m),.06,.8,.24,{lp:2600,hold:.5}))},0],
 o3:[.2,.5,1.2,k=>{k.n('bandpass',700,5200,1.6,0,.3,.9,{a:.1});k.o('sawtooth',160,640,0,.28,.4,{lp:2600});[72,76,79,84,79,84,88,91].forEach((m,i)=>k.o('square',midi(m),midi(m),.26+i*.055,.08,.26,{lp:4200}));k.o('square',midi(84),midi(84),.72,.35,.22,{lp:3000})},0],
 o4:[.3,.7,2.8,k=>{for(const[f,v]of[[98,1.2],[147,.7],[233,.5],[311,.35],[523,.2]])k.o('sine',f,f*.985,0,2.6,v);k.n('lowpass',5200,120,.7,0,1.1,.9);[[60,64,67],[65,69,72],[67,72,76,79,84]].forEach((c,i)=>c.forEach(m=>{for(const e of[-7,7])k.o('sawtooth',midi(m),midi(m),.18+i*.24,i>1?1.7:.26,.15,{lp:3600,det:e,a:.012,hold:.6});bell(k,m+12,.18+i*.24,i>1?1.6:.3,.18)}));k.n('highpass',7000,12000,.7,.6,1.8,.2,{a:.4})},0],
 o5:[.2,.5,1.2,k=>{[60,64,67,71,72,76,79,83,84,88,91,95].forEach((m,i)=>k.o('triangle',midi(m),midi(m),i*.04,.7,.42));k.n('highpass',4000,9000,.8,0,.2,.6,{a:.04})},0],
 f0:[.03,.32,.2,k=>{k.o('triangle',523,523,0,.14,.6);k.n('bandpass',1500,900,1.6,0,.06,.8)},.05],
 f1:[.03,.32,.25,k=>{k.o('sine',1480,1450,0,.2,.6);k.n('bandpass',3400,2400,4,0,.04,1)},.05],
 f2:[.03,.3,.4,k=>bell(k,91,0,.36,.7),.05],
 f3:[.03,.26,.14,k=>{k.o('square',880,1320,0,.07,.5)},.04],
 f4:[.03,.36,.5,k=>{bell(k,84,0,.45,.7);k.o('sawtooth',midi(60),midi(60),0,.2,.2,{lp:1800})},.02],
 f5:[.03,.34,.2,k=>{k.n('bandpass',1100,6000,1.4,0,.09,1,{a:.02});k.o('triangle',988,988,.05,.1,.5)},.05],
 // 보상을 받을 때와 상자를 주울 때
 gcoin:[.2,.42,.8,k=>{for(let i=0;i<8;i++)bell(k,[88,93,90,95][i%4],i*.055,.16,.6)},.02],
 ggem:[.2,.42,1,k=>[84,91,96,103].forEach((m,i)=>bell(k,m,i*.07,.6,.6)),0],
 gkey:[.2,.45,.8,k=>{for(const t of[0,.07,.15]){k.o('sine',2400+t*3000,2300,t,.12,.4);k.n('bandpass',5200,4200,5,t,.03,.7)}bell(k,79,.24,.45,.7);bell(k,86,.32,.45,.6)},.02],
 gpart:[.2,.42,.6,k=>{for(const t of[0,.09]){k.o('square',360,210,t,.04,.5);k.n('bandpass',2100,1500,3,t,.05,.8)}[72,79].forEach((m,i)=>bell(k,m,.18+i*.08,.35,.7))},.02],
 pick1:[.2,.45,.5,k=>{k.o('square',260,130,0,.05,.6);k.n('bandpass',2000,1200,2.5,0,.07,.9);bell(k,76,.07,.2,.7);bell(k,83,.14,.32,.7)},0],
 pick2:[.2,.55,1,k=>{k.o('sine',120,50,0,.3,1);[60,64,67,72].forEach(m=>k.o('sawtooth',midi(m),midi(m),.04,.5,.2,{lp:2800,hold:.5}));[84,88,91].forEach((m,i)=>bell(k,m,.1+i*.07,.6,.5))},0],
 jack:[.3,.6,2,k=>{for(let i=0;i<16;i++){bell(k,i%2?96:91,i*.07,.1,.6);k.o('square',midi(i%2?84:79),midi(i%2?84:79),i*.07,.06,.16)}for(let i=0;i<14;i++)bell(k,88+(i*7)%12,.6+i*.08,.14,.4)},0]});
/* 받은 것 가운데 가장 귀한 것에 맞춰 소리를 고른다 */
function gotS(t,back){if(back==='fish')return;const m=Math.max(0,...t.map(rank)),h=(...a)=>t.some(x=>a.includes(x.c));sfx(m>3?'legend':m>2?'epic':h('kg','kw','kp','kd','kc','ks')?'gkey':h('m')?'ggem':h('g')?'gcoin':'gpart')}

/* ---------- 하늘 여행 ---------- */
let dcB=0,dcK=null,plX=null; // plX: 연출 중에 화면을 떠났다 오면 앞 연출을 거둔다
const DXY=i=>i<6?[i,0]:i<10?[5,i-5]:i<16?[15-i,5]:[0,20-i],dayB=(k,re)=>line(cic(k),`오늘의 ${RN[k]}`,'<small>날마다 3개를 받아요. 출격해도 모여요.</small>',dayGift(k)?'받기':'완료',dayGift(k),()=>{S.dy.g['gf_'+k]=1;give({[k]:3});save();sfx('gkey');re()},dayGift(k)?'hotl':'done');
const DIE=[[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]],DFT=['','rotateY(90deg)','rotateX(90deg)','rotateX(-90deg)','rotateY(-90deg)','rotateY(180deg)'],DTO=[[0,0],[0,-90],[-90,0],[90,0],[0,90],[0,180]]; // 눈 n이 앞으로 오는 각도
const dieH=()=>'<div class="cube">'+DIE.map((p,i)=>`<div class="cf" style="transform:${DFT[i]} translateZ(36px)">${Array.from({length:9},(_,j)=>`<i class="${p.includes(j)?'on':''}${i===0?' one':''}"></i>`).join('')}</div>`).join('')+'</div>';
/* 던지기: 오른쪽 아래에서 날아와 세 번 튀고 가운데에 멈춘다. 튈 때마다 딱딱 소리 */
function dThrow(el,n,ms){const c=el.querySelector('.cube'),[a,b]=DTO[n-1],sx=R()<.5?-1:1,P=[[150*sx,190,1.5,0],[60*sx,40,1,.3],[8*sx,-34,1.34,.42],[-52*sx,-22,1,.55],[-34*sx,-22,1.16,.65],[-14*sx,2,1,.76],[-5*sx,-4,1.05,.84],[0,0,1,.92],[0,0,1,1]];el.hidden=false;
 el.animate(P.map(p=>({transform:`translate(${p[0]}px,${p[1]}px) scale(${p[2]})`,offset:p[3],easing:p[2]>1?'ease-in':'ease-out'})),{duration:ms,fill:'both'});
 const rx=a-360*3*(R()<.5?-1:1),ry=b+360*2*sx,rz=200*sx;c.animate([{transform:`rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`},{transform:`rotateX(${a}deg) rotateY(${b}deg) rotateZ(0deg)`}],{duration:ms*.94,easing:'cubic-bezier(.16,.62,.36,1)',fill:'both'});
 sfx('dthr');return P.filter((p,i)=>i&&p[2]===1&&p[3]<.95).map((p,i)=>[p[3]*ms,1-i*.09])}
PAGE.dice={t:'하늘 여행',d:()=>`한 바퀴 돌 때마다 큰 선물, 다섯 바퀴마다 S급 장비를 받아요. ${num(S.tot.step)/20|0}바퀴째`,f:re=>{plX?.();const b=D('dbd'),cell=[];for(let i=0;i<20;i++){const[x,y]=DXY(i),r=DCT[i],k=Object.keys(r)[0],c=D('dt'+(i%5===0?' hi':''),`${cic(k)}<b>${fmt(r[k])}</b>`);c.style.gridArea=`${y+1}/${x+1}`;cell.push(c);b.append(c)}
 const mid=D('dmid',`<div class="dn">${ic('fair',0)}</div><b>${cic('di')} ${fmt(have('di'))}</b>`),big=D('dbig'),die=D('die',dieH());die.hidden=true;b.append(mid,die,big);
 const tk=D('dtk',`<div>${ic('heads',S.pilot)}</div>`),mv=i=>{const[x,y]=DXY(i%20);tk.style.left=(x+.5)/6*100+'%';tk.style.top=(y+.5)/6*100+'%'};mv(dPos());cell[dPos()].classList.add('here');b.append(tk);
 let tm=[];const live=()=>mode==='shop'&&cur==='dice'&&b.isConnected,wait=ms=>new Promise(r=>tm.push(setTimeout(r,ms))),pop=(t,c='')=>{big.className='dbig';void big.offsetWidth;big.textContent=t;big.className='dbig on '+c};
 const hop=(i,ms,p)=>{cell.forEach(x=>x.classList.remove('here'));mv(i);tk.style.transitionDuration=ms*.8+'ms';tk.firstChild.animate([{transform:'none'},{transform:'translateY(-26px) scale(1.12,1.18)',offset:.45},{transform:'translateY(0) scale(1.16,.82)',offset:.86},{transform:'none'}],{duration:ms});const c=cell[i%20];c.classList.remove('st');void c.offsetWidth;c.classList.add('st');sfx('step',p)};
 /* 한 번 굴린 것을 보여 준다. v: 빠르기 */
 const show1=async(q,v)=>{const ms=1350/v;mid.classList.add('off');for(const[t,g]of dThrow(die,q.n,ms))tm.push(setTimeout(()=>{sfx('dhit',g);b.animate([{transform:'none'},{transform:`translateY(${3*g}px)`},{transform:'none'}],{duration:90})},t));await wait(ms+60/v);pop(q.n,'num');sfx('dnum');await wait(420/v);
  const st=v>1?95:215;for(let j=1;j<=q.n;j++){if(v<2)pop(q.n-j||'도착!',q.n-j?'cnt':'end');hop(q.a+j,st,2**([0,2,4,5,7,9][j-1]/12));await wait(st);if((q.a+j)%20===0){pop('한 바퀴!','lap');sfx('lap');const f=D('ptc');f.innerHTML=Array.from({length:34},()=>`<i style="--x:${rnd(-180,180)|0}px;--y:${rnd(-210,170)|0}px;--d:${rnd(.6,1.2).toFixed(2)}s;--s:${rnd(7,15)|0}px"></i>`).join('');b.append(f);setTimeout(()=>f.remove(),1300);await wait(700/v)}}
  const c=cell[q.b%20];c.classList.add('here','win');sfx('land');const fl=D('dfl',c.firstChild.outerHTML);fl.style.left=tk.style.left;fl.style.top=tk.style.top;b.append(fl);setTimeout(()=>{fl.remove();c.classList.remove('win')},700);await wait(v>1?170:560)};
 const run=all=>{if(dcB)return;const L=[];let q;while(L.length<(all?100:1)&&(q=dRoll()))L.push(q);if(!L.length)return;dcB=1;const o=L.flatMap(x=>x.o),lp=L.filter(x=>x.lap).pop()?.lap,tt=lp?`${lp}바퀴 완주!`:all?`하늘 여행 ${L.length}번`:'도착!';document.querySelectorAll('#list .go').forEach(e=>e.disabled=true);
  let over=0;plX=()=>{over=1;tm.forEach(clearTimeout);dcB=0;dcK=plX=null};const end=()=>{if(over)return;over=1;plX=null;tm.forEach(clearTimeout);tm=[];dcB=0;dcK=null;big.className='dbig';big.textContent='';if(live())got(o,'dice',tt)};if(still){end();return}dcK=end;setTimeout(()=>b.onclick=end,350);
  (async()=>{for(const x of L.length>9?[...L.slice(0,7),L[L.length-1]]:L){if(over)return;mv(x.a);await show1(x,L.length>5?2.8:all?2:1);if(!live()){over=1;dcB=0;return}}end()})()};
 return[b,row2(B('go small','굴리기',have('di')>0&&!dcB,()=>run(0)),B('go small two','모두 굴리기',have('di')>1&&!dcB,()=>run(1))),D('odds','굴러가는 동안 판을 누르면 바로 결과를 봐요.'),dayB('di',re),D('pity',`<b>다음 완주 선물</b>${rws(DLAP((num(S.tot.step)/20|0)+1))}`+prog(dPos(),20))]}};

/* ---------- 구름 낚시: 장면 하나를 캔버스에 그린다. st: 0 쉼, 1 던지는 중, 2 기다림, 3 물었다, 4 끌어 올림 ---------- */
let fsN=null;
function fScene(cv){const g=cv.getContext('2d'),w=360,h=270,dpr=Math.min(2,devicePixelRatio||1);cv.width=w*dpr;cv.height=h*dpr;g.scale(dpr,dpr);
 const F={st:0,t:0,T:0,bx:150,by:150,rip:[],dr:[],sh:0,nib:[],q:null,fi:Array.from({length:4},(_,i)=>({x:rnd(0,w),y:190+i*17,v:rnd(12,26)*(i%2?1:-1),s:rnd(.7,1.15)}))},WY=142,tipP=()=>{let a=-2.12,L=205;if(F.st===1)a=F.t<.28?-2.12+F.t/.28*1.05:-1.07-Math.min(1,(F.t-.28)/.16)*1.35+Math.max(0,Math.min(1,(F.t-.44)/.3))*.3;const bend=F.st===4?.34+.07*Math.sin(F.T*30):F.st===3?.22+.05*Math.sin(F.T*40):F.nb>0?.07:0;return[336+Math.cos(a-bend)*L*(1-bend*.25),262+Math.sin(a-bend*.2)*L*(1-bend*.5),bend]};
 const im=(n,i,x,y,z,a=0,al=1)=>{const m=IMG[n];if(!m||!m.naturalWidth)return;const c=SH[n][0],r=SH[n][1]||m.naturalWidth/c;g.save();g.translate(x,y);g.rotate(a);g.globalAlpha*=al;const s=m.naturalWidth/c;g.drawImage(m,(i%c)*s,(i/c|0)*s,s,s,-z/2,-z/2,z,z);g.restore()};
 F.rp=(x,y,n=1)=>{for(let i=0;i<n;i++)F.rip.push({x,y,t:-i*.16})};F.spl=(x,y,n,v)=>{for(let i=0;i<n;i++)F.dr.push({x:x+rnd(-14,14),y,vx:rnd(-v*.5,v*.5),vy:-rnd(v*.4,v*1.25),r:rnd(2,6),t:0})};
 F.go=s=>{F.st=s;F.t=0};
 const sea=(y,am,sp,c,fo)=>{g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x+=12)g.lineTo(x,y+Math.sin(x*.035+F.T*sp)*am+Math.sin(x*.08-F.T*sp*.7)*am*.4);g.lineTo(w,h);g.closePath();g.fillStyle=c;g.fill();if(fo){g.strokeStyle=fo;g.lineWidth=4;g.stroke()}},cloud=(x,y,s,c)=>{g.fillStyle=c;for(const[a,b,r]of[[-26,4,15],[-8,-6,21],[15,-2,17],[31,6,11]]){g.beginPath();g.arc(x+a*s,y+b*s,r*s,0,TAU);g.fill()}g.fillRect(x-38*s,y+4*s,76*s,13*s)};
 let last=performance.now(),seen=0;const loop=now=>{if(cv.isConnected)seen=1;else if(seen){fsN===F&&(fsN=null);return}const dt=Math.min(.05,(now-last)/1000);last=now;F.t+=dt;F.T+=dt;F.nb=Math.max(0,(F.nb||0)-dt);F.sh=Math.max(0,F.sh-dt*18);
  g.save();if(F.sh>0)g.translate(rnd(-F.sh,F.sh),rnd(-F.sh,F.sh));const sk=g.createLinearGradient(0,0,0,WY);sk.addColorStop(0,'#3d8df0');sk.addColorStop(1,'#bfeaff');g.fillStyle=sk;g.fillRect(-20,-20,w+40,h+40);
  g.fillStyle='#fff3b0';g.beginPath();g.arc(66,46,24,0,TAU);g.fill();g.fillStyle='#ffd84a';g.beginPath();g.arc(66,46,18,0,TAU);g.fill();for(const[x0,y,s,v]of[[40,84,.8,7],[190,38,1.05,11],[300,96,.65,5]])cloud((x0+F.T*v)%(w+110)-55,y,s,'#ffffffd8');
  sea(WY-8,4,1.1,'#7cc7ff','#dff6ff');
  // 무지개 고래는 물 위로 빛기둥이 선다
  const fishY=F.st===4&&F.t>.75?1:0;if(fishY&&F.q){const p=Math.min(1,(F.t-.75)/.25),c=['#8fe3ff','#ffd84a','#ff8adf','#ffb04a'][F.q.i];g.save();g.translate(170,112);g.globalAlpha=.6*p;for(let i=0;i<12;i++){g.rotate(TAU/12);g.fillStyle=F.q.i===2?`hsl(${i*30+F.T*90},95%,68%)`:c;g.beginPath();g.moveTo(0,0);g.lineTo(-19,-240);g.lineTo(19,-240);g.fill()}g.restore()}
  sea(WY+4,5,1.5,'#2f8fe8','#a9dcff');
  // 헤엄치는 그림자. 기다리는 동안 하나가 찌로 다가온다
  F.fi.forEach((f,i)=>{let tx=null;if(i===0&&(F.st===2||F.st===3)){tx=F.bx;const d=tx-f.x;f.x+=clamp(d,-46*dt,46*dt);f.v=Math.sign(d||1)*Math.abs(f.v);f.y+=((F.st===3?WY+34:178)-f.y)*dt*2}else{f.x+=f.v*dt;if(i===0)f.y+=(196-f.y)*dt;if(f.x<-40)f.x=w+40;if(f.x>w+40)f.x=-40}if(i===0&&F.st===4)return;g.save();g.translate(f.x,f.y+Math.sin(F.T*2+i)*3);g.scale(f.v>0?f.s:-f.s,f.s);g.fillStyle='#0b2f6e70';g.beginPath();g.ellipse(0,0,22,9,0,0,TAU);g.fill();const k=Math.sin(F.T*9+i)*5;g.beginPath();g.moveTo(-17,0);g.lineTo(-34,-10+k);g.lineTo(-34,10+k);g.fill();g.restore()});
  sea(WY+62,5,1.9,'#1c6fd0b0','#7fc4ff90');sea(WY+100,4,2.3,'#0f4fa8c0');
  for(const r of F.rip){r.t+=dt;if(r.t<0)continue;const p=r.t/.9;g.strokeStyle=`rgba(255,255,255,${Math.max(0,.9-p)})`;g.lineWidth=3;g.beginPath();g.ellipse(r.x,r.y,6+p*46,2+p*13,0,0,TAU);g.stroke()}F.rip=F.rip.filter(r=>r.t<.9);
  // 낚싯대, 줄, 찌
  const[tx,ty,bd]=tipP();let bx=F.bx,by=WY+6+Math.sin(F.T*2.4)*3,sho=1;if(F.st===0){bx=tx+Math.sin(F.T*1.6)*6;by=ty+58}else if(F.st===1){if(F.t<.36){bx=tx+18;by=ty+40}else{const p=Math.min(1,(F.t-.36)/.42);bx=tx+(F.bx-tx)*p;by=ty+20+(WY+6-ty-20)*p-Math.sin(p*PI)*66;if(p>=1){F.go(2);sfx('plop');F.rp(F.bx,WY+8,3);F.spl(F.bx,WY+6,12,150)}}}else if(F.st===2){by+=F.nb>0?9*Math.sin(F.nb/.22*PI):0}else if(F.st===3){by=WY+22+Math.sin(F.T*46)*4;bx+=Math.sin(F.T*37)*3}else if(F.st===4){if(F.t<.75){by=WY+20;bx+=Math.sin(F.T*30)*16*(1-F.t*.5);if(R()<.5)F.spl(bx,WY+6,1,130)}else sho=0}
  g.lineCap='round';g.lineJoin='round';const rod=(wd,c)=>{g.strokeStyle=c;g.lineWidth=wd;g.beginPath();g.moveTo(338,268);g.quadraticCurveTo(338+(tx-338)*.5+bd*70,268+(ty-268)*.55-bd*40,tx,ty);g.stroke()};rod(15,'#101a38');rod(9,'#3f8fa0');rod(3.5,'#8fe3e8');g.strokeStyle='#101a38';g.lineWidth=22;g.beginPath();g.moveTo(341,272);g.lineTo(332,232);g.stroke();g.strokeStyle='#8a5a34';g.lineWidth=14;g.stroke();
  g.fillStyle='#101a38';g.beginPath();g.arc(316,222,17,0,TAU);g.fill();g.fillStyle='#ff9d2e';g.beginPath();g.arc(316,222,12,0,TAU);g.fill();const ra=F.st===4?F.T*22:F.st===1&&F.t>.36?-F.T*18:0;g.strokeStyle='#101a38';g.lineWidth=5;g.beginPath();g.moveTo(316,222);g.lineTo(316+Math.cos(ra)*17,222+Math.sin(ra)*17);g.stroke();
  if(sho){g.strokeStyle='#ffffffe0';g.lineWidth=1.8;g.beginPath();g.moveTo(tx,ty);const tight=F.st>2;g.quadraticCurveTo((tx+bx)/2,(ty+by)/2+(tight?0:26),bx,by-9);g.stroke();g.save();g.translate(bx,by);g.rotate(F.st===2?Math.sin(F.T*2.4)*.12:0);if(F.st>1){g.beginPath();g.rect(-20,-40,40,40+(WY+12-by));g.clip()}g.fillStyle='#101a38';g.beginPath();g.arc(0,0,12,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(0,0,9,0,TAU);g.fill();g.fillStyle='#ff4a3a';g.beginPath();g.arc(0,0,9,PI,TAU);g.fill();g.strokeStyle='#101a38';g.lineWidth=4;g.beginPath();g.moveTo(0,-11);g.lineTo(0,-19);g.stroke();g.restore()}
  if(F.st===3){const s=1+.14*Math.sin(F.T*26);g.save();g.translate(F.bx,WY-46);g.scale(s,s);g.font='64px Jua,sans-serif';g.textAlign='center';g.lineWidth=11;g.strokeStyle='#101a38';g.strokeText('!',0,14);g.fillStyle='#ffd84a';g.fillText('!',0,14);g.restore()}
  if(F.st===4&&F.t>.75&&F.q){if(!F.up){F.up=1;F.sh=F.q.i===2?14:8;F.spl(F.bx,WY,F.q.i===2?70:38,F.q.i===2?430:320);F.rp(F.bx,WY+8,4);sfx('splash');navigator.vibrate?.(40)}const u=F.t-.75,p=Math.min(1,u/.55),z=[92,104,168,116][F.q.i],y=WY+10+(100-WY-10)*p-Math.sin(p*PI)*46;im('fair',FSH[F.q.i][2],F.bx+(170-F.bx)*p,y+(p>=1?Math.sin(F.T*4)*4:0),z*(.5+.5*p+.18*Math.sin(p*PI)),p<1?-1.4+p*(TAU+1.4):Math.sin(F.T*7)*.09);if(p>=1&&!F.sg){F.sg=1;sfx('fish'+F.q.i)}
   if(p>=1){g.font='27px Jua,sans-serif';g.textAlign='center';g.lineWidth=7;g.strokeStyle='#101a38';const s=`${FSH[F.q.i][0]} ${fmt(F.q.c)}cm`;g.strokeText(s,180,206);g.fillStyle=F.q.i===2?'#ffe14a':'#fff';g.fillText(s,180,206);if(F.q.good||F.q.rec){g.font='20px Jua,sans-serif';const v=[F.q.good&&'완벽! 보상 2배',F.q.rec&&'새 기록'].filter(Boolean).join('  ');g.strokeText(v,180,234);g.fillStyle='#ffd84a';g.fillText(v,180,234)}}}
  if(F.m)fmDraw(F,g,dt,im,tx,ty);for(const d of F.dr){d.t+=dt;d.vy+=620*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;g.fillStyle='#e8f9ff';g.beginPath();g.arc(d.x,d.y,d.r,0,TAU);g.fill()}F.dr=F.dr.filter(d=>d.y<h+10&&d.t<2);g.restore();requestAnimationFrame(loop)};requestAnimationFrame(loop);fsN=F;return F}
let fsS=0,fsT=[];
PAGE.fish={t:'구름 낚시',d:'찌가 쑥 들어갈 때 누르면 보상이 2배예요. 놓쳐도 물고기는 잡혀요.',f:re=>{fsT.forEach(clearTimeout);fsT=[];fsS=0;const cv=document.createElement('canvas'),p=D('pond'),m=D('fm',have('rd')>0?'낚싯줄을 던져 보세요':'미끼가 없어요. 출격하면 모여요');p.append(cv,m);const F=fScene(cv),T=(ms,f)=>fsT.push(setTimeout(f,ms)),live=()=>mode==='shop'&&cur==='fish'&&cv.isConnected;
 /* 미끼는 당기는 순간에 쓴다. 기다리다 화면을 떠나도 잃지 않는다 */
 let kn=1;const N=Math.min(100,have('rd')),stop=()=>{fsT.forEach(clearTimeout);fsT=[]};
 const end=good=>{if(fsS===3)return;stop();const n=Math.min(kn,have('rd'));if(n<1||!pay('rd',n)){fsS=0;re();return}fsS=3;const Q=Array.from({length:n},()=>fCatch(good)),q=Q[0];q.good=good;save();for(const b of[bt,b2])b.disabled=true;bt.textContent='끌어 올리는 중';m.textContent='';
  const o=Q.flatMap(x=>x.o),fin=()=>{stop();fsS=0;if(live())got(o,'fish',n>1?`물고기 ${n}마리${Q.some(x=>x.rec)?' 새 기록!':good?' 완벽!':''}`:`${FSH[q.i][0]} ${fmt(q.c)}cm${q.rec?' 새 기록!':good?' 완벽!':''}`)};
  const wh=Q.some(x=>x.i===2);if(still){sfx('fish'+(wh?2:q.i));fin();return}let ms=q.i===2?3500:2500;
  if(n>1){const v=[0,2,3,1];F.m.good=good;F.m.L=[...Q].sort((a,b)=>v[b.i]-v[a.i]).slice(0,12).reverse();F.q=null;ms=(.75+(F.m.L.length-1)*.13+1.6+(wh?.8:0))*1000}else{F.q=q;F.up=F.sg=0}F.go(4);sfx('reel');T(ms,fin);T(900,()=>{p.onclick=fin})};
 const cast=k=>{if(fsS===2){end(true);return}if(fsS||have('rd')<k)return;fsS=1;kn=k;F.m=null;if(k>1)fmSet(F,k);sfx('cast');F.go(1);bt.textContent='기다리는 중';b2.disabled=true;m.textContent='';const w=rnd(1900,3700);for(let t=1350;t<w-350;t+=rnd(450,900))T(t,()=>{F.nb=.22;F.rp(F.bx,150);sfx('nib');m.textContent='톡톡...'});
  T(w,()=>{fsS=2;F.go(3);F.rp(F.bx,150,3);F.spl(F.bx,146,16,190);F.sh=5;sfx('bite');navigator.vibrate?.(60);m.textContent='';bt.textContent='지금 당기기!';bt.classList.add('now');T(950,()=>end(false))})};
 const bt=B('go small',`${cic('rd','c')} 던지기`,have('rd')>0,()=>cast(1)),b2=B('go small two',`모두 던지기 (${fmt(N)})`,N>1,()=>cast(N));p.addEventListener('click',()=>{if(fsS===2)end(true)});
 const lf=FSN-num(S.tot.fc)%FSN;return[p,row2(bt,b2),D('odds top2',`${cic('rd')} 미끼 ${fmt(have('rd'))}`),D('pity',`<b>${lf}번 안에 무지개 고래 확정</b>`+prog(FSN-lf,FSN)),dayB('rd',re),D('hd','낚시 기록'),...FSH.map((f,i)=>line(ic('fair',f[2]),num(S.tot['fn'+i])?`${f[0]} ${fmt(num(S.tot['fn'+i]))}마리`:'???',`<small>${num(S.tot['fw'+i])?`가장 큰 것 ${fmt(num(S.tot['fw'+i]))}cm`:'아직 못 잡았어요'}</small>`+rws(f[3]),'',0,null,'two'))]}};

/* ---------- 구름 빙고: 통에서 번호 공이 튀어나와 그 칸으로 날아가 뒤집힌다 ---------- */
Object.assign(SND,{
 bdrum:[.1,.4,.8,k=>{for(let i=0;i<16;i++){const t=i*.045+R()*.02;k.o('sine',700+R()*700,420,t,.035,.5);k.n('bandpass',2600+R()*1800,1800,4,t,.025,.6)}},.08],
 bpop:[.03,.45,.35,k=>{k.o('sine',280,920,0,.09,1);k.n('bandpass',1500,3600,1.5,0,.05,.6);bell(k,86,.06,.22,.6)},.03],
 bstamp:[.03,.5,.4,k=>{k.o('sine',210,70,0,.13,1.1);k.n('lowpass',2600,500,1,0,.07,1);bell(k,79,.03,.3,.5)},0],
 bline:[.1,.58,1.6,k=>{[72,76,79,84,88].forEach((m,i)=>{bell(k,m,i*.08,.5,.6);for(const e of[-6,6])k.o('sawtooth',midi(m-12),midi(m-12),i*.08,i>3?.9:.1,.2,{lp:3200,det:e,hold:.6,a:.01})});k.n('highpass',5000,12000,.7,.1,1,.25,{a:.3})},0],
 oink:[.12,.42,.32,k=>{for(const t of[0,.13]){k.o('sawtooth',210,130,t,.1,.7,{lp:1100});k.n('bandpass',700,420,3,t,.09,.8)}},.08],
 hamr:[.1,.62,.5,k=>{k.o('sine',160,52,0,.22,1.2);k.n('lowpass',3800,400,.9,0,.1,1.2);for(let i=0;i<5;i++)k.o('sine',2400+R()*2600,2000,.02+R()*.1,.1,.22)},.05],
 pigx:[.3,.68,2,k=>{k.n('lowpass',6500,200,.7,0,.5,1.2);k.o('sine',130,34,0,.4,1.2);for(let i=0;i<12;i++)k.o('sine',2200+R()*3800,1600+R()*1500,R()*.22,.16,.26);for(let i=0;i<20;i++)bell(k,[84,88,91,96,93,100][i%6],.18+i*.075,.22,.42)},0]});
let bnB=0;
PAGE.bingo={t:'구름 빙고',d:()=>`출격할 때마다 공 두 개를 받아요. 지금 ${Math.max(0,bgL())}개 뽑을 수 있어요.`,f:re=>{plX?.();const has=c=>!!S.wk.g['bg'+c],g=D('bng'),w=BGL.map((_,i)=>i).filter(bgW),dn=c=>BGL.some((L,i)=>S.wk.g['bl'+i]&&L.includes(c)),near=c=>!has(c)&&BGL.some(L=>L.includes(c)&&L.every(x=>x===c||has(x))),HC=['#ff5a4a','#ff9d2e','#35b56a','#2f8fff','#a366f0'];
 const cell=Array.from({length:25},(_,i)=>{const e=document.createElement('i');e.className=(has(i)?'on':'')+(dn(i)?' ln2':'')+(near(i)?' nr':'');e.textContent=has(i)?'★':i+1;return e});g.append(...cell);
 const m=D('bmc',`<div class="bdm">${Array.from({length:9},(_,i)=>`<b style="--c:${HC[i%5]};--i:${i};left:${[10,34,58,22,46,2,68,34,14][i]}px;bottom:${[8,2,10,26,25,30,32,46,48][i]}px">${(i*7)%25+1}</b>`).join('')}</div><div class="btx"></div>`),drum=m.firstChild,tx=m.lastChild,big=D('dbig');tx.textContent=bgL()>0?'공을 뽑아 보세요':'출격하면 공이 생겨요';const wr=D('bwr');wr.append(m,g,big);
 let tm=[],over=0;const live=()=>mode==='shop'&&cur==='bingo'&&wr.isConnected,wait=ms=>new Promise(r=>tm.push(setTimeout(r,ms)));
 const show1=async(x,v,done)=>{drum.classList.add('go');tx.textContent='또르르르...';sfx('bdrum');await wait(780/v);drum.classList.remove('go');const c=cell[x.c],B0=wr.getBoundingClientRect(),z=B0.width/wr.offsetWidth||1,at=e=>{const r=e.getBoundingClientRect();return[(r.left+r.width/2-B0.left)/z,(r.top+r.height/2-B0.top)/z]},[ax,ay]=at(drum),[bx,by]=at(c),b=D('bbl',''+(x.c+1));b.style.setProperty('--c',HC[x.c/5|0]);wr.append(b);const p=(a,b,s,r=0)=>`translate(${a-32}px,${b-32}px) scale(${s}) rotate(${r}deg)`,cy=g.offsetTop+g.offsetHeight*.42,cx=wr.offsetWidth/2;
  sfx('bpop');tx.textContent=x.c+1+'번!';b.animate([{transform:p(ax,ay,.3,-200)},{transform:p((ax+cx)/2,ay-26,1,-60),offset:.35},{transform:p(cx,cy,1.7),offset:.8},{transform:p(cx,cy,1.55)}],{duration:480/v,fill:'both',easing:'ease-out'});await wait((v>1?520:800)/v);
  b.animate([{transform:p(cx,cy,1.55)},{transform:p(bx,by,.8,360)}],{duration:230/v,fill:'both',easing:'ease-in'});await wait(230/v);b.remove();sfx('bstamp',1+x.k*.03);c.classList.remove('nr');
  c.animate([{transform:'none'},{transform:'rotateY(90deg) scale(1.25)',offset:.45},{transform:'rotateY(0) scale(1.28)',offset:.75},{transform:'none'}],{duration:340});await wait(150);c.textContent='★';c.classList.add('on','hot');done.add(x.c);await wait(230/v);
  for(const L of x.L){L.forEach((q,i)=>tm.push(setTimeout(()=>{cell[q].classList.add('swp');cell[q].animate([{transform:'none'},{transform:'scale(1.32)'},{transform:'none'}],{duration:320})},i*70)));big.className='dbig';void big.offsetWidth;big.textContent='빙고!';big.className='dbig on lap';sfx('bline');const f=D('ptc');f.innerHTML=Array.from({length:30},()=>`<i style="--x:${rnd(-180,180)|0}px;--y:${rnd(-230,170)|0}px;--d:${rnd(.6,1.2).toFixed(2)}s;--s:${rnd(7,15)|0}px"></i>`).join('');wr.append(f);setTimeout(()=>f.remove(),1300);await wait(1050/Math.min(v,1.6));big.className='dbig'}
  cell.forEach((e,i)=>e.classList.toggle('nr',!done.has(i)&&BGL.some(L=>L.includes(i)&&L.every(q=>q===i||done.has(q)))))};
 const run=all=>{if(bnB)return;const a=[],done=new Set(cell.map((_,i)=>i).filter(has));for(let n=all?bgL():Math.min(1,bgL());n>0;n--){const f=cell.map((_,i)=>i).filter(i=>!has(i));if(!f.length)break;const c=pickOne(f);S.wk.g['bg'+c]=1;a.push({c,k:a.length,L:BGL.filter(L=>L.includes(c)&&L.every(has))})}if(!a.length)return;save();if(still){sfx('epic');re();return}
  bnB=1;plX=()=>{over=1;tm.forEach(clearTimeout);bnB=0;plX=null};document.querySelectorAll('#list .go').forEach(e=>e.disabled=true);const end=()=>{if(over)return;over=1;plX=null;tm.forEach(clearTimeout);bnB=0;if(live())re()};setTimeout(()=>wr.onclick=end,350);(async()=>{for(const x of a){if(over)return;if(!live()){over=1;bnB=0;return}await show1(x,a.length>12?4.5:a.length>5?2.6:all?1.7:1,done)}await wait(300);end()})()};
 return[wr,row2(B('go small',bgL()>0?'공 하나 뽑기':'출격하면 더 뽑아요',bgL()>0&&!bnB,()=>run(0)),B('go small two',`모두 뽑기${bgL()>1?' '+bgL():''}`,bgL()>1&&!bnB,()=>run(1))),w.length>0&&B('go',`${w.length}줄 보상 받기`,!bnB,()=>got(w.flatMap(i=>{S.wk.g['bl'+i]=1;return give(BGR(i))}),'bingo','빙고!')),D('odds','가로, 세로, 대각선 12줄마다 보상이 있어요. 주마다 새 판이 나와요. 뽑는 동안 판을 누르면 건너뛰어요.')].filter(Boolean)}};

/* ---------- 보석 저금통: 망치로 세 번 치면 금이 가다가 터진다 ---------- */
let pgB=0;
const PCR=['M100 52 L92 74 L108 88 L98 108','M98 108 L76 116 L68 138 M108 88 L132 92 L146 112','M92 74 L66 70 L50 84 M98 108 L112 130 L104 156 M132 92 L144 70'],HAM='<svg viewBox="0 0 120 120"><g stroke="#101a38" stroke-width="7" stroke-linejoin="round"><path d="M52 52h16v62H52z" fill="#a8683a"/><path d="M14 16h92v40H14z" fill="#ff5a4a"/><path d="M14 16h18v40H14zM88 16h18v40H88z" fill="#ffd84a"/></g></svg>';
PAGE.pig={t:'보석 저금통',d:'적을 물리칠 때마다 보석이 쌓여요. 원래 돈을 내야 열리지만 여기서는 그냥 열려요.',f:()=>{plX?.();const n=pigN(),p=D('pgs',`<div class="pgr"></div><div class="pgi">${ic('icon2',20)}<svg viewBox="0 0 200 200">${PCR.map(d=>`<path d="${d}"/>`).join('')}</svg></div><div class="pgh">${HAM}</div><strong>${fmt(n)}</strong>`),pi=p.querySelector('.pgi'),hm=p.querySelector('.pgh'),st=p.querySelector('strong'),cr=[...p.querySelectorAll('.pgi path')];let tm=[],over=0;const T=(ms,f)=>tm.push(setTimeout(f,ms)),live=()=>mode==='shop'&&cur==='pig'&&p.isConnected;
 pi.onclick=()=>{if(pgB||still)return;sfx('oink');pi.animate([{transform:'none'},{transform:'translateY(-22px) rotate(-7deg) scale(.96,1.06)'},{transform:'translateY(0) scale(1.09,.9)'},{transform:'none'}],{duration:380})};
 const go=()=>{if(pgB)return;const n=pigN();if(n<200)return;S.gg.pig=num(S.tot.kill);const o=give({m:n});save();if(still){got(o,'pig','저금통을 열었어요');return}pgB=1;plX=()=>{over=1;tm.forEach(clearTimeout);pgB=0;plX=null};document.querySelectorAll('#list .go').forEach(e=>e.disabled=true);
  const end=()=>{if(over)return;over=1;plX=null;tm.forEach(clearTimeout);pgB=0;if(live())got(o,'pig','저금통을 깼어요!')};setTimeout(()=>p.addEventListener('click',end),350);
  for(let i=0;i<3;i++){const t=120+i*620;T(t,()=>{if(!live()){over=1;pgB=0;tm.forEach(clearTimeout);return}hm.animate([{transform:'rotate(38deg)',opacity:0},{transform:'rotate(58deg)',opacity:1,offset:.45},{transform:'rotate(-34deg)',opacity:1,offset:.68},{transform:'rotate(-20deg)',opacity:1,offset:.8},{transform:'rotate(30deg)',opacity:0}],{duration:600,easing:'ease-in'})});
   T(t+400,()=>{sfx('hamr',1+i*.12);if(i<2)sfx('oink',1.15+i*.15);cr[i].classList.add('on');navigator.vibrate?.(30);const k=1+i*.35;pi.animate([{transform:'scale(1.22,.74)'},{transform:'scale(.92,1.1) rotate('+(i%2?6:-6)*k+'deg)'},{transform:'rotate('+(i%2?-4:4)*k+'deg)'},{transform:'none'}],{duration:330});fly(5+i*3,.6)})}
  const fly=(q,s)=>{for(let j=0;j<q;j++){const e=D('pgm',cic('m')),x=rnd(-165,165)*s,h=-rnd(60,190)*s,y=rnd(90,190);p.append(e);e.animate([{transform:'translate(0,0) scale(.4)',opacity:1},{transform:`translate(${x*.55}px,${h}px) scale(1.1) rotate(${rnd(-90,90)|0}deg)`,opacity:1,offset:.38,easing:'ease-in'},{transform:`translate(${x}px,${y}px) scale(.85) rotate(${rnd(-300,300)|0}deg)`,opacity:.9}],{duration:rnd(700,1250),easing:'ease-out',fill:'both'}).onfinish=()=>e.remove()}};
  T(1990,()=>{sfx('pigx');navigator.vibrate?.(80);p.classList.add('bst');pi.style.visibility='hidden';const L=pi.getBoundingClientRect();for(let i=0;i<9;i++){const e=D('pgk',pi.firstChild.outerHTML),a=i%3,b=i/3|0;e.style.clipPath=`polygon(${a*33}% ${b*33}%,${a*33+36}% ${b*33+4}%,${a*33+32}% ${b*33+36}%,${a*33-3}% ${b*33+31}%)`;p.append(e);e.animate([{transform:'none',opacity:1},{transform:`translate(${(a-1)*150+rnd(-30,30)}px,${(b-1)*120-50}px) rotate(${rnd(-160,160)|0}deg)`,opacity:1,offset:.5},{transform:`translate(${(a-1)*210+rnd(-30,30)}px,${(b-1)*110+190}px) rotate(${rnd(-320,320)|0}deg)`,opacity:0}],{duration:1050,easing:'ease-out',fill:'both'})}
   for(let i=0;i<4;i++)T(1+i*170,()=>fly(13,1.05));for(let i=0;i<=18;i++)T(1+i*45,()=>{st.textContent='+'+fmt(Math.round(n*(i/18)))})});T(3500,end)};
 return[p,D('pity',prog(n,PIGM)),B('go',n>=200?'망치로 깨기':'아직 모으는 중',n>=200&&!pgB,go),D('odds','200개부터 열 수 있어요. 깨는 동안 저금통을 누르면 건너뛰어요.')].filter(Boolean)}};
