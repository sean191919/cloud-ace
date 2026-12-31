/* 보물 룰렛: 정예나 보스를 잡고 주운 상자를 열면 1~5개가 무작위로 강화된다.
   효과는 화면이 돌기 전에 이미 적용되어 있어서, 건너뛰거나 앱이 꺼져도 잃지 않는다. */
const RLP=[[.42,.28,.17,.09,.04],[.14,.29,.28,.18,.11]]; // 개수별 확률: 정예 상자, 보스 상자
const RLN=['','보물상자','두 배 보물!','세 배 보물!','황금 보물!','대박! 다섯 개!'],rlC=n=>RAR[n-1][1];
/* 네잎클로버와 행운 조종사가 있으면 많이 나올 확률이 오른다 */
function chN(q,l=1){const p=RLP[q>1?1:0];let x=R()/l;for(let n=5;n>1;n--)if((x-=p[n-1])<0)return n;return 1}
/* 하나 고르기: 초월할 수 있는 무기가 먼저, 다음은 가진 무기와 패시브 가운데 무작위 */
function rlPick(){const Q=G.evq||(G.evq=[]),ev=Object.keys(G.W).find(k=>canEvo(k)&&!Q.includes(k));if(ev){Q.push(ev);return{t:'e',k:ev,r:4}}
 const a=[...Object.keys(G.W).filter(k=>G.W[k].n<WCAP).map(k=>[G.W[k].evo?1.4:2.4,'w',k]),...Object.keys(G.ps).filter(k=>G.ps[k]<5).map(k=>[1.3,'p',k])];if(!a.length)return{t:'x',k:'cash'};
 let s=sum(a.map(x=>x[0]))*R(),i=0;while((s-=a[i][0])>0&&i<a.length-1)i++;const[,t,k]=a[i];if(t==='p')return{t,k};
 const r=rarR(.07,.24,.62);return(G.W[k].n+1)%3===0&&left(k).length?{t:'b',k,b:pickOne(left(k)),r:Math.max(1,r),af:[]}:{t:'w',k,r,af:rndAf(k,r)}}
const rlIc=c=>c.t==='b'?brI(c.k,c.b):c.t==='e'?evoI(c.k):WEAP[c.k]?ic('weapons',WEAP[c.k].i):PAS[c.k]?ic('modules',PAS[c.k].i):ic('items',3);
function rlTx(c){const w=WEAP[c.k];return c.t==='e'?[EVO[c.k][0],'초월 준비 끝! 이어서 갈래를 골라요']:c.t==='b'?[`${w.n} 돌파`,`<b class="up">${w.br[c.b][0]}</b> ${w.br[c.b][1]}`]:c.t==='w'?[`${w.n} ${G.W[c.k].n}단계`,afT(0,c.af).replace('<br>',', ')]:c.t==='p'?[PAS[c.k].n,`${G.ps[c.k]}/5단계, ${PAS[c.k].d}`]:['금화 주머니','금화 40']}
function rlOpen(){const q=G.cq?.shift()||1,n=chN(q,1+.12*(G.ps.luck||0)+.2*pl(5)),it=[];G.chest--;G.rl={n};held=false;pid=null;
 const fill=[...Object.keys(G.W),...Object.keys(G.ps)].map(k=>rlIc({k}));for(let i=0;i<n;i++){const c=rlPick();if(c.t!=='e')grant(c);const[a,b]=rlTx(c);it.push({h:rlIc(c),a,b,r:c.r??1})}
 const gd=Math.round(n*(8+G.stage*3)*(1+G.b.gold));G.gold+=gd;G.msg=null;cnt('chest');if(n>4)cnt('ch5');mode='rl';keep(1);draw();
 rlShow({n,it,fill,box:q>1?4:1,t:q>1?'보스 보물상자':'정예 보물상자',gd,done:()=>{G.rl=null;nextUp()}})}
/* 마지막 보스의 상자: 싸움이 끝난 뒤라 성장 재료가 1~5개 나온다 */
const RLL=s=>[{g:300+s*90},{m:70+s*5},{kg:1},{kw:1},{kc:1},{kp:1},{q:9+(s/3|0)},{co:2+(s/10|0)},{w:5+(s/5|0)},{wo:14,so:10},{st:25}];
function rlLoot(g){const n=chN(2,1+.12*(g.ps.luck||0)),a=RLL(g.stage).sort(()=>R()-.5).slice(0,n),o=[];for(const r of a)o.push(...give(r).slice(0,1));cnt('chest');if(n>4)cnt('ch5');save();return o}
const rlTi=x=>x.w?[ic('weapons',WEAP[x.w].i),WEAP[x.w].n,'조각 '+x.n]:[cic(x.c),RN[x.c],fmt(x.n)+'개'];
function rlLootShow(L){const it=L.map(x=>{const[h,a,b]=rlTi(x);return{h,a,b,r:L.length-1}}),fill=['g','m','kg','kw','kc','kp','co','st','wo'].map(c=>cic(c));rlShow({n:L.length,it,fill,box:4,t:'보스 보물상자',done:()=>show('over')})}

/* ---------- 연출: 상자가 떨어지고, 개수만큼 보석이 켜지고, 불빛이 돌다가 하나씩 멈춘다 ---------- */
const RLS=[0,1,2,3,7,11,15,14,13,12,8,4]; // 4x4 테두리를 시계 방향으로
let rlM=[],rlNow=null;const rlHit=(e,c)=>{e.classList.remove(c);void e.offsetWidth;e.classList.add(c)};
function rlShow(o){const E=$('rl'),n=o.n,T=(ms,f)=>rlM.push(setTimeout(f,ms)),F=D('');F.id='rlF';$('rlF')?.remove();rlM.forEach(clearTimeout);rlM=[];E.className='scr n'+n;E.append(F);E.style.setProperty('--c',rlC(1));$('rlT').className='';$('rlT').textContent=o.t;$('rlB').replaceChildren();$('rlR').replaceChildren();
 $('rlP').innerHTML=[1,2,3,4,5].map(i=>`<i style="--p:${rlC(i)}"></i>`).join('');const pip=[...$('rlP').children];
 // 멈출 칸: 서로 다른 자리
 const pos=[...RLS.keys()].sort(()=>R()-.5).slice(0,n),cell=RLS.map((g,i)=>{const j=pos.indexOf(i),d=D('rc',j<0?o.fill[(i*5+3)%o.fill.length]:o.it[j].h);d.style.gridArea=`${(g/4|0)+1}/${g%4+1}`;if(j>=0)d.style.setProperty('--g',RAR[o.it[j].r][1]);return d}),box=D('rx in',cA(o.box,0));$('rlG').replaceChildren(...cell,box);
 const row=j=>{const x=o.it[j],d=D('rr',`${x.h}<div><b>${x.a}</b><span>${x.b}</span></div>`);d.style.setProperty('--g',RAR[x.r][1]);$('rlR').append(d)};let shown=0;
 const fin=()=>{rlM.forEach(clearTimeout);rlM=[];E.style.setProperty('--c',rlC(n));pip.forEach((p,i)=>p.classList.toggle('on',i<n));cell.forEach((c,i)=>c.className='rc'+(pos.includes(i)?' win':''));while(shown<n)row(shown++);box.className='rx op';box.innerHTML=cA(o.box,1);E.classList.add('end');$('rlT').textContent=n>1?RLN[n]:o.t;if(n>4)$('rlT').className='bigT';
  if(!still){let h='';const pt=k=>`<div class="ptc">${Array.from({length:k},()=>`<i style="--x:${rnd(-200,200)|0}px;--y:${rnd(-320,300)|0}px;--d:${rnd(.6,1.3).toFixed(2)}s;--s:${rnd(7,17)|0}px"></i>`).join('')}</div>`,cn=k=>Array.from({length:k},()=>`<div class="cn" style="--x:${rnd(0,94)|0}%;--d:${rnd(1.2,2.4).toFixed(2)}s;--w:-${rnd(0,2).toFixed(2)}s;--s:${rnd(24,44)|0}px">${ic('items',3)}</div>`).join('');
   if(n===2)h='<div class="bm b1"></div><div class="bm b2"></div>';if(n===3)h='<div class="sw" style="--d:0s"></div><div class="sw" style="--d:.18s"></div><div class="sw" style="--d:.36s"></div>';if(n===4)h='<div class="rays"></div>'+cn(16);if(n>4)h='<div class="rb"></div><div class="sw" style="--d:0s"></div><div class="sw" style="--d:.2s"></div>'+cn(26);F.innerHTML=h+pt(10+n*9)}
  sfx(['','o0','o1','o3','legend','o4'][n]);if(n>4)sfx('jack');rlNow=null;$('rlB').replaceChildren(B('go small',`받기${o.gd?` ${ic('items',3,'c')}+${fmt(o.gd)}`:''}`,true,()=>{sfx('tap');rlClose()}))};
 rlNow=still?null:fin;rlDone=o.done;show(...(mode==='over'?['over','rl']:['hud','rl']));if(still){fin();return}
 sfx(o.box>1?'holy':'slam');let t=420;T(t,()=>{box.className='rx sh'});for(let i=1;i<=n;i++){t+=i>3?380:210;T(t,()=>{pip[i-1].classList.add('on');E.style.setProperty('--c',rlC(i));rlHit(E,'bump');sfx(o.box>1?'u4':'u0',2**([0,0,2,4,7,12][i]/12))})}t+=220;
 // 불빛: 첫 번째는 두 바퀴 돌며 느려지고, 다음부터는 반 바퀴 넘게 더 간다
 let at=0;for(let j=0;j<n;j++){let k=(pos[j]-at+12)%12;k+=j?(k<6?12:0):24;for(let s=1;s<=k;s++){const u=s/k,c=(at+s)%12;t+=j?16+62*u**4:22+130*u**5;T(t,()=>{cell.forEach(x=>x.classList.remove('hi','tr'));cell[c].classList.add('hi');cell[(c+11)%12].classList.add('tr');cell[(c+10)%12].classList.add('tr');if(s%2||u>.8)sfx('flip')})}at=pos[j];t+=60;T(t,()=>{cell.forEach(x=>x.classList.remove('hi','tr'));rlHit(cell[pos[j]],'win');row(j);shown=j+1;sfx(o.it[j].r>2?'epic':'gem')});t+=130}
 T(t+160,fin)}
let rlDone=null;function rlClose(){rlM.forEach(clearTimeout);rlM=[];rlNow=null;const f=rlDone;rlDone=null;$('rlF')?.remove();f?.()}
$('rl').addEventListener('click',e=>{if(!e.target.closest('button')&&rlNow){const f=rlNow;rlNow=null;f()}});
