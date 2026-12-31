/* 9판: 무기 합체, 신의 주조, 운석 폭격 던전, 보스 두 겹 탄막, 운에 맡기기.
   저장: 합체한 횟수는 도감 기록 S.dx['u_짝'], 주조 단계는 S.fo[부위]. */

/* ---------- 무기 합체: 초월한 무기 둘을 하나로. 속성 짝마다 이름과 합체기가 다르다 ---------- */
const FUN={phy_phy:'티탄의 행진',phy_fire:'수르트의 대검',phy_ice:'요툰의 철퇴',phy_ele:'토르의 전차',phy_lit:'미카엘의 창',phy_poi:'바실리스크의 송곳니',fire_fire:'무간지옥',fire_ice:'태초의 균열',fire_ele:'티폰의 포효',fire_lit:'수리야의 전차',fire_poi:'유황의 강',
 ice_ice:'핌불베트르',ice_ele:'폭풍의 눈',ice_lit:'오로라의 심판',ice_poi:'스틱스의 서리',ele_ele:'인드라의 분노',ele_lit:'제우스의 창',ele_poi:'누에의 울음',lit_lit:'천 개의 태양',lit_poi:'루시퍼의 낙하',poi_poi:'니드호그의 둥지'};
const FUD={phy:'거대한 창 다섯 자루가 꿰뚫어요',fire:'유성 여섯 개가 떨어져요',ice:'모든 적이 얼고 총알이 지워져요',ele:'번개 아홉 줄기가 내리쳐요',lit:'굵은 광선이 앞을 태워요',poi:'독안개 네 곳이 피어나요'};
const FUA={phy:d=>{const e=near(G.p.x,G.p.y),a=e?Math.atan2(e.y-G.p.y,e.x-G.p.x):-PI/2;spread(5,.24,s=>P('phy',{sp:'lance',a:a+s,v:640,d,r:18,z:84,pc:999,h:[]}));sfx('slash')},
 fire:d=>{for(let i=0;i<6;i++){const e=pickOne(foes());if(e)G.ZO.push({met:1,x:clamp(e.x+rnd(-16,16),10,W-10),y:e.y,r:74,t:.4+i*.1,d})}},
 ice:d=>{clearB(G.p.x,G.p.y,260);fx('burst',G.p.x,G.p.y,240,{f:8,l:.45});for(const e of foes()){hit(e,d*.8,'ice');stun(e,1.4)}sfx('slash')},
 ele:d=>{for(let i=0;i<9;i++)later(i*.07,()=>{const e=pickOne(foes());if(e){fx('zap',0,0,0,{pt:[e.x+rnd(-60,60),-10,e.x+rnd(-20,20),e.y*.5,e.x,e.y],l:.2});boom(e.x,e.y,46,d*.8,'ele',9);sfx('zap')}})},
 lit:d=>{G.tb={t:1.6,d:d*.32};sfx('beam')},poi:d=>{for(let i=0;i<4;i++){const e=pickOne(foes());if(e)G.ZO.push({gas:1,x:e.x,y:e.y,r:80,t:3.6,t0:3.6,d:d*.17})}}};
const FUE=Object.keys(EL),fuK=(a,b)=>[WEAP[a].el,WEAP[b].el].sort((x,y)=>FUE.indexOf(x)-FUE.indexOf(y)).join('_'),FUL=[1,3,8,20,50],fuLv=k=>FUL.filter(n=>num(S.dx['u_'+k])>=n).length,fuT=k=>{const[a,b]=k.split('_');return a===b?FUD[a]+' (두 배)':FUD[a]+', '+FUD[b]},FUT=7;
/* 아직 합체하지 않은 초월 무기가 둘 이상이면 센 순서로 짝을 짓는다 */
const fuCan=()=>{const a=Object.keys(G.W).filter(k=>G.W[k].evo&&!G.W[k].fu).sort((x,y)=>G.W[y].n-G.W[x].n);return a.length>1?a.slice(0,2):null},fuN=()=>Object.values(G.W).filter(w=>w.fu).length>>1;
function fuPut(a,b){G.W[a].fu=b;G.W[b].fu=a;const k=fuK(a,b),nd=dxAdd('u_'+k);if(nd)dS=true;cnt('fuse');G.fut=1;shake=10;fx('ring',G.p.x,G.p.y,H*.7,{l:.6});say((nd?'도감 등록! ':'합체! ')+FUN[k],2.2,'#ff6a4a');sfx('ult')}
/* 7초마다 합체기. 두 속성의 기술이 이어서 터진다 */
function fuTick(dt){if(!fuN())return;G.fut=num(G.fut)-dt;if(G.fut>0)return;if(!foes().length){G.fut=.3;return}G.fut=FUT;
 for(const a in G.W){const b=G.W[a].fu;if(!b||a>b||!G.W[b])continue;const k=fuK(a,b),[x,y]=k.split('_'),d=(dm(a)+dm(b))*30*(1+.15*(fuLv(k)-1));fx('ring',G.p.x,G.p.y,150,{l:.4});dp0(k);if(x===y)FUA[x](d*1.9);else{FUA[x](d);later(.45,()=>{if(foes().length)FUA[y](d)})}}}
const dp0=k=>{if(!G.msg)say(FUN[k],.7,'#ffb35a')};
DXL.dxu=()=>Object.keys(FUN).map(k=>['u_'+k,fuLv(k),i=>({m:100+i*60,co:2+i*2})]);
PAGE.fus={t:()=>`무기 합체 ${dxCnt('dxu').join('/')}`,d:'한 판에서 무기 둘을 초월하면 합체 카드가 나와요. 무기 칸도 하나 비어요.',f:()=>{const g=D('fug');g.append(...Object.keys(FUN).map(k=>{const[a,b]=k.split('_'),l=fuLv(k),n=num(S.dx['u_'+k]),x=D('fuc'+(l?'':' no'),`<div>${elB(a)}<i>+</i>${elB(b)}</div><b>${FUN[k]}</b><small>${fuT(k)}</small>${stars(l)}<em>${l<5?`${n}/${FUL[l]}번`:'최대'}</em>`);x.style.setProperty('--a',EL[a][1]);x.style.setProperty('--b',EL[b][1]);return x}));
 const n=dxRdy('dxu');return[D('sec lit','<h4>합체하면</h4><small>두 무기 피해 +20%, 7초마다 합체기가 터져요. 많이 합체할수록 별이 차고 합체기가 별마다 15% 세져요.</small>'),allB(n,()=>got(dxTake('dxu'),'fus','합체 도감 보상')),g]}};
DOT.fus=()=>dxRdy('dxu')>0;

/* ---------- 신의 주조: 전설 등급부터 부위마다 세 단계 ---------- */
const FOG=4,FOC=[[2,60,20],[4,120,45],[6,200,90]],FO={cannon:['헤파이스토스의 불씨',['적을 처치하면 10% 확률로 크게 터져요','모든 피해 +10%','체력이 90% 이상이면 모든 피해 +20%']],armor:['스틱스에 담근 몸',['맞으면 2초 뒤 체력을 4% 회복해요','최대 체력 +60','되살아나면 그 판 동안 모든 피해 +30%']],engine:['헤르메스의 깃털',['체력이 낮을수록 빨라져요. 공격 속도 최대 +25%','공격 속도 +5%','맞을 때 8% 확률로 피해요']],
 wing:['우로보로스의 매듭',['치명타로 처치하면 체력을 1% 회복해요','받는 피해 -5%','25초마다 방패가 생겨요']],radar:['오딘의 한쪽 눈',['정예와 보스를 잡을 때마다 그 판 치명타 확률 +3%','정예와 보스 피해 +12%','체력이 8% 남은 정예와 보스를 바로 처형해요']],charm:['피닉스의 재',['패시브 하나를 갖고 출격해요','경험치 +6%','초월하거나 합체하면 체력 30% 회복, 10초 동안 모든 피해 +25%']]};
const FOB={cannon:['atk',.1],armor:['hp',60],engine:['rate',.05],wing:['dr',.05],radar:['boss',.12],charm:['xp',.06]},foL=sl=>{const e=eqG(sl);return e&&e.g>=FOG?Math.min(3,num(S.fo[sl])):0};
function foBonus(b){for(const sl in FOB)if(foL(sl)>1)addB(b,...FOB[sl])}
/* 제물: 끼우지 않은 영웅 등급 장비. S급은 쓰지 않는다 */
const foSac=()=>Object.keys(S.ie).filter(k=>{const p=itP(k);return p&&p.g===3&&p.i<3&&itN(k)>0}).map(k=>[k,itN(k)-(S.eg[itP(k).sl]===k?1:0)]).filter(x=>x[1]>0),foSN=()=>sum(foSac().map(x=>x[1]));
const foOk=sl=>{const l=num(S.fo[sl]),c=FOC[l],e=eqG(sl);return!!c&&!!e&&e.g>=FOG&&foSN()>=c[0]&&have('q'+slI(sl))>=c[1]&&have('co')>=c[2]};
function foUp(sl){if(!foOk(sl))return false;const c=FOC[num(S.fo[sl])];let n=c[0];for(const[k,h]of foSac()){const u=Math.min(n,h);S.iu[k]=num(S.iu[k])+u;n-=u;if(!n)break}pay('q'+slI(sl),c[1]);pay('co',c[2]);S.fo[sl]=num(S.fo[sl])+1;cnt('up');cnt('forge');save();return true}
function foSec(sl){const e=eqG(sl),l=num(S.fo[sl]),c=FOC[l],op=e.g>=FOG,d=D('sec sga'+(op?' lit':''),`<h4>신의 주조: ${FO[sl][0]} ${Math.min(3,l)}/3</h4><ul class="abl big">${FO[sl][1].map((t,i)=>li(op&&l>i,`${i+1}단계: ${t}`)).join('')}</ul>${!op?'<small class="lack">전설 등급부터 주조할 수 있어요</small>':c?`<span class="cost"><i class="${foSN()<c[0]?'lack':''}">${gIc(sl,0)}영웅 장비 ${c[0]}<small>/${fmt(foSN())}</small></i></span>`+cost([['q'+slI(sl),have('q'+slI(sl)),c[1]],['co',have('co'),c[2]]]):'<small>끝까지 주조했어요</small>'}`);
 if(op&&c)d.append(B('go small',`${l+1}단계 주조하기`,foOk(sl),()=>{if(foUp(sl)){juice('legend','신의 주조!');redo()}}),D('odds','영웅 장비는 끼우지 않은 것만 쓰고, S급은 쓰지 않아요.'));return d}
/* 전투 */
function foInit(){G.fo={c:0,t:12};for(const[sl]of SLOT)G.fo[sl]=foL(sl);if(G.fo.charm&&!Object.keys(G.ps).length){const k=pickOne(Object.keys(PAS).filter(isOpen));G.ps[k]=1;if(dxAdd('p_'+k))dS=true}}
const foPow=()=>{const f=G.fo;return f?(f.cannon>2&&G.p.hp>=maxhp()*.9?1.2:1)*(f.rv?1.3:1)*(f.b>0?1.25:1):1},foRate=()=>G.fo?.engine?1+.25*(1-clamp(G.p.hp/maxhp(),0,1)):1;
function foKill(e,c){const f=G.fo;if(!f)return;if(f.cannon&&R()<.1&&e.y>0)later(.05,()=>boom(e.x,e.y,72,60,'phy',13));if(f.radar&&(e.isB||e.elite))f.c+=.03;if(f.wing&&c)G.p.hp=Math.min(maxhp(),G.p.hp+maxhp()*.01)}
const foDodge=()=>{if(!(G.fo?.engine>2)||R()>.08)return false;G.p.inv=.6;fx('ring',G.p.x,G.p.y,70,{l:.3});if(!G.msg)say('회피!',.5,'#9fe8ff');return true},foHurt=()=>{if(G.fo?.armor)later(2,()=>{if(G.p.hp>0)G.p.hp=Math.min(maxhp(),G.p.hp+maxhp()*.04)})},foRev=()=>{if(G.fo?.armor>2)G.fo.rv=1},foEvo=()=>{if(G.fo?.charm>2){G.p.hp=Math.min(maxhp(),G.p.hp+maxhp()*.3);G.fo.b=10}};
function foTick(dt){const f=G.fo;if(!f)return;if(f.b>0)f.b-=dt;if(f.wing>2&&(f.t-=dt)<=0){f.t=25;if(!G.sh){G.sh=1;sfx('card')}}}

/* ---------- 운석 폭격: 갑옷 조각을 벗기고, 부수면 쪼개진다. 다 부수면 보상 시간 ---------- */
const AST=[[62,1500],[36,300],[21,80]];
function astIn(s,x,y,o={}){const[r,h]=AST[s],a=rnd(.5,2.6),v=[62,96,128][s],e=foe('ast',x,y,{s0:s,r,sp:rnd(-.8,.8),vx:Math.cos(a)*v*(R()<.5?-1:1),vy:Math.sin(a)*v,ft:3,...o});e.hp=e.mx=h*hard();if(!s)for(let i=0;i<7;i++){const m=foe('arm',x,y,{par:e,an:i*TAU/7,r:21});m.hp=m.mx=130*hard()}return e}
/* 던전에서 매 순간: 차례로 두 덩이(깊은 단계는 세 덩이) */
function astTick(dt){if(G.bon>0){G.bon-=dt;G.p.inv=1;if((G.bct=num(G.bct)-dt)<=0){G.bct=.07;drop('coin',rnd(18,W-18),-14,8+G.stage*3)}if(G.bon<=0)G.done=1;return}
 const N=G.ch.l>=12?2:1,big=G.E.some(e=>e.k==='ast'&&!e.dead&&e.s0<2);G.asc=num(G.asc);if(G.asc<N&&G.t>1&&!big){astIn(0,rnd(110,W-110),-70);G.asc++;say(`거대 운석 ${G.asc}/${N}`,1.4,'#9fe8ff');G.warn=1.4;sfx('warn');return}
 if(G.asc>=N&&!G.E.some(e=>e.k==='ast'&&!e.dead)){G.EB=[];G.bon=4;G.lim=0;say('보상 시간!',2,'#ffd84a');sfx('legend')}}
function astMove(e,d,dt){if(e.k==='arm'){const q=e.par;if(q.dead){e.dead=1;fx('boom',e.x,e.y,30,{l:.3});return}e.an+=1.1*d;e.x=q.x+Math.cos(e.an)*(q.r+15);e.y=q.y+Math.sin(e.an)*(q.r+15);return}
 e.x+=e.vx*d;e.y+=e.vy*d;if(e.x<e.r&&e.vx<0||e.x>W-e.r&&e.vx>0)e.vx*=-1;const b=e.s0?H-50:H*.62;if(e.y<e.r+70&&e.vy<0&&e.in||e.y>b&&e.vy>0)e.vy*=-1;if(e.y>e.r+70)e.in=1;if(!e.s0&&e.in&&(e.ft-=d)<=0){e.ft=Math.max(1.6,2.8-G.ch.l*.04);ring(e,9+Math.min(7,G.ch.l/4|0),105,R())}}
function astKill(e){if(e.k==='arm'){drop('coin',e.x,e.y,3+G.stage);return}sfx('boom');shake=e.s0?5:13;fx('ring',e.x,e.y,e.r*3.4,{l:.4});spark(e.x,e.y,e.s0?12:34,520);for(let i=0;i<(e.s0?2:7);i++)drop('coin',e.x+rnd(-e.r,e.r),e.y+rnd(-e.r,e.r),5+G.stage*1.5);if(e.s0<2)for(let i=0;i<3;i++)astIn(e.s0+1,clamp(e.x+(i-1)*e.r*.6,30,W-30),e.y,{in:1,vx:(i-1)*90+rnd(-30,30),vy:rnd(-110,-40)*(i%2?-1:1)});if(!e.s0)drop('heal',e.x,e.y)}
function astDraw(e){const{x,y,r}=e;if(e.k==='arm'){dp('g_green',x,y,.7,0,.6,1);dp('armr',x,y,r/56,e.an*2);if(e.fl>0)dp('armr',x,y,r/56,e.an*2,.7,1);return}
 dp('g_cyan',x,y,r/15,0,.8,1);dp('astr',x,y,r/58,e.lt*e.sp);dp('g_cyan',x,y,r/(26+4*Math.sin(G.t*5)),0,1,1);dp('g_cyan',x,y,r/60,0,1,1);if(e.fl>0)dp('astr',x,y,r/58,e.lt*e.sp,.55,1);bar(x-r*.8,y-r-14,r*1.6,e.s0?5:9,e.hp/e.mx,'#2fd8ff','#dff9ff')}

/* ---------- 보스: 틈이 엇갈린 두 겹 고리와 조준탄 다발 ---------- */
ATK.dring=(b,h)=>{const n=h?26:22;for(let j=0;j<3;j++)later(j*.95,()=>{const o=R()*TAU;for(let k=0;k<2;k++)for(let i=0;i<n;i++)if((i+k*(n>>1))%n>3)shoot(b.x,b.y,o+i*TAU/n,k?92:128,6.5,1);later(.4,()=>fan(b,h?5:3,.11,215))});return 3.6};
ORD.forEach((o,i)=>o.splice(1+i%2,0,'dring'));

/* ---------- 운에 맡기기: 셋 중 하나가 무작위로 골라지는 대신 덤이 붙는다 ---------- */
let luB=0;
function dice(){if(mode!=='pick'||luB||performance.now()-pickAt<300)return;const n=opts.length,t=R()*n|0,c=opts[t],E=[...$('cards').children],fin=()=>{luB=0;if(mode!=='pick')return;cnt('dice');if(c.t==='w'||c.t==='b'){if(c.r<3){c.r++;if(c.t==='w')c.af=rndAf(c.k,c.r);else if(!c.af.length){const x=pickOne(WEAP[c.k].af);c.af=[[x,AFX[x][1][0]]]}}}else G.p.hp=Math.min(maxhp(),G.p.hp+maxhp()*.12);pickAt=-1e9;choose(c)};
 if(still){fin();return}luB=1;E.forEach(b=>b.disabled=true);$('reroll').disabled=$('dice').disabled=true;const N=n*3+t;let i=0;const go=()=>{if(mode!=='pick'){luB=0;return}E.forEach(x=>x.classList.remove('dc'));E[i%n].classList.add('dc');sfx('tap');if(i++<N)setTimeout(go,40+i*i*1.6);else{E[t].classList.add('dcw');sfx('epic');setTimeout(fin,380)}};go()}
