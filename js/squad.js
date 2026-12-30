/* 7판 둘째 묶음의 규칙: 무기 편성, 특성, S급 능력, 확정 3단계, 기간 한정 상자, 일일 상점, 웨이브 기록, 승급, 계정 레벨, 계절.
   화면은 squadui.js에 있다. */

/* ---------- 무기 편성: 무기 3칸, 무기마다 스킬 3칸, 편성 3벌 ---------- */
const SQS=[0,3,8],SKT=['연구 3단계','연구 7단계','각성 2단계'],sqN=()=>SQS.filter(s=>S.stage>=s).length,skN=k=>(WL(k)>=3?1:0)+(WL(k)>=7?1:0)+(num(S.wa[k])>1?1:0);
const pW=()=>PLANES[S.plane].w,sqC=()=>S.fq[S.fi]||(S.fq[S.fi]={w:['','',''],b:{}}),sqOk=k=>!!WEAP[k]&&(isOpen(k)||k===pW());
/* 실제로 들고 나가는 무기. 하나도 안 골랐으면 비행기의 전용 무기 */
const sqW=()=>{const a=sqC().w.slice(0,sqN()).filter((k,i,l)=>sqOk(k)&&l.indexOf(k)===i);return a.length?a:[pW()]};
const sqB=k=>(sqC().b[k]||[]).slice(0,skN(k)).map(b=>WEAP[k].br[b]?b:'');
function sqSet(i,k){const w=sqC().w,j=k?w.indexOf(k):-1;if(j>=0&&j!==i)w[j]=w[i]||'';w[i]=k}
function sqSkill(k,i,b){const P=sqC(),a=P.b[k]=[0,1,2].map(n=>P.b[k]?.[n]||''),j=b?a.indexOf(b):-1;if(j>=0&&j!==i)a[j]=a[i];a[i]=b}
const sqP=k=>(1+.08*WL(k))*(1+.2*num(S.wa[k]))*(1+.1*num(S.sn[k]))*(1+dxW(k))*(k===pW()?1.15:1)*(GW.includes(k)?1.25:1);
/* 추천: 센 무기부터 고르되 속성이 겹치지 않게 */
function sqAuto(){const a=[],L=Object.keys(WEAP).filter(sqOk).sort((x,y)=>sqP(y)-sqP(x));while(a.length<sqN()&&L.length){const e=a.map(k=>WEAP[k].el),i=Math.max(0,L.findIndex(k=>!e.includes(WEAP[k].el)));a.push(L.splice(i,1)[0])}sqC().w=[0,1,2].map(i=>a[i]||'');for(const k of a)for(let i=0;i<skN(k);i++)if(!sqB(k)[i]){const b=Object.keys(WEAP[k].br).find(b=>!sqB(k).includes(b));if(b)sqSkill(k,i,b)}}
const sqEmp=()=>{const w=sqC().w;let n=0;for(let i=0;i<sqN();i++)if(!sqOk(w[i]))n++;for(const k of sqW())n+=sqB(k).filter(b=>!b).length+Math.max(0,skN(k)-sqB(k).length);return n};
/* 무기 연구: 단계마다 열리는 효과. 모든 무기의 연구 단계 합계만큼 전체 공격력과 체력도 오른다 */
const wAf=(k,a)=>WEAP[k].af.includes(a)?a:'dmg',WMS=[[3,()=>'첫째 스킬 칸'],[5,()=>'강화 1번을 갖고 시작'],[6,()=>'정예와 보스 피해 +20%'],[7,()=>'둘째 스킬 칸'],[10,()=>'치명타 확률 +8%'],[12,k=>(wAf(k,'rate')==='rate'?'발사 속도':'피해')+' +12%'],[15,()=>'피해 +25%'],[18,k=>(wAf(k,'area')==='area'?'범위':'피해')+' +15%'],[20,()=>'희귀 강화 1번을 더 갖고 시작']],wTot=()=>sum(Object.keys(WEAP).map(WL)),WTA=.0015,WTH=1;
function wMile(k,w){const l=WL(k);if(l>=6)w.bs*=1.2;if(l>=10)w.crit+=.08;if(l>=12)w[wAf(k,'rate')]*=1.12;if(l>=15)w.dmg*=1.25;if(l>=18)w[wAf(k,'area')]*=1.15;if(l>=20)put(w,rndAf(k,1))}
/* 시작 무기가 늘어난 만큼 적도 조금 튼튼해진다 */
const sqH=s=>1+.3*clamp((s-2)/2,0,1)+.3*clamp((s-7)/4,0,1);

/* ---------- 특성: 금화로 무작위 특성을 깨우고, 여덟 번마다 코어를 얻는다 ---------- */
const TRA=[['t0','전쟁의 북소리','atk',.015,['weapons',5]],['t1','거인의 심장','hp',6,['items',5]],['t2','굶주린 칼날','crit',.005,['weapons',12]],['t3','질풍의 맹세','rate',.006,['modules',1]],['t4','용 사냥꾼의 낙인','boss',.02,['meta',8]],['t5','거짓을 꿰뚫는 눈','weak',.02,['modules',5]],['t6','돌이 된 살갗','dr',.004,['modules',2]],['t7','금을 부르는 손','gold',.03,['items',3]],['t8','죽은 현자의 기억','xp',.01,['modules',4]],['t9','영혼 거두는 그물','mag',.03,['modules',3]],['t10','분노의 그릇','ult',.02,['modules',9]],['t11','까마귀 떼의 충성','wing',.03,['wings',0]]],TRM=20;
const TRX=[['a0','선봉장의 나팔','lvs',1,3,['items',1]],['a1','저승의 문을 닫은 자','life',1,2,['modules',6]],['a2','운명을 비트는 손','rol',1,5,['modules',8]],['a3','여섯 원소의 주인','els',.05,5,['meta',11]],['a4','처형인의 도끼','boss',.1,5,['items',15]],['a5','왕을 쓰러뜨린 자','atk',.08,5,['meta',0]],['a6','무너지지 않는 성벽','hp',40,5,['modules',7]]];
const TRC=8,taL=k=>num(S.ta[k]),trN=()=>sum(TRA.map(t=>Math.min(TRM,taL(t[0])))),trAll=TRA.length*TRM,trCore=()=>Math.max(0,(trN()/TRC|0)-sum(TRX.map(t=>taL(t[0])))),trC=(n=trN())=>Math.round(12*1.024**n)*10,trT=(t,l)=>t[2]==='els'?`모든 속성 피해 +${Math.round(t[3]*l*100)}%`:bTx(t[2],t[3]*l);
/* 뽑기: 8%로 두 단계, 2%로 세 단계가 한 번에 오른다. [특성, 오른 만큼]을 돌려준다 */
function trPull(){const L=TRA.filter(t=>taL(t[0])<TRM),c=trC();if(!L.length||gold()<c)return null;S.spent+=c;const t=pickOne(L),q=R(),n=Math.min(TRM-taL(t[0]),q<.02?3:q<.1?2:1);S.ta[t[0]]=taL(t[0])+n;cnt('up');cnt('ta');return[t,n]}
/* 한 번이라도 나온 특성은 세 배 값으로 골라 올릴 수 있다 */
const trUC=()=>trC()*3;function trUp(t){const l=taL(t[0]);if(!l||l>=TRM||gold()<trUC())return false;S.spent+=trUC();S.ta[t[0]]=l+1;cnt('up');return true}
/* 특성의 고유 능력: 5, 10, 15, 20단계에서 열리고 세진다. m은 능력 단계 1~4 */
const taM=k=>Math.min(4,taL(k)/5|0),taG=k=>GR[[0,2,3,4,5][taM(k)]];
const TAB={t0:['전장의 함성',m=>`20초마다 5초 동안 모든 피해 +${15*m}%`],t1:['거인의 재기',m=>`체력이 30% 아래로 내려가면 한 판에 한 번 ${15*m}% 회복해요`],t2:['피의 향연',m=>`적을 40마리 물리칠 때마다 체력 ${m}% 회복`],t3:['바람 장막',m=>`${26-3*m}초마다 둘레의 적 총알을 지워요`],t4:['사냥 개시',m=>`보스가 나타나면 12초 동안 모든 피해 +${20*m}%`],t5:['급소 저격',m=>`8초마다 튼튼한 적 ${m}마리의 급소를 쏴요`],t6:['바위 껍질',m=>`${44-6*m}초마다 피해를 한 번 막는 방패가 생겨요`],t7:['황금 비',m=>`적을 60마리 물리칠 때마다 금화가 ${2*m}개 떨어져요`],t8:['현자의 두 번째 눈',m=>`출격할 때 다시 뽑기 +${m}번`],t9:['영혼의 부름',m=>`${30-4*m}초마다 떨어진 것을 모두 끌어와요`],t10:['끓어오르는 피',m=>`필살기를 ${20*m}% 채우고 출격해요`],t11:['까마귀 폭풍',m=>`11초마다 까마귀 ${m+2}마리가 적에게 내리꽂혀요`]};
function taTick(dt){const q=G.tq||(G.tq={c:{},k2:G.kills,k7:G.kills,b0:0,b4:0,hp:0}),p=G.p,every=(k,s,f)=>{const m=taM(k);if(!m)return;q.c[k]=(q.c[k]??s*.4)-dt;if(q.c[k]<=0)q.c[k]=f(m)===0?.4:s};
 q.b0-=dt;q.b4-=dt;every('t0',20,()=>{q.b0=5;fx('ring',p.x,p.y,130,{l:.4});say('전장의 함성',.9,'#ffb35a')});
 let m=taM('t1');if(m&&!q.hp&&p.hp>0&&p.hp<maxhp()*.3){q.hp=1;p.hp=Math.min(maxhp(),p.hp+maxhp()*.15*m);fx('ring',p.x,p.y,150,{l:.5});say('거인의 재기!',1.2,'#7dffb0');sfx('heal')}
 m=taM('t2');if(m&&G.kills-q.k2>=40){q.k2=G.kills;p.hp=Math.min(maxhp(),p.hp+maxhp()*.01*m)}
 every('t3',26-3*taM('t3'),m=>{if(!clearB(p.x,p.y,110+20*m))return 0;fx('ring',p.x,p.y,110+20*m,{l:.4});sfx('slash')});
 if(taM('t4')&&G.boss&&G.ch?.k!=='hunt'&&q.bs!==G.bossN){q.bs=G.bossN;q.b4=12}
 every('t5',8,m=>{const L=foes().sort((a,b)=>b.hp-a.hp).slice(0,m);if(!L.length)return 0;for(const e of L){fx('zap',0,0,0,{pt:[p.x,p.y-14,e.x,e.y],l:.18});hit(e,110,e.weak)}sfx('zap')});
 every('t6',44-6*taM('t6'),()=>{if(G.sh)return 0;G.sh=1;sfx('card')});
 m=taM('t7');if(m&&G.kills-q.k7>=60){q.k7=G.kills;for(let i=0;i<2*m;i++)drop('coin',rnd(40,W-40),rnd(80,H*.4),4+G.stage)}
 every('t9',30-4*taM('t9'),()=>{const L=G.IT.filter(o=>o.k!=='chest'&&!o.m);if(!L.length)return 0;for(const o of L)o.m=1;sfx('lv')});
 every('t11',11,m=>{if(!foes().length)return 0;for(let i=0;i<m+2;i++)later(i*.1,()=>{const e=pickOne(foes());if(e){fx('zap',0,0,0,{pt:[e.x+rnd(-70,70),-10,e.x,e.y],l:.16});boom(e.x,e.y,44,70,'phy',13)}})})}
const taPow=()=>G.tq?(1+(G.tq.b0>0?.15*taM('t0'):0))*(1+(G.tq.b4>0?.2*taM('t4'):0)):1;
function trAce(t){if(trCore()<1||taL(t[0])>=t[4])return false;S.ta[t[0]]=taL(t[0])+1;cnt('up');return true}

/* ---------- S급 장비만의 능력: 영웅 등급부터 깨어난다 ---------- */
const SGA={cannon:['멸망의 주먹',v=>`10초마다 가장 튼튼한 적을 내리쳐요. 위력 ${pcT(v*2.5)}`],armor:['부서지지 않는 맹세',v=>`맞을 때 ${pcT(v*.12)} 확률로 피해를 막아요`],engine:['그림자 걸음',v=>`16초마다 ${(1.2*v).toFixed(1)}초 동안 아무것도 맞지 않아요`],wing:['별무리 결계',v=>`필살기를 쓰면 방패가 생기고 ${(2*v).toFixed(1)}초 동안 적 총알이 느려져요`],radar:['처형인의 눈',v=>`정예나 보스가 나타나면 체력 ${Math.round(6*v)}%를 바로 깎아요`],charm:['다시 뛰는 심장',v=>`레벨이 오르면 둘레가 터지고 체력을 ${Math.round(2*v)}% 회복해요`]};
const sgM=g=>g<3?0:[1,1.25,1.5,2,2.5][g-3],sgV=sl=>{if(!G.sg){G.sg={};for(const[s]of SLOT){const e=eqG(s);G.sg[s]=e&&e.i>2?sgM(e.g):0}}return G.sg[sl]};
function sTick(dt){const c=G.sc||(G.sc=[5,8]);let v=sgV('cannon');if(v&&(c[0]-=dt)<=0){const e=foes().sort((a,b)=>b.hp-a.hp)[0];c[0]=e?10:.4;if(e){fx('ham',e.x,e.y,80,{l:.36});boom(e.x,e.y,90,250*v,'phy');shake=Math.max(shake,6);sfx('boom')}}
 v=sgV('engine');if(v&&(c[1]-=dt)<=0){c[1]=16;G.p.inv=Math.max(G.p.inv,1.2*v);fx('ring',G.p.x,G.p.y,100,{l:.35});sfx('slash')}
 v=sgV('radar');if(v&&G.ch?.k!=='hunt')for(const e of G.E)if((e.isB||e.elite)&&!e.sg&&!e.dead&&e.y>20){e.sg=1;e.hp-=e.mx*.06*v;e.fl=.2;fx('burst',e.x,e.y,90,{f:12,l:.4});say('처형인의 눈',1,'#ff9d6b')}}
const sGuard=()=>{const v=sgV('armor');if(!v||R()>.12*v)return false;G.p.inv=.7;fx('ring',G.p.x,G.p.y,80,{l:.3});sfx('card');return true};
const sUlt=()=>{const v=sgV('wing');if(v){G.sh=1;G.tw=Math.max(G.tw,2*v)}},sLv=()=>{const v=sgV('charm');if(v){boom(G.p.x,G.p.y,120,90*v,'lit',10);G.p.hp=Math.min(maxhp(),G.p.hp+maxhp()*.02*v)}};

/* ---------- 뽑기 확정 3단계: [몇 번마다, 등급, 내용] ---------- */
const PTY={kg:[[10,3,'영웅 등급 이상'],[40,4,'S급 장비'],[120,5,'고른 부위의 S급 전설 장비']],kw:[[10,3,'영웅 등급 이상'],[40,4,'고른 무기 조각 20개'],[120,5,'고른 무기 조각 80개']],kc:[[10,3,'영웅 카드 이상'],[40,4,'고른 카드'],[120,5,'고른 카드 5장']],kp:[[10,3,'영웅 등급 이상'],[40,4,'고른 조종사 조각 20개'],[120,5,'고른 조종사 조각 60개']],kd:[[10,3,'영웅 등급 이상'],[40,4,'고른 드론 설계도 15장'],[120,5,'고른 드론 설계도 45장']],ks:[[10,3,'영웅 등급 이상'],[20,4,'고른 세트의 S급 장비'],[80,5,'고른 세트의 S급 전설 장비']],kl:[[10,3,'영웅 등급 이상'],[20,4,'이번 주 S급 장비'],[80,5,'이번 주 S급 전설 장비']]};
const ptL=(k,i)=>PTY[k][i][0]-num(S.gx[k])%PTY[k][i][0],ptMin=k=>{for(let i=2;i>=0;i--)if(num(S.gx[k])%PTY[k][i][0]===0)return PTY[k][i][1];return 0};
/* 기간 한정 상자: 주마다 바뀌고, 놓쳐도 4주 뒤 다시 온다. s 세트, w 무기, p 조종사 */
const LTD=[{n:'별이 지는 밤',s:3,w:'lance',p:6},{n:'용의 만찬',s:4,w:'fwork',p:8},{n:'가라앉은 왕좌',s:5,w:'bubble',p:9},{n:'꺼지지 않는 성좌',s:3,w:'prism',p:10}],ltd=(n=0)=>LTD[(WEEK()+n)%LTD.length],wkEnd=()=>{const d=new Date;d.setHours(24,0,0,0);return+d+(6-(DAY()+3)%7)*864e5},dayEnd=()=>new Date().setHours(24,0,0,0);

/* ---------- 일일 상점: 무료 1칸, 부위 설계도 3칸, 무작위 5칸. 하루 3번 새로고침 ---------- */
const DSR=3,dsN=()=>num(S.dy.c.srf),dsC=()=>Math.round((200+S.stage*60)*(dsN()+1)/10)*10,dsH=(i,n=dsN())=>Math.abs(Math.sin((DAY()*4+n+1)*(i+3)*12.9898)*43758.5453)%1;
function dayList(){const n=dsN(),o=[{r:n%2?{m:60}:{g:300+S.stage*60},p:0,c:'g',off:0}],qs=[0,1,2,3,4,5].sort((a,b)=>dsH(a+40)-dsH(b+40)).slice(0,3),L=DS.map((_,i)=>i).filter(i=>!DS[i][0].q).sort((a,b)=>dsH(a+7)-dsH(b+7)).slice(0,5);
 for(const q of qs)o.push({r:{['q'+q]:10+(S.stage/3|0)},c:'g',p:380+S.stage*14});for(const i of L)o.push({r:DS[i][0],c:DS[i][1],p:DS[i][2]});
 o.forEach((x,i)=>{if(!i)return;x.off=[0,.1,.2,.3][dsH(i+70)*4|0];x.p0=x.p;x.p=Math.round(x.p*(1-x.off)/5)*5;x.k='s_'+n+'_'+i});o[0].k='s_'+n+'_0';return o}
function dsBuy(x){const b=S.dy.g[x.k];if(b||(x.p&&(x.c==='g'?gold():gem())<x.p))return null;S[x.c==='g'?'spent':'gemS']+=x.p;S.dy.g[x.k]=1;const o=give(x.r);save();return o}
function dsRe(){if(dsN()>=DSR||gold()<dsC())return false;S.spent+=dsC();S.dy.c.srf=dsN()+1;save();return true}

/* ---------- 단계별 최고 웨이브 ---------- */
const bwOf=(h,s)=>stG(h,s,0)?WAVES:Math.min(WAVES-1,num(S.bw[h+'_'+s]));
function waveEnd(g,win){const o=bwOf(g.hm,g.stage),n=win?WAVES:clamp(g.wave-1,0,WAVES-1),r={};if(n>o){S.bw[g.hm+'_'+g.stage]=n;for(const m of[5,10])if(o<m&&n>=m)addR(r,{m:40*(g.hm+1),q:4*(g.hm+1)})}return[n,n>o,r]}

/* ---------- 승급 시험 ---------- */
const RKN=['훈련생','하사','중사','상사','소위','중위','대위','소령','중령','대령','준장','소장','대장'],RKS=[2,5,8,12,16,20,26,32,40,50,65,80],RKR=['','fast','crit','swarm','fast crit','slow','swarm fast','glass','half crit','fast swarm','glass fast','half swarm'].map(s=>s?s.split(' '):[]),rk=()=>Math.min(RKS.length,num(S.ch.rank)),rkA=l=>[2,4,7,10,13,16,20,24,28,34,40,46][l-1];
const rkNeed=l=>[[`${RKS[l-1]}단계 격추`,S.stage>=RKS[l-1]],[`계정 레벨 ${rkA(l)}`,alv()>=rkA(l)]],rkOk=()=>rk()<RKS.length&&rkNeed(rk()+1).every(x=>x[1]),rkR=l=>({ks:1+(l/3|0),co:6+l*3,m:200+l*100,...(l%3===0?{gs:1}:{})}),rkPay=(r=rk())=>({g:Math.round((250+r*250)*(1+S.stage*.05)),m:40+r*20,...(r>5?{kg:1}:{})});
CH.rank={n:'승급 시험',s:2,m:'boss',lim:90,d:'90초 안에 시험관을 격추하면 계급이 올라요.',day:0};

/* ---------- 계정 레벨: 지금까지 한 것을 모두 더해 정해지므로 예전 기록도 그대로 쳐 준다 ---------- */
const axp=()=>Math.floor(S.stage*100+S.runs*25+num(S.tot.win)*30+(num(S.tot.chal)+num(S.tot.dun))*20+S.kills/25+num(S.tot.up)*2),aXN=l=>80*(l-1)+20*(l-1)*l,ALM=100;
const alv=()=>{const x=axp();let l=1;while(l<ALM&&x>=aXN(l+1))l++;return l},alR=l=>l%10===0?{ks:2,co:12,m:500}:l%5===0?{kg:3,kw:3,m:200}:[{m:120,g:200+l*60},{kc:2,q:8},{kp:1,st:20},{kd:1,w:8}][l%4],alL=()=>{const o=[];for(let l=2;l<=alv();l++)if(!S.gg['al'+l])o.push(l);return o};

/* ---------- 이 파일의 성장 효과 ---------- */
function squadBonus(b){for(const t of TRA)if(taL(t[0]))addB(b,t[2],t[3]*Math.min(TRM,taL(t[0])));for(const t of TRX){const l=Math.min(t[4],taL(t[0]));if(!l)continue;if(t[2]==='els')for(const e in EL)addB(b,'el_'+e,t[3]*l);else addB(b,t[2],t[3]*l)}b.rol=num(b.rol)+taM('t8');b.atk+=wTot()*WTA;b.hp+=Math.floor(wTot()*WTH);const a=alv()-1,r=rk();b.atk+=a*.005+r*.03;b.hp+=a*2+r*15}

/* ---------- 계절: 첫 화면에 눈, 꽃잎, 반딧불, 낙엽이 내린다 ---------- */
const SEA=()=>['win','win','spr','spr','spr','sum','sum','sum','aut','aut','aut','win'][new Date().getMonth()],SFL=Array.from({length:34},(_,i)=>({x:(i*97)%400,y:(i*211)%800,z:2+(i*7)%5,v:22+(i*13)%34,s:i}));
function seasonDraw(dt){const k=SEA(),C={win:['#ffffff','#dff1ff'],spr:['#ffc1da','#ff9cc4'],sum:['#e8ff8a','#b7ff5a'],aut:['#ff9a3a','#d8542a']}[k],up=k==='sum'?-1:1;for(const f of SFL){if(!still){f.y+=f.v*dt*up*(up<0?.5:1);f.x+=Math.sin(homeT*.8+f.s)*14*dt}if(f.y>H+8)f.y=-8;if(f.y<-8)f.y=H+8;const x=(f.x+400)%400;ctx.globalAlpha=k==='sum'?.35+.5*Math.abs(Math.sin(homeT*1.6+f.s)):.85;ctx.fillStyle=C[f.s%2];ctx.beginPath();if(k==='win'||k==='sum')ctx.arc(x,f.y,f.z*.55,0,TAU);else ctx.ellipse(x,f.y,f.z,f.z*.55,homeT*(1+f.s%3*.4)+f.s,0,TAU);ctx.fill()}ctx.globalAlpha=1}
