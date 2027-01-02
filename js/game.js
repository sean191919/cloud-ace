/* 전투. 한 판의 상태는 G 하나에 들어 있다.
   kind: ch(스테이지) meteor(운석) star(성간) tower(탑) surv(극한) */
let G=null,mode='load',held=false,W=400,H=820;
const EQMAX=5,MDMAX=5;
const later=(t,f)=>G.EV.push({t,f}),d2=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2,cull=a=>{let j=0;for(const x of a)if(!x.dead)a[j++]=x;a.length=j};
const fx=(k,x,y,r,o)=>{if(G.FX.length<150)G.FX.push({k,x,y,r,t:0,l:.32,...o})},say=(t,c='#fff',s=1.6)=>{G.msg={t,c,l:s,s}};
const spark=(x,y,n,v,c='#ffe27a')=>{for(let i=0;i<n&&G.PT.length<230;i++){const a=R()*TAU,s=v*rnd(.3,1);G.PT.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:0,l:rnd(.18,.42),c,z:rnd(2,5)})}};

/* 적 몸 색 파편: 튀어 올랐다가 떨어진다 */
const chunk=(x,y,n,v,c)=>{for(let i=0;i<n&&G.PT.length<230;i++){const a=R()*TAU,s=v*rnd(.35,1);G.PT.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-60,t:0,l:rnd(.35,.6),c,z:rnd(4,9),gv:620,ro:R()*6})}};
/* 초월 단계: 0 아직, 1 노랑, 2 빨강, 3 보라 */
const tr=k=>G.W[k]?Math.min(3,G.W[k].l/3|0):0,hitS=(el,c)=>{if(c)sfx('crit');else if(G.t-num(G.hsT)>.04){G.hsT=G.t;sfx(HITS[el]||'hit')}};
/* 초월하는 순간: 색 고리 셋이 퍼지며 가까운 총알을 지운다 */
function ascend(k,r){const p=G.p,c=FKC[r];for(let i=0;i<2+r;i++)fx('rg',p.x,p.y,170+i*80,{l:.5,t:-i*.08,c,w:7+r*2});spark(p.x,p.y,26+r*8,460,c);spark(p.x,p.y,10,300,'#fff');wipe(p.x,p.y,220);G.wf=.3+.12*r;G.wfc=c;G.shake=Math.max(G.shake,6+r*3);say(SK[k].n+' '+FKN[r]+'!',c,1.3)}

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
const dm=k=>SK[k]?SK[k].k*(1+G.W[k].d)*G.b.wx[k]*(1+num(G.b['el_'+SK[k].el])):1+num(G.b['el_'+k]);
const cdf=()=>(1-Math.min(.6,G.b.cd+(G.w<=3?num(G.b.w3):0)))*(1-.1*num(G.md.cd))*(1-num(G.b.kcd)*Math.min(5,G.kl/100|0))/((G.fr>0?1.4:1)*(G.dash>0?1.6:1));
/* 다른 도전은 스테이지 난이도에 빗대어 정한다 */
const SCN=()=>G.kind==='ch'?G.n:G.kind==='raid'?1+G.line*1.6:G.kind==='esc'?6:{meteor:6,star:8,tower:9,surv:18,mass:4,trio:8,twin:11}[G.kind]+G.lvl*(G.kind==='tower'?.6:2),wX=()=>G.kind==='ch'?G.w:G.kind==='raid'?15:G.kind==='esc'?Math.min(15,1+G.w*1.9):G.kind==='trio'||G.kind==='twin'?11:G.kind==='tower'?12:Math.min(15,4+G.t/16);
const kX=i=>({raid:[1,.5],esc:[1.05,1.05],mass:[.5,.55],trio:[.31,.42],twin:[.34,.36]}[G.kind]||[1,1])[i]*(G.cd.includes('hard')?1.3:1)*(G.kind==='ch'?1+.04*clamp((G.n-6)/10,0,1):1)*(G.kind==='esc'&&G.w>8?1.25**(G.w-8):1),ehp=()=>kX(0)*BAL.kh*(G.kind==='ch'||PK[G.kind]?1:G.kind==='star'?.4:.65)*(G.kind==='ch'&&rush(G.n)?.72:1)*PW(SCN())*hpX(SCN(),wX())/hpX(SCN(),1),edm=()=>kX(1)*BAL.kd*(G.kind==='ch'||PK[G.kind]?1:G.kind==='star'?.34:.55)*(G.kind==='ch'&&G.w<6?.8:1)*(rush(G.n)?.82:1)*PW(SCN())*atX(SCN(),wX())/atX(SCN(),1);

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
 g.w++;g.wt=0;g.tw=g.kind!=='ch'?12:g.short?WSEC[1]:WSEC[0];
 const n=Math.round((BAL.n+Math.min(15,g.w)*BAL.nw)*(g.short?.62:1)*(g.kind==='surv'?1.4:g.kind==='star'?1.15:1)),packs=g.short?2:3+(g.w>8?1:0);
 g.xpw=(g.kind==='ch'?[3,2.6,2.3,2.1,2][Math.min(4,g.w-1)]:1.6)*BAL.xp*15/(g.kind==='ch'?wvN(g.n):15)/Math.max(8,n*1.5);
 if(PK[g.kind]){PK[g.kind].w(n,packs);return}
 if(g.kind==='meteor'||g.kind==='tower'){if(g.kind==='tower'&&g.w===1)later(.8,()=>bossIn(1));return}
 if(isBW()){if(g.w===wvN(g.n)){g.EB=[];later(1.2,()=>bossIn(1))}else later(.8,()=>bossIn(0));for(let i=0;i<4;i++)later(4+i*6,()=>{if(g.boss)pack(n*.4)});return}
 for(let i=0;i<packs;i++)later(.2+i*g.tw*.72/packs,()=>pack(n/packs));
 const few=Math.round(n*.6);for(let i=0;i<few;i++)later(.4+i*g.tw*.72/few,()=>foe(pick(bio().f.slice(0,2)),rnd(24,W-24),-22));
 if(g.w>2&&g.w%3===0)later(2,()=>foe(pick(bio().f.slice(2)),W/2,-40,{elite:1,ty:H*.2}));
 if(g.w===7||g.w===13)say('적이 몰려와요!','#ffb45a')}
function bossIn(fin,i0,cx0){const i=i0??(fin?(SCN()-1|0)%6:((SCN()|0)+2)%6);if(G.b.bkit)IT('kit',W/2,H*.5);const e=foe('bat',cx0||W/2,-130,{isB:1,cx:cx0,fin,bi:i,r:fin?62:46,m:'boss',ty:H*.2,at:2.2,ai:0});e.h=e.mx=ehp()*(fin?BAL.boss:BAL.elite*(G.w<6?.85:1.25))*(G.short?.75:G.kind==='esc'?.5:1);e.bt=G.t;G.boss=e;G.warn=2;say((fin?'보스 ':'정예 ')+BOSS[i].n,'#ff7a5a',2.2);sfx('warn');return e}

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
 e.h-=d;if(b.exe&&!bg&&!e.ast&&e.h<e.mx*b.exe)e.h=0;e.fl=.085;e.pn=Math.max(num(e.pn),c?1.6:.8);if(!q||c||R()<.3)hitS(el,c);if(c&&G.FX.length<120){fx('star',e.x+rnd(-8,8),e.y+rnd(-8,8),e.r*.7+13,{l:.13,a:R()*6});spark(e.x,e.y,3,300,'#fff6c8')}G.dmg=num(G.dmg)+d;if(c&&b.cheal)heal(mhp()*b.cheal,1);if(c&&k==='arc'&&fk('arc','leech'))heal(mhp()*.003,1);
 if(G.NU.length<34&&(!q||R()<.3)&&G.t-(e.nt||-9)>(c?.12:.24)&&(e.nt=G.t))G.NU.push({x:e.x+rnd(-14,14),y:e.y-e.r*.6,v:big(Math.max(1,d)),c,w,t:0});if(e.h<=0){if(e.raid)raidLn(e,-e.h);else kill(e,k)}return c}
function blast(x,y,r,m,k,f=0){fx(f?'b'+f:'boom',x,y,r*1.3,{l:f?.32:.4,a:R()*6});if(m)for(const e of[...G.E])if((e.x-x)**2+(e.y-y)**2<(r+e.r)**2)hit(e,m,k)}
const wipe=(x,y,r)=>{let n=0;for(const b of G.EB)if((b.x-x)**2+(b.y-y)**2<r*r){b.dead=1;n++}return n},IT=(k,x,y,v=1)=>G.IT.push({k,x:clamp(x,14,W-14),y,v,vy:-70,t:0}),dropG=(x,y,n,v)=>{for(let i=0;i<n;i++)IT('coin',x+rnd(-50,50),y+rnd(-30,30),v/n)};
function kill(e,k){if(e.dead)return;e.dead=1;G.kills++;const b=G.b,g=runGold(SCN(),15);const z=e.r*(e.elite?2.8:e.isB?2.4:1.75),bg=e.isB||e.elite;fx('fl',e.x,e.y,z*.95,{l:.08});fx('boom',e.x,e.y,z*1.1,{l:.36,a:R()*6});fx('puff',e.x,e.y,z*.85,{l:.3,a:R()*6});fx('rg',e.x,e.y,z*1.5,{l:.26,w:bg?8:4});if(bg||R()<.4)fx('smk',e.x+rnd(-6,6),e.y,z*.8,{l:.6,t:-.12,a:R()*6});spark(e.x,e.y,bg?24:5,bg?420:280);chunk(e.x,e.y,bg?16:e.r>17?6:4,bg?420:250,FCOL[e.isB?'B':e.k]||'#8a93b0');sfx(bg?'boom':e.r>17?'popB':'pop');
 /* 연속 처치와 한꺼번에 여러 마리 */
 G.cb++;G.cbT=2.2;G.cbP=1;G.cbM=Math.max(G.cbM,G.cb);if(G.cb%50===0){sfx('combo',1+Math.min(.6,G.cb/600));fx('rg',G.p.x,G.p.y,120,{l:.4,c:'#ffcf24',w:6});spark(G.p.x,G.p.y,14,260,'#ffcf24')}if(!(G.mkT>0))G.mk=0;G.mkT=.3;if(++G.mk%7===0){sfx('thump');G.shake=Math.max(G.shake,5);G.hs=Math.max(G.hs,.035)}
 const fi='f'+(e.isB?'B'+e.bi:e.k);if(!e.ast)S.dx[fi]=num(S.dx[fi])+1;
 if(k==='rkt'&&fk('rkt','load'))for(const s in G.W)if(s!=='rkt')G.W[s].cd-=.12;if(b.khp&&G.kills%50===0&&G.k50<5){G.k50++;G.mhx+=b.khp;heal(mhp()*b.khp)}
 plusKill(e,k);if(e.ast){G.astN++;dropG(e.x,e.y,4,g*.12);return}
 if(e.elite||e.isB){G.shake=e.isB?20:11;G.hs=e.isB?e.fin?.55:.3:.14;G.wf=e.isB?.85:.4;G.wfc='#fff';sfx('thump');wipe(e.x,e.y,900);fx('b6',e.x,e.y,e.isB?300:170,{l:.45});for(let i=0;i<(e.isB?9:5);i++)later(i*.07,()=>fx('boom',e.x+rnd(-50,50),e.y+rnd(-40,40),rnd(40,90),{l:.45,a:R()*6}));dropG(e.x,e.y,8,g*(e.isB?.1:.04))}
 if(e.isB){const o=G.E.find(x=>x.isB&&!x.dead);G.boss=o||null;G.HZ=[];if(PK[G.kind]?.b?.(e,o))return;if(e.fin){G.done=2;G.EV=[];G.EB=[];for(const o of G.E)if(!o.dead){o.dead=1;fx('boom',o.x,o.y,o.r*2)}for(let i=0;i<9;i++)fx('boom',e.x+rnd(-60,60),e.y+rnd(-50,50),rnd(50,110),{t:-i*.1,l:.45,a:R()*6});say('격추!','#ffe04a',2)}else{IT('box',e.x,e.y);IT('kit',e.x+40,e.y)}return}
 if(e.elite){IT('box',e.x,e.y);if(R()<.5)IT('kit',e.x+30,e.y);return}
 IT('xp',e.x,e.y,G.xpw*clamp(.6+FOE[e.k].h/1200,.8,2.4));if(R()<(G.kind==='mass'?.04:.1))IT('coin',e.x+6,e.y,g*.003*(G.w===13?4:1));if(R()<.007*(1+num(b.drop)*3+.25*num(G.md.kit)))IT('kit',e.x,e.y)}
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
const P=(k,o)=>{if(G.PB.length>260)return;const b={k,x:G.p.x,y:G.p.y-14,a:-PI/2,v:420,m:1,r:8,l:2,z:26,pc:0,h:null,...o};G.PB.push(b);return b},spread=(n,s,f)=>{for(let i=0;i<n;i++)f((i-(n-1)/2)*s,i)},NO=-1;
const sawN=()=>2+(fk('saw','more')?2:0),sawR=()=>70*ar('saw')*(fk('saw','more')?1.2:1)*(pa('saw',2)?1.25+.6*Math.sin(G.t*2.3):1),sawZ=()=>15*ar('saw')*(fk('saw','big')?1.6:1),sawP=i=>{const a=G.sa+i*TAU/sawN();return[G.p.x+Math.cos(a)*sawR(),G.p.y+Math.sin(a)*sawR()]};
const USE={
 gun(w){const p=G.p;if(!G.E.length)return NO;w.n++;const pc=fk('gun','pierce')?2:0,n=(1+(fk('gun','twin')?2:0))*(fk('gun','all')?2:1),m=fk('gun','all')?.75:1,o={v:720,m,pc,z:30,r:9,bo:fk('gun','boom'),hm:pa('gun',2)?1.5:0};if(pa('gun',4)&&w.n%12===0){for(let i=0;i<6;i++)later(i*.06,()=>P('gun',{x:rnd(30,W-30),y:-20,a:PI/2,v:620,m:2.2,pc:1,z:38,r:11}));sfx('crystal',1.4)}spread(n,13,s=>P('gun',{...o,x:p.x+s}));if(fk('gun','diag'))for(const s of[-.3,.3])P('gun',{...o,a:-PI/2+s});if(fk('gun','big')&&w.n%8===0)P('gun',{...o,m:6,r:24,z:80,pc:9,v:560});G.mz=.05;G.rc=1;sfx(['shot','shot1','shot2','shot3'][tr('gun')]);return 1},
 rkt(w){if(!near(G.p.x,G.p.y))return NO;w.n++;const cb=fk('rkt','cobra'),nk=fk('rkt','nuke')&&w.n%3===0,go=(s,o)=>P('rkt',{a:-PI/2+s,v:cb?620:330,hm:cb?0:5,bm:58*ar('rkt'),m:cb?2.5:1,z:36,r:11,l:3,sp:fk('rkt','split'),...o});spread(1+(fk('rkt','more')?1:0),.7,s=>go(s,nk?{m:3,bm:120*ar('rkt'),z:62}:{}));if(fk('rkt','mini'))for(let i=0;i<7;i++)later(i*.07,()=>go(rnd(-1,1),{m:.3,bm:30,z:22}));sfx('rocket');return 1},
 arc(){let u=[];for(let j=0;j<(fk('arc','fork')?2:1);j++){let e=near(G.p.x,G.p.y,520,u),pt=[[G.p.x,G.p.y-14]];const n=3+(fk('arc','chain')?3:0);for(let i=0;i<n&&e;i++){u.push(e);const x=e.x,y=e.y;pt.push([x,y]);hit(e,fk('arc','ramp')?1.2**i:1,'arc');if(pa('arc',2))frz(e,.35);fx('b2',x,y,26*ar('arc'),{l:.2});if(fk('arc','bolt')&&i%2===0){fx('zap',0,0,0,{pt:[[x+rnd(-30,30),-10],[x,y]],l:.22,w:7});hit(e,.9,'arc')}if(fk('arc','jam'))wipe(x,y,64);e=near(x,y,170*ar('arc'),u)}if(pt.length>1){fx('zap',0,0,0,{pt,l:.22,w:5});if(pa('arc',4))blast(...pt[pt.length-1],62*ar('arc'),1.6,'arc',2)}}if(u.length)sfx('zap');return u.length?1:NO},
 hole(){const e=near(G.p.x,G.p.y);if(!e)return NO;spread(1+(fk('hole','twin')?1:0),150,s=>G.ZO.push({hole:1,x:clamp(e.x+s,50,W-50),y:clamp(e.y+40,90,H*.62),r:66*ar('hole')*(fk('hole','big')?1.5:1),t:0,l:3.2,m:1}));sfx('mech');return 1},
 beam(w){if(!near(G.p.x,G.p.y,fk('beam','screen')?1e9:460))return NO;w.on=1.2;w.fo=1;w.tg=null;if(fk('beam','flash')){blast(G.p.x,G.p.y-60,120*ar('beam'),5,'beam');wipe(G.p.x,G.p.y-60,120)}sfx('beam');return 1},
 saw(w){const z=sawZ();if(pa('saw',4)&&G.t-num(w.th)>4.5&&near(G.p.x,G.p.y)){w.th=G.t;for(let i=0;i<8;i++)P('saw',{a:i*TAU/8,v:360,m:2.6,r:z*.8,z:z*2.6,pc:8,h:[],rh:.4});sfx('slash')}for(let i=0;i<sawN();i++){const[x,y]=sawP(i);for(const e of[...G.E])if((e.x-x)**2+(e.y-y)**2<(z+e.r)**2){hit(e,fk('saw','fast')?1.25:1,'saw',R()<.4);e.slow=.7;if(fk('saw','frz')&&R()<.1)frz(e,.9);if(fk('saw','nova')&&++w.n%15===0)blast(x,y,66*ar('saw'),3,'saw',1)}if(fk('saw','block'))wipe(x,y,z+5)}return 1},
 laser(w){if(!G.E.length)return NO;w.on=.9+(fk('laser','long')?.8:0);sfx('beam');return fk('laser','chg')?1.35:1},
 blade(w){const p=G.p,r=112*ar('blade')*(fk('blade','great')?1.4:1);if(!near(p.x,p.y,r+24))return NO;const go=()=>{const t3=fk('blade','tri')&&++w.n%3===0;fx('arc',p.x,p.y,r,{l:.26,a:R()*6,fo:1,z:t3?1.3:1});sfx('slash');for(const e of[...G.E])if(d2(e,p)<(r+e.r)**2)hit(e,(t3?3:1)*(fk('blade','great')?1.25:1)*(fk('blade','exec')&&e.h<e.mx*.35?2:1),'blade');if(fk('blade','rev')){const n=wipe(p.x,p.y,r);if(n)heal(mhp()*.004*n)}};go();if(fk('blade','back'))later(.18,go);if(pa('blade',2))p.inv=Math.max(p.inv,.28);if(pa('blade',4)&&(w.n4=num(w.n4)+1)%5===0)later(.1,()=>{wave(2.5,'blade');sfx('ult',1.3)});if(fk('blade','wave'))spread(3,.32,s=>P('blade',{a:-PI/2+s,v:430,m:.7,r:24,pc:99,z:60,h:[]}));return 1},
 acid(){const e=near(G.p.x,G.p.y);if(!e)return NO;const a=Math.atan2(e.y-G.p.y,e.x-G.p.x),go=(s,o)=>P('acid',{a:a+s,v:350,r:13*ar('acid'),z:34*ar('acid'),l:7,bn:3+(fk('acid','bnc')?4:0),pc:99,rh:.35,h:[],gi:fk('acid','giant'),co:fk('acid','combo')?1:0,...o});spread(1+(fk('acid','more')?1:0),.5,s=>go(s));if(fk('acid','rapid')&&R()<.28)for(let i=0;i<15;i++)later(i*.05,()=>go(rnd(-.9,.9),{m:.3,z:20,r:8,bn:1}));return 1},
 storm(){const p=G.p,rg=210*ar('storm')*(fk('storm','wide')?1.3:1),an=fk('storm','wide')?.95:.6;if(!near(p.x,p.y,rg+40))return NO;const go=(s=1)=>{fx('cone',p.x,p.y-10,rg,{l:.22,an,fo:1,dn:s<0});sfx('blast');for(const e of[...G.E]){const dx=e.x-p.x,dy=e.y-p.y,q=Math.hypot(dx,dy);if(q<rg+e.r&&Math.abs(Math.atan2(dx,-dy*s))<an+e.r/Math.max(20,q)){if(pa('storm',2)&&!e.isB&&!e.elite)e.y-=22;hit(e,(e.isB||e.elite)&&fk('storm','boss')?1.7:1,'storm');if(fk('storm','leech'))heal(mhp()*.002,1)}}};go();if(pa('storm',4))later(.1,()=>go(-1));if(fk('storm','dbl'))later(.2,()=>go());if(fk('storm','block'))G.film=1;if(fk('storm','plas'))spread(3,.4,s=>P('storm',{a:-PI/2+s,v:300,m:.6,r:15,z:40,pc:6,h:[]}));return 1},
 frost(w){if(!near(G.p.x,G.p.y))return NO;w.n++;const go=()=>spread(2+(fk('frost','more')?2:0),.34,s=>P('frost',{a:-PI/2+s,v:400,hm:5,r:11*ar('frost'),z:32*ar('frost'),pc:fk('frost','pierce')?4:1,h:[],sp:fk('frost','split'),bu:fk('frost','burst')}));go();if(fk('frost','wave'))later(.18,go);if(fk('frost','moon')&&w.n%4===0)P('frost',{m:3.5,v:260,r:44,z:120,pc:99,h:[],l:4});return 1}};
const frz=(e,t)=>{if(!e.isB)e.frz=Math.max(e.frz,e.elite?t*.35:t)};
function skills(dt){const c=cdf();G.sa=num(G.sa)+dt*3.1*(fk('saw','fast')?1.5:1);for(const k in G.W){const w=G.W[k];if(w.on>0){w.on-=dt;w.tk=num(w.tk)-dt;if(w.tk<=0){w.tk=.1;(k==='laser'?tLaser:tBeam)(w)}if(w.on<=0&&k==='laser'&&pa('laser',4)){P('laser',{v:300,m:7,r:34,z:110,pc:99,h:[]});sfx('ult',1.4)}continue}w.cd-=dt;if(w.cd>0)continue;const r=USE[k](w);w.cd=r<0?.12:SK[k].cd*r*(1-w.c)*(k==='saw'?1:c)*(G.b.rst&&R()<G.b.rst&&SK[k].cd>.9?.1:1)}}
const lasW=()=>20*ar('laser')*(fk('laser','wide')?2:1);
function tLaser(){const p=G.p,z=lasW(),m=fk('laser','chg')?2.2:1;if(pa('laser',2))for(const s of G.EB)if(Math.abs(s.x-p.x)<z+10&&s.y<p.y)s.dead=1;const col=(x,q,f)=>{for(const e of[...G.E])if(Math.abs(e.x-x)<q+e.r&&e.y<p.y)hit(e,m*f,'laser',R()<.5)};col(p.x,z,1);if(fk('laser','wing'))for(const s of[-58,58])col(p.x+s,z*.55,.8);if(fk('laser','cross'))for(const e of[...G.E])if(Math.abs(e.y-p.y+90)<z+e.r)hit(e,m*.8,'laser',1)}
function tBeam(w){const p=G.p,rg=fk('beam','screen')?1e9:460,n=1+(fk('beam','more')?1:0);if(!w.tg||!w.tg.length||w.tg.some(e=>e.dead)){w.fo=1;w.tg=[];for(let i=0;i<n;i++){const e=near(p.x,p.y,rg,w.tg);if(e)w.tg.push(e)}}w.ln=[];if(pa('beam',4))wipe(p.x,p.y,88);const h1=(e,m)=>{hit(e,m,'beam',R()<.4);if(fk('beam','burn'))e.burn=3};
 for(const e of[...w.tg]){w.ln.push([p.x,p.y-14,e.x,e.y]);h1(e,w.fo);if(fk('beam','screen')){const dx=e.x-p.x,dy=e.y-p.y,L=Math.hypot(dx,dy)||1;w.ln.push([e.x,e.y,p.x+dx/L*1100,p.y+dy/L*1100]);for(const o of[...G.E]){const q=Math.abs((o.x-p.x)*dy-(o.y-p.y)*dx)/L;if(o!==e&&q<o.r+10&&(o.x-p.x)*dx+(o.y-p.y)*dy>0)h1(o,w.fo*.7)}}if(fk('beam','refr')){const u=[e];let c=e;for(let j=0;j<2;j++){const q=near(c.x,c.y,190,u);if(!q)break;w.ln.push([c.x,c.y,q.x,q.y]);u.push(q);h1(q,w.fo*.7);c=q}}}
 if(fk('beam','focus'))w.fo=Math.min(2.5,w.fo+.15)}
/* 내 탄이 맞았을 때 */
function pop(b,e){const k=b.k;let m=b.m;if(b.bm){blast(b.x,b.y,b.bm,m,k);sfx('blast');if(k==='rkt'&&m>.5){const{x,y,bm}=b;if(pa('rkt',2)&&G.ZO.length<14)G.ZO.push({fire:1,x,y,r:48,t:0,l:2.4,m:.3,el:'fire'});if(pa('rkt',4))later(.24,()=>blast(x,y,bm*.85,m*.5,'rkt'))}if(b.sp)spread(2,1.6,s=>P('rkt',{x:b.x,y:b.y,a:b.a+s,v:300,hm:5,m:m*.4,bm:b.bm*.6,z:22,l:1.5}));b.dead=1;return}
 if(b.gi){m*=2.5;b.gi=0}if(b.co){m*=b.co;b.co=Math.min(2,b.co+.1)}const c=hit(e,m,k);if(k==='frost'){e.slow=1.5;if(pa('frost',2)&&!b.ch)P('frost',{x:b.x,y:b.y,a:b.a+PI+rnd(-.6,.6),v:420,hm:6,m:m*.7,z:b.z*.85,r:b.r,l:1.6,ch:1,h:[e]});if(b.bu)blast(b.x,b.y,42*ar('frost'),.5,k,1)}if(k==='gun'){fx('hit',b.x,b.y,15,{l:.1});if(c&&b.bo)blast(b.x,b.y,44,.8,k)}
 if(b.sp&&!b.ch)spread(2,1.5,s=>P(k,{x:b.x,y:b.y,a:b.a+s,v:360,hm:4,m:m*.45,z:b.z*.65,r:7,l:.9,ch:1,h:[e]}));if(b.pc>0){b.pc--;(b.h=b.h||[]).push(e);if(b.rh)later(b.rh,()=>{const i=b.h.indexOf(e);if(i>=0)b.h.splice(i,1)});return}b.dead=1}

/* ---------- 조종사, 비행기, 드론 ---------- */
function crew(dt){const p=G.p,pi=S.pilot,[st]=piS(pi),sk=PILOT[pi].s,e0=near(p.x,p.y),el=PILOT[pi].el,M=sk[2]*3*(1+.25*(st-1));G.pT-=dt;
 if(G.pT<=0&&st&&(e0||['shield','dash','slow'].includes(sk[1]))){G.pT=sk[0];G.cut=1;const t=[...G.E].sort((a,b)=>b.h-a.h)[0],rt=()=>pick(G.E.filter(e=>e.y>0))||e0;
  const A={claw(){for(let i=0;i<3;i++)later(i*.13,()=>{if(t&&!t.dead){fx('arc',t.x,t.y,60,{a:i*1.4,l:.2});sfx('slash');hit(t,M,el)}})},shield(){G.sh=Math.min(3,G.sh+1);heal(mhp()*.08*(1+.2*st))},cannon(){blast(e0.x,e0.y,110,M,el);sfx('boom')},dash(){G.dash=5+st*.5},slow(){G.slow=3+st*.4},dice(){const n=1+(R()*6|0);for(let i=0;i<n;i++)later(i*.12,()=>{const e=rt();if(e)blast(e.x,e.y,70,M*.6,el,1)})},bolt(){for(let i=0;i<5;i++)later(i*.1,()=>{const e=rt();if(e){fx('zap',0,0,0,{pt:[[e.x+rnd(-40,40),-10],[e.x,e.y]],l:.22,w:9});blast(e.x,e.y,44,M,el,2);sfx('zap')}})},gas(){G.ZO.push({gas:1,x:e0.x,y:e0.y,r:95,t:0,l:4,m:M,el})},fire(){for(let i=0;i<3;i++){const e=rt();if(e)G.ZO.push({fire:1,x:e.x,y:e.y,r:56,t:0,l:3.5,m:M,el})}},frz(){for(const e of[...G.E]){frz(e,1.5+.15*st);hit(e,M*.5,el)}fx('b6',p.x,p.y,H,{l:.5});sfx('crystal')},ray(){G.ray=1.4;G.rm=M;sfx('ult')},msl(){for(let i=0;i<6;i++)later(i*.08,()=>P('lit',{rk:1,m:M*.28,a:-PI/2+rnd(-1,1),v:340,hm:5,bm:46,z:30,l:3}));sfx('rocket')}};A[sk[1]]();say(PILOT[pi].n+'!',EL[el][1],.8)}
 for(const i of S.ps){const m=PLANE[i]?.m,[s]=plS(i);if(!m||!s||m[0]==='puls')continue;const k=m[0];G.plT[k]=(G.plT[k]??m[1]*.5)-dt;if(G.plT[k]>0)continue;if(!e0){G.plT[k]=.3;continue}G.plT[k]=m[1]-(s>4?3:0);const q=3*(1+.3*(s-1));if(k==='phan')G.phan=5+(s>3?1:0);if(k==='falc')for(let j=0;j<4+(s>1?2:0);j++)P('fire',{rk:1,m:.6*q,a:-PI/2+rnd(-.9,.9),v:360,hm:6,bm:42,z:28,l:3});if(k==='ange'){for(let j=0;j<10;j++)P('lit',{m:1.4*q,a:j*TAU/10,v:280,hm:3,z:26,l:2.4,pc:2});heal(mhp()*.05)}if(k==='scor')G.scor=4+(s>3?2:0)}
 if(G.plT.puls>0)G.plT.puls-=dt;
 S.dq.forEach((i,j)=>{const[s]=drS(i);if(!s)return;G['d'+j]=num(G['d'+j])-dt;if(G['d'+j]>0)return;const x=p.x+(j?46:-46),y=p.y+12,e=near(x,y);if(!e)return;G['d'+j]=[.42,.9,.5,1.1,1.5,1,.8][i];P('phy',{dr:1,x,y,a:Math.atan2(e.y-y,e.x-x),v:560,m:[.5,1.4,.6,2,2.2,1.8,1.1][i]*(.5+.15*s),z:20,bm:i===4?50:0})})}

/* ---------- 시간 한 칸 ---------- */
let t01=0;
function step(dt){const g=G,p=g.p,b=g.b;g.t+=dt;g.wt+=dt;for(const k of['red','warn','mz','pow10','fr','dash','slow','phan','ray','scor'])if(g[k]>0)g[k]-=dt;p.inv-=dt;if(g.msg&&(g.msg.l-=dt)<0)g.msg=null;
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
   if(e.y>H+36){e.dead=1;continue}}
  if(d2(e,p)<(e.r*.75+hr)**2){hurt(e.isB?1.5:1);if(mode!=='play')return;if(!e.isB&&!e.elite&&!e.ast)hit(e,6,'phy')}}
 for(const s of g.EB){if(s.dead)continue;if(s.hm>0){s.hm-=dt;const a=Math.atan2(p.y-s.y,p.x-s.x);s.vx+=(Math.cos(a)*s.v-s.vx)*dt*2.4;s.vy+=(Math.sin(a)*s.v-s.vy)*dt*2.4}s.x+=s.vx*dt*es;s.y+=s.vy*dt*es;if(s.x<-20||s.x>W+20||s.y>H+20||s.y<-60)s.dead=1;else if((s.x-p.x)**2+(s.y-p.y)**2<(s.r*.8+hr*.8)**2){s.dead=1;if(g.film){g.film=0;fx('b6',p.x,p.y,60,{l:.25})}else{hurt(s.rk?1.3:1);if(mode!=='play')return}}}cull(g.EB);
 for(const z of g.HZ){z.t+=dt;if(z.bar&&z.b.dead)z.dead=1;if(z.t>=z.w&&!z.f){z.f=1;if(!z.bar){fx('boom',z.x,z.y,z.r*1.4,{l:.4});sfx('boom');if((z.x-p.x)**2+(z.y-p.y)**2<(z.r+6)**2){hurt(1.3);if(mode!=='play')return}}}if(z.t>z.w+.15)z.dead=1}cull(g.HZ);
 for(const o of[...g.PB]){o.l-=dt;if(o.hm){const e=o.tg&&!o.tg.dead&&!o.h?.includes(o.tg)?o.tg:(o.tg=near(o.x,o.y,500,o.h||undefined));if(e){let q=Math.atan2(e.y-o.y,e.x-o.x)-o.a;q=Math.atan2(Math.sin(q),Math.cos(q));o.a+=clamp(q,-o.hm*dt,o.hm*dt)}}o.x+=Math.cos(o.a)*o.v*dt;o.y+=Math.sin(o.a)*o.v*dt;
  if(o.bn!==undefined){let t=0;if(o.x<8||o.x>W-8){o.a=PI-o.a;o.x=clamp(o.x,8,W-8);t=1}if(o.y<8||o.y>H-8){o.a=-o.a;o.y=clamp(o.y,8,H-8);t=1}if(t){if(pa('acid',2)&&!o.ch&&G.ZO.length<14)G.ZO.push({gas:1,x:o.x,y:o.y,r:42,t:0,l:2.2,m:.35,el:'poi'});if(o.bn--<=0){o.dead=1;if(pa('acid',4)&&!o.ch)for(let i=0;i<6;i++)P('acid',{x:o.x,y:o.y,a:i*TAU/6+.3,v:330,m:o.m*.5,r:8,z:20,l:1.4,bn:1,ch:1})}else if(fk('acid','split')&&!o.ch)spread(2,1.2,s=>P('acid',{x:o.x,y:o.y,a:o.a+s,v:330,m:o.m*.35,r:8,z:19,l:1.4,bn:0,ch:1}))}}
  if(o.l<=0||o.x<-40||o.x>W+40||o.y<-40||o.y>H+40){if(o.bm&&o.l<=0)blast(o.x,o.y,o.bm,o.m,o.k);o.dead=1;continue}
  for(const e of g.E){if(e.dead||e.y<-6||o.h?.includes(e))continue;if((e.x-o.x)**2+(e.y-o.y)**2<(e.r+o.r)**2){pop(o,e);if(o.dead)break}}}cull(g.PB);cull(g.E);
 const mg=82*(1+b.mag+.5*num(g.md.kit)),all=(g.wt<1.4&&g.w>1)||g.done;
 for(const i of g.IT){i.t+=dt;const q=Math.sqrt(d2(i,p));if(i.t>.3&&(i.m||q<(i.k==='box'?64:mg)||all&&i.k!=='box')){i.m=1;const v=Math.min(950,280+i.t*420);i.x+=(p.x-i.x)/(q||1)*v*dt;i.y+=(p.y-i.y)/(q||1)*v*dt;if(q<20){i.dead=1;got(i)}}else{i.vy=Math.min(i.k==='box'||i.k==='kit'?34:62,i.vy+220*dt);i.y+=i.vy*dt;if(i.k==='box')i.y=Math.min(i.y,H*.72);if(i.y>H+20)i.dead=1}}cull(g.IT);
 for(const f of g.FX)f.t+=dt;g.FX=g.FX.filter(f=>f.t<f.l);for(const n of g.NU)n.t+=dt;g.NU=g.NU.filter(n=>n.t<.62);for(const s of g.PT){s.t+=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.vx*=1-3*dt;if(s.gv)s.vy+=s.gv*dt;else s.vy*=1-3*dt}if(g.cbT>0&&(g.cbT-=dt)<=0)g.cb=0;if(g.mkT>0)g.mkT-=dt;g.PT=g.PT.filter(s=>s.t<s.l);for(const z of g.ZO){z.t+=dt;if(z.hole&&z.t>=z.l&&pa('hole',2)){blast(z.x,z.y,z.r*1.6,7,'hole');sfx('boom')}if(z.hole&&pa('hole',4)){const e=near(z.x,z.y);if(e){const q=Math.hypot(e.x-z.x,e.y-z.y)||1;z.x+=(e.x-z.x)/q*60*dt;z.y+=(e.y-z.y)/q*60*dt}}}g.ZO=g.ZO.filter(z=>z.t<z.l);
 if(mode==='play'&&!g.done)ask()}
function bossT(e,q){if(e.dv){e.y+=(e.dv>0?620:-420)*q;if(e.y>H-70)e.dv=-1;if(e.dv<0&&e.y<=e.ty){e.y=e.ty;e.dv=0}return}if(e.y<e.ty){e.y+=110*q;return}e.x+=((e.cx||W/2)+Math.sin(e.t*.6)*(e.cx?45:100)-e.x)*q*1.5;const rage=e.h<e.mx*.5;if((e.at-=q)<=0){const B=BOSS[e.bi].a;e.at=ATK[B[e.ai++%B.length]](e,rage)*(rage?.85:1)+(e.fin?.35:.9)}}
/* 0.1초마다: 바닥 효과, 불, 큰 광선 */
function tick(){const g=G,p=g.p;for(const e of[...g.E])if(e.burn>0){e.burn-=.1;if(R()<.34)hit(e,1,'fire',1)}
 if(g.ray>0){for(const e of[...g.E])if(Math.abs(e.x-p.x)<46+e.r&&e.y<p.y)hit(e,g.rm*.6,'lit',1);for(const s of g.EB)if(Math.abs(s.x-p.x)<50&&s.y<p.y)s.dead=1}if(g.scor>0)for(const e of[...g.E])if(Math.abs(e.x-p.x)<22+e.r&&e.y<p.y)hit(e,1.6*(1+.3*plS(5)[0]),'poi',1);
 for(const z of g.ZO){const gr=z.hole&&fk('hole','grow')?1+Math.min(1,z.t/2):1;for(const e of[...g.E]){const dx=z.x-e.x,dy=z.y-e.y,q=Math.hypot(dx,dy);if(z.hole&&!e.isB&&!e.elite&&q<z.r*2&&q>6){const v=q<z.r?6:9;e.x+=dx/q*v;e.y+=dy/q*v;e.bx+=dx/q*v;if(fk('hole','warp')&&!e.wp&&q<z.r*.6){e.wp=1;frz(e,1)}}if(q<z.r+e.r)hit(e,z.hole?gr*((e.isB||e.elite)&&fk('hole','crush')?1.6:1):z.m*.5,z.hole?'hole':z.el,R()<.6)}if(z.hole&&fk('hole','eat'))wipe(z.x,z.y,z.r)}}
function got(i){if(i.k==='xp'){G.xp+=i.v*(1+G.b.xp);sfx('gem');while(G.xp>=1){G.xp--;G.lv++;if(G.b.lvr)G.lvr=5;G.q.push({t:'lv',ti:'레벨 업! Lv.'+G.lv});if(G.b.lvh||G.b.lvF)heal(mhp()*G.b.lvh+G.b.lvF)}}else if(i.k==='coin'){G.gold+=i.v*(1+G.b.gold);sfx('coin')}else if(i.k==='kit'){heal(mhp()*.2*(1+G.b.kitP+.25*num(G.md.kit))+G.b.kitF);if(G.b.kit)G.pow10=10;sfx('heal')}else if(i.k==='box')G.q.push({t:'box'})}
const pa=(k,n)=>num(G.b.pt?.[k])>=n;

/* ---------- 강화 고르기 ---------- */
const skOpen=k=>S.ch+1>=SK[k].o||wS(k)[0]>0,sMax=()=>G.lv>=5?EQMAX:3,mMax=()=>G.lv>=5?MDMAX:3,canS=()=>Object.keys(SK).filter(k=>G.W[k]?G.W[k].l<9:skOpen(k)&&Object.keys(G.W).length<sMax()),canM=()=>Object.keys(MD).filter(k=>G.md[k]?G.md[k]<2:Object.keys(G.md).length<mMax());
function deal(first){const o=[],p=canS().map(k=>[{k},first?(G.W[k]?.4:1):G.W[k]?(FKAT.includes(G.W[k].l+1)?3.4:2.6):1.1]);if(!first)p.push(...canM().map(k=>[{m:k},.85]));while(o.length<3&&p.length){let q=R()*p.reduce((a,x)=>a+x[1],0),i=0;while(i<p.length-1&&(q-=p[i][1])>0)i++;o.push(p.splice(i,1)[0][0])}if(!first)for(const c of o)if(c.k&&G.W[c.k]&&G.W[c.k].l<8&&R()<.08)c.x2=1;while(o.length<3)o.push({x:o.some(c=>c.x==='heal')?'gold':'heal'});return o}
/* 초월 갈래 셋. 짝 모듈을 갖추면 무장 강화가 꼭 하나 섞인다 */
const forks=k=>{const w=G.W[k],a=SK[k].f.map(f=>f[0]).filter((f,i)=>!w.f[f]&&(i<4||rsL(k)>=RSF[i-4])),o=[];if(num(G.md[SK[k].p])>=w.l/3-(w.l>8?1:0)&&!w.arm)o.push('arm');const n=Math.min(3,o.length+2+(R()<.22?1:0));while(o.length<n&&a.length)o.push(a.splice(R()*a.length|0,1)[0]);return o};
/* 한 단계 올린다. 3, 6, 9단계면 갈래를 고르게 줄에 세운다 */
function upS(k){if(!G.W[k]){addS(k);return}const w=G.W[k];if(w.l>=9)return;w.l++;const u=SKUP[w.l];if(u){w.d+=u[0];w.c=1-(1-w.c)*(1-u[1]);w.a+=u[2]}if(FKAT.includes(w.l)){w.d+=w.l>8?.5:.35;G.q.unshift({t:'fork',k,r:w.l/3})}}
function take(c){if(c.k){upS(c.k);if(c.x2)upS(c.k)}else if(c.m){G.md[c.m]=num(G.md[c.m])+1;if(c.m==='hp')heal(mhp()*.25)}else if(c.x==='heal')heal(mhp()*.3);else G.gold+=runGold(SCN(),15)*.04}
function takeF(k,f,r){if(f==='arm'){G.W[k].arm=1;G.W[k].d+=.9}else{G.W[k].f[f]=r;S.dx['k'+k+f]=1}ascend(k,r);if(G.b.fkheal)heal(mhp()*G.b.fkheal)}
/* 보급 상자: 가진 스킬을 1~5개 강화한다. 한 개만 나오면 다음 상자가 좋아진다 */
function boxN(){const q=R()-num(G.b.box5)*.6-num(G.bad)*.1,n=q<.08?5:q<.22?4:q<.52?3:q<.8?2:1;G.bad=n>2?0:num(G.bad)+1;return n}
function boxGo(){const o=[],T={};for(let i=0,n=boxN();i<n;i++){const a=Object.keys(G.W).filter(k=>G.W[k].l+num(T[k])<9);if(!a.length)break;const k=pick(a);T[k]=num(T[k])+1;o.push(k)}return o}
function ask(){while(G.q.length&&mode==='play'){const q=G.q.shift();if(q.t==='lv'){q.c=deal(q.first);if(!q.first&&q.c.every(c=>c.x)){take(q.c[0]);continue}}else if(q.t==='fork'){q.c=forks(q.k);if(!q.c.length)continue;q.both=0;if(R()<.07&&q.c.length>1){q.both=1;q.c=q.c.slice(0,2)}}else{q.c=boxGo();if(!q.c.length){take({x:'gold'});continue}}mode=q.t==='box'?'rl':'pick';G.cur=q;ui.ask(q)}}
function resume(){G.cur=null;mode='play';G.p.inv=Math.max(G.p.inv,.5);ask()}

/* ---------- 판 끝 ---------- */
function end(win){if(mode==='end')return;mode='end';const g=G,o={win,kind:g.kind,n:g.n,lvl:g.lvl,t:g.t,kills:g.kills},r={};sfx(win?'win':'lose');g.gold=Math.round(g.gold);
 if(g.cc||PK[g.kind])plusEnd(g,win,r,o);else if(g.kind==='ch'){const N=wvN(g.n),w=win?N:g.w-1,first=win&&S.ch<g.n,old=num(S.wv[g.n]);S.wv[g.n]=Math.max(old,w);addR(r,runR(g.n,win?15:w*15/N,g.gold));if(win){S.ch=Math.max(S.ch,g.n);const st=1|(g.rv?0:2)|(g.hp>=mhp()*.99?4:0);o.st=st;S.st[g.n]=num(S.st[g.n])|st}o.w=w;o.N=N;o.best=w>old;o.first=first;if(first)o.open=Object.keys(OPEN).filter(k=>OPEN[k]===g.n).concat(Object.keys(SK).filter(k=>SK[k].o===g.n+1).map(k=>'s'+k))}
 else{const L=g.lvl,n=SCN();if(g.kind==='meteor')addR(r,{gold:Math.round(g.gold+(2700+300*n)*1.5)});else if(g.kind==='star')addR(r,{rb:Math.round((win?180:60)+L*(win?60:20)),b:Math.round((win?120:40)+L*30)});else if(g.kind==='surv')addR(r,win?{kp:3+(L/3|0),gem:80+20*L,rb:400+100*L}:{gem:20,gold:3000});else if(win){S.tow=Math.max(S.tow,L+1);addR(r,{gem:30,b:80+L*12,coin:60+L*8,...((L+1)%10===0?{core:2,kp:2,ka:3}:{})})}
  if(win&&g.kind!=='tower'&&L>=num(S.dl[g.kind]))S.dl[g.kind]=L+1}
 if(win&&S.ch>=OPEN.fest)addR(r,{tk:2});cnt('kill',g.kills);o.got=give(r);save();ui.end(o)}
