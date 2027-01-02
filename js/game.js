/* 전투. 한 판의 상태는 G 하나에 들어 있다.
   kind: ch(스테이지) meteor(운석) star(성간) tower(탑) surv(극한) */
let G=null,mode='load',held=false,W=400,H=820;
const EQMAX=5,MDMAX=5;
const later=(t,f)=>G.EV.push({t,f}),d2=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2,cull=a=>{let j=0;for(const x of a)if(!x.dead)a[j++]=x;a.length=j};
const fx=(k,x,y,r,o)=>{if(G.FX.length<210)G.FX.push({k,x,y,r,t:0,l:.32,...o})},say=(t,c='#fff',s=1.6)=>{G.msg={t,c,l:s,s}};
const spark=(x,y,n,v,c='#ffe27a')=>{for(let i=0;i<n&&G.PT.length<320;i++){const a=R()*TAU,s=v*rnd(.3,1);G.PT.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:0,l:rnd(.18,.42),c,z:rnd(2,5)})}};

/* 적 몸 색 파편: 튀어 올랐다가 떨어진다 */
const chunk=(x,y,n,v,c)=>{for(let i=0;i<n&&G.PT.length<320;i++){const a=R()*TAU,s=v*rnd(.35,1);G.PT.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-60,t:0,l:rnd(.35,.6),c,z:rnd(4,9),gv:620,ro:R()*6})}};
/* 초월 단계: 0 아직, 1 노랑, 2 빨강, 3 보라 */
const tr=k=>G.W[k]?Math.min(3,G.W[k].l/3|0):0,hitS=(el,c)=>{if(c)sfx('crit');else if(G.t-num(G.hsT)>.04){G.hsT=G.t;sfx(HITS[el]||'hit')}};
/* 초월하는 순간: 색 고리 셋이 퍼지며 가까운 총알을 지운다 */
function ascend(k,r){const p=G.p,c=FKC[r];for(let i=0;i<2;i++)fx('rg',p.x,p.y,200+i*120,{l:.5,t:-i*.08,c,w:7+r*2});spark(p.x,p.y,26+r*8,460,c);spark(p.x,p.y,10,300,'#fff');fx('asc',p.x,p.y,330+r*60,{l:1.1+r*.15,tt:r,fo:1});for(let i=0;i<3+r;i++){const a=i*TAU/(3+r)+r;later(i*.02,()=>fx('zap',0,0,0,{pt:[[p.x,p.y],[p.x+Math.cos(a)*260,p.y+Math.sin(a)*260]],l:.3,w:5+r*2,tt:r}))}wipe(p.x,p.y,300);G.hs=Math.max(G.hs,.12+r*.05);G.wf=.5+.12*r;G.wfc=c;G.shake=Math.max(G.shake,6+r*3);say(SK[k].n+' '+FKN[r]+'!',c,1.3)}

function start(n,kind='ch',lvl=0,cc=0){const b=kind==='esc'?escStat():stat(),short=kind==='ch'&&(!!S.short||cc>0);
 G={n,kind,lvl,short,b,cc,cd:cc?condOf(n,cc):[],bag:[],kl:0,soul:0,mc:0,w:0,wt:0,t:0,ts:1,hp:b.hp,mhx:1,p:{x:W/2,y:H*.76,inv:1.5,tilt:0},W:{},md:{},E:[],PB:[],EB:[],IT:[],FX:[],NU:[],ZO:[],HZ:[],EV:[],PT:[],lv:1,xp:0,q:[],kills:0,gold:0,hits:0,
  boss:null,rr:b.rr,life:kind==='ch'&&!cc?1:0,rv:0,sh:0,shT:num(b.shd),shN:0,pow10:0,frz:num(b.frz40),fr:0,dash:0,slow:0,phan:0,ray:0,scor:0,lowU:0,revU:0,k50:0,six:0,hs:0,wf:0,rc:0,cb:0,cbT:0,cbM:0,cbP:0,mk:0,mkT:0,shake:0,bg:0,pT:PILOT[S.pilot].s[0]*.5,plT:{},done:0,ast:0,astN:0,max:kind==='ch'?wvN(n):1};
 if(kind!=='ch')G.lim=DUN[kind].t;
 const own=kind==='esc'?[]:S.mt.filter((k,i)=>k&&wS(k)[0]&&S.ch>=MOUNT[i]);for(const k of own)addS(k);if(!own.length)addS('gun');
 for(let i=0;i<({meteor:6,star:4,tower:14,surv:5,mass:8,trio:10,twin:13,raid:14,esc:1}[kind]||0);i++)G.q.push({t:'lv',ti:'강화 '+(i+1)});
 G.q.push({t:'lv',ti:'첫 스킬',first:1});for(let i=0;i<num(b.start);i++)G.q.push({t:'lv',ti:'덤 강화'});
 mode='play';held=false;S.runs=num(S.runs)+1;plusIn();cnt(kind==='ch'?'run':'dun');save();nextWave();return G}

/* ---------- 내 능력 ---------- */
const mhp=()=>G.b.hp*(1+.3*num(G.md.hp))*G.mhx,heal=(v,q)=>{if(G.cd.includes('dry')||G.hp<=0)return;const a=Math.min(mhp()-G.hp,v);if(a>0){G.hp+=a;if(!q&&a>mhp()*.03)G.NU.push({x:G.p.x,y:G.p.y-26,v:'+'+big(a),t:0,g:1})}};
const addS=k=>{if(G.W[k])return;G.W[k]={l:1,d:0,c:0,a:0,f:{},cd:.3,n:0,on:0};S.dx['s'+k]=1};
const fk=(k,f)=>!!G.W[k]?.f[f],ar=k=>(1+G.b.area+num(G.W[k]?.a))*(1+.1*num(G.md.mini));
const atk=()=>{const b=G.b,q=G.hp/mhp();let m=1+.2*num(G.md.atk)+(b.desp?b.desp*clamp((1-q)/.7,0,1):0);if(G.pow10>0)m+=Math.max(num(b.sh3),num(b.kit));if(G.fr>0)m+=.3;if(G.phan>0)m+=.4;if(b.w0&&G.wt<(G.boss?10:5))m+=b.w0;if(b.crowd)m+=Math.min(.6,b.crowd*G.E.length);m+=plusAtk(b);return b.atk*(1+b.skd)*m};
const dm=k=>SK[k]?SK[k].k*(1+num(G.W[k]?.d))*(G.W[k]?.mu||1)*G.b.wx[k]*(1+num(G.b['el_'+SK[k].el])):1+num(G.b['el_'+k]);
const cdf=()=>(1-Math.min(.6,G.b.cd+(G.w<=3?num(G.b.w3):0)))*(1-.1*num(G.md.cd))*(1-num(G.b.kcd)*Math.min(5,G.kl/100|0))/((G.cbB>0?1.25:1)*(G.fr>0?1.4:1)*(G.dash>0?1.6:1));
/* 다른 도전은 스테이지 난이도에 빗대어 정한다 */
const SCN=()=>G.kind==='ch'?G.n:G.kind==='raid'?1+G.line*1.6:G.kind==='esc'?6:{meteor:6,star:8,tower:9,surv:18,mass:4,trio:8,twin:11}[G.kind]+G.lvl*(G.kind==='tower'?.6:2),wX=()=>G.kind==='ch'?G.w:G.kind==='raid'?12:G.kind==='esc'?Math.min(12,1+G.w*1.5):G.kind==='trio'||G.kind==='twin'?9:G.kind==='tower'?10:Math.min(12,3.4+G.t/20);
const PWk=()=>G.kind==='ch'?PWS(G.n):PW(SCN()),kX=i=>({raid:[1,.5],esc:[1.05,1.05],mass:[.5,.55],trio:[.31,.42],twin:[.34,.36]}[G.kind]||[1,1])[i]*(G.cd.includes('hard')?1.3:1)*(G.kind==='ch'?1+.04*clamp((G.n-6)/10,0,1):1)*(G.kind==='esc'&&G.w>8?1.25**(G.w-8):1),rmp=b=>G.kind==='ch'?(1+(b-1)*Math.min(1,(G.n+1)/6))**((G.w-1)/(wvN(G.n)-1)):1,ehp=()=>(G.kind==='ch'?BAL.r0:1)*rmp(BAL.r1)*kX(0)*BAL.kh*(G.kind==='ch'||PK[G.kind]?1:G.kind==='star'?.4:.65)*(G.kind==='ch'&&rush(G.n)?.72:1)*PWk()*hpX(SCN(),wX())/hpX(SCN(),1),edm=()=>G.kind==='ch'?(G.boss?.rage?1.7:1)*PWk()*.373*(BAL.h0+(BAL.h1-BAL.h0)*(G.w-1)/(wvN(G.n)-1))*kX(1)*(rush(G.n)?.82:1):kX(1)*BAL.kd*(G.kind==='ch'||PK[G.kind]?1:G.kind==='star'?.34:.55)*PWk()*atX(SCN(),wX())/atX(SCN(),1);

/* ---------- 적 ---------- */
function foe(k,x,y,o={}){const f=FOE[k],e={k,x,y,bx:x,r:f.r,h:0,vy:f.v,m:f.m,t:0,ft:rnd(1.2,3),s:R()*TAU,fl:0,slow:0,frz:0,burn:0,...o};e.h=e.mx=ehp()*f.h/250;if(o.elite){e.h=e.mx=ehp()*BAL.elite*.6;e.r*=1.9;e.m='hold'}G.E.push(e);return e}
const bio=()=>BIO[((G.kind==='ch'?G.n-1:G.lvl+({meteor:5,star:3,tower:2,surv:4,mass:0,trio:1,twin:3,raid:weekN(),esc:G.w>>1}[G.kind]))|0)%6];
/* 떼 모양 */
function pack(n){const f=bio().f,k=f[Math.min(f.length-1,R()*Math.min(5,2+G.w*.35+(G.kind!=='ch'?3:0))|0)],h=FOE[k].h,c=Math.max(2,Math.round(h>1900?n*.25:h>850?n*.5:n)),x=rnd(90,W-90),q=R();
 const A=(X,Y,e={})=>foe(k,clamp(X,16,W-16),Y,e);
 if(FOE[k].m==='swp'){const s=R()<.5?-1:1,y=rnd(70,H*.3);for(let i=0;i<c;i++)foe(k,(s>0?-20:W+20)-s*i*38,y+(i%2)*28,{d:s})}
 else if(FOE[k].m==='dive')for(let i=0;i<c;i++)later(i*.22,()=>A(rnd(30,W-30),-24));
 else if(q<.2)for(let i=0;i<c;i++){const j=i-(c-1)/2;A(x+j*30,-24-Math.abs(j)*18)}
 else if(q<.4){const w=Math.min(5,Math.ceil(Math.sqrt(c)));for(let i=0;i<c;i++)A(x+(i%w-(w-1)/2)*36,-24-(i/w|0)*34)}
 else if(q<.6)for(let i=0;i<c;i++)A(i%2?W*.2:W*.8,-24-(i>>1)*36);
 else if(q<.8)for(let i=0;i<c;i++){const a=i*TAU/c;A(x+Math.cos(a)*56,-70+Math.sin(a)*46)}
 else for(let i=0;i<c;i++)A(rnd(24,W-24),-20-rnd(0,120))}
const isBW=()=>G.kind==='ch'&&(midW(G.n).includes(G.w)||G.w===wvN(G.n));
function nextWave(){const g=G;if(g.w>0){if(g.b.wheal)heal(mhp()*g.b.wheal);if(g.kind==='ch')S.wv[g.n]=Math.max(num(S.wv[g.n]),g.w)}
 g.w++;g.wt=0;/* 뒤처진 판은 덤 강화로 따라잡는다: 초반 운으로 판이 끝나지 않게 */if(g.kind==='ch'&&g.w>1&&g.lv<([0,0,2,3,4,5,6,7,8][g.w]||0)){g.lv++;g.q.push({t:'lv',ti:'웨이브 덤 강화'});if(g.w===4)g.q.push({t:'lv',ti:'정예전 덤 강화'})}g.tw=g.kind!=='ch'?12:g.short?WSEC[1]:WSEC[0];
 const n=Math.round((BAL.n+Math.min(15,g.kind==='ch'?g.w*15/wvN(g.n)*(rush(g.n)?.8:1):g.w)*BAL.nw)*(g.short?.62:1)*(g.kind==='surv'?1.4:g.kind==='star'?1.15:1)),packs=g.short?2:3+(g.w>6?1:0);
 g.xpw=(g.kind==='ch'?[3,2.6,2.3,2.1,2][Math.min(4,g.w-1)]:1.6)*BAL.xp*(g.kind==='ch'&&g.n>1&&g.n<5?1.1:1)*15/(g.kind==='ch'?wvN(g.n):15)/Math.max(8,n*1.5);
 if(PK[g.kind]){PK[g.kind].w(n,packs);return}
 if(g.kind==='meteor'||g.kind==='tower'){if(g.kind==='tower'&&g.w===1)later(.8,()=>bossIn(1));return}
 if(isBW()){if(g.w===wvN(g.n)){g.EB=[];later(1.2,()=>bossIn(1))}else later(.8,()=>bossIn(0));for(let i=0;i<10;i++)later(4+i*6,()=>{if(g.boss)pack(n*.45)});return}
 for(let i=0;i<packs;i++)later(.2+i*g.tw*.72/packs,()=>pack(n/packs));
 const few=Math.round(n*.6);for(let i=0;i<few;i++)later(.4+i*g.tw*.72/few,()=>foe(pick(bio().f.slice(0,2)),rnd(24,W-24),-22));
 if(g.kind==='ch'&&g.w===1)later(9,()=>{const e=foe(bio().f[1],W/2,-40,{elite:1,ty:H*.22});e.h=e.mx*=.5});if(g.w>2&&g.w%3===0)later(2,()=>foe(pick(bio().f.slice(2)),W/2,-40,{elite:1,ty:H*.2}));
 if(g.kind==='ch'&&g.w===gdW(g.n)){say('금화 웨이브!','#ffe14a');sfx('coin',.8)}else if(g.w===6)say('적이 몰려와요!','#ffb45a')}
function bossIn(fin,i0,cx0){const i=i0??(fin?(SCN()-1|0)%6:((SCN()|0)+2)%6);if(G.b.bkit)IT('kit',W/2,H*.5);const e=foe('bat',cx0||W/2,-130,{isB:1,cx:cx0,fin,bi:i,r:fin?62:46,m:'boss',ty:H*.2,at:2.2,ai:0});e.h=e.mx=ehp()*(fin?BAL.boss:BAL.elite*(G.w<5?.55:1.3))*(G.short?.75:G.kind==='esc'?.5:1);e.bt=G.t;G.boss=e;G.bct={i,fin};G.warn=2;say((fin?'보스 ':'정예 ')+BOSS[i].n,'#ff7a5a',2.2);sfx('warn');return e}

/* ---------- 적 공격 ---------- */
const sht=(x,y,a,v=130,r=6)=>{if(G.cd.includes('bul'))v*=1.35;if(G.EB.length<320)G.EB.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r})},aimA=e=>Math.atan2(G.p.y-e.y,G.p.x-e.x),fan=(e,n,s,v,a=aimA(e))=>{for(let i=0;i<n;i++)sht(e.x,e.y,a+(i-(n-1)/2)*s,v)},ring=(e,n,v,o=0)=>{for(let i=0;i<n;i++)sht(e.x,e.y,o+i*TAU/n,v)};
const live=(b,f)=>()=>{if(!b.dead)f()};
const ATK={spiral(b,h){const d=R()<.5?1:-1,n=h?28:20;for(let i=0;i<n;i++)later(i*.1,live(b,()=>{for(let j=0;j<3;j++)sht(b.x,b.y+20,d*i*.24+j*TAU/3,118)}));return n*.1+1},fans(b,h){for(let i=0;i<3;i++)later(i*.65,live(b,()=>fan(b,h?8:6,.22,150)));return 2.9},rings(b,h){for(let i=0;i<3;i++)later(i*.8,live(b,()=>ring(b,h?18:14,108,i*.14)));return 3.2},
 rain(b){for(let i=0;i<4;i++)later(i*.8,live(b,()=>{const g=rnd(60,W-60);for(let x=14;x<W;x+=34)if(Math.abs(x-g)>50)sht(x,-8,PI/2,135)}));return 4},cross(b){for(let i=0;i<12;i++)later(i*.16,live(b,()=>{const a=PI/2+Math.sin(i*.5)*.85;sht(b.x-44,b.y,a,160);sht(b.x+44,b.y,PI-a,160)}));return 2.9},
 rkts(b,h){for(let i=0;i<(h?5:4);i++)later(i*.35,live(b,()=>G.EB.push({x:b.x+(i%2?50:-50),y:b.y,vx:i%2?60:-60,vy:40,r:9,hm:2.6,rk:1,v:165})));return 3},
 zone(b,h){for(let i=0;i<(h?5:4);i++)later(i*.45,live(b,()=>G.HZ.push({x:clamp(G.p.x+rnd(-50,50),40,W-40),y:clamp(G.p.y+rnd(-50,50),H*.35,H-50),r:54,t:0,w:1.05})));return 3.2},
 dash(b){b.x=clamp(G.p.x,70,W-70);G.HZ.push({x:b.x,y:H/2,bar:1,r:58,t:0,w:1.1,b});later(1.1,live(b,()=>{b.dv=1}));return 3.4}};

/* ---------- 피해 주고받기 ---------- */
function near(x,y,rg=1e9,not){let b=null,d=rg*rg;for(const e of G.E){if(e.dead||e.y<-8||not?.includes(e))continue;const q=(e.x-x)**2+(e.y-y)**2;if(q<d){d=q;b=e}}return b}
function hit(e,m,k,q){if(e.dead||e.y<-30)return 0;const b=G.b,el=SK[k]?SK[k].el:k,B=bio(),sp=SCN()>5,bg=e.isB||e.elite;let c=R()<b.crit+.1*num(G.md.crit)+(b.half&&G.hp<mhp()*.5?b.half:0),d=atk()*m*dm(SK[k]?k:el),w=0;
 if(sp){if(el===B.w){d*=WEAKX;w=1}else if(el===B.x){d*=RESX;w=-1}}if(c)d*=1+b.critd+.5*num(G.md.crit);if(bg)d*=1+b.boss;else d*=1+b.mob;
 if(b.far||b.near){const z=clamp(Math.sqrt(d2(e,G.p))/420,0,1);d*=1+num(b.far)*z+num(b.near)*(1-z)}if(b.low&&e.h<e.mx*.5)d*=1+b.low;if(b.six&&!q&&++G.six%6===0)d*=1+b.six;d*=rnd(.92,1.08);if(b.wob)d*=.7+R()*(.6+2*b.wob);if(e.slow>0||e.frz>0){if(b.slowd)d*=1+b.slowd;if(k==='frost'&&pa('frost',4))d*=1.8}
 if(e.rage)d*=1.5;e.h-=d;if(e.isB&&G.kind==='ch'&&e.h>0&&e.h<e.mx*(.75-.25*num(e.ph))){e.ph=num(e.ph)+1;for(let i=0;i<5;i++)IT('xp',e.x+rnd(-50,50),e.y+rnd(0,40),G.xpw*1.3);dropG(e.x,e.y,5,runGold(SCN(),15)*.02);if(e.ph===2&&e.fin)IT('box',e.x,e.y);G.hs=Math.max(G.hs,.09);G.shake=Math.max(G.shake,12);wipe(e.x,e.y,260);fx('rg',e.x,e.y,220,{l:.4,w:10});for(let i=0;i<3;i++)later(i*.08,()=>fx('boom',e.x+rnd(-40,40),e.y+rnd(-30,30),60,{l:.4}));sfx('boom')}if(b.exe&&!bg&&!e.ast&&e.h<e.mx*b.exe)e.h=0;if(bg&&!q&&G.t-num(e.bk)>.09){e.bk=G.t;G.shake=Math.max(G.shake,c?4:1.6);if(G.PT.length<160)spark(e.x+rnd(-e.r*.5,e.r*.5),e.y+e.r*.4,c?5:2,260,c?'#ffe45c':'#ffb07a')}e.fl=.085;e.pn=Math.max(num(e.pn),c?1.6:.8);if(!q||c||R()<.3)hitS(el,c);if(c&&G.FX.length<120){fx('star',e.x+rnd(-8,8),e.y+rnd(-8,8),e.r*.7+13,{l:.13,a:R()*6});spark(e.x,e.y,3,300,'#fff6c8')}G.dmg=num(G.dmg)+d;if(c&&b.cheal)heal(mhp()*b.cheal,1);if(c&&k==='arc'&&fk('arc','leech'))heal(mhp()*.003,1);
 if(G.NU.length<44&&(!q||R()<.3)&&G.t-(e.nt||-9)>(c?.12:.24)&&(e.nt=G.t)){let x=e.x+rnd(-14,14),y=e.y-e.r*.6;if(c)for(let i=0;i<4;i++){const o=G.NU.find(o=>o.c&&o.t<.4&&Math.abs(o.x-x)<74&&Math.abs(o.y-y)<26);if(!o)break;y=o.y-27}G.NU.push({x,y,v:big(Math.max(1,d)),c,w,t:0})}if(e.h<=0){if(e.raid)raidLn(e,-e.h);else kill(e,k)}return c}
function blast(x,y,r,m,k,f=0){const T=SK[k]?tr(k):0;if(T&&r>34){fx('gl',x,y,r*1.25,{l:.34,tt:T});fx('rg',x,y,r*1.45,{l:.3,c:FKC[T],w:4+T*2})}fx(f?'b'+f:'boom',x,y,r*1.3,{l:f?.32:.4,a:R()*6});if(m)for(const e of[...G.E])if((e.x-x)**2+(e.y-y)**2<(r+e.r)**2)hit(e,m,k)}
const wipe=(x,y,r)=>{let n=0;for(const b of G.EB)if((b.x-x)**2+(b.y-y)**2<r*r){b.dead=1;n++}return n},IT=(k,x,y,v=1)=>G.IT.push({k,x:clamp(x,14,W-14),y,v,vy:-70,t:0}),dropG=(x,y,n,v)=>{for(let i=0;i<n;i++)IT('coin',x+rnd(-50,50),y+rnd(-30,30),v/n)};
/* 불은 옮겨붙고, 얼음은 깨지고, 번개는 튀고, 독은 녹고, 빛은 두 동강 낸다 */
function dieFx(e,el,z){const o=R()<.22?near(e.x,e.y,120,[e]):null;if(el==='fire'){for(let i=0;i<3;i++)fx('puff',e.x+rnd(-8,8),e.y-i*13,z*(.7-i*.13),{l:.34,t:-i*.05,a:R()*6});spark(e.x,e.y,5,240,'#ff8a2a');if(o)o.burn=Math.max(num(o.burn),2)}else if(el==='ice'){fx('b1',e.x,e.y,z*.9,{l:.3});for(let i=0;i<7&&G.PT.length<320;i++){const a=i*.9+R(),s=rnd(140,300);G.PT.push({x:e.x,y:e.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-80,t:0,l:.55,c:i%2?'#dff6ff':'#5fc8ff',z:rnd(5,10),gv:640,ro:R()*6})}if(o)o.slow=1.5}else if(el==='ele'){fx('b2',e.x,e.y,z*.85,{l:.24});if(o){fx('zap',0,0,0,{pt:[[e.x,e.y],[o.x,o.y]],l:.22,w:4});o.h=Math.max(1,o.h-o.mx*.25);o.fl=.085}}else if(el==='poi'){fx('b3',e.x,e.y,z,{l:.42});spark(e.x,e.y,5,150,'#a6e84a');if(o&&R()<.5&&G.ZO.length<16)G.ZO.push({gas:1,x:e.x,y:e.y,r:34,t:0,l:1.6,m:.25,el:'poi'})}else if(el==='lit'){fx('cut',e.x,e.y,z*2.2,{a:rnd(-.8,.8),l:.22});spark(e.x,e.y,5,320,'#8affea')}else{fx('puff',e.x,e.y,z*.85,{l:.3,a:R()*6});fx('rg',e.x,e.y,z*1.5,{l:.26,w:4})}}
function kill(e,k){if(e.dead)return;e.dead=1;G.kills++;const b=G.b,g=runGold(SCN(),15);const z=e.r*(e.elite?2.8:e.isB?2.4:1.75),bg=e.isB||e.elite;fx('fl',e.x,e.y,z*.95,{l:.08});fx('boom',e.x,e.y,z*1.1,{l:.36,a:R()*6});if(bg)fx('rg',e.x,e.y,z*1.5,{l:.26,w:8});else dieFx(e,SK[k]?SK[k].el:k,z);if(bg)fx('smk',e.x+rnd(-6,6),e.y,z*.8,{l:.6,t:-.12,a:R()*6});spark(e.x,e.y,bg?24:5,bg?420:280);chunk(e.x,e.y,bg?16:e.r>17?6:4,bg?420:250,FCOL[e.isB?'B':e.k]||'#8a93b0');sfx(bg?'boom':e.r>17?'popB':'pop');
 /* 연속 처치와 한꺼번에 여러 마리 */
 G.cb++;G.cbT=2.2;G.cbP=1;G.cbM=Math.max(G.cbM,G.cb);if(G.cb%50===0){G.cbB=5;sfx('combo',1+Math.min(.6,G.cb/600));fx('rg',G.p.x,G.p.y,120,{l:.4,c:'#ffcf24',w:6});spark(G.p.x,G.p.y,14,260,'#ffcf24')}if(!(G.mkT>0))G.mk=0;G.mkT=.3;if(++G.mk%7===0){sfx('thump');G.shake=Math.max(G.shake,5);G.hs=Math.max(G.hs,.035)}
 const fi='f'+(e.isB?'B'+e.bi:e.k);if(!e.ast)S.dx[fi]=num(S.dx[fi])+1;
 if(b.khp&&G.kills%50===0&&G.k50<5){G.k50++;G.mhx+=b.khp;heal(mhp()*b.khp)}
 plusKill(e,k);if(e.ast){G.astN++;dropG(e.x,e.y,4,g*.12);return}
 if(e.elite||e.isB){G.shake=e.isB?20:11;G.hs=e.isB?e.fin?.55:.3:.14;G.wf=e.isB?.85:.4;G.wfc='#fff';sfx('thump');wipe(e.x,e.y,900);fx('b6',e.x,e.y,e.isB?300:170,{l:.45});for(let i=0;i<(e.isB?9:5);i++)later(i*.07,()=>fx('boom',e.x+rnd(-50,50),e.y+rnd(-40,40),rnd(40,90),{l:.45,a:R()*6}));dropG(e.x,e.y,8,g*(e.isB?.1:.04))}
 if(e.isB){const o=G.E.find(x=>x.isB&&!x.dead);G.boss=o||null;G.HZ=[];if(PK[G.kind]?.b?.(e,o))return;if(e.fin){G.done=2;G.EV=[];G.EB=[];for(const o of G.E)if(!o.dead){o.dead=1;fx('boom',o.x,o.y,o.r*2)}for(let i=0;i<9;i++)fx('boom',e.x+rnd(-60,60),e.y+rnd(-50,50),rnd(50,110),{t:-i*.1,l:.45,a:R()*6});say('격추!','#ffe04a',2)}else{IT('box',e.x,e.y);IT('kit',e.x+40,e.y)}return}
 if(e.elite){IT('box',e.x,e.y);if(R()<.5)IT('kit',e.x+30,e.y);return}
 IT('xp',e.x,e.y,G.xpw*(e.pr?.3:1)*clamp(.6+FOE[e.k].h/1200,.8,2.4));if(R()<(G.kind==='mass'?.04:.1))IT('coin',e.x+6,e.y,g*.003*(G.kind==='ch'&&G.w===gdW(G.n)?4:1));if(R()<.007*(1+num(b.drop)*3+.25*num(G.md.kit)))IT('kit',e.x,e.y)}
function hurt(m=1){const p=G.p,b=G.b;if(p.inv>0||G.done)return;if(G.sh>0){G.sh--;p.inv=.6;G.shT=num(b.shd);wipe(p.x,p.y,80);fx('b6',p.x,p.y,90,{l:.3});sfx('card');if(b.shcd)for(const k in G.W)G.W[k].cd-=b.shcd;if(b.sh3&&++G.shN%3===0)G.pow10=10;if(b.shnova)blast(p.x,p.y,150,6,'lit',3);return}
 if(R()<b.eva+(G.phan>0?.2:0)){p.inv=.35;G.NU.push({x:p.x,y:p.y-24,v:'회피',t:0,g:1});if(G.plT.phan&&plS(1)[0]>1)G.plT.phan-=3;return}
 let d=Math.max(1,edm()*m*(1-b.dr)*(1-num(b.ptg))*rnd(.92,1.08)-b.dF);plusHurt(b);if(G.W.laser&&fk('laser','guard')&&!(G.W.laser.on>0))d*=.7;G.hp-=d;G.hits++;p.inv=.9;G.shake=Math.max(G.shake,7);G.red=.35;G.hs=Math.max(G.hs,.07);G.cb=0;sfx('hurt');G.NU.push({x:p.x,y:p.y-26,v:'-'+big(d),t:0,me:1});if(b.hitcd)for(const k in G.W)G.W[k].cd=Math.min(G.W[k].cd,.05);if(b.frhit)G.frz-=5;
 if(S.ps.includes(2)&&plS(2)[0]&&!(G.plT.puls>0)){G.plT.puls=3;wave(1.5*(1+.3*plS(2)[0]),'ice')}
 if(G.hp<mhp()*.2&&b.lowheal&&!G.lowU&&G.hp>0){G.lowU=1;heal(mhp()*b.lowheal)}
 if(G.hp<=0&&!plusSave(b)){if(b.rev&&!G.revU){G.revU=1;G.hp=mhp()*b.rev;p.inv=2;if(b.revnova){wipe(p.x,p.y,999);wave(4,'lit')}say('버텼다!','#7dffb0');sfx('heal')}else{G.hp=0;mode='dead';sfx('lose');ui.dead()}}}
const wave=(m,el)=>{fx('b6',G.p.x,G.p.y,H,{l:.6});for(const e of[...G.E])hit(e,m,el)};
/* 부활: 체력을 가득 채우고 화면을 쓸어 준다 (원작은 보석이나 광고, 여기서는 무료) */
function revive(){G.life--;G.rv++;G.hp=mhp();G.p.inv=3;G.EB=[];mode='play';wave(8,'lit');say('다시 출격!','#7dffb0');sfx('holy')}

/* ---------- 스킬 ---------- */
const P=(k,o)=>{if(G.PB.length>340)return;const b={k,x:G.p.x,y:G.p.y-14,a:-PI/2,v:420,m:1,r:8,l:2,z:26,pc:0,h:null,...o};G.PB.push(b);return b},spread=(n,s,f)=>{for(let i=0;i<n;i++)f((i-(n-1)/2)*s,i)},NO=-1;
/* 선분 가까이 있는 적마다 f. 레이저, 열선, 차원 베기가 함께 쓴다 */
const segD=(o,x1,y1,x2,y2)=>{const dx=x2-x1,dy=y2-y1,L=dx*dx+dy*dy||1,t=clamp(((o.x-x1)*dx+(o.y-y1)*dy)/L,0,1);return Math.hypot(o.x-x1-dx*t,o.y-y1-dy*t)},segHit=(x1,y1,x2,y2,w,f)=>{for(const e of[...G.E])if(!e.dead&&segD(e,x1,y1,x2,y2)<w+e.r)f(e)},segWipe=(x1,y1,x2,y2,w)=>{for(const b of G.EB)if(segD(b,x1,y1,x2,y2)<w)b.dead=1},ray=(x,y,a,L=1100)=>[x,y,x+Math.cos(a)*L,y+Math.sin(a)*L];
const zo=o=>{if(G.ZO.length<20)G.ZO.push({t:0,...o})},tall=()=>[...G.E].filter(e=>e.y>0&&!e.dead).sort((a,b)=>b.h-a.h)[0];
const bolt=(x,y,r,m,k,w=12)=>{fx('zap',0,0,0,{pt:[[x+rnd(-24,24),-10],[x,y]],l:.26,w});blast(x,y,r,m,k,2)};
const nuke=(x,y,r,m,k)=>{blast(x,y,r,m,k);wipe(x,y,r*1.25);for(let i=0;i<3;i++)fx('rg',x,y,r*(1.3+i*.5),{l:.5,t:-i*.07,w:9,c:'#fff3c4'});for(let i=0;i<5;i++)fx('puff',x+(i===4?-26:i===3?26:0),y-Math.min(i,3)*24,r*(i>1?.55:.36),{l:.75,t:-i*.05,a:i});fx('gl',x,y,r*1.5,{l:.5,tt:Math.max(1,tr(k))});G.wf=Math.max(num(G.wf),.55);G.wfc='#fff';G.shake=Math.max(G.shake,13);sfx('boom')};
const cutS=(m,a=rnd(-.9,.9),o=pick(G.E.filter(e=>e.y>0)))=>{const x=o?o.x:W/2,y=o?o.y:H*.35,c=Math.cos(a)*700,s=Math.sin(a)*700;fx('cut',x,y,700,{a,l:.34});segHit(x-c,y-s,x+c,y+s,22,e=>hit(e,m,'blade'));sfx('slash',.8)};
/* 돌면서 쓸어버리는 빛줄기 n개 */
const spin=(k,n,m,d=1.2)=>{const a0=R()*TAU;fx('spn',0,0,0,{l:d,n,a0,kk:k,fo:1});for(let i=0;i<d*10;i++)later(i*.1,()=>{const a=a0+i*.1*2.6;for(let j=0;j<n;j++)segHit(...ray(G.p.x,G.p.y,a+j*TAU/n),13,e=>hit(e,m,k,1))})};
/* 톱날: 안쪽 둘, 바깥쪽 셋은 거꾸로 돈다 */
const sawN=()=>2+(fk('saw','more')?3:0),sawR=()=>70*ar('saw')*(fk('saw','big')?1.2:1)*(pa('saw',2)?1.25+.6*Math.sin(G.t*2.3):1),sawZ=()=>15*ar('saw')*(fk('saw','big')?2:1),sawP=i=>{const q=i>1,a=q?-G.sa*.8+(i-2)*TAU/3:G.sa+i*PI,r=sawR()*(q?1.75:1);return[G.p.x+Math.cos(a)*r,G.p.y+Math.sin(a)*r]};
const USE={
 gun(w){const p=G.p;if(!G.E.length)return NO;w.n++;const F=f=>fk('gun',f),L=F('pierce'),o={v:L?980:720,pc:L?99:0,sh:L?'lan':'',z:30,r:L?11:9,bo:F('boom')&&w.n%4===0,hm:pa('gun',2)?1.5:0};if(pa('gun',4)&&w.n%12===0){for(let i=0;i<6;i++)later(i*.06,()=>P('gun',{x:rnd(30,W-30),y:-20,a:PI/2,v:620,m:2.2,pc:1,z:38,r:11}));sfx('crystal',1.4)}
  P('gun',o);if(F('twin'))for(const s of[-1,1])P('gun',{...o,x:p.x+s*9,wv:s*62,m:.95});if(F('diag'))for(const s of[-.5,-.25,.25,.5])P('gun',{...o,a:-PI/2+s,m:.6});if(F('all'))for(let j=0;j<3;j++)P('gun',{...o,a:w.n*.36+j*TAU/3,v:520,m:.75});if(F('big')&&w.n%8===0)P('gun',{a:-PI/2+rnd(-1,1),m:5,r:28,z:88,pc:99,v:430,bn:4,rh:.45,l:5,sh:'star'});G.mz=.05;G.rc=1;sfx(['shot','shot1','shot2','shot3'][tr('gun')]);return 1},
 rkt(w){const p=G.p,e=near(p.x,p.y);if(!e)return NO;w.n++;const F=f=>fk('rkt',f),cb=F('cobra'),nk=F('nuke')&&w.n%3===0,go=(s,o)=>P('rkt',{a:-PI/2+s,v:330,hm:5,bm:58*ar('rkt'),z:36,r:11,l:3,sp:F('split')?5:0,dm:F('load')?3:0,...o});
  go(0,nk?{m:3.4,bm:135*ar('rkt'),z:78,nk:1,v:280}:cb?{a:Math.atan2(e.y-p.y,e.x-p.x),v:860,hm:0,m:1.9,pc:99,tl:1,z:54}:{});if(F('more'))for(const s of[-1,1])go(s*1.9,{x:p.x+s*26,m:.6,hm:6});if(F('mini'))for(let i=0;i<12;i++)later(i*.045,()=>go(rnd(-1.5,1.5),{m:.2,bm:30,z:22,hm:6,sp:0,dm:0}));sfx('rocket');return 1},
 arc(){const p=G.p,F=f=>fk('arc',f),J=F('fork')?3:1,rp=F('ramp'),u=[];for(let j=0;j<J;j++){let x0=p.x,y0=p.y-14,i=0,e=near(p.x,p.y,520,u);for(const n=3+(F('chain')?5:0);i<n&&e;i++){u.push(e);const x=e.x,y=e.y;fx('zap',0,0,0,{pt:[[x0,y0],[x,y]],l:.24,w:rp?4+i*3.4:5});hit(e,(J>1?.72:1)*(rp?1.2**i:1),'arc');if(pa('arc',2))frz(e,.35);fx('b2',x,y,26*ar('arc')*(rp?1+i*.2:1),{l:.2});if(F('bolt'))bolt(x,y,42,.6,'arc');if(F('jam')){wipe(x,y,64);zo({elz:1,x,y,r:46,l:1.3,m:.35,el:'arc'})}x0=x;y0=y;e=near(x,y,170*ar('arc'),u)}if(i){if(rp)blast(x0,y0,40+i*9,1.6,'arc',2);if(pa('arc',4))blast(x0,y0,62*ar('arc'),1.6,'arc',2)}}if(u.length)sfx('zap');return u.length?1:NO},
 hole(){const e=near(G.p.x,G.p.y);if(!e)return NO;const r=66*ar('hole')*(fk('hole','big')?1.8:1),x=clamp(e.x,50,W-50),y=clamp(e.y+40,90,H*.62),h=o=>G.ZO.push({hole:1,x,y,r,r0:r,t:0,l:3.2,ea:0,et:0,...o});if(fk('hole','twin'))for(const s of[0,PI])h({cx:clamp(x,110,W-110),cy:y,oa:s,or:78});else h();sfx('mech');return 1},
 beam(w){const p=G.p;if(!near(p.x,p.y,fk('beam','screen')?1e9:460))return NO;w.on=1.2;w.fo=1;w.tg=null;w.bt=0;if(fk('beam','flash')){blast(p.x,p.y,170*ar('beam'),5,'beam');wipe(p.x,p.y,170);fx('ry8',p.x,p.y,260,{l:.4,fo:1})}sfx('beam');return 1},
 saw(w){const p=G.p,z=sawZ(),F=f=>fk('saw',f),far=near(p.x,p.y);if(pa('saw',4)&&G.t-num(w.th)>4.5&&far){w.th=G.t;for(let i=0;i<8;i++)P('saw',{a:i*TAU/8,v:360,m:2.6,r:z*.8,z:z*2.6,pc:8,h:[],rh:.4});sfx('slash')}
  if(F('fast')&&far&&G.t-num(w.t2)>.85){w.t2=G.t;const[x,y]=sawP(w.n++%sawN());P('saw',{x,y,a:Math.atan2(far.y-y,far.x-x),hm:8,v:460,m:2,r:z*.9,z:z*2.6,pc:4,h:[],l:2});sfx('slash',1.3)}
  if(F('frz')){const r=sawR()*1.55;for(const e of G.E)if(!e.dead&&d2(e,p)<(r+e.r)**2){e.slow=.7;if(R()<.07)frz(e,.9)}}
  for(let i=0;i<sawN();i++){const[x,y]=sawP(i);for(const e of[...G.E])if((e.x-x)**2+(e.y-y)**2<(z+e.r)**2){hit(e,1,'saw',R()<.4);e.slow=.7;if(F('nova')&&++w.n%15===0){blast(x,y,74*ar('saw'),3,'saw',1);for(let j=0;j<6;j++)P('saw',{x,y,a:j*TAU/6,v:380,m:.8,r:9,z:24,l:.8,sh:'ice'})}}if(F('block')){wipe(x,y,z+6);segWipe(p.x,p.y,x,y,12);segHit(p.x,p.y,x,y,5,e=>hit(e,.45,'saw',1))}}return 1},
 laser(w){if(!G.E.length)return NO;const c=fk('laser','chg');w.on=w.D=(c?.98:.9)+(fk('laser','long')?c?.45:.8:0);w.an=-PI/2;sfx(c?'charge':'beam');if(c)later(w.D-w.D+.46,()=>{sfx('beam',.7);sfx('boom');G.shake=Math.max(G.shake,6)});return c?1.35:1},
 blade(w){const p=G.p,F=f=>fk('blade',f),gt=F('great'),bk=F('back'),r=112*ar('blade')*(gt?1.65:1)*(bk?1.15:1);if(!near(p.x,p.y,r+24))return NO;w.n++;const go=q=>{fx(gt?'swd':'arc',p.x,p.y,r,{l:gt?.34:.26,a:q?PI/2:-PI/2,fo:1,z:1,dr:q?-1:1});sfx(gt?'slam':'slash');for(const e of[...G.E])if(d2(e,p)<(r+e.r)**2)hit(e,(gt?1.25:1)*(F('exec')&&e.h<e.mx*.35?2:1),'blade');if(F('rev')){let n=0;for(const b of G.EB)if((b.x-p.x)**2+(b.y-p.y)**2<r*r){b.dead=1;if(n++<10)P('blade',{x:b.x,y:b.y,a:Math.atan2(b.y-p.y,b.x-p.x),hm:6,v:480,m:.6,r:12,z:30,l:1.6})}if(n)heal(mhp()*.004*n)}};go();if(bk)later(.18,()=>go(1));
  if(F('tri')&&w.n%3===0)for(let i=0;i<3;i++)later(.1+i*.11,()=>cutS(2.1,[-.5,.5,0][i]+rnd(-.2,.2)));if(F('exec'))for(let i=0;i<3;i++)P('blade',{sh:'swo',a:-PI/2+(i-1)*1.2,hm:7,v:500,m:.75,r:14,z:62,l:2.2,ex:1});
  if(pa('blade',2))p.inv=Math.max(p.inv,.28);if(pa('blade',4)&&(w.n4=num(w.n4)+1)%5===0)later(.1,()=>{wave(2.5,'blade');sfx('ult',1.3)});if(F('wave'))spread(5,.3,s=>P('blade',{a:-PI/2+s,v:430,m:.5,r:26,pc:99,z:68,h:[]}));return 1},
 acid(){const p=G.p,e=near(p.x,p.y),F=f=>fk('acid',f);if(!e)return NO;const a=Math.atan2(e.y-p.y,e.x-p.x),q=ar('acid'),go=(s,o)=>P('acid',{a:a+s,v:350,r:13*q,z:34*q,l:7,bn:3+(F('bnc')?5:0),pc:99,rh:.35,h:[],co:F('combo')?1:0,...o});spread(1+(F('more')?2:0),.45,s=>go(s,F('more')?{m:.75}:{}));if(F('giant'))go(0,{gi:1,m:1.7,v:250,r:38*q,z:92*q,bn:2,l:5});if(F('rapid')&&R()<.34){for(let i=0;i<16;i++)later(i*.05,()=>P('acid',{x:rnd(20,W-20),y:12,a:PI/2+rnd(-.12,.12),v:600,m:.55,z:28,r:11,bn:0,pc:99,h:[],ch:1,l:3}));sfx('coin',.5)}return 1},
 storm(){const p=G.p,F=f=>fk('storm',f),wd=F('wide'),rg=210*ar('storm')*(wd?1.15:1),an=wd?1.45:.6;if(!near(p.x,p.y,rg+40))return NO;const go=(s=1,m=1)=>{fx('cone',p.x,p.y-10,rg,{l:.24,an,fo:1,dn:s<0});sfx('blast');let n=0;for(const e of[...G.E]){const dx=e.x-p.x,dy=e.y-p.y,q=Math.hypot(dx,dy);if(q<rg+e.r&&Math.abs(Math.atan2(dx,-dy*s))<an+e.r/Math.max(20,q)){if(pa('storm',2)&&!e.isB&&!e.elite)e.y-=22;if(F('leech')){heal(mhp()*.002,1);if(n++<6)fx('zap',0,0,0,{pt:[[e.x,e.y],[p.x,p.y]],l:.34,w:4,dn:1})}hit(e,m,'storm')}}};go();if(pa('storm',4))later(.1,()=>go(-1));if(F('dbl'))for(const i of[1,2])later(i*.16,()=>go(1,.6));
  if(F('block')){G.film=1;zo({elz:1,fo:1,wp:1,x:p.x,y:p.y,r:84,l:1.25,m:.4,el:'storm'})}if(F('plas'))spread(3,.5,s=>P('storm',{a:-PI/2+s,v:170,m:.4,r:17,z:50,pc:12,h:[],rh:.5,l:3.4,zp:1}));if(F('boss')){const e=tall();if(e){bolt(e.x,e.y,74,1.9,'storm',20);bolt(e.x,e.y,20,0,'storm',13)}}return 1},
 frost(w){const p=G.p,F=f=>fk('frost',f);if(!near(p.x,p.y))return NO;w.n++;const wv=F('wave');spread(2+(F('more')?3:0),.3,s=>P('frost',{a:-PI/2+s,v:400,hm:wv?0:5,r:11*ar('frost'),z:32*ar('frost'),pc:wv||F('pierce')?99:1,h:[],sp:F('split')?3:0,bu:F('burst'),rt:wv?1:0,l:wv?3:2,m:F('more')?.85:1}));if(F('moon')&&w.n%3===0)P('frost',{ob:1,oa:-PI/2,or:26,m:2.2,r:40,z:118,pc:99,h:[],rh:.5,l:4});return 1}};
/* 보라 초월의 필살기: 무기마다 정한 초마다 저절로 터진다 */
const FT={gun:5,rkt:7.5,arc:5,hole:8,beam:6,laser:8,saw:4.5,blade:5,acid:6.5,storm:6.5,frost:7.5};
const FIN={gun(){for(let i=0;i<26;i++)later(i*.035,()=>P('gun',{x:rnd(16,W-16),y:-20,a:PI/2+.16,v:680,m:1.6,pc:2,z:36,r:12,sh:'lan'}))},rkt(){for(let i=0;i<7;i++)later(i*.1,()=>{const e=pick(G.E.filter(e=>e.y>0));nuke(e?e.x:rnd(40,W-40),e?e.y:H*(.55-i*.06),62,1,'rkt')})},arc(){[...G.E].filter(e=>e.y>0).slice(0,10).forEach((e,i)=>later(i*.05,()=>bolt(e.x,e.y,50,1.6,'arc',15)))},
 hole(){G.ZO.push({hole:1,x:W/2,y:H*.34,r:150,r0:150,t:0,l:1.7,ea:0,et:0,bg:1});later(1.6,()=>{blast(W/2,H*.34,230,5,'hole',3);for(let i=0;i<3;i++)fx('rg',W/2,H*.34,260+i*110,{l:.5,t:-i*.07,w:14,c:FKC[3]});wipe(W/2,H*.34,330);G.shake=Math.max(G.shake,14);G.hs=Math.max(G.hs,.1);sfx('boom');sfx('slam')})},beam(){const N=[...G.E].filter(e=>e.y>0&&!e.dead).sort((a,b)=>b.h-a.h).slice(0,9);if(!N.length)return;fx('web',0,0,0,{l:1.3,N,fo:1});for(let i=0;i<12;i++)later(i*.1,()=>{for(const e of N)if(!e.dead)hit(e,1.15,'beam',i%3)});later(1.25,()=>{for(const e of N)blast(e.x,e.y,54,1.2,'beam');sfx('boom')})},laser(){fx('big',0,0,0,{l:1.15,fo:1});sfx('charge',1.6);G.shake=Math.max(G.shake,9);for(let i=2;i<11;i++)later(i*.1,()=>{const p=G.p,z=W*.225;for(const e of[...G.E])if(Math.abs(e.x-p.x)<z+e.r&&e.y<p.y)hit(e,1.35,'laser',i%2);for(const b of G.EB)if(Math.abs(b.x-p.x)<z&&b.y<p.y)b.dead=1;G.shake=Math.max(G.shake,5)})},saw(){for(let i=0;i<14;i++)P('saw',{a:i*TAU/14,v:330,m:2.2,r:15,z:46,pc:99,h:[]})},blade(){for(let i=0;i<6;i++)later(i*.08,()=>cutS(1.1))},
 acid(){for(let i=0;i<14;i++)P('acid',{a:i*TAU/14,v:400,m:.9,r:15,z:40,bn:2,pc:99,rh:.4,h:[],l:4,ch:1})},storm(){for(let i=0;i<3;i++)later(i*.16,()=>{fx('rg',G.p.x,G.p.y,H*.8,{l:.5,w:16,c:FKC[3]});wave(1.1,'storm')})},frost(){for(let i=0;i<3;i++)P('frost',{ob:1,oa:i*TAU/3,or:30,m:1.6,r:34,z:100,pc:99,h:[],rh:.5,l:3.4})}};
const frz=(e,t)=>{if(!e.isB)e.frz=Math.max(e.frz,e.elite?t*.35:t)};
function skills(dt){const c=cdf();G.sa=num(G.sa)+dt*3.1*(fk('saw','fast')?1.5:1);for(const k in G.W){const w=G.W[k];if(w.ov>0)w.ov-=dt;if(w.l>8&&(w.ft=(w.ft??2)-dt)<=0&&near(G.p.x,G.p.y)){w.ft=FT[k];FIN[k]();fx('rg',G.p.x,G.p.y,240,{l:.5,w:12,c:FKC[3]});fx('asc',G.p.x,G.p.y,200,{l:.6,tt:3,fo:1});sfx('ult',1.2)}
 if(w.on>0){w.on-=dt;if(k==='laser'&&fk('laser','long')){const e=near(G.p.x,G.p.y);if(e&&e.y<G.p.y-20)w.an+=clamp(Math.atan2(e.y-G.p.y,e.x-G.p.x)-w.an,-dt*1.8,dt*1.8)}w.tk=num(w.tk)-dt;if(w.tk<=0){w.tk=.1;(k==='laser'?tLaser:tBeam)(w)}if(w.on<=0&&k==='laser'&&pa('laser',4)){P('laser',{v:300,m:7,r:34,z:110,pc:99,h:[]});sfx('ult',1.4)}continue}
 if(k==='laser'&&fk('laser','guard')&&(w.tk=num(w.tk)-dt)<=0){w.tk=.1;segHit(G.p.x,G.p.y-30,G.p.x,-20,7,e=>hit(e,.35,'laser',1))}w.cd-=dt;if(w.cd>0)continue;const r=USE[k](w);w.cd=r<0?.12:SK[k].cd*r*(1-w.c)*(k==='saw'?1:c)*(G.b.rst&&R()<G.b.rst&&SK[k].cd>.9?.1:1)*(w.ov>0?.4:1)}}
/* 지금 나가는 레이저들: [x, y, 방향, 굵기 배수, 피해 배수]. 그리기도 이것을 쓴다 */
const lasW=()=>20*ar('laser')*(fk('laser','wide')?2.6:1)*(fk('laser','chg')?1.5:1),lasL=w=>{const p=G.p,a=w.an??-PI/2,q=1-Math.max(0,w.on)/w.D,o=[];if(fk('laser','chg')&&w.D-w.on<.46)return o;o.push([p.x,p.y-30,a,1,1]);if(fk('laser','wing')){const s=.04+.34*Math.abs(Math.sin(G.t*3.2));for(const j of[-1,1])o.push([p.x+j*30,p.y-8,a+j*s,.5,.75])}if(fk('laser','cross'))for(const j of[-1,1])o.push([p.x,p.y-20,a+j*(1.3-2.6*q),.55,.75]);return o};
function tLaser(w){const z=lasW(),m=fk('laser','chg')?4:1;for(const[x,y,a,s,f]of lasL(w)){const q=ray(x,y,a);if(pa('laser',2))segWipe(...q,z*s+10);segHit(...q,z*s,e=>hit(e,m*f,'laser',R()<.5))}}
const bmA=w=>-PI+(1-Math.max(0,w.on)/1.2)*PI; // 끝없는 빛이 왼쪽에서 오른쪽으로 쓰는 각도
function tBeam(w){const p=G.p,F=f=>fk('beam',f),rg=F('screen')?1e9:460,n=F('more')?3:1,mm=n>1?.8:1;if(!w.tg||!w.tg.length||w.tg.some(e=>e.dead)){w.fo=1;w.tg=[];for(let i=0;i<n;i++){const e=near(p.x,p.y,rg,w.tg);if(e)w.tg.push(e)}}w.ln=[];w.bt++;if(pa('beam',4))wipe(p.x,p.y,88);const h1=(e,m)=>{hit(e,m*mm,'beam',R()<.4);if(F('burn')){e.burn=3;if(R()<.16)zo({fire:1,x:e.x,y:e.y,r:42,l:2.2,m:.35,el:'fire'})}};
 if(F('screen'))segHit(...ray(p.x,p.y-14,bmA(w)),12,e=>h1(e,1.1));
 for(const e of[...w.tg]){w.ln.push([p.x,p.y-14,e.x,e.y]);h1(e,w.fo);if(F('focus')&&w.fo>1.9&&w.bt%3===0)blast(e.x,e.y,56,1.3,'beam');if(F('refr')){const u=[e];let c=e;for(let j=0;j<4;j++){const q=near(c.x,c.y,210,u);if(!q)break;w.ln.push([c.x,c.y,q.x,q.y]);u.push(q);h1(q,w.fo*.55);c=q}}}
 if(F('focus'))w.fo=Math.min(2.5,w.fo+.2)}
/* 블랙홀이 살아 있는 동안과 끝날 때 */
function holeT(z,dt){const F=f=>fk('hole',f);if(z.or){z.oa+=dt*2.7;z.x=z.cx+Math.cos(z.oa)*z.or;z.y=z.cy+Math.sin(z.oa)*z.or*.7}else if(pa('hole',4)&&!z.bg){const e=near(z.x,z.y);if(e){const q=Math.hypot(e.x-z.x,e.y-z.y)||1;z.x+=(e.x-z.x)/q*60*dt;z.y+=(e.y-z.y)/q*60*dt}}
 z.r=z.r0*(1+(F('grow')?Math.min(.7,z.t*.25):0)+(F('eat')?Math.min(.6,z.ea*.03):0));if(F('grow')&&(z.et-=dt)<=0){z.et=.2;for(let j=0;j<3;j++)P('hole',{x:z.x,y:z.y,a:z.t*4+j*TAU/3,v:300,m:1.1,r:9,z:26,l:1.3})}
 if(z.t>=z.l){if(pa('hole',2)){blast(z.x,z.y,z.r*1.6,7,'hole');sfx('boom')}if(F('crush')){blast(z.x,z.y,z.r*1.7,5,'hole',3);fx('rg',z.x,z.y,z.r*2.6,{l:.45,w:12,c:'#c98aff'});G.shake=Math.max(G.shake,9);sfx('slam')}if(F('eat')){const n=6+Math.min(14,z.ea);for(let j=0;j<n;j++)P('hole',{x:z.x,y:z.y,a:j*TAU/n,v:380,hm:5,m:1.3,r:9,z:28,l:2});sfx('blast')}}}
/* 내 탄이 맞았을 때 */
function pop(b,e){const k=b.k;let m=b.m;if(b.bm){const{x,y,bm}=b;if(b.nk)nuke(x,y,bm,m,k);else{blast(x,y,bm,m,k);sfx('blast')}if(k==='rkt'&&m>.5){if(pa('rkt',2))zo({fire:1,x,y,r:48,l:2.4,m:.3,el:'fire'});if(pa('rkt',4))later(.24,()=>blast(x,y,bm*.85,m*.5,'rkt'))}
  if(b.dm){let c=e;const u=[e];for(let i=1;i<=b.dm;i++){const q=near(c.x,c.y,210,u);if(!q)break;u.push(q);c=q;const X=q.x,Y=q.y;later(i*.11,()=>{blast(X,Y,bm*(1+i*.14),m*.45,k);sfx('blast',1+i*.15)})}}if(b.sp)for(let i=0;i<b.sp;i++)P('rkt',{x,y,a:b.a+PI+(i-(b.sp-1)/2)*.9,v:300,hm:6,m:m*.18,bm:bm*.55,z:22,l:1.7});if(b.pc>0){b.pc--;(b.h=b.h||[]).push(e);return}b.dead=1;return}
 if(b.co){m*=b.co;if(b.co<2){b.co+=.12;b.z*=1.07;b.r*=1.07}}if(b.ex&&e.h<e.mx*.35)m*=2;hit(e,m,k);if(k==='frost'){e.slow=1.5;if(pa('frost',2)&&!b.ch)P('frost',{x:b.x,y:b.y,a:b.a+PI+rnd(-.6,.6),v:420,hm:6,m:m*.7,z:Math.min(40,b.z*.85),r:b.r,l:1.6,ch:1,h:[e]});if(b.bu){blast(b.x,b.y,56*ar('frost'),.55,k,1);zo({ice:1,x:b.x,y:b.y,r:42,l:1.3,m:.25,el:'frost'})}}
 if(k==='gun'){fx('hit',b.x,b.y,15,{l:.1});if(b.bo){blast(b.x,b.y,50,1,k);for(let i=0;i<5;i++)P('gun',{x:b.x,y:b.y,a:R()*TAU,v:480,m:.3,l:.3,z:20,ch:1,h:[e]})}}
 if(b.sp&&!b.ch)spread(b.sp,1,s=>P(k,{x:b.x,y:b.y,a:b.a+s,v:380,hm:4,m:m*.35,z:b.z*.65,r:8,l:.9,ch:1,h:[e],sh:'ice'}));if(b.pc>0){b.pc--;(b.h=b.h||[]).push(e);if(b.rh)later(b.rh,()=>{const i=b.h.indexOf(e);if(i>=0)b.h.splice(i,1)});return}b.dead=1}
/* 날아가는 내 탄 */
function shots(dt){const g=G,p=g.p;for(const o of[...g.PB]){o.l-=dt;o.t=num(o.t)+dt;if(o.ob){o.oa+=dt*3.4;o.or+=dt*52;o.x=p.x+Math.cos(o.oa)*o.or;o.y=p.y+Math.sin(o.oa)*o.or;o.a=o.oa+PI/2}else{if(o.rt){if(o.rt===1&&o.t>.62){o.rt=2;o.h=[];o.v=460}if(o.rt===2){o.a=Math.atan2(p.y-o.y,p.x-o.x);if(d2(o,p)<700){o.dead=1;continue}}}
  else if(o.hm){const e=o.tg&&!o.tg.dead&&!o.h?.includes(o.tg)?o.tg:(o.tg=near(o.x,o.y,500,o.h||undefined));if(e){let q=Math.atan2(e.y-o.y,e.x-o.x)-o.a;q=Math.atan2(Math.sin(q),Math.cos(q));o.a+=clamp(q,-o.hm*dt,o.hm*dt)}}o.x+=Math.cos(o.a)*o.v*dt;o.y+=Math.sin(o.a)*o.v*dt;if(o.wv){const s=Math.cos(o.t*11)*o.wv*6.5*dt;o.x-=Math.sin(o.a)*s;o.y+=Math.cos(o.a)*s}}
  if(o.tl&&(o.tt=num(o.tt)-dt)<=0){o.tt=.06;zo({fire:1,x:o.x,y:o.y,r:34,l:1.6,m:.35,el:'fire'})}
  if(o.zp&&(o.tt=num(o.tt)-dt)<=0){o.tt=.22;const e=near(o.x,o.y,130);if(e){fx('zap',0,0,0,{pt:[[o.x,o.y],[e.x,e.y]],l:.18,w:4});hit(e,.3,'storm',1)}}
  if(o.bn!==undefined){const ac=o.k==='acid';let t=0;if(o.x<8||o.x>W-8){o.a=PI-o.a;o.x=clamp(o.x,8,W-8);t=1}if(o.y<8||o.y>H-8){o.a=-o.a;o.y=clamp(o.y,8,H-8);t=1}if(t){if(ac&&fk('acid','bnc'))o.v=Math.min(720,o.v*1.1);if(ac&&pa('acid',2)&&!o.ch)zo({gas:1,x:o.x,y:o.y,r:42,l:2.2,m:.35,el:'poi'});if(!ac)fx('star',o.x,o.y,40,{l:.16,a:R()*6});if(o.bn--<=0){o.dead=1;if(ac&&!o.ch){const n=(o.gi?8:0)+(pa('acid',4)?6:0);for(let i=0;i<n;i++)P('acid',{x:o.x,y:o.y,a:i*TAU/n+.3,v:330,m:o.gi?.6:o.m*.5,r:9,z:24,l:1.6,bn:1,ch:1});if(o.gi)fx('b3',o.x,o.y,90,{l:.35})}}else if(ac&&fk('acid','split')&&!o.ch)spread(2,1.2,s=>P('acid',{x:o.x,y:o.y,a:o.a+s,v:330,m:o.m*.35,r:8,z:19,l:1.4,bn:0,ch:1}))}}
  if(o.l<=0||!o.ob&&!o.rt&&(o.x<-40||o.x>W+40||o.y<-40||o.y>H+40)){if(o.bm&&o.l<=0)blast(o.x,o.y,o.bm,o.m,o.k);o.dead=1;continue}
  for(const e of g.E){if(e.dead||e.y<-6||o.h?.includes(e))continue;if((e.x-o.x)**2+(e.y-o.y)**2<(e.r+o.r)**2){pop(o,e);if(o.dead)break}}}cull(g.PB);cull(g.E)}
/* 번쩍임, 숫자, 불티, 바닥 효과의 시간 */
function fxT(dt){const g=G;for(const f of g.FX)f.t+=dt;g.FX=g.FX.filter(f=>f.t<f.l);for(const n of g.NU)n.t+=dt;g.NU=g.NU.filter(n=>n.t<.62);for(const s of g.PT){s.t+=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.vx*=1-3*dt;if(s.gv)s.vy+=s.gv*dt;else s.vy*=1-3*dt}g.PT=g.PT.filter(s=>s.t<s.l);for(const z of g.ZO){z.t+=dt;if(z.fo){z.x=g.p.x;z.y=g.p.y}if(z.hole)holeT(z,dt)}g.ZO=g.ZO.filter(z=>z.t<z.l)}

/* ---------- 조종사, 비행기, 드론 ---------- */
function crew(dt){const p=G.p,pi=S.pilot,[st]=piS(pi),sk=PILOT[pi].s,e0=near(p.x,p.y),el=PILOT[pi].el,M=sk[2]*3*(1+.25*(st-1));G.pT-=dt;
 if(G.pT<=0&&st&&(e0||['shield','dash','slow'].includes(sk[1]))){G.pT=sk[0];G.cut=1;const t=[...G.E].sort((a,b)=>b.h-a.h)[0],rt=()=>pick(G.E.filter(e=>e.y>0))||e0;
  const A={claw(){for(let i=0;i<3;i++)later(i*.13,()=>{if(t&&!t.dead){fx('arc',t.x,t.y,60,{a:i*1.4,l:.2});sfx('slash');hit(t,M,el)}})},shield(){G.sh=Math.min(3,G.sh+1);heal(mhp()*.08*(1+.2*st))},cannon(){blast(e0.x,e0.y,110,M,el);sfx('boom')},dash(){G.dash=5+st*.5},slow(){G.slow=3+st*.4},dice(){const n=1+(R()*6|0);for(let i=0;i<n;i++)later(i*.12,()=>{const e=rt();if(e)blast(e.x,e.y,70,M*.6,el,1)})},bolt(){for(let i=0;i<5;i++)later(i*.1,()=>{const e=rt();if(e){fx('zap',0,0,0,{pt:[[e.x+rnd(-40,40),-10],[e.x,e.y]],l:.22,w:9});blast(e.x,e.y,44,M,el,2);sfx('zap')}})},gas(){G.ZO.push({gas:1,x:e0.x,y:e0.y,r:95,t:0,l:4,m:M,el})},fire(){for(let i=0;i<3;i++){const e=rt();if(e)G.ZO.push({fire:1,x:e.x,y:e.y,r:56,t:0,l:3.5,m:M,el})}},frz(){for(const e of[...G.E]){frz(e,1.5+.15*st);hit(e,M*.5,el)}fx('b6',p.x,p.y,H,{l:.5});sfx('crystal')},ray(){G.ray=1.4;G.rm=M;sfx('ult')},msl(){for(let i=0;i<6;i++)later(i*.08,()=>P('lit',{rk:1,m:M*.28,a:-PI/2+rnd(-1,1),v:340,hm:5,bm:46,z:30,l:3}));sfx('rocket')}};A[sk[1]]();say(PILOT[pi].n+'!',EL[el][1],.8)}
 for(const i of S.ps){const m=PLANE[i]?.m,[s]=plS(i);if(!m||!s||m[0]==='puls')continue;const k=m[0];G.plT[k]=(G.plT[k]??m[1]*.5)-dt;if(G.plT[k]>0)continue;if(!e0){G.plT[k]=.3;continue}G.plT[k]=m[1]-(s>4?3:0);const q=3*(1+.3*(s-1));if(k==='phan')G.phan=5+(s>3?1:0);if(k==='falc')for(let j=0;j<4+(s>1?2:0);j++)P('fire',{rk:1,m:.6*q,a:-PI/2+rnd(-.9,.9),v:360,hm:6,bm:42,z:28,l:3});if(k==='ange'){for(let j=0;j<10;j++)P('lit',{m:1.4*q,a:j*TAU/10,v:280,hm:3,z:26,l:2.4,pc:2});heal(mhp()*.05)}if(k==='scor')G.scor=4+(s>3?2:0)}
 if(G.plT.puls>0)G.plT.puls-=dt;
 S.dq.forEach((i,j)=>{const[s]=drS(i);if(!s)return;G['d'+j]=num(G['d'+j])-dt;if(G['d'+j]>0)return;const x=p.x+(j?46:-46),y=p.y+12,e=near(x,y);if(!e)return;G['d'+j]=[.42,.9,.5,1.1,1.5,1,.8][i];P('phy',{dr:1,x,y,a:Math.atan2(e.y-y,e.x-x),v:560,m:[.5,1.4,.6,2,2.2,1.8,1.1][i]*(.5+.15*s),z:20,bm:i===4?50:0})})}

/* ---------- 시간 한 칸 ---------- */
let t01=0;
function step(dt){const g=G,p=g.p,b=g.b;g.t+=dt;g.wt+=dt;if(g.kind==='ch'&&g.boss&&!g.boss.rage&&g.t-g.boss.bt>(g.boss.fin?55:35)){g.boss.rage=1;say('보스가 흥분했다! 지금 몰아쳐요','#ff5a3a',2.2);sfx('warn');g.shake=Math.max(g.shake,10);fx('rg',g.boss.x,g.boss.y,260,{l:.5,w:12,c:'#ff4a3c'})}for(const k of['cbB','red','warn','mz','pow10','fr','dash','slow','phan','ray','scor'])if(g[k]>0)g[k]-=dt;p.inv-=dt;if(g.msg&&(g.msg.l-=dt)<0)g.msg=null;
 for(const v of g.EV)v.t-=dt;const due=g.EV.filter(v=>v.t<=0);if(due.length){g.EV=g.EV.filter(v=>v.t>0);for(const v of due)v.f();if(mode!=='play')return}
 if(g.done){g.done-=dt;if(g.done<=0){end(true);return}}
 else if(g.kind==='ch'){if(isBW()){if(!g.boss&&g.wt>4)nextWave()}else if(g.wt>=g.tw||(g.wt>g.tw*.45&&!g.EV.length&&!g.E.length))nextWave()}
 else if(PK[g.kind]){PK[g.kind].s(dt);if(mode!=='play')return}
 else{if(g.kind==='meteor'){g.ast-=dt;if(g.ast<=0){g.ast=.95;const r=rnd(26,46),e=foe('puff',rnd(40,W-40),-50,{ast:1,r,m:'down',vy:rnd(60,110)});e.h=e.mx=ehp()*r*.22}}
  if(g.wt>=g.tw&&!g.boss)nextWave();if(g.kind==='tower'){if(g.t>=g.lim){end(false);return}}else if(g.t>=g.lim&&!g.boss){if(g.kind==='surv'){if(!g.sb){g.sb=1;bossIn(1)}}else{end(true);return}}}
 if(b.reg){g.rg=num(g.rg)+dt;if(g.rg>3){g.rg=0;heal(mhp()*b.reg,1)}}if(b.shd&&!g.sh){g.shT-=dt;if(g.shT<=0)g.sh=1}if(b.frz40){const o=g.fr;g.frz-=dt;if(g.frz<=0){g.frz=b.frz40;g.fr=8;say('광폭!','#ff8a5a',.9)}if(b.frnova&&o>0&&o<=dt*1.01)wave(6,'fire')}
 skills(dt);crew(dt);plusT(dt);if(mode!=='play')return;t01-=dt;if(t01<=0){t01=.1;tick()}
 const es=g.stop>0?.04:(g.slow>0?.35:1)*(g.cd.includes('fast')?1.3:1),hr=8*(1-.15*num(g.md.mini));
 for(const e of g.E){if(e.dead)continue;e.t+=dt*es;if(e.fl>0)e.fl-=dt;if(e.pn>0)e.pn-=dt*11;if(e.slow>0)e.slow-=dt;if(e.frz>0){e.frz-=dt;continue}const q=dt*es*(e.slow>0?.55:1);
  if(e.m==='boss')bossT(e,q);else if(e.m==='hold'){if(e.y<e.ty)e.y+=70*q;else e.x=W/2+Math.sin(e.t*.7)*120;if((e.ft-=q)<=0&&e.y>20){e.ft=1.9;fan(e,g.n>10?5:3,.26,140)}}
  else{if(e.m==='wob'){e.y+=e.vy*q;e.x=clamp(e.bx+Math.sin(e.t*2.2+e.s)*26,14,W-14)}else if(e.m==='seek'){e.y+=e.vy*q;e.x+=clamp(p.x-e.x,-1,1)*34*q}else if(e.m==='down'||e.m==='dive')e.y+=e.vy*q;else if(e.m==='swp'){e.x+=e.d*e.vy*q;e.y+=Math.sin(e.t*2)*16*q+8*q;if((e.d>0&&e.x>W+40)||(e.d<0&&e.x<-40)){e.dead=1;continue}if((e.ft-=q)<=0){e.ft=3.2;if(e.k==='gull')sht(e.x,e.y,PI/2,120)}}
   else{e.y+=e.vy*q*(e.y>H*.3?.55:1);e.x+=Math.sin(e.t+e.s)*14*q;if((e.ft-=q)<=0&&e.y>10&&e.y<H*.62){e.ft=rnd(2.6,3.8);if(e.m==='aim3')fan(e,3,.24,115);else sht(e.x,e.y,aimA(e),e.k==='snip'?160:125)}}
   if((e.m==='wob'||e.m==='seek')&&!e.sh1&&SCN()>1.5&&e.y>H*.1){e.sh1=1;if(R()<.3)fan(e,SCN()>7?3:2,.42,92)}
   if(e.y>H+36){e.dead=1;continue}}
  if(d2(e,p)<(e.r*.75+hr)**2){hurt(e.isB?1.5:1);if(mode!=='play')return;if(!e.isB&&!e.elite&&!e.ast)hit(e,6,'phy')}}
 for(const s of g.EB){if(s.dead)continue;if(s.hm>0){s.hm-=dt;const a=Math.atan2(p.y-s.y,p.x-s.x);s.vx+=(Math.cos(a)*s.v-s.vx)*dt*2.4;s.vy+=(Math.sin(a)*s.v-s.vy)*dt*2.4}s.x+=s.vx*dt*es;s.y+=s.vy*dt*es;if(s.x<-20||s.x>W+20||s.y>H+20||s.y<-60)s.dead=1;else if((s.x-p.x)**2+(s.y-p.y)**2<(s.r*.8+hr*.8)**2){s.dead=1;if(g.film){g.film=0;fx('b6',p.x,p.y,60,{l:.25})}else{hurt(s.rk?1.3:1);if(mode!=='play')return}}else if(!s.gz&&p.inv<=0&&(s.x-p.x)**2+(s.y-p.y)**2<(s.r+22)**2){s.gz=1;graze(s)}}cull(g.EB);
 for(const z of g.HZ){z.t+=dt;if(z.bar&&z.b.dead)z.dead=1;if(z.t>=z.w&&!z.f){z.f=1;if(!z.bar){fx('boom',z.x,z.y,z.r*1.4,{l:.4});sfx('boom');if((z.x-p.x)**2+(z.y-p.y)**2<(z.r+6)**2){hurt(1.3);if(mode!=='play')return}}}if(z.t>z.w+.15)z.dead=1}cull(g.HZ);
 shots(dt);
 const mg=82*(1+b.mag+.5*num(g.md.kit)),all=(g.wt<1.4&&g.w>1)||g.done;
 for(const i of g.IT){i.t+=dt;const q=Math.sqrt(d2(i,p));if(i.t>.3&&(i.m||q<(i.k==='box'?64:mg)||i.k==='box'&&i.t>2.2||all&&i.k!=='box')){i.m=1;const v=Math.min(950,280+i.t*420);i.x+=(p.x-i.x)/(q||1)*v*dt;i.y+=(p.y-i.y)/(q||1)*v*dt;if(q<20){i.dead=1;got(i)}}else{i.vy=Math.min(i.k==='box'||i.k==='kit'?34:62,i.vy+220*dt);i.y+=i.vy*dt;if(i.k==='box')i.y=Math.min(i.y,H*.72);if(i.y>H+20)i.dead=1}}cull(g.IT);
 fxT(dt);if(g.cbT>0&&(g.cbT-=dt)<=0)g.cb=0;if(g.mkT>0)g.mkT-=dt;
 if(mode==='play'&&!g.done)ask()}
function bossT(e,q){if(e.dv){e.y+=(e.dv>0?620:-420)*q;if(e.y>H-70)e.dv=-1;if(e.dv<0&&e.y<=e.ty){e.y=e.ty;e.dv=0}return}if(e.y<e.ty){e.y+=110*q;return}e.x+=((e.cx||W/2)+Math.sin(e.t*.6)*(e.cx?45:100)-e.x)*q*1.5;const rage=e.h<e.mx*.5;if((e.at-=q)<=0){const B=BOSS[e.bi].a;e.at=ATK[B[e.ai++%B.length]](e,rage)*(rage?.85:1)+(e.fin?.35:.9)}}
/* 탄을 아슬아슬하게 스치면 불꽃이 튀고 경험치를 조금 얻는다 */
function graze(s){const g=G,p=g.p;g.gz=num(g.gz)+1;g.gzT=.35;g.xp+=.012;const a=Math.atan2(s.y-p.y,s.x-p.x);for(let i=0;i<2;i++)spark(p.x+Math.cos(a)*14,p.y+Math.sin(a)*14,1,220,'#9ff2ff');sfx('tap',1.5+Math.min(.8,(g.gz%10)*.08));if(g.gz%10===0){g.NU.push({x:p.x,y:p.y-34,v:'아슬아슬! 연사 폭주',t:0,g:1});g.cbB=Math.max(num(g.cbB),4);fx('rg',p.x,p.y,70,{l:.3,c:'#9ff2ff',w:4});sfx('crystal',1.2)}}
/* 0.1초마다: 바닥 효과, 불, 큰 광선 */
function tick(){const g=G,p=g.p;for(const e of[...g.E])if(e.burn>0){e.burn-=.1;if(R()<.34)hit(e,1,'fire',1)}
 if(g.ray>0){for(const e of[...g.E])if(Math.abs(e.x-p.x)<46+e.r&&e.y<p.y)hit(e,g.rm*.6,'lit',1);for(const s of g.EB)if(Math.abs(s.x-p.x)<50&&s.y<p.y)s.dead=1}if(g.scor>0)for(const e of[...g.E])if(Math.abs(e.x-p.x)<22+e.r&&e.y<p.y)hit(e,1.6*(1+.3*plS(5)[0]),'poi',1);
 if(fk('arc','leech'))for(let i=0;i<3;i++){const[x,y]=wisp(i);wipe(x,y,22);for(const e of[...g.E])if((e.x-x)**2+(e.y-y)**2<(20+e.r)**2)hit(e,.45,'arc',1)}
 for(const z of[...g.ZO]){const gr=z.hole&&fk('hole','grow')?1+Math.min(1,z.t/2):1,cr=fk('hole','crush');for(const e of[...g.E]){const dx=z.x-e.x,dy=z.y-e.y,q=Math.hypot(dx,dy);if(z.ice&&q<z.r+e.r)e.slow=.6;if(z.hole&&!e.isB&&(!e.elite||cr)&&q<z.r*2&&q>6){const v=q<z.r?6:9;e.x+=dx/q*v;e.y+=dy/q*v;e.bx+=dx/q*v;if(fk('hole','warp')&&!e.wp&&!e.elite&&q<z.r*.5){e.wp=1;fx('b6',e.x,e.y,44,{l:.3});e.y=Math.max(18,e.y-170);e.x=clamp(e.x+rnd(-70,70),20,W-20);e.bx=e.x;fx('b6',e.x,e.y,44,{l:.3});frz(e,1.3)}}if(q<z.r+e.r)hit(e,z.hole?gr*((e.isB||e.elite)&&cr?1.4:1):z.m*.5,z.hole?'hole':z.el,R()<.6)}if(z.hole&&fk('hole','eat'))z.ea+=wipe(z.x,z.y,z.r);if(z.wp||z.elz&&!z.fo)wipe(z.x,z.y,z.r)}}
/* 생명 전류: 비행기를 도는 번개 구슬 */
const wisp=i=>{const a=G.t*4.2+i*TAU/3;return[G.p.x+Math.cos(a)*64,G.p.y+Math.sin(a)*64]};
/* 다음 레벨까지 필요한 경험치. 장에서는 레벨마다 늘어서, 보라 초월은 판 끝에 1~3개가 겨우 나온다 */
const isCh=()=>G.kind==='ch',needX=()=>isCh()?(.9+.17*G.lv)*(wvN(G.n)<10?.62:1):1;
function got(i){if(i.k==='xp'){G.xp+=i.v*(1+G.b.xp);sfx('gem');while(G.xp>=needX()){G.xp-=needX();G.lv++;if(G.b.lvr)G.lvr=5;G.q.push({t:'lv',ti:'레벨 업! Lv.'+G.lv});if(G.b.lvh||G.b.lvF)heal(mhp()*G.b.lvh+G.b.lvF)}}else if(i.k==='coin'){G.gold+=i.v*(1+G.b.gold);sfx('coin')}else if(i.k==='kit'){heal(mhp()*.2*(1+G.b.kitP+.25*num(G.md.kit))+G.b.kitF);if(G.b.kit)G.pow10=10;sfx('heal')}else if(i.k==='box')G.q.push({t:'box'})}
const pa=(k,n)=>num(G.b.pt?.[k])>=n;

/* ---------- 강화 고르기 ---------- */
const skOpen=k=>S.ch+1>=SK[k].o||wS(k)[0]>0,sMax=()=>G.lv>=5?EQMAX:3,mMax=()=>G.lv>=5?MDMAX:3,canS=()=>Object.keys(SK).filter(k=>G.W[k]?G.W[k].l<9:skOpen(k)&&Object.keys(G.W).length<sMax()),canM=()=>Object.keys(MD).filter(k=>G.md[k]?G.md[k]<2:Object.keys(G.md).length<mMax());
function deal(first){const o=[],p=canS().map(k=>[{k},first?(G.W[k]?.4:1):G.W[k]?(isCh()?(G.W[k].l>5?1:FKAT.includes(G.W[k].l+1)?4:3):FKAT.includes(G.W[k].l+1)?5:3.6):1.3]);if(!first)p.push(...canM().map(k=>[{m:k},isCh()?1.1:.85]));while(o.length<3&&p.length){let q=R()*p.reduce((a,x)=>a+x[1],0),i=0;while(i<p.length-1&&(q-=p[i][1])>0)i++;o.push(p.splice(i,1)[0][0])}if(!first)for(const c of o)if(c.k&&G.W[c.k]&&G.W[c.k].l<(isCh()?6:8)&&R()<(isCh()?.1:.14))c.x2=1;if(!first){const hot=c=>c.x2||c.k&&G.W[c.k]&&FKAT.includes(G.W[c.k].l+1);if(o.some(hot))G.dry=0;else if((G.dry=num(G.dry)+1)>2){const c=o.find(c=>c.k&&G.W[c.k]&&G.W[c.k].l<(isCh()?5:8));if(c){c.x2=1;G.dry=0}}}while(o.length<3)o.push({x:o.some(c=>c.x==='heal')?'gold':'heal'});return o}
/* 초월 갈래 둘이나 셋 */
const forks=k=>{const w=G.W[k],a=SK[k].f.map(f=>f[0]).filter((f,i)=>!w.f[f]&&(i<4||rsL(k)>=RSF[i-4])),o=[],n=2+(R()<.6?1:0);while(o.length<n&&a.length)o.push(a.splice(R()*a.length|0,1)[0]);return o};
/* 초월마다 곱해지는 피해. 덧셈으로 하면 뒤로 갈수록 티가 안 난다 */
const FKD=[0,1.35,1.5,1.7],armOk=(k,r)=>!G.W[k].arm&&num(G.md[SK[k].p])>=r-(r>2?1:0);
/* 한 단계 올린다. 3, 6, 9단계면 갈래를 고르게 줄에 세운다 */
function upS(k){if(!G.W[k]){addS(k);return}const w=G.W[k];if(w.l>=9)return;w.l++;const u=SKUP[w.l];if(u){w.d+=u[0];w.c=1-(1-w.c)*(1-u[1]);w.a+=u[2]}if(FKAT.includes(w.l)){w.mu=num(w.mu||1)*FKD[w.l/3];G.q.unshift({t:'fork',k,r:w.l/3})}}
function take(c){if(c.k){upS(c.k);if(c.x2)upS(c.k)}else if(c.m){G.md[c.m]=num(G.md[c.m])+1;if(c.m==='hp')heal(mhp()*.25)}else if(c.x==='heal')heal(mhp()*.3);else G.gold+=runGold(SCN(),15)*.04}
function takeF(k,f,r){if(armOk(k,r)){G.W[k].arm=1;G.W[k].mu=(G.W[k].mu||1)*1.4;G.NU.push({x:G.p.x,y:G.p.y-60,v:'짝 모듈 +40%',t:-.3,g:1})}if(f==='arm'){G.W[k].arm=1;G.W[k].d+=.9}else{G.W[k].f[f]=r;S.dx['k'+k+f]=1}ascend(k,r);const w=G.W[k];w.ov=2.2+r*.5;w.cd=0;if(r>2)w.ft=.45;prey(4+r*4);if(G.b.fkheal)heal(mhp()*G.b.fkheal)}
/* 초월 직후 쓸어버릴 약한 적 떼 */
function prey(n){if(G.done||G.kind==='tower'||G.kind==='meteor')return;for(let i=0;i<n;i++)later(.35+i*.16,()=>{if(G.done||G.E.length>70)return;const e=foe(bio().f[0],rnd(24,W-24),-22);e.h=e.mx*=.45;e.pr=1})}
/* 보급 상자: 가진 스킬을 1~5개 강화한다. 한 개만 나오면 다음 상자가 좋아진다 */
function boxN(){const f0=G.kind==='ch'&&!G.bx1,q=f0?Math.min(.54,R()):R()-num(G.b.box5)*.6-num(G.bad)*.1,n=isCh()?(q<.04?5:q<.12?4:q<.32?3:q<.65?2:1):q<.12&&Object.values(G.W).reduce((a,w)=>a+w.l,0)>4?5:q<.28?4:q<.55?3:q<.8?2:1;G.bx1=1;G.bad=n>2?0:num(G.bad)+1;return n}
function boxGo(){const o=[],T={};for(let i=0,n=boxN();i<n;i++){const a=Object.keys(G.W).filter(k=>G.W[k].l+num(T[k])<9);if(!a.length)break;const lo=isCh()?a.filter(k=>G.W[k].l+num(T[k])<6):[],k=pick(lo.length&&R()<.85?lo:a);T[k]=num(T[k])+1;o.push(k)}return o}
function ask(){while(G.q.length&&mode==='play'){const q=G.q.shift();if(q.t==='lv'){q.c=deal(q.first);if(!q.first&&q.c.every(c=>c.x)){take(q.c[0]);continue}}else if(q.t==='fork'){q.c=forks(q.k);if(!q.c.length)continue;q.both=0;if(R()<.12&&q.c.length>1){q.both=1;q.c=q.c.slice(0,2)}}else{q.c=boxGo();if(!q.c.length){take({x:'gold'});continue}if(!q.ag&&R()<.1)G.q.unshift({t:'box',ag:1})}mode=q.t==='box'?'rl':'pick';G.cur=q;ui.ask(q)}}
function resume(){G.cur=null;mode='play';G.p.inv=Math.max(G.p.inv,.5);ask()}

/* ---------- 판 끝 ---------- */
function end(win){if(mode==='end')return;mode='end';const g=G,o={win,kind:g.kind,n:g.n,lvl:g.lvl,t:g.t,kills:g.kills},r={};sfx(win?'win':'lose');g.gold=Math.round(g.gold);
 if(g.cc||PK[g.kind])plusEnd(g,win,r,o);else if(g.kind==='ch'){const N=wvN(g.n),w=win?N:g.w-1,first=win&&S.ch<g.n,old=num(S.wv[g.n]);S.wv[g.n]=Math.max(old,w);addR(r,runR(g.n,win?15:w*15/N,g.gold));if(win){S.ch=Math.max(S.ch,g.n);const st=1|(g.rv?0:2)|(g.hp>=mhp()*.99?4:0);o.st=st;S.st[g.n]=num(S.st[g.n])|st}o.w=w;o.N=N;o.best=w>old;o.first=first;if(first)o.open=Object.keys(OPEN).filter(k=>OPEN[k]===g.n).concat(Object.keys(SK).filter(k=>SK[k].o===g.n+1).map(k=>'s'+k))}
 else{const L=g.lvl,n=SCN();if(g.kind==='meteor')addR(r,{gold:Math.round(g.gold+(2700+300*n)*1.5)});else if(g.kind==='star')addR(r,{rb:Math.round((win?180:60)+L*(win?60:20)),b:Math.round((win?120:40)+L*30)});else if(g.kind==='surv')addR(r,win?{kp:3+(L/3|0),gem:80+20*L,rb:400+100*L}:{gem:20,gold:3000});else if(win){S.tow=Math.max(S.tow,L+1);addR(r,{gem:30,b:80+L*12,coin:60+L*8,...((L+1)%10===0?{core:2,kp:2,ka:3}:{})})}
  if(win&&g.kind!=='tower'&&L>=num(S.dl[g.kind]))S.dl[g.kind]=L+1}
 if(win&&S.ch>=OPEN.fest)addR(r,{tk:2});cnt('kill',g.kills);o.got=give(r);save();ui.end(o)}
