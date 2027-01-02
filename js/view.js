/* 그림 불러오기, 전투 화면 그리기, 손가락 조작, 시간 돌리기 */
const SHT={planes:[3,2],pilots:[3,4],heads:[3,4],bosses:[3,2],enemies:[4,3],weapons:[4,4],gearx:[5,5],uix:[5,5],trait:[6,5],fka:[6,3],fkb:[6,3],fkc:[6,3],fkd:[6,3],chest:[5,2],items:[4,4],fx:[4,4],wings:[4,2],gearc:[5,2],pets:[3,2],parts:[4,3],evx:[5,3],keeps:[4,3],forge:[3,2]},FCOL={B:'#7d6a8f'},IM={},TN={};
const cv=$('cv'),cx=cv.getContext('2d',{alpha:false});let sc=1;
function fit(){const r=cv.getBoundingClientRect(),q=Math.min(2.5,window.devicePixelRatio||1);if(!r.width)return;cv.width=r.width*q;cv.height=r.height*q;sc=cv.width/W;H=cv.height/sc}
addEventListener('resize',fit);
const loadAll=bar=>{const n=[...Object.keys(SHT),'bg0','bg1','bg2','bg3','bg4','bg5'];let k=0;return Promise.all(n.map(x=>new Promise(r=>{const i=new Image;i.onload=i.onerror=()=>{if(i.width)IM[x]=i;bar(++k/n.length);r()};i.src='img/'+x+'.webp'}))).then(()=>{for(const x of['enemies','bosses']){TN[x]=tintOf(IM[x],'#fff',.88);TN[x+'i']=tintOf(IM[x],'#58cbff',.55)}colF()})};
/* 적 그림에서 몸 색을 뽑아 파편 색으로 쓴다 */
function colF(){try{const im=IM.enemies,z=im.width/4,t=document.createElement('canvas');t.width=t.height=12;const g=t.getContext('2d',{willReadFrequently:true});for(const k in FOE){const i=FOE[k].i;g.clearRect(0,0,12,12);g.drawImage(im,i%4*z,(i/4|0)*z,z,z,0,0,12,12);const d=g.getImageData(0,0,12,12).data;let b=[138,147,176],m=-1;for(let j=0;j<d.length;j+=4){if(d[j+3]<200)continue;const s=Math.max(d[j],d[j+1],d[j+2])-Math.min(d[j],d[j+1],d[j+2]);if(s>m){m=s;b=[d[j],d[j+1],d[j+2]]}}FCOL[k]=`rgb(${b})`}}catch{}}
function tintOf(im,c,a){const t=document.createElement('canvas');t.width=im.width;t.height=im.height;const g=t.getContext('2d');g.drawImage(im,0,0);g.globalCompositeOperation='source-atop';g.globalAlpha=a;g.fillStyle=c;g.fillRect(0,0,t.width,t.height);return t}
/* 미리 그려 두는 총알 */
const orb=(c1,c2,l=1)=>{const t=document.createElement('canvas');t.width=48;t.height=48*l;const g=t.getContext('2d');g.scale(1,l);const q=g.createRadialGradient(24,24,2,24,24,23);q.addColorStop(0,'#fff');q.addColorStop(.38,'#fff');q.addColorStop(.5,c1);q.addColorStop(.72,c2);q.addColorStop(1,c2+'00');g.fillStyle=q;g.fillRect(0,0,48,48);return t};
const ORB={gun:orb('#ffe14a','#ff9a1f',2.2),foe:orb('#ff5a7a','#c4124a'),dr:orb('#8ff0ff','#2f9bff',1.6),lit:orb('#7dffe6','#12b89a'),storm:orb('#c9a6ff','#6a3cff'),gun1:orb('#ffd21f','#ff8a00',2.5),gun2:orb('#ff8a5a','#ff1f1f',2.8),gun3:orb('#8ff0ff','#a13cff',3.1)};
/* 초월 빛무리: 노랑, 빨강, 보라 */
const HAL=[null,...[1,2,3].map(i=>{const t=document.createElement('canvas');t.width=t.height=64;const g=t.getContext('2d'),q=g.createRadialGradient(32,32,3,32,32,32);q.addColorStop(0,FKC[i]);q.addColorStop(.45,FKC[i]+'88');q.addColorStop(1,FKC[i]+'00');g.fillStyle=q;g.fillRect(0,0,64,64);return t})],halo=(t,x,y,z,a=.75)=>{if(!t)return;cx.globalAlpha=Math.max(0,a);cx.drawImage(HAL[t],x-z/2,y-z/2,z,z);cx.globalAlpha=1};
function spr(n,i,x,y,z,a=0,im=IM[n]){if(!im)return;const c=SHT[n][0],s=im.width/c,X=i%c*s,Y=(i/c|0)*s;if(a){cx.save();cx.translate(x,y);cx.rotate(a);cx.drawImage(im,X,Y,s,s,-z/2,-z/2,z,z);cx.restore()}else cx.drawImage(im,X,Y,s,s,x-z/2,y-z/2,z,z)}
/* 맞으면 납작하게 눌리며 뒤로 밀리는 적 */
function psp(n,i,x,y,z,a,im,p){if(!(p>0)){spr(n,i,x,y,z,a,im);return}const c=SHT[n][0],s=im.width/c;cx.save();cx.translate(x+(R()-.5)*p*3,y-p*4);cx.rotate(a);cx.scale(1+.2*p,1-.15*p);cx.drawImage(im,i%c*s,(i/c|0)*s,s,s,-z/2,-z/2,z,z);cx.restore()}
const rim=(im,x,y,w,h,a)=>{cx.save();cx.translate(x,y);cx.rotate(a);cx.drawImage(im,-w/2,-h/2,w,h);cx.restore()};
const txt=(s,x,y,z,c='#fff',al='center',st='#1a1f3d')=>{cx.font=z+'px Jua,sans-serif';cx.textAlign=al;cx.textBaseline='middle';cx.lineJoin='round';cx.lineWidth=z*.24;cx.strokeStyle=st;cx.strokeText(s,x,y);cx.fillStyle=c;cx.fillText(s,x,y)};
const bar=(x,y,w,h,p,c,b='#1a1f3d')=>{cx.fillStyle=b;cx.beginPath();cx.roundRect(x-2,y-2,w+4,h+4,h/2+2);cx.fill();if(p>0){cx.fillStyle=c;cx.beginPath();cx.roundRect(x,y,Math.max(h,w*Math.min(1,p)),h,h/2);cx.fill();cx.fillStyle='#ffffff55';cx.fillRect(x+h/2,y+1,Math.max(0,w*Math.min(1,p)-h),h*.3)}};
/* 배경: 한 장씩 뒤집어 이어 붙여 이음매를 숨긴다 */
function drawBg(i,y){const im=IM['bg'+i]||IM.bg1;if(!im){cx.fillStyle='#3b7bea';cx.fillRect(0,0,W,H);return}const h=W*im.height/im.width,k=Math.floor(-y/h);for(let j=k;j*h+y<H;j++){const Y=j*h+y;if(j&1){cx.save();cx.translate(0,Y+h);cx.scale(1,-1);cx.drawImage(im,0,0,W,h+1);cx.restore()}else cx.drawImage(im,0,Y,W,h+1)}}
const bgN=()=>BIO.indexOf(bio());

function drawShip(x,y,tilt,z=76,al=1){const i=S.plane;cx.globalAlpha=al;const f=10+Math.sin(performance.now()/40)*4;cx.fillStyle='#ff9a1f';for(const q of[-9,9]){cx.beginPath();cx.ellipse(x+q,y+z*.42,4,f,0,0,TAU);cx.fill()}cx.fillStyle='#fff6b0';for(const q of[-9,9]){cx.beginPath();cx.ellipse(x+q,y+z*.39,2.2,f*.55,0,0,TAU);cx.fill()}
 cx.save();cx.translate(x,y);cx.transform(1-Math.abs(tilt)*.18,tilt*.12,0,1,0,0);spr('planes',i,0,0,z);spr('heads',S.pilot,0,-z*.02,z*.4);cx.restore();cx.globalAlpha=1}
const COL={fire:['#fff3b0','#ff7a1f'],lit:['#fff','#22e0c0'],poi:['#f0ffb0','#7bdc1f']};
const line=(x1,y1,x2,y2,w,c)=>{cx.lineCap='round';for(const[k,q]of[[1.9,c[1]+'66'],[1,c[1]],[.45,c[0]]]){cx.lineWidth=w*k;cx.strokeStyle=q;cx.beginPath();cx.moveTo(x1,y1);cx.lineTo(x2,y2);cx.stroke()}};
function zapL(pt,w){cx.lineJoin='round';for(const[k,c]of[[2.2,'#5a6bff88'],[1,'#a9c4ff'],[.45,'#fff']]){cx.lineWidth=w*k;cx.strokeStyle=c;cx.beginPath();pt.forEach(([x,y],i)=>{if(!i){cx.moveTo(x,y);return}const[a,b]=pt[i-1];for(let j=1;j<4;j++)cx.lineTo(a+(x-a)*j/4+rnd(-9,9),b+(y-b)*j/4+rnd(-9,9));cx.lineTo(x,y)});cx.stroke()}}
function drawFx(f){if(f.t<0)return;const q=f.t/f.l,x=f.fo?G.p.x:f.x,y=f.fo?G.p.y:f.y;
 if(f.k==='boom')spr('fx',Math.min(7,q*8|0),x,y,f.r*2.5,f.a||0);
 else if(f.k==='hit')spr('fx',0,x,y,f.r*2.4,q*3);
 else if(f.k==='star')spr('forge',3,x,y,f.r*2.6*(1-.45*q),f.a+q);
 else if(f.k==='fl'){cx.fillStyle='#fff';cx.beginPath();cx.arc(x,y,f.r*(.75+.4*q),0,TAU);cx.fill()}
 else if(f.k==='puff'){const e=1-(1-q)**3;cx.globalAlpha=q<.55?1:(1-q)/.45;spr('forge',4,x,y,f.r*2*(.45+.65*e),f.a+q*.5);cx.globalAlpha=1}
 else if(f.k==='smk'){cx.globalAlpha=.55*(1-q);spr('forge',5,x,y-q*16,f.r*2*(.55+.5*q),f.a);cx.globalAlpha=1}
 else if(f.k==='rg'){const e=1-(1-q)**2.4;cx.globalAlpha=1-q;cx.strokeStyle=f.c||'#fff3c4';cx.lineWidth=(f.w||4)*(1-q)+.5;cx.beginPath();cx.arc(x,y,f.r*(.2+.8*e),0,TAU);cx.stroke();cx.globalAlpha=1}
 else if(f.k==='zap'){zapL(f.pt,f.w*(1-q*.6)*(1+.22*tr('arc')));if(tr('arc'))for(const[a,b]of f.pt)halo(tr('arc'),a,b,70*(1-q))}
 else if(f.k==='arc'){if(f.fo)halo(tr('blade'),x,y,f.r*2.9,.6*(1-q));cx.globalAlpha=1-q*q;spr('fx',12,x,y,f.r*2.1*(f.z||1),(f.a||0)+q*5);cx.globalAlpha=1}
 else if(f.k==='cone'){cx.globalAlpha=1-q;const g=cx.createRadialGradient(x,y,10,x,y,f.r);g.addColorStop(0,'#fff');g.addColorStop(.3,'#c9b0ff');g.addColorStop(1,'#6a3cff00');cx.fillStyle=g;cx.beginPath();cx.moveTo(x,y);const A=f.dn?PI/2:-PI/2;cx.arc(x,y,f.r,A-f.an,A+f.an);cx.fill();for(let i=0;i<4;i++){const a=A+rnd(-f.an,f.an);zapL([[x,y],[x+Math.cos(a)*f.r*.92,y+Math.sin(a)*f.r*.92]],3)}cx.globalAlpha=1}
 else{const k=+f.k[1];cx.globalAlpha=Math.min(1,(1-q)*1.6);spr('fx',{1:8,2:9,3:10,6:14}[k]||10,x,y,f.r*2*(k===6?.25+.85*q:.6+.5*q),f.a||0);cx.globalAlpha=1}}

/* 초월한 무기의 빛줄기에는 단계 색 겉빛을 두른다 */
const glow=(a,b,c,d,w,t)=>{if(!t)return;cx.strokeStyle=FKC[t];cx.lineCap='round';cx.globalAlpha=.2;cx.beginPath();cx.moveTo(a,b);cx.lineTo(c,d);for(const k of[1,.85,.72,.6]){cx.lineWidth=w*k;cx.stroke()}cx.globalAlpha=1};
const PBD={saw:b=>spr('items',10,b.x,b.y,b.z,G.t*14),laser:b=>rim(ORB.lit,b.x,b.y,b.z,b.z,0),rkt:b=>spr('items',8,b.x,b.y,b.z*1.25,b.a+PI/2),acid:b=>spr('items',13,b.x,b.y,b.z*1.2,b.a+PI/2),frost:b=>b.r>40?spr('fkd',10,b.x,b.y,b.z*1.1,G.t*6):spr('items',9,b.x,b.y,b.z*1.3,b.a+PI/2),blade:b=>spr('fx',12,b.x,b.y,b.z*1.5,b.a+PI/2+.6),storm:b=>rim(ORB.storm,b.x,b.y,b.z*1.3,b.z*1.3,0)};
function draw(){const g=G,p=g.p,now=g.t;cx.setTransform(sc,0,0,sc,0,0);if(g.shake>0&&S.shake)cx.translate(rnd(-g.shake,g.shake)*.5,rnd(-g.shake,g.shake)*.5);
 drawBg(bgN(),g.bg);cx.fillStyle='#0a123018';cx.fillRect(0,0,W,H);
 for(const z of g.ZO){const k=Math.min(1,z.t*5,(z.l-z.t)*4);if(z.hole)spr('fx',15,z.x,z.y,z.r*2.7*k,-z.t*5);else if(z.gas){cx.globalAlpha=.7*k;spr('fx',11,z.x,z.y,z.r*2.5,z.t*.5);cx.globalAlpha=1}else for(let i=0;i<5;i++)spr('fx',2+((z.t*9+i*2)%4|0),z.x+Math.cos(i*1.26)*z.r*.5,z.y+Math.sin(i*1.26)*z.r*.4-6,z.r*1.2)}
 for(const z of g.HZ){const q=Math.min(1,z.t/z.w);cx.fillStyle='#ff2a2a33';cx.strokeStyle='#ff3a2a';cx.lineWidth=3;if(z.bar){cx.fillRect(z.x-z.r,0,z.r*2,H);cx.fillStyle='#ff2a2a44';cx.fillRect(z.x-z.r*q,0,z.r*2*q,H);cx.strokeRect(z.x-z.r,-5,z.r*2,H+10)}else{cx.beginPath();cx.arc(z.x,z.y,z.r,0,TAU);cx.fill();cx.stroke();cx.beginPath();cx.arc(z.x,z.y,z.r*q,0,TAU);cx.fill()}}
 if(g.ray>0)line(p.x,p.y-30,p.x,-20,92*Math.min(1,g.ray*4),COL.lit);if(g.scor>0)line(p.x,p.y-30,p.x,-20,40*Math.min(1,g.scor*4),COL.poi);
 const w=g.W.laser;if(w?.on>0){const z=lasW()*1.5*Math.min(1,w.on*6)*(1+.08*tr('laser')),fl=1+Math.sin(now*60)*.08;glow(p.x,p.y-34,p.x,-20,z*2.3*fl,tr('laser'));if(fk('laser','wing'))for(const s of[-58,58])line(p.x+s,p.y-10,p.x+s,-20,z*.5*fl,COL.lit);if(fk('laser','cross'))line(-20,p.y-90,W+20,p.y-90,z*.7*fl,COL.lit);line(p.x,p.y-34,p.x,-20,z*fl,COL.lit)}
 const bm=g.W.beam;if(bm?.on>0&&bm.ln)for(const[a,b,c,d]of bm.ln){const t=tr('beam'),z=(5+bm.fo*3)*(1+.15*t);glow(a,b,c,d,z*3.6,t);line(a,b,c,d,z,COL.fire);halo(t,c,d,90);spr('fx',1+((now*18|0)%3),c,d,34+t*6)}
 for(const i of g.IT){const b=i.k==='xp'?[0,15+Math.min(9,i.v*26)]:i.k==='coin'?[3,20]:i.k==='kit'?[5,36]:[4,50];if(i.k==='box'){cx.globalAlpha=.8;spr('fx',14,i.x,i.y,86+Math.sin(now*7)*12);cx.globalAlpha=1}spr('items',b[0],i.x,i.y+(b[1]>30?Math.sin(now*5)*3:0),b[1]*1.15)}
 for(const e of g.E){if(e.y<-90)continue;const wob=Math.sin(e.t*6+e.s)*.06;
  if(e.isB){const im=e.fl>.045?TN.bosses:IM.bosses;psp('bosses',e.bi,e.x,e.y,e.r*3.1,Math.sin(e.t*1.6)*.04,im,num(e.pn)*.22);continue}
  if(e.ast){psp('items',12,e.x,e.y,e.r*2.6,e.s+e.t,IM.items,num(e.pn)*.6);continue}
  const im=e.fl>0?TN.enemies:e.frz>0?TN.enemiesi:IM.enemies;if(e.elite){cx.globalAlpha=.75;spr('fx',14,e.x,e.y,e.r*3.6,now);cx.globalAlpha=1}psp('enemies',FOE[e.k].i,e.x,e.y,e.r*3,wob,im,num(e.pn));if(e.burn>0)spr('fx',2+((now*10+e.s)%3|0),e.x,e.y-4,e.r*1.7);if(e.elite)bar(e.x-26,e.y-e.r-14,52,6,e.h/e.mx,'#ff9a1f')}
 for(const b of g.PB){const f=PBD[b.k],T=b.dr?0:tr(b.k);if(T&&b.k!=='gun')halo(T,b.x,b.y,b.z*2.1);if(f)f(b);else if(b.rk)spr('items',8,b.x,b.y,b.z*1.25,b.a+PI/2);else if(b.k==='lit')rim(ORB.lit,b.x,b.y,b.z,b.z,0);else if(b.dr)rim(ORB.dr,b.x,b.y,b.z*.6,b.z,b.a+PI/2);else{if(T>1)halo(T,b.x,b.y+6,b.z*1.9,.55);rim(ORB['gun'+(T||'')],b.x,b.y,b.z*(.6+.07*T),b.z*(1.3+.2*T),b.a+PI/2)}}
 if(g.W.saw){const z=sawZ()*3;for(let i=0;i<sawN();i++){const[x,y]=sawP(i);halo(tr('saw'),x,y,z*2);cx.globalAlpha=.5;spr('fx',8,x,y,z*1.25,-now*6);cx.globalAlpha=1;spr('items',10,x,y,z,now*14)}}
 for(const f of g.FX)if(f.k==='cone'||f.k==='arc')drawFx(f);
 S.dq.forEach((i,j)=>{if(drS(i)[0])spr('wings',i,p.x+(j?46:-46),p.y+12+Math.sin(now*4+j*2)*4,36)});
 if(mode!=='dead'){const bl=p.inv>0&&!g.done&&(now*14|0)%2;const T=Math.max(0,...Object.keys(g.W).map(tr));halo(T,p.x,p.y+6,120+Math.sin(now*5)*10,.5);drawShip(p.x,p.y+num(g.rc)*3,p.tilt,76*(1-.1*num(g.md.mini)),bl?.45:g.phan>0?.65:1);if(g.mz>0)spr('fx',13,p.x,p.y-48,34,-PI/2);if(g.sh>0){cx.strokeStyle='#9ff2ff';cx.fillStyle='#5fd8ff38';cx.lineWidth=3;cx.beginPath();cx.arc(p.x,p.y,44+Math.sin(now*6)*2,0,TAU);cx.fill();cx.stroke()}if(g.fr>0||g.pow10>0||g.dash>0){cx.globalAlpha=.7;spr('fx',14,p.x,p.y,100+Math.sin(now*12)*12,now*3);cx.globalAlpha=1}bar(p.x-28,p.y+44,56,7,g.hp/mhp(),g.hp<mhp()*.3?'#ff4b3a':'#5be05a')}
 plusDraw(g);for(const f of g.FX)if(f.k!=='cone'&&f.k!=='arc')drawFx(f);
 for(const s of g.PT){const q=1-s.t/s.l;cx.fillStyle=s.c;if(s.gv){cx.globalAlpha=Math.min(1,q*2.5);cx.save();cx.translate(s.x,s.y);cx.rotate(s.ro+s.t*9);cx.fillRect(-s.z/2,-s.z/2,s.z,s.z*.7);cx.restore();continue}cx.globalAlpha=q;cx.fillRect(s.x-s.z/2,s.y-s.z/2,s.z*q+1,s.z*q+1)}cx.globalAlpha=1;
 for(const b of g.EB){if(b.rk)spr('items',8,b.x,b.y,34,Math.atan2(b.vy,b.vx)+PI/2);else{const z=b.r*3.3;cx.drawImage(ORB.foe,b.x-z/2,b.y-z/2,z,z)}}
 for(const n of g.NU){const q=n.t/.62,z=n.me?23:n.g?18:n.c?31:17,s=q<.18?1+(.18-q)*(n.c?6:4):1;cx.globalAlpha=q>.7?(1-q)/.3:1;txt(n.v,n.x,n.y-q*30,z*s,n.me?'#ff5a4a':n.g?'#7dff8a':n.c?'#ff4b3a':n.w>0?'#ffe14a':n.w<0?'#a9b4cf':'#fff','center',n.c?'#fff3b0':'#1a1f3d')}cx.globalAlpha=1;
 cx.setTransform(sc,0,0,sc,0,0);if(g.cd.includes('dark')){const q=cx.createRadialGradient(p.x,p.y-40,90,p.x,p.y-40,310);q.addColorStop(0,'#05081c00');q.addColorStop(1,'#05081cee');cx.fillStyle=q;cx.fillRect(0,0,W,H)}if(g.red>0){const q=cx.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,H*.62);q.addColorStop(0,'#ff000000');q.addColorStop(1,'#ff0000');cx.globalAlpha=Math.min(.7,g.red*2);cx.fillStyle=q;cx.fillRect(0,0,W,H);cx.globalAlpha=1}
 if(g.wf>0){cx.globalAlpha=Math.min(.8,g.wf);cx.fillStyle=g.wfc||'#fff';cx.fillRect(0,0,W,H);cx.globalAlpha=1}if(g.hp<mhp()*.25&&mode==='play'){cx.strokeStyle='#ff2a2a';cx.globalAlpha=.3+Math.sin(now*8)*.25;cx.lineWidth=14;cx.strokeRect(0,0,W,H);cx.globalAlpha=1}
 hud(g)}
function hud(g){bar(44,12,W-112,10,g.xp,'#3fd8ff');txt('Lv.'+g.lv,24,17,16,'#ffe14a');
 if(g.kind==='ch'){txt('웨이브 '+g.w+' / '+g.max,W/2,42,20);const a=g.max*7.4,x=W/2-a/2;for(let i=1;i<=g.max;i++){const b=midW(g.n).includes(i),f=i===g.max,z=f?6:b?5:2.6;cx.fillStyle='#1a1f3d';cx.beginPath();cx.arc(x+(i-.5)*7.4,60,z+1.6,0,TAU);cx.fill();cx.fillStyle=i<g.w?'#ffcf24':i===g.w?'#fff':f?'#ff5a4a':b?'#ffa04a':'#7f8fc9';cx.beginPath();cx.arc(x+(i-.5)*7.4,60,z,0,TAU);cx.fill()}}
 else txt(PK[g.kind]?.h(g)||DUN[g.kind].n+' '+mmss(Math.max(0,g.lim-g.t)),W/2,44,20);
 spr('items',3,18,44,22);txt(big(Math.round(g.gold)),32,44,16,'#ffe14a','left');spr('items',15,18,68,20);txt(big(g.kills),32,68,16,'#fff','left');
 if(g.cb>9&&g.cbT>0){const z=(24+Math.min(14,g.cb/18))*(1+.35*num(g.cbP)),c=g.cb>199?'#d68aff':g.cb>99?'#ff6a4a':g.cb>49?'#ffcf24':'#fff';cx.globalAlpha=Math.min(1,g.cbT*2);txt(g.cb,W-14,158,z,c,'right');txt('연속 처치',W-14,183,13,'#fff','right');cx.globalAlpha=1}
 if(g.boss){const b=g.boss;bar(50,82,W-100,13,b.h/b.mx,b.fin?'#ff4b3a':'#ff9a1f');txt(BOSS[b.bi].n,W/2,88,14);const o=g.E.find(x=>x.isB&&!x.dead&&x!==b);if(o){bar(50,104,W-100,13,o.h/o.mx,'#7a8bff');txt(BOSS[o.bi].n,W/2,110,14)}}
 if(g.warn>0&&(g.warn*6|0)%2){cx.fillStyle='#ff2a2a55';cx.fillRect(0,H*.36,W,64);txt('경고!',W/2,H*.36+32,40,'#ffe14a','center','#a0101a')}
 else if(g.msg){const m=g.msg,q=Math.min(1,(m.s-m.l)*7);cx.globalAlpha=Math.min(1,m.l*3);txt(m.t,W/2,H*.3,26*(1.5-.5*q),m.c);cx.globalAlpha=1}
 const ks=Object.keys(g.W);ks.forEach((k,i)=>{const x=22+i*34,y=H-20;cx.globalAlpha=.9;cx.fillStyle='#1a1f3dcc';cx.beginPath();cx.roundRect(x-15,y-15,30,30,7);cx.fill();skSpr(k,x,y,28);const T=tr(k);txt(g.W[k].l,x+10,y-10,12,T?FKC[T]:'#fff');for(let j=0;j<3;j++){cx.fillStyle='#1a1f3d';cx.fillRect(x-14+j*10,y+9,9,9);cx.fillStyle=j<T?FKC[j+1]:'#4a5584';cx.fillRect(x-12.5+j*10,y+10.5,6,6)}});Object.keys(g.md).forEach((k,i)=>{const x=W-20-i*30,y=H-20;spr('fkd',12+MD[k][2],x,y,27);txt(g.md[k],x+9,y+9,12)});cx.globalAlpha=1;
 if(g.p.hint>0||(g.t<4&&g.w===1&&S.runs<4))txt('손가락으로 끌어서 움직여요',W/2,H*.62,18)}
const skSpr=(k,x,y,z)=>k==='saw'?spr('items',10,x,y,z):spr('weapons',SK[k].i,x,y,z);

/* ---------- 조작: 손가락이 움직인 만큼 비행기가 움직인다 ---------- */
let pid=null,px=0,py=0;
cv.addEventListener('pointerdown',e=>{audio();if(mode!=='play')return;pid=e.pointerId;px=e.clientX;py=e.clientY;held=true;try{cv.setPointerCapture(pid)}catch{}});
cv.addEventListener('pointermove',e=>{if(e.pointerId!==pid||mode!=='play')return;const k=W/cv.clientWidth*[1,1.3,1.6][num(S.sns)],p=G.p,dx=(e.clientX-px)*k;p.x=clamp(p.x+dx,18,W-18);p.y=clamp(p.y+(e.clientY-py)*k,110,H-46);p.tilt=clamp(p.tilt+dx*.06,-1,1);px=e.clientX;py=e.clientY});
for(const t of['pointerup','pointercancel'])cv.addEventListener(t,e=>{if(e.pointerId===pid){pid=null;held=false}});
document.addEventListener('pointerdown',audio,true);
document.addEventListener('visibilitychange',()=>{if(document.hidden){save();if(mode==='play')ui.pause();AC?.suspend?.()}else audio()});

/* ---------- 시간 ---------- 손을 떼면 느려진다(설정에서 끌 수 있음) */
let lt=0,hbg=0;const SPD=1.12;
function loop(t){requestAnimationFrame(loop);const d=Math.min(.05,(t-lt)/1000||0);lt=t;music();
 if(G&&mode!=='home'&&mode!=='load'){const g=G;g.wf=Math.max(0,num(g.wf)-d*3);g.cbP=Math.max(0,num(g.cbP)-d*7);g.rc=Math.max(0,num(g.rc)-d*14);if(mode==='play'){const aim=S.slow&&!held&&g.t>1&&!g.done?.18:1;g.ts+=(aim-g.ts)*Math.min(1,d*12);if(g.hs>0)g.hs-=d;let q=d*SPD*g.ts*(g.hs>0?.07:1)*(g.done?.6:1);g.bg+=q*(g.boss?40:95);g.shake=Math.max(0,g.shake-d*32);g.p.tilt*=1-Math.min(1,d*8);while(q>0&&mode==='play'){const s=Math.min(q,1/50);step(s);q-=s}}if(G)draw()}
 else if(mode==='home'){hbg+=d*26;cx.setTransform(sc,0,0,sc,0,0);if(ui.tab===2)drawBg((ui.sel-1)%6,hbg)}}
