/* 9.3판 기지: 5, 10, 15단계마다 시설 모습이 바뀌고, 5단계마다 덤 능력이 하나씩 붙는다. 20단계는 금빛으로 빛난다 */
const TWS=['town','town2','town3','town4'],TWQ={hall:['atk',.03],lab:['xp',.03],gold:['gold',.06],wood:['dr',.015],stone:['ult',.05],train:['crit',.015],food:['reg',.3],forge:['weak',.05],gem:['boss',.05],market:['mag',.1],air:['wing',.1],star:['rol',1]};
const twT=l=>Math.min(4,l/5|0),TWA=['','확장','강화','요새화','완성'];
/* 그 단계의 그림. 새 그림이 없으면 있는 것 가운데 가장 가까운 것 */
const twI=(k,l=tL(k),c='')=>{let t=Math.min(3,twT(l));while(t&&!ok(TWS[t]))t--;return ic(TWS[t],TWN[k].i,c)};
const twBonus=b=>{for(const k in TWQ){const t=twT(tL(k));if(t)addB(b,TWQ[k][0],TWQ[k][1]*t)}};
const twPk=k=>{const[a,v]=TWQ[k],l=tL(k),r=TWN[k].r;return`<ul class="abl big">${[1,2,3,4].map(i=>li(l>=i*5,`${i*5}단계 ${TWA[i]}: ${bTx(a,v)}${r?', 생산 +10%':''}`)).join('')}</ul>`};
/* 다음 모습 미리 보기: 그림자로만 */
const twNx=k=>{const l=tL(k),t=twT(l);return l&&t<3?D('twn',`${twI(k,l)}<i>➜</i>${twI(k,(t+1)*5,'shd')}<small>${(t+1)*5}단계에서 모습이 바뀌어요</small>`):null};
/* 올린 뒤 연출. o: 올리기 전 단계 */
function twFx(k,o){const n=tL(k);if(n<=o)return;twP=k;const big=!o||twT(n)>twT(o);if(still||!big){juice('build');if(!still){later2(120,()=>sfx('hamr',1.25));later2(300,()=>sfx('hamr',1.45))}redo();return}
 const V=D('twm t'+twT(n),`<div class="vd"></div><div class="rays"></div><div class="twv"><div class="o">${twI(k,o,o?'':'shd')}</div><div class="n">${twI(k,n)}</div>${'<b class="hm">'+HAM+'</b><b class="hm h2">'+HAM+'</b>'}</div><div class="vt">${o?TWA[twT(n)]+'!':'완공!'}</div><div class="vn">${TWN[k].n} ${n}단계<small>${twT(n)?bTx(...TWQ[k])+(TWN[k].r?', 생산 +10%':''):twD(k,n)}</small></div>`),tm=[],T=(ms,f)=>tm.push(setTimeout(f,ms));V.style.setProperty('--c',['#7fd4ff','#5ff5e0','#b98aff','#ffb21e','#ffe27a'][twT(n)]);let over=0;
 const end=()=>{if(over)return;over=1;tm.forEach(clearTimeout);V.remove();if(mode==='shop'){redo();jPow()}};$('app').append(V);T(400,()=>{V.onclick=end});
 for(let i=0;i<4;i++)T(140+i*230,()=>{sfx('hamr',1+i*.14);navigator.vibrate?.(20);const P=D('ptc');P.innerHTML=ptcH(9,120,-90,110,6,14);V.querySelector('.twv').append(P)});
 T(1120,()=>{V.classList.add('on');sfx(twT(n)>2?'leg4':twT(n)?'legend':'land');if(twT(n))sfx('grwA');navigator.vibrate?.(60);const P=D('ptc');P.innerHTML=ptcH(20+twT(n)*10,200,-330,260,7,18);V.append(P)});T(3000+twT(n)*150,end)}
const later2=(ms,f)=>setTimeout(()=>{if(mode==='shop')f()},ms);
