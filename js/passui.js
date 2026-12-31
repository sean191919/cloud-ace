/* 패스와 임무 화면: 세 줄 시즌 패스, 스토리 펀드, 네 가지 패스, 일일/주간/반복 임무. 돈을 내는 줄도 모두 무료로 열려 있다 */

/* ---------- 받을 것 ---------- */
const passN=a=>'fap'[a];
const passList=()=>{const o=[];for(let l=1;l<=passLv();l++)for(let a=0;a<3;a++)if(!S.ps.g[passN(a)+l])o.push([l,a]);return o},passX=()=>Math.max(0,Math.floor(num(S.ps.x)/PLV)-PMAX-num(S.ps.g.x));
const growList=()=>{const o=[];for(let l=1;l<=Math.min(LAST,S.stage);l++)for(let a=0;a<2;a++)if(!S.gg[passN(a)+l])o.push([l,a]);return o};
const takeP=a=>a.flatMap(([l,n])=>{if(S.ps.g[passN(n)+l])return[];S.ps.g[passN(n)+l]=1;return give(passR(l,n))}),takeG=a=>a.flatMap(([l,n])=>{if(S.gg[passN(n)+l])return[];S.gg[passN(n)+l]=1;return give(growR(l,n))});

/* ---------- 표 조각 ---------- */
const PCO={g:'#6f86c9',m:'#a03be0',st:'#4b8fe0',co:'#e88a12',pa:'#4b8fe0',sk:'#d8469a',ks:'#e88a12',kg:'#2f8bff',kw:'#a03be0',kp:'#a03be0',kd:'#2f8bff',kc:'#a03be0',tk:'#e88a12',b:'#a03be0',d:'#2f8bff',cp:'#a03be0'};
/* 한 칸: on이면 받을 수 있고, got이면 받은 것. 누르면 그 칸만 받는다 */
const pCell=(r,got,on,key)=>`<button class="pc${got?' got':on?' rdy':''}" data-k="${key}" ${on&&!got?'':'disabled'} aria-label="${Object.keys(r).map(k=>RN[k]+' '+r[k]).join(', ')}${got?', 받음':''}">${Object.keys(r).map(k=>`<span class="pt" style="--c:${PCO[k]||'#4f6fc0'}">${cic(k)}<em>${fmt(r[k])}</em></span>`).join('')}</button>`;
const pRow=(l,on,cells,x='')=>`<div class="pr3 n${cells.length}${on?' on':''}${x}"><i class="hx"><b>${l}</b></i>${cells.join('')}</div>`;
const pHead=a=>D('pr3 ph n'+(a.length-1),a.map(t=>`<b>${t}</b>`).join(''));
/* 표 상자: 안에서만 넘어간다. 처음 열면 받을 칸이나 지금 단계로 간다. */
function pBox(html,take){const b=D('pbox',html);b.onclick=e=>{const k=e.target.closest('.pc:not(:disabled)')?.dataset.k;if(!k)return;audio();take(k.split('|'))};
 setTimeout(()=>{const t=b.querySelector('.rdy')?.closest('.pr3')||b.querySelector('.now');if(t)b.scrollTop=Math.max(0,t.offsetTop-b.clientHeight/2+36)});return b}
const hero=(c,ti,sub,art)=>D('phero '+c,`<div class="rays"></div><div class="pht"><h3>${ti}</h3><p>${sub}</p></div><div class="pha">${art}</div>`);

/* ---------- 시즌 패스 ---------- */
PAGE.pass={t:'',d:'',f:re=>{const L=passList(),x=passX(),lv=passLv(),mx=lv>=PMAX,B0=300;
 const buy=()=>{if(passLv()>=PMAX||gem()<B0)return;S.gemS+=B0;S.ps.x=num(S.ps.x)+PLV;save();juice('lv');re()};
 const rows=Array.from({length:PMAX},(_,i)=>{const l=i+1,o=lv>=l;return pRow(l,o,[0,1,2].map(a=>pCell(passR(l,a),S.ps.g[passN(a)+l],o,l+'|'+a)),l===Math.max(1,lv)?' now':'')+(l===lv||(!lv&&l===1)?mx?'':`<div class="pbuy"><button data-buy ${gem()<B0?'disabled':''} aria-label="보석 300개로 한 단계 올리기">${cic('m','c')}${B0}</button></div>`:'')}).join('');
 const bx=pBox(rows,([l,a])=>got(takeP([[+l,+a]]),'pass',l+'단계 보상'));bx.querySelector('[data-buy]')?.addEventListener('click',()=>{audio();buy()});
 return[hero('sea','시즌 패스',`남은 시간: ${30-(DAY()-27)%30}일`,ic('planes',S.plane)),
  D('plv',`<i class="hx big"><b>${lv}</b></i><div><span>출격과 임무로 레벨이 올라요</span>${prog(mx?PLV:num(S.ps.x)%PLV,PLV)}</div><small>오늘 출격<br>${num(S.dy.c.psx)}/${PRC}</small>`),
  pHead(['무료','','고급 패스','프리미엄']),bx,
  allB(L.length+x,()=>{const o=takeP(L);if(x){S.ps.g.x=num(S.ps.g.x)+x;o.push(...give({m:150*x}))}got(o,'pass','패스 보상')},'일괄 수령'),D('odds pnote',`세 줄 모두 무료예요. ${PMAX}단계를 넘으면 ${PLV}점마다 보석 150개를 받아요.`)]}};

/* ---------- 스토리 펀드: 단계를 처음 깰 때마다 ---------- */
PAGE.grow={t:'',d:'',f:()=>{const L=growList(),all=Array.from({length:LAST},(_,i)=>num(growR(i+1,1).m)).reduce((a,b)=>a+b,0);
 return[hero('fund','스토리 펀드',`모두 깨면 보석 ${fmt(all)}개!`,ic('icon2',20)),pHead(['단계','일반 보상','프리미엄 보상']),
  pBox(Array.from({length:LAST},(_,i)=>{const l=i+1,o=S.stage>=l;return pRow(l,o,[0,1].map(a=>pCell(growR(l,a),S.gg[passN(a)+l],o,l+'|'+a)),l===Math.min(LAST,S.stage+1)?' now':'')}).join(''),([l,a])=>got(takeG([[+l,+a]]),'grow',l+'단계 보상')),
  allB(L.length,()=>got(takeG(L),'grow','펀드 보상'),'일괄 수령')]}};

/* ---------- 네 가지 패스 ---------- */
let pxK='star';
PAGE.mpass={t:'네 가지 패스',d:'별, 던전, 뽑기, 기지마다 따로 오르는 패스예요. 모두 무료예요.',f:re=>{const L=pxL(),p=PX.find(x=>x[0]===pxK),v=p[3](),tk=(p,i,a)=>{S.gg['px'+p[0]+i+'_'+a]=1;return give(pxR(i,a))},nx=p[4].findIndex(t=>v<t);
 return[chips(PX.map(x=>[x[0],x[1],L.some(q=>q[0]===x)]),pxK,v=>{pxK=v;re()}),D('odds top2',`${p[2]} ${fmt(v)}`),pHead(['목표','기본','에이스']),
  pBox(p[4].map((t,i)=>pRow(t,v>=t,[0,1].map(a=>pCell(pxR(i,a),S.gg['px'+p[0]+i+'_'+a],v>=t,i+'|'+a)),i===nx?' now':'')).join(''),([i,a])=>got(tk(p,+i,+a),'mpass')),
  allB(L.length,()=>got(L.flatMap(x=>tk(...x)),'mpass'),'일괄 수령')]}};

/* ---------- 임무 ---------- */
/* 바로가기: 임무마다 할 수 있는 화면 */
const GOTO={pat:'pat',dun:'dun',up:'weap',box:'box',chal:'ch',merge:'gear',enh:'gear',tw:'town',whl:'whl',pk:'pack'},goTo=k=>{sfx('tap');GOTO[k]?shop(GOTO[k]):home()};
const MSN={mis:{per:()=>S.dy,list:MDs,act:ACT,p:DP,pt:actPt},wmis:{per:()=>S.wk,list:MWs,act:ACTW,p:WP,pt:actPtW}};
const msRdy=(q,l)=>misDone(q.per(),l)&&!q.per().g['m_'+l[0]],msAct=q=>q.act.map((_,i)=>i).filter(i=>q.pt()>=q.act[i][0]&&!q.per().g['a_'+i]);
const msTake=(q,l)=>{q.per().g['m_'+l[0]]=1;S.ps.x=num(S.ps.x)+q.p;return give(l[3])},msBox=(q,i)=>{q.per().g['a_'+i]=1;return give(q.act[i][1])};
/* 임무를 받으면 점수가 올라 새 상자가 열리므로 상자는 나중에 센다 */
const msAll=q=>{const o=[];for(const l of q.list())if(msRdy(q,l))o.push(...msTake(q,l));for(const i of msAct(q))o.push(...msBox(q,i));return o};
const tLeftDay=()=>864e5-((Date.now()-new Date().getTimezoneOffset()*60e3)%864e5),hms=ms=>{const s=Math.max(0,ms/1e3|0),z=n=>String(n).padStart(2,'0');return`${z(s/3600|0)}:${z((s%3600)/60|0)}:${z(s%60)}`},rstT=t=>t==='mis'?hms(tLeftDay()):`${6-(DAY()+3)%7}일 ${hms(tLeftDay())}`;
setInterval(()=>{if(mode==='shop'&&(cur==='mis'||cur==='wmis')){const e=$('rstT');if(e)e.textContent=rstT(cur)}},1000);
function msPage(t){const q=MSN[t],pt=q.pt(),L=q.list(),n=L.filter(l=>msRdy(q,l)).length+msAct(q).length,mx=q.act[q.act.length-1][0];
 const bar=D('mbar',`<div class="mln"><i style="width:${Math.min(100,pt/mx*100)}%"></i></div><i class="hx big"><b>${pt}</b></i>`);
 q.act.forEach(([at,r],i)=>{const g=q.per().g['a_'+i],y=pt>=at&&!g,b=B('mbx'+(g?' got':y?' rdy':''),ic('chest',(g?5:0)+Math.min(4,i))+`<b>${at}</b>`,!g,()=>y?got(msBox(q,i),t,at+'점 상자'):(sfx('tap'),$('mbI').innerHTML=`${at}점 상자`+rws(r,1)));b.setAttribute('aria-label',at+'점 상자');bar.append(b)});
 const info=D('mbi','상자를 누르면 들어 있는 것을 볼 수 있어요.');info.id='mbI';
 const row=l=>{const dn=q.per().g['m_'+l[0]],y=msRdy(q,l),v=num(q.per().c[l[0]]);return line(`<i class="hx pt2"><b>${l[0]==='log'?10:15}</b></i>`,l[1],prog(v,l[2])+rws(l[3]),dn?'완료':y?'받기':'바로가기',!dn,()=>y?got(msTake(q,l),t,'패스 점수 +'+q.p):goTo(l[0]),'mq '+(dn?'done':y?'hotl':'nav'))},rk=l=>q.per().g['m_'+l[0]]?2:msRdy(q,l)?0:1;
 return[bar,info,D('rst',`갱신까지 <b id="rstT">${rstT(t)}</b>`),allB(n,()=>got(msAll(q),t,'임무 보상')),...[...L].sort((a,b)=>rk(a)-rk(b)).map(row)]}
PAGE.mis={t:'일일 임무',d:'임무를 받을 때마다 활약 점수와 패스 점수가 올라요.',f:()=>msPage('mis')};
PAGE.wmis={t:'주간 임무',d:'월요일마다 새 임무 9개가 나와요.',f:()=>msPage('wmis')};
const rpTake=r=>{const n=rpN(r),o={};S.gg['rp_'+r[0]]=num(S.gg['rp_'+r[0]])+n;addR(o,r[3],n);return give(o)};
PAGE.rmis={t:'반복 임무',d:'채울 때마다 끝없이 받아요.',f:()=>{const R0=RPT.filter(r=>rpN(r)>0);return[allB(R0.length,()=>got(R0.flatMap(rpTake),'rmis','임무 보상')),...RPT.map(r=>{const q=rpN(r),v=num(S.tot[r[0]])%r[2];return line('',`${r[1]} ${fmt(r[2])}${q>1?` x${q}`:''}`,prog(q?r[2]:v,r[2])+rws(r[3]),q?'받기':'바로가기',true,()=>q?got(rpTake(r),'rmis'):goTo(r[0]),'mq '+(q?'hotl':'nav'))})]}};

Object.assign(DOT,{pass:()=>passList().length>0||passX()>0,grow:()=>growList().length>0,mis:()=>MSN.mis.list().some(l=>msRdy(MSN.mis,l))||msAct(MSN.mis).length>0,wmis:()=>MSN.wmis.list().some(l=>msRdy(MSN.wmis,l))||msAct(MSN.wmis).length>0,rmis:()=>RPT.some(r=>rpN(r)>0)});
