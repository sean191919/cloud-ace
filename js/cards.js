/* 전투 보조 카드: 모아서 강화하고, 골라 끼우면 싸우는 동안 저절로 효과가 나온다.
   같은 무늬를 2장, 4장 끼우면 조합 효과가 더해진다. 주사위판, 낚시, 재화 안내의 규칙도 여기에 있다. */
const CSU=[['해','#ff7a2a',[['atk',.06],['atk',.2]]],['구름','#4fb4ff',[['hp',25],['hp',90]]],['번개','#b48bff',[['rate',.04],['rate',.12]]],['별','#7ddc5a',[['xp',.06],['gold',.3]]]];
const CLN=[1,2,4,7,12,20,32,50,75,110],CMX=CLN.length,CST=[0,6,18]; // 처음부터 갖고 있는 세 장
const cHv=i=>num(S.cd[i])+(CST.includes(i)?1:0),cL=i=>cHv(i)?Math.max(1,Math.min(CMX,num(S.cl[i]))):0,cV=(i,l=cL(i))=>1+.15*(Math.max(1,l)-1),cSu=i=>i/6|0,cSl=()=>3+(S.stage>=8)+(S.stage>=20)+(S.stage>=40);
const cEq=()=>S.cs.filter(i=>CDS[i]&&cHv(i)).slice(0,cSl()),cG=i=>Math.round(120*1.7**(cL(i)-1)*CDS[i][1]),cUp=i=>cL(i)>0&&cL(i)<CMX&&cHv(i)>=CLN[cL(i)]&&gold()>=cG(i);
const pcT=x=>Math.round(x*100)+'%',foes=()=>G.E.filter(e=>!e.dead&&e.y>-10&&e.k!=='rock');
function zapN(n,d){for(let j=0;j<n;j++)later(j*.08,()=>{const e=pickOne(foes());if(e){fx('zap',0,0,0,{pt:[e.x+rnd(-50,50),-10,e.x,e.y],l:.22});fx('burst',e.x,e.y,40,{f:9,l:.25});hit(e,d,'ele');sfx('zap')}})}
/* [이름, 희귀도 1~4, 몇 초마다, 설명(세기, 단계), 늘 켜져 있는 능력, 시간이 되면 하는 일(아직 쓸 데가 없으면 1)] */
const CDS=[
 ['유성 낙하',1,12,v=>`12초마다 가장 튼튼한 적에게 유성이 떨어져요. 위력 ${pcT(v*1.8)}`,0,v=>{const e=foes().sort((a,b)=>b.hp-a.hp)[0];if(!e)return 1;G.ZO.push({met:1,x:e.x,y:e.y,r:80,t:.45,d:180*v})}],
 ['폭죽 다발',1,0,v=>`적을 40마리 물리칠 때마다 큰 폭죽이 터져요. 위력 ${pcT(v*1.2)}`],
 ['성난 아기 용',2,0,v=>`체력이 절반 아래면 모든 피해 +${pcT(v*.3)}`],
 ['사냥꾼의 눈',2,0,v=>`정예나 보스가 있으면 치명타 확률 +${pcT(v*.12)}`],
 ['불꽃 발자국',3,8,v=>`8초마다 적 발밑 4곳에 불길이 솟아요. 위력 ${pcT(v*.16)}씩 계속`,0,v=>{const a=foes();if(!a.length)return 1;for(let j=0;j<4;j++){const e=pickOne(a);G.ZO.push({x:e.x,y:e.y,r:56,t:3.4,d:16*v,k:'fire'})}}],
 ['태양의 왕관',4,0,v=>`필살기를 쓰면 모든 적을 한 번 더 태워요. 위력 ${pcT(v*4)}`,v=>[['ult',.1*v]]],
 ['구름 방패',1,20,v=>`${Math.round(20/v)}초마다 공격을 한 번 막는 방패가 생겨요`,0,()=>{if(G.sh)return 1;G.sh=1}],
 ['구급상자',1,0,v=>`체력이 35% 아래로 내려가면 ${pcT(v*.25)} 회복해요. 60초마다 한 번`],
 ['고슴도치',2,0,v=>`맞으면 둘레의 총알을 지우고 터져요. 위력 ${pcT(v*1.5)}`],
 ['바람막이',2,14,v=>`${Math.round(14/v)}초마다 가까운 적 총알을 날려 버려요`,0,()=>{if(!G.EB.some(b=>dist2(b,G.p)<190**2))return 1;clearB(G.p.x,G.p.y,210);fx('ring',G.p.x,G.p.y,210,{l:.4});sfx('slash')}],
 ['무지개 다리',3,0,v=>`레벨이 오를 때마다 체력 ${Math.round(v*4)}% 회복, 최대 체력 +${Math.round(v*20)}`,v=>[['lvh',.04*v],['hp',20*v]]],
 ['불사조의 깃털',4,0,v=>`한 판에 한 번 더 되살아나고, 최대 체력 +${Math.round(v*40)}`,v=>[['life',1],['hp',40*v]]],
 ['번개 구름',1,6,v=>`6초마다 번개 2줄기가 떨어져요. 위력 ${pcT(v*.7)}`,0,v=>{if(!foes().length)return 1;zapN(2,70*v)}],
 ['날개 자명종',1,24,v=>`24초마다 ${(2*v).toFixed(1)}초 동안 적 총알이 느려져요`,0,v=>{if(G.EB.length<6)return 1;G.tw=Math.max(G.tw,2*v);fx('ring',G.p.x,G.p.y,W,{l:.6})}],
 ['번개 운동화',2,0,v=>`적을 35마리 물리칠 때마다 ${(3*v).toFixed(1)}초 동안 공격이 1.4배 빨라져요`],
 ['전기 그물',2,11,v=>`11초마다 가까운 적 5마리를 ${(1.2*v).toFixed(1)}초 멈춰요`,0,v=>{const u=[];for(let j=0;j<5;j++){const e=near(G.p.x,G.p.y,1e9,u);if(!e)break;u.push(e);stun(e,1.2*v);hit(e,40*v,'ele');fx('burst',e.x,e.y,46,{f:9,l:.3})}if(!u.length)return 1;sfx('zap')}],
 ['연속 주먹',3,0,v=>`쉬지 않고 물리칠수록 공격이 빨라져요. 최대 +${pcT(v*.3)}`],
 ['구름 신의 망치',4,0,v=>`정예나 보스가 나타나면 번개 12줄기가 쏟아져요. 위력 ${pcT(v*1.6)}`,v=>[['boss',.1*v]]],
 ['별 자석',1,13,v=>`13초마다 화면의 경험치를 모두 끌어와요. 경험치 +${pcT(v*.03)}`,v=>[['xp',.03*v]],()=>{if(!G.IT.some(i=>i.k!=='chest'&&!i.m))return 1;for(const o of G.IT)if(o.k!=='chest')o.m=1}],
 ['황금 비',1,16,v=>`16초마다 금화 5개가 떨어져요. 금화 +${pcT(v*.1)}`,v=>[['gold',.1*v]],v=>{for(let j=0;j<5;j++)drop('coin',rnd(40,W-40),rnd(40,H*.4),(3+G.stage)*v)}],
 ['책벌레',2,0,(v,l)=>`경험치 +${pcT(v*.08)}${l>4?', 레벨 업 1번 하고 출격':' (5단계: 레벨 업 1번 하고 출격)'}`,(v,l)=>[['xp',.08*v],['lvs',l>4?1:0]]],
 ['네잎클로버',2,0,(v,l)=>`다시 뽑기 +${l>4?2:1}번, 치명타 확률 +${pcT(v*.02)}`,(v,l)=>[['rol',l>4?2:1],['crit',.02*v]]],
 ['꼬마 편대',3,12,v=>`12초마다 비행기 편대가 유도탄 8발을 쏴요. 위력 ${pcT(v*.6)}`,0,v=>{if(!foes().length)return 1;for(let j=0;j<8;j++)later(j*.06,()=>P('phy',{sp:'rocket',x:W*(j+.5)/8,y:H+8,v:420,d:60*v,hm:5,life:3,bm:46,z:28}));sfx('rocket')}],
 ['소원 별',4,80,v=>`${Math.round(80/v)}초마다 레벨 업 카드를 한 번 더 골라요`,0,()=>{G.pend++;say('소원 별!',1.2,'#ffd84a');sfx('chest')}]];
const cFast=new Set([6,9,23]); // 세질수록 더 자주 나오는 카드
function cardBonus(b){const a=cEq();for(const i of a)if(CDS[i][4])for(const[k,v]of CDS[i][4](cV(i),cL(i)))addB(b,k,v);CSU.forEach((s,j)=>{const n=a.filter(i=>cSu(i)===j).length;if(n>1)addB(b,...s[2][0]);if(n>3)addB(b,...s[2][1])})}
/* ---------- 전투 ---------- */
const cOn=i=>(G.cs||(G.cs=cEq())).includes(i),cFl=i=>{(G.cf||(G.cf={}))[i]=.7};
function cardTick(dt){const a=G.cs||(G.cs=cEq());if(!a.length)return;const c=G.cc||(G.cc={}),f=G.cf||(G.cf={});for(const i in f)f[i]=Math.max(0,f[i]-dt);
 for(const i of a){const q=CDS[i];if(!q[5])continue;const v=cV(i),T=q[2]/(cFast.has(i)?v:1);c[i]=(c[i]??T*.6)-dt;if(c[i]>0)continue;if(q[5](v))c[i]=.3;else{c[i]=T;cFl(i)}}
 G.cdp=cOn(2)&&G.p.hp<maxhp()*.5?.3*cV(2):0;const big=G.E.some(e=>!e.dead&&(e.isB||e.elite));G.cdc=cOn(3)&&big?.12*cV(3):0;G.cbt=(G.cbt||0)-dt;if(G.cbt<=0)G.cbo=0;G.cdr=cOn(16)?Math.min(.3,num(G.cbo)*.006)*cV(16):0;if(c[7]>0)c[7]-=dt;
 if(cOn(17))for(const e of G.E)if((e.isB||e.elite)&&!e.tg&&e.y>20){e.tg=1;cFl(17);for(let j=0;j<12;j++)later(j*.07,()=>{const t=e.dead?pickOne(foes()):e;if(t){fx('zap',0,0,0,{pt:[t.x+rnd(-70,70),-10,t.x,t.y],l:.22});hit(t,160*cV(17),'ele');sfx('zap')}})}}
function cardKill(){G.cbo=num(G.cbo)+1;G.cbt=1.6;const n=G.ckn=num(G.ckn)+1;if(n%40===0&&cOn(1)){const v=cV(1);cFl(1);for(let j=0;j<4;j++)later(j*.14,()=>{const e=pickOne(foes());boom(e?e.x:rnd(60,W-60),e?e.y:rnd(80,H*.5),84,120*v,'fire',13);sfx('blast')})}if(n%35===0&&cOn(14)){cFl(14);G.qk=Math.max(G.qk,3*cV(14))}}
function cardHurt(){const p=G.p;if(cOn(8)){cFl(8);clearB(p.x,p.y,150);boom(p.x,p.y,150,150*cV(8),'phy')}if(cOn(7)&&p.hp>0&&p.hp<maxhp()*.35&&!(G.cc?.[7]>0)){(G.cc||(G.cc={}))[7]=60;cFl(7);p.hp=Math.min(maxhp(),p.hp+maxhp()*.25*cV(7));sfx('heal');say('구급상자!',1,'#7dffb0')}}
function cardUlt(){if(!cOn(5))return;cFl(5);later(.35,()=>{fx('ring',W/2,H*.4,H,{l:.6});shake=12;for(const e of[...G.E]){fx('burst',e.x,e.y,54,{f:1,l:.35});hit(e,400*cV(5),'fire')}sfx('ult')})}
/* 왼쪽에 끼운 카드와 남은 시간을 보여 준다 */
function cardHud(){const a=G.cs||[],y0=G.boss?166:134;a.forEach((i,n)=>{const f=G.cf?.[i]||0,x=19,y=y0+n*31,z=25*(1+f*.55),c=GR[CDS[i][1]][1];ctx.globalAlpha=f>0?1:.82;if(f>0)dp('g_gold',x,y,z/26,0,f,1);ctx.fillStyle='#0a1024d0';ctx.strokeStyle=c;ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(x-z/2,y-z/2,z,z,5);ctx.fill();ctx.stroke();spr('cards',i,x,y,z*.9);if(CDS[i][5]||i===7&&G.cc?.[7]>0){const T=i===7?60:CDS[i][2]/(cFast.has(i)?cV(i):1),q=clamp((G.cc?.[i]??T)/T,0,1);ctx.fillStyle='#050a1ab0';ctx.fillRect(x-z/2+1,y-z/2+1,z-2,(z-2)*q)}});ctx.globalAlpha=1}

/* ---------- 하늘 여행: 주사위판 스무 칸 ---------- */
const DCT=[{m:200},{g:500},{kg:1},{q:9},{m:60},{kc:1},{wo:12},{co:4},{g:800},{st:20},{ks:1},{q:12},{kw:1},{m:80},{so:10},{tk:1},{pa:8},{kp:1},{g:600},{kd:1}],DLAP=n=>n%5===0?{gs:1,ks:3,m:800}:{kg:3,kc:2,co:8,m:200},dPos=()=>num(S.tot.step)%20;
function dRoll(){if(!pay('di',1))return null;const n=1+(R()*6|0),a=num(S.tot.step),b=a+n;S.tot.step=b;const r={...DCT[b%20]};let lap=0;if((b/20|0)>(a/20|0)){lap=b/20|0;addR(r,DLAP(lap))}const o=give(r);save();return{n,a,b,o,lap}}
/* ---------- 구름 낚시 ---------- */
const FSH=[['꼬마 구름고기',58,4,{g:400,st:8},[8,40]],['황금 잉어',28,5,{m:120,co:3},[30,90]],['무지개 고래',4,6,{ks:2,co:15,m:400},[300,900]],['보물 문어',10,7,{kg:2,kc:1,q:12},[60,200]]],FSN=25;
function fCatch(good){S.tot.fc=num(S.tot.fc)+1;let q=R()*100,i=0;while(i<3&&(q-=FSH[i][1])>=0)i++;if(num(S.tot.fc)%FSN===0)i=2;const f=FSH[i],c=Math.round(rnd(...f[4])*(good?1.25:1)),k='fw'+i,rec=c>num(S.tot[k]);if(rec)S.tot[k]=c;S.tot['fn'+i]=num(S.tot['fn'+i])+1;const o=give(addR({},f[3],good?2:1));save();return{i,c,rec,o}}
const dayGift=k=>!S.dy.g['gf_'+k];

/* ---------- 재화 안내: [이름표, 얻는 곳, 쓰는 곳, 바로 갈 화면] ---------- */
const CGD=[['g','출격, 황금 동굴, 금 채굴기, 순찰','장비 부위 강화, 무기 연구, 연구, 기지','dun'],['m','저절로 쌓임, 첫 격추, 별 보상, 다이아 광산, 레이저 채굴기','열쇠가 모자랄 때 뽑기, 비행기, 연구 바로 끝내기','pack'],['q0','설계도 창고, 임무, 출격, 교역 부두','부위 강화. 부위마다 자기 설계도가 들어요','dun'],['kg','임무, 꾸러미, 주사위판','장비 상자','box'],['kw','임무, 순찰, 상점','무기 상자','box'],['kp','조종사 수련장, 임무','조종사 초대','box'],['kd','임무, 상점','드론 알','box'],['ks','주간 임무, 별 보상, 5단계마다 첫 격추','전설 상자. 가장 귀하니 모아서 10번에 쓰세요','box'],['kc','임무, 꾸러미, 주사위판, 낚시','카드 팩','box'],['co','별핵 심연, 보스 토벌, 업적','비행기 별, 무기 각성, 별자리 각성','awk'],['st','뽑기 1번에 2개, 출격, 별 도전','별동전 상점에서 원하는 것과 교환','sshop'],['wo','버려진 정거장, 합금 작업대, 임무','기지 시설','town'],['so','버려진 정거장, 연료 크레인, 임무','기지 시설','town'],['pa','유성 돌파, 순찰','부품 강화','part'],['sk','도전, 상점','무기 외형','skin'],['tk','임무, 주사위판','돌림판','whl'],['di','날마다 3개, 출격할 때마다','하늘 여행 주사위판','dice'],['rd','날마다 3개, 출격할 때마다','구름 낚시','fish']];
const GEMT=['무료 1번과 열쇠를 먼저 쓰세요. 열쇠가 모자란 만큼만 보석이 들어요.','보석은 10번 뽑기에 쓰면 10% 싸고 영웅 등급 이상이 꼭 하나 나와요.','확정까지 몇 번 남았는지 보고, 끝까지 갈 만큼 모았을 때 전설 상자를 여세요.','뽑을 때마다 별동전이 쌓여요. 별동전 상점에서 원하는 것을 고를 수 있어요.'];
