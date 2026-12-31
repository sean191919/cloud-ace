/* 공통 도구, 저장, 소리 */
const $=i=>document.getElementById(i),R=Math.random,PI=Math.PI,TAU=PI*2;
const rnd=(a,b)=>a+R()*(b-a),clamp=(v,a,b)=>v<a?a:v>b?b:v,fmt=n=>Math.floor(n).toLocaleString('ko-KR');
const mmss=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
let still=false;const setFx=()=>{still=S.fx===1||(S.fx!==2&&matchMedia('(prefers-reduced-motion:reduce)').matches);document.documentElement.classList.toggle('still',still)};
let W=400,H=800,K=1;
const isOpen=k=>S.stage>=(OPEN[k]||0)||(!!WEAP[k]&&num(S.wf[k])>=wSh(k));

/* ---------- 저장: 늘기만 하는 값이라 큰 쪽을 고르면 기기끼리 안전하게 합쳐진다 ---------- */
const KEY='cloud-ace-1',RKEY='cloud-ace-run';
const blank=()=>({v:1,earned:0,spent:0,gemE:0,gemS:0,claim:0,pulls:0,got:{},gr:{},sl:{},rs:{},rq:{},wf:{},wl:{},eq:{},stage:0,best:0,kills:0,runs:0,up:{},own:{p0:1,a0:1},plane:0,pilot:0,snd:1,mus:1,spd:1,sns:1,fx:0,...metaBlank()});
const num=v=>Number.isFinite(+v)?Math.max(0,+v):0;
function merge(a,b){const o=blank();a=mig7(a||{});b=mig7(b||{});for(const k of['earned','spent','gemE','gemS','claim','pulls','stage','best','kills','runs'])o[k]=Math.max(num(a[k]),num(b[k]));
 const mx=(f,k)=>Math.max(num(a[f]?.[k]),num(b[f]?.[k]));
 for(const k in UPS)o.up[k]=Math.min(UPS[k].max,mx('up',k));
 for(const k in WEAP){if(mx('wf',k))o.wf[k]=mx('wf',k);if(mx('wl',k))o.wl[k]=Math.min(WMAX,mx('wl',k))}
 for(const[sl]of SLOT){o.sl[sl]=Math.min(140,mx('sl',sl));for(let i=0;i<6;i++){const k=sl+i;if(mx('got',k)){o.got[k]=mx('got',k);o.gr[k]=Math.min(5,mx('gr',k))}}}
 for(const k in RES){o.rs[k]=Math.min(RES[k].m,mx('rs',k));const q=[a.rq?.[k],b.rq?.[k]].filter(q=>q&&num(q.to)>o.rs[k]).sort((x,y)=>num(x.at)-num(y.at))[0];if(q)o.rq[k]={to:num(q.to),at:num(q.at)}}
 for(const p of[...PLANES,...PILOTS])if(a.own?.[p.id]||b.own?.[p.id])o.own[p.id]=1;
 const s=num(a.runs)||!num(b.runs)?a:b;o.plane=clamp(num(s.plane)|0,0,PLANES.length-1);o.pilot=clamp(num(s.pilot)|0,0,PILOTS.length-1);o.snd=s.snd===0?0:1;o.mus=s.mus===0?0:1;for(const k of["spd","sns"])o[k]=s[k]===undefined?1:clamp(num(s[k])|0,0,2);for(const[sl]of SLOT){const e=s.eq?.[sl];if(e!==undefined&&o.got[sl+(num(e)|0)])o.eq[sl]=num(e)|0}
 o.fx=clamp(num(s.fx)|0,0,2);if(!o.own[PLANES[o.plane].id])o.plane=0;if(!o.own[PILOTS[o.pilot].id])o.pilot=0;return metaMerge(o,a,b,s)}
const lget=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},lset=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch{}};
/* 하던 판: 이 기기와 계정에 함께 적고, 더 나중에 적은 쪽을 쓴다 */
let RUN=lget(RKEY),runT=0,dS=false,dR=false;
const runGet=()=>RUN&&RUN.W&&!RUN.none?RUN:null;
function runPut(r,now){RUN=JSON.parse(JSON.stringify({...(r||{none:1}),at:Date.now()}));lset(RKEY,RUN);dR=true;if(now||Date.now()-runT>15e3){runT=Date.now();push()}}
let S=merge(lget(KEY)||blank(),null),ref=null,rref=null,cloud=false,busy=false,linkS='wait',savedAt=0,saveErr=0,rty=0;
setFx();
const gold=()=>Math.max(0,S.earned-S.spent),gem=()=>Math.max(0,S.gemE-S.gemS);
const CAP=30000,freeGem=()=>Math.min(S.claim?CAP:3000,Math.floor(Math.max(0,Date.now()-S.claim)/60e3*15*(1+num(S.rs.r9)*.2)));
function labs(){let n=0;for(const k in S.rq)if(S.rq[k].at<=Date.now()){S.rs[k]=Math.max(num(S.rs[k]),S.rq[k].to);delete S.rq[k];n++}if(n)save();return n}
/* 모든 성장 효과를 한곳에서 더한다 */
function bonus(){const b={atk:num(S.up.atk)*.07+num(S.rs.r0)*.04,hp:num(S.up.hp)*8+num(S.rs.r1)*10,ult:num(S.up.ult)*.08,gold:num(S.up.gold)*.06+num(S.rs.r3)*.08,rate:num(S.rs.r8)*.02,weak:num(S.rs.r6)*.08,boss:num(S.rs.re)*.07,dr:num(S.rs.ra)*.03,ud:num(S.rs.rd)*.25,crit:0,xp:0,mag:0,reg:0,soft:0,inv:0,calm:0,thorn:0,lvh:0,phy:0,cold:0,hot:0};
 b.crit+=.08*pl(0);b.hp+=35*pl(1);b.gold+=.25*pl(2);b.xp+=.08*pl(2);b.rate+=.12*pl(3);return plusBonus(metaBonus(b))}
/* 계정 저장: 한 번에 하나씩 쓰고, 실패하거나 답이 없으면 5초 뒤 다시 한다 */
const TO=(p,ms=12e3)=>Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(Error('시간 초과')),ms))]),copy=o=>JSON.parse(JSON.stringify(o));
async function push(){if(!cloud||busy)return;busy=true;clearTimeout(rty);try{while(dS||dR){if(dS){dS=false;try{await TO(ref.set(copy(S)))}catch(e){dS=true;throw e}}else{dR=false;try{await TO(rref.set(RUN||{none:1,at:0}))}catch(e){dR=true;throw e}}savedAt=Date.now();saveErr=0}}catch{saveErr=1;rty=setTimeout(push,5e3)}busy=false}
function save(){lset(KEY,S);dS=true;push()}
/* 계정 기록을 읽어 합친다. 다른 기기에서 하고 돌아왔을 때도 부른다 */
let cacheN=0;
async function pull(){const[a,r]=await TO(Promise.all([ref.get(),rref.get()]));if(a.metadata?.fromCache&&(!a.exists||cacheN++<4))throw Error('아직 서버 답이 아님');
 const d=a.exists?a.data():null;S=merge(S,d);lset(KEY,S);if(!d||JSON.stringify(merge(d,null))!==JSON.stringify(S))dS=true;
 const q=r.exists?r.data():null;if(q&&num(q.at)>num(RUN?.at)){if(mode==='home'||mode==='shop'||mode==='load'){RUN=copy(q);lset(RKEY,RUN)}}else if(RUN&&num(RUN.at)>num(q?.at))dR=true;
 cloud=true;linkS='on';if(!dS&&!dR&&!savedAt)savedAt=Date.now();push();if(mode==='home'&&$('opt').hidden)home()}
async function link(n=0){try{const db=await window.claude?.use?.('db');if(!db){linkS='none';return}ref=db.doc('save/me');rref=db.doc('save/run');await pull()}catch{setTimeout(()=>link(n+1),Math.min(30e3,3e3*(n+1)))}}
/* 백업 코드: 모든 기록을 글자로 바꿔 다른 폰이나 앱으로 옮긴다. 불러올 때는 지금 기록과 합쳐 큰 쪽을 남긴다 */
const bkOut=()=>'CLOUD1.'+btoa(unescape(encodeURIComponent(JSON.stringify({s:S,r:runGet()}))));
function bkIn(t){try{t=String(t).replace(/\s+/g,'');if(!t.startsWith('CLOUD1.'))return false;const d=JSON.parse(decodeURIComponent(escape(atob(t.slice(7)))));if(!d||!d.s||d.s.v!==1||!d.s.own)return false;S=merge(d.s,S);if(d.r&&d.r.W&&num(d.r.at)>num(RUN?.at)){RUN=copy(d.r);lset(RKEY,RUN);dR=true}save();return true}catch{return false}}
const saveT=()=>linkS==='none'?window.APP?'이 폰에 저장하고 있어요':'이 기기에만 저장하고 있어요':!cloud?'계정에 연결하는 중이에요':saveErr?'계정 저장 실패, 다시 시도 중이에요':!savedAt?'저장하는 중이에요':'계정에 저장됨 '+new Date(savedAt).toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit'});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&cloud&&(mode==='home'||mode==='shop'))pull().catch(()=>{})});
