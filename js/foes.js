/* 적과 보스의 움직임, 총알 모양과 공격.
   일반 적 BRAIN, 정예 ELP, 보스 움직임 BMOV, 보스 공격 BA. 그리는 쪽은 beasts.js */
const agr=()=>clamp((SCN()-1)/9,0,1),nn=b=>Math.max(2,Math.round(b*(.66+.34*agr()))); // 앞 장일수록 탄이 적다
const HZ=o=>G.HZ.push({t:0,...o});

/* ---------- 총알의 움직임 ----------
   a 방향 u 빠르기 / dl 멈췄다 출발 / ac 가속 um 가장 빠르기 / cu 휘는 정도 / gr 떨어지는 힘 / sw 좌우 흔들림 / bn 벽에서 튕김
   wt 멈췄다가 나를 겨눔 av 그때 빠르기 / sp [초, 개수, 빠르기, 모양] 터져서 퍼짐 */
function ebT(s,dt){s.t=num(s.t)+dt;
 if(s.dl>0){s.dl-=dt;s.vx=s.vy=0;if(s.dl>0)return;s.vx=Math.cos(s.a)*s.u;s.vy=Math.sin(s.a)*s.u}
 if(s.wt>0){s.wt-=dt;const k=1-Math.min(1,dt*3.4);s.vx*=k;s.vy*=k;if(s.wt<=0){s.a=Math.atan2(G.p.y-s.y,G.p.x-s.x);s.vx=Math.cos(s.a)*s.av;s.vy=Math.sin(s.a)*s.av}return}
 if(s.ac||s.cu){if(s.ac){s.u+=s.ac*dt;if(s.um)s.u=s.ac>0?Math.min(s.u,s.um):Math.max(s.u,s.um)}if(s.cu){s.a+=s.cu*dt;s.cu*=1-.45*dt}s.vx=Math.cos(s.a)*s.u;s.vy=Math.sin(s.a)*s.u}
 if(s.gr)s.vy+=s.gr*dt;if(s.sw)s.x+=Math.cos(s.t*3+s.s0)*s.sw*dt;
 if(s.bn>0&&(s.x<8&&s.vx<0||s.x>W-8&&s.vx>0)){s.vx=-s.vx;s.bn--}
 if(s.sp&&s.t>s.sp[0]){s.dead=1;const[,n,v,k]=s.sp,o=R()*TAU;for(let i=0;i<n;i++)sht(s.x,s.y,o+i*TAU/n,v,6,{k});fx('rg',s.x,s.y,46,{l:.25,w:5,c:'#fff'})}}

/* ---------- 일반 적 ---------- */
/* 편대가 들어오는 길: [초, (지난 시간, 적) => [가로, 세로 빠르기]] */
const VP={snake:[3.4,(t,e)=>[e.sd*Math.cos(t*1.75)*230,52+26*Math.sin(t*3.5)]],loop:[2.1,(t,e)=>[e.sd*Math.sin(t*3.1)*210,70+Math.cos(t*3.1)*190]],cross:[1.7,(t,e)=>[e.sd*175,105]],ring:[4,(t,e)=>{const a=e.ra+t*2.1;return[-Math.sin(a)*2.1*56,Math.cos(a)*2.1*50+46]}],fall:[1.1,(t,e)=>[e.fx*70*t,300*(1-t/1.1)+20]],hook:[2.3,(t,e)=>t<.9?[0,250]:[e.sd*190*Math.sin((t-.9)*2.2),250-320*Math.min(1,(t-.9)*1.1)]]};
/* 예고: 몸을 움츠렸다가 f */
const wind=(e,t,f)=>{e.wd=e.w0=t;e.wf=f},charge=(e,vx,vy,t)=>{e.cg={vx,vy,t}},toward=(e,v,t)=>{const a=aimA(e);charge(e,Math.cos(a)*v,Math.sin(a)*v,t)};
const often=b=>R()<b*(.35+.65*agr());
const BRAIN={
 /* 박쥐: 훌쩍훌쩍 옮겨 다니다 덮친다 */
 bat(e,q){e.y+=e.vy*q*(.6+.5*Math.sin(e.t*5));if((e.c1=num(e.c1)-q)<=0){e.c1=rnd(.55,1.05);e.gx=clamp(e.x+rnd(-100,100),18,W-18)}e.x+=(e.gx-e.x)*q*5;if(!e.u1&&e.y>H*.2){e.u1=1;if(SCN()>1.5&&often(.5))wind(e,.45,()=>toward(e,285,.85));else if(often(.3))fan(e,nn(3),.4,95)}},
 /* 말벌: 구불구불 다가와 멈추고 기관포를 드르륵 */
 bee(e,q,p){e.y+=e.vy*q;e.x=clamp(e.x+(clamp(p.x-e.x,-1,1)*30+Math.cos(e.t*4+e.s)*85)*q,14,W-14);if(!e.u1&&e.y>H*.16){e.u1=1;if(SCN()>1.5&&often(.4))wind(e,.4,()=>{const a=aimA(e);e.hv=.4;for(let i=0;i<3;i++)later(i*.1,live(e,()=>{e.rc=.7;sht(e.x,e.y+10,a,175,5,{k:'n'})}))})}},
 /* 해파리: 몸을 오므려 쑥 나아가고, 가끔 방울을 퍼뜨린다 */
 jelly(e,q){const c=(e.t*.8+e.s)%1;e.sq=c<.3?Math.sin(c/.3*PI):0;e.y+=e.vy*q*(c<.35?2.5:.35);e.x+=Math.sin(e.t*1.1+e.s)*18*q;if((e.ft-=q)<=0&&e.y>20&&e.y<H*.6){e.ft=rnd(3.2,4.4);wind(e,.45,()=>{const n=nn(6);for(let i=0;i<n;i++)sht(e.x,e.y,PI*(.1+.8*i/(n-1)),88,6,{sw:30,s0:0})})}},
 /* 복어: 부풀다가 가시를 쏘고 쪼그라든다 */
 puff(e,q){e.y+=e.vy*q;e.x+=Math.sin(e.t*1.6+e.s)*12*q;if((e.ft-=q)<=0&&e.y>40&&e.y<H*.6){e.ft=rnd(3.6,4.6);wind(e,.85,()=>{const n=nn(9);for(let i=0;i<n;i++)sht(e.x,e.y,i*TAU/n+e.s,120,5,{k:'n'});fx('rg',e.x,e.y,44,{l:.25,w:5})})}},
 /* 거북: 걷다가 멈춰 서서 포를 쏘고 뒤로 밀린다 */
 turt(e,q){e.y+=e.vy*q*(e.y>H*.3?.5:1);if((e.ft-=q)<=0&&e.y>16&&e.y<H*.62){e.ft=rnd(3,4);wind(e,.55,()=>{const a=aimA(e);for(let i=0;i<2;i++)later(i*.28,live(e,()=>{e.rc=1;e.y-=7;fan(e,3,.25,118,a)}))})}},
 /* 미사일 물고기: 위에서 머리를 내밀고 내려올 길을 보여 준 뒤 곤두박질친다 */
 fish(e,q,p){if(e.u1){e.y+=300*q;return}e.y+=(30-e.y)*q*5;if(e.y>18){e.u1=1;const v=clamp(p.x-e.x,-70,70);e.ln0=Math.atan2(460,v);wind(e,.6,()=>charge(e,v,460,2.6))}},
 /* 까마귀: 크게 물결치며 지나가고, 내 위에서 깃털을 떨군다 */
 crow(e,q,p){e.x+=e.d*e.vy*q*1.15;e.y+=Math.cos(e.t*3.2)*92*q+6*q;if(!e.u1&&Math.abs(e.x-p.x)<30&&e.y<H*.55){e.u1=1;if(often(.75)){e.rc=1;fan(e,3,.34,60,PI/2);for(const s of G.EB.slice(-3)){s.ac=170;s.um=190;s.k='n'}}}},
 /* 갈매기: 지나가며 폭탄을 떨어뜨린다 */
 gull(e,q){e.x+=e.d*e.vy*q;e.y+=Math.sin(e.t*2)*18*q+7*q;if((e.ft-=q)<=0&&e.x>20&&e.x<W-20){e.ft=rnd(1.5,2.4);if(often(.8)){e.rc=1;sht(e.x,e.y+12,PI/2,30,8,{k:'b',gr:150,vx:e.d*36})}}},
 /* 두더지: 웅크렸다가 대각선으로 뚫고 지나간다 */
 mole(e,q,p){e.y+=e.vy*.35*q;if((e.ft-=q*1.6)<=0&&e.y>8){e.ft=1.5;wind(e,.35,()=>charge(e,clamp((p.x-e.x)*2.4,-250,250),155,.45))}},
 /* 딱정벌레: 천천히 밀고 오다 들이받고 땅을 울린다 */
 beet(e,q){e.y+=e.vy*q;e.x=clamp(e.x+Math.sin(e.t*.9+e.s)*26*q,20,W-20);if((e.ft-=q)<=0&&e.y>20&&e.y<H*.5){e.ft=rnd(3.4,4.4);wind(e,.6,()=>{charge(e,0,265,.36);later(.38,live(e,()=>{e.rc=1;G.shake=Math.max(G.shake,2);fan(e,nn(5),.36,98,PI/2)}))})}},
 /* 저격 드론: 위에 머물며 조준선을 비춘 뒤 빠른 한 발. 세 번 쏘면 떠난다 */
 snip(e,q){e.h0??=rnd(H*.1,H*.27);if(num(e.n1)>2)e.y+=e.vy*1.6*q;else{e.y+=(e.h0-e.y)*q*2;e.x=clamp(e.x+Math.sin(e.t*1.3+e.s)*40*q,18,W-18);if(e.y>e.h0-16&&(e.ft-=q)<=0){e.ft=1.5;e.n1=num(e.n1)+1;e.sg=aimA(e);wind(e,.7,()=>{sht(e.x,e.y,e.sg,SCN()>6?330:265,6,{k:'n'});e.sg=0;e.y-=8})}}},
 /* 슬라임 접시: 빙글빙글 돌다가 순간 이동해 열십자로 쏜다 */
 ufo(e,q){e.bx+=Math.sin(e.s)*6*q;e.y+=(e.vy*.8+Math.sin(e.t*3)*70)*q;e.x+=Math.cos(e.t*3)*80*q;if((e.ft-=q)<=0&&e.y>24&&e.y<H*.55){e.ft=rnd(2.8,3.8);wind(e,.3,()=>{fx('rg',e.x,e.y,38,{l:.22,w:5,c:'#8dff6a'});e.x=clamp(e.x+rnd(-130,130),30,W-30);e.pn=1.4;fx('rg',e.x,e.y,46,{l:.28,w:5,c:'#8dff6a'});if(often(.85))for(let i=0;i<4;i++)sht(e.x,e.y,PI/4+i*PI/2,100,7,{cu:.8})})}}};
function foeT(e,q,p){if(e.rc>0)e.rc=Math.max(0,e.rc-q*4);
 if(e.ast){e.y+=e.vy*q;return}
 if(e.pa){const f=VP[e.pa];const[x,y]=f[1](e.pt=num(e.pt)+q,e);e.x+=x*q;e.y+=y*q;if(e.pt>=f[0]||e.y>H*.5){e.pa='';e.bx=e.x=clamp(e.x,14,W-14)}return}
 if(e.wd>0){e.wd-=q;e.y+=e.vy*.12*q;if(e.wd<=0){e.rc=1;e.wf()}return}
 if(e.cg){e.x=clamp(e.x+e.cg.vx*q,10,W-10);e.y+=e.cg.vy*q;if((e.cg.t-=q)<=0)e.cg=null;return}
 if(e.hv>0){e.hv-=q;return}
 BRAIN[e.k](e,q,p)}
/* 떼 모양: 줄지어 구불구불, 공중제비, 교차, 도는 고리, 쏟아져 퍼지기, 갈고리 */
function packV(k,c){const s=R()<.5?-1:1,w=pick(['snake','snake','loop','cross','ring','fall','hook']),A=(x,y,o)=>foe(k,x,y,{pa:w,sd:s,...o});
 if(w==='snake')for(let i=0;i<c;i++)later(i*.19,()=>A(s>0?W*.14:W*.86,-22));
 else if(w==='loop'||w==='hook')for(let i=0;i<c;i++)later(i*.17,()=>A(w==='hook'?(s>0?W*.16:W*.84):W/2-s*70,-22));
 else if(w==='cross')for(let i=0;i<c;i++)later((i>>1)*.22,()=>A(i%2?30:W-30,-20,{sd:i%2?1:-1}));
 else if(w==='ring'){const x=rnd(100,W-100);for(let i=0;i<c;i++){const a=i*TAU/c;A(x+Math.cos(a)*56,-74+Math.sin(a)*50,{ra:a})}}
 else{const x=rnd(110,W-110);for(let i=0;i<c;i++)A(x+(i-(c-1)/2)*9,-24-(i%3)*12,{fx:(i-(c-1)/2)/Math.max(1,c/3)})}}

/* ---------- 정예 ---------- 종류마다 공격 셋을 섞어 쓴다 */
const EP={fan5(e){const a=aimA(e);for(let i=0;i<2;i++)later(i*.45,live(e,()=>{e.rc=1;fan(e,nn(5)+i,.25,140,a)}));return .9},ring(e){for(let i=0;i<2;i++)later(i*.55,live(e,()=>{e.rc=1;ring(e,nn(13),105,i*.24)}));return 1},strm(e){for(let i=0;i<nn(7);i++)later(i*.11,live(e,()=>{e.rc=.6;sht(e.x,e.y,aimA(e),205,5,{k:'n'})}));return .9},
 spir(e){const d=R()<.5?1:-1;for(let i=0;i<nn(18);i++)later(i*.08,live(e,()=>{for(const o of[0,PI])sht(e.x,e.y,d*i*.33+o,112)}));return 1.6},splt(e){e.rc=1;sht(e.x,e.y,aimA(e),150,12,{k:'b',sp:[1,nn(10),115]});return .7},cros(e){const d=R()<.5?.16:-.16;for(let i=0;i<nn(9);i++)later(i*.13,live(e,()=>{for(let j=0;j<4;j++)sht(e.x,e.y,PI/4+j*PI/2+i*d,135)}));return 1.3},
 curv(e){for(const c of[-1,1])for(let i=0;i<nn(6);i++)later(i*.1,live(e,()=>{e.rc=.5;sht(e.x,e.y,PI/2+c*1.15,150,6,{cu:-c*1.05})}));return .9}};
const ELP={bat:['curv','strm','ring'],bee:['strm','fan5','spir'],jelly:['ring','spir','splt'],puff:['ring','splt','curv'],turt:['fan5','splt','cros'],fish:['strm','curv','fan5'],crow:['curv','fan5','strm'],mole:['cros','ring','fan5'],beet:['splt','cros','fan5'],snip:['strm','fan5','cros'],gull:['splt','curv','strm'],ufo:['spir','cros','ring']};
/* 같은 공격이 잇달아 나오지 않게 섞은 주머니에서 꺼낸다 */
const draw1=(e,L)=>{if(!e.bagA?.length){e.bagA=[...L].sort(()=>R()-.5);if(e.bagA.length>1&&e.bagA[0]===e.nx)e.bagA.push(e.bagA.shift())}return e.bagA.shift()};
function eliteT(e,q){if(e.rc>0)e.rc=Math.max(0,e.rc-q*4);if(e.y<e.ty&&!e.in){e.y+=90*q;if(e.y>=e.ty){e.in=1;e.t=0;e.ft=.5}return}
 if(e.wd>0){e.wd-=q;if(e.wd<=0)e.ft=EP[e.nx](e)+1;return}
 e.x+=(W/2+Math.sin(e.t*.95)*128-e.x)*q*2.6;e.y+=(e.ty+Math.sin(e.t*1.9)*34-e.y)*q*3;
 if((e.ft-=q)<=0){e.nx=draw1(e,ELP[e.k]);e.wd=e.w0=.45}}

/* ---------- 보스 ---------- */
/* 몸에서 탄이 나오는 자리 (그림 크기에 대한 비율) */
const BMZ=[{m:[0,.07],c:[[-.28,.08],[.28,.08]]},{m:[0,.08],c:[[-.31,-.48],[.31,-.48]],t:[0,-.42]},{m:[-.15,.2],c:[[-.33,.3],[.35,.02]],t:[-.22,-.2]},{m:[0,.1],c:[[-.38,-.1],[.38,-.1]]},{m:[0,0],c:[[-.4,.05],[.4,.05]]},{m:[.02,-.02],c:[[-.38,-.1],[.38,-.1]]}],BKD=['i','f','c','z','l','f'];
const mzl=(b,w='m',i=0)=>{const m=BMZ[b.bi],v=w==='c'?m.c[i]:m[w]||m.m,z=b.r*3.1;return[b.x+v[0]*z,b.y+v[1]*z]};
const at=(b,t,f)=>later(t,live(b,()=>{if(b.gone)return;b.rc=1;f()})),bsh=(b,w,i,a,v,r=6,o)=>{const[x,y]=mzl(b,w,i);sht(x,y,a,v,r,{k:BKD[b.bi],...o})},aimP=(x,y)=>Math.atan2(G.p.y-y,G.p.x-x);
/* 몸을 정한 자리로: [x, y, 초] 를 차례로 */
const mvTo=(b,...L)=>{b.mv=L.map(([x,y,d,f])=>({x,y,d,f}))};
const strike=(x,w=.95,r=34)=>HZ({x,y:H/2,bar:1,r,w,zap:1}),slash=(x,y,a,w=.9,r=15,k=1)=>HZ({x,y,ln:[x-Math.cos(a)*700,y-Math.sin(a)*700,x+Math.cos(a)*700,y+Math.sin(a)*700],r,w,k});
const BA={
 /* 강철 문어 전함 */
 cann(b,h){const n=nn(6)+h;for(let i=0;i<n;i++)at(b,i*.4,()=>{const[x,y]=mzl(b,'c',i%2),a=aimP(x,y),m=nn(4)+h;for(let j=0;j<m;j++)bsh(b,'c',i%2,a+(j-(m-1)/2)*.2,152,7);fx('hit',x,y,26,{l:.12})});return n*.4+.4},
 inks(b,h){const d=R()<.5?1:-1,n=20+4*h,m=nn(3)+(h>1?1:0);for(let i=0;i<n;i++)at(b,i*.12,()=>{for(let j=0;j<m;j++)bsh(b,'m',0,d*i*.26+j*TAU/m,118,6,{cu:(i%2?.55:-.55)})});return n*.12+.6},
 torp(b,h){for(let i=0;i<3+h;i++)at(b,i*.35,()=>{const[x,y]=mzl(b,'c',i%2);G.EB.push({x,y,vx:i%2?70:-70,vy:40,r:9,hm:2.6,rk:1,v:165,t:0})});return 2.4},
 bubl(b,h){let g=rnd(90,W-90);for(let i=0;i<4+h;i++)at(b,i*.8,()=>{g=clamp(g+rnd(-110,110),70,W-70);for(let x=16;x<W;x+=42)if(Math.abs(x-g)>60)sht(x,-12,PI/2,112,9,{k:'i',sw:26,s0:0})});return 3.6+h*.6},
 bomb(b,h){for(let i=0;i<2+h;i++)at(b,i*.6,()=>{const[x,y]=mzl(b,'c',i%2);bsh(b,'c',i%2,aimP(x,y)+rnd(-.35,.35),190,13,{sp:[1.05,nn(11),118,'i'],ac:-60,um:90})});return 2.2+h*.4},
 inkX(b){const n=30;for(let i=0;i<n;i++)at(b,i*.12,()=>{const d=(i/8|0)%2?-1:1;for(let j=0;j<4;j++)bsh(b,'m',0,d*i*.2+j*TAU/4,126,6);if(i%8===7){const[x,y]=mzl(b,'c',i%2);fan({x,y},3,.3,165)}});return n*.12+.6},
 /* 용광로 게 */
 lava(b,h){const n=nn(15)+4*h;for(let i=0;i<n;i++)at(b,i*.13,()=>bsh(b,'t',0,-PI/2+rnd(-.5,.5),rnd(210,300),8,{gr:290}));return n*.13+1},
 pinc(b,h){for(let w=0;w<2+h;w++)for(let j=0;j<nn(7);j++)at(b,w*.95+j*.06,()=>{for(const s of[-1,1])bsh(b,'c',s>0?1:0,PI/2-s*(.2+j*.15),150,7,{cu:s*.75})});return 2.3+h*.9},
 scut(b,h){const s=b.x<W/2?1:-1,T=1.7;mvTo(b,[s>0?64:W-64,b.ty,.45],[s>0?W-64:64,b.ty,T],[b.cx||W/2,b.ty,.5]);for(let i=0;i<14;i++)if(i%4!==3)at(b,.45+i*T/14,()=>{for(const o of h?[-.18,.18]:[0])bsh(b,'m',0,PI/2+o,140,8)});return 2.9},
 gapr(b,h){let g=PI/2+rnd(-.5,.5);for(let i=0;i<3+h;i++)at(b,i*.8,()=>{g=clamp(g+rnd(-.5,.5),PI*.22,PI*.78);for(let j=0;j<26;j++){const a=j*TAU/26+i*.07;if(Math.abs(Math.atan2(Math.sin(a-g),Math.cos(a-g)))>.36)bsh(b,'m',0,a,112,7)}});return 2.8+h*.7},
 ram(b){b.x=clamp(G.p.x,70,W-70);HZ({x:b.x,y:H/2,bar:1,r:58,w:1.05,b});later(1.05,live(b,()=>{b.dv=1}));return 3.2},
 lavaX(b){BA.gapr(b,1);return Math.max(BA.lava(b,1),3.6)},
 /* 서리 고래 */
 icic(b,h){let g=rnd(80,W-80);for(let i=0;i<3+h;i++)at(b,i*.9,()=>{g=clamp(g+rnd(-130,130),64,W-64);for(let x=18;x<W;x+=36)if(Math.abs(x-g)>56)sht(x,16,PI/2,1,7,{k:'c',dl:.7,ac:430,um:330})});return 3+h*.7},
 tide(b,h){const n=14+4*h,o=Math.asin(clamp((G.p.x-W/2)/105,-1,1));for(let i=0;i<n;i++)at(b,i*.18,()=>{const c=W/2+Math.sin(o+i*.27)*105;for(const d of[72,108,144])for(const s of[-1,1])sht(c+s*d,-10,PI/2,165,7,{k:'c'})});return n*.18+1.2},
 frzb(b,h){for(let i=0;i<2+h;i++)at(b,i*1,()=>{const n=nn(13);for(let j=0;j<n;j++)bsh(b,'m',0,j*TAU/n+i*.2,250,6,{wt:.95,av:195})});return 2.6+h*.8},
 horn(b,h){for(let i=0;i<3+h;i++)at(b,i*.6,()=>{strike(clamp(G.p.x+(i%2?rnd(-60,60):0),30,W-30),.95,30);sfx('charge',1.5)});return 2.6+h*.5},
 spry(b,h){for(let i=0;i<nn(12)+h*3;i++)at(b,i*.12,()=>{for(const s of[-1,1])bsh(b,'t',0,-PI/2+s*(.25+i*.055),250,7,{gr:260})});return 2.4+h*.3},
 tideX(b){const d=BA.tide(b,1);for(let i=0;i<3;i++)at(b,.9+i*1,()=>{const n=nn(9);for(let j=0;j<n;j++)bsh(b,'m',0,PI*(j+.5)/n,100,7)});return d+.4},
 /* 폭풍 까마귀 */
 thun(b,h){for(let i=0;i<2+h;i++)at(b,i*1.15,()=>{const L=[0,1,2,3,4],m=clamp(G.p.x/(W/5)|0,0,4);L.splice(m,1);L.sort(()=>R()-.5);for(const l of[m,...L.slice(0,h?2:1)])strike((l+.5)*W/5,1,35);sfx('zap',.6)});return 2.5+h*1.1},
 fthr(b,h){for(let i=0;i<4+h;i++)at(b,i*.55,()=>{const s=i%2,[x,y]=mzl(b,'c',s),a=aimP(x,y),n=nn(8);for(let j=0;j<n;j++)bsh(b,'c',s,a+(j-(n-1)/2)*.19,24,6,{k:'n',ac:270,um:255})});return 2.7+h*.5},
 swop(b,h){const s=R()<.5?1:-1,y=clamp(G.p.y,H*.42,H*.8);b.gone=0;mvTo(b,[s>0?-90:W+90,b.ty-30,.5],[s>0?-90:W+90,y,.95,()=>HZ({x:W/2,y,ln:[-50,y,W+50,y],r:42,w:.95,b,k:0,soft:1})],[s>0?W+90:-90,y,.5,()=>{for(let i=0;i<nn(8);i++){const x=W*(i+.5)/nn(8);sht(x,y,i%2?-PI/2:PI/2,20,6,{k:'n',ac:130,um:150,dl:.25})}}],[b.cx||W/2,-110,.02],[b.cx||W/2,b.ty,.7]);sfx('warn');return 3.3},
 gust(b,h){const d=R()<.5?1:-1,n=18+4*h;for(let i=0;i<n;i++)at(b,i*.13,()=>{for(let j=0;j<nn(4);j++)bsh(b,'m',0,d*i*.17+j*TAU/nn(4),135,6,{cu:d*.95})});return n*.13+.6},
 zaps(b,h){for(let i=0;i<4+h;i++)at(b,i*.42,()=>HZ({x:clamp(G.p.x+rnd(-40,40),40,W-40),y:clamp(G.p.y+rnd(-40,40),H*.35,H-50),r:50,w:1,fr:h?nn(6):0,k:'z'}));return 2.8+h*.3},
 thunX(b){const d=BA.thun(b,1);BA.gust(b,0);return d+.5},
 /* 태엽 사마귀 */
 sick(b,h){for(let i=0;i<3+h;i++)at(b,i*.55,()=>{for(const s of[0,1]){const[x,y]=mzl(b,'c',s);bsh(b,'c',s,aimP(x,y)+(s?-1:1)*rnd(-.1,.35),340,14,{k:'w',ac:-250})}sfx('slash',.7)});return 2.9+h*.4},
 xsl(b,h){for(let i=0;i<2+h;i++)at(b,i*.95,()=>{const a=rnd(.35,.95);for(const s of[a,-a])slash(G.p.x,G.p.y,s);sfx('charge',1.7)});return 2.3+h*.9},
 blnk(b,h){const n=3+h;for(let i=0;i<n;i++)at(b,i*.8,()=>{fx('rg',b.x,b.y,90,{l:.25,w:7,c:'#9dff6a'});mvTo(b,[rnd(80,W-80),rnd(H*.13,H*.28),.13]);later(.34,live(b,()=>{b.rc=1;const m=nn(6)+h,[x,y]=mzl(b),a=aimP(x,y);for(let j=0;j<m;j++)bsh(b,'m',0,a+(j-(m-1)/2)*.2,168,6)}))});return n*.8+.4},
 flow(b,h){for(let i=0;i<3+h;i++)at(b,i*.8,()=>{const n=30;for(let j=0;j<n;j++){const a=j*TAU/n+i*.3;bsh(b,'m',0,a,92+44*Math.cos(5*(a-i*.3)),6)}});return 2.8+h*.7},
 seed(b,h){for(let i=0;i<nn(5)+h;i++)at(b,i*.4,()=>bsh(b,'m',0,PI/2+rnd(-.9,.9),165,10,{k:'b',sp:[rnd(.7,1.3),nn(7),112,'l']}));return 2.6+h*.3},
 xslX(b){for(let i=0;i<5;i++)at(b,i*.75,()=>{const a=rnd(.2,1.3);for(const s of[a,-a])slash(G.p.x,G.p.y,s,.85)});for(let i=0;i<2;i++)at(b,.5+i*1.6,()=>{for(let j=0;j<18;j++)bsh(b,'m',0,j*TAU/18+i*.17,98,6)});return 4.3},
 /* 용암 용 */
 brth(b,h){const n=28+6*h,d=R()<.5?1:-1;for(let i=0;i<n;i++)at(b,i*.075,()=>{const a=PI/2+d*Math.sin(i*.2)*.85;for(let j=0;j<2;j++)bsh(b,'m',0,a+rnd(-.09,.09),rnd(200,245),8)});return n*.075+.7},
 metr(b,h){for(let i=0;i<4+h;i++)at(b,i*.45,()=>HZ({x:clamp(G.p.x+rnd(-90,90),40,W-40),y:clamp(G.p.y+rnd(-90,60),H*.35,H-50),r:50,w:1.1,fr:nn(7),k:'f',mt:1}));return 3+h*.3},
 wing(b,h){for(let i=0;i<4+h;i++)at(b,i*.6,()=>{for(const s of[-1,1])for(let j=0;j<nn(5);j++)bsh(b,'c',s>0?1:0,PI/2-s*(.05+j*.24),128+j*9,7,{cu:s*.5})});return 2.9+h*.5},
 boun(b,h){const n=nn(6)+h*2;for(let i=0;i<n;i++)at(b,i*.24,()=>bsh(b,'m',0,PI/2+(i%2?1:-1)*rnd(.55,1.05),175,10,{bn:2}));return n*.24+1.4},
 lasr(b,h){const d=G.p.x<b.x?-1:1;HZ({beam:1,b,x:b.x,y:b.y,a:PI/2+d*1.15,da:-d*(1.35+h*.15),w:.9,du:1.5,r:17,ln:[0,-50,1,-50]});if(h)for(let i=0;i<3;i++)at(b,1+i*.5,()=>fan(b,nn(4),.3,120,PI/2+d*.9,{k:'f'}));return 3},
 brthX(b){const d=BA.brth(b,1);BA.metr(b,0);return Math.max(d,3.6)}};
/* 보스마다 공격 다섯과 필살기. 앞의 셋으로 시작해 체력이 줄면 하나씩 는다 */
const BAL_A=[['cann','inks','bubl','torp','bomb'],['pinc','lava','scut','gapr','ram'],['tide','frzb','icic','horn','spry'],['fthr','thun','gust','swop','zaps'],['sick','flow','xsl','blnk','seed'],['brth','wing','metr','lasr','boun']],BAL_X=[['inkX','먹물 폭풍'],['lavaX','용광로 폭발'],['tideX','얼음 해일'],['thunX','천둥 둥지'],['xslX','천 번 베기'],['brthX','불바다']];
/* 보스마다 다른 몸놀림: [가로, 세로, 따라가는 빠르기] */
const BMOV=[(e,A)=>[Math.sin(e.t*.7)*A,Math.sin(e.t*1.4)*20,1.8],(e,A,q)=>{if((e.g0=num(e.g0)-q)<=0){e.g0=rnd(.9,1.5);e.gx=rnd(-A,A)}return[e.gx,Math.abs(Math.sin(e.t*9))*(Math.abs(e.gx+(e.cx||W/2)-e.x)>14?-7:0),3.4]},(e,A)=>[Math.sin(e.t*.45)*A*.9,Math.sin(e.t*1)*32,1.6],(e,A)=>[Math.sin(e.t*1.15)*A*1.15,Math.sin(e.t*2.3)*34-8,2.6],(e,A,q)=>{if((e.g0=num(e.g0)-q)<=0){e.g0=rnd(1.1,1.7);e.gx=rnd(-A,A);e.gy=rnd(-24,30)}return[e.gx,num(e.gy),11]},(e,A)=>[Math.sin(e.t*.8)*A,Math.cos(e.t*1.6)*26,2]];
function bossT(e,q){if(e.rc>0)e.rc=Math.max(0,e.rc-q*4.5);
 if(e.dv){e.y+=(e.dv>0?620:-420)*q;if(e.dv>0&&e.y>H-70){e.dv=-1;G.shake=Math.max(G.shake,10);sfx('slam');for(let i=0;i<nn(7);i++)sht(e.x,e.y-20,-PI*(i+.5)/nn(7),150,7,{k:BKD[e.bi],gr:120})}if(e.dv<0&&e.y<=e.ty){e.y=e.ty;e.dv=0}return}
 if(e.mv){const m=e.mv[0];if(!m.s){m.s=1;m.x0=e.x;m.y0=e.y;m.t=0;if(m.f)m.f()}m.t+=q;const k=Math.min(1,m.t/m.d),z=k*k*(3-2*k);e.x=m.x0+(m.x-m.x0)*z;e.y=m.y0+(m.y-m.y0)*z;if(k>=1){e.mv.shift();if(!e.mv.length)e.mv=null}}
 if(!e.in){e.y+=Math.max(30,(e.ty-e.y)*2.6)*q;if(e.y>=e.ty){e.in=1;e.t=0;e.roar=.55;G.shake=Math.max(G.shake,5)}return}
 const ph=e.raid?Math.min(2,(G.t-num(e.bt))/40|0):e.h>e.mx*.7?0:e.h>e.mx*.35?1:2;
 if(ph>num(e.pz)){e.pz=ph;e.roar=.9;e.wd=0;e.bagA=null;e.at=Math.max(e.at,.35);say(ph>1?'보스가 온 힘을 다해요!':'공격이 거세져요!','#ff7a5a',1.4);sfx('warn');fx('rg',e.x,e.y,240,{l:.5,w:12,c:'#ff6a3c'})}
 if(e.roar>0){e.roar-=q;return}
 if(!e.mv){const[x,y,k]=BMOV[e.bi](e,e.cx?42:104,q);e.x+=((e.cx||W/2)+x-e.x)*Math.min(1,q*k);e.y+=(e.ty+y-e.y)*Math.min(1,q*3)}
 const h=e.fin?ph:Math.min(1,ph);
 if(e.wd>0){e.wd-=q;if(e.wd<=0)e.at=BA[e.nx](e,h)*(ph?.9:1)+(e.fin?.15:.7)}
 else if((e.at-=q)<=0){e.na=num(e.na)+1;const X=e.fin&&ph>1&&e.na%3===0;e.nx=X?BAL_X[e.bi][0]:draw1(e,BAL_A[e.bi].slice(0,e.fin?3+ph:3));e.wd=e.w0=X?.95:.55;if(X){say(BAL_X[e.bi][1]+'!','#ff5ad0',1.3);G.shake=Math.max(G.shake,6)}sfx('charge',X?.9:1.4)}}
