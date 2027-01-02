/* 11판: 탕탕특공대에서 착안한 것. 부품, 펫, 공허와 혼돈 장비, 수집품, 조건 도전, 특수 작전, 대보스, 탈출 작전, 축제
   원작의 그림, 글, 코드는 쓰지 않았고 숫자는 대부분 추정이다(설계\탕탕특공대_정리.md) */
const dayN=()=>{const d=new Date;return Math.floor((d-d.getTimezoneOffset()*6e4)/864e5)},weekN=()=>Math.floor((dayN()+3)/7);

/* ---------- 부품 ---------- t: 2단계, 4단계에서 바뀌는 것 */
const PART={gun:{n:'삼두룡의 총열',t:['탄이 적을 살짝 따라가요','12번째 사격마다 하늘에서 별똥비가 쏟아져요']},rkt:{n:'불새의 탄두',t:['터진 자리가 2초 넘게 불타요','한 번 더 터져요']},arc:{n:'뇌운 코일',t:['맞은 적이 잠깐 멈춰요','번개가 끝난 곳에서 전기가 터져요']},hole:{n:'심해의 흡입구',t:['사라질 때 크게 터져요','블랙홀이 적을 쫓아다녀요']},beam:{n:'태양 렌즈',t:['열선에 쓰러진 적이 터져요','쏘는 동안 가까운 총알을 태워요']},saw:{n:'서리 베어링',t:['톱날이 안팎으로 넘실거려요','4초마다 톱날 8개를 사방으로 던져요']},laser:{n:'여명의 프리즘',t:['레이저가 지나는 총알을 지워요','끝날 때 거대한 빛 구슬을 쏴요']},blade:{n:'월식의 칼자루',t:['베는 순간 총알에 맞지 않아요','5번째 베기가 화면 전체를 베어요']},acid:{n:'연금술사의 유리통',t:['튕긴 자리에 독안개가 피어요','마지막에 여섯 방울로 터져요']},storm:{n:'폭풍 안테나',t:['맞은 적을 뒤로 밀어내요','뒤쪽으로도 쏴요']},frost:{n:'되돌이 용수철',t:['맞힌 뒤 되돌아와 또 때려요','느려진 적에게 피해가 1.8배예요']}};
const PTN=[1,2,3,4],PTO=[4,10,16],ptS=k=>starOf(num(S.pt[k]),PTN),ptI=(k,c='')=>ic('parts',Object.keys(SK).indexOf(k),c),ptMax=()=>PTO.filter(c=>S.ch>=c).length;

/* ---------- 펫 ---------- a: 지원으로 둘 때 별마다 [능력, 값] */
const PET=[{n:'뭉게',k:'아기 고래',t:'12초마다 체력을 회복해 줘요',a:['kitP',.1]},{n:'돌담',k:'방패 거북',t:'피해를 나눠 맞고 가끔 방패를 줘요',a:['dr',.01]},{n:'찰나',k:'시간 여우',t:'체력이 30% 아래면 시간을 멈춰요',a:['cd',.01]},{n:'우박',k:'로켓 병아리',t:'가장 튼튼한 적에게 몸통 박치기를 해요',a:['boss',.04]},{n:'서리별',k:'얼음 용',t:'쓰러지는 순간 한 번 살려 주고 모두 얼려요',a:['hpP',.03]},{n:'그믐',k:'도둑고양이',t:'8초마다 떨어진 것을 모두 물어 와요. 금화도 더 벌어요',a:['gold',.05]}];
const peS=i=>starOf(num(S.pe[i]),PSTAR),petOn=i=>S.pet===i?peS(i)[0]:0;

/* ---------- 수집품 ---------- 세트 4개를 1, 3, 5성까지 모으면 묶음 효과 */
const RL=[['낡은 황동 나침반',['xp',.02]],['접힌 항공 지도',['patrol',.05]],['붉은 비행 일지',['atkP',.012]],['금 간 고글',['crit',.006]],['태엽 병정',['mob',.03]],['멈추지 않는 팽이',['area',.015]],['반쯤 남은 자장가',['kitP',.05]],['양철 비행기',['hpP',.012]],['병에 담은 별',['gold',.04]],['푸른 달토끼',['eva',.005]],['잠든 운석',['boss',.03]],['해와 달의 모빌',['critd',.03]]];
const RLS=[{n:'옛 비행사의 책상',c:'#d99a4a',b:['atkP',[.05,.1,.18]]},{n:'다락방 장난감',c:'#4fb0ff',b:['cd',[.03,.05,.08]]},{n:'밤하늘 진열장',c:'#9a7bff',b:['skd',[.05,.1,.18]]}],RSTAR=[1,1,2,2,3],rlS=i=>starOf(num(S.rl[i]),RSTAR),rlB=j=>{const m=Math.min(...[0,1,2,3].map(i=>rlS(j*4+i)[0]));return m>4?3:m>2?2:m>0?1:0};
function addRl(){const c=RL.map((_,i)=>i).filter(i=>rlS(i)[0]<5),i=pick(c.length?c:[...RL.keys()]),fresh=!S.rl[i];S.rl[i]=num(S.rl[i])+1;return{rl:i,r:fresh?4:3,n:1,fresh}}

/* 성장 더하기 */
function plusStat(b,add){b.pt={};for(const k of S.pq.slice(0,ptMax())){const[t]=ptS(k);if(t){b.pt[k]=t;b.wx[k]=num(b.wx[k])+.15*t}}
 for(let i=0;i<6;i++){const[s]=peS(i);if(!s)continue;b.atkF+=30*s;b.hpF+=250*s;if(S.pa.includes(i))add([PET[i].a[0],PET[i].a[1]*s])}
 if(petOn(1))b.ptg=.04+.02*petOn(1);if(petOn(5))b.gold+=.1+.05*petOn(5);
 RL.forEach((r,i)=>{const[s]=rlS(i);if(s)add([r[1][0],r[1][1]*s])});RLS.forEach((r,j)=>{const l=rlB(j);if(l)add([r.b[0],r.b[1][l-1]])})}

/* 숫자로 안 보이는 특별한 능력도 전투력에 넣는다(시험으로 맞춘 값) */
function plusP(){let o=0,p=1;for(let s=0;s<5;s++){const k=S.eq[s];if(k)o+=gOpts(k).filter(x=>x[2]).length*(isS(k)?.045:.018)}for(const k of S.pq.slice(0,ptMax())){const[t]=ptS(k);p*=t>3?1.1:t>1?1.035:1}return(1+o)*p*(1+(S.pet>=0?.05+.02*petOn(S.pet):0))}

/* ---------- 조건 도전 ---------- */
const CD={fast:['빠른 적','적이 1.3배 빨라요'],hard:['단단한 적','적의 체력과 공격이 30% 늘어요'],dark:['어둠','내 둘레만 보여요'],dry:['마른 하늘','체력을 회복할 수 없어요'],bul:['매서운 총알','총알이 1.35배 빨라요']},condOf=(n,l)=>{const a=Object.keys(CD);return Array.from({length:[1,3,5][l-1]},(_,i)=>a[(n+i*2)%5])},CDR=[{gem:200},{gem:200,core:1,ko:2},{gem:300,core:2,rl:1,kp:1}];

/* ---------- 도전 다섯 가지 ---------- w: 웨이브 시작, s: 시간, b: 보스가 쓰러질 때, h: 위쪽 글 */
const GOAL=()=>320+25*Math.min(8,G.lvl);
const PK={
 mass:{w(n){G.tw=5;for(let i=0;i<3;i++)later(.1+i*1.4,()=>pack(7+G.w*.45));for(let i=0;i<8;i++)later(.2+i*.55,()=>foe(pick(bio().f.slice(0,2)),rnd(24,W-24),-22));if(G.w%5===0)later(2,()=>foe(pick(bio().f.slice(2)),W/2,-40,{elite:1,ty:H*.2}))},
  s(){if(G.wt>=G.tw)nextWave();if(G.kills>=GOAL()){G.done=1.3;say('소탕 완료!','#ffe04a',1.4);wave(9,'lit');sfx('burst')}else if(G.t>=G.lim)end(false)},h:g=>`${g.kills} / ${GOAL()}마리  ${mmss(Math.max(0,g.lim-g.t))}`},
 trio:{w(){G.tw=11;if(G.w===1)later(.8,()=>bossIn(1,0));else pack(5)},s(){if(G.wt>=G.tw)nextWave();if(G.t>=G.lim)end(false)},
  b(e){G.bn=num(G.bn)+1;if(G.bn>2)return false;for(let i=0;i<3;i++)G.q.push({t:'lv',ti:'보스 격파 강화'});IT('kit',e.x,e.y);say('다음 보스!','#ffe04a',1.4);later(1.8,()=>bossIn(1,[0,3,5][G.bn]));return true},h:g=>`보스 ${Math.min(3,num(g.bn)+1)} / 3  ${mmss(Math.max(0,g.lim-g.t))}`},
 twin:{w(){G.tw=11;if(G.w===1)later(.8,()=>{bossIn(1,2,W*.28);bossIn(1,4,W*.72)});else pack(4)},s(dt){if(G.wt>=G.tw)nextWave();if(G.twT>0&&(G.twT-=dt)<=0&&G.boss){const b=bossIn(1,...G.twD);b.h*=.4;say('되살아났어요!','#ff7a5a',1.6)}if(G.t>=G.lim)end(false)},
  b(e,o){if(!o)return false;G.twT=10;G.twD=[e.bi,e.cx];say('10초 안에 나머지도!','#ffe04a',1.8);return true},h:g=>g.twT>0?`되살아나기까지 ${Math.ceil(g.twT)}초`:`쌍둥이 보스 ${mmss(Math.max(0,g.lim-g.t))}`},
 raid:{w(){G.tw=9;if(G.w===1){G.line=0;later(.8,()=>{const e=bossIn(1,weekN()%6);e.raid=1;e.h=e.mx=ehp()*RHP})}else pack(5)},s(){if(G.wt>=G.tw)nextWave();if(G.t>=G.lim)end(true)},h:g=>`${num(g.line)}줄  ${mmss(Math.max(0,g.lim-g.t))}`},
 esc:{w(n){const g=G,r=g.w;g.tw=19;for(let i=0;i<4;i++)later(.3+i*4,()=>pack(n*.3));for(let i=0;i<8;i++)later(1+i*1.9,()=>foe(pick(bio().f.slice(0,2)),rnd(24,W-24),-22));if(r%4===0)later(1,()=>bossIn(r>7?1:0,r>7?5:1));else if(r%2===0)later(3,()=>foe(pick(bio().f.slice(2)),W/2,-40,{elite:1,ty:H*.2}));say(r+'번째 방','#7dffb0',1.3)},
  s(){const g=G;if(!g.boss&&(g.wt>=g.tw||(g.wt>7&&!g.E.length&&!g.EV.length)))escRoom()},h:g=>`${g.w}번째 방  배낭 ${g.bag.length}칸`}};
const RHP=45;
function raidLn(e,over){G.line++;if(G.line>29){e.h=1;if(!G.done){G.done=1.6;say('서른 줄 완파!','#ffe04a',1.6)}return}e.h=e.mx=ehp()*RHP;e.h-=Math.min(e.mx*.3,over);fx('b6',e.x,e.y,150,{l:.4});spark(e.x,e.y,18,380);sfx('merge',1+G.line*.02);G.shake=8;say(G.line+'줄!','#ffe04a',.8);if(G.line%3===0){IT('kit',e.x,e.y);G.q.push({t:'lv',ti:'줄 격파 강화'})}}
/* 탈출 작전은 누구나 같은 능력치로 시작한다 */
function escStat(){const b=stat(),z={};for(const k in b)z[k]=typeof b[k]==='number'?0:{};const P=PW(6)*1.15;return{...z,atkF:0,atk:P*.58/3.5/1.03,hp:Math.round(P*.42/.27),crit:.05,critd:.5,rr:3,wk:{},wx:Object.fromEntries(Object.keys(SK).map(k=>[k,1])),pt:{}}}
const ESL=['gold','b','gem','ko','kg','rb','ka'],escV=(k,r)=>({gold:3000+2000*r,b:40+25*r,gem:30+15*r,ko:1+(r>4?1:0),kg:1+(r>4?1:0),rb:40+25*r,ka:1}[k]||1),escO=['pick','kp','rl','core','ka','kg','ko','gem','rb','b','gold'];
function escRoom(){const g=G,r=g.w;for(const e of g.E)if(!e.dead){e.dead=1;fx('boom',e.x,e.y,e.r*2)}g.E=[];g.EB=[];g.HZ=[];const o=[];const a=[...ESL].sort(()=>R()-.5);for(const k of a.slice(0,2))o.push([k,escV(k,r)]);if(r===4)o.push(['rl',1]);if(r===6)o.push(['kp',1]);g.bag.push(...o);S.ev.esc=Math.max(num(S.ev.esc),r);mode='safe';held=false;sfx('chest');ui.safe(o)}
const escR=b=>{const r={};for(const[k,n]of b)r[k]=num(r[k])+n;return r};
function escGo(i){const g=G;if(i===0)g.hp=Math.min(mhp(),g.hp+mhp()*.45);else if(i===1)g.q.push({t:'lv',ti:'안전 가옥 강화'},{t:'lv',ti:'안전 가옥 강화'});else{g.mhx*=.8;g.hp=Math.min(g.hp,mhp());g.q.push({t:'box'},{t:'lv',ti:'저주 제단 강화'})}$('pick').hidden=true;mode='play';g.p.inv=1.5;nextWave();ask()}
/* 판 끝 보상 */
function plusEnd(g,win,r,o){const L=g.lvl;if(g.cc){o.kind='cond';o.note=`${g.n}장 ${g.cc}단계, 웨이브 ${win?wvN(g.n):g.w} / ${wvN(g.n)}`;if(win){if(num(S.cc[g.n])<g.cc){S.cc[g.n]=g.cc;addR(r,CDR[g.cc-1])}addR(r,{gold:runGold(g.n,15)})}else addR(r,{gold:runGold(g.n,g.w*.5)+g.gold});return}
 if(g.kind==='raid'){const w=raidS(),l=num(g.line);o.note=`깎은 줄 ${l}${l>num(w.best)?', 이번 주 새 기록!':''}`;w.best=Math.max(num(w.best),l);addR(r,{gold:3000+1500*l+g.gold,b:30+10*l});return}
 if(g.kind==='esc'){if(win&&g.w>7&&!g.boss&&g.hp>0&&g.fin8!==0)g.bag.push(['rl',2],['core',2],['kp',1],['ko',2]);let b=g.bag;if(!win&&b.length){b=[[...b].sort((x,y)=>escO.indexOf(x[0])-escO.indexOf(y[0]))[0]];o.note=`${g.w}번째 방에서 쓰러져 배낭에서 하나만 건졌어요`}else if(win)o.note=`${g.w}번째 방까지 갔다가 무사히 돌아왔어요`;S.ev.esc=Math.max(num(S.ev.esc),g.w-(win?0:1));addR(r,escR(b));return}
 const q=1+L*.25;addR(r,win?{mass:{ko:2+(L/3|0),gold:4000*q},trio:{ko:3+(L/3|0),gem:60*q,b:80*q},twin:{ko:2+(L/3|0),kg:2+(L/3|0),gem:60*q}}[g.kind]:{ko:1,gold:2000*q});if(win&&L>=num(S.dl[g.kind]))S.dl[g.kind]=L+1}

/* ---------- 판 안에서 벌어지는 일 ---------- */
function plusIn(){const g=G;g.px=g.p.x-50;g.py=g.p.y+36;g.peT=g.kind==='esc'?1e9:[6,16,0,3,0,5][S.pet]??1e9;g.pet=g.kind==='esc'?-1:petOn(S.pet)?S.pet:-1;g.stop=0;g.oX=g.p.x;g.oY=g.p.y;g.trT=0;g.auT=0;g.clT=0;g.cl=0;g.lvr=0;g.line=0}
const plusAtk=b=>{const g=G;let m=0;if(b.soul)m+=b.soul*Math.min(1,g.soul/100);if(b.lvr&&g.lvr>0)m+=b.lvr;if(b.mvch)m+=b.mvch*g.mc;if(g.mdT>0||g.ghT>0)m+=.5;return m};
function plusKill(e,k){const g=G,b=g.b;if(e.ast)return;g.kl++;if(b.vamp)heal(mhp()*b.vamp,1);if(b.kshd&&g.kl%b.kshd===0){g.sh=Math.min(3,g.sh+1);say('굶주린 방패','#ff8a9a',.6)}if(b.soul){g.soul=Math.min(100,g.soul+1);if(b.soulx&&g.kl%100===0){wave(b.soulx,'poi');sfx('ult')}}if(k==='beam'&&pa('beam',2))blast(e.x,e.y,58,2,'fire')}
function plusHurt(b){G.soul=0;if(b.clone&&!(G.cl>0)){G.cl=6;sfx('crystal')}}
/* 쓰러지는 순간 살려 주는 것들. 판마다 한 번씩 */
function plusSave(b){const g=G;if(g.pet===4&&!g.u4){g.u4=1;g.hp=mhp()*(.2+.08*petOn(4));g.p.inv=2.5;wipe(g.p.x,g.p.y,999);for(const e of g.E)frz(e,3);fx('b1',g.p.x,g.p.y,260,{l:.7});say('서리별이 지켜 줬어요!','#9ff2ff',1.6);sfx('crystal');sfx('heal');return true}
 if(b.mad&&!g.uM){g.uM=1;g.mdT=5;g.hp=1;g.p.inv=5;say('광란!','#ff4b5a',1.4);sfx('ult');return true}
 if(b.ghost&&!g.uG){g.uG=1;g.ghT=b.ghost;g.hp=1;g.p.inv=b.ghost+.2;if(b.revnova)wave(4,'poi');say('아직 끝나지 않았다','#7dffe6',1.6);sfx('holy');return true}return false}
function plusT(dt){const g=G,p=g.p,b=g.b;if(g.lvr>0)g.lvr-=dt;if(g.stop>0)g.stop-=dt;
 if(g.mdT>0&&(g.mdT-=dt)<=0){g.hp=Math.max(g.hp,mhp()*b.mad);sfx('heal')}
 if(g.ghT>0&&!g.done&&(g.ghT-=dt)<=0){if(g.hp>mhp()*.5)say('되살아났어요!','#7dffb0');else{g.hp=0;mode='dead';sfx('lose');ui.dead();return}}
 const mv=Math.hypot(p.x-g.oX,p.y-g.oY);g.oX=p.x;g.oY=p.y;if(b.mvch)g.mc=clamp(g.mc+(mv>.4?mv*.0035:-dt*.3),0,1);
 if(b.trail&&mv>.4&&(g.trT-=dt)<=0&&g.ZO.length<16){g.trT=.2;g.ZO.push({fire:1,x:p.x,y:p.y+26,r:36,t:0,l:1.8,m:b.trail,el:'poi'})}
 if(b.aura&&(g.auT-=dt)<=0){g.auT=.2;for(const e of[...g.E])if(d2(e,p)<(120+e.r)**2)hit(e,b.aura*2,'phy',1)}
 if(g.cl>0){g.cl-=dt;if((g.clT-=dt)<=0){g.clT=.22;P('gun',{x:W-p.x,m:b.clone,v:700,z:28,r:9})}}
 /* 펫 */
 if(g.pet<0)return;const s=petOn(g.pet);if(g.ram){const e=g.ram;g.px+=(e.x-g.px)*Math.min(1,dt*14);g.py+=(e.y-g.py)*Math.min(1,dt*14);if(e.dead||Math.hypot(e.x-g.px,e.y-g.py)<e.r+14){if(!e.dead){hit(e,7*(1+.3*s),'phy');blast(g.px,g.py,64,2,'phy');sfx('blast');g.shake=Math.max(g.shake,3)}g.ram=null}}else{g.px+=(p.x+(p.x<90?52:-52)-g.px)*Math.min(1,dt*5);g.py+=(p.y+34-g.py)*Math.min(1,dt*5)}
 if((g.peT-=dt)>0)return;const say1=()=>{g.peA=.5};
 if(g.pet===0){g.peT=12;heal(mhp()*(.05+.012*s));fx('b6',p.x,p.y,70,{l:.3});sfx('heal');say1()}
 else if(g.pet===1){g.peT=32-2*s;g.sh=Math.min(2,g.sh+1);sfx('card');say1()}
 else if(g.pet===2){if(g.hp<mhp()*.3&&g.hp>0){g.peT=45-3*s;g.stop=3+.4*s;say('시간아 멈춰라!','#ffcf24',1.4);sfx('holy');fx('b6',p.x,p.y,H,{l:.6});say1()}else g.peT=.2}
 else if(g.pet===3){const e=[...g.E].filter(e=>e.y>0).sort((a,b)=>b.h-a.h)[0];if(e){g.peT=5;g.ram=e;sfx('rocket')}else g.peT=.4}
 else if(g.pet===5){g.peT=8;let n=0;for(const i of g.IT)if(i.k!=='box'){i.m=1;i.t=Math.max(i.t,.4);n++}if(n){sfx('flip');say1()}}
 else g.peT=1e9}
function plusDraw(g){const p=g.p,now=g.t;if(g.peA>0)g.peA-=.016;if(g.pet>=0)spr('pets',g.pet,g.px,g.py+Math.sin(now*4)*3,46*(1+Math.max(0,num(g.peA))*.6),g.ram?now*18:0);if(g.cl>0){cx.globalAlpha=.55;drawShip(W-p.x,p.y,-p.tilt,70,.55);cx.globalAlpha=1}
 if(g.stop>0){cx.fillStyle='#ffcf2422';cx.fillRect(0,0,W,H)}if(g.ghT>0||g.mdT>0){const q=g.ghT>0;cx.globalAlpha=.6;spr('fx',14,p.x,p.y,130+Math.sin(now*14)*14,-now*4);cx.globalAlpha=1;txt((q?'유령 ':'광란 ')+Math.ceil(q?g.ghT:g.mdT),p.x,p.y-58,18,q?'#7dffe6':'#ff6a7a')}
 if(g.b.soul&&g.soul>0)txt('영혼 '+g.soul,W-10,106,14,'#7dffe6','right');if(g.b.mvch&&g.mc>.05)bar(p.x-24,p.y+55,48,4,g.mc,'#20c9b0')}

/* ---------- 화면: 부품, 펫, 수집품 ---------- */
function partTab(){if(S.ch<OPEN.prt)return`<p class="hp">${lock('',OPEN.prt)}</p>`;const m=ptMax();return`<p class="hp">부품 하나가 스킬 하나를 바꿔요. 단계마다 그 스킬 피해 +15%. 부품 상자에서 나와요.</p><div class="mts">${PTO.map((c,i)=>S.ch<c?`<div class="mt no">${c}장</div>`:S.pq[i]?`<button class="mt" data-a="ptO:${S.pq[i]}">${ptI(S.pq[i])}<small>빼기</small></button>`:'<div class="mt no">빈칸</div>').join('')}</div><div class="cds">${Object.keys(PART).map(k=>{const[t,n,q]=ptS(k),on=S.pq.slice(0,m).includes(k);return`<button class="cd prt${t?'':' no'}${on?' on':''}" data-a="ptO:${k}" style="--c:${EL[SK[k].el][1]}">${ptI(k)}${t?skIc(k,'mk'):''}<b>${PART[k].n}</b><small>${SK[k].n} ${t?t+'단계':''}</small>${PART[k].t.map((x,i)=>`<small class="pt2${t>=i*2+2?' on':''}">${i*2+2}단계: ${x}</small>`).join('')}${t&&q?pgb(n,q,`${n} / ${q}`):''}</button>`}).join('')}</div>`}
function petTab(){if(S.ch<OPEN.egg)return`<p class="hp">${lock('',OPEN.egg)}</p>`;return`<p class="hp">한 마리가 함께 날고, 두 마리는 뒤에서 힘을 보태요. 가진 펫마다 공격력과 체력도 올라요.</p><div class="cds">${PET.map((p,i)=>{const[s,n,q]=peS(i);return`<div class="cd${s?'':' no'}${S.pet===i&&s?' on':''}" style="--c:#7ad86a">${ic('pets',i)}<b>${p.n}</b><small>${p.k}</small>${stT(s)}<small>${p.t}</small><small class="pt2 on">지원: ${OPT[p.a[0]](+(p.a[1]*Math.max(1,s)).toFixed(3))}</small>${s&&q?pgb(n,q,`${n} / ${q}`):''}${s?`<div class="two">${btn('peA:'+i,S.pet===i?'함께 비행':'출전','sm',S.pet===i)}${btn('peS:'+i,S.pa.includes(i)?'지원 중':'지원','sm '+(S.pa.includes(i)?'on':''),S.pet===i)}</div>`:''}</div>`}).join('')}</div>`}
Object.assign(M,{
 relic(){modal('수집품',`<p class="hp">탈출 작전, 대보스, 조건 도전, 축제에서 얻어요. 네 개를 모두 1성, 3성, 5성으로 모으면 묶음 효과가 커져요.</p>${RLS.map((z,j)=>{const l=rlB(j),f=OPT[z.b[0]];return`<div class="shf" style="--c:${z.c}"><h3>${z.n}</h3><div class="rl4">${[0,1,2,3].map(i=>{const x=j*4+i,[s,n,q]=rlS(x);return`<div class="${s?'':'no'}">${ic('keeps',x)}<b>${s?RL[x][0]:'???'}</b>${stT(s)}<small>${s?OPT[RL[x][1][0]](+(RL[x][1][1]*s).toFixed(3)):'아직 없어요'}</small>${s&&q?`<small>${n} / ${q}</small>`:''}</div>`}).join('')}</div><p class="bnd">${z.b[1].map((v,i)=>`<span class="${l>i?'on':''}">${[1,3,5][i]}성 ${f(v)}</span>`).join('')}</p></div>`}).join('')}`)},
 cond(n){n=+n;const c=num(S.cc[n]);modal(n+'장 조건 도전',`<p class="hp">이미 깬 장을 어려운 조건으로 다시 깨요. 짧은 판이고 부활이 없어요. 첫 승리마다 큰 보상!</p><div class="nv">${btn('cond:'+(n-1),'◀','sq',n<2)}<b>${n}장 ${BIO[(n-1)%6].n}</b>${btn('cond:'+(n+1),'▶','sq',n>=S.ch)}</div>${[1,2,3].map(l=>`<div class="du cdn" style="--c:${['#3f9dff','#a75cff','#ff4b3a'][l-1]}">${ic('chest',[0,1,4][l-1])}<div><b>${l}단계</b><p>${condOf(n,l).map(k=>CD[k][0]).join(', ')}</p><div class="rw">${c<l?rws(CDR[l-1]):'<span>보상 받음</span>'}</div></div>${btn(`cdG:${n}:${l}`,c>=l?'다시':'도전','yel sm',c<l-1)}</div>`).join('')}<div class="sec">${Object.values(CD).map(x=>`<p class="hp"><b>${x[0]}</b>: ${x[1]}</p>`).join('')}</div>`)},
 raid(){const w=raidS(),b=num(w.best),u=num(S.day.d.raid),i=weekN()%6;modal('주간 대보스',`<div class="rdb"><s class="ry"></s>${ic('bosses',i)}<h3>${BOSS[i].n}</h3></div><p class="hp">2분 동안 깎은 줄 수를 재요. 월요일마다 보스와 기록이 바뀌어요.<br>약점 ${elT(BIO[weekN()%6].w)} 내성 ${elT(BIO[weekN()%6].x)}</p>${pgb(b,30,`이번 주 최고 ${b} / 30줄`)}${btn(u>=2?'rdR':'duG:raid',u>=2?'오늘 횟수 채우기':`도전 <small>오늘 ${2-u}번 남음</small>`,(u>=2?'grn':'yel')+' wide')}<h3>줄 보상</h3>${RDR.map(([n,r],j)=>row(n+'줄','',r,'rdG:'+j,b>=n,w.g[j])).join('')}`)},
 fest(t){festV(t===undefined?num(ui.ft):+t)}});
const RDR=[[1,{gem:100,ko:2}],[3,{ka:2,kg:2}],[6,{gem:200,rl:1}],[9,{ko:4,kp:1}],[13,{rl:2,core:2}],[17,{kp:2,gem:400}],[22,{rl:3,kg:5}],[30,{pick:4,kp:5}]],raidS=()=>{if(S.wb.w!==weekN())S.wb={w:weekN(),best:0,g:{}};return S.wb},redRaid=()=>RDR.some(([n],j)=>num(raidS().best)>=n&&!S.wb.g[j]);
/* 안전 가옥 */
ui.safe=o=>{const g=G,T=([k,n])=>k==='rl'?`<span>${ic('keeps',0,'s')}수집품 ${n}</span>`:rws({[k]:n});pk.className='ov safe';const c=[['#43c94f','쉬어 가기','체력 45% 회복',ic('items',5)],['#3f9dff','무기 손질','강화 카드 2번',ic('parts',11)],['#a75cff','저주 제단','보급 상자와 강화 1번, 대신 최대 체력 -20%',ic('chest',2)]];
 pk.innerHTML=`<h2>${g.w}번째 안전 가옥</h2><div class="bag"><b>새로 챙긴 것</b><div class="rw big">${o.map(T).join('')}</div><b>배낭</b><div class="rw">${rws(escR(g.bag))}</div><small>체력 ${Math.ceil(g.hp/mhp()*100)}%. 쓰러지면 가장 귀한 것 하나만 남아요.</small></div><h3>더 깊이 가기</h3><div class="cdsx">${c.map((x,i)=>`<button class="cdx" data-a="esG:${i}" style="--c:${x[0]}"><h4>${x[1]}</h4><div class="art">${x[3]}</div><p>${x[2]}</p></button>`).join('')}</div>${btn('esB','모두 챙겨 돌아가기','yel wide')}`;pk.hidden=false;ui.pt0=performance.now()};

/* ---------- 축제: 놀이 세 가지 ---------- 여섯 날마다 주인공 놀이가 바뀌고, 그 놀이는 동전이 두 배 */
const FS=[['풍선 다트',5],['땅속 보물',6],['주사위 길',8]],EVQ=[['login','접속하기',1,5],['run','출격 1번',1,3],['kill','적 300마리 잡기',300,3],['dun','도전 1번',1,3],['box','상자 열기 3번',3,3],['enh','장비 강화 5번',5,3],['patrol','순찰 보상 받기',1,2]];
const EVM=[[10,{ke:3}],[30,{ko:3}],[60,{kg:3,gem:200}],[100,{rl:2}],[150,{kp:2}],[220,{rl:2,core:3}],[300,{pick:4}]],EVS=[[{ke:2},20,10],[{ka:1},45,10],[{ko:1},50,10],[{kg:1},50,10],[{core:1},80,5],[{rl:1},110,10],[{kp:1},180,5],[{pick:4},1200,2]];
const fId=()=>Math.floor(dayN()/6),fMain=()=>fId()%3,fLeft=()=>6-dayN()%6;
const newD=()=>({o:Array(12).fill(1),m:Array(7).fill(1),a:R()*12|0,b:R()*7|0}),newG=()=>{const f=Array(25).fill(0),p=[...f.keys()].sort(()=>R()-.5);[4,2,2,3,3,5,5,1,1,1,1,1,1].forEach((v,i)=>f[p[i]]=v);return f};
function evF(){const e=S.ev;if(e.id!==fId()){e.id=fId();e.c=0;e.g={};e.s={}}e.g=e.g||{};e.s=e.s||{};e.dt=e.dt||{...newD(),n:0};e.dg=e.dg||{f:newG(),d:1};e.dc=e.dc||{p:0,l:0};return e}
const redFest=()=>{if(S.ch<OPEN.fest)return false;const e=evF();return EVQ.some((q,i)=>num(S.day.c[q[0]])>=q[2]&&!S.day.g['e'+i])||EVM.some(([n],i)=>num(e.c)>=n&&!e.g[i])};
const zz=ms=>new Promise(r=>setTimeout(r,ms)),evOn=()=>!!$('evb');
const evHd=()=>{const e=evF(),x=$('evt');if(!x)return;const nx=EVM.find(([n],i)=>!e.g[i]);x.innerHTML=`<span>${cu('tk','')}<b>${big(have('tk'))}</b></span><button class="bt grn sm" data-a="evT">표 10장 받기</button><span>${cu('tc','')}<b>${big(have('tc'))}</b></span>`;$('evm').innerHTML=nx?pgb(Math.min(e.c,nx[0]),nx[0],e.c>=nx[0]?'임무 칸에서 놀이 보상을 받으세요!':`놀이 ${e.c} / ${nx[0]}번`):''};
function evPay(n=1){if(have('tk')<n){toast('표가 모자라요. 위의 단추로 무료로 받을 수 있어요');return false}S.cur.tk-=n;evF().c=num(S.ev.c)+1;return true}
/* 동전을 얻고 그 자리에 숫자를 띄운다 */
function evWin(n,x=50,y=50,t){n*=fMain()===ui.ft?2:1;S.cur.tc=have('tc')+n;evPop(t||'+'+n,x,y);return n}
const evPop=(t,x,y)=>{const b=$('evb');if(!b)return;const e=document.createElement('b');e.className='evp';e.style.cssText=`left:${x}%;top:${y}%`;e.textContent=t;b.append(e);setTimeout(()=>e.remove(),800)},evBst=(n,c,d,x,y)=>{const b=$('evb');if(!b)return;const e=document.createElement('div');e.style.cssText=`position:absolute;left:${x}%;top:${y}%;z-index:6`;e.innerHTML=burst(n,c,d);b.append(e);setTimeout(()=>e.remove(),1100)},evShk=()=>{const b=$('evb');if(!b)return;b.classList.remove('sk');void b.offsetWidth;b.classList.add('sk')};
const evBox=r=>{const o=give(r);toast('덤: '+o.map(x=>itN(x)+(x.n>1?' '+x.n:'')).join(', '));sfx('chest')};
function festV(t){ui.ft=t;today();const e=evF(),tabs=[...FS.map(f=>f[0]),'임무','교환소'];
 const H1=`<div class="chips c5">${tabs.map((n,i)=>btn('fest:'+i,n+(i===fMain()?'<small>동전 2배</small>':''),i===t?'on':'')).join('')}</div>`;
 if(t===3){modal('구름 축제',H1+`<p class="hp">임무는 날마다 새로 생겨요.</p>`+EVQ.map(([k,n,m,r],i)=>row(n,pgb(Math.min(m,num(S.day.c[k])),m),{tk:r},'evQ:'+i,num(S.day.c[k])>=m,S.day.g['e'+i])).join('')+`<h3>놀이 횟수 보상</h3>`+EVM.map(([n,r],i)=>row(n+'번',pgb(Math.min(n,num(e.c)),n),r,'evG:'+i,num(e.c)>=n,e.g[i])).join(''));return}
 if(t===4){modal('구름 축제',H1+`<p class="hp">가진 구름 동전 ${cu('tc')}<b>${big(have('tc'))}</b>. ${fLeft()}일 뒤에 물건이 새로 채워져요.</p><div class="dsg">${EVS.map(([r,c,m],i)=>{const u=num(e.s[i]),[k,n]=Object.entries(r)[0],no=u>=m;return`<button class="ds${no?' gotd':''}" data-a="evB:${i}"${no?' disabled':''}><b>${k==='pick'?'S급 영웅 장비':k==='rl'?'수집품':CUR[k][0]}</b>${k==='pick'?gIc(6,2):k==='rl'?ic('keeps',8):cu(k,'')}<em>x${k==='pick'?1:n}</em><small>${m-u}개 남음</small><span>${cst('tc',c)}</span></button>`}).join('')}</div>`);return}
 modal('구름 축제',H1+`<div class="evt" id="evt"></div><div id="evm"></div><div class="evb v${t}" id="evb">${[dartV,digV,diceV][t]()}</div>${t<2?`<div class="two">${btn('evP:1',['다트 던지기','','' ][t]||'칸을 눌러 파기','yel',t===1)}${btn('evP:10',['10번 던지기','10번 파기'][t],'org')}</div>`:`<div class="two">${btn('evP:1','굴리기','yel')}${btn('evP:10','10번 굴리기','org')}</div><p class="hp">표 3장이면 원하는 눈을 골라요</p><div class="d6">${[1,2,3,4,5,6].map(i=>btn('evD:'+i,i,'sm')).join('')}</div>`}`);evHd();if(t===0)dartSpin()}
/* 풍선 다트: 도는 고리 사이로 가운데를 노린다 */
const dartV=()=>{const d=evF().dt,B=(r,n,a,i,s)=>r[i]?`<i class="bln" data-i="${i}" style="transform:rotate(${i*360/n}deg) translateY(-${s}px)">${ic('evx',i===a?4:2+i%2)}${i===a?'<em>★</em>':''}</i>`:'';return`<div class="rg" id="rg0">${d.o.map((_,i)=>B(d.o,12,d.a,i,118)).join('')}</div><div class="rg" id="rg1">${d.m.map((_,i)=>B(d.m,7,d.b,i,68)).join('')}</div><div class="ctr">${ic('evx',9)}</div><i class="drt" id="drt">${ic('evx',5)}</i><p class="evn">${num(d.n)+1}번째 판. 별 풍선을 맞히면 고리가 통째로 터져요</p>`};
function dartSpin(){const t0=performance.now(),f=t=>{const a=$('rg0'),b=$('rg1');if(!a||!b||mode!=='home')return;ui.da=[(t-t0)/1000*52%360,-(t-t0)/1000*78%360];a.style.transform=`rotate(${ui.da[0]}deg)`;b.style.transform=`rotate(${ui.da[1]}deg)`;requestAnimationFrame(f)};ui.da=[0,0];requestAnimationFrame(f)}
const dartAt=(r,n,A,w)=>{let b=-1,m=w;r.forEach((v,i)=>{if(!v)return;const q=Math.abs(((i*360/n+A-180)%360+540)%360-180);if(q<m){m=q;b=i}});return b};
function dartHit(){const d=S.ev.dt,pop=(j,i)=>{const e=$('rg'+j)?.querySelector(`[data-i="${i}"]`);if(e){e.classList.add('pp');setTimeout(()=>e.remove(),240)}},ring=(j,r,i,a,y)=>{if(i===a){let n=0;r.forEach((v,x)=>{if(v){r[x]=0;n++;setTimeout(()=>{pop(j,x);sfx('pop',1+n*.05)},x*35)}});evWin(n*5,50,y);evBst(26,'#ffcf24',130,50,50);evShk();sfx('epic')}else{r[i]=0;pop(j,i);sfx('pop',1+R()*.4);evWin(j?7:5,50,y);evBst(10,j?'#4fa8ff':'#ff5a4a',50,50,y)}};
 const o=dartAt(d.o,12,ui.da[0],13);if(o>=0){ring(0,d.o,o,d.a,84);return}const m=dartAt(d.m,7,ui.da[1],17);if(m>=0){ring(1,d.m,m,d.b,70);return}
 d.n=num(d.n)+1;evWin(45,50,42);evBst(44,'#ffcf24',190,50,50);evShk();sfx('burst');sfx('win');if(d.n%3===0)evBox(d.n%6?{ko:1}:{kg:1});Object.assign(d,newD());return 1}
async function dartGo(n){for(let i=0;i<n&&evOn();i++){if(!evPay())break;evHd();const e=$('drt');e.classList.remove('fl');void e.offsetWidth;e.classList.add('fl');sfx('flip',1.2);await zz(n>1?130:210);if(!evOn())break;if(dartHit()){await zz(650);if(!evOn())break;$('evb').innerHTML=dartV()}evHd();await zz(n>1?60:120)}}
/* 땅속 보물: 25칸 가운데 사다리를 찾으면 더 깊이 */
const DG=[['흙',''],['동전',1],['보물 상자',9],['다이너마이트',7],['사다리',0],['보석',2]],dgI=v=>v===1?cu('tc',''):v===2?ic('evx',9):v===3?ic('evx',7):v===4?'<b class="ldr">▼</b>':v===5?cu('gem',''):'',digV=()=>{const d=evF().dg;return`<p class="evn">지하 ${d.d*3}m</p><div class="dgg" style="--h:${(d.d-1)*23%360}">${d.f.map((v,i)=>v>9?`<div class="dgc op">${dgI(v-10)}</div>`:`<button class="dgc" data-a="evC:${i}"></button>`).join('')}</div>${d.f.includes(14)?btn('evN','사다리로 내려가기','grn wide'):''}`};
function digOpen(i,free){const d=S.ev.dg,v=d.f[i];if(v>9)return;d.f[i]=v+10;const c=$('evb')?.querySelectorAll('.dgc')[i],x=10+(i%5)*20,y=18+(i/5|0)*16;if(c){const e=document.createElement('div');e.className='dgc op in';e.innerHTML=dgI(v);c.replaceWith(e)}evBst(8,'#a8703a',46,x,y);if(!free)sfx('hit',.6);
 if(v===0)evWin(2,x,y);else if(v===1){evWin(9,x,y);sfx('coin')}else if(v===2){const q=R();evWin(14,x,y);evBst(24,'#ffcf24',90,x,y);if(q<.12)evBox({rl:1});else if(q<.4)evBox({ko:1});else if(q<.65)evBox({kg:1});else{give({gold:5000+1000*d.d});sfx('chest')}}
 else if(v===5){give({gem:15+Math.min(60,d.d*3)});evPop('보석!',x,y);sfx('gem')}else if(v===4){evWin(12+Math.min(40,d.d*2),x,y);evBst(20,'#5dff7a',90,x,y);sfx('holy')}
 else if(v===3){evShk();evBst(34,'#ff6a2b',140,x,y);sfx('boom');const X=i%5,Y=i/5|0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const p=X+a,q=Y+b;if((a||b)&&p>=0&&p<5&&q>=0&&q<5)digOpen(q*5+p,1)}}}
function digNext(){const d=S.ev.dg;d.d++;d.f=newG();if(d.d%5===0)evBox(d.d%10?{ke:3,gem:60}:{rl:1,ka:1});sfx('slam')}
const digRe=()=>{const b=$('evb');if(b)b.innerHTML=digV()};
async function digGo(n){for(let i=0;i<n&&evOn();i++){const d=S.ev.dg;if(d.f.includes(14)){digNext();digRe();await zz(260);if(!evOn())break}if(!evPay())break;const c=[...S.ev.dg.f.keys()].filter(i=>S.ev.dg.f[i]<10);digOpen(pick(c));evHd();await zz(150)}await zz(260);digRe()}
/* 주사위 길: 스무 칸을 돈다. s 출발, 숫자 동전, g 보석, t 기차(다음 네 칸 모두), x 두 배, k 부품, e 알, r 수집품, b 폭탄 */
const DCT=['s',10,15,'g',10,'t',20,10,'k',15,'x',10,20,'g',15,'t',10,'e',25,'r'],dcP=i=>i<6?[i,0]:i<10?[5,i-5]:i<16?[15-i,5]:[0,20-i],dcI=v=>v==='s'?ic('evx',12):v==='g'?cu('gem',''):v==='t'?'<b>기차</b>':v==='x'?'<b>3배</b>':v==='k'?ic('parts',11):v==='e'?ic('evx',10):v==='r'?ic('keeps',8):`${cu('tc','')}<em>${v}</em>`,diceV=()=>{const d=evF().dc;return`<div class="dcg">${DCT.map((v,i)=>{const[x,y]=dcP(i);return`<div class="dct${typeof v==='string'?' sp':''}${i===d.p?' me':''}" style="grid-area:${y+1}/${x+1}">${dcI(v)}</div>`}).join('')}<div class="dcm"><div class="die" id="die">${ic('evx',8)}<b>${d.v||'?'}</b></div><small id="dcl">${num(d.l)}바퀴</small></div><div class="paw" id="paw" style="--x:${dcP(d.p)[0]};--y:${dcP(d.p)[1]}">${S.pet>=0?ic('pets',S.pet):ic('heads',S.pilot)}</div></div>`};
function dcGet(i,m=1){const v=DCT[i],[x,y]=dcP(i),X=8+x*17,Y=8+y*17;if(typeof v==='number'){evWin(v*m,X,Y);sfx('coin')}else if(v==='g'){give({gem:40*m});evPop('보석 '+40*m,X,Y);sfx('gem')}else if(v==='k'||v==='e'||v==='r'){if(v==='r'&&R()<.5){evWin(40*m,X,Y)}else evBox({[v==='k'?'ko':v==='e'?'kg':'rl']:1});evBst(20,'#ffcf24',80,X,Y)}else if(v==='s'){evWin(30*m,X,Y)}}
async function dcRoll(v,fast){const d=S.ev.dc,die=$('die');if(!die)return;v=v||1+(R()*6|0);d.v=v;die.classList.add('ro');sfx('crank');for(let i=0;i<(fast?4:9);i++){die.querySelector('b').textContent=1+(R()*6|0);await zz(fast?30:55)}if(!evOn())return;die.classList.remove('ro');die.classList.add('hit');die.querySelector('b').textContent=v;sfx('slam',1.5);await zz(fast?60:200);die.classList.remove('hit');
 const T=[...document.querySelectorAll('.dct')],go=()=>{const p=$('paw');if(!p)return;const[x,y]=dcP(d.p);p.style.setProperty('--x',x);p.style.setProperty('--y',y);T.forEach((e,i)=>e.classList.toggle('me',i===d.p))};
 for(let i=0;i<v;i++){d.p=(d.p+1)%20;if(!d.p){d.l=num(d.l)+1;const q=$('dcl');if(q)q.textContent=d.l+'바퀴';evWin(30,8,8);sfx('win');if(d.l%3===0)evBox(d.l%6?{ke:3}:{ka:1})}go();sfx('tap',1+i*.08);await zz(fast?45:130)}
 const k=DCT[d.p];if(k==='t'){sfx('rocket');evPop('기차 출발!',50,40);for(let i=1;i<5;i++){const q=(d.p+i)%20;T[q]?.classList.add('tr2');dcGet(q);await zz(fast?70:170)}setTimeout(()=>T.forEach(e=>e.classList.remove('tr2')),300)}
 else if(k==='x'){d.x=1;evPop('다음 칸 3배!',50,40);evBst(26,'#a75cff',110,50,50);sfx('epic')}else if(k!=='s'){dcGet(d.p,d.x?3:1);if(d.x){evShk();sfx('legend');d.x=0}}evHd();await zz(fast?60:160)}
const evRun=async f=>{if(ui.evb)return;ui.evb=1;try{await f()}finally{ui.evb=0;save()}};

/* ---------- 누른 일 ---------- */
Object.assign(ACT,{
 ptO(k){if(!ptS(k)[0]){toast('부품 상자에서 나와요');return}const i=S.pq.indexOf(k);if(i>=0)S.pq.splice(i,1);else{if(S.pq.length>=ptMax())S.pq.shift();S.pq.push(k)}sfx('mech');save();render()},
 peA(i){i=+i;S.pet=i;S.pa=S.pa.filter(x=>x!==i);sfx('heal');save();render()},peS(i){i=+i;const j=S.pa.indexOf(i);if(j>=0)S.pa.splice(j,1);else{if(S.pa.length>1)S.pa.shift();S.pa.push(i)}sfx('tap');save();render()},
 cdG(n,l){play(()=>start(+n,'ch',0,+l))},rdR(){S.day.d.raid=0;save();re(M.raid)},rdG(j){const w=raidS();if(w.g[j]||num(w.best)<RDR[j][0])return;w.g[j]=1;const o=give(RDR[j][1]);save();ui.re=M.raid;gotBox(o,'대보스 보상')},
 esG(i){if(mode!=='safe'||performance.now()-ui.pt0<350)return;sfx('card');escGo(+i)},esB(){if(mode!=='safe'||performance.now()-ui.pt0<350)return;pk.hidden=true;mode='play';end(true)},
 psN(){if(passL()<30)return;ACT.psG();S.pz={n:num(S.pz.n)+1,b:passP()};S.pg=0;sfx('legend');save()},
 evT(){S.cur.tk=have('tk')+10;sfx('coin');save();evHd()},evP(n){n=+n;evRun(()=>[dartGo,digGo,async n=>{for(let i=0;i<n&&evOn();i++){if(!evPay())break;evHd();await dcRoll(0,n>1)}}][ui.ft](n))},
 evC(i){evRun(async()=>{if(!evPay())return;digOpen(+i);evHd();await zz(120);if(S.ev.dg.f.includes(14)&&!$('evb')?.querySelector('[data-a=evN]')){await zz(350);digRe()}})},evN(){evRun(async()=>{digNext();digRe();evHd()})},evD(v){evRun(async()=>{if(have('tk')<3){toast('표가 3장 있어야 해요');return}S.cur.tk-=2;if(evPay()){evHd();await dcRoll(+v)}})},
 evQ(i){const[k,,m,r]=EVQ[i];if(num(S.day.c[k])<m||S.day.g['e'+i])return;S.day.g['e'+i]=1;give({tk:r});sfx('coin');toast('축제 표 +'+r);save();re(()=>M.fest(3))},evG(i){const e=evF();if(e.g[i]||num(e.c)<EVM[i][0])return;e.g[i]=1;const o=give(EVM[i][1]);save();ui.re=()=>M.fest(3);gotBox(o,'축제 보상')},
 evB(i){const e=evF(),[r,c,m]=EVS[i];if(num(e.s[i])>=m)return;if(!pay({tc:c})){toast('구름 동전이 모자라요');return}e.s[i]=num(e.s[i])+1;const o=give(r);save();ui.re=()=>M.fest(4);gotBox(o,'교환소')}});
for(const k of['relic','cond','raid','fest'])ACT[k]=(...a)=>{if(ui.evb)return;ui.back=null;sfx('tap');re(()=>M[k](...a))};
/* 예전 기록에 없던 칸을 채운다 */
function plusInit(){if(!Array.isArray(S.pq))S.pq=[];if(!Array.isArray(S.pa))S.pa=[];evF();raidS()}
