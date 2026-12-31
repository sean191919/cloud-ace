/* 전투: 한 판의 상태는 G 하나에 들어 있다 */
let G=null,mode='load',sel=1,held=false,pid=null,lx=0,ly=0,shake=0,bgY=0,tx=200,ty=600;const SPD=[1.3,1.6,2],SNS=[1.2,1.5,1.9];
const bioI=()=>((G?G.stage:sel)-1)%6;
const WL=k=>num(S.wl[k]),has=(k,b)=>!!G.W[k]?.br[b];
const dm=k=>G.W[k]?G.W[k].dmg*(1+.08*WL(k))*(1+.1*num(S.sn[k]))*(G.W[k].evo?num(S.wa[k])>2?2:1.7:1)*(1+.2*num(S.wa[k]))*(1+num(G.b.wx?.[k]))*(k===pW()?1.15:1)*(G.W[k].fu?1.2:1):1,ar=k=>(G.W[k]?G.W[k].area:1)*(1+.08*(G.ps.area||0)),du=k=>G.W[k]?G.W[k].dur:1;
const newW=()=>({n:1,dmg:1,rate:1,area:1,dur:1,crit:0,bs:1,br:{},evo:0,ev:'',c:0});
function addW(k){const w=G.W[k]=newW();if(dxAdd('w_'+k))dS=true;if(WL(k)>=5)put(w,rndAf(k,0));wMile(k,w);const q=sqB(k);for(const b of q)if(b)w.br[b]=1;for(let n=skN(k)-Object.keys(w.br).length;n>0;n--)w.br[pickOne(Object.keys(WEAP[k].br).filter(b=>!w.br[b]))]=1}
const put=(w,af)=>{for(const[a,v]of af)w[a]+=v},pickOne=a=>a[R()*a.length|0];

const startAll=ch=>{for(const k of sqW().slice(0,ch?.ru?.includes('few')?2:3))addW(k)},keep=now=>{if(!G.ch){const r=snap();if(r)runPut(r,now)}};
function start(stage,endless,r,ch){labs();fresh();const B=bonus();
 G={stage,endless,ch:ch||null,bk:0,fk:{},dmg:0,hits:0,hx:1,ebv:1,sw:1,rt:1,wmax:0,bT:0,lim:0,b:B,t:0,ts:1,p:{x:W/2,y:H*.75,hp:100,inv:1.5,tilt:0},W:{},ps:{},cd:{},lv:1,xp:0,gold:0,kills:0,E:[],PB:[],EB:[],IT:[],FX:[],NU:[],EV:[],ZO:[],HZ:[],elite:0,bossN:0,boss:null,sp:1,pend:0,chest:0,rolls:2+num(S.rs.r4)+2*pl(5)+num(B.rol),life:num(S.rs.r5)+1+num(B.life),ult:B.ults?100:20*taM('t10'),mega:0,las:0,fla:0,done:0,warn:0,ck:0,wave:1,PT:[],hs:0,slo:0,mz:0,sh:0,qk:0,qn:0,tw:0,tc:{},ek:0,ul:0,rv:0,fb:0,bt:0,bkt:99,lgn:0,hm:ch||endless?0:r?num(r.hm):dif};
 fnInit(r,ch);startAll(ch);G.pend=num(S.rs.r2)+num(B.lvs);G.lv+=G.pend;if(!r)foInit();G.p.hp=maxhp();
 if(r){for(const k of['t','xp','gold','kills','elite','bossN','rolls','life','ult','pend','chest','bk','ek','ul','rv','hits','fb','lgn'])G[k]=num(r[k]);if(r.hits===undefined)G.hits=G.ul=1;for(const k in r.fk||{})G.fk[k]=num(r.fk[k]);G.lv=Math.max(1,num(r.lv));G.W={};G.ps={};
  for(const k in WEAP)if(r.W?.[k]){const a=r.W[k],w=G.W[k]=newW();w.n=clamp(num(a.n)|0,1,12);for(const f of['dmg','rate','area','dur'])w[f]=Math.max(1,num(a[f]));w.crit=num(a.crit);w.bs=Math.max(1,num(a.bs));w.evo=a.evo?1:0;w.ev=EVV[a.ev]?a.ev:'';for(const b in WEAP[k].br)if(a.br?.[b]){w.br[b]=1;num(S.dx['b_'+k+'_'+b])||dxAdd('b_'+k+'_'+b)}num(S.dx['w_'+k])||dxAdd('w_'+k);if(w.ev)num(S.dx['v_'+k+'_'+w.ev])||dxAdd('v_'+k+'_'+w.ev)}
  for(const k in G.W){const b=r.W[k].fu;if(b&&G.W[b]?.evo&&G.W[k].evo&&r.W[b]?.fu===k)G.W[k].fu=b}if(!Object.keys(G.W).length)startAll();
  for(const k in PAS)if(r.ps?.[k]){G.ps[k]=clamp(num(r.ps[k]),1,5);num(S.dx['p_'+k])||dxAdd('p_'+k)}foInit();G.p.hp=clamp(num(r.hp),1,maxhp())}
 tx=G.p.x;ty=G.p.y;mode='play';held=false;pid=null;show('hud');say(endless?'끝없는 하늘':`${stage}. ${BIO[bioI()].n}${G.hm?' '+HM[G.hm][0]:''}`,2);if(ch)chInit();G.al=alv();S.runs++;save()}
/* 스테이지에서만 PACE배로 흐르는 성장 시간. 끝없는 하늘과 도전은 그대로 */
const pcG=g=>g.endless||g.ch?1:PACE,gT=g=>g.t*pcG(g);
const say=(t,s=1.4,c='#fff')=>{G.msg=[t,s,c]};
const maxhp=()=>(100+G.b.hp+20*(G.ps.hp||0))*G.hx;
const pow=()=>fnPow()*foPow()*taPow()*(1+num(G.cdp))*(1+G.b.atk)*(1+.12*(G.ps.atk||0)),rate=()=>(1+.1*(G.ps.spd||0))*(1+G.b.rate+(held?0:G.b.calm))*G.rt*(G.qk>0?1.4:1)*(1+num(G.cdr))*foRate()*fnRate();
const isM=()=>!G.endless&&!G.ch,hard=()=>isM()?stHp(G.stage)*HMh[G.hm||0]:(1+(G.stage-1)*.42+(G.stage-1)**2*.055+(G.endless?G.t/75+(G.t/170)**2.4:0))*HMh[G.hm||0]*sqH(G.stage);
const snap=()=>G&&!G.ch&&!G.done&&mode!=='over'?{stage:G.stage,endless:G.endless,t:G.boss?Math.max(0,G.t-1):G.t,lv:G.lv,xp:G.xp,gold:G.gold,kills:G.kills,elite:G.boss?.mid?G.elite-1:G.elite,bossN:G.boss&&!G.boss.mid?G.bossN-1:G.bossN,rolls:G.rolls,life:G.life,ult:G.ult,pend:G.pend,chest:G.chest,bk:G.bk,ek:G.ek,ul:G.ul,rv:G.rv,hits:G.hits,fb:G.fb,lgn:G.lgn,hm:G.hm,fk:G.fk,W:G.W,ps:G.ps,hp:G.p.hp,fn:fnSnap()}:null;
const need=l=>4+l*1.7+l*l*.055,later=(t,f)=>G.EV.push({t,f}),dist2=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2;
/* 보스를 18초 안에 못 잡으면 점점 화를 낸다: 더 아프고 더 자주 쏜다 */
const rage=()=>isM()&&G.boss&&!G.boss.mid?clamp((G.t-G.bt-18)/30,0,1.5):0;
const edmg=()=>isM()?stDm(G.stage)*HMd[G.hm||0]*(1+rage()):(9+G.stage*1.5+Math.min(G.stage,60)**2*.075+(G.endless?G.t/60:0))*HMd[G.hm||0];

/* 판 안에서 적이 세지는 정도: 스테이지는 무기가 자라는 만큼 뒤로 갈수록 더 가파르게 */
const eas=()=>.45+.55*clamp(G.t/50,0,1); // 시작 50초는 무른 적부터
const rgT=()=>(1+gT(G)/110)*(isM()?1+RGK*(gT(G)/210)**2:1);
/* ---------- 적 ---------- */
function foe(k,x,y,o={}){const b=FOE[k]||{hp:16,r:14,xp:0,w:'phy'},e={k,x,y,r:b.r,xp:b.xp,weak:b.w,hp:b.hp*hard()*rgT()*(isM()&&!o.isB?.7*eas():1),vx:0,vy:60,a:0,t:0,lt:0,ft:rnd(1,2),slow:0,frz:0,fl:0,wk:0,s:rnd(0,TAU),...o};if(o.fod){e.hp=(isM()?FODH*eas():13)*hard()*rgT();e.r=Math.min(14,b.r*.8);e.xp=isM()?1/CNT:1}if(o.elite){e.hp*=15;e.r*=1.9;e.xp=0}if(o.mul)e.hp*=o.mul;e.hp*=fnHp(e);e.mx=e.hp;G.E.push(e);return e}
function wave(){if(CH[G.ch?.k]?.m==='ast')return;if(G.ch?.k==='meteor'||CH[G.ch?.k]?.m==='rain'){meteors();return}const t=gT(G)+(G.stage-1)*12,f=G.endless?BIO[(G.t/70|0)%6].f:BIO[bioI()].f,pool=f.filter((_,i)=>t>=[0,0,18,45,75][i]),k=pickOne(pool.slice(0,2).concat(pool)),x=rnd(50,W-50),n=1+Math.min(3,gT(G)/70|0);
 const line=(m,g,o)=>{for(let i=0;i<m;i++)foe(k,x,-24-i*g,o(i))};
 if(k==='bat')line(4+n,31,i=>({vy:78,bx:x,am:42}));
 else if(k==='bee')for(let i=0;i<2+n;i++)foe(k,clamp(x+(i-1.5)*44,20,W-20),-20-Math.abs(i-1.5)*18,{vy:95});
 else if(k==='jelly'||k==='ufo'||k==='snip')for(let i=0;i<1+(n>>1);i++)foe(k,rnd(40,W-40),-24,{ty:rnd(80,H*.34)});
 else if(k==='puff'||k==='beet')for(let i=0;i<1+(k==='puff'?n>>1:0);i++)foe(k,rnd(45,W-45),-30-i*44,{vy:k==='puff'?40:30});
 else if(k==='turt'||k==='mole')foe(k,x,-30,{ty:rnd(76,H*.26)});
 else if(k==='fish')for(let i=0;i<1+n;i++)later(i*.35,()=>foe('fish',rnd(30,W-30),-24,{ty:44}));
 else if(k==='crow')for(let i=0;i<1+n;i++)later(i*.4,()=>foe('crow',-30,-20,{d:x<W/2?1:-1}));
 else if(k==='gull'){const d=x<W/2?1:-1,y=rnd(80,H*.27);for(let i=0;i<1+n;i++)foe('gull',(d>0?-30:W+30)-d*i*52,y+(i%2)*26,{d})}}
/* 떼: 약한 적이 한꺼번에 몰려온다. 그림은 그 지역의 적, 움직임은 박쥐(흔들며 내려오기)나 말벌(쫓아오기) */
function swarm(){const t=gT(G),B=G.endless?BIO[(G.t/70|0)%6].f:BIO[bioI()].f,k=pickOne(B.slice(0,t<40?2:t<90?3:5)),n=Math.round(Math.min(16,7+(Math.min(G.stage,20)*.25|0)+(t/45|0))*(isM()?CNT:1)),x=rnd(90,W-90),s=R()<.5?-1:1,q=R(),f=(X,Y,o)=>foe(k,clamp(X,-24,W+24),Y,{fod:1,...o});
 if(q>.9&&t>30){const m=Math.min(14,n);for(let i=0;i<m;i++){const a=PI+(i+.5)*PI/m;f(clamp(G.p.x+Math.cos(a)*250,-20,W+20),Math.max(-24,G.p.y+Math.sin(a)*330),{mv:'bee',vx:0,vy:0})}}
 else if(q>.8)for(let i=0;i<n;i++)f(x+rnd(-34,34),-24-rnd(0,70),{mv:'bee',vy:118});
 else if(q<.24)for(let i=0;i<n;i++){const d=i-(n-1)/2,X=clamp(x+d*25,16,W-16);f(X,-24-Math.abs(d)*15,{mv:'bat',vy:82,bx:X,am:12})}
 else if(q<.44)for(const j of[0,1])for(let i=0;i<n/2;i++){const X=j?W*.76:W*.24;f(X,-24-i*30,{mv:'bat',vy:88,bx:X,am:j?-58:58})}
 else if(q<.66)for(let i=0;i<n;i++)f(rnd(20,W-20),-20-rnd(0,110),{mv:'bee',vy:100});
 else for(let i=0;i<n;i++)f(s<0?-22:W+22,H*.16+rnd(0,H*.24),{mv:'bee',vx:-s*rnd(40,110),t:-i*.05})}
/* 중간 보스: 잡으면 좋은 상자를 떨어뜨린다 */
function midIn(){const i=(bioI()+3)%6,b=BOSS[i];G.boss=foe('boss',W/2,-100,{isB:1,mid:1,bi:i,r:43,weak:b.w,xp:0,mul:MIDH,at:2.2,ai:0,ty:Math.max(190,H*.23)});say('중간 보스 '+b.n,2,'#ff9d6b');G.warn=1.8;sfx('warn')}
function shoot(x,y,a,v,r=5.5,c=0){if(G.EB.length>420)return;v*=(1-.07*(G.ps.soft||0))*(1-G.b.soft)*G.ebv;G.EB.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,a,r,c})}
const aim=e=>Math.atan2(G.p.y-e.y,G.p.x-e.x);
const fan=(e,n,sp,v,a=aim(e))=>{for(let i=0;i<n;i++)shoot(e.x,e.y,a+(i-(n-1)/2)*sp,v)},ring=(e,n,v,o=0)=>{for(let i=0;i<n;i++)shoot(e.x,e.y,o+i*TAU/n,v)};
function bossIn(){const i=G.endless?G.bossN%6:bioI(),b=BOSS[i];G.bossN++;G.bt=G.t;G.boss=foe('boss',W/2,-120,{isB:1,bi:i,r:56,weak:b.w,xp:0,mul:G.ch?.k==='hunt'?2200:(isM()?BOSH:330+Math.min(G.stage,12)*22)*(G.ch?G.ch.k==='tower'?.22:.3:1),at:2.5,ai:0,ty:Math.max(208,H*.25)});G.EB=[];say(b.n+' 등장',2.4,'#ffd84a');G.warn=2.4;sfx('warn')}
const ATK={
 spiral(b,h){const n=h?34:24,d=R()<.5?1:-1;for(let i=0;i<n;i++)later(i*.09,()=>{for(let j=0;j<(h?4:3);j++)shoot(b.x,b.y,d*i*.23+j*TAU/(h?4:3),125)});return n*.09+.8},
 fans(b,h){for(let i=0;i<4;i++)later(i*.55,()=>fan(b,h?9:7,.2,155));return 2.9},
 rings(b,h){for(let i=0;i<3;i++)later(i*.7,()=>ring(b,h?22:16,115,i*.13));return 2.8},
 rain(b,h){for(let i=0;i<5;i++)later(i*.62,()=>{const g=rnd(50,W-50);for(let x=12;x<W;x+=h?27:32)if(Math.abs(x-g)>44)shoot(x,-8,PI/2,145)});return 3.8},
 beam(b,h){(h?[-90,0,90]:[-60,60]).forEach(o=>G.HZ.push({b,o,w:34,t:0}));later(1.2,()=>fan(b,5,.35,120));return 3},
 rockets(b,h){for(let i=0;i<(h?6:4);i++)later(i*.28,()=>foe('rock',b.x+(i%2?50:-50),b.y+10,{a:PI/2+(i%2?-.8:.8),v:150}));return 2.6},
 cross(b,h){for(let i=0;i<14;i++)later(i*.14,()=>{const a=PI/2+Math.sin(i*.45)*.9;shoot(b.x-46,b.y,a,170);shoot(b.x+46,b.y,PI-a,170);if(h)shoot(b.x,b.y,PI/2,200)});return 2.7},
 scythe(b,h){for(let i=0;i<(h?6:4);i++)later(i*.5,()=>{const s=i%2?1:-1;for(let j=0;j<11;j++)shoot(b.x+s*70,b.y-10,PI/2+s*(1.1-j*.17),120+j*9)});return h?3.6:2.7}};
const ORD=[['spiral','fans','rings','rockets'],['fans','cross','rockets','rings'],['rain','beam','rings','fans'],['cross','spiral','beam','rockets','rain'],['scythe','fans','spiral','cross'],['rain','rockets','beam','spiral','scythe']];
function near(x,y,rg=1e9,not){let b=null,d=rg*rg;for(const e of G.E){if(e.dead||e.y<-12||e===not||not?.includes?.(e))continue;const q=(e.x-x)**2+(e.y-y)**2;if(q<d){d=q;b=e}}return b}
const melt=(k,e)=>{if(has(k,'melt'))e.wk=Math.max(e.wk,1.5)},stun=(e,t)=>{if(!e.isB&&e.k!=='ast'&&e.k!=='arm')e.frz=Math.max(e.frz,e.elite?t*.4:t)};
/* 피해 한 번. k는 무기 이름 */
function hit(e,d,k,quiet){if(e.dead||e.y<-40)return;const el=WEAP[k]?WEAP[k].el:k,b=G.b,w=G.W[k];let c=R()<.05+.08*(G.ps.crit||0)+b.crit+num(G.cdc)+num(G.fo?.c)+(w?w.crit:0),wk=e.weak===el;
 d*=pow()*(c?2:1)*(wk?1.5+b.weak:1)*(e.isB||e.elite?(1+b.boss)*(w?w.bs:1):1)*(1+(el==='phy'||el==='poi'?b.phy:el==='ice'||el==='ele'?b.cold:b.hot))*(e.wk>0?1.27:1)*(1+(b.el[el]||0))*rnd(.9,1.1);
 if(c&&pl(0)&&R()<.15*trP(0))d*=1.6;if(el==='ice'&&(e.slow>0||e.frz>0)&&has('ice','shat'))d*=1.6;
 e.hp-=d;if(e.k==='gob')gobHit(e);if(e.isB)G.dmg+=d;e.fl=.09;if(!quiet&&G.NU.length<26)G.NU.push({x:e.x+rnd(-12,12),y:e.y-e.r,v:d<1e4?Math.max(1,Math.round(d)):(d/1e3).toFixed(1)+'K',c,wk,t:0});if(G.fo?.radar>2&&(e.isB||e.elite)&&e.hp<e.mx*.08&&G.ch?.k!=='hunt')e.hp=0;if(e.hp<=0){foKill(e,c);kill(e,k)}}
/* 튀는 불꽃 조각 */
const spark=(x,y,n,v,c='spk',a0=0,w=TAU)=>{if(still)return;for(let i=0;i<n&&G.PT.length<130;i++){const a=a0+(R()-.5)*w,s=v*rnd(.35,1);G.PT.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:0,l:rnd(.16,.38),c,z:rnd(.6,1.2)})}};
const fx=(k,x,y,r,o)=>G.FX.push({k,x,y,r,t:0,l:.32,...o});
function boom(x,y,r,d,k,f=0){fx(f?'burst':'boom',x,y,r*(f?1.25:1.35),{f,l:f?.32:.42,a:rnd(0,TAU)});if(d)for(const e of[...G.E])if((e.x-x)**2+(e.y-y)**2<(r+e.r)**2){hit(e,d,k);if(k in WEAP)melt(k,e)}}
const FB={fire:0,phy:0,ice:8,ele:9,lit:10,poi:11},clearB=(x,y,r)=>{let n=0;G.EB=G.EB.filter(b=>{const o=(b.x-x)**2+(b.y-y)**2>r*r;if(!o)n++;return o});return n};
const drop=(k,x,y,v)=>G.IT.push({k,x:clamp(x,14,W-14),y,v,t:0,vy:-60,m:0});
function kill(e,k){e.dead=1;G.kills++;cardKill();fnKill(e);if(e.mid)G.ek++;else if(e.isB){G.bk++;G.bkt=G.t-G.bt;if(G.t-G.bt<12&&G.ch?.k!=='hunt')G.fb=1}if(e.elite)G.ek++;if(e.k==='ast'||e.k==='arm')astKill(e);if(!['rock','mete','slim','ast','arm','gob'].includes(e.k)){const q=e.isB?'B'+e.bi:e.k;G.fk[q]=(G.fk[q]||0)+1}G.ult=Math.min(100,G.ult+((e.fod?.35:1.1)*pcG(G)+(e.elite||e.mid?12:0))*(1+G.b.ult+.15*(G.ps.chg||0)));fx('boom',e.x,e.y,e.r*(e.elite?2.6:1.7),{l:.38,a:rnd(0,TAU)});sfx('pop');spark(e.x,e.y,e.elite?22:7,e.elite?520:330);
 if(pl(3)&&++G.qn%50===0){G.qk=4*trP(3);say('깡충 질주!',1,'#9fd8ff')}if(!e.isB&&e.xp&&pl(2)&&R()<.05*trP(2))drop('coin',e.x,e.y,8+G.stage*2);if(G.ch?.k==='dgold'&&!e.isB)drop('coin',e.x,e.y,2+G.stage);
 if(k==='rocket'&&has('rocket','reload'))G.cd.rocket-=.14;if(k==='bolt'&&has('bolt','heal'))G.p.hp++;
 if(e.k==='puff'&&!e.elite&&!e.fod)ring(e,G.stage>4?10:7,85,R());if(e.k==='ufo'&&!e.elite&&!e.fod)for(let i=0;i<3;i++)foe('slim',e.x+(i-1)*18,e.y,{vy:60,t:1});
 if(e.fod){if(R()<.42)drop('g1',e.x,e.y,.9);if(R()<.025)drop('coin',e.x,e.y,3+G.stage*1.5)}else if(e.xp){const lk=1+.2*(G.ps.luck||0);drop(e.xp>2?'g2':'g1',e.x,e.y,e.xp);if(R()<.09*lk)drop('coin',e.x+8,e.y,3+G.stage*1.5);if(R()<.006*lk)drop(R()<.6?'heal':'magi',e.x,e.y)}
 if(e.elite){sfx('boom');shake=8;G.hs=.07;fx('ring',e.x,e.y,150,{l:.35});drop('chest',e.x,e.y);drop('heal',e.x+34,e.y);for(let i=0;i<5;i++)drop('coin',e.x+rnd(-44,44),e.y+rnd(-20,20),4+G.stage);G.EB=[]}
 if(e.mid){sfx('boom');shake=12;G.hs=.1;G.slo=.45;spark(e.x,e.y,36,640);fx('ring',e.x,e.y,H*.5,{l:.5});G.EB=[];G.EV=[];G.HZ=[];for(let i=0;i<6;i++)fx('boom',e.x+rnd(-45,45),e.y+rnd(-40,40),rnd(34,75),{t:-i*.08,l:.45,a:rnd(0,TAU)});G.boss=null;drop('chest',e.x,e.y,2);drop('heal',e.x+34,e.y);for(let i=0;i<7;i++)drop('coin',e.x+rnd(-54,54),e.y+rnd(-24,24),5+G.stage);say('격추! 보물상자를 주우세요',1.6,'#ffd84a')}
 else if(e.isB){sfx('boom');shake=15;G.hs=.12;G.slo=.7;spark(e.x,e.y,50,760);fx('ring',e.x,e.y,H*.8,{l:.6});G.EB=[];G.EV=[];G.HZ=[];for(const o of G.E)if(!o.isB)o.dead=1;for(let i=0;i<10;i++)fx('boom',e.x+rnd(-60,60),e.y+rnd(-50,50),rnd(40,95),{t:-i*.09,l:.5,a:rnd(0,TAU)});G.boss=null;
  if(G.endless){drop('chest',e.x,e.y,2);drop('heal',e.x+34,e.y);drop('magi',e.x-34,e.y);for(let i=0;i<10;i++)drop('coin',e.x+rnd(-60,60),e.y+rnd(-30,30),8)}else{G.done=1.8;say('격추!',1.8,'#ffd84a')}}}
function hurt(d){const p=G.p;if(p.inv>0||G.mega>0||G.done)return;if(G.sh>0){G.sh=0;p.inv=.9;fx('ring',p.x,p.y,90,{l:.3});clearB(p.x,p.y,90);sfx('card');return}if(sGuard()||foDodge())return;G.hits++;p.hp-=d*Math.max(.3,1-G.b.dr);p.inv=.9+G.b.inv;shake=9;G.hs=.07;spark(p.x,p.y,10,360);sfx('hurt');G.red=.35;cardHurt();foHurt();fnHurt();if(G.b.thorn)boom(p.x,p.y,130,60*G.b.thorn,'phy');
 if(p.hp<=0){if(G.life>0){p.hp=maxhp()*(G.life>num(S.rs.r5)+num(G.b.life)?1:.5);G.life--;G.rv++;foRev();p.inv=3;G.EB=[];boom(p.x,p.y,200,150,'fire');say('비상 부활!',1.6,'#7dffb0')}else end(false)}}

/* ---------- 무기 16종: 쏘고 나서 다음까지 기다릴 배수를 돌려준다(1 = 기본 간격) ---------- */
const P=(k,o)=>{const b={k,sp:k,x:G.p.x,y:G.p.y,a:-PI/2,v:400,d:10,r:7,life:1.6,z:22,...o};G.PB.push(b);return b};
const spread=(n,s,f)=>{for(let i=0;i<n;i++)f((i-(n-1)/2)*s,i)},NONE=-1;
const flameL=()=>150*ar('flame'),flameW=()=>.38*(has('flame','wide')?1.6:1),teslaR=()=>112*ar('tesla')*(has('tesla','big')?1.45:1),laserW=()=>16*ar('laser')*(has('laser','big')?2:1);
const orbN=()=>2+(has('orb','multi')?2:0),orbR=()=>74*ar('orb')*(has('orb','big')?1.3:1),orbZ=()=>13*(has('orb','big')?1.6:1),orbP=i=>{const a=G.t*(has('orb','fast')?5.6:2.8)+i*TAU/orbN();return[G.p.x+Math.cos(a)*orbR(),G.p.y+Math.sin(a)*orbR()]};
const drN=()=>1+(has('drone','multi')?2:0)+(G.W.drone?.evo?1:0),drP=i=>{const a=-G.t*2.2+i*TAU/drN();return[G.p.x+Math.cos(a)*44,G.p.y+Math.sin(a)*34]};
const FIRE={
 gun(w){const p=G.p,e=near(p.x,p.y);if(!e)return NONE;const a=Math.atan2(e.y-p.y,e.x-p.x),d=11*dm('gun'),o={v:640,d,y:p.y-16,bn:has('gun','bounce')?2:0,ex:has('gun','boom'),pc:has('gun','pierce')?2:0,h:[],z:26};spread(has('gun','multi')?3:1,.1,s=>P('gun',{...o,h:[],a:a+s}));if(has('gun','diag'))for(const s of[-.5,.5])P('gun',{...o,h:[],a:a+s});if(has('gun','big')&&++w.c%5===0)P('gun',{...o,h:[],a,d:d*4,r:17,z:54,pc:3});G.mz=.06;sfx('shot');return 1},
 shot(){const p=G.p,rg=240*ar('shot'),e=near(p.x,p.y,rg);if(!e)return NONE;const go=()=>{const t=near(p.x,p.y,rg+60)||e,a=Math.atan2(t.y-p.y,t.x-p.x);spread(has('shot','multi')?12:7,.1,s=>P('shot',{a:a+s,v:560*rnd(.85,1.1),d:14*dm('shot'),life:rg/540,l0:rg/540,kb:has('shot','knock'),cl:has('shot','close'),pc:has('shot','pierce')?2:0,h:[],z:18}));fx('burst',p.x+Math.cos(a)*26,p.y+Math.sin(a)*26,34,{f:13,l:.14,a:a+PI/2});sfx('blast')};go();if(has('shot','dbl'))later(.16,go);return 1},
 saw(){const p=G.p,e=near(p.x,p.y);if(!e)return NONE;const a=Math.atan2(e.y-p.y,e.x-p.x),g=ar('saw')*(has('saw','big')?1.6:1);spread(has('saw','multi')?3:1,.4,s=>P('saw',{a:a+s,v:430,d:32*dm('saw'),r:16*g,z:40*g,life:5,pc:999,h:[],rt:.65,st:has('saw','stay')?1:0,gr:has('saw','grind'),db:has('saw','back')}));return 1},
 rocket(w){if(!near(G.p.x,G.p.y))return NONE;w.c++;sfx('rocket');const nk=has('rocket','nuke')&&w.c%4===0;spread(has('rocket','multi')?3:1,.8,(s,i)=>P('rocket',{a:-PI/2+s+rnd(-.2,.2),v:310,d:62*dm('rocket')*(nk&&!i?2.6:1),r:10,life:3,hm:5,bm:56*ar('rocket')*(nk&&!i?2:1),fire:has('rocket','burn'),cu:has('rocket','cluster'),z:nk&&!i?52:32}));return 1},
 flame(){if(!near(G.p.x,G.p.y,flameL()+30))return NONE;G.fla=.95*du('flame');return 1},
 meteor(){const t=G.E.filter(e=>!e.dead&&e.y>0&&e.k!=='rock');if(!t.length)return NONE;const g=has('meteor','big')?1.5:1,r=60*ar('meteor')*g,d=58*dm('meteor')*Math.min(g,1.3);for(let i=0;i<(has('meteor','multi')?4:2);i++){const e=pickOne(t);for(let j=0;j<(has('meteor','twin')?2:1);j++)later(i*.13+j*.4,()=>{const x=j?e.mxx||e.x:e.x+rnd(-14,14),y=j?e.mxy||e.y:e.y;e.mxx=x;e.mxy=y;G.ZO.push({met:1,x,y,r,t:.45,d})})}return 1},
 ice(){if(!near(G.p.x,G.p.y))return NONE;spread(has('ice','multi')?4:2,.5,s=>P('ice',{a:-PI/2+s,v:370,d:26*dm('ice'),r:9,life:3,hm:6,sl:1,sp2:has('ice','split'),fz:has('ice','frz'),pc:has('ice','pierce')?2:0,h:[],z:32}));return 1},
 orb(w){const d=21*dm('orb')*(has('orb','fast')?1.4:1);for(let i=0;i<orbN();i++){const[x,y]=orbP(i),z=orbZ();for(const e of[...G.E])if((e.x-x)**2+(e.y-y)**2<(z+e.r)**2){hit(e,d,'orb',R()<.4);e.slow=.8;if(has('orb','frz')&&R()<.09)stun(e,.8)}}if(has('orb','shard')&&++w.c%7===0)for(let i=0;i<orbN();i++){const[x,y]=orbP(i),e=near(x,y);if(e)P('orb',{sp:'shard',x,y,a:Math.atan2(e.y-y,e.x-x),v:420,d:d*1.4,z:20,h:[]})}return 1},
 bolt(){let u=[];for(let j=0;j<(has('bolt','dbl')?2:1);j++){let e=near(G.p.x,G.p.y,440,u),pt=[G.p.x,G.p.y-12];for(let i=0;i<(has('bolt','chain')?7:4)&&e;i++){u.push(e);const x=e.x,y=e.y;pt.push(x,y);hit(e,30*dm('bolt'),'bolt');if(has('bolt','boom'))boom(x,y,44,24*dm('bolt'),'bolt',9);else fx('burst',x,y,26,{f:9,l:.2,a:R()*6});if(has('bolt','jam'))clearB(x,y,70);e=near(x,y,160,u)}if(pt.length>2){fx('zap',0,0,0,{pt,l:.2});sfx('zap')}}return u.length?1:NONE},
 hole(){const e=near(G.p.x,G.p.y);if(!e)return NONE;const a=Math.atan2(e.y-G.p.y,e.x-G.p.x);spread(has('hole','multi')?2:1,.7,s=>G.ZO.push({hole:1,x:G.p.x,y:G.p.y-20,a:a+s,v:135,r:64*ar('hole')*(has('hole','big')?1.5:1),t:2.5*du('hole'),d:9*dm('hole'),eat:has('hole','eat'),bang:has('hole','bang')}));return 1},
 tesla(){const p=G.p,r=teslaR();if(!near(p.x,p.y,r+30))return NONE;const go=()=>{fx('tesla',p.x,p.y,r,{l:.3,a:R()*6,fo:1});sfx('zap');for(const e of[...G.E]){const q=Math.sqrt(dist2(e,p));if(q<r+e.r){hit(e,38*dm('tesla')*(has('tesla','close')?2-clamp(q/r,0,1):1),'tesla');if(has('tesla','stun')&&R()<.22)stun(e,.6)}}if(has('tesla','block'))clearB(p.x,p.y,r)};go();if(has('tesla','dbl'))later(.18,go);return 1},
 laser(){G.las=.85*du('laser')+(has('laser','long')?.8:0);sfx('beam');return 1},
 blade(w){const p=G.p,r=104*ar('blade')*(has('blade','big')?1.4:1);if(!near(p.x,p.y,r+30)&&!G.EB.some(b=>dist2(b,p)<(r*.8)**2))return NONE;const go=()=>{const t3=has('blade','third')&&++w.c%3===0;fx('arc',p.x,p.y,r,{l:.24,a:R()*TAU,fo:1,big:t3});sfx('slash');for(const e of[...G.E])if(dist2(e,p)<(r+e.r)**2)hit(e,48*dm('blade')*(t3?3:1),'blade');const n=clearB(p.x,p.y,r);if(has('blade','heal'))p.hp+=n};go();if(has('blade','dbl'))later(.2,go);if(has('blade','wave'))for(const s of[-.35,0,.35])P('blade',{sp:'wave',y:p.y-20,a:-PI/2+s,v:400,d:46*dm('blade'),r:26,pc:99,h:[],z:62});return 1},
 drone(){let n=0;for(let i=0;i<drN();i++){const[x,y]=drP(i),e=near(x,y);if(e){n++;P('drone',{x,y,a:Math.atan2(e.y-y,e.x-x),v:520,d:23*dm('drone'),pc:has('drone','pierce')?3:0,h:[],ex:has('drone','boom'),z:24})}}return n?(has('drone','fast')?.62:1):NONE},
 acid(){const p=G.p,e=near(p.x,p.y);if(!e)return NONE;const a=Math.atan2(e.y-p.y,e.x-p.x),g=ar('acid');spread(has('acid','multi')?3:1,.5,s=>P('acid',{a:a+s,v:330,d:24*dm('acid'),r:12*g,z:32*g,life:9,wb:has('acid','more')?8:4,pc:999,h:[],gr:1,sd:has('acid','split')}));return 1},
 cloud(){const e=near(G.p.x,G.p.y);if(!e)return NONE;spread(has('cloud','multi')?2:1,.8,(s,i)=>{const t=i?pickOne(G.E):e;P('cloud',{a:Math.atan2(t.y-G.p.y,t.x-G.p.x)+s*.2,v:340,d:20*dm('cloud'),life:Math.min(1.2,Math.sqrt(dist2(t,G.p))/330),gas:1,z:30})});return 1},
 lance(){const p=G.p,e=near(p.x,p.y);if(!e)return NONE;const a=Math.atan2(e.y-p.y,e.x-p.x),g=ar('lance')*(has('lance','big')?1.6:1),bk=has('lance','back');spread(has('lance','multi')?2:1,.24,s=>P('lance',{a:a+s,v:640,d:78*dm('lance'),r:17*g,z:78*g,pc:999,h:[],life:bk?5:1.6,ex:has('lance','boom'),...(bk?{rt:.75}:{})}));sfx('slash');return 1},
 bubble(){const p=G.p;if(!near(p.x,p.y))return NONE;const g=ar('bubble')*(has('bubble','big')?1.6:1);spread(has('bubble','multi')?6:3,.36,s=>P('bubble',{a:-PI/2+s,v:rnd(170,240),d:25*dm('bubble'),r:12*g,z:32*g,life:2.8,hm:2.6,sl:1,fz:has('bubble','frz'),sp2:has('bubble','split'),pc:1,h:[]}));return 1},
 fwork(){if(!near(G.p.x,G.p.y))return NONE;sfx('rocket');spread(has('fwork','multi')?4:2,.42,s=>P('fwork',{a:-PI/2+s+rnd(-.1,.1),v:rnd(380,520),d:34*dm('fwork'),r:9,life:rnd(.5,.75),fw:1,z:26}));return 1},
 prism(w){if(!near(G.p.x,G.p.y,520))return NONE;w.c++;const n=has('prism','multi')?5:3,g=has('prism','big')?1.6:1,z=ar('prism')*g,f=(o,s)=>{for(let i=0;i<n;i++)P('prism',{a:o+s*w.c*.42+i*TAU/n,v:310,d:13*dm('prism'),r:8*z,z:22*z,life:1.7,pc:has('prism','pierce')?2:0,hm:has('prism','home')?2.6:0,h:[]})};f(0,1);if(has('prism','twin'))f(PI/6,-1);return 1},
 mine(){const t=G.E.filter(e=>!e.dead&&e.y>-10&&e.k!=='rock');if(!t.length||G.ZO.filter(z=>z.mine).length>14)return NONE;const g=ar('mine')*(has('mine','big')?1.5:1);for(let i=0;i<(has('mine','multi')?4:2);i++){const e=pickOne(t);G.ZO.push({mine:1,x0:G.p.x,y0:G.p.y,x1:clamp(e.x+rnd(-50,50),16,W-16),y1:clamp(e.y+rnd(20,90),40,H-60),x:G.p.x,y:G.p.y,r:60*g,t:8,q:0,d:64*dm('mine'),hunt:has('mine','hunt')})}return 1},
 drill(){const p=G.p,e=near(p.x,p.y);if(!e)return NONE;const a=Math.atan2(e.y-p.y,e.x-p.x),g=ar('drill')*(has('drill','big')?1.6:1);spread(has('drill','multi')?2:1,.7,s=>P('drill',{a:a+s,v:330,d:21*dm('drill'),r:13*g,z:36*g,life:2.6*du('drill')*(has('drill','long')?1.6:1),hm:4.5,gr:1,pc:999,h:[],bang:has('drill','bang')}));sfx('rocket');return 1},
 ball(){const p=G.p,e=near(p.x,p.y);if(!e)return NONE;const a=Math.atan2(e.y-p.y,e.x-p.x),g=ar('ball');spread(has('ball','multi')?2:1,.4,s=>P('ball',{a:a+s,v:500,d:27*dm('ball'),r:11*g,z:28*g,life:1.6,bn:has('ball','more')?9:5,gw:has('ball','grow'),stu:has('ball','stun'),ex:has('ball','boom'),h:[]}));sfx('shot');return 1},
 hammer(){const p=G.p,r=88*ar('hammer')*(has('hammer','big')?1.4:1);if(!near(p.x,p.y-60,r+50))return NONE;const go=()=>{const t=near(p.x,p.y-60,r+60),a=t?Math.atan2(t.y-p.y,t.x-p.x):-PI/2,x=p.x+Math.cos(a)*70,y=p.y+Math.sin(a)*70;fx('ham',x,y,r,{l:.34,a});sfx('boom');shake=Math.max(shake,4);for(const e of[...G.E])if((e.x-x)**2+(e.y-y)**2<(r+e.r)**2){hit(e,74*dm('hammer'),'hammer');if(!e.isB&&!e.elite){e.x=clamp(e.x+Math.cos(a)*34,10,W-10);e.y+=Math.sin(a)*34}if(has('hammer','stun'))stun(e,1)}if(has('hammer','block'))clearB(x,y,r);if(has('hammer','wave'))for(const s of[-.3,0,.3])P('hammer',{sp:'wave',x,y,a:a+s,v:380,d:34*dm('hammer'),r:22,pc:99,h:[],z:52,life:.7})};go();if(has('hammer','dbl'))later(.24,go);return 1}};
/* 폭죽: 터지며 사방으로 불꽃 줄기 */
function bloom(x,y,d,again){const g=ar('fwork')*(has('fwork','big')?1.5:1),n=has('fwork','more')?14:8;boom(x,y,52*g,d,'fwork');sfx('blast');for(let i=0;i<n;i++)P('fwork',{sp:'mini',x,y,a:i*TAU/n+R()*.3,v:300,d:d*.5,life:.42*g,z:18,h:[]});if(has('fwork','burn'))G.ZO.push({x,y,r:44*g,t:2.2,d:8*dm('fwork'),k:'fwork'});if(again&&has('fwork','twin'))later(.32,()=>bloom(x+rnd(-24,24),y+rnd(-24,24),d*.8))}
/* 조종사 특성: 조종하면 1, 함께 타면 0.5. 별 3개와 5개에서 0.5배씩 세진다 */
const trP=i=>pl(i)*(1+(stp(PILOTS[i].id)>2?.5:0)+(stp(PILOTS[i].id)>4?.5:0));
const TRT={1:[15,()=>{if(!G.sh){G.sh=1;return}return 1}],4:[18,v=>{G.tw=2.5*v;fx('ring',G.p.x,G.p.y,W,{l:.6});say('시간 비틀기',.9,'#c9b3ff')}],
 6:[9,(v,d)=>{for(let j=0;j<4;j++)later(j*.09,()=>{const e=pickOne(G.E);if(e){fx('zap',0,0,0,{pt:[e.x+rnd(-50,50),-10,e.x,e.y],l:.2});hit(e,d*1.5,'ele');sfx('zap')}})}],
 7:[10,(v,d)=>{const e=near(G.p.x,G.p.y);G.ZO.push({gas:1,x:e.x,y:e.y,r:78,t:3.6,t0:3.6,d:d*.22})}],8:[9,(v,d)=>{for(let j=0;j<3;j++){const e=pickOne(G.E);G.ZO.push({x:e.x,y:e.y,r:52,t:3,d:d*.2,k:'fire'})}}],
 9:[10,(v,d)=>{const u=[];for(let j=0;j<4;j++){const e=near(G.p.x,G.p.y,1e9,u);if(!e)break;u.push(e);hit(e,d*1.2,'ice');stun(e,1.6);fx('burst',e.x,e.y,46,{f:8,l:.3})}}],10:[12,(v,d)=>{G.tb={t:1.2,d:d*.42};sfx('beam')}],
 11:[11,(v,d)=>{spread(5,.35,s=>P('phy',{sp:'rocket',a:-PI/2+s,v:330,d:d*1.2,hm:5,life:3,bm:50,z:28}));sfx('rocket')}]};
function traitTick(dt){G.qk-=dt;G.tw-=dt;for(const i in TRT){const v=trP(+i);if(!v)continue;const c=(G.tc[i]??TRT[i][0]*.4)-dt;G.tc[i]=c;if(c>0)continue;if(i>4&&!near(G.p.x,G.p.y)){G.tc[i]=.4;continue}G.tc[i]=TRT[i][1](v,44*v)?1:TRT[i][0]}}
/* 던전: 정예 셋을 차례로 부르고, 시간 안에 못 잡으면 실패 */
function dunTick(dt){const c=CH[G.ch?.k];if(!c?.dun||G.done)return;if(c.m==='ast'){astTick(dt);return}if(c.m==='elite'&&G.t>1.2&&!G.E.some(e=>e.elite&&!e.dead)){if(G.elite<2){const f=BIO[bioI()].f.filter(k=>!['bat','bee','fish','gull','crow'].includes(k));foe(f[G.elite%f.length],W/2,-46,{elite:1,ty:H*.21,mul:.6});G.elite++;say(`정예 ${G.elite}/2`,1.2,'#ff9d6b')}else{G.done=1.8;G.EB=[];say('모두 격추!',1.6,'#ffd84a')}}}
function gas(x,y){G.ZO.push({gas:1,x,y,r:64*ar('cloud')*(has('cloud','big')?1.5:1),t:3.2*du('cloud'),t0:3.2*du('cloud'),d:8.5*dm('cloud'),bang:has('cloud','bang'),hunt:has('cloud','hunt')});fx('burst',x,y,60,{f:11,l:.35})}
/* 내 총알이 적에게 맞았을 때 */
function pop(b,e){const k=b.k;
 if(b.bm){boom(b.x,b.y,b.bm,b.d,k);sfx('pop');if(b.fire)G.ZO.push({x:b.x,y:b.y,r:46,t:2.2,d:9*dm(k),k});if(b.cu)for(let i=0;i<4;i++)P(k,{sp:'mini',x:b.x,y:b.y,a:i*PI/2+R(),v:270,d:b.d*.42,life:1.2,hm:5,bm:36,z:18});if(b.tw){const n=near(b.x,b.y,200,e);if(n)later(.1,()=>boom(n.x,n.y,b.bm,b.d*.6,k))}return}
 if(b.gas){gas(b.x,b.y);return}if(b.fw){bloom(b.x,b.y,b.d,1);return}
 let d=b.d;if(b.cl&&dist2(e,G.p)<140**2)d*=2;hit(e,d,k);melt(k,e);if(b.stu&&R()<.25)stun(e,.6);sfx('hit');spark(b.x,b.y,2,260,'spk',b.a+PI,1.6);if(k==='gun'&&!e.isB&&!e.elite&&e.y>20)e.y-=1.6;if(b.kb&&!e.isB&&!e.elite){e.y+=Math.sin(b.a)*9;e.x+=Math.cos(b.a)*9}if(b.sl){e.slow=1.6;if(b.fz)stun(e,.8)}
 if(b.sp2)for(let i=0;i<3;i++)P(k,{sp:'shard',x:b.x,y:b.y,a:R()*TAU,v:320,d:b.d*.45,r:6,life:.5,z:18,h:[e]});if(k==='acid'&&has(k,'pool')&&R()<.35)G.ZO.push({pool:1,x:b.x,y:b.y,r:38,t:2,d:6*dm(k),k});
 if(b.ex)boom(b.x,b.y,34,b.d*.35,k,k==='drone'?10:0);if(b.bn){const n=near(b.x,b.y,260,e);if(n)G.PB.push({...b,a:Math.atan2(n.y-b.y,n.x-b.x),bn:b.bn-1,d:b.gw?b.d*1.2:b.d,life:.6,h:[e]})}}
const beam=(x,w,d,k,q)=>{for(const e of[...G.E])if(Math.abs(e.x-x)<w/2+e.r&&e.y<G.p.y){hit(e,d,k,q||R()<.5);if(k in WEAP)melt(k,e)}};
function tick10(){const p=G.p; // 0.1초마다: 광선, 불길, 바닥 효과
 if(G.las>0&&G.W.laser){const w=laserW(),d=16*dm('laser');if(has('laser','twin')){beam(p.x-15,w,d*.8,'laser');beam(p.x+15,w,d*.8,'laser')}else beam(p.x,w,d,'laser');if(has('laser','side')){beam(p.x-62,w*.7,d*.5,'laser',1);beam(p.x+62,w*.7,d*.5,'laser',1)}}
 if(G.tb?.t>0){G.tb.t-=.1;beam(p.x,60,G.tb.d,'lit')}
 if(G.mega>0){beam(p.x,130,50*(1+G.b.ud),'lit');G.EB=G.EB.filter(b=>Math.abs(b.x-p.x)>65||b.y>p.y)}
 if(G.fla>0&&G.W.flame){const L=flameL(),wd=flameW(),t=near(p.x,p.y,L+60),both=has('flame','both');if(t)G.fa=Math.atan2(t.y-p.y,t.x-p.x);const inn=(x,y,r)=>{const q=Math.hypot(x-p.x,y-p.y);if(q>L+r)return false;let g=Math.atan2(y-p.y,x-p.x)-(G.fa??-PI/2);g=Math.abs(Math.atan2(Math.sin(g),Math.cos(g)));const m=wd+r/Math.max(q,20);return g<m||(both&&PI-g<m)};
  for(const e of[...G.E])if(inn(e.x,e.y,e.r)){hit(e,15*dm('flame'),'flame',R()<.5);melt('flame',e);if(has('flame','field')&&R()<.06)G.ZO.push({x:e.x,y:e.y,r:38,t:1.7,d:8*dm('flame'),k:'flame'})}if(has('flame','block'))G.EB=G.EB.filter(b=>!inn(b.x,b.y,0))}
 for(const z of G.ZO){if(z.met||z.mine)continue;const k=z.hole?'hole':z.gas?'cloud':z.k||'fire';for(const e of[...G.E])if((e.x-z.x)**2+(e.y-z.y)**2<(z.r+e.r)**2){hit(e,z.d,k,R()<.7);if(k in WEAP)melt(k,e)}if(z.eat)clearB(z.x,z.y,z.r)}wing10()}
function zones(dt){for(const z of G.ZO){z.t-=dt;
 if(z.mine){if(z.q<1){z.q=Math.min(1,z.q+dt*2.6);z.x=z.x0+(z.x1-z.x0)*z.q;z.y=z.y0+(z.y1-z.y0)*z.q-Math.sin(z.q*PI)*40}else{const e=near(z.x,z.y,z.hunt?240:44+0);if(e){const q=Math.sqrt(dist2(e,z));if(z.hunt&&q>e.r+16){z.x+=(e.x-z.x)/q*75*dt;z.y+=(e.y-z.y)/q*75*dt}if(q<e.r+18)z.t=0}}
  if(z.t<=0){boom(z.x,z.y,z.r,z.d,'mine',11);sfx('blast');if(has('mine','pool'))G.ZO.push({pool:1,x:z.x,y:z.y,r:z.r*.8,t:2.4,d:7*dm('mine'),k:'mine'});if(has('mine','stun'))for(const e of G.E)if(dist2(e,z)<(z.r+e.r)**2)stun(e,.9)}continue}
 if(z.hole){z.x+=Math.cos(z.a)*z.v*dt;z.y+=Math.sin(z.a)*z.v*dt;z.v*=1-dt*.9;for(const e of G.E)if(!e.isB&&!e.elite&&e.k!=='ast'){const dx=z.x-e.x,dy=z.y-e.y,q=Math.hypot(dx,dy);if(q<z.r*1.7&&q>4){e.x+=dx/q*85*dt;e.y+=dy/q*85*dt;if(e.bx!==undefined)e.bx+=dx/q*85*dt}}if(z.t<=0&&z.bang){boom(z.x,z.y,z.r*1.5,170*dm('hole'),'hole',9);sfx('boom')}}
 if(z.gas||z.fl2){if(z.hunt){const e=near(z.x,z.y,260);if(e){const a=Math.atan2(e.y-z.y,e.x-z.x);z.x+=Math.cos(a)*70*dt;z.y+=Math.sin(a)*70*dt}}if(z.t<=0&&z.bang){boom(z.x,z.y,z.r*1.3,130*dm('cloud'),'cloud',11);sfx('boom')}}
 if(z.met&&z.t<=0){boom(z.x,z.y,z.r,z.d,'meteor');sfx('boom');shake=Math.max(shake,3);if(has('meteor','burn'))G.ZO.push({x:z.x,y:z.y,r:z.r*.8,t:2.4,d:5*dm('meteor'),k:'meteor'});if(has('meteor','stun'))for(const e of G.E)if(dist2(e,z)<(z.r+e.r)**2)stun(e,.9)}}
 G.ZO=G.ZO.filter(z=>z.t>0)}

/* 배열을 새로 만들지 않고 죽은 것만 뺀다(끊김 방지) */
const cull=a=>{let j=0;for(const x of a)if(!x.dead)a[j++]=x;a.length=j};
/* ---------- 시간 한 칸 ---------- */
function step(dt){const p=G.p,mh=maxhp();G.t+=dt;p.inv-=dt;if(G.red)G.red=Math.max(0,G.red-dt);p.hp=Math.min(mh,p.hp+(.5*(G.ps.reg||0)+G.b.reg)*dt);if(G.msg&&(G.msg[1]-=dt)<0)G.msg=null;if(G.warn>0)G.warn-=dt;
 const wv=Math.floor(G.t/WT)+1;if(wv>G.wave){G.wave=wv;if(isM()&&RUSH.includes(wv)&&!G.boss){G.rush=5.5;say('적이 몰려와요!',1.6,'#ff9d6b');sfx('warn')}}if(G.rush>0)G.rush-=dt;
 if(G.lim&&G.t>G.lim&&!G.done){G.done=1.2;G.EB=[];G.HZ=[];G.fail=['elite','boss','ast'].includes(CH[G.ch?.k]?.m);say('시간 끝!',1.2,'#ffd84a')}
 if(G.done){G.done-=dt;if(G.done<=0){end(!G.fail);return}}
 for(const v of G.EV)v.t-=dt;const due=G.EV.filter(v=>v.t<=0);G.EV=G.EV.filter(v=>v.t>0);for(const v of due)v.f();
 if(!G.done){const eT=G.ch?0:G.endless?45*(G.elite+1):ELITE_T[G.elite],bT=G.bT||(G.endless?140*(G.bossN+1):BOSS_T);
  if(!G.boss&&eT&&G.t>eT&&isM()&&G.elite===1){midIn();G.elite++}else if(!G.boss&&eT&&G.t>eT){const f=BIO[bioI()].f.filter(k=>!['bat','bee','fish','gull','crow'].includes(k));foe(f[G.elite%f.length],W/2,-46,{elite:1,ty:H*.21});G.elite++;say('정예 등장',1.4,'#ff9d6b')}
  if(!G.boss&&G.t>bT&&(G.endless||!G.bossN))bossIn();if(!G.ch&&(G.sm=(G.sm??2.5)-dt)<=0&&G.E.length<100*(isM()?CNT:1)){swarm();G.sm=(G.rush>0?.6:(G.boss&&!G.boss.mid?5:G.boss?3.4:Math.max(1.5,2.6-gT(G)*.004)))*(G.fn.sky===5?.7:1)}if((!G.boss||G.boss.mid)&&(G.sp-=dt)<=0&&G.E.length<(G.ch?46:isM()?80*CNT:80)){wave();G.sp=(G.ch?.k==='meteor'||CH[G.ch?.k]?.m==='rain'?Math.max(.3,.62-G.ch.l*.012):Math.max(.8,1.7-gT(G)*.004-G.stage*.03)/(isM()?CNT:1))*G.sw}}
 const pr=7*(1-.14*(G.ps.mini||0));
 for(const e of G.E){if(e.dead)continue;e.t+=dt;e.fl-=dt;e.wk-=dt;const f=e.frz>0?0:e.slow>0?(e.isB?.8:.55):1;e.frz-=dt;e.slow-=dt;const d=dt*f,k=e.mv||e.k;e.lt+=d;
  if(e.isB){if(e.y<e.ty)e.y+=95*d;else{e.x+=(W/2+Math.sin(e.lt*.6)*W*.22-e.x)*d*1.5;if((e.at-=d)<=0){const h=e.hp<e.mx*.5,o=ORD[e.bi];e.at=(ATK[o[e.ai++%o.length]](e,h)+(h?.5:1))/(1+rage()*.5);if(rage()>0&&!e.rg){e.rg=1;say('보스가 화났어요!',1.6,'#ff6a4a');sfx('warn')}}}}
  else if(e.elite){if(e.y<e.ty)e.y+=60*d;else{e.x=W/2+Math.sin(e.lt*.7)*W*.28*Math.min(1,e.lt/6);if((e.ft-=d)<=0){e.c=(e.c||0)+1;e.ft=1.7;const m=(e.c+G.elite)%4;m===0?ring(e,14,105,R()):m===1?fan(e,7,.22,140):m===2?fan(e,3,.16,175):ring(e,10,120,R())}}}
  else if(k==='ast'||k==='arm')astMove(e,d,dt);else if(k==='gob')gobMove(e,d);else if(k==='mete'){e.x+=e.vx*d;e.y+=e.vy*d}
  else if(k==='bat'){e.y+=e.vy*d;e.x=clamp(e.bx+Math.sin(e.y*.021)*e.am,14,W-14)}
  else if(k==='bee'||k==='slim'){if(k==='bee'&&e.y<H*.18)e.y+=e.vy*d;else{const a=e.t<9?aim(e):PI/2;e.vx+=Math.cos(a)*230*d;e.vy+=Math.sin(a)*230*d;const v=Math.hypot(e.vx,e.vy),m=(e.fod?88:k==='bee'?135:110)+Math.min(G.stage,14)*3;if(v>m){e.vx*=m/v;e.vy*=m/v}e.x+=e.vx*d;e.y+=e.vy*d}}
  else if(k==='fish'){if(e.y<e.ty&&!e.dv)e.y+=80*d;else if(!e.dv){e.wait=(e.wait||0)+d;e.a=aim(e);if(e.wait>.75)e.dv=1}else{e.x+=Math.cos(e.a)*430*d;e.y+=Math.sin(e.a)*430*d}}
  else if(k==='crow'){e.x=W/2+e.d*Math.cos(e.lt*1.15)*W*.52;e.y=-20+e.lt*78;if((e.ft-=d)<=0){fan(e,G.stage>6?3:1,.2,140);e.ft=2.2}}
  else if(k==='gull'){e.x+=e.d*92*d;if(e.x>10&&e.x<W-10&&(e.ft-=d)<=0){shoot(e.x,e.y+10,PI/2,120,6);e.ft=1.15}}
  else if(k==='snip'){if(e.t>13)e.y-=90*d;else if(e.y<e.ty)e.y+=80*d;else{e.ft-=d;if(e.ft<.9&&e.ft>.18)e.a=aim(e);if(e.ft<=0){shoot(e.x,e.y+10,e.a,430,6);e.ft=2.9}}}
  else if(k==='jelly'||k==='turt'||k==='mole'||k==='ufo'){if(e.t<11){if(e.y<e.ty)e.y+=70*d;else{e.x=clamp(e.x+Math.sin(e.lt+e.s)*(k==='ufo'?46:18)*d,16,W-16);if((e.ft-=d)<=0){const q=G.stage*.05+(G.endless?G.t/500:0);if(k==='jelly')fan(e,G.stage>3?2:1,.22,130);else if(k==='turt')fan(e,G.stage>5?5:3,.26,120);else if(k==='ufo')ring(e,G.stage>8?6:4,95,e.lt);else for(const s of[-1,1])foe('rock',e.x+s*16,e.y,{a:PI/2-s*.7,v:140});e.ft=Math.max(1.5,(k==='mole'?3.6:2.6)-q)}}}else e.y-=90*d}
  else if(k==='puff'||k==='beet'){e.y+=e.vy*d;if(k==='beet'&&G.stage>8&&(e.ft-=d)<=0){ring(e,8,95,R());e.ft=3}}
  else if(k==='rock'){let q=aim(e)-e.a;q=Math.atan2(Math.sin(q),Math.cos(q));if(e.t<4)e.a+=clamp(q,-1.7*d,1.7*d);e.x+=Math.cos(e.a)*e.v*d;e.y+=Math.sin(e.a)*e.v*d;if(e.t>7)e.dead=1}
  if(e.y>H+44||(e.t>9&&(e.y<-55||e.x<-60||e.x>W+60))||(k==='gull'&&(e.d>0?e.x>W+40:e.x<-40)))e.dead=1;
  if(!e.dead&&k!=='gob'&&dist2(e,p)<(e.r*.8+pr)**2){hurt(edmg()*(e.fod?.7:1.4));if(mode!=='play')return;if(k==='rock')e.dead=1}}
 if(!G.done)for(const k in G.W){G.cd[k]=(G.cd[k]??.3)-dt;if(G.cd[k]<=0){const m=FIRE[k](G.W[k]);G.cd[k]=m<0?.1:WEAP[k].cd*m/(k==='orb'?1:rate()*G.W[k].rate*(G.W[k].evo?1.25:1))}}
 if(!G.done){wingTick(dt);skillTick(dt);traitTick(dt);cardTick(dt);sTick(dt);taTick(dt);fuTick(dt);foTick(dt);fnTick(dt);dunTick(dt)}
 G.lt=(G.lt||0)-dt;if(G.lt<=0){G.lt=.1;tick10()}G.las-=dt;G.mega-=dt;G.fla-=dt;zones(dt);
 for(const b of G.PB){if(b.dead)continue;b.life-=dt;
  if(b.rt!==undefined){b.rt-=dt;b.spin=(b.spin||0)+dt*18;if(b.rt<0){if(b.st>0){b.st-=dt;b.hold=1}else{b.hold=0;if(!b.bk){b.bk=1;b.h=[];if(b.db)b.d*=2}b.a=Math.atan2(p.y-b.y,p.x-b.x);if(dist2(b,p)<500)b.life=0}}}
  if(b.gr&&(b.gt=(b.gt||0)+dt)>.3){b.gt=0;b.h=[]}
  if(b.hm){const e=near(b.x,b.y,1e9,b.h);if(e){let q=Math.atan2(e.y-b.y,e.x-b.x)-b.a;q=Math.atan2(Math.sin(q),Math.cos(q));b.a+=clamp(q,-b.hm*dt,b.hm*dt)}}
  if(!b.hold){b.x+=Math.cos(b.a)*b.v*dt;b.y+=Math.sin(b.a)*b.v*dt}
  if(b.wb!==undefined){let t=0;if((b.x<8&&Math.cos(b.a)<0)||(b.x>W-8&&Math.cos(b.a)>0)){b.a=PI-b.a;t=1}if((b.y<8&&Math.sin(b.a)<0)||(b.y>H-8&&Math.sin(b.a)>0)){b.a=-b.a;t=1}if(t){b.h=[];if(b.wb--<=0)b.dead=1;else if(b.sd)for(const s of[-.6,.6])P('acid',{x:b.x,y:b.y,a:b.a+s,v:300,d:b.d*.5,r:7,z:18,life:.9,h:[]})}}
  if(b.life<=0){b.dead=1;if(b.bang)boom(b.x,b.y,70,b.d*3,b.k);if(b.gas)gas(b.x,b.y);if(b.fw)bloom(b.x,b.y,b.d,1);continue}if(b.x<-24||b.x>W+24||b.y<-24||b.y>H+24){if(!b.hm&&!b.bk)b.dead=1;continue}
  for(const e of G.E){if(e.dead||(e.x-b.x)**2+(e.y-b.y)**2>(e.r+b.r)**2)continue;if(b.h){if(b.h.includes(e))continue;b.h.push(e)}pop(b,e);if(!b.pc||b.pc--<=0){b.dead=1;break}}}
 const guard=[];if(has('drone','block'))for(let i=0;i<drN();i++)guard.push([...drP(i),14]);if(has('orb','block'))for(let i=0;i<orbN();i++)guard.push([...orbP(i),orbZ()+4]);if(has('bubble','block'))for(const b of G.PB)if(b.sp==='bubble'&&guard.length<40)guard.push([b.x,b.y,b.r+3]);const eb=G.tw>0?dt*.35:dt;
 for(const b of G.EB){b.x+=b.vx*eb;b.y+=b.vy*eb;if(b.x<-15||b.x>W+15||b.y<-24||b.y>H+15){b.dead=1;continue}if(guard.length&&guard.some(q=>(q[0]-b.x)**2+(q[1]-b.y)**2<q[2]**2)){b.dead=1;continue}if(dist2(b,p)<(pr+2)**2){b.dead=1;hurt(edmg());if(mode!=='play')return}else if(!b.gz&&dist2(b,p)<(pr+15)**2)fnGraze(b)}
 for(const z of G.HZ){z.t+=dt;z.x=z.b.x+z.o;if(z.t>1.1&&z.t<2.3&&p.y>z.b.y&&Math.abs(p.x-z.x)<z.w/2+pr*.6){hurt(edmg()*1.5);if(mode!=='play')return}}G.HZ=G.HZ.filter(z=>z.t<2.4);
 const mr=78*(1+.45*(G.ps.mag||0)+G.b.mag);for(const i of G.IT){i.t+=dt;const dx=p.x-i.x,dy=p.y-i.y,d=Math.hypot(dx,dy)||1;if(d<mr||G.done)i.m=1;if(i.m){i.mt=(i.mt||0)+dt;const v=240+i.mt*1500;i.x+=dx/d*v*dt;i.y+=dy/d*v*dt}else{i.vy=Math.min(i.k==='chest'?26:42,i.vy+130*dt);i.y+=i.vy*dt;if(i.k==='chest')i.y=Math.min(i.y,H-90)}if(d<22){i.dead=1;take(i)}else if(i.y>H+20)i.dead=1}
 cull(G.E);cull(G.PB);cull(G.EB);cull(G.IT);p.hp=Math.min(p.hp,maxhp());
 if((G.ck-=dt)<0){G.ck=4;keep()}if((G.pend||G.chest||G.fn.q.length)&&!G.done)nextUp()}
function take(i){if(i.k==='g1'||i.k==='g2'){G.xp+=i.v*pcG(G)*(1+.12*(G.ps.xp||0)+G.b.xp);sfx('gem');while(G.xp>=need(G.lv)){G.xp-=need(G.lv);G.lv++;G.pend++;sLv();if(pl(5)&&G.lv%Math.round(10/Math.max(1,trP(5)))===0)G.chest++;G.p.hp=Math.min(maxhp(),G.p.hp+maxhp()*G.b.lvh)}}
 else if(i.k==='coin'){G.gold+=i.v*pcG(G)*(1+G.b.gold);sfx('coin')}else if(i.k==='heal'){G.p.hp=Math.min(maxhp(),G.p.hp+maxhp()*.25);sfx('heal')}else if(i.k==='magi'){for(const o of G.IT)if(o.k!=='chest')o.m=1;sfx('lv')}else if(i.k==='chest'){G.chest++;(G.cq||(G.cq=[])).push(i.v||1);sfx(i.v>1?'pick2':'pick1')}}
function fxTick(dt){for(const q of G.PT){q.t+=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=1-dt*4;q.vy*=1-dt*4;if(q.t>q.l)q.dead=1}cull(G.PT);G.mz-=dt;for(const f of G.FX)f.t+=dt;G.FX=G.FX.filter(f=>f.t<f.l);if(G.FX.length>90)G.FX.splice(0,G.FX.length-90);for(const n of G.NU)n.t+=dt;G.NU=G.NU.filter(n=>n.t<.6)}

function ult(){if(mode!=='play'||G.ult<100||G.done)return;G.ult=0;G.ul++;cardUlt();sUlt();fnUlt();G.EB=[];shake=9;sfx('ult');const i=S.plane,k=WEAP[PLANES[i].w].el;say(PLANES[i].u+'!',1.2,'#ffd84a');G.p.inv=Math.max(G.p.inv,1.5);fx('ring',G.p.x,G.p.y,H,{l:.5});
 for(const e of[...G.E])hit(e,(i?110:320)*(1+gT(G)/150)*(1+G.b.ud),k);
 if(i===0)for(let j=0;j<12;j++)fx('boom',rnd(30,W-30),rnd(60,H*.7),rnd(50,100),{t:-j*.05,l:.45,a:R()*6});
 if(i===1)G.mega=3;if(i===2)for(const e of G.E){if(e.isB)e.slow=5;else e.frz=4}
 if(i===3)for(let j=0;j<14;j++)later(j*.12,()=>{const e=pickOne(G.E);if(e){fx('zap',0,0,0,{pt:[e.x+rnd(-60,60),-10,e.x+rnd(-20,20),e.y*.5,e.x,e.y],l:.22});fx('burst',e.x,e.y,50,{f:9});hit(e,130,'ele');sfx('zap')}});
 if(i===4){G.p.hp=Math.min(maxhp(),G.p.hp+maxhp()*.35);for(let j=0;j<6;j++)G.ZO.push({x:rnd(50,W-50),y:rnd(60,H*.6),r:70,t:4,d:18})}
 if(i===5)for(let j=0;j<6;j++)G.ZO.push({gas:1,x:rnd(50,W-50),y:rnd(60,H*.6),r:86,t:4.5,t0:4.5,d:16})}

/* ---------- 레벨 업: 카드 종류도, 강화 내용도 무작위 ---------- */
let opts=[],pickAt=0;const WCAP=12;
const luck=()=>1+.22*(G.ps.luck||0)+.35*pl(5)+(G.rl?.6:0)+fnLuck();
/* 등급이 높을수록 수치가 크다. 한 가지를 크게, 또는 두 가지를 한 단계 낮게 */
function rndAf(k,r){const a=[...WEAP[k].af].sort(()=>R()-.5),v=(x,q)=>[x,AFX[x][1][q]];return r&&R()<.5?[v(a[0],r-1),v(a[1],r-1)]:[v(a[0],r)]}
const left=k=>Object.keys(WEAP[k].br).filter(b=>!G.W[k].br[b]),rarR=(...p)=>{const q=R()/luck();return q<p[0]?3:q<p[1]?2:q<p[2]?1:0};
/* 별 3개가 차는 차례면 돌파(갈래 고르기), 아니면 등급이 붙은 강화 */
function genW(k,min=0){if(!G.sub&&(G.W[k].n+1)%3===0&&left(k).length)return{t:'s',k};const r=Math.max(min,rarR(.04,.14,.4));return{t:'w',k,r,af:rndAf(k,r)}}
/* 고르기 화면: 돌파는 갈래 셋, 초월도 갈래 셋 */
function rollSub(){const{t,k}=G.sub,mix=a=>a.sort(()=>R()-.5);if(t==='s'){opts=mix(left(k)).slice(0,3).map(b=>{const r=rarR(.13,.45,9);return{t:'b',k,b,r,af:r>1?[(x=>[x,AFX[x][1][r-1]])(pickOne(WEAP[k].af))]:[]}});while(opts.length<3)opts.push(genW(k,2))}
 else{const L=left(k).length;opts=mix(Object.keys(EVV).filter(v=>(!EVV[v][3]||WEAP[k].af.includes(EVV[v][3]))&&(v!=='full'||L))).slice(0,3).map(v=>{const q=R()/luck(),r=q<.12?4:q<.5?3:2;return{t:'v',k,v,r,n:v==='full'?Math.min(L,EVV[v][2][r-2]):EVV[v][2][r-2]}})}opts.sort((a,b)=>a.r-b.r)}
function evoPut(w,c){const n=c.n/100;w.evo=1;w.ev=c.v;if(c.v==='pow')w.dmg*=1+n;else if(c.v==='rap')w.rate*=1+n;else if(c.v==='wide')w.area*=1+n;else if(c.v==='long')w.dur*=1+n;else if(c.v==='crit')w.crit+=n;else if(c.v==='hunt')w.bs*=1+n;else for(const b of left(c.k).sort(()=>R()-.5).slice(0,c.n))w.br[b]=1}
const canEvo=k=>{const w=G.W[k];return w.n>=EVW&&!w.evo&&Object.keys(w.br).length>=EVB&&G.ps[EVO[k][1]]};
function roll(){if(G.fe){opts=fnOpts(G.fe,1);return}if(G.sub){rollSub();return}const pool=[],nw=Object.keys(G.W).length-fuN(),N=3+num(S.rs.r7),sig=new Set(),ev=[];
 for(const k in WEAP){if(G.W[k]){if(canEvo(k))ev.push({t:'e',k});if(G.W[k].n<WCAP)pool.push([((G.W[k].n+1)%3===0?3.4:2.4)*(!G.W[k].evo&&G.W[k].n>2&&G.W[k].n<EVW?1.5:1),()=>genW(k),2])}else if(nw<(G.wmax||5+num(S.rs.rb))&&isOpen(k))pool.push([nw<2?1.1:.62,()=>({t:'n',k}),1])}
 for(const k in PAS)if((G.ps[k]||0)<5&&isOpen(k))pool.push([G.ps[k]?.6:Math.max(.6,...Object.keys(G.W).map(w=>EVO[w][1]!==k||G.W[w].evo?0:G.W[w].n>=EVW?6:G.W[w].n>2?2.6:.95)),()=>({t:'p',k}),1]);
 /* 초월할 수 있으면 카드가 꼭 나온다 */
 const fc=fuCan();if(fc)ev.unshift({t:'f',k:fc[0],k2:fc[1]});opts=ev.slice(0,2);for(let g=0;g<60&&opts.length<N&&pool.length;g++){let s=pool.reduce((a,b)=>a+b[0],0)*R(),i=0;while((s-=pool[i][0])>0&&i<pool.length-1)i++;const c=pool[i][1](),z=JSON.stringify(c);if(sig.has(z))continue;sig.add(z);opts.push(c);if(--pool[i][2]<=0)pool.splice(i,1);else pool[i][0]*=.4}
 for(const k of['fix','cash'])if(opts.length<3)opts.push({t:'x',k})}
function pick(){G.sub=null;keep();roll();mode='pick';held=false;pid=null;sfx('lv');draw();cardsUI();show('hud','pick');pickAt=performance.now()}
function choose(c){if(mode!=='pick'||performance.now()-pickAt<300)return;sfx('card');
 if(c.t==='s'||c.t==='e'){G.sub={t:c.t,k:c.k};sfx('lv');roll();cardsUI();pickAt=performance.now();return}
 grant(c);G.sub=null;if(G.evn)G.evn=0;else G.pend--;nextUp()}
/* 다음에 고를 것: 상자에서 나온 초월, 상자, 레벨 업 차례. 없으면 다시 싸운다 */
function nextUp(){if(fnOpen())return;while(G.evq?.length){const k=G.evq.shift();if(!canEvo(k))continue;G.evn=1;G.sub={t:'e',k};roll();mode='pick';held=false;pid=null;sfx('ult');draw();cardsUI();show('hud','pick');pickAt=performance.now();return}
 if(G.chest){rlOpen();return}if(G.pend>0){pick();return}mode='play';G.p.inv=Math.max(G.p.inv,.6);tx=G.p.x;ty=G.p.y;show('hud');keep(1)}
function grant(c){if(c.t==='r'||c.t==='y'){fnTake(c);return}const w=G.W[c.k];if(c.t==='f'){fuPut(c.k,c.k2);foEvo();return}if(c.t==='v'){foEvo();evCut(c.k,c.v)}
 if(c.t==='n')addW(c.k);else if(c.t==='w'){put(w,c.af);w.n++}else if(c.t==='b'){w.br[c.b]=1;put(w,c.af);w.n++;cnt('brk');const nd=dxAdd('b_'+c.k+'_'+c.b);if(nd)dS=true;say((nd?'도감 등록! ':'돌파! ')+WEAP[c.k].br[c.b][0],1.5,RAR[c.r][1]);sfx('win')}else if(c.t==='v'){evoPut(w,c);cnt('evo');for(const b in w.br)num(S.dx['b_'+c.k+'_'+b])||dxAdd('b_'+c.k+'_'+b);const nd=dxAdd('v_'+c.k+'_'+c.v);if(nd)dS=true;say((nd?'도감 등록! ':'초월! ')+EVV[c.v][0]+' '+EVO[c.k][0],2,RAR[c.r][1]);sfx('ult')}
 else if(c.t==='p'){G.ps[c.k]=(G.ps[c.k]||0)+1;if(dxAdd('p_'+c.k))dS=true;if(c.k==='hp')G.p.hp+=20}else if(c.k==='fix')G.p.hp=Math.min(maxhp(),G.p.hp+maxhp()*.4);else G.gold+=40;
 if(c.r>2)G.lgn++;if(c.r===3)cnt('leg');if(c.r===4)cnt('myth');if(dS)save();}
