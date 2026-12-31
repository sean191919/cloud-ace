/* 9.3판 재미 변인: 유물, 하늘의 조짐, 보물 도깨비, 갈림길 사건, 연속 격추와 피버, 스침, 막판 집중.
   생각만 빌린 곳: 유물과 갈림길(로그라이크 카드·신화 게임), 보물 도깨비(액션 RPG), 스침(탄막 게임), 연속 격추(오락실).
   한 판의 상태는 G.fn 하나에 들어 있고 하던 판 저장에 함께 담긴다. 도전과 던전에서는 나오지 않는다. */

Object.assign(SND,{
 grz:[.05,.22,.12,k=>{k.n('highpass',5200,8200,.9,0,.07,.8);k.o('sine',2300,2900,0,.06,.4)},.08],
 hbt:[.3,.6,.5,k=>{k.o('sine',74,42,0,.13,1.3);k.o('sine',66,38,.19,.15,1.1)},0],
 cmb:[.1,.5,.7,k=>{[76,79,83,88].forEach((m,i)=>{k.o('square',midi(m),midi(m),i*.05,.07,.25,{lp:4000});bell(k,m+12,i*.05,.3,.5)})},0],
 fev:[.3,.58,1.4,k=>{k.n('bandpass',500,6500,1.1,0,.4,.8,{a:.3});[64,67,71,76,79,83].forEach((m,i)=>{for(const e of[-7,7])k.o('sawtooth',midi(m),midi(m),i*.06,i>4?.8:.14,.17,{lp:3600,det:e,hold:.6,a:.01})})},0],
 gobl:[.3,.5,.9,k=>{for(let i=0;i<6;i++)k.o('sawtooth',620-i*34+(i%2)*170,380,i*.1,.08,.4,{lp:2400});for(let i=0;i<8;i++)bell(k,91+(i*5)%8,.1+i*.08,.12,.35)},0],
 rlc:[.2,.58,2,k=>{k.o('sine',98,49,0,.9,1);[57,64,69,73].forEach((m,i)=>{for(const e of[-8,8])k.o('triangle',midi(m),midi(m),i*.09,1.5-i*.09,.22,{det:e,a:.12,vib:9,hold:.6})});for(let i=0;i<9;i++)bell(k,81+(i*7)%16,.3+i*.09,.35,.3)},0]});

/* ---------- 유물: [이름, 설명, 위험한 것인지, 시작할 때마다 붙는 효과, 얻는 순간 한 번] ---------- */
const RLQ=[
 ['미다스의 손','얻는 금화 2배. 대신 받는 피해 +10%',1,b=>{b.gold+=1;b.dr-=.1}],
 ['프로메테우스의 횃불','적을 잡으면 12% 확률로 그 자리가 불타요',0],
 ['크로노스의 모래시계','15초마다 3초 동안 적 총알이 느려져요',0],
 ['아이기스','맞는 순간 둘레의 적이 2초 동안 돌처럼 굳어요',0],
 ['로키의 주사위','다시 뽑기 +3, 좋은 카드가 더 자주 나와요',0,0,()=>{G.rolls+=3}],
 ['펜리르의 송곳니','적 50마리를 잡을 때마다 체력 6% 회복',0],
 ['판도라의 상자','바로 무기 강화 3개. 대신 적 체력 +10%',1,0,()=>{for(let i=0;i<3;i++)fnUp(1)}],
 ['이카로스의 날개','모든 피해 +35%. 대신 최대 체력 -25%',1,()=>{G.hx*=.75}],
 ['베르세르크의 투구','체력이 낮을수록 세져요. 모든 피해 최대 +50%',0],
 ['토르의 허리띠','5초마다 적 셋에게 벼락이 떨어져요',0],
 ['나르키소스의 거울','총알을 스치면 필살기가 2배로 차고 반격탄이 나가요',0],
 ['히드라의 심장','한 번 더 되살아나요',0,0,()=>{G.life++}],
 ['요르문간드의 허물','18초마다 한 번 막아 주는 방패가 생겨요',0],
 ['걀라르호른','필살기 충전 +50%, 필살기를 쓰면 체력 10% 회복',0,b=>{b.ult+=.5}]];
const rlOk=()=>ok('relic'),relI=(i,c='')=>rlOk()?ic('relic',i,c):ic('items',4,c),hasR=i=>G.fn.rel.includes(i),relLv=i=>[1,5,15].filter(n=>num(S.dx['r_'+i])>=n).length;

/* ---------- 하늘의 조짐: 판마다 하나 ---------- */
const SKY=[null,['황금비','금화가 하늘에서 떨어져요','#ffd84a'],['붉은 달','적 체력 +15%, 판이 끝나면 금화와 보석 1.5배','#ff6a5a'],['뇌우','3초마다 벼락이 적을 때려요','#9fc4ff'],['고요한 보름달','스침 충전 2배, 적 총알이 조금 느려요','#d8e4ff'],['메뚜기 떼','적이 훨씬 자주 몰려오고 경험치 +25%','#b6f26a'],['거인의 발소리','정예 체력 +30%, 정예가 상자를 하나 더 떨어뜨려요','#ffa56a'],['유성우의 밤','유성이 떨어져 적을 태워요','#ffb04a']];

/* ---------- 갈림길 사건 ---------- */
const relQ=n=>{for(let i=0;i<n;i++)G.fn.q.push({k:'rel'})};
const heal=p=>{G.p.hp=Math.min(maxhp(),G.p.hp+maxhp()*p)};
/* 가진 무기 하나를 바로 강화한다. 별이 차는 차례면 돌파 */
function fnUp(r){const a=Object.keys(G.W).filter(k=>G.W[k].n<WCAP);if(!a.length){G.gold+=40;return}const k=pickOne(a);if((G.W[k].n+1)%3===0&&left(k).length)grant({t:'b',k,b:pickOne(left(k)),r,af:[]});else{grant({t:'w',k,r,af:rndAf(k,r)});say(WEAP[k].n+' 강화!',1.3,RAR[r][1])}}
const pile=q=>{G.gold+=Math.round((30+G.stage*9)*q*(1+G.b.gold));sfx('coin')};
const EVQ={
 gate:['운명의 문','하나를 열면 나머지는 사라져요',[['푸른 문','체력 35% 회복<br>다시 뽑기 +1',()=>['items',5],()=>{heal(.35);G.rolls++;sfx('heal')}],['붉은 문','<b class="bn">유물 하나</b>대신 적이 9초 동안 몰려와요',()=>['relic',15],()=>{relQ(1);G.rush=9;G.sm=0}],['황금 문','금화 더미를 받아요',()=>['items',3],()=>pile(1.6)]]],
 shop:['떠돌이 상인','이번 판에 주운 금화로 사요',[['수상한 보따리','<b class="bn">유물 하나</b>금화의 절반을 내요',()=>['relic',6],()=>{G.gold*=.5;relQ(1);sfx('coin')}],['날 선 숫돌','<b class="bn">전설 강화 하나</b>금화의 3분의 1을 내요',()=>['items',7],()=>{G.gold*=.67;fnUp(3)}],['인사만 하기','체력 15% 회복',()=>['items',5],()=>{heal(.15);sfx('heal')}]]],
 altar:['피의 제단','공짜는 없어요. 무엇을 바칠까요?',[['피의 맹세','<b class="bn">유물 하나</b>지금 체력의 40%를 바쳐요',()=>['relic',5],()=>{G.p.hp=Math.max(1,G.p.hp*.6);relQ(1);sfx('hurt')}],['뼈의 서약','<b class="bn">전설 강화 둘</b>이 판 최대 체력 -12%',()=>['relic',8],()=>{G.fn.ax*=.88;G.hx*=.88;G.p.hp=Math.min(G.p.hp,maxhp());fnUp(3);fnUp(3)}],['돌아서기','필살기를 가득 채워요',()=>['items',7],()=>{G.ult=100;sfx('card')}]]],
 bet:['로키의 내기','앞이냐 뒤냐, 반반이에요',[['내기 걸기','<b class="bn">반은 유물 둘</b>반은 성난 정예가 나타나요',()=>['relic',4],()=>{if(R()<.5){relQ(2);say('이겼어요!',1.4,'#ffd84a');sfx('jack')}else{const f=BIO[bioI()].f.filter(k=>!['bat','bee','fish','gull','crow'].includes(k));foe(pickOne(f),W/2,-46,{elite:1,ty:H*.21});say('졌어요! 정예 등장',1.6,'#ff6a5a');sfx('warn')}}],['안전한 몫','금화를 조금 받아요',()=>['items',3],()=>pile(1)],['주사위 훔치기','다시 뽑기 +2',()=>['fair',0],()=>{G.rolls+=2;sfx('card')}]]]};
const EVK=Object.keys(EVQ);

/* ---------- 판 시작, 저장 ---------- */
function fnInit(r,ch){const q=r?.fn,F=G.fn={rel:[],sky:0,ev:0,gb:0,ax:1,cm:0,gz:0,cr:0,rt:0,q:[]};Object.assign(G,{fe:null,cb:0,cbt:0,cbi:0,fv:0,crb:0,fh:1,rk:0,rtm:{}});if(ch){F.off=1;return}
 if(q){F.rel=[...new Set((Array.isArray(q.rel)?q.rel:[]).filter(i=>RLQ[i]))];F.sky=SKY[q.sky]?q.sky:0;for(const k of['ev','gb','cm','gz','cr','rt'])F[k]=num(q[k]);F.ax=clamp(num(q.ax)||1,.2,1);F.q=(Array.isArray(q.q)?q.q:[]).filter(x=>x&&(x.k==='rel'||EVQ[x.e])).map(x=>x.k==='rel'?{k:'rel',o:Array.isArray(x.o)?x.o.filter(i=>RLQ[i]):undefined}:{k:'ev',e:x.e})}
 else{if((G.endless||G.stage>2)&&R()<.75)F.sky=1+(R()*(SKY.length-1)|0);F.gb=G.endless||(G.stage>1&&R()<.6)?rnd(16,50):-1}
 G.hx*=F.ax;for(const i of F.rel)RLQ[i][3]&&RLQ[i][3](G.b);if(F.sky===4)G.ebv*=.88;if(F.sky===5)G.b.xp+=.25;
 if(!r&&F.sky)later(2.1,()=>say(`${SKY[F.sky][0]}: ${SKY[F.sky][1]}`,3.2,SKY[F.sky][2]))}
const fnSnap=()=>({...G.fn,q:(G.fe?[G.fe]:[]).concat(G.fn.q)});

/* ---------- 고르기 화면: 강화 카드와 같은 틀을 쓴다 ---------- */
function fnOpts(q,re){if(q.k==='ev')return EVQ[q.e][2].map((_,i)=>({t:'y',e:q.e,i}));
 let o=q.o?.filter(i=>!hasR(i));if(re||!o?.length)o=RLQ.map((_,i)=>i).filter(i=>!hasR(i)).sort(()=>R()-.5).slice(0,3);q.o=o;return o.map(i=>({t:'r',i}))}
/* 열 것이 있으면 연다. 유물을 다 모았으면 금화로 바꿔 준다 */
function fnOpen(){while(G.fn.q.length){const q=G.fn.q.shift(),o=fnOpts(q);if(!o.length){pile(1.5);continue}G.fe=q;opts=o;G.sub=null;G.evn=1;mode='pick';held=false;pid=null;keep(1);sfx(q.k==='rel'?'rlc':'epic');draw();cardsUI();show('hud','pick');pickAt=performance.now();return true}return false}
function fnCard(c){if(c.t==='r'){const q=RLQ[c.i],n=num(S.dx['r_'+c.i]);return{nm:q[0],art:relI(c.i),tag:n?'유물':'처음!',ds:q[1],bot:`<small class="${q[2]?'dgr':'hv'}">${q[2]?'위험한 유물':'이 판 내내'}</small>`,cls:'rel'+(q[2]?' dng':'')}}
 const o=EVQ[c.e][2][c.i],a=o[2]();return{nm:o[0],art:a[0]==='relic'?relI(a[1]):ic(...a),tag:'',ds:o[1],bot:'',cls:'evq q'+c.i}}
const fnHead=q=>q.k==='rel'?['유물 고르기','이 판이 끝날 때까지 힘을 빌려줘요']:EVQ[q.e];
function fnTake(c){G.fe=null;if(c.t==='y'){EVQ[c.e][2][c.i][3]();cnt('evq');return}
 G.fn.rel.push(c.i);const q=RLQ[c.i],nw=dxAdd('r_'+c.i);cnt('relic');if(q[3])q[3](G.b);q[4]?.();G.p.hp=Math.min(G.p.hp,maxhp());if(!q[4]||c.i!==6)say((nw?'도감 등록! ':'')+q[0],1.8,'#ffe27a');fx('ring',G.p.x,G.p.y,H*.6,{l:.6});if(nw)save()}

/* ---------- 전투에 끼어드는 자리 ---------- */
const fnPow=()=>(hasR(7)?1.35:1)*(hasR(8)?1+.5*(1-clamp(G.p.hp/maxhp(),0,1)):1),fnRate=()=>(G.fv>0?1.3:1)*(G.crb>0?1.4:1),fnLuck=()=>G.fn&&hasR(4)?.5:0;
/* 유물과 갈림길로 세진 만큼 적도 단단해진다(3단계부터): 보스, 중간 보스, 나머지 */
const FNH=[1.22,1.15,1.06];
const fnHp=e=>{const F=G.fn;return F.off?1:(G.endless||G.stage<3?1:FNH[e.isB?(e.mid||e.k==='mid'?1:0):2])*(hasR(6)?1.1:1)*(F.sky===2?1.15:1)*(F.sky===6&&e.elite?1.3:1)};
const bolt1=(e,d)=>{fx('zap',0,0,0,{pt:[e.x+rnd(-50,50),-10,e.x+rnd(-20,20),e.y*.5,e.x,e.y],l:.2});hit(e,d,'ele')};
const every=(k,s,dt,f)=>{const T=G.rtm;T[k]=(T[k]??s*.5)-dt;if(T[k]<=0)T[k]=f()===0?.4:s};
const CBM=i=>[30,70,130,210][i]||210+(i-3)*100;
function fnTick(dt){const F=G.fn,p=G.p;if(F.off)return;
 if(G.cbt>0&&(G.cbt-=dt)<=0){G.cb=0;G.cbi=0}G.fv-=dt;G.crb-=dt;G.gzt=(G.gzt||0)-dt;
 // 위기: 심장이 뛰고, 처음 한 번은 막판 집중
 const lo=p.hp<maxhp()*.25;if(lo){every('hb',.85,dt,()=>sfx('hbt'));if(!F.cr){F.cr=1;G.crb=6;G.slo=.45;clearB(p.x,p.y,110);fx('ring',p.x,p.y,130,{l:.4});say('막판 집중!',1.6,'#ff8a7a')}}else if(G.endless&&F.cr&&p.hp>maxhp()*.7)F.cr=0;
 if(F.sky===1)every('gold',.9,dt,()=>drop('coin',rnd(20,W-20),-14,2+G.stage*.8));
 if(F.sky===3)every('bolt',3,dt,()=>{let n=0;for(let i=0;i<3;i++){const e=pickOne(G.E);if(e&&!e.dead&&e.y>0){bolt1(e,55);n++}}if(!n)return 0;sfx('zap')});
 if(F.sky===7)every('met',2.2,dt,()=>{const e=pickOne(G.E);if(!e||e.y<0)return 0;G.ZO.push({met:1,x:clamp(e.x+rnd(-20,20),10,W-10),y:e.y,r:62,t:.45,d:48})});
 if(hasR(2))every('time',15,dt,()=>{if(!G.EB.length)return 0;G.tw=Math.max(G.tw,3);fx('ring',p.x,p.y,W,{l:.6})});
 if(hasR(9))every('thor',5,dt,()=>{const u=[];for(let i=0;i<3;i++){const e=near(p.x,p.y,1e9,u);if(!e)break;u.push(e);bolt1(e,85)}if(!u.length)return 0;sfx('zap')});
 if(hasR(12))every('skin',18,dt,()=>{if(G.sh)return 0;G.sh=1;sfx('card')});
 if(F.rt>0&&(F.rt-=dt)<=0){F.rt=0;relQ(1)}
 // 보물 도깨비
 if(F.gb>0&&G.t>F.gb&&!G.boss){F.gb=G.endless?G.t+80:-1;foe('gob',W+34,H*.18,{r:21,mul:GOBH,xp:0});say('보물 도깨비다! 도망치기 전에 잡아요',2,'#8dff78');sfx('gobl')}
 // 갈림길: 스테이지는 44초와 78초(5단계부터), 끝없는 하늘은 75초마다
 const T=G.endless?75*(F.ev+1):G.stage<2?1e9:[44,G.stage>4?78:1e9][F.ev]??1e9;if(G.t>T&&!G.boss&&!G.rl){F.ev++;if(!G.endless&&G.t>110)return;F.q.push({k:'ev',e:pickOne(EVK.filter(e=>e!==F.le))});F.le=F.q[F.q.length-1].e}}
const GOBH=13;
function gobMove(e,d){if(e.t>8.5){e.y-=230*d;if(!e.by){e.by=1;say('도깨비가 달아났어요',1.2,'#c9d6ff')}return}const x=W/2+Math.sin(e.lt*1.7+1.6)*W*.4,y=H*.2+Math.sin(e.lt*2.6)*64;e.x+=(x-e.x)*Math.min(1,d*3.4);e.y+=(y-e.y)*Math.min(1,d*3.4)}
const gobHit=e=>{if(num(e.bg)>G.t)return;e.bg=G.t+.16;drop('coin',e.x,e.y,2+G.stage*.6)};
function gobDraw(e){dp('g_gold',e.x,e.y,1.5+.15*Math.sin(G.t*9),0,.9,1);const j=e.fl>0?1.12:1,a=Math.sin(e.lt*6)*.14;rlOk()?spr('relic',14,e.x,e.y,74*j,a):spr('items',3,e.x,e.y,52*j,a);if(e.fl>0&&rlOk())spr('relic',14,e.x,e.y,74*j,a,.5,1);if(e.frz>0)spr('fx',8,e.x,e.y,60,0,.75);bar(e.x-26,e.y-48,52,6,e.hp/e.mx,'#ffc21e','#fff3b0')}
function fnKill(e){const F=G.fn;if(F.off)return;
 if(e.k==='gob'){sfx('jack');shake=9;G.slo=.35;fx('ring',e.x,e.y,H*.5,{l:.5});spark(e.x,e.y,40,620);for(let i=0;i<16;i++)drop('coin',e.x+rnd(-60,60),e.y+rnd(-40,40),4+G.stage*1.2);say('보물 도깨비를 잡았어요!',1.8,'#ffd84a');cnt('gob');F.rt=1}
 if(e.mid||e.isB&&G.endless)F.rt=1.3;if(e.elite&&F.sky===6)drop('chest',e.x-30,e.y);
 if(hasR(1)&&!e.isB&&e.y>0&&R()<.12&&G.ZO.length<30)G.ZO.push({x:e.x,y:e.y,r:42,t:2.2,d:9,k:'fire'});if(hasR(5)&&++G.rk%50===0){heal(.06);fx('ring',G.p.x,G.p.y,70,{l:.3})}
 G.cb++;G.cbt=e.isB?5:2.6;F.cm=Math.max(F.cm,G.cb);if(G.cb>=CBM(G.cbi)){const n=G.cbi++;G.ult=Math.min(100,G.ult+10);for(let i=0;i<4+n*2;i++)drop('coin',G.p.x+rnd(-90,90),G.p.y-rnd(90,170),3+G.stage*.8);G.cbx=G.t;if(n){G.fv=5;sfx('fev');say(`${G.cb} 연속! 피버`,1.3,'#ffd84a')}else{sfx('cmb');say(`${G.cb} 연속 격추!`,1.1,'#ffe27a')}}}
/* 총알이 아주 가까이 지나가면 한 번 센다 */
function fnGraze(b){b.gz=1;const F=G.fn;if(F.off||G.p.inv>0)return;F.gz++;G.gzn=G.gzt>0?(G.gzn||0)+1:1;G.gzt=.9;G.ult=Math.min(100,G.ult+.9*(F.sky===4?2:1)*(hasR(10)?2:1)*(1+G.b.ult));sfx('grz',1+Math.min(12,G.gzn)*.04);spark(G.p.x+(b.x-G.p.x)*.6,G.p.y+(b.y-G.p.y)*.6,2,190);if(hasR(10)){const e=near(G.p.x,G.p.y);if(e)P('phy',{sp:'mini',a:Math.atan2(e.y-G.p.y,e.x-G.p.x),v:560,d:34,life:1.6})}}
const fnHurt=()=>{if(!G.fn.off&&hasR(3)){for(const e of G.E)if(dist2(e,G.p)<230**2)stun(e,2);fx('burst',G.p.x,G.p.y,220,{f:8,l:.4})}},fnUlt=()=>{if(!G.fn.off&&hasR(13))heal(.1)};

/* ---------- 전투 화면 표시 ---------- */
let vgC=null;function vigD(a){if(!vgC){vgC=document.createElement('canvas');vgC.width=50;vgC.height=90;const g=vgC.getContext('2d'),r=g.createRadialGradient(25,45,18,25,45,54);r.addColorStop(0,'#ff1e1e00');r.addColorStop(1,'#ff1e1ed0');g.fillStyle=r;g.fillRect(0,0,50,90)}ctx.globalAlpha=a;ctx.drawImage(vgC,0,0,W,H);ctx.globalAlpha=1}
function fnHud(){const F=G.fn;if(!F||F.off)return;if(mode==='play'&&G.p.hp<maxhp()*.25&&G.p.hp>0)vigD(still?.35:.38+.22*Math.sin(G.t*7.4));
 if(F.sky)txt(SKY[F.sky][0],W-62,70,13,SKY[F.sky][2],'right');
 F.rel.forEach((i,n)=>{const x=W-17-(n/8|0)*27,y=214+n%8*27;ctx.fillStyle='#0a1024c8';ctx.strokeStyle=RLQ[i][2]?'#ff6a4a':'#ffd21e';ctx.lineWidth=1.6;ctx.beginPath();ctx.roundRect(x-12,y-12,24,24,6);ctx.fill();ctx.stroke();rlOk()?spr('relic',i,x,y,22):spr('items',4,x,y,20)});
 if(G.cb>9){const u=clamp((G.t-(G.cbx??-9))/.35,0,1),z=(G.cb>129?34:G.cb>69?30:26)*(1+.5*(1-u)),c=G.fv>0?'#ff9d2e':G.cb>129?'#ff6a5a':G.cb>69?'#ffd21e':'#fff';txt(G.cb,W-14,176,z,c,'right');txt('연속',W-14,193,13,c,'right');bar(W-62,155-z*.25,48,4,G.cbt/2.6,c,'#fff')}
 if(G.fv>0){txt('피버!',W-14,150,17,'#ffd84a','right');dp('g_gold',G.p.x,G.p.y,1.6+.2*Math.sin(G.t*16),0,.55,1)}
 if(G.gzt>0&&G.gzn>1)txt('스침 '+G.gzn,G.p.x,G.p.y-48,13,'#bfe9ff')}

/* ---------- 결과 ---------- */
const fnMul=g=>g.fn?.sky===2?1.5:1,fnNear=(g,win)=>win&&!g.endless&&g.p.hp<maxhp()*.2,fnGem=(g,win)=>fnNear(g,win)?80:0;
const fnRows=(g,win)=>{const F=g.fn;return!F||F.off?[]:[...(F.cm>9?[['최고 연속 격추',fmt(F.cm)]]:[]),...(F.gz?[['스친 총알',fmt(F.gz)]]:[]),...(F.sky===2?[['붉은 달','1.5배']]:[]),...(fnNear(g,win)?[['구사일생!','보석 +80']]:[])]};

/* ---------- 유물 도감 ---------- */
DXL.dxr=()=>RLQ.map((_,i)=>['r_'+i,relLv(i),j=>({m:80+j*80,co:1+j*2})]);
PAGE.dxr={t:()=>`유물 도감 ${dxCnt('dxr').join('/')}`,d:'중간 보스와 보물 도깨비를 잡거나 갈림길에서 얻어요. 유물의 힘은 그 판에만 이어져요.',f:()=>{const g=D('rlx');g.append(...RLQ.map((q,i)=>{const n=num(S.dx['r_'+i]),l=relLv(i);return D('rlc'+(n?'':' no')+(q[2]?' dng':''),`${relI(i)}<div><b>${n?q[0]:'???'}</b><small>${n?q[1]:'아직 만나지 못했어요'}</small><span class="sta">${'★'.repeat(l)}${'☆'.repeat(3-l)}</span> <em>${n}번</em></div>`)}));
 return[allB(dxRdy('dxr'),()=>got(dxTake('dxr'),'dxr','유물 도감 보상')),g,D('hd','하늘의 조짐'),...SKY.slice(1).map(s=>D('sec skq',`<h4 style="color:${s[2]}">${s[0]}</h4><small>${s[1]}</small>`))]}};
DOT.dxr=()=>dxRdy('dxr')>0;
