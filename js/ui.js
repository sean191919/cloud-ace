/* 메뉴, 카드, 결과, 조작 */
const SCR=['home','shop','hud','pick','pause','over','open','opt','bk','dt','gx','rl'];
function show(...a){for(const s of SCR)$(s).hidden=!a.includes(s)}
const D=(c,h='')=>{const d=document.createElement('div');d.className=c;d.innerHTML=h;return d};
/* 시트 한 칸을 화면 요소로 */
const ic=(n,i,c='')=>{const x=SH[n][0],y=ROWS[n];return`<i class="ic ${c}" style="background-image:url(img/${n}.webp);background-size:${x*100}% ${y*100}%;background-position:${(i%x)/(x-1)*100}% ${(i/x|0)/Math.max(1,y-1)*100}%"></i>`};
const coin=n=>ic('items',3,'c')+fmt(n),gm=n=>ic('items',2,'c')+fmt(n),elB=e=>`<u style="--c:${EL[e][1]}">${EL[e][0]}</u>`;

/* ---------- 강화 카드 ---------- */
const afT=(w,af)=>af.map(([a,v])=>`${AFX[a][0]} <b class="up">+${Math.round(v*100)}%</b>`).join('<br>');
const pips=(n,t)=>`<div class="pip">${Array.from({length:t},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</div>`;
function cardsUI(){const ch=G.chest;const sb=G.sub;$('pkT').textContent=sb?sb.t==='s'?'돌파 고르기':'초월 고르기':ch?'정예 보상':'강화';$('pkP').textContent=sb?`${WEAP[sb.k].n}의 갈래를 하나 고르세요`:ch?'높은 등급이 더 잘 나와요':'Lv.'+(G.lv-G.pend+1);
 const wn=5+num(S.rs.rb),ws=Object.keys(G.W),ps=Object.keys(G.ps),slot=(n,i,l,c)=>`<span style="--c:${c}">${ic(n,i)}<em>${l}</em></span>`;
 $('slots').innerHTML=`<div><b>무기</b>${ws.map(k=>slot('weapons',WEAP[k].i,G.W[k].fu?'합':G.W[k].evo?'★':G.W[k].n,EL[WEAP[k].el][1])).join('')}${'<span></span>'.repeat(Math.max(0,(G.wmax||wn)+fuN()-ws.length))}</div><div class="ps"><b>패시브</b><p>${ps.map(k=>slot('modules',PAS[k].i,G.ps[k],'#4aa8ff')).join('')}${'<span></span>'.repeat(Math.max(0,6-ps.length))}</p></div>`;
 const box=$('cards');box.className='n'+opts.length;box.replaceChildren(...opts.map(c=>{const b=document.createElement('button'),k=c.k,w=WEAP[k],o=G.W[k];let nm,art,pip='',ds='',tag='',cls='w',bot='';
  if(w){nm=w.n;art=ic('weapons',w.i);const e=EVO[k][1],hv=G.ps[e];bot=elB(w.el)+`<small class="${hv?'hv':''}">${o&&!o.evo?`초월 ${Math.min(EVW,o.n)}/${EVW}`:'초월 짝'} ${ic('modules',PAS[e].i,'m')}</small>`;
   if(c.t==='n'){tag='신규!';pip=pips(1,3);ds=w.d}else if(c.t==='w'){tag=RAR[c.r][0];pip=pips((o.n+1)%3||3,3);ds=afT(o,c.af)}
   else if(c.t==='f'){const q=fuK(k,c.k2);tag='합체';cls+=' evo fus';nm=FUN[q];art=`<span class="fu2">${ic('weapons',w.i)}${ic('weapons',WEAP[c.k2].i)}</span>`;pip=pips(3,3);ds=`<b class="bn">무기 합체</b>피해 +20%, ${fuT(q)}`;bot=elB(w.el)+elB(WEAP[c.k2].el)}
   else if(c.t==='s'){tag='돌파';cls+=' brk';pip=pips(3,3);ds='<b class="bn">별 3개 달성</b>갈래 3개 중 하나를 골라요'}
   else if(c.t==='e'){tag='초월';cls+=' evo';nm=EVO[k][0];pip=pips(3,3);ds='<b class="bn">초월</b>피해 1.7배, 공격 속도 1.25배에 갈래 하나를 더 골라요'}
   else if(c.t==='b'){tag=RAR[c.r][0];pip=pips(3,3);ds=`<b class="bn">${w.br[c.b][0]}</b>${w.br[c.b][1]}${c.af.length?'<br>'+afT(o,c.af):''}`}
   else{tag=RAR[c.r][0];nm=EVV[c.v][0]+' '+EVO[k][0];pip=pips(3,3);ds=`<b class="bn">${EVV[c.v][0]}</b>${EVV[c.v][1](c.n)}`}}
  else if(c.t==='p'){const p=PAS[k],l=G.ps[k]||0,pr=ws.filter(x=>EVO[x][1]===k&&!G.W[x].evo);cls='p';nm=p.n;art=ic('modules',p.i);tag=l?'':'신규!';pip=pips(l+1,5);ds=p.d.replace(/([+-]\d[\d.]*%?)/g,'<b class="up">$1</b>');bot=pr.length?`<small class="hv">초월 짝 ${pr.slice(0,2).map(x=>ic('weapons',WEAP[x].i,'m')).join('')}</small>`:'<small>패시브</small>'}
  else{cls='p';nm=k==='fix'?'응급 수리':'금화 주머니';art=ic('items',k==='fix'?5:3);ds=k==='fix'?'체력 40% 회복':'금화 40'}
  b.className='card '+cls+(c.r!==undefined?' rk r'+c.r:'');if(c.r!==undefined)b.style.setProperty('--g',RAR[c.r][1]);b.innerHTML=`<div class="nm">${nm}</div><div class="art">${art}${tag?`<span class="tag">${tag}</span>`:''}</div>${pip}<div class="ds"><div>${ds}</div></div><div class="bt">${bot}</div>`;b.onclick=()=>choose(c);return b}));
 $('reroll').innerHTML='↻ '+`다시 뽑기 <b>${G.rolls}</b>`;$('reroll').disabled=!G.rolls;$('dice').disabled=false;
 const f=[...new Set(G.E.filter(e=>FOE[e.k]&&!['rock','slim','mete','ast','arm'].includes(e.k)).map(e=>e.k).concat(G.endless?[]:BIO[bioI()].f))].slice(0,4),bi=G.boss?G.boss.bi:G.endless?G.bossN%6:bioI();
 $('weak').innerHTML=f.map(k=>`<span>${ic('enemies',FOE[k].i)}${elB(FOE[k].w)}</span>`).join('')+`<span class="bs">${ic('bosses',bi)}${elB(BOSS[bi].w)}</span>`}

/* ---------- 결과 ---------- */
function frag(n,k){const o=Object.keys(WEAP).filter(isOpen);k=k||pickOne(o);S.wf[k]=num(S.wf[k])+n;return{w:k,n}}
function end(win,quit){if(mode==='over')return;const g=G;mode='over';if(g.ch){chOver(g,win,quit);return}runPut(null,1);let bonus=win?90+g.stage*55:Math.floor(gT(g)/60)*12;const first=win&&g.stage>S.stage,hx=1+(g.hm||0)*.6;let gems=win?40+(first?300:0):Math.floor(gT(g)/60)*8;if(first)bonus+=150;bonus*=(1+g.b.gold)*hx;fresh();const x2=num(S.dy.c.run)<3?2:1,tk=runStat(g,win);if(win)cnt('win');const tot=Math.floor(g.gold+bonus)*x2;gems*=x2;S.earned+=tot;S.gemE+=gems;
 const got=[],[wvN,wvR,wvG]=g.endless?[0,0,{}]:waveEnd(g,win),lv0=g.al||alv();const[stR0,stGv]=win&&!g.endless?starEnd(g):[[],{}];for(let i=0;i<(win?2+g.hm+(first?2:0):gT(g)>90?1:0)+(g.endless?g.bossN:0);i++)got.push(draw1(g.stage>8));
 const fr=Math.floor(gT(g)/60)+(win?4+(g.stage/3|0):0);if(fr)for(const k of Object.keys(g.W).sort((a,b)=>g.W[b].n-g.W[a].n).slice(0,3))got.push(frag(Math.max(1,Math.round(fr*.6)),k));
 if(g.endless&&g.t>60)got.push(...give({pa:Math.floor(g.t/20)}));if(win)got.push(...give({st:Math.round((6+g.stage)*hx),q:Math.round((6+g.stage*.4)*hx),wo:4+(g.stage/4|0),...(R()<.3?{[pickOne(['kg','kw','kp','kd','kc'])]:1}:{})}));if(first&&g.stage%5===0)got.push(...give({gh:1,ks:1}));got.push(...give(stGv),...give(wvG));if(first&&g.stage%2===0)got.push(...give({co:4,d:6}));const loot=win&&!g.endless?rlLoot(g):null;if(loot)got.push(...loot);
 const news=first?[...Object.keys(OPEN).filter(k=>OPEN[k]===g.stage).map(k=>(WEAP[k]||PAS[k]).n),...Object.values(RES).filter(x=>x.s===g.stage).map(x=>'연구 '+x.n),...(g.stage===2?['끝없는 하늘']:[])]:[];S.kills+=g.kills;if(win)S.stage=Math.max(S.stage,g.stage);S.tot.pw=Math.max(num(S.tot.pw),power());const rec=g.endless&&g.t>S.best;if(g.endless)S.best=Math.max(S.best,Math.floor(g.t));save();
 if(quit){home();return}sfx(win?'win':'lose');$('ovT').textContent=win?'격추 성공!':rec?'새 기록!':'추락했어요';$('over').className='scr veil '+(win||rec?'good':'bad');$('ovD').innerHTML=[['버틴 시간',mmss(g.t)],...(g.endless?[]:[['웨이브'+(wvR&&!win?' (새 기록)':''),wvN+'/'+WAVES]]),['물리친 적',fmt(g.kills)],['도달 레벨',g.lv],[x2>1?'얻은 금화 (2배)':'얻은 금화',fmt(tot)],[x2>1?'얻은 보석 (2배)':'얻은 보석',fmt(gems)],[evN()+' 교환권',tk],['패스 점수','+'+num(g.psx)]].map(r=>`<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('')+(stR0.length?`<div class="ovs">${stR0.map(([t,y,h],i)=>`<i class="${y||h?'on':''}" style="--d:${i*.25}s"><b>★</b>${t}</i>`).join('')}</div>`:'');const an=ACH.filter(achRdy).length+HID.filter(h=>hidOk(h)&&!S.ac['h_'+h[0]]).length;$('ovN').textContent=[news.length?'새로 열림: '+news.join(', '):'',an?`받을 업적 보상 ${an}개`:'',alv()>lv0?`계정 레벨 ${alv()}!`:''].filter(Boolean).join(' / ');$('ovN').hidden=!$('ovN').textContent;$('ovB').replaceChildren(...pack2(got).sort((a,b)=>rank(b)-rank(a)).map(tile));
 const nx=win&&g.stage<LAST;$('ovG').textContent=nx?'다음 스테이지':'다시 출격';$('ovG').onclick=()=>{audio();sfx('tap');if(nx){sel=g.stage+1;if(!hmOk(dif,sel))dif=0}start(nx?sel:g.stage,g.endless)};show('over');if(loot&&!quit)rlLootShow(loot)}
/* ---------- 메뉴 ---------- */
const TABS=[['home','출격','items',8],['plane','격납고','heads',0],['weap','무기','weapons',0],['gear','장비','gear',4],['box','뽑기','chest',4],['town','기지','town',9],['pack','상점','items',3]],SEG={plane:[['plane','비행기'],['pilot','조종사']],weap:[['squad','편성'],['weap','무기 연구'],['fus','합체'],['skin','외형']],gear:[['gear','장비'],['card','카드'],['chip','칩'],['part','부품'],['wing','드론']],box:[['box','뽑기'],['whl','돌림판'],['dig','보물찾기']],pack:[['pack','꾸러미'],['dshop','일일 상점'],['sshop','별동전'],['cur','안내']],town:[['town','기지'],['res','기술'],['trait','특성'],['up','강화'],['awk','각성']],me:[['lv','계정'],['rank','승급'],['bag','가방'],['rec','기록실']],dex:[['dex','적'],['dxw','무기'],['dxg','수집'],['sets','세트']],dun:[['dun','던전'],['ch','도전']],pass:[['pass','패스'],['grow','스토리 펀드'],['mpass','네 가지']],mis:[['att','출석'],['fest','축제'],['mis','일일'],['wmis','주간'],['rmis','반복'],['ach','업적']],ev:[['ev','교환권'],['rush','이번 주'],['dice','여행'],['fish','낚시'],['bingo','빙고'],['pig','저금통']]},segOf=t=>Object.keys(SEG).find(k=>SEG[k].some(q=>q[0]===t))||t;let opBack='box';
document.querySelectorAll('[data-tabs]').forEach(n=>{n.innerHTML=TABS.map(t=>`<button data-t="${t[0]}">${ic(t[2],t[3])}<span>${t[1]}</span></button>`).join('');n.onclick=e=>{const t=e.target.closest('[data-t]')?.dataset.t;if(!t)return;audio();sfx('tap');t==='home'?home():shop(t==='weap'?'squad':t)}});
const wUp=k=>WL(k)<WMAX&&num(S.wf[k])>=WN[WL(k)+1];
const mark=t=>{document.querySelectorAll('[data-t]').forEach(b=>{b.setAttribute('aria-current',b.dataset.t===segOf(t));b.classList.toggle('dot',(SEG[b.dataset.t]||[]).some(q=>pgDot(q[0])))});document.querySelectorAll('[data-gold]').forEach(e=>e.innerHTML=coin(gold()));document.querySelectorAll('[data-gem]').forEach(e=>e.innerHTML=gm(gem()))};
function home(){labs();fresh();G=null;mode='home';show('home');mark('home');sel=clamp(sel,1,Math.min(LAST,S.stage+1));const i=(sel-1)%6,b=BIO[i],bs=BOSS[i];$('ttl').innerHTML=`${rkB()} Lv.${alv()} · 전투력 ${fmt(power())} <i class="rpw${power()<stPw(sel)*HMp[dif]?' lack':''}">권장 ${fmt(stPw(sel)*HMp[dif])}</i>`;$('ttl').className=pgDot('lv')||pgDot('rank')?'dot':'';document.documentElement.dataset.sea=SEA();$('stN').textContent=`${sel}. ${b.n}`;if(!hmOk(dif,sel))dif=0;const sk=stN(dif,sel);$('stS').innerHTML=`<span class="sta st3">${'★'.repeat(sk)}${'☆'.repeat(3-sk)}</span> ${bs.n} 약점 ${elB(bs.w)}`;$('difs').replaceChildren(...HM.map((q,i)=>{const o=hmOk(i,sel),b=B(i===dif?'on':'',o?q[0]:`${q[0]} (별 3개)`,o,()=>{dif=i;sfx('tap');home()});b.style.setProperty('--c',q[1]);return b}));$('cnds').innerHTML=stLine(dif,sel);$('stB').innerHTML=(w=>`<div class="wvb${w>=WAVES?' ok':''}"><b>${w}<small>/${WAVES}</small></b><span>최고 웨이브</span></div>`)(bwOf(dif,sel));$('stP').style.backgroundImage=`linear-gradient(90deg,#0b1638e8 20%,#0b163880),url(img/bg${i}.webp)`;
 const un=Object.keys(OPEN).filter(k=>OPEN[k]===sel).map(k=>(WEAP[k]||PAS[k]).n);$('stR').textContent=sel>S.stage?'첫 격추: 보석 300'+(un.length?', '+un.join(', ')+' 해금':''):'';
 $('prev').disabled=sel<=1;$('next').disabled=sel>=Math.min(LAST,S.stage+1);$('cont').hidden=!runGet();const en=$('endless');en.disabled=S.stage<2;en.textContent=S.stage<2?'끝없는 하늘 (2단계 뒤)':S.best?`끝없는 하늘 ${mmss(S.best)}`:'끝없는 하늘';const sw=$('sweep'),sl=SWEEP-num(S.dy.c.sweep);sw.hidden=sel>S.stage;sw.disabled=sl<=0;sw.textContent=`빠른 완료 ${Math.max(0,sl)}`;$('sideL').replaceChildren(...sideB(0));$('sideR').replaceChildren(...sideB(1));}
/* 설정: 첫 화면과 일시정지에서 함께 쓴다 */
const optUI=()=>document.querySelectorAll('[data-opts]').forEach(e=>{e.innerHTML=[['snd','효과음',S.snd?'켜짐':'꺼짐'],['mus','배경 음악',S.mus?'켜짐':'꺼짐'],['spd','게임 속도',['보통','빠름','아주 빠름'][S.spd]],['sns','조작 감도',['낮음','보통','높음'][S.sns]],['fx','화면 효과',[still?'줄임 (폰 설정)':'모두 (폰 설정)','줄임','모두'][S.fx]]].map(o=>`<button class="alt" data-o="${o[0]}">${o[1]}<b>${o[2]}</b></button>`).join('')+(e.closest('#opt')?'<button class="alt" data-o="bk" style="grid-column:1/-1">다른 폰이나 앱으로<b>기록 옮기기, 백업</b></button>':'')+`<p>${saveT()}</p>`});
document.querySelectorAll('[data-opts]').forEach(e=>e.onclick=q=>{const k=q.target.closest('[data-o]')?.dataset.o;if(!k)return;if(k==='bk'){audio();sfx('tap');bkUI();return}S[k]=k==='snd'||k==='mus'?(S[k]?0:1):(num(S[k])+1)%3;setFx();audio();sfx('tap');save();optUI()});
setInterval(()=>{if(!$('opt').hidden||!$('pause').hidden)document.querySelectorAll('[data-opts] p').forEach(e=>e.textContent=saveT())},1000);
let cur='';
const remain=ms=>{const s=Math.max(0,Math.ceil(ms/1e3));return s>=3600?`${s/3600|0}시간 ${(s%3600)/60|0}분`:s>=60?`${s/60|0}분 ${s%60}초`:s+'초'},skipC=k=>Math.max(5,Math.ceil((S.rq[k].at-Date.now())/60e3)*5);
setInterval(()=>{if(mode!=='shop')return;if(labs()&&cur==='res'&&$('gx').hidden&&$('open').hidden){sfx('lv');redo();return}document.querySelectorAll('[data-at]').forEach(e=>{const k=e.dataset.at;if(S.rq[k])e.textContent='연구 중, '+remain(S.rq[k].at-Date.now())+' 남음'});const f=$('fg');if(f)f.textContent=fmt(freeGem())},1000);
function shop(t,keep){labs();fresh();mode='shop';show('shop');mark(t);keep=keep&&cur===t;cur=t;if(!keep){dF=null;zI=sC=-1}const L=$('list'),y=L.scrollTop,pr=SEG[segOf(t)]||[];
 $('seg').hidden=!pr.length;$('seg').innerHTML=pr.map(q=>`<button data-s="${q[0]}" class="${pgDot(q[0])?'dot':''}" aria-pressed="${q[0]===t}">${q[1]}</button>`).join('');
 const p=PAGE[t];$('shT').textContent=typeof p.t==='function'?p.t():p.t;$('shP').innerHTML=typeof p.d==='function'?p.d():p.d;L.replaceChildren(...p.f(()=>shop(t,1)).filter(Boolean));L.scrollTop=keep?y:0}

const on=(i,f)=>$(i).addEventListener('click',()=>{audio();sfx('tap');f()});
on('prev',()=>{sel--;home()});on('next',()=>{sel++;home()});on('go',()=>start(sel,false));on('endless',()=>start(1,true));on('cont',()=>{const r=runGet();if(r)start(clamp(num(r.stage),1,LAST),!!r.endless,r)});
on('ttl',()=>shop('lv'));on('bagB',()=>shop('bag'));on('cfg',()=>{optUI();show('home','opt')});on('optC',home);
function bkUI(){$('bkM').textContent='';$('bkI').value='';show('home','bk')}
const bkSay=t=>{$('bkM').textContent=t};
on('bkO',async()=>{const c=bkOut();try{await navigator.clipboard.writeText(c);bkSay('복사했어요. 메모 앱에 붙여 두거나 옮길 곳에서 불러오세요.')}catch{$('bkI').value=c;$('bkI').focus();$('bkI').select();bkSay('아래 글자를 모두 선택해 복사하세요.')}});
on('bkP',async()=>{let t=$('bkI').value.trim();if(!t)try{t=await navigator.clipboard.readText()}catch{bkSay('아래 칸에 코드를 붙여 넣고 다시 눌러 주세요.');return}if(bkIn(t)){sfx('win');home();$('bkI').value='';show('home','bk');bkSay('불러왔어요. 지금 기록과 합쳤어요.')}else bkSay('코드가 맞지 않아요. 처음부터 끝까지 복사했는지 봐 주세요.')});on('bkC',home);
$('seg').onclick=e=>{const q=e.target.dataset?.s;if(q){sfx('tap');shop(q)}};on('opC',()=>opBack==='home'?home():shop(opBack));on('sweep',sweep);on('ult',ult);on('dice',dice);on('reroll',()=>{if(mode==='pick'&&!luB&&G.rolls){G.rolls--;roll();cardsUI()}});
function pause(){if(mode!=='play')return;mode='pause';held=false;pid=null;keep(1);save();
 $('blt').innerHTML='<h3>무기</h3>'+Object.keys(G.W).map(k=>{const w=G.W[k],s=[...Object.keys(w.br).map(b=>WEAP[k].br[b][0])];return`<div>${ic('weapons',WEAP[k].i)}<p><b>${w.fu?'[합체] ':''}${w.evo?(EVV[w.ev]?EVV[w.ev][0]+' ':'')+EVO[k][0]:WEAP[k].n} ${w.n}</b><span>피해 ${Math.round(dm(k)*100)}%${s.length?', '+s.join(', '):''}</span></p></div>`}).join('')+`<h3>패시브</h3>`+(Object.keys(G.ps).map(k=>`<div>${ic('modules',PAS[k].i)}<p><b>${PAS[k].n} ${G.ps[k]}/5</b><span>${PAS[k].d}${G.ps[k]>1&&/\d/.test(PAS[k].d)?` (${G.ps[k]}번)`:''}</span></p></div>`).join('')||'<span class="odds">아직 없어요. 레벨이 오르면 카드에서 고를 수 있어요.</span>');optUI();show('hud','pause')}
on('pz',pause);on('res',()=>{mode='play';show('hud')});on('quit',()=>end(false,true));on('ovH',home);
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();if(mode==='pick'||mode==='rl')keep(1)}});addEventListener('blur',()=>{held=false;pid=null});addEventListener('pagehide',pause);

/* ---------- 조작: 움직인 만큼 따라가서 손이 비행기를 가리지 않는다 ---------- */
/* 손가락은 목표 자리(tx, ty)를 옮기고, 비행기는 매 프레임 그 자리로 부드럽게 따라간다 */
const grab=e=>{pid=e.pointerId;held=true;lx=e.clientX;ly=e.clientY;tx=G.p.x;ty=G.p.y};
cv.addEventListener('pointerdown',e=>{if(mode!=='play')return;audio();grab(e);try{cv.setPointerCapture(pid)}catch{}});
cv.addEventListener('pointermove',e=>{if(mode!=='play'||!G)return;if(pid===null&&e.buttons>0)grab(e);if(e.pointerId!==pid)return;const k=W/cv.clientWidth*SNS[S.sns];tx=clamp(tx+(e.clientX-lx)*k,14,W-14);ty=clamp(ty+(e.clientY-ly)*k,60,H-24);lx=e.clientX;ly=e.clientY});
for(const t of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(t,e=>{if(e.pointerId===pid){pid=null;held=false}});
for(const t of['touchstart','touchmove'])cv.addEventListener(t,e=>e.preventDefault(),{passive:false});
for(const t of['gesturestart','contextmenu','dblclick'])document.addEventListener(t,e=>{if(e.target.tagName!=='TEXTAREA')e.preventDefault()});

/* ---------- 반복 ---------- */
let prevT=0,ultV=-1;
function tick(dt){if(mode==='play'){if(pid!==null){const q=1-Math.exp(-dt*42);G.p.x+=(tx-G.p.x)*q;G.p.y+=(ty-G.p.y)*q}
 const lo=.12*(1-.5*pl(4))*(1-num(S.rs.rc)*.2);G.ts+=((held||G.done?1:lo)-G.ts)*Math.min(1,dt*(held?24:12));let k=SPD[S.spd];if(G.hs>0){G.hs-=dt;k*=.05}else if(G.slo>0){G.slo-=dt;k*=.35}
 const all=dt*G.ts*k,n=Math.ceil(all/.026)||1;for(let i=0;i<n&&mode==='play';i++)step(all/n);if(G)fxTick(dt*Math.max(.35,G.ts))}else if(mode==='over'&&G)fxTick(dt)}
/* 화면이 계속 느리면 선명도를 한 단계 낮춰 부드러움을 지킨다. 낮춰도 그대로면 되돌린다 */
let ema=16,slowN=0,was=0,lock=0;
function pace(ms){if(mode!=='play'||lock||ms>200)return;ema+=(ms-ema)*.04;if(++slowN<150)return;slowN=0;if(was){if(ema>was*.93){qual=Math.min(2,qual+.4);lock=1;size();return}was=0}if(ema>21&&qual>1.3){was=ema;qual-=.4;size()}}
function loop(n){requestAnimationFrame(loop);const ms=n-prevT||0;prevT=n;pace(ms);let dt=Math.min(.05,ms/1000);if(Math.abs(dt-1/60)<.0045)dt=1/60;else if(Math.abs(dt-1/120)<.002)dt=1/120;tick(dt);music();if(mode!=='shop')draw(mode==='play'||!G?dt:0);if(G){const u=G.ult|0;if(u!==ultV){ultV=u;$('ult').style.setProperty('--p',u+'%');$('ult').classList.toggle('rdy',u>=100)}}}
async function boot(d){pres();size();new ResizeObserver(size).observe($('app'));if(d?.run)runPut(d.run);sel=Math.min(LAST,S.stage+1);
 const need1=['hangar','items','planes','heads','pilots','bosses','enemies','weapons','modules','fx','gear','wings','meta','town','townbg','chest','icon2','cards','cpack','fair','frame','bg0','bg1','bg2','bg3','bg4','bg5'];let n=0;await Promise.all(need1.map(k=>loadImg(k).then(()=>{$('ldB').style.width=++n/need1.length*100+'%'})));$('load').remove();$('ultI').innerHTML=ic('items',7);home();requestAnimationFrame(loop);link();setTimeout(bake,150)}
window.claude?.hot?.snapshot?.(()=>({run:snap()}));
if(window.claude?.hot?.ready)window.claude.hot.ready(boot);else boot({});
window.ACE={get G(){return G},get mode(){return mode},get S(){return S},get opts(){return opts},get H(){return H},hold(v){held=v},free(){pickAt=-1e9}}; // 시험용
