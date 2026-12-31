/* 7판 규칙: 낱개 장비와 합성, 뽑기 5종, 스테이지 별, 조종사 영입, 기지, 도감 세트, 행사.
   화면은 plusui.js에 있다. 저장은 늘기만 하는 값이라 얻은 수(ie)와 써 버린 수(iu)를 따로 적는다. */
const tL=k=>num(S.tw[k]),wSh=k=>GW.includes(k)?40:20;

/* ---------- 능력 이름 ---------- */
const BT={atk:['모든 피해',1],hp:['최대 체력',0],rate:['공격 속도',1],crit:['치명타 확률',1],boss:['정예와 보스 피해',1],weak:['약점 피해',1],dr:['피해 줄이기',1],reg:['1초마다 체력 회복',0],gold:['얻는 금화',1],xp:['얻는 경험치',1],mag:['끌어오는 거리',1],ult:['필살기 충전',1],wing:['드론 피해',1],lvh:['레벨 업마다 체력 회복',1],hot:['화염, 빛 피해',1],cold:['냉기, 전기 피해',1],phy:['물리, 독 피해',1],life:['한 판 부활 횟수',0],lvs:['시작 레벨',0],ults:['필살기를 가득 채우고 출격',2],thorn:['맞을 때 주변 폭발 위력',1],inv:['맞은 뒤 무적 시간(초)',0],soft:['적 총알 느리게',1],calm:['손을 뗀 동안 공격 속도',1],rol:['다시 뽑기',0]};for(const e in EL)BT['el_'+e]=[EL[e][0]+' 무기 피해',1];
const bTx=(k,v)=>{const b=BT[k];return b[1]>1?b[0]:`${b[0]} +${b[1]?Math.round(v*1000)/10+'%':Math.round(v*100)/100}`};
const resD=(k,l)=>RES[k].d?RES[k].d(l):bTx(RES[k].b[0],RES[k].b[1]*l);
const addB=(b,k,v)=>{if(k.startsWith('el_'))b.el[k.slice(3)]=(b.el[k.slice(3)]||0)+v;else b[k]=(b[k]||0)+v};

/* ---------- 장비: 이름표는 부위 + 종류 + _등급 ---------- */
const itP=k=>{const m=/^([a-z]+)([0-5])_([0-7])$/.exec(k);return m&&GEAR[m[1]]?{sl:m[1],i:+m[2],g:+m[3]}:null},itN=k=>Math.max(0,num(S.ie[k])-num(S.iu[k])),itS=k=>{const p=itP(k);return p?(p.g+1)*(p.i>2?1.3:1):0};
const slI=sl=>SLOT.findIndex(s=>s[0]===sl),eqG=sl=>itP(S.eg[sl]||'');
const items=sl=>Object.keys(S.ie).filter(k=>{const p=itP(k);return p&&(!sl||p.sl===sl)&&itN(k)>0}).sort((a,b)=>itS(b)-itS(a)||(a<b?-1:1));
function mkIt(sl,i,g){const k=sl+i+'_'+g,fresh=!S.got[sl+i];S.got[sl+i]=num(S.got[sl+i])+1;S.ie[k]=num(S.ie[k])+1;if(!S.eg[sl])S.eg[sl]=k;return{it:k,n:1,g,fresh}}
const rSl=()=>SLOT[R()*6|0][0],mkS=(set,g=3)=>mkIt(rSl(),set||3+(R()*3|0),g);
/* 출격이나 상자 보상으로 나오는 장비 하나 */
function draw1(luck){const q=R()*(luck?.8:1);return mkIt(rSl(),R()*3|0,q<.015?3:q<.1?2:q<.4?1:0)}
/* 합성: 이름과 등급이 모두 같은 장비끼리만. 희귀까지는 3개, 영웅부터는 2개 */
function mgI(k){const p=itP(k);if(!p||p.g>6)return null;const nd=p.g<3?3:2,n=itN(k);return{need:nd,have:Math.min(nd,n),use:[[k,Math.min(nd,n)]],ok:n>=nd,to:p.sl+p.i+'_'+(p.g+1)}}
function merge1(k){const m=mgI(k);if(!m||!m.ok)return null;const p=itP(k),on=S.eg[p.sl]===k;for(const[q,n]of m.use)S.iu[q]=num(S.iu[q])+n;S.ie[m.to]=num(S.ie[m.to])+1;if(on)S.eg[p.sl]=m.to;cnt('merge');cnt('up');return{it:m.to,n:1,g:p.g+1}}
const mgAuto=()=>items().filter(k=>mgI(k)?.ok).sort((a,b)=>itP(a).g-itP(b).g||(S.eg[itP(b).sl]===b)-(S.eg[itP(a).sl]===a));
function mergeAll(){const m={};for(let n=0;n<600;n++){const k=mgAuto()[0];if(!k)break;const r=merge1(k);for(const[q,c]of[[r.it,1]])m[q]=(m[q]||0)+c}return Object.keys(m).filter(k=>itN(k)>0).map(k=>({it:k,n:Math.min(m[k],itN(k)),g:itP(k).g})).sort((a,b)=>b.g-a.g)}
const best=sl=>{const b=items(sl)[0];return b&&itS(b)>itS(S.eg[sl]||'')?b:null};
/* 강화: 금화와 그 부위의 설계도가 함께 든다. 끼운 장비의 등급이 높을수록 더 높이 올릴 수 있다 */
const enC=sl=>{const l=num(S.sl[sl]);return{g:Math.round(40*1.085**l*(1-.02*tL('forge'))),q:2+(l/4|0)}},enCap=sl=>{const e=eqG(sl);return e?LCAP[e.g]:0},enOk=sl=>{const c=enC(sl);return num(S.sl[sl])<enCap(sl)&&gold()>=c.g&&have('q'+slI(sl))>=c.q};
function enh(sl){if(!enOk(sl))return false;const c=enC(sl);S.spent+=c.g;pay('q'+slI(sl),c.q);S.sl[sl]=num(S.sl[sl])+1;cnt('enh');cnt('up');return true}
/* 등급이 오를 때마다 하나씩 열리는 부가 옵션 7개. 장비마다 다르다 */
const GOB={atk:[['atk',.03],['atk',.05],['atk',.08]],hp:[['hp',12],['hp',20],['hp',35]]},gOp=(sl,i)=>{const B=GOB[SLOT[slI(sl)][2]],[,k,v]=GEAR[sl][i],K=GSK[sl],s=i>2;return[B[0],B[1],[k,v*2],K[i%3],s?K[3]:[k,v*4],s?[k,v*4]:B[1],B[2]]};
const SETG={3:['밤의 여신 닉스','#8f7bff',[[2,'atk',.12],[4,'crit',.08],[6,'ults',1]]],4:['탐욕의 용 파프니르','#ff5a2a',[[2,'hot',.15],[4,'boss',.2],[6,'atk',.35]]],5:['익사한 왕','#2fd0c0',[[2,'dr',.06],[4,'hp',80],[6,'life',1]]]},setN=i=>SLOT.filter(([s])=>eqG(s)?.i===i).length;
/* 예전 판(설계도로 등급을 올리던 장비)을 낱개 장비로 바꾼다. 원래 값은 건드리지 않는다 */
const PN=[0,20,50,95,160,250];
function mig7(x){if(x.m7||!x.own)return x;const o={...x,ie:{...x.ie},eg:{...x.eg},pf:{...x.pf}};for(const k in x.got||{}){const m=/^([a-z]+)([0-2])$/.exec(k);if(!m||!GEAR[m[1]])continue;const g=clamp(num(x.gr?.[k])|0,0,5),ex=clamp(num(x.got[k])-BP[g],0,30);o.ie[k+'_'+g]=1;if(ex)o.ie[k+'_0']=num(o.ie[k+'_0'])+ex;if(num(x.eq?.[m[1]])===+m[2]&&x.eq?.[m[1]]!==undefined)o.eg[m[1]]=k+'_'+g}
 for(const p of PILOTS){const s=num(x.ss?.[p.id]);if(s)o.pf[p.id]=Math.max(num(o.pf[p.id]),PN[Math.min(5,s)])}return o}

/* ---------- 조종사 영입과 별 ---------- */
const pNd=i=>i<1?0:i<6?30:50,pSt=[0,2,4,6,8,10],pF=i=>num(S.pf[PILOTS[i].id]),pCan=i=>!S.own[PILOTS[i].id]&&(pF(i)>=pNd(i)||(i<6&&S.stage>=pSt[i])),pUp=i=>S.own[PILOTS[i].id]&&stp(PILOTS[i].id)<5&&pF(i)>=PN[stp(PILOTS[i].id)+1];

/* ---------- 뽑기 ---------- */
const BOX={kg:{n:'장비 상자',i:0,c:'#4cc06f',gem:100,d:'장갑, 비행복, 신발, 허리띠, 헬멧, 목걸이'},kw:{n:'무기 상자',i:1,c:'#ff5a3a',gem:120,d:'모든 무기 조각. 잠긴 무기도 조각으로 열려요'},kc:{n:'카드 팩',i:5,c:'#a366f0',gem:100,d:'전투를 돕는 카드 24종'},kp:{n:'조종사 초대',i:2,c:'#3f9df5',gem:150,d:'조종사 12명의 조각'},kd:{n:'드론 알',i:3,c:'#ffc21f',gem:100,d:'드론 7종의 설계도'},ks:{n:'전설 상자',i:4,c:'#ff7a1e',gem:300,d:'S급 장비, 전설 무기와 조종사 조각'},kl:{get n(){return ltd().n},i:4,c:'#ff3f7a',gem:300,key:'ks',get d(){const l=ltd();return`${SETG[l.s][0]} S급 장비, ${WEAP[l.w].n}, ${PILOTS[l.p].n}`}}},kK=k=>BOX[k].key||k;
const bxN=k=>num(S.gx[k]),bxL=k=>Math.min(10,1+(bxN(k)/40|0)),bxFree=k=>!S.dy.g['fb_'+k];
const bxC=(k,n)=>{const h=Math.min(n,have(kK(k))),g=(n-h)*BOX[k].gem;return{k:h,g:Math.round(n>9?g*.9:g)}};
/* 등급별 확률(%): 전설, 영웅, 희귀, 고급, 일반. 상자 단계가 오르면 높은 등급이 늘어난다 */
const bxR=k=>{const l=bxL(k)-1;return k==='ks'||k==='kl'?[14+l,30+l,56-2*l,0,0]:k==='kg'?[.5+.15*l,2.5+.5*l,11+l,30+l,56-2.65*l]:[2.5+.4*l,9+.8*l,27+l,61.5-2.2*l,0]};
const WISH={kg:()=>SLOT.map((s,i)=>[s[0],s[1],'gear',i]),kw:()=>Object.keys(WEAP).map(k=>[k,WEAP[k].n,'weapons',WEAP[k].i]),kp:()=>PILOTS.map((p,i)=>[p.id,p.n,'pilots',i]),kc:()=>CDS.map((c,i)=>[String(i),c[0],'cards',i]),kd:()=>WING.map((w,i)=>[w.id,w.n,'wings',i]),ks:()=>[3,4,5].map(i=>[String(i),SETG[i][0],'gear',i*6+4]),kl:()=>[[String(ltd().s),SETG[ltd().s][0],'gear',ltd().s*6+4]]},wish=k=>WISH[k]().some(w=>w[0]===S.wi[k])?S.wi[k]:WISH[k]()[k==='kw'?16:k==='kp'?6:k==='kc'?5:0][0];
function pull1(k,min=0){const T=bxR(k);let q=R()*100,r=0;while(r<4&&(q-=T[r])>=0)r++;let t=4-r;if(!['kg','ks','kl'].includes(k))t=Math.max(1,t);t=Math.max(t,min);const W0=wish(k),wh=R()<.35;
 if(k==='kg')return{...(t>3?mkIt(wh||t>4?W0:rSl(),3+(R()*3|0),t>4?4:3):mkIt(wh?W0:rSl(),R()*3|0,t)),r:t};
 if(k==='kw'){const ks=Object.keys(WEAP),w=wh||min>3?W0:pickOne(R()<.75?ks.filter(x=>!GW.includes(x)):ks);return{...frag([0,2,5,10,20,80][t],w),r:t}}
 if(k==='kp'){const i=wh||min>3?PILOTS.findIndex(p=>p.id===W0):R()*PILOTS.length|0,n=[0,2,4,9,20,60][t];S.pf[PILOTS[i].id]=pF(i)+n;return{pf:i,n,r:t}}
 if(k==='kc'){const w=+W0,p=CDS.map((_,i)=>i).filter(i=>CDS[i][1]===t),i=min>3||(wh&&CDS[w][1]<=t)?w:pickOne(p),n=t>4?5:Math.max(1,1+t-CDS[i][1]);S.cd[i]=num(S.cd[i])+n;return{cd:i,n,r:t}}
 if(k==='kd'){const i=wh||min>3?WING.findIndex(p=>p.id===W0):R()*WING.length|0,n=[0,1,3,7,15,45][t];S.df[WING[i].id]=num(S.df[WING[i].id])+n;return{dr:i,n,r:t}}
 const Q=k==='kl'?ltd():null;if(t>3)return{...mkS(Q||min>3||R()<.5?+W0:0,t>4?4:3),r:t};if(t>2){if(R()<.5)return{...frag(8,Q?Q.w:pickOne(GW)),r:3};const i=Q?Q.p:6+(R()*6|0);S.pf[PILOTS[i].id]=pF(i)+8;return{pf:i,n:8,r:3}}
 return{...(R()<.5?give({co:6}):R()<.5?give({cp:1}):give({m:200}))[0],r:2}}
/* n번 뽑기. 열쇠가 먼저 쓰이고 모자란 만큼만 보석이 든다 */
function pullN(k,n,free){const c=bxC(k,n);if(free){if(!bxFree(k))return null;S.dy.g['fb_'+k]=1}else{if(gem()<c.g)return null;if(c.k)pay(kK(k),c.k);S.gemS+=c.g}const o=[];for(let i=0;i<n;i++){S.gx[k]=bxN(k)+1;o.push(pull1(k,ptMin(k)))}S.pulls+=n;earn('st',2*n);cnt('box',n);save();return o}
const BSUM=[[10,{kg:3,m:200}],[30,{kw:3,kp:2,kc:3,q:15}],[60,{ks:2,co:12}],[100,{ks:3,kp:5,m:800}],[200,{gs:1,ks:5,co:40}]];

/* ---------- 스테이지 별: 난이도 셋, 별 셋씩 ---------- */
let dif=0;const HM=[['보통','#4cc06f'],['어려움','#ffa51f'],['악몽','#ff5136']],HMh=[1,2.4,5.5],HMd=[1,1.35,1.8],HMp=[1,1.5,2.2];
const stC=(st,h)=>[['격추하기',()=>1],[['체력 절반 이상 남기기',g=>g.p.hp>=maxhp()*.5],['8번 이하로 맞기',g=>g.hits<=8],['한 번도 추락하지 않기',g=>!g.rv],['4번 이하로 맞기',g=>g.hits<=4]][(st-1+h)%4],[['무기 1개 이상 초월하기',g=>Object.values(g.W).some(w=>w.evo)],['필살기 3번 이하로 쓰기',g=>g.ul<=3],['보스를 25초 안에 격추하기',g=>g.bkt<=25],['패시브 4개 이상 갖추기',g=>Object.keys(g.ps).length>3],['무기 3개 이하로 이기기',g=>Object.keys(g.W).length<4],['전설 강화 1번 이상 고르기',g=>g.lgn>0]][(st-1+h*2)%6]];
const stG=(h,st,j)=>!!S.ms[h+'_'+st+'_'+j]||(!h&&!j&&S.stage>=st),stN=(h,st)=>[0,1,2].filter(j=>stG(h,st,j)).length,hmOk=(h,st)=>!h||stN(h-1,st)>2,CHN=10,CHS=LAST/CHN,chSt=(h,c)=>{let n=0;for(let i=1;i<=CHN;i++)n+=stN(h,c*CHN+i);return n};
const stAll=()=>{let n=0;for(let h=0;h<3;h++)for(let s=1;s<=LAST;s++)n+=stN(h,s);return n},SPW=()=>stAll()/15|0;
const STR=[10,20,30],stRw=(h,c,i)=>[{kg:2+h,q:15+c*3+h*9,g:800*(c+1)*(h+1)},{kw:2+h,ks:1+h,wo:25+c*5,so:18+c*4},{gh:1,ks:2+h*2,m:300*(h+1),...(h?{gs:h}:{})}][i],stRdy=(h,c,i)=>chSt(h,c)>=STR[i]&&!S.gg['sr'+h+'_'+c+'_'+i];
/* 이긴 판의 별을 적고 [화면에 보일 줄, 새 별 보상]을 돌려준다 */
function starEnd(g){const C=stC(g.stage,g.hm),rows=[],r={};C.forEach(([t,f],j)=>{const had=stG(g.hm,g.stage,j),y=!!f(g);if(y&&!S.ms[g.hm+'_'+g.stage+'_'+j]){S.ms[g.hm+'_'+g.stage+'_'+j]=1;if(!had||!j)addR(r,{m:30*(g.hm+1),q:3*(g.hm+1)})}rows.push([t,y,had])});return[rows,r]}

/* ---------- 기지 ---------- */
const TWN={hall:{n:'지휘 본부',i:0,p:[38,7],s:0,m:1.4,d:l=>`다른 시설을 ${l}단계까지 지을 수 있어요`},lab:{n:'연구동',i:1,p:[13,8],s:0,m:1,d:l=>`기술 연구 시간 -${l*2}%, 무기 연구 금화 -${l*2}%${l>=8?', 연구 자리 4개':l>=3?', 연구 자리 3개':''}`},gold:{n:'금 채굴기',i:2,p:[85,20],s:0,m:.8,r:'g',v:l=>120*l*(1+S.stage*.1)},wood:{n:'합금 작업대',i:4,p:[59,21],s:0,m:.7,r:'wo',v:l=>4*l},
 stone:{n:'연료 크레인',i:5,p:[14,35],s:0,m:.7,r:'so',v:l=>3*l},train:{n:'사격 훈련장',i:7,p:[59,52],s:1,m:1,d:l=>`모든 피해 +${l*2}%`,b:['atk',.02]},food:{n:'식당',i:8,p:[39,36],s:1,m:.9,d:l=>`최대 체력 +${l*8}`,b:['hp',8]},forge:{n:'정비 공장',i:6,p:[85,51],s:2,m:1,d:l=>`장비 강화 금화 -${l*2}%`},
 gem:{n:'레이저 채굴기',i:3,p:[14,67],s:3,m:1.2,r:'m',v:l=>8*l},market:{n:'교역 부두',i:10,p:[41,68],s:4,m:1,r:'q',v:l=>2*l},air:{n:'비행 갑판',i:9,p:[58,83],s:5,m:1.1,d:l=>`드론 피해 +${l*5}%`,b:['wing',.05]},star:{n:'관측탑',i:11,p:[85,82],s:6,m:1.5,r:'co',v:l=>.25*l}};
const TMX=20,TCAP=12,twV=(k,l=tL(k))=>TWN[k].v(l)*(1+.1*num(S.rs.nt))*(1+.1*(l/5|0)),twD=(k,l)=>TWN[k].d?TWN[k].d(l):`${RN[TWN[k].r]} 1시간에 ${Math.round(twV(k,l)*100)/100}개`;
const twC=k=>{const l=tL(k),m=TWN[k].m;return{wo:Math.round(10*1.27**l*m),so:l?Math.round(6*1.27**l*m):0,g:Math.round(100*1.3**l*m)}},twLk=k=>S.stage<TWN[k].s?`${TWN[k].s}단계를 격추하면 지을 수 있어요`:k!=='hall'&&tL(k)>=tL('hall')?'지휘 본부를 먼저 올려 주세요':'',twOk=k=>{const c=twC(k);return tL(k)<TMX&&!twLk(k)&&have('wo')>=c.wo&&have('so')>=c.so&&gold()>=c.g};
function twUp(k){if(!twOk(k))return;const c=twC(k);pay('wo',c.wo);if(c.so)pay('so',c.so);S.spent+=c.g;if(TWN[k].r&&!tL(k))S.tc[k]=Date.now();S.tw[k]=tL(k)+1;cnt('up');save()}
const twH=k=>tL(k)?clamp((Date.now()-num(S.tc[k]))/36e5,0,TCAP):0,twG=k=>TWN[k].r?Math.floor(twH(k)*twV(k)):0,twRdy=()=>Object.keys(TWN).filter(k=>twG(k)>0);
function twTake(ks){const r={};for(const k of ks){const n=twG(k);if(!n)continue;addR(r,{[TWN[k].r]:n});S.tc[k]=Date.now()}cnt('tw');return give(r)}

/* ---------- 각성 별자리: 일곱 별을 이으면 큰 능력이 열린다 ---------- */
const ZOD=[['참새자리','atk',.1,[[12,70],[27,48],[44,60],[55,34],[70,44],[82,22],[92,52]]],['방패자리','hp',60,[[20,24],[20,56],[38,80],[60,80],[79,56],[79,24],[50,16]]],['번개자리','rate',.06,[[62,12],[38,32],[56,42],[32,58],[60,62],[42,78],[22,88]]],['거울자리','lvs',1,[[50,12],[74,28],[74,54],[50,68],[26,54],[26,28],[50,90]]],['왕관자리','boss',.2,[[12,78],[14,30],[32,54],[50,18],[68,54],[86,30],[88,78]]],['구름자리','life',1,[[12,66],[24,40],[44,24],[64,32],[82,46],[88,68],[50,76]]]];

/* ---------- 도감 세트: 다 모으면 영원한 능력 ---------- */
const dxH=k=>{const t=k.slice(2);return k[0]==='o'?!!S.own[t]:k[0]==='g'?!!S.got[t]:k[0]==='d'?num(S.ds[t])>0:k[0]==='h'?num(S.cp[t])>0:k[0]==='f'?num(S.fk[t])>0:k[0]==='c'?cHv(+t)>0:!!S.dx[k]};
const SETS=[['s1','시작의 하늘',['w_gun','w_shot','w_laser','w_ice'],'atk',.03],['s2','불꽃놀이',['w_rocket','w_flame','w_meteor','w_fwork'],'el_fire',.1],['s3','꽁꽁 나라',['w_ice','w_orb','w_bubble'],'el_ice',.1],['s4','번개 모임',['w_bolt','w_hole','w_tesla','w_ball'],'el_ele',.1],['s5','빛의 길',['w_laser','w_blade','w_drone','w_prism'],'el_lit',.1],['s6','초록 연구실',['w_acid','w_cloud','w_mine'],'el_poi',.1],['s7','힘센 친구들',['w_saw','w_drill','w_hammer','w_lance'],'el_phy',.1],['s8','하늘의 전설',['w_lance','w_bubble','w_fwork','w_prism'],'atk',.08],
 ['s9','숲속 비행단',['o_a0','o_a1','o_a2','o_a3'],'hp',30],['s10','밤의 비행단',['o_a4','o_a5','o_a6'],'crit',.03],['s11','다섯 원소단',['o_a6','o_a7','o_a8','o_a9','o_a10'],'atk',.1],['s12','발명가들',['o_a11','d_w1','d_w3','d_w6'],'wing',.2],['s13','첫 격납고',['o_p0','o_p1','o_p2'],'ult',.1],['s14','꽉 찬 격납고',['o_p3','o_p4','o_p5'],'ult',.15],['s15','작은 날개들',['d_w0','d_w2','d_w4','d_w5'],'wing',.15],
 ['s16','장갑 수집가',[0,1,2].map(i=>'g_cannon'+i),'atk',.04],['s17','비행복 수집가',[0,1,2].map(i=>'g_armor'+i),'hp',25],['s18','신발 수집가',[0,1,2].map(i=>'g_engine'+i),'rate',.03],['s19','허리띠 수집가',[0,1,2].map(i=>'g_wing'+i),'dr',.03],['s20','헬멧 수집가',[0,1,2].map(i=>'g_radar'+i),'weak',.08],['s21','목걸이 수집가',[0,1,2].map(i=>'g_charm'+i),'gold',.1],['s22','닉스의 유산',SLOT.map(s=>'g_'+s[0]+3),'boss',.12],['s23','파프니르의 보물',SLOT.map(s=>'g_'+s[0]+4),'atk',.12],['s24','익사한 왕의 부장품',SLOT.map(s=>'g_'+s[0]+5),'hp',80],
 ['s25','색색 칩',['h_phy','h_fire','h_ice','h_ele','h_lit','h_poi'],'atk',.06],['s26','공격 수첩',['p_atk','p_spd','p_crit','p_area'],'crit',.02],['s27','생존 수첩',['p_hp','p_reg','p_soft','p_mini'],'reg',.5],['s28','성장 수첩',['p_xp','p_mag','p_luck','p_chg'],'xp',.05],['s29','하늘 관찰 일지',['bat','bee','jelly','puff','turt','fish'].map(k=>'f_'+k),'gold',.1],['s30','위험한 친구들',['crow','mole','beet','snip','gull','ufo'].map(k=>'f_'+k),'weak',.1],['s31','보스 도감',[0,1,2,3,4,5].map(i=>'f_B'+i),'boss',.12],...[['s32','해 카드 모음','atk',.08],['s33','구름 카드 모음','hp',60],['s34','번개 카드 모음','rate',.05],['s35','별 카드 모음','xp',.08]].map(([a,n,k,v],j)=>[a,n,[0,1,2,3,4,5].map(i=>'c_'+(j*6+i)),k,v])];
const seOk=s=>s[2].every(dxH)&&!S.gg['set_'+s[0]],SER={m:200,co:3,kg:1};

/* ---------- 행사 ---------- */
const WHL=[[{g:800},22],[{m:100},20],[{kg:1},14],[{st:30},14],[{kw:1},12],[{q:12},11],[{m:500},4],[{ks:1},3]],whlFree=()=>!S.dy.g.whl;
/* 이번 주 달리기: 주마다 세는 것이 바뀐다 */
const RSH=[['kill','적 물리치기',[1e3,3e3,6e3,1e4,16e3]],['box','뽑기 하기',[10,30,60,100,150]],['enh','장비 강화하기',[10,25,50,80,120]],['dun','던전 들어가기',[5,15,30,50,70]],['boss','보스 격추하기',[5,12,25,40,60]]],RSR=[{m:200,kg:2},{kw:2,q:15},{ks:1,co:10},{kp:4,m:600},{gh:1,ks:3,co:25}],rsh=()=>RSH[WEEK()%RSH.length];
/* 빙고: 출격할 때마다 한 칸씩 뒤집는다 */
const BGL=[...[0,1,2,3,4].map(i=>[0,1,2,3,4].map(j=>i*5+j)),...[0,1,2,3,4].map(i=>[0,1,2,3,4].map(j=>j*5+i)),[0,6,12,18,24],[4,8,12,16,20]],BGR=i=>i>9?{ks:1,m:300}:[{kg:2},{m:150},{kw:1},{q:12},{co:5}][i%5],bgN=()=>{let n=0;for(let i=0;i<25;i++)if(S.wk.g['bg'+i])n++;return n},bgL=()=>Math.min(25,num(S.wk.c.run)*2)-bgN(),bgW=i=>BGL[i].every(c=>S.wk.g['bg'+c])&&!S.wk.g['bl'+i];
/* 저금통: 적을 물리칠 때마다 보석이 쌓인다. 원작은 돈을 내야 열린다 */
const PIGM=2000,pigN=()=>Math.min(PIGM,Math.floor(Math.max(0,num(S.tot.kill)-num(S.gg.pig))/8));
/* 여러 가지 패스: [이름표, 이름, 세는 값, 목표들] */
const PX=[['star','별 패스','모은 별',()=>stAll(),[5,15,30,50,75,100,140,180,240,300]],['dun','던전 패스','던전 들어간 횟수',()=>num(S.tot.dun),[3,8,15,25,40,60,85,120,160,220]],['box','뽑기 패스','뽑은 횟수',()=>num(S.tot.box),[10,30,60,100,160,240,340,460,600,800]],['town','기지 패스','시설 단계 합계',()=>vs(S.tw),[3,8,15,25,38,55,75,100,130,170]]],pxR=(l,a)=>a?{ks:1+(l/5|0),m:150+l*40}:[{kg:2,q:9},{kw:2,wo:20},{kp:2,so:15},{co:6,kd:2}][l%4],pxL=()=>{const o=[];for(const p of PX)p[4].forEach((t,i)=>{if(p[3]()>=t)for(const a of[0,1])if(!S.gg['px'+p[0]+i+'_'+a])o.push([p,i,a])});return o};

/* ---------- 성장 효과 더하기와 전투력 ---------- */
function plusBonus(b){for(const k of['life','ults','lvs','wing'])b[k]=num(b[k]);cardBonus(b);
 for(const[sl,,st]of SLOT){const e=eqG(sl);if(!e)continue;const m=(e.g+1)*(e.i>2?1.3:1),l=num(S.sl[sl]),q=GEAR[sl][e.i];if(st==='atk')b.atk+=m*.08+l*.02;else b.hp+=m*10+l*3;addB(b,q[1],q[2]*(e.g+1));gOp(sl,e.i).forEach(([k,v],j)=>{if(e.g>j)addB(b,k,v)})}
 for(const i in SETG){const n=setN(+i);for(const[c,k,v]of SETG[i][2])if(n>=c)addB(b,k,v)}
 ['el_ele','el_poi','el_fire','el_ice','el_lit'].forEach((k,j)=>addB(b,k,.2*pl(6+j)));b.wing+=.5*pl(11);PILOTS.forEach((p,i)=>{const w=pl(i);if(w)for(let j=0;j<stp(p.id);j++)addB(b,p.st[j][0],p.st[j][1]*w)});
 for(const k in RES)if(RES[k].b)addB(b,RES[k].b[0],RES[k].b[1]*num(S.rs[k]));for(const k in TWN)if(TWN[k].b)addB(b,TWN[k].b[0],TWN[k].b[1]*tL(k));twBonus(b);
 ZOD.forEach((z,i)=>{if(awk()>=(i+1)*7)addB(b,z[1],z[2])});for(const s of SETS)if(S.gg['set_'+s[0]])addB(b,s[3],s[4]);const p=SPW();b.atk+=p*.02;b.hp+=p*5;squadBonus(b);foBonus(b);b.dr=Math.min(.7,b.dr);b.soft=Math.min(.6,b.soft);b.inv=Math.min(2.5,b.inv);return b}
const power=()=>{const b=bonus();return Math.round(900*(1+b.atk)*(1+b.rate)*(1+b.crit)*(1+b.boss*.4)+b.hp*7+vs(S.wl)*18+vs(S.wa)*120+vs(S.ds)*25+sum(cEq().map(i=>cL(i)*CDS[i][1]*22)))};
const WAC=[15,40,90],WAL=[5,8,10],waOk=k=>num(S.wa[k])<3&&WL(k)>=WAL[num(S.wa[k])]&&have('co')>=WAC[num(S.wa[k])];
