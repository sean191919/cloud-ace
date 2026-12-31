/* 전투 밖 시스템: 패스, 임무, 출석, 축제, 순찰, 도전, 행사, 꾸러미, 드론, 부품, 외형, 도감.
   원작에서 돈을 받는 줄도 모두 무료로 열려 있다. 저장은 늘기만 하는 값이라 기기끼리 큰 쪽으로 합쳐진다. */
const DAY=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*60e3)/864e5),WEEK=()=>Math.floor((DAY()+3)/7),SEAS=()=>Math.floor((DAY()-27)/30),EVID=()=>Math.floor((DAY()-13)/14); // 2026-12-30에 첫 시즌과 첫 행사가 시작되도록 맞춘 값
const sum=a=>a.reduce((x,y)=>x+y,0);

/* ---------- 재화: 번 양과 쓴 양을 따로 적는다 ---------- */
const CUR={st:['별동전',10],co:['별핵',11],pa:['부품',13],sk:['외형 물감',14],kg:['장비 열쇠'],kw:['무기 열쇠'],kp:['조종사 초대장'],kd:['드론 신호기'],ks:['전설 열쇠'],wo:['합금판'],so:['연료 전지'],tk:['돌림판 표'],kc:['카드 뽑기 표'],di:['주사위'],rd:['미끼'],q0:['장갑 설계도'],q1:['비행복 설계도'],q2:['신발 설계도'],q3:['허리띠 설계도'],q4:['헬멧 설계도'],q5:['목걸이 설계도']};
const have=c=>Math.max(0,num(S.cu[c+'E'])-num(S.cu[c+'S'])),earn=(c,n)=>S.cu[c+'E']=num(S.cu[c+'E'])+n,pay=(c,n)=>{if(have(c)<n)return false;S.cu[c+'S']=num(S.cu[c+'S'])+n;return true};
/* 보상 묶음 {g 금화, m 보석, st, co, pa, sk, b 장비 상자, w 무기 조각, d 드론 설계도} 를 주고 화면에 보일 칸을 돌려준다 */
const RN={g:'금화',m:'보석',st:'별동전',co:'별핵',pa:'부품',sk:'외형 물감',b:'장비 상자',w:'무기 조각',d:'드론 설계도',cp:'칩',q:'부위 설계도',pf:'조종사 조각',gh:'영웅 장비',gs:'S급 장비'};for(const k in CUR)RN[k]=CUR[k][0];
function give(r){const o=[];for(const k in r){const n=Math.round(r[k]);if(!n)continue;
 if(k==='g'){S.earned+=n;o.push({c:k,n})}else if(k==='m'){S.gemE+=n;o.push({c:k,n})}else if(CUR[k]){earn(k,n);o.push({c:k,n})}
 else if(k==='b')for(let i=0;i<n;i++)o.push(draw1(S.stage>8));
 else if(k==='gh')for(let i=0;i<n;i++)o.push(mkIt(rSl(),R()*3|0,3));else if(k==='gs')for(let i=0;i<n;i++)o.push(mkS(0));
 else if(k==='q')for(let i=0;i<Math.min(3,n);i++){const c='q'+(R()*6|0),z=Math.ceil(n/Math.min(3,n));earn(c,z);o.push({c,n:z})}
 else if(k==='pf'){const i=R()*PILOTS.length|0;S.pf[PILOTS[i].id]=num(S.pf[PILOTS[i].id])+n;o.push({pf:i,n})}
 else if(k==='w'){const p=n>12?3:1;for(let i=0;i<p;i++)o.push(frag(Math.ceil(n/p)))}
 else if(k==='cp')for(let i=0;i<n;i++){const c=R()*CHIP.length|0;S.cp[CHIP[c][0]]=num(S.cp[CHIP[c][0]])+1;o.push({cp:c,n:1})}
 else if(k==='d'){const i=R()*WING.length|0;S.df[WING[i].id]=num(S.df[WING[i].id])+n;o.push({dr:i,n})}}return o}
const addR=(a,b,m=1)=>{for(const k in b)a[k]=(a[k]||0)+b[k]*m;return a};

/* ---------- 기록: 날마다, 주마다, 전체 ---------- */
const fresh=()=>{const d=DAY(),w=WEEK(),s=SEAS(),e=EVID();if(num(S.dy.i)<d)S.dy={i:d,c:{},g:{}};if(num(S.wk.i)<w)S.wk={i:w,c:{},g:{}};if(num(S.ps.i)<s)S.ps={i:s,x:0,g:{}};if(num(S.ev.i)<e)S.ev={i:e,e:0,s:0,g:{}};if(!S.fs)S.fs=d;S.dy.c.log=1};
function cnt(k,n=1){fresh();for(const o of[S.dy.c,S.wk.c,S.tot])o[k]=num(o[k])+n}

/* ---------- 임무와 패스 ---------- */
/* 일일 임무는 아래에서 날마다 8개, 주간 임무는 주마다 9개가 나온다: [세는 값, 제목, 목표, 보상] */
const MD0=[['run','출격하기',3,{m:80,kg:1}],['win','스테이지나 도전 이기기',2,{g:400,kw:1}],['kill','적 물리치기',800,{m:60,q:6}],['pat','순찰 보상 받기',1,{g:300,wo:10}],['dun','던전 들어가기',2,{m:80,so:10}],['up','아무거나 성장시키기',5,{st:20,q:6}],
 ['box','뽑기 하기',5,{m:120,st:10}],['chal','도전 하기',1,{co:2,st:15}],['elite','정예 물리치기',4,{q:9,g:300}],['boss','보스 격추하기',2,{co:3,m:50}],['ult','필살기 쓰기',6,{m:60,kc:1}],['brk','돌파 고르기',8,{w:6,g:300}],['leg','전설 등급 고르기',3,{kw:1,m:50}],['dice','운에 맡겨 고르기',3,{kc:1,m:50}],['fuse','무기 합체하기',1,{kw:1,co:2}],['evo','초월하기',1,{kd:1,co:2}],['merge','장비 합성하기',1,{kg:1,q:6}],['enh','장비 강화하기',3,{q:9,g:200}],['tw','기지 자원 거두기',2,{wo:12,so:8}],['whl','돌림판 돌리기',1,{m:60,cp:1}],['pk','공짜 충전 하기 (무료 꾸러미)',1,{m:100}]],
 MW0=[['run','출격하기',20,{ks:1,m:300}],['win','스테이지나 도전 이기기',12,{kg:5,g:3000}],['kill','적 물리치기',8000,{kw:4,q:30}],['boss','보스 격추하기',15,{co:15,m:200}],['up','아무거나 성장시키기',35,{q:40,g:3000}],['chal','도전 하기',6,{st:120,kc:4}],['dun','던전 들어가기',14,{ks:1,q:30}],['box','뽑기 하기',50,{ks:1,m:300}],['elite','정예 물리치기',40,{kp:3,co:8}],['evo','초월하기',8,{kd:3,d:10}],['merge','장비 합성하기',10,{kg:5,q:30}],['tw','기지 자원 거두기',10,{wo:80,so:60}],['brk','돌파 고르기',60,{w:25,kw:2}]];
const seedPick=(a,n,sd)=>a.map((x,i)=>[Math.abs(Math.sin((sd+1)*(i+3)*12.9898)*43758.5453)%1-(i<2?1:0),x]).sort((x,y)=>x[0]-y[0]).slice(0,n).map(x=>x[1]);
const MLOG=['log','게임 접속하기',1,{g:300}],MDs=()=>[MLOG,...seedPick(MD0,8,DAY())],MWs=()=>seedPick(MW0,9,WEEK());
/* 반복 임무: 채울 때마다 끝없이 받는다 */
const RPT=[['kill','적 물리치기',3000,{m:120,g:600}],['run','출격',10,{kg:2,q:12}],['boss','보스 격추',10,{co:5,kw:1}],['dun','던전 들어가기',10,{wo:40,so:30,q:12}],['box','뽑기',40,{ks:1}],['up','성장시키기',40,{m:200,st:30}],['brk','돌파 고르기',40,{w:12,kc:2}],['elite','정예 물리치기',30,{kp:2,pa:6}]],rpN=r=>Math.max(0,Math.floor(num(S.tot[r[0]])/r[2])-num(S.gg['rp_'+r[0]]));
const DP=20,WP=60,ACT=[[20,{g:400}],[40,{m:80,q:9}],[60,{st:30,w:6,kc:1}],[80,{kg:2,kw:1,kp:1}],[100,{m:250,co:4,tk:2}]],ACTW=[[20,{g:3000}],[40,{m:300,st:60}],[60,{kg:4,kw:3}],[80,{co:10,kd:4}],[100,{ks:2,m:600}]];
const PLV=100,PMAX=100,PRC=500,passLv=()=>Math.min(PMAX,num(S.ps.x)/PLV|0);
/* 셋째 줄: 프리미엄. 출격 점수는 하루 PRC점까지 */
const passP=l=>l%10===0?{ks:2,co:10}:l%5===0?{kp:3,kd:2}:[{kg:2},{m:120},{kw:2},{kc:2}][l%4],passRun=win=>{const n=Math.max(0,Math.min(win?35:20,PRC-num(S.dy.c.psx)));S.dy.c.psx=num(S.dy.c.psx)+n;S.ps.x=num(S.ps.x)+n;return n};
const passR=(l,a)=>a===2?passP(l):a?(l%10===0?{ks:2,m:500}:l%5===0?{kg:5,sk:15}:[{m:150,kg:1},{st:40,kw:1},{pa:12,q:15},{d:8,kd:1}][l%4]):(l%10===0?{co:8,ks:1}:l%5===0?{m:200,kw:2}:[{g:600,q:6},{w:5,wo:15},{pa:5,so:10},{st:15,kg:1}][l%4]);
const growR=(l,a)=>a?{m:150+l*5,co:l%5===0?10:3}:{g:200+l*60,w:3+(l/5|0)};
/* 업적: [이름표, 제목, 목표들, 묶음]. 이름표는 저장에 쓰이니 바꾸지 않는다 */
const ACH=[['stage','스테이지 격추',[1,5,10,15,20,30,40,50,60,70,80,90,100],'전투'],['run','출격',[5,30,100,300,800],'전투'],['kill','적 물리치기',[1e3,5e3,2e4,6e4,15e4,4e5],'전투'],['elite','정예 물리치기',[5,30,100,300,800],'전투'],['boss','보스 격추',[3,15,50,120,300],'전투'],['ult','필살기 쓰기',[10,60,200,600,1500],'전투'],['best','끝없는 하늘에서 버틴 초',[180,300,600,900,1500,2400],'전투'],['nohit','한 번도 안 맞고 이기기',[1,5,15,40],'전투'],['ms','스테이지 별 모으기',[10,30,60,100,180,300,500,900],'전투'],
 ['lvM','한 판에서 오른 레벨',[15,25,35,45,60],'강화'],['brk','돌파 고르기',[5,30,120,400,1000],'강화'],['evo','초월하기',[1,5,20,60,150],'강화'],['leg','전설 등급 고르기',[3,20,80,250,600],'강화'],['myth','신화 등급 고르기',[1,5,15,40],'강화'],
 ['up','성장시키기',[10,60,200,500,1200],'성장'],['wl','무기 연구 단계 합계',[5,20,50,100,160],'성장'],['rs','연구 단계 합계',[3,15,35,60,80],'성장'],['gold','지금까지 번 금화',[3e3,2e4,1e5,4e5,15e5],'성장'],['days','출석한 날',[3,7,14,30,60,100],'성장'],
 ['chal','도전 하기',[3,20,70,200],'도전'],['tower','하늘탑 층',[5,10,20,35,50,80],'도전'],['star','별 도전에서 모은 별',[5,15,30,45],'도전'],['pat','순찰 보상 받기',[3,20,60,150],'도전'],
 ['dex','도감에 채운 칸',[20,50,90,140,190,240],'수집'],['box','뽑기 하기',[10,60,200,600,1500],'수집'],['gear','장비 종류',[6,10,14,18,27,36],'수집'],['own','비행기와 조종사',[3,6,9,12,15,18],'수집'],['ds','드론 별 합계',[2,10,25,45,70],'수집'],['sets','도감 세트 완성',[1,4,8,14,20],'수집'],
 ['pw','전투력',[2e3,5e3,1e4,2e4,4e4,8e4],'성장'],['merge','장비 합성',[1,10,50,150,400],'성장'],['enh','장비 강화',[10,50,150,350,600],'성장'],['hall','지휘 본부 단계',[2,5,8,12,16,20],'성장'],['awk','각성',[3,7,14,21,28,42],'성장'],['dun','던전 들어가기',[3,20,80,200,500],'도전'],['whl','돌림판 돌리기',[1,10,50,150],'도전'],['tw','기지 자원 거두기',[5,40,150,400],'도전']];
/* 숨은 업적: 이루기 전에는 힌트만 보인다 */
const HID=[['noh','유령 비행','한 번도 맞지 않고 스테이지 이기기','적이 나를 못 본 걸까요?'],['edge','종이 한 장 차이','체력 10 이하로 스테이지 이기기','정말 아슬아슬하게'],['solo','외길 인생','무기 하나만으로 스테이지 이기기','한 우물만 파기'],['bare','맨몸 승부','패시브 없이 스테이지 이기기','아무 도움도 받지 않기'],['calm','아껴 두기','필살기를 쓰지 않고 스테이지 이기기','그 단추는 누르지 마세요'],
 ['back','불사조','한 번 추락했다가 되살아나 이기기','끝난 줄 알았죠?'],['tri','세 개의 별','한 판에서 무기 3개를 초월하기','하나로는 부족해요'],['full','꽉 찬 격납고','한 판에서 무기 5개와 패시브 6개 채우기','빈칸 없이'],['fast','눈 깜짝할 사이','보스가 나온 뒤 12초 안에 격추하기','인사할 틈도 없이'],['moon','달밤의 비행','밤 12시와 새벽 4시 사이에 출격하기','잠이 안 올 때']];
const hidOk=h=>num(S.tot['h_'+h[0]])>0,HR={m:300,co:10};
/* 업적 점수와 칭호 */
const AP=i=>10+i*5,achPt=()=>sum(ACH.map(a=>sum(a[2].slice(0,num(S.ac[a[0]])).map((_,i)=>AP(i)))))+HID.filter(h=>S.ac['h_'+h[0]]).length*40;
const TTL=[[0,'새내기'],[60,'견습 조종사'],[180,'하늘 산책자'],[350,'구름 사냥꾼'],[600,'은빛 날개'],[900,'폭풍 추적자'],[1250,'금빛 날개'],[1600,'하늘의 기사'],[1950,'별을 넘은 자'],[2300,'구름 에이스']],ttl=()=>TTL.filter(t=>achPt()>=t[0]).length-1;
const vs=o=>sum(Object.values(o||{}).map(num)),achV=k=>k==='stage'?S.stage:k==='tower'?num(S.ch.tower):k==='days'?num(S.at):k==='best'?S.best:k==='wl'?vs(S.wl):k==='rs'?vs(S.rs):k==='gold'?S.earned:k==='star'?vs(S.sc):k==='dex'?dxHave():k==='gear'?Object.keys(S.got).length:k==='own'?Object.keys(S.own).length:k==='ds'?vs(S.ds):k==='ms'?stAll():k==='sets'?SETS.filter(s=>S.gg['set_'+s[0]]).length:k==='pw'?power():k==='hall'?tL('hall'):k==='awk'?awk():num(S.tot[k]),achR=i=>({m:100+i*60,co:2+i*2,...[{kg:1},{kw:1},{q:12},{ks:1},{kp:3},{ks:2}][i%6]});

/* ---------- 출석(28일이 한 바퀴)과 7일 축제 ---------- */
const attR=i=>i===27?{co:30,b:10,m:1000}:i%7===6?{b:3,co:8,m:300}:[{g:300},{m:120},{w:5},{pa:8},{st:30},{d:8}][i%7];
const FEST=[[['run',2],['kill',300],['box',5]],[['win',3],['up',8],['pat',2]],[['chal',2],['kill',2500],['box',20]],[['boss',6],['up',20],['run',12]],[['chal',6],['win',10],['pat',5]],[['kill',9000],['up',35],['boss',14]],[['run',25],['box',60],['chal',12]]];
const FN={run:'출격',kill:'적 물리치기',box:'뽑기 하기',win:'이기기',up:'성장시키기',pat:'순찰 보상 받기',chal:'도전 하기',boss:'보스 격추'},FCH=[[40,{m:300,w:6}],[80,{b:5}],[120,{co:15,st:60}],[160,{b:8,sk:30}],[210,{co:40,d:20,m:1000}]];
const festPt=()=>Object.keys(S.fg).filter(k=>k[0]==='t').length*10;

/* ---------- 순찰 ---------- */
const PATCAP=720,patMin=()=>Math.min(PATCAP,Math.max(0,Date.now()-num(S.pt))/60e3),patR=m=>({g:Math.floor(m*(1+S.stage*.35)*(1+num(S.rs.np)*.1)),m:Math.floor(m*.12),w:Math.floor(m/40),q:Math.floor(m/30)*(1+num(S.rs.np)*.1),wo:Math.floor(m/20),pa:Math.floor(m/60),b:Math.floor(m/240)}),QUICK=3,SWEEP=5;

/* ---------- 도전 ---------- */
const CH={tower:{n:'하늘탑',s:2,d:'짧은 판으로 한 층씩 올라가요. 20초 뒤에 층 보스가 나와요.',day:0},
 meteor:{n:'유성 돌파',s:3,d:'30초 동안 쏟아지는 유성을 피하고 부숴요. 부품을 얻어요.',day:3},
 space:{n:'성간 모험',s:4,d:'짧은 판을 돌고 무기 조각과 칩을 많이 얻어요.',day:3},
 star:{n:'별 도전',s:4,d:'판마다 특별한 규칙이 있어요. 별을 3개까지 모아요.',day:0},
 hunt:{n:'보스 토벌',s:5,d:'30초 동안 거대 보스를 때려요. 부순 만큼 별핵을 받아요.',day:2},
 dgold:{n:'황금 동굴',s:1,m:'swarm',lim:25,ic:13,d:'25초 동안 버티면 금화를 많이 받아요. 적이 금화를 떨어뜨려요.',day:2,dun:1},dbp:{n:'설계도 창고',s:1,m:'elite',lim:40,ic:15,d:'40초 안에 정예 둘을 격추하면 장비 강화용 설계도를 받아요.',day:2,dun:1},
 dgem:{n:'다이아 광산',s:2,m:'rain',lim:25,ic:14,d:'쏟아지는 다이아 원석을 부수며 25초를 버텨요.',day:2,dun:1},dwood:{n:'버려진 정거장',s:2,m:'swarm',lim:25,ic:16,d:'25초를 버티면 기지를 키울 합금판과 연료 전지를 받아요.',day:2,dun:1},
 dpil:{n:'조종사 수련장',s:4,m:'elite',lim:40,ic:17,d:'40초 안에 정예 둘을 격추하면 조종사 조각과 초대장을 받아요.',day:2,dun:1},dcore:{n:'별핵 심연',s:5,m:'boss',lim:40,ic:21,d:'40초 안에 심연의 보스를 격추하면 각성용 별핵을 받아요.',day:2,dun:1},
 dast:{n:'운석 폭격',s:3,m:'ast',lim:45,ic:21,d:'갑옷을 두른 운석을 45초 안에 모두 부수면 보상 시간이 열려요.',day:2,dun:1}};
const DUN=Object.keys(CH).filter(k=>CH[k].dun),DMX=45,dun2=k=>DUN[DAY()%DUN.length]===k,dunX=k=>num(S.dy.c['x_'+k]),DXC=80;
const RULE={fast:'적 총알이 1.3배 빨라요',few:'무기를 2개까지만 실어요',half:'체력이 절반이에요',swarm:'적이 1.6배 자주 와요',crit:'치명타 확률이 25% 높아요',glass:'주는 피해 1.5배, 받는 피해 1.6배',slow:'공격 속도가 25% 느려요'},SR=['fast crit','few glass','swarm crit','half glass','fast slow','few swarm','half crit','glass swarm','fast few','slow half','swarm fast','few half','glass fast','slow swarm','half few'].map(s=>s.split(' '));
const chLv=k=>CH[k].dun?Math.min(DMX,num(S.ch[k])+1):k==='tower'?num(S.ch.tower)+1:k==='meteor'||k==='space'?num(S.ch[k])+1:k==='rank'?num(S.ch.rank)+1:k==='star'?Math.min(SR.length,Object.keys(S.sc).filter(i=>S.sc[i]>0).length+1):Math.max(1,S.stage);
const chStage=(k,l)=>clamp(Math.round(CH[k].dun?1+(l-1)*2.2:k==='rank'?RKS[l-1]:k==='tower'?1+l*.7:k==='meteor'?1+l*1.2:k==='star'?1+l*1.8:k==='space'?2+l:l),1,LAST);
const dunR=(k,l)=>({dgold:{g:Math.round((600+l*450)*(1+bonus().gold)),q:4},dbp:{q:15+l*5},dgem:{m:150+l*30},dwood:{wo:20+l*7,so:14+l*5},dpil:{pf:5+l,kp:1},dcore:{co:5+l*2,pa:3+l},dast:{g:Math.round((400+l*320)*(1+bonus().gold)),m:80+l*15,q:6+l*2,co:2+(l>>1)}})[k];
const chR=(k,l,x=1)=>CH[k].dun?addR({},dunR(k,l),dun2(k)?2:1):k==='tower'?addR({m:60,st:12,co:l%5===0?6:1},l%10===0?{b:3,d:12}:{}):k==='meteor'?{pa:8+l*2,g:100+l*40}:k==='space'?{w:6+l,cp:2,d:3+(l>>1)}:k==='star'?{st:20*x,sk:6*x,d:3*x}:{co:x*2,st:x*6,g:x*80};
const chLeft=k=>CH[k].day?Math.max(0,CH[k].day+dunX(k)-num(S.dy.c['c_'+k])):99;
function chStart(k,l){fresh();if(chLeft(k)<=0)return;start(chStage(k,l),false,null,{k,l,ru:k==='star'?SR[l-1]:k==='rank'?RKR[l-1]:[]})}
/* 판이 시작된 직후 도전 규칙을 건다 */
function chInit(){const c=G.ch;if(!c)return;const r=c.ru;G.el=0;
 if(c.k==='tower'){G.bT=20;G.pend+=6}if(c.k==='space'){G.bT=28;G.pend+=5}if(c.k==='star'){G.bT=36;G.pend+=5}if(c.k==='hunt'){G.bT=1.2;G.lim=31;G.pend+=12}if(c.k==='meteor'){G.bT=1e9;G.lim=30;G.pend+=5}if(c.k==='rank'){G.bT=12;G.lim=CH.rank.lim;G.pend+=8}
 if(CH[c.k].dun){const m=CH[c.k].m;G.lim=CH[c.k].lim;G.bT=m==='boss'?1.5:1e9;G.pend+=7;G.sw=m==='swarm'?.45:m==='elite'?1.6:1}
 G.ebv=r.includes('fast')?1.3:1;G.wmax=r.includes('few')?2:0;if(r.includes('swarm'))G.sw=.62;G.rt=r.includes('slow')?.75:1;if(r.includes('crit'))G.b.crit+=.25;if(r.includes('glass')){G.b.atk=(1+G.b.atk)*1.5-1;G.b.dr=-.6}if(r.includes('half'))G.hx=.5;
 // 시작할 때 고르는 카드는 3장까지, 나머지는 저절로 강화된다
 const au=Math.max(0,G.pend-3);G.pend-=au;for(let i=0;i<au;i++){const q=rlPick();if(q.t!=='e')grant(q)}
 G.p.hp=maxhp();say(CH[c.k].n+(c.k==='hunt'?'':' '+c.l+(c.k==='tower'?'층':'단계')),2)}
function meteors(){const n=1+(R()<.35+G.ch.l*.03?1:0);for(let i=0;i<n;i++)foe('mete',rnd(20,W-20),-30-i*40,{vy:rnd(130,190)+G.ch.l*5,vx:rnd(-30,30),r:rnd(14,25)})}
/* 끝: 도전 결과. 돌려주는 값은 [제목, 표, 보상] */
function chEnd(win){const g=G,c=g.ch,k=c.k,r={};let t=win?'도전 성공!':'도전 실패',rows=[];cnt(CH[k].dun?'dun':'chal');if(win)cnt('win');
 if(CH[k].dun){if(win)S.ch[k]=Math.max(num(S.ch[k]),c.l);addR(r,chR(k,c.l),win?1:.3);rows.push(['난이도',c.l+'단계'],['물리친 적',fmt(g.kills)]);if(k==='dast'&&g.gold){addR(r,{g:g.gold});rows.push(['주운 금화',fmt(g.gold)])}if(dun2(k))rows.push(['오늘의 던전','보상 2배'])}
 if(k==='rank'&&win){S.ch.rank=Math.max(num(S.ch.rank),c.l);addR(r,rkR(c.l));t=`${RKN[c.l]} 승급!`}
 if(CH[k].day)S.dy.c['c_'+k]=num(S.dy.c['c_'+k])+1;
 if(k==='tower'&&win){S.ch.tower=Math.max(num(S.ch.tower),c.l);addR(r,chR(k,c.l))}
 if(k==='meteor'){if(win)S.ch.meteor=Math.max(num(S.ch.meteor),c.l);addR(r,chR(k,win?c.l:1),win?1:.4);rows.push(['부순 유성',fmt(g.kills)])}
 if(k==='space'){if(win)S.ch.space=Math.max(num(S.ch.space),c.l);addR(r,chR(k,win?c.l:1),win?1:.4)}
 if(k==='star'){const s=win?1+(g.p.hp>=maxhp()*.5?1:0)+(g.hits<=4?1:0):0,o=num(S.sc[c.l]);if(s>o){S.sc[c.l]=s;addR(r,chR(k,c.l,s-o))}rows.push(['별','★'.repeat(s)+'☆'.repeat(3-s)]);if(s)rows.push(['별 조건','체력 절반 이상, 4번 이하로 맞기'])}
 if(k==='hunt'){const n=Math.max(1,Math.min(20,Math.floor(num(g.dmg)/huntU())));t='토벌 끝!';S.ch.hunt=Math.max(num(S.ch.hunt),Math.floor(num(g.dmg)));addR(r,chR(k,0,n));rows.push(['준 피해',fmt(num(g.dmg))],['부순 껍질',n+'/20'])}
 return[t,rows,give(r)]}
const huntU=()=>16*hard()*55;

/* ---------- 행사: 14일마다 바뀐다 ---------- */
const EVN=['눈꽃 소풍','별빛 낚시','바람개비 축제','달맞이 비행'],evN=()=>EVN[(EVID()+2)%4],evHave=()=>Math.max(0,num(S.ev.e)-num(S.ev.s)),EVS=[[{co:10},120,3],[{b:3},90,5],[{d:12},80,5],[{sk:15},80,4],[{m:400},100,3],[{pa:15},50,5],[{w:12},50,5],[{g:1500},30,8],[{cp:3},60,5],[{ks:1},110,5],[{kg:3},60,8],[{kw:3},70,6],[{kp:3},80,6],[{kd:3},70,6],[{q:30},50,10],[{wo:40,so:30},50,8],[{tk:2},40,8],[{kc:3},70,6]];
const evGain=g=>Math.round(g.kills/12+Math.min(40,g.t/8));

/* ---------- 무료 꾸러미. 원작이라면 돈을 받는 자리 ---------- */
const PACK=[['d','card1','보석 보급 카드','매일 받는 보석',{m:300,kg:1}],['d','card2','성장 보급 카드','매일 받는 성장 재료',{co:3,pa:6,w:4,q:9,kc:1}],['d','day','오늘의 꾸러미','날마다 하나',{g:400,kg:2,kw:1,st:15}],['w','week','이번 주 꾸러미','주마다 하나',{m:800,co:12,d:15,ks:2,kp:5,cp:5,kc:5}],['s','month','이달의 꾸러미','30일마다 하나',{m:2000,co:30,sk:60,ks:5,d:30,cp:10}],
 ['o','first','첫 결제 보상','결제 없이 그냥 받아요',{m:1000,co:15,ks:3,d:12}],['o','ace','에이스 시작 꾸러미','한 번만',{g:3000,st:100,sk:20,pa:20,kg:10,kw:10,kc:10}],['o','town','기지 시작 꾸러미','한 번만',{wo:150,so:100,g:2000}],['o','crew','동료 모집 꾸러미','한 번만',{kp:10,kd:10,m:500}],...[5,10,15,20,25,30,40,50,60,70,80,90,100].map(s=>['o','st'+s,`${s}단계 돌파 꾸러미`,`${s}단계를 격추하면 열려요`,{m:500+s*20,co:8+(s/5|0)*2,ks:2,g:s*200,q:s},s])];
const packG=k=>k==='d'?S.dy.g:k==='w'?S.wk.g:k==='s'?S.ps.g:S.pk,packOk=p=>!packG(p[0])['k_'+p[1]]&&S.stage>=(p[5]||0);
/* 일일 상점: 날짜로 정해지는 6칸 */
const DS=[[{w:10},'g',500],[{pa:10},'g',600],[{b:2},'g',700],[{d:10},'m',250],[{co:5},'m',350],[{b:5},'m',400],[{sk:12},'m',300],[{g:1500},'m',200],[{st:40},'m',300],[{w:15},'m',180],[{q:18},'g',700],[{wo:25,so:18},'g',600],[{kg:3},'m',240],[{kw:3},'m',260],[{kp:3},'m',330],[{ks:1},'m',250],[{kc:3},'m',240],[{kc:2,di:3},'g',900]],dayShop=()=>{const a=DS.map((x,i)=>[Math.sin((DAY()+1)*(i+3)*12.9898)*43758.5453%1,i]).sort((x,y)=>x[0]-y[0]);return a.slice(0,8).map(x=>x[1])};
const SS=[[{co:12},120,2],[{d:20},100,3],[{b:5},90,3],[{sk:20},100,2],[{pa:20},70,3],[{w:15},60,3],[{m:500},80,3],[{cp:4},80,3],[{ks:1},120,4],[{kp:4},110,3],[{q:30},60,5],[{wo:40,so:30},60,4],[{kc:4},100,4],[{di:5,rd:5},50,5]];

/* ---------- 드론 7종: 두 대까지 함께 난다. 별 1, 2, 4, 7, 10에서 능력이 열린다 ---------- */
const WING=[{id:'w0',n:'콩새',el:'phy',cd:.34,ab:['위로 총알을 쏴요','총알이 커져요','두 줄로 쏴요','더 빨리 쏴요','세 줄로 쏴요']},{id:'w1',n:'길잡이',el:'phy',cd:.6,ab:['가까운 적을 노려요','맞으면 작게 터져요','피해가 40% 늘어요','다른 적에게 튕겨요','한 발 더 쏴요']},
 {id:'w2',n:'쌍꼬리',el:'fire',cd:.62,ab:['대각선으로 2발 쏴요','4발을 쏴요','더 빨리 쏴요','6발을 쏴요','총알이 커지고 강해져요']},{id:'w3',n:'등대',el:'lit',cd:2.6,ab:['위로 광선을 쏴요','광선이 오래가요','가끔 큰 광선을 쏴요','광선이 굵어져요','피해가 60% 늘어요']},
 {id:'w4',n:'뭉치',el:'fire',cd:2.4,ab:['적에게 달려가 터져요','폭발이 강해져요','더 자주 달려가요','폭발이 넓어져요','옆의 적도 한 번 더 터뜨려요']},{id:'w5',n:'주먹이',el:'phy',cd:2.1,ab:['뚫고 갔다 돌아와요','주먹이 커져요','돌아올 때 2배로 아파요','더 자주 던져요','주먹 두 개를 던져요']},
 {id:'w6',n:'우레',el:'ele',cd:5,ab:['느려지는 전기장을 펴요','전기장이 넓어져요','오래 남아요','더 강해져요','적을 따라다녀요']}];
const DN=[0,8,20,38,62,95,140,200,280,380,500],DS5=[1,2,4,7,10],WS=3,dSt=i=>num(S.ds[WING[i].id]),dAb=i=>DS5.filter(x=>dSt(i)>=x).length;
const wingP=n=>[G.p.x+(n?50:-50),G.p.y+20+Math.sin(G.t*3+n*2)*4];
function wingTick(dt){if(S.stage<WS)return;S.dq.forEach((id,n)=>{const i=WING.findIndex(w=>w.id===id);if(i<0||!dSt(i))return;const w=WING[i],a=dAb(i),el=w.el,c=G.wc||(G.wc=[.5,.9]);c[n]-=dt;if(c[n]>0)return;const[x,y]=wingP(n),d=7*(1+dSt(i)*.22)*(1+num(G.b.wing)),e=near(x,y);if(!e&&i!==0){c[n]=.15;return}
  let cd=w.cd;const an=e?Math.atan2(e.y-y,e.x-x):-PI/2,Q=o=>P(el,{sp:'gun',x,y,v:560,z:22,h:[],...o});
  if(i===0){if(!e){c[n]=.15;return}spread(a>=5?3:a>=3?2:1,12,s=>Q({x:x+s,d:d*(a>=2?1.2:1),z:a>=2?28:20}));if(a>=4)cd*=.72}
  else if(i===1){Q({sp:'drone',a:an,d:d*1.7*(a>=3?1.4:1),ex:a>=2,bn:a>=4?1:0});if(a>=5)later(.12,()=>Q({sp:'drone',a:an,d:d*1.7*1.4,ex:true,bn:1}))}
  else if(i===2){spread(a>=4?6:a>=2?4:2,a>=2?.26:.6,s=>Q({sp:'mini',a:-PI/2+s,d:d*(a>=5?1.6:1),r:a>=5?11:7}));if(a>=3)cd*=.75}
  else if(i===3){const big=a>=3&&(G['wn'+n]=(G['wn'+n]||0)+1)%3===0;(G.wr||(G.wr=[]))[n]={t:a>=2?1:.6,w:(a>=4?18:11)*(big?2:1),d:d*.95*(a>=5?1.6:1)*(big?1.5:1),el}}
  else if(i===4){Q({sp:'rocket',a:an,v:420,hm:7,life:3,d:d*4.6*(a>=2?1.35:1),bm:46*(a>=4?1.4:1),z:28,tw:a>=5});if(a>=3)cd*=.72}
  else if(i===5){spread(a>=5?2:1,.5,s=>Q({sp:'saw',a:an+s,v:470,d:d*3.2,r:a>=2?20:14,z:a>=2?46:34,life:4,pc:999,rt:.5,db:a>=3}));if(a>=4)cd*=.7}
  else G.ZO.push({fl2:1,x:e.x,y:e.y,r:52*(a>=2?1.35:1),t:a>=3?4:2.6,d:d*.5*(a>=4?1.6:1),k:el,hunt:a>=5});c[n]=cd})}
function wing10(){(G.wr||[]).forEach((r,n)=>{if(r&&r.t>0){r.t-=.1;beam(wingP(n)[0],r.w,r.d,r.el)}});for(const z of G.ZO)if(z.fl2)for(const e of G.E)if(dist2(e,z)<(z.r+e.r)**2)e.slow=.5}

/* ---------- 비행기 기술: 별 1개부터. 고른 비행기 + 함께 쓸 두 대 ---------- */
const SKN=['참새 편대: 유도탄 6발','칼날 파도: 광선 파도 5줄기','서리 숨결: 적을 얼리고 총알을 지움','천둥 발톱: 번개 6줄기','불씨 뿌리기: 불길 4곳','독 꽃가루: 독안개 2곳'],SC=[5,10,20,35,55],stp=id=>num(S.ss[id]);
const skills=()=>[S.plane,...S.sq].filter((x,i,a)=>PLANES[x]&&a.indexOf(x)===i&&stp(PLANES[x].id)>0).slice(0,3);
function skillTick(dt){const L=skills(),c=G.kc||(G.kc={});for(const i of L){c[i]=(c[i]??4+i)-dt;if(c[i]>0)continue;const l=stp(PLANES[i].id),p=G.p,d=40*(1+l*.25);if(!near(p.x,p.y)){c[i]=.4;continue}c[i]=15-l;
  if(i===0)spread(6,.35,s=>P('phy',{sp:'rocket',a:-PI/2+s,v:320,d:d*1.1,hm:5,life:3,bm:46,z:28}));
  if(i===1)spread(5,.26,s=>P('lit',{sp:'wave',y:p.y-20,a:-PI/2+s,v:430,d:d*1.1,r:24,pc:99,h:[],z:56}));
  if(i===2){clearB(p.x,p.y,210);fx('burst',p.x,p.y,210,{f:8,l:.4});for(const e of[...G.E])if(dist2(e,p)<230**2){hit(e,d*.9,'ice');stun(e,1.2)}}
  if(i===3)for(let j=0;j<6;j++)later(j*.09,()=>{const e=pickOne(G.E);if(e){fx('zap',0,0,0,{pt:[e.x+rnd(-50,50),-10,e.x,e.y],l:.2});hit(e,d*1.2,'ele');sfx('zap')}});
  if(i===4)for(let j=0;j<4;j++){const e=pickOne(G.E);if(e)G.ZO.push({x:e.x,y:e.y,r:48,t:3,d:d*.16,k:'fire'})}
  if(i===5)for(let j=0;j<2;j++){const e=pickOne(G.E);if(e)G.ZO.push({gas:1,x:e.x,y:e.y,r:66,t:3.6,t0:3.6,d:d*.18})}}}
/* 조종사 능력 세기: 조종하면 1, 함께 타면 0.5 */
const pl=i=>S.pilot===i?1:S.bq.includes(i)&&S.own[PILOTS[i].id]?.5:0;

/* ---------- 부품, 외형, 도감 ---------- */
const PART={atk:['출력 톱니',l=>`모든 피해 +${l*4}%`],rate:['냉각 톱니',l=>`공격 속도 +${l*1.5}%`],hp:['방벽 볼트',l=>`최대 체력 +${l*12}`],crit:['정밀 나사',l=>`치명타 확률 +${l}%`],dr:['완충 고리',l=>`받는 피해 -${l*1.5}%`],ult:['축전 코일',l=>`필살기 충전 +${l*6}%`]},PC=l=>4+l*4,PM=10,PS5=5;
const SNC=[20,30,50,80,120],SNN={"gun":"황금 장대비","saw":"태양을 베는 달","shot":"축제의 일갈","rocket":"붉은 추적자","flame":"용의 설교자","meteor":"별빛 사형선고","ice":"수정 송곳","orb":"눈보라 파수꾼","bolt":"황금 이빨","hole":"보랏빛 심연","tesla":"백열의 분노","laser":"일곱 빛 시선","blade":"푸른 월광참","drone":"흰 까마귀의 눈","acid":"에메랄드 피","cloud":"숲의 장례","lance":"황금 사냥꾼","bubble":"진주빛 숨","fwork":"유성 장송곡","prism":"오로라 조각","mine":"황금 가시무덤","drill":"붉은 산을 뚫는 자","ball":"하얀 벼락","hammer":"황금 분쇄자"};
const DXT=[50,200,600,1500,4000],DXB=[1,5,15,40,100],dxN=(k,b)=>(b?DXB:DXT).filter(x=>num(S.fk[k])>=x).length,dxAll=()=>sum(Object.keys(S.fk).map(k=>dxN(k,k[0]==='B')));
/* 도감 칸: [이름표, 채운 단계, 단계마다 받을 보상]. 채운 기록은 S.dx, 받은 단계는 S.dxg */
const evFor=k=>Object.keys(EVV).filter(v=>!EVV[v][3]||WEAP[k].af.includes(EVV[v][3])),FOES=()=>Object.keys(FOE).filter(k=>!['rock','slim','mete','ast','arm'].includes(k));
const DXL={dex:()=>[...FOES().map(k=>['f_'+k,dxN(k,0),i=>({m:40+i*30,co:i>2?3:0})]),...BOSS.map((_,i)=>['f_B'+i,dxN('B'+i,1),j=>({m:80+j*40,co:1+j})])],
 dxw:()=>Object.keys(WEAP).flatMap(k=>[['w_'+k,{m:50}],...Object.keys(WEAP[k].br).map(b=>['b_'+k+'_'+b,{m:30,w:2}]),...evFor(k).map(v=>['v_'+k+'_'+v,{m:60,co:2}])].map(([a,r])=>[a,S.dx[a]?1:0,()=>r])),
 dxg:()=>[...Object.keys(PAS).map(k=>['p_'+k,S.dx['p_'+k]?1:0,()=>({m:40})]),...PLANES.concat(PILOTS).map(p=>['o_'+p.id,S.own[p.id]?1:0,()=>({m:100})]),...SLOT.flatMap(s=>[0,1,2,3,4,5].map(i=>['g_'+s[0]+i,S.got[s[0]+i]?1:0,()=>({m:40})])),...WING.map(w=>['d_'+w.id,num(S.ds[w.id])?1:0,()=>({m:80,d:3})]),...CHIP.map(c=>['h_'+c[0],num(S.cp[c[0]])?1:0,()=>({m:40})])]};
const dxCnt=t=>{const l=DXL[t]();return[l.filter(x=>x[1]).length,l.length]},dxHave=()=>sum(Object.keys(DXL).map(t=>dxCnt(t)[0])),dxRdy=t=>sum(DXL[t]().map(x=>Math.max(0,x[1]-num(S.dxg[x[0]]))));
function dxTake(t){const o=[],r={};for(const[k,n,f]of DXL[t]())for(let i=num(S.dxg[k]);i<n;i++){S.dxg[k]=i+1;addR(r,f(i))}o.push(...give(r));return o}
/* 처음 본 것이면 도감에 적고 true */
function dxAdd(k){const n=num(S.dx[k]);S.dx[k]=n+1;return!n}
const dxBr=k=>Object.keys(WEAP[k].br).every(b=>S.dx['b_'+k+'_'+b]),dxEv=k=>evFor(k).every(v=>S.dx['v_'+k+'_'+v]),dxW=k=>(dxBr(k)?.05:0)+(dxEv(k)?.1:0);
/* 칩: 종류마다 모은 개수로 단계가 오르고, 세 개까지 끼운다 */
const CHIP=[['phy','물리 칩','물리 무기 피해'],['fire','화염 칩','화염 무기 피해'],['ice','냉기 칩','냉기 무기 피해'],['ele','전기 칩','전기 무기 피해'],['lit','빛 칩','빛 무기 피해'],['poi','독 칩','독 무기 피해'],['all','공격 칩','모든 피해'],['big','사냥 칩','정예와 보스 피해']],CN=[1,3,7,15,30,60],CS=3,cLv=k=>CN.filter(x=>num(S.cp[k])>=x).length,cPct=k=>cLv(k)*(k==='all'?4:k==='big'?8:10);
/* 에이스 각성: 별핵으로 순서대로 연다 */
const AWK=[['atk',.05,'모든 피해 +5%'],['hp',25,'최대 체력 +25'],['crit',.03,'치명타 확률 +3%'],['rate',.03,'공격 속도 +3%'],['boss',.08,'정예와 보스 피해 +8%']],AM=42,awk=()=>num(S.pr.awk),AC2=l=>Math.min(100,8+l*5);
/* 은하 보물찾기: 주마다 새 지도, 하루 4칸 */
const DIG=25,DIGN=4,digR=i=>{const v=Math.abs(Math.sin((WEEK()+1)*(i+7)*78.233)*43758.5453)%1;return v<.08?{co:15,m:300}:v<.2?{b:3}:v<.34?{cp:3}:v<.48?{d:8}:v<.62?{sk:8}:v<.76?{pa:10}:v<.88?{m:150}:{g:500}};
/* 이 파일의 성장 효과를 bonus()에 더한다 */
function metaBonus(b){const q=k=>num(S.pr[k]);b.atk+=q('atk')*.04+dxAll()*.01+sum(PLANES.map(p=>stp(p.id)))*.02+stp(PLANES[S.plane].id)*.04;b.hp+=q('hp')*12+sum(PILOTS.map(p=>stp(p.id)))*5;b.atk+=sum(PILOTS.map(p=>stp(p.id)))*.01;b.rate+=q('rate')*.015;b.crit+=q('crit')*.01;b.dr+=q('dr')*.015;b.ult+=q('ult')*.06;b.atk+=ttl()*.03;b.hp+=ttl()*10;b.wx={};for(const k in WEAP)b.wx[k]=dxW(k);b.el={};for(const k of S.cq){const v=cPct(k)/100;if(k==='all')b.atk+=v;else if(k==='big')b.boss+=v;else b.el[k]=v}for(let i=0;i<awk();i++){const a=AWK[i%AWK.length];b[a[0]]+=a[1]}return b}

/* ---------- 저장 합치기 ---------- */
const metaBlank=()=>({cu:{},tot:{},dy:{i:0,c:{},g:{}},wk:{i:0,c:{},g:{}},ps:{i:0,x:0,g:{}},ev:{i:0,e:0,s:0,g:{}},gg:{},ac:{},at:0,ad:0,fs:0,fg:{},pt:0,ch:{},sc:{},pk:{},df:{},ds:{},dq:[],ss:{},sq:[],bq:[],pr:{},sn:{},sw:'',fk:{},dx:{},dxg:{},cp:{},cq:[],ie:{},iu:{},gx:{},eg:{},pf:{},tw:{},tc:{},wa:{},wi:{},ms:{},cd:{},cl:{},cs:[0,6,18],m7:0,fo:{},fq:[],fi:0,ta:{},bw:{}});
function metaMerge(o,a,b,s){const mm=(x={},y={})=>{const r={};for(const k of new Set([...Object.keys(x||{}),...Object.keys(y||{})]))r[k]=Math.max(num(x?.[k]),num(y?.[k]));return r},per=(x,y)=>{x=x||{i:0};y=y||{i:0};if(num(x.i)!==num(y.i)){const z=num(x.i)>num(y.i)?x:y;return per(z,z)}const r={i:num(x.i),c:mm(x.c,y.c),g:mm(x.g,y.g)};for(const k of['x','e','s'])r[k]=Math.max(num(x[k]),num(y[k]));return r};
 for(const k of['cu','tot','gg','ac','fg','ch','sc','pk','df','ds','ss','pr','sn','fk','dx','dxg','cp','ie','iu','gx','pf','tw','tc','wa','ms','cd','cl','ta','bw','fo'])o[k]=mm(a[k],b[k]);for(const k of['dy','wk','ps','ev'])o[k]=per(a[k],b[k]);for(const k of['at','ad','pt'])o[k]=Math.max(num(a[k]),num(b[k]));const f=[num(a.fs),num(b.fs)].filter(Boolean);o.fs=f.length?Math.min(...f):0;
 for(const k of['dq','sq','bq'])o[k]=Array.isArray(s[k])?s[k].slice(0,2):[];o.dq=o.dq.filter(d=>o.ds[d]);o.cq=(Array.isArray(s.cq)?s.cq:[]).filter(c=>o.cp[c]).slice(0,3);o.m7=1;o.cs=Array.isArray(s.cs)?[...new Set(s.cs.map(Number))].filter(i=>i>=0&&i<24).slice(0,6):[0,6,18];o.wi={...(s.wi||{})};for(const[sl]of SLOT){const e=s.eg?.[sl];if(e&&itP(e)&&num(o.ie[e])>num(o.iu[e]))o.eg[sl]=e}o.sw='';o.fi=clamp(num(s.fi)|0,0,2);o.fq=[0,1,2].map(i=>{const q=Array.isArray(s.fq)&&s.fq[i],w=Array.isArray(q?.w)?q.w:i||!WEAP[s.sw]?[]:[s.sw],b={};for(const k in q?.b||{})if(WEAP[k]&&Array.isArray(q.b[k]))b[k]=[0,1,2].map(n=>WEAP[k].br[q.b[k][n]]?q.b[k][n]:'');return{w:[0,1,2].map(n=>WEAP[w[n]]?w[n]:''),b}});return o}

/* 한 판이 끝날 때 공통으로 적는 것 */
function runStat(g,win){cnt('run');g.psx=passRun(win);earn('di',win?2:1);earn('rd',win?2:1);if(g.kills)cnt('kill',g.kills);if(g.bk)cnt('boss',g.bk);if(g.ek)cnt('elite',g.ek);if(g.ul)cnt('ult',g.ul);S.tot.lvM=Math.max(num(S.tot.lvM),g.lv);
 const ws=Object.values(g.W),np=Object.keys(g.ps).length,H=(k,c)=>{if(c)S.tot['h_'+k]=1};H('tri',ws.filter(w=>w.evo).length>2);H('full',ws.length>4&&np>5);H('fast',g.fb);H('moon',new Date().getHours()<4);
 if(win&&!g.ch&&!g.endless){if(!g.hits)cnt('nohit');H('noh',!g.hits);H('edge',g.p.hp<=10);H('solo',ws.length===1);H('bare',!np);H('calm',!g.ul);H('back',g.rv)}for(const k in g.fk||{})S.fk[k]=num(S.fk[k])+g.fk[k];const e=evGain(g);S.ev.e=num(S.ev.e)+e;return e}
