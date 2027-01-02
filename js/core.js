/* 공통 도구, 저장, 성장 계산 */
const $=i=>document.getElementById(i),R=Math.random,PI=Math.PI,TAU=PI*2;
const rnd=(a,b)=>a+R()*(b-a),clamp=(v,a,b)=>v<a?a:v>b?b:v,fmt=n=>Math.floor(n).toLocaleString('ko-KR'),p0=v=>Math.round(v*1000)/10+'%',pick=a=>a[R()*a.length|0];
const big=n=>n<1e5?fmt(n):n<1e8?(Math.floor(n/1e3)/10).toLocaleString('ko-KR')+'만':(Math.floor(n/1e6)/100).toLocaleString('ko-KR')+'억',num=v=>Number.isFinite(+v)?Math.max(0,+v):0;
const mmss=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'),dayK=(d=new Date)=>d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate();

/* ---------- 저장: 9판까지의 기록(cloud-ace-1)은 건드리지 않고 새 자리에 적는다 ---------- */
const KEY='cloud-ace-10';
const blank=()=>({v:10,at:0,born:Date.now(),cur:{en:30,gold:3000,gem:900,core:1,coin:60,ke:2,ka:2,kt:1,ko:2,kq:1,kg:2,tk:10,tc:0,rb:0,b0:20,b1:20,b2:20,b3:20,b4:20},enT:Date.now(),
 inv:{'00_0':1,'21_0':1},eq:{0:'00_0',2:'21_0'},sl:[1,1,1,1,1],hl:1,st:{},stG:0,qp:0,wp:{gun:1},mt:['gun','',''],pi:{0:1},pl:{0:1},dr:{},pilot:0,plane:0,ps:[0],dq:[],tr:{},trN:0,rs:{},ch:0,wv:{},cb:{},pity:{top:0,ace:0,inv:0},tow:0,dl:{},sv:0,tut:0,
 pat:Date.now(),day:{k:0,c:{},g:{},d:{}},car:{c:{},g:{}},tot:{},dx:{},short:0,snd:1,mus:1,shake:1,slow:1,sns:1,bs:{},bt:0,pg:0,fg:{},ac:{},pt:{},pq:[],pe:{},pet:-1,pa:[],rl:{},cc:{},wb:{},ev:{},pz:{n:0,b:0},fb:{},wn:12});
const lget=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},lset=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
function fix(d){const b=blank(),o={...b,...(d&&d.v===10?d:{})};for(const k of['cur','inv','eq','wp','pi','pl','dr','tr','rs','wv','cb','pity','dl','tot','dx','st','bs','fg','ac','pt','pe','rl','cc','wb','ev','pz','fb'])o[k]={...(['cur','pity'].includes(k)?b[k]:{}),...(o[k]||{})};/* 15웨이브 시절 기록은 12웨이브에 맞춰 옮긴다 */
 if(d&&num(d.wn)<12)for(const n in o.wv){const N=wvN(+n),O=rush(+n)?10:15;o.wv[n]=+n<=num(o.ch)?N:Math.min(N-1,Math.floor(num(o.wv[n])*N/O))}o.wn=12;for(const k in o.cur)o.cur[k]=num(o.cur[k]);for(let i=0;i<5;i++)o.sl[i]=clamp(num(o.sl[i])|0,1,LVMAX);o.day={k:0,c:{},g:{},d:{},...o.day};o.car={c:{},g:{},...o.car};return o}
let S=fix(lget(KEY)),saveOk=true,cRef=null,cOn=false,cT=0;
function save(){S.at=Date.now();saveOk=lset(KEY,S);if(cOn&&!cT)cT=setTimeout(()=>{cT=0;cRef.set(JSON.parse(JSON.stringify(S))).catch(()=>{})},2500)}
/* 클로드 페이지에서 열면 계정에도 적는다. 더 나중에 적은 기록을 쓴다 */
async function link(){try{const db=await window.claude?.use?.('db');if(!db)return;cRef=db.doc('save/v10');const a=await cRef.get();if(a.exists&&num(a.data()?.at)>num(S.at)&&mode==='home'){S=fix(a.data());lset(KEY,S);show('home')}cOn=true;save()}catch{}}
const bkOut=()=>'CLOUD10.'+btoa(unescape(encodeURIComponent(JSON.stringify(S))));
function bkIn(t){try{t=String(t).replace(/\s+/g,'');if(!t.startsWith('CLOUD10.'))return false;const d=JSON.parse(decodeURIComponent(escape(atob(t.slice(8)))));if(d?.v!==10||!d.cur)return false;S=fix(d);save();return true}catch{return false}}

/* ---------- 재화 ---------- */
const have=k=>num(S.cur[k]),cnt=(k,n=1)=>{today();S.day.c[k]=num(S.day.c[k])+n;S.tot[k]=num(S.tot[k])+n};
function today(){const k=dayK();if(S.day.k!==k)S.day={k,c:{login:1},g:{},d:{}}}
/* 에너지: 6분에 1씩 30까지 저절로 찬다. 충전소에서는 더 넣을 수 있다 */
function enTick(){const n=Date.now(),e=have('en');if(e>=ENMAX){S.enT=n;return}const q=Math.floor((n-S.enT)/1e3/ENSEC);if(q>0){S.cur.en=Math.min(ENMAX,e+q);S.enT+=q*ENSEC*1e3}else if(S.enT>n)S.enT=n}
const can=c=>Object.keys(c).every(k=>have(k)>=c[k]),pay=c=>{if(!can(c))return false;for(const k in c)S.cur[k]-=c[k];return true};
/* 보상 주기. b: 다섯 부위 설계도를 고루, pick: 그 등급 장비 하나(4면 S급 영웅). 화면에 보일 목록을 돌려준다 */
function give(r){const o=[];for(const k in r){const n=Math.round(r[k]);if(!n)continue;if(k==='b'){const c=[0,0,0,0,0];for(let i=0;i<5;i++)c[i]=n/5|0;for(let i=0;i<n%5;i++)c[R()*5|0]++;c.forEach((q,i)=>{if(q){S.cur['b'+i]=have('b'+i)+q;o.push({c:'b'+i,n:q})}})}
 else if(k==='pick'){const q=n>3?[pick(SSET),3]:[R()*4|0,n];o.push(addG(R()*5|0,q[0],q[1]))}else if(k==='rl')for(let i=0;i<n;i++)o.push(addRl());else{S.cur[k]=have(k)+n;o.push({c:k,n})}}return o}
const addR=(a,b,m=1)=>{for(const k in b)a[k]=num(a[k])+b[k]*m;return a};

/* ---------- 장비 ---------- 이름표: 부위 세트 _ 등급 */
const gP=k=>({s:+k[0],t:+k[1],g:+k.slice(3)}),gN=k=>GEAR[+k[1]].n[+k[0]],gC=k=>num(S.inv[k]),gV=(p,l)=>{const s=GEAR[p.t].S;return((s?GSB:GB)[p.g]+(l-1)*(s?GSU:GU)[p.g])/(p.s>1?1:6)},gCap=s=>S.eq[s]?GCAP[gP(S.eq[s]).g]:0;
function addG(s,t,g,n=1){const k=s+''+t+'_'+g,fresh=!S.dx['g'+s+t];S.dx['g'+s+t]=Math.max(num(S.dx['g'+s+t]),g+1);S.inv[k]=gC(k)+n;if(!S.eq[s])S.eq[s]=k;return{g:k,n,fresh}}
const isS=k=>!!GEAR[+k[1]].S,isEq=k=>S.eq[+k[0]]===k,bag=()=>Object.keys(S.inv).filter(k=>gC(k)>0).sort((a,b)=>+b.slice(3)-+a.slice(3)||+isS(b)-+isS(a)||(a<b?-1:1));
/* 합성 재료: 완전히 같은 장비이거나(1) 같은 부위의 그 등급 아무거나(0). 끼운 장비와 S급은 맨 나중에 쓴다 */
function mgI(k){const p=gP(k);if(p.g>=(GEAR[p.t].S?GMAX:GMAX-1))return null;const[mg,n,same]=MG[p.g],ks=(same?[k.slice(0,3)+mg]:bag().filter(x=>x[0]===k[0]&&+x.slice(3)===mg)).sort((a,b)=>isEq(a)-isEq(b)||isS(a)-isS(b)||gC(b)-gC(a)),use=[];let left=n,ha=0;for(const x of ks){const q=Math.max(0,gC(x)-(x===k?1:0)-(isEq(x)&&x!==k?1:0));ha+=q;const t=Math.min(q,left);if(t){use.push([x,t]);left-=t}}return{mg,n,same,use,ha,ok:!left,to:k.slice(0,3)+(p.g+1)}}
function mgDo(k,use){const q=mgI(k);if(!q?.ok||gC(k)<1)return null;const on=isEq(k);S.inv[k]--;for(const[x,n]of use||q.use)S.inv[x]-=n;const p=gP(q.to);addG(p.s,p.t,p.g);if(on)S.eq[p.s]=q.to;for(const x in S.inv)if(S.inv[x]<1)delete S.inv[x];cnt('merge');return q.to}
/* 한꺼번에: 영웅까지만(윗등급은 직접 고르게) */
function mgAll(){const o={};for(let i=0;i<999;i++){const k=bag().filter(k=>+k.slice(3)<3&&mgI(k)?.ok).sort((a,b)=>+a.slice(3)-+b.slice(3))[0];if(!k)break;const t=mgDo(k);o[t]=num(o[t])+1}return Object.keys(o).filter(k=>gC(k)>0).map(k=>({g:k,n:Math.min(o[k],gC(k))})).sort((a,b)=>+b.g.slice(3)-+a.g.slice(3))}
/* 되돌리기: +단계는 같은 색 처음으로 돌아가고 들어간 재료를 돌려준다 [원작] */
const mgB=k=>{const g=+k.slice(3);return g>3&&g<6?3:g>6&&g<10?6:g>10&&g<14?10:0};
function mgBack(k){const b=mgB(k),p=gP(k);if(!b||gC(k)<1)return null;const on=isEq(k),o=[];S.inv[k]--;if(!S.inv[k])delete S.inv[k];const T=k.slice(0,3)+b;S.inv[T]=gC(T)+1;o.push({g:T,n:1});let n=0;for(let g=b;g<p.g;g++)n+=MG[g][1];const M=k.slice(0,3)+MG[b][0];S.inv[M]=gC(M)+n;o.push({g:M,n});if(on)S.eq[p.s]=T;save();return o}
const gScore=k=>{const p=gP(k);return p.g*10+(GEAR[p.t].S?14:0)},gBest=s=>bag().filter(k=>+k[0]===s).sort((a,b)=>gScore(b)-gScore(a))[0];
const gOpts=k=>{const p=gP(k);if(GEAR[p.t].S)return GOSX[p.t][p.s].map((o,i)=>[o,[2,3,6,10,14][i],p.g>=[2,3,6,10,14][i]]);const[a,b]=GOP[p.t][p.s];return[[a,3,p.g>=3],[b,6,p.g>=6],[[a[0],a[0]==='shd'?-4:+(a[1]*.6).toFixed(3)],10,p.g>=10]]};
/* 지금 낀 것보다 좋은 장비 */
const gUp=s=>{const b=gBest(s),k=S.eq[s];return b&&b!==k&&(!k||gScore(b)>gScore(k))?b:''};
const slOk=s=>{const l=S.sl[s],c=SLC(l);return l<gCap(s)&&have('gold')>=c.g&&have('b'+s)>=c.b};
function slUp(s){if(!slOk(s))return false;const c=SLC(S.sl[s]);S.cur.gold-=c.g;S.cur['b'+s]-=c.b;S.sl[s]++;cnt('enh');return true}

/* ---------- 별: 무기, 조종사, 비행기, 드론은 같은 것을 모아 별을 올린다 ---------- 저장은 모은 개수 */
const starOf=(n,T)=>{let s=0;for(const c of T){if(n<c)break;n-=c;s++}return[s,n,T[s]||0]},wS=k=>starOf(num(S.wp[k]),WSTAR),piS=i=>starOf(num(S.pi[i]),PSTAR),plS=i=>starOf(num(S.pl[i]),PSTAR),drS=i=>starOf(num(S.dr[i]),DSTAR);

/* ---------- 상자 ---------- */
const pullPl=()=>{const i=1+(R()*5|0);S.pl[i]=num(S.pl[i])+1;return{pl:i,r:4,fresh:S.pl[i]===1}};
/* 하루 또는 닷새마다 한 번은 무료 [원작] */
const freeB=b=>!!BOX[b].fr&&Date.now()-num(S.fb[b])>=BOX[b].fr*864e5;
function pull1(b){const B=BOX[b],P=S.pity;
 if(B.inv){P.inv=num(P.inv)+1;const q=R()*100;if(P.inv>9||q<B.p[0]){P.inv=0;return pullPl()}if(q>=B.p[0]+B.p[1]){const[c,n]=pick([['coin',60],['rb',30],['gold',3000],['b'+(R()*5|0),40]]);S.cur[c]=have(c)+n;return{c,n,r:1}}if(R()<.4&&S.ch>=OPEN.drone){const i=R()*7|0;S.dr[i]=num(S.dr[i])+1;return{dr:i,r:3,fresh:S.dr[i]===1}}const i=R()*12|0;S.pi[i]=num(S.pi[i])+1;return{pi:i,r:i>5?4:3,fresh:S.pi[i]===1}}
 if(B.q){let q=R()*100,i=0;while(i<6&&(q-=B.q[i])>=0)i++;const T=b+'t';P[T]=num(P[T])+1;if(P[T]>9&&i>B.ten)i=B.ten;if(i<=B.ten)P[T]=0;if(!i)return pullPl();if(i===6&&b==='prt'&&R()<46.8/76.8){S.cur.rb=have('rb')+PRB;return{c:'rb',n:PRB,r:0}}
  const k=pick(Object.keys(SK)),n=PQ[i][1],a=ptS(k)[0],old=num(S.pt[k]);S.pt[k]=old+n;const t=ptS(k)[0];return{pt:k,n,r:[0,5,5,4,3,2,1][i],q:i,fresh:!old,up:t>a}}
 if(b==='egg'){const i=R()*6|0,a=peS(i)[0];S.pe[i]=num(S.pe[i])+1;if(S.pet<0)S.pet=i;return{pe:i,r:a?3:4,fresh:!a}}
 P[b]=num(P[b])+1;P[b+'t']=num(P[b+'t'])+1;if(b==='eli'&&P.eli%20===0){S.cur.ka=have('ka')+1;P.k20=1}let q=R()*100,r=0;while(r<5&&(q-=B.p[r])>=0)r++;
 if(B.ten<5){const lim=B.ten===3?2:4;if(P[b+'t']>=10&&r>lim)r=lim;if(r<=lim)P[b+'t']=0}
 if(B.pw&&P[b]>=B.pw)r=0;if(B.ps&&P[b]>=B.ps&&r>1)r=1;if((B.pw&&r===0)||(B.ps&&r<2))P[b]=0;
 if(r===0){const k=pick(Object.keys(WPN));S.wp[k]=num(S.wp[k])+1;return{w:k,r:5,fresh:S.wp[k]===1}}
 const g=[0,3,3,2,1,0][r];return{...addG(R()*5|0,r===1?pick(SSET):R()*4|0,g),r:r===1?4:g}}
/* 열쇠를 먼저 쓰고 모자란 만큼 보석을 쓴다 */
const bxC=(b,n)=>{if(n<2&&freeB(b))return{k:0,gem:0,f:1};const k=Math.min(n,have(BOX[b].key));return{k,gem:(n-k)*BOX[b].gem}};
function pullN(b,n,free){if(!free){const c=bxC(b,n);if(have('gem')<c.gem)return null;if(c.f)S.fb[b]=Date.now();S.cur[BOX[b].key]-=c.k;S.cur.gem-=c.gem}const o=[];S.pity.k20=0;for(let i=0;i<n;i++)o.push(pull1(b));cnt('box',n);save();return o}

/* ---------- 특성과 연구 ---------- */
const trL=i=>num(S.tr[i]),trPool=ace=>TR.map((t,i)=>i).filter(i=>trL(i)<TMAX[TR[i][1]]&&(ace?TR[i][1]>2:TR[i][1]<3));
function trDraw(ace){const P=trPool(ace);if(!P.length)return null;if(ace){if(!pay({core:1}))return null}else{if(!pay({gold:TRC(S.trN)}))return null;S.trN++}const q=R(),w=ace?(q<TRWA?4:3):q<TRW[0]?0:q<TRW[1]?1:2,an=TR.reduce((a,t,i)=>a+(t[1]>2?trL(i):0),0),fx1=ace?TR2[an]:TR1[S.trN-1];let c=P.filter(i=>TR[i][1]===w);if(!c.length)c=P;const i=P.includes(fx1)?fx1:pick(c);S.tr[i]=trL(i)+1;cnt('trait');let core=0;if(!ace&&S.trN%TRCORE===0){S.cur.core=have('core')+1;core=1}save();return{i,l:S.tr[i],core}}
const rsL=k=>num(S.rs[k]),rsN=()=>Object.values(S.rs).reduce((a,b)=>a+num(b),0),rsOk=k=>{const c=RSC(rsL(k));return rsL(k)<RSMAX&&have('gold')>=c.g&&have('rb')>=c.rb};
function rsUp(k){if(!rsOk(k))return false;const c=RSC(rsL(k));S.cur.gold-=c.g;S.cur.rb-=c.rb;S.rs[k]=rsL(k)+1;cnt('rs');return true}

const hlOk=()=>{const c=HLC(S.hl);return S.hl<HLMAX&&have('coin')>=c.coin&&have('gold')>=c.g};
function hlUp(){if(!hlOk())return false;const c=HLC(S.hl);S.cur.coin-=c.coin;S.cur.gold-=c.g;S.hl++;return true}

/* ---------- 모든 성장 더하기 ---------- */
function stat(){const b={atkF:100+12*(S.hl-1),hpF:1000+90*(S.hl-1),atkP:.03*(S.hl/40|0),hpP:.03*((S.hl+20)/40|0),dF:0,lvF:0,kitF:0,kitP:0,cd:0,crit:.05,critd:.5,dr:0,eva:0,boss:0,mob:0,area:0,gold:0,xp:0,mag:0,skd:0,rr:1,start:0,lvh:0,drop:0,patrol:0,box5:0,wk:{},wx:{}};
 const add=([k,v])=>{if(k==='all'){b.atkP+=v;b.hpP+=v}else if(k==='ah'){b.atkF+=v;b.hpF+=v*6}else b[k]=num(b[k])+v};
 for(let s=0;s<5;s++){const k=S.eq[s],l=S.sl[s];if(!k)continue;b[s<2?'atkF':'hpF']+=gV(gP(k),Math.min(l,gCap(s)));for(const[o,,on]of gOpts(k))if(on){if(o[0]==='shd'){b.shd=b.shd&&o[1]>0?Math.min(b.shd,o[1]):num(b.shd)+o[1]||o[1]}else add(o)}}
 TR.forEach((t,i)=>{const l=trL(i);if(!l)return;add([t[2][0],t[2][1]*l]);if(l>=TSP[t[1]]){if(t[3][0]==='shd')b.shd=b.shd?Math.min(b.shd,t[3][1]):t[3][1];else add(t[3])}});
 for(const k in WPN){const[s]=wS(k);if(!s)continue;b.wk['x'+k]=1;if(S.mt.includes(k)){b['el_'+SK[k].el]=num(b['el_'+SK[k].el])+.1*s;b.critd+=.1*s;b.wx[k]=.2*(s-1)}b.atkF+=25*s}
 for(let i=0;i<12;i++){const[s]=piS(i);b.hpF+=150*s;if(i===S.pilot&&s){b['el_'+PILOT[i].el]=num(b['el_'+PILOT[i].el])+.1*s;b.critd+=.1*s}}
 for(let i=0;i<6;i++){const[s]=plS(i);b.atkF+=[0,80,120,180,280,400][s];b.hpF+=[0,300,450,700,1100,1600][s];if(s&&S.ps.includes(i)&&PLANE[i].t[1])add([PLANE[i].t[1][0],PLANE[i].t[1][1]*(1+.25*(s-1))])}
 for(const i of S.dq){const[s]=drS(i);b.atkF+=50*s;b.hpF+=300*s}
 plusStat(b,add);
 for(const k in SK)b.wx[k]=(1+num(b.wx[k]))*(1+.02*rsL(k));b.atkF+=10*rsN();b.hpF+=60*rsN();
 b.atkP+=.02*num(S.bs[4]);b.hpP+=.02*num(S.bs[4]);b.dr=Math.min(.6,b.dr);b.eva=Math.min(.45,b.eva);b.cd=Math.min(.5,b.cd);b.atk=b.atkF*(1+b.atkP);b.hp=Math.round(b.hpF*(1+b.hpP));return b}
/* 전투력: 공격 몫과 체력 몫. 1장 시작 기록이 1,700쯤 되게 맞춘다 */
function power(b=stat()){const el=['phy','fire','ice','ele','lit','poi'].reduce((a,e)=>a+num(b['el_'+e]),0)/3,mt=S.mt.filter(Boolean),sk=mt.length?mt.reduce((a,k)=>a+b.wx[k],0)/mt.length:1,rs=Object.keys(SK).reduce((a,k)=>a+b.wx[k],0)/11;
 const a=b.atk*(1+b.skd)*(1+el*.6)*(.5*sk+.5*rs)*(1+Math.min(1,b.crit)*b.critd)/(1-b.cd)*(1+b.boss*.4+b.mob*.3+b.area*.5)*(1+.15*(mt.length-1))*plusP(),h=b.hp/(1-b.dr)/(1-b.eva);return Math.round(a*3.5+h*.27)}

/* ---------- 순찰: 12시간까지 쌓인다 ---------- */
const PATH=8,patH=()=>clamp((Date.now()-S.pat)/36e5,0,PATH),patR=(h=patH())=>{const c=Math.max(1,S.ch),m=1+num(stat().patrol);return{gold:Math.floor((2700+500*c)*h*m),b:Math.floor((22+8*c)*h*m),rb:S.ch>=OPEN.rs?Math.floor((8+1.6*c)*h*m):0,coin:Math.floor((12+2.5*c)*h*m),ke:Math.floor(h/4*m)}};
/* ---------- 스테이지 보상 ---------- */
const runGold=(n,w)=>Math.round((2500+600*n)*(w/15)**1.2),runR=(n,w,g=0)=>({gold:runGold(n,w)+g,b:Math.round((25+9*n)*w/15),rb:S.ch>=OPEN.rs?Math.round((10+1.6*n)*w/15):0,coin:Math.round((15+2.5*n)*w/15),ke:w>14.9?2:w>=9?1:0,gem:w>14.9?20:0}); // w는 그 판을 15로 본 진행도
const cbR=(n,i)=>[{gem:60,ke:2,b:60,gold:1000},{gem:80,ka:2,gold:1000+300*n},{gem:150,ka:3,kt:1,kq:1,...(n%5===0?{kp:2,core:1}:{})}][i],cbN=(n,i)=>num(S.wv[n])>=[...midW(n),wvN(n)][i]&&!S.cb[n+'_'+i];
/* 스테이지 별 3개 [원작]: 클리어, 부활 없이, 체력 가득. 3개마다 보상 */
const stAll=()=>Object.values(S.st).reduce((a,b)=>a+(b&1)+(b>>1&1)+(b>>2&1),0),stR=i=>({gem:[10,20,30][i%3]*3,...[{b:100},{ke:5},{ka:1},{kt:1},{rb:80},{core:1}][i%6]});
/* 한눈에 할 일이 있는지 */
const bxO=b=>({inv:OPEN.inv,prt:OPEN.prt,qtm:OPEN.prt,egg:OPEN.egg})[b]??OPEN.box,redGear=()=>[0,1,2,3,4].some(slOk)||[0,1,2,3,4].some(s=>{const b=gBest(s);return b&&b!==S.eq[s]&&gScore(b)>gScore(S.eq[s]||'00_0')+.1})||bag().some(k=>mgI(k)?.ok),redBox=()=>S.ch>=OPEN.box&&Object.keys(BOX).some(b=>S.ch>=bxO(b)&&(have(BOX[b].key)>0||freeB(b))),redTech=()=>S.ch>=OPEN.tech&&((have('gold')>=TRC(S.trN)&&trPool(0).length>0)||(have('core')>0&&trPool(1).length>0)||(S.ch>=OPEN.rs&&Object.keys(SK).some(rsOk)));
const dayP=()=>DAY.reduce((a,[k,,n,p])=>a+(num(S.day.c[k])>=n?p:0),0),carV=j=>[S.ch,power(),num(S.tot.enh),S.trN,rsN(),num(S.tot.box)][j],carN=()=>{let n=0;for(const r of CAR)for(let j=0;j<6;j++)if(r[j+1]&&S.car.c[r[0]+'_'+j])n++;return n*10};
const redDay=()=>{today();return DAYR.some(([p],i)=>dayP()>=p&&!S.day.g[i])},redCar=()=>{for(const r of CAR)for(let j=0;j<6;j++)if(r[j+1]&&carV(j)>=r[j+1]&&!S.car.c[r[0]+'_'+j])return true;return CARR.some(([p],i)=>carN()>=p&&!S.car.g[i])};
