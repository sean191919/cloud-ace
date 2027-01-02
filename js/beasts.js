/* 적과 보스를 살아 움직이게 그린다.
   그림 한 장을 세로 조각, 가로 조각으로 나눠 이어지게 비틀어서 날개는 퍼덕이고 다리는 흔들리게 한다.
   u, v: 가운데 0, 가장자리 -1과 1. y 세로로 밀기, x 가로 자리, r 가로로 밀기, w 가로 넓이 */
const sg=Math.sign,ab=Math.abs,Sn=Math.sin,WCV={};
function warp(im,X,Y,s,D,p,S){const T=Math.round(S*1.4),o=T/2,h=S/2;const c=WCV[S]??=[0,1].map(()=>{const c=document.createElement('canvas');c.width=c.height=T;return[c,c.getContext('2d')]});const[a,g]=c[0],n=14;
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,T,T);for(let i=0;i<n;i++){const u0=i/n*2-1,u1=(i+1)/n*2-1,y0=D.y?D.y(u0,p)*h:0,y1=D.y?D.y(u1,p)*h:0,x0=(D.x?D.x(u0,p):u0)*h,x1=(D.x?D.x(u1,p):u1)*h,w=Math.max(.5,x1-x0);g.setTransform(1,(y1-y0)/w,0,1,o+x0,o-h+y0);g.drawImage(im,X+i*s/n,Y,s/n,s,0,0,w+.7,S)}
 if(!D.r&&!D.w)return a;const[b,q]=c[1],m=16,H1=T/m;q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,T,T);for(let j=0;j<m;j++){const Y0=j*H1,v0=(Y0-o)/h,v1=(Y0+H1-o)/h,d0=D.r?D.r(v0,p)*h:0,d1=D.r?D.r(v1,p)*h:0,k=D.w?D.w((v0+v1)/2,p):1;q.setTransform(k,0,(d1-d0)/H1,1,o-o*k+d0,Y0);q.drawImage(a,0,Y0,T,Math.min(H1+.7,T-Y0),0,0,T,Math.min(H1+.7,T-Y0))}return b}
/* 일반 적: p는 0에서 한 바퀴. 처음과 끝이 이어진다 */
const flap=(A,F)=>({y:(u,p)=>-Math.pow(ab(u),1.5)*A*Sn(p),x:(u,p)=>u*(1-F*ab(u)*(.5+.5*Math.cos(p)))}),step2=A=>(u,p)=>sg(u)*Math.min(1,ab(u)*1.6)*A*Sn(p),low=v=>Math.max(0,v+.05);
const EWP={bat:{...flap(.42,.16),w:(v,p)=>1+.03*Sn(p)},bee:{y:(u,p)=>-Math.pow(ab(u),2)*.16*Sn(p*3),r:(v,p)=>low(v)*.16*Sn(p)},jelly:{w:(v,p)=>v<0?1+.12*Sn(p):1-.16*Sn(p),r:(v,p)=>low(v)*.24*Sn(p+v*3.4)},puff:{w:(v,p)=>1+.07*Sn(p),y:(u,p)=>.05*ab(u)*Sn(p+1)},turt:{y:step2(.09),r:(v,p)=>.05*Sn(p)*v},fish:{r:(v,p)=>(1-v)*.17*Sn(p*2+v*2.6)},crow:flap(.4,.14),gull:flap(.44,.16),mole:{y:step2(.12),r:(v,p)=>low(v)*.07*Sn(p*4)},beet:{y:step2(.11),r:(v,p)=>-Math.min(0,v)*.06*Sn(p)},snip:{y:(u,p)=>u*.07*Sn(p),r:(v,p)=>low(v)*.05*Sn(p*2)},ufo:{y:(u,p)=>u*.16*Sn(p),w:(v,p)=>v>.1?1+.05*Math.cos(p*2):1}},EFR=10,ECL=150,ESP={bat:13,bee:10,jelly:5,puff:4,turt:6,fish:9,crow:11,gull:9,mole:10,beet:7,snip:4,ufo:5};
/* 적 움직임은 미리 그려 둔다: 줄마다 한 종류, 칸마다 한 동작 */
const TWO=['bat','bee','crow','gull','jelly','fish'];
function atlas(im,im2){const K=Object.keys(FOE),t=document.createElement('canvas'),z=im.width/4;t.width=EFR*ECL;t.height=K.length*ECL;const g=t.getContext('2d'),S=Math.round(ECL/1.4);for(const k of K)for(let f=0;f<EFR;f++){const i=FOE[k].i,p=f*TAU/EFR,b=im2&&TWO.includes(k)&&Sn(p)<-.2,m=b?im2:im,z=m.width/4,w=warp(m,i%4*z,(i/4|0)*z,z,EWP[k],b?p+PI*.75:p,S);g.drawImage(w,f*ECL,i*ECL,ECL,ECL)}return t}
const beastsOn=()=>{const A=atlas(IM.enemies,IM.enemies2);TN.ea=A;TN.eaf=tintOf(A,'#fff',.88);TN.eai=tintOf(A,'#58cbff',.55);if(IM.bosses2)TN.bosses2=tintOf(IM.bosses2,'#fff',.88);if(IM.enemies2)TN.enemies2=tintOf(IM.enemies2,'#fff',.88)};

/* ---------- 총알 모양 ---------- 둥근 것은 천천히, 뾰족한 것은 가는 쪽이 보인다 */
const EBC={o:['#ff5a7a','#c4124a'],n:['#ff7a4a','#c81e1e'],b:['#ff6ad0','#a0128a'],i:['#b06aff','#5a14b8'],f:['#ffb02a','#e03a08'],c:['#6ad8ff','#1a5ad8'],l:['#8dff4a','#1a8a2a'],w:['#d2ff5a','#2f9a1a'],z:['#ffe14a','#7a2ad8']},EBS={o:[3.3,3.3],b:[3,3],i:[3.2,3.2],n:[6.4,2.9],z:[6.4,3.2],f:[5,3.3],c:[4.6,2.9],l:[4.6,3],w:[3.4,3.4]},EBI={};
function ebI(k){if(EBI[k])return EBI[k];const t=EBI[k]=document.createElement('canvas'),g=t.getContext('2d'),[w,h]=EBS[k],[c1,c2]=EBC[k],X=w*16,Y=h*16,x=X/2,y=Y/2;t.width=X;t.height=Y;g.lineJoin='round';
 const P={n:q=>{g.moveTo(x+x*.92*q,y);g.quadraticCurveTo(x+x*.3*q,y-y*.8*q,x-x*.9*q,y);g.quadraticCurveTo(x+x*.3*q,y+y*.8*q,x+x*.92*q,y)},c:q=>{g.moveTo(x+x*.9*q,y);g.lineTo(x+x*.1*q,y-y*.72*q);g.lineTo(x-x*.85*q,y);g.lineTo(x+x*.1*q,y+y*.72*q);g.closePath()},l:q=>{g.moveTo(x+x*.9*q,y);g.quadraticCurveTo(x,y-y*1.25*q,x-x*.85*q,y);g.quadraticCurveTo(x,y+y*1.25*q,x+x*.9*q,y)},f:q=>{g.arc(x+x*.28,y,y*.8*q,-PI/2,PI/2);g.quadraticCurveTo(x-x*.2*q,y+y*.62*q,x-x*.9*q,y);g.quadraticCurveTo(x-x*.2*q,y-y*.62*q,x+x*.28,y-y*.8*q)},z:q=>{g.moveTo(x+x*.92*q,y);g.lineTo(x+x*.02*q,y-y*.75*q);g.lineTo(x+x*.05*q,y-y*.2*q);g.lineTo(x-x*.85*q,y-y*.2*q);g.lineTo(x-x*.1*q,y+y*.75*q);g.lineTo(x-x*.08*q,y+y*.2*q);g.closePath()},w:q=>{g.arc(x,y,x*.86*q,-1.9,1.9);g.quadraticCurveTo(x+x*.5,y,x+Math.cos(-1.9)*x*.86*q,y+Sn(-1.9)*x*.86*q)}}[k]||(q=>g.arc(x,y,x*.86*q,0,TAU));
 for(const[q,c]of[[1,'#2a0830'],[.84,c2],[.64,c1],[.38,'#fff']]){g.fillStyle=c;g.beginPath();P(q);g.fill()}return t}
function drawEB(b){if(b.rk){if(num(b.t)%.1<.05)spark(b.x-b.vx*.05,b.y-b.vy*.05,1,40,'#ffb04a');spr('items',8,b.x,b.y,34,Math.atan2(b.vy,b.vx)+PI/2);return}const k=b.k||'o',im=ebI(k),[w,h]=EBS[k],q=b.dl>0?.8+.25*Sn(b.dl*50):b.sp?1+.12*Sn(num(b.t)*(14+num(b.t)*16)):Math.min(1,.55+num(b.t)*5),a=w!==h?(b.dl>0||!b.vx&&!b.vy?b.a:Math.atan2(b.vy,b.vx)):k==='w'?num(b.t)*14:0;if(!a)cx.drawImage(im,b.x-b.r*w*q/2,b.y-b.r*h*q/2,b.r*w*q,b.r*h*q);else rim(im,b.x,b.y,b.r*w*q,b.r*h*q,a)}

/* ---------- 위험 표시 ---------- */
function drawHZ(z){const q=Math.min(1,z.t/z.w),on=z.t>=z.w,al=on?Math.max(0,1-(z.t-z.w-num(z.du))/.22):1;cx.lineWidth=3;
 if(z.ln){const[a,b,c,d]=z.ln,C=z.beam?['#fff3b0','#ff5a1a']:z.k===1?['#fff','#7dff3a']:['#fff','#ff5a4a'];if(on){if(!z.soft){cx.globalAlpha=Math.min(1,al);line(a,b,c,d,z.r*2*(z.beam?1+.1*Sn(z.t*60):Math.max(.1,al)),C);cx.globalAlpha=1}}else{cx.globalAlpha=.2+.16*Sn(z.t*26)+.18*q;cx.strokeStyle='#ff2a2a';cx.lineCap='butt';cx.lineWidth=z.r*2;cx.beginPath();cx.moveTo(a,b);cx.lineTo(c,d);cx.stroke();cx.globalAlpha=.9;cx.lineWidth=2+2*q;cx.setLineDash([16,10]);cx.lineDashOffset=-z.t*90;cx.beginPath();cx.moveTo(a,b);cx.lineTo(c,d);cx.stroke();cx.setLineDash([]);cx.globalAlpha=1}return}
 if(z.bar){if(z.zap&&on){cx.globalAlpha=al;cx.fillStyle='#ffe98a88';cx.fillRect(z.x-z.r,0,z.r*2,H);for(let i=0;i<2;i++)zapL([[z.x+rnd(-8,8),-10],[z.x+rnd(-14,14),H*.35],[z.x+rnd(-14,14),H*.7],[z.x,H+10]],9,0);cx.globalAlpha=1;return}cx.fillStyle='#ff2a2a33';cx.fillRect(z.x-z.r,0,z.r*2,H);cx.fillStyle='#ff2a2a44';cx.fillRect(z.x-z.r*q,0,z.r*2*q,H);cx.strokeStyle='#ff3a2a';cx.strokeRect(z.x-z.r,-5,z.r*2,H+10);return}
 if(on)return;cx.fillStyle='#ff2a2a33';cx.strokeStyle='#ff3a2a';cx.beginPath();cx.arc(z.x,z.y,z.r,0,TAU);cx.fill();cx.stroke();cx.beginPath();cx.arc(z.x,z.y,z.r*q,0,TAU);cx.fill();if(z.mt&&q>.35){const d=(1-q)/.65;spr('items',12,z.x+d*130,z.y-d*420,44+20*d,z.t*7);spr('fx',2+(z.t*14|0)%4,z.x+d*130+16,z.y-d*420-26,46)}if(z.k==='z'&&q>.6)zapL([[z.x+rnd(-10,10),z.y-z.r],[z.x+rnd(-10,10),z.y+z.r]],3,0)}

/* ---------- 일반 적 그리기 ---------- */
const ghost=(n,i,e,z,a)=>{for(let j=3;j>0;j--){cx.globalAlpha=.13*(4-j);spr(n,i,e.x-num(e.vx)*.028*j,e.y-num(e.vy)*.028*j,z,a)}cx.globalAlpha=1};
function drawFoe(e,now){const i=FOE[e.k].i,z=e.r*3,wd=e.wd>0?1-e.wd/e.w0:0,rc=num(e.rc),p=num(e.pn),fast=e.cg||e.k==='fish'&&e.u1&&!(e.wd>0),sp=ESP[e.k]*(e.cg?1.8:1),
  a=num(e.lean)*.34+(e.cg?clamp(Math.atan2(e.cg.vy,e.cg.vx)-PI/2,-.9,.9):0)+(wd?Sn(now*55)*.07*wd:0);let sx=1+.14*p*.9,sy=1-.12*p*.9;
 if(e.k==='puff'){const q=wd?wd*.5:rc*.2;sx+=q;sy+=q}else{sx+=.16*wd-.1*rc;sy+=-.16*wd+.16*rc}if(e.cg){sx*=.88;sy*=1.16}if(e.sq){sx-=.16*e.sq;sy+=.2*e.sq}
 if(fast)ghost('enemies',i,e,z,a);if(e.elite){cx.globalAlpha=.75;spr('fx',14,e.x,e.y,e.r*3.6,now);cx.globalAlpha=1;halo(2,e.x,e.y,e.r*(3.4+wd*2),.35+.4*wd)}
 if(e.sg&&wd){cx.globalAlpha=.35+.5*wd;cx.strokeStyle='#ff2a3a';cx.lineWidth=1.5+1.5*wd;cx.beginPath();cx.moveTo(e.x,e.y+10);cx.lineTo(e.x+Math.cos(e.sg)*900,e.y+Sn(e.sg)*900);cx.stroke();cx.globalAlpha=1}
 if(e.k==='fish'&&wd){cx.globalAlpha=.16+.16*Sn(now*24);cx.strokeStyle='#ff2a2a';cx.lineWidth=e.r*1.7;cx.lineCap='butt';cx.beginPath();cx.moveTo(e.x,e.y);cx.lineTo(e.x+Math.cos(e.ln0)*900,e.y+Sn(e.ln0)*900);cx.stroke();cx.globalAlpha=1}
 cx.save();cx.translate(e.x+(p?(R()-.5)*p*3:0),e.y-(wd?5*wd:0)-rc*5-p*4);cx.rotate(a);cx.scale(sx,sy);const ph=(e.t*sp+e.s)/TAU,f=((ph%1+1)%1*EFR|0)%EFR,B=IM.enemies2&&(wd>.15||rc>.25);
 if(B){const im=e.fl>0?TN.enemies2:IM.enemies2,s=im.width/4;cx.drawImage(im,i%4*s,(i/4|0)*s,s,s,-z/2,-z/2,z,z)}
 else if(e.elite){const im=e.fl>0?TN.enemies:e.frz>0?TN.enemiesi:IM.enemies,s=im.width/4;cx.drawImage(warp(im,i%4*s,(i/4|0)*s,s,EWP[e.k],ph*TAU,240),-z*.7,-z*.7,z*1.4,z*1.4)}
 else cx.drawImage(e.fl>0?TN.eaf:e.frz>0?TN.eai:TN.ea,f*ECL,i*ECL,ECL,ECL,-z*.7,-z*.7,z*1.4,z*1.4);cx.restore();
 if(wd&&!e.elite&&(now*10|0)%2)txt('!',e.x,e.y-e.r-12,20,'#ffe14a');if(e.burn>0)spr('fx',2+((now*10+e.s)%3|0),e.x,e.y-4,e.r*1.7);if(e.elite)bar(e.x-26,e.y-e.r-14,52,6,e.h/e.mx,'#ff9a1f')}

/* ---------- 보스 그리기 ---------- p: t 시간, w 힘 모으기, c 쏘는 반동, f 날갯짓 */
const P2=(u,n=1.5)=>Math.pow(ab(u),n),BWP=[
 {y:(u,p)=>P2(u)*.11*Sn(p.t*2.7+u*3.4)-P2(u)*.12*p.w+P2(u)*.1*p.c,r:(v,p)=>low(v)*.12*Sn(p.t*3.1+v*4),w:(v,p)=>1+.03*Sn(p.t*2+v*2)+(v<.1?.07*p.w:0)},
 {y:(u,p)=>-P2(u,1.8)*(.08*Sn(p.t*3+(u>0?1.6:0))+.34*p.w-.24*p.c),x:(u,p)=>u*(1-.1*p.w*ab(u)),r:(v,p)=>(v<-.3?.03*Sn(p.t*9):0),w:(v,p)=>v<-.25?1+.05*Sn(p.t*5+v*6)+.1*p.w:1},
 {y:(u,p)=>.1*Sn(p.t*1.9+u*2.4)-P2(u)*.1*p.w,w:(v,p)=>1+.04*Sn(p.t*1.9)+(v>0?.1*p.w-.08*p.c:0),r:(v,p)=>v<-.35?(v+.35)*.16*Sn(p.t*1.5):0},
 {y:(u,p)=>-P2(u)*(.34*Sn(p.f)+.16*p.w-.3*p.c),x:(u,p)=>u*(1-.16*ab(u)*(.5+.5*Math.cos(p.f))),r:(v,p)=>low(v)*.05*Sn(p.f)},
 {y:(u,p)=>-P2(u,1.7)*(.07*Sn(p.t*2.4+u*2)+.36*p.w-.42*p.c),x:(u,p)=>u*(1-.18*p.c*ab(u)),r:(v,p)=>v<-.2?-(v+.2)*.14*Sn(p.t*3.2+v*3):low(v)*.03*Sn(p.t*2.4)},
 {y:(u,p)=>-P2(u,1.6)*(.26*Sn(p.f)+.16*p.w-.22*p.c),x:(u,p)=>u*(1-.12*ab(u)*(.5+.5*Math.cos(p.f))),r:(v,p)=>.03*Sn(p.t*2+v*2),w:(v,p)=>v>-.3&&v<.5?1+.04*Sn(p.t*2.6)+.07*p.w:1}],BGC=['#b06aff','#ff9a2a','#6ad8ff','#ffe14a','#8dff4a','#ff6a2a'];
function bossP(e,x,y,z,a,sx,sy,o,im,imB){const s=im.width/3,fl=imB&&(e.bi===3||e.bi===5)&&!(o.w>.2||o.c>.3)&&Sn(o.f)<-.25,B=imB&&(o.w>.2||o.c>.3||fl),I=B?imB:im,S=I.width/3;cx.save();cx.translate(x,y);cx.rotate(a);cx.scale(sx,sy);cx.drawImage(warp(I,e.bi%3*S,(e.bi/3|0)*S,S,BWP[e.bi],B?{...o,w:o.w*.35,c:o.c*.4,f:fl?o.f+PI*.75:o.f}:o,420),-z*.7,-z*.7,z*1.4,z*1.4);cx.restore()}
function drawBoss(e,now){const z=e.r*3.1,wd=e.wd>0?1-e.wd/e.w0:0,rc=num(e.rc),p=num(e.pn)*.22,pz=num(e.pz),mad=pz>1||e.rage,roar=e.roar>0?1:0,br=Sn(e.t*2.2)*.025,dv=e.dv>0,spd=Math.hypot(num(e.vx),num(e.vy));
 e.fp=num(e.fp)+(G.t-(e.ft0??G.t))*(4+pz*1.4+wd*5+Math.min(7,spd*.02));e.ft0=G.t;
 if(spd>170)ghost('bosses',e.bi,e,z,num(e.lean)*.2);if(pz)halo(pz>1?2:1,e.x,e.y,z*(1.5+.12*Sn(now*9)),mad?.6:.35);
 const sh=wd*3.2+roar*5,x=e.x+(R()-.5)*(sh+p*6),y=e.y+(R()-.5)*sh-wd*9-rc*9+Sn(e.t*2.2)*3;
 bossP(e,x,y,z,num(e.lean)*.24+Sn(e.t*1.6)*.03,(1+br+.09*wd-.05*rc+.1*roar+.18*p)*(dv?.86:1),(1-br-.1*wd+.12*rc+.1*roar-.14*p)*(dv?1.16:1),{t:e.t*(1+pz*.25),w:Math.max(wd,roar*.8),c:rc,f:e.fp},e.fl>.045?TN.bosses:IM.bosses,e.fl>.045?TN.bosses2:IM.bosses2);
 /* 힘을 모으는 빛 */
 if(wd&&e.nx){const X=e.nx.endsWith('X'),c=X?'#ff5ad0':BGC[e.bi],side=['cann','bomb','torp','pinc','fthr','sick','wing'].includes(e.nx);for(const i of side?[0,1]:[0]){const[mx,my]=mzl(e,side?'c':['lava','spry'].includes(e.nx)?'t':'m',i).map((v,j)=>j?v-wd*9:v),d=(1-wd)*(X?90:60)+8;cx.strokeStyle=c;cx.lineCap='round';cx.lineWidth=3;cx.beginPath();for(let j=0;j<8;j++){const a=j*TAU/8+now*4;cx.moveTo(mx+Math.cos(a)*d,my+Sn(a)*d);cx.lineTo(mx+Math.cos(a)*(d+14),my+Sn(a)*(d+14))}cx.stroke();const r=(X?30:17)*wd;cx.fillStyle=c;cx.beginPath();cx.arc(mx,my,r,0,TAU);cx.fill();cx.fillStyle='#fff';cx.beginPath();cx.arc(mx,my,r*.55,0,TAU);cx.fill()}}
 if(roar){cx.strokeStyle='#ffce5a';for(let i=0;i<3;i++){const q=(now*1.8+i/3)%1;cx.globalAlpha=1-q;cx.lineWidth=7*(1-q);cx.beginPath();cx.arc(e.x,e.y,z*(.4+q*.9),0,TAU);cx.stroke()}cx.globalAlpha=1}}
/* 쓰러지는 보스: 떨다가 기울며 떨어진다 */
function drawBD(f,q){const k=Math.max(0,q-.45)/.55,x=f.x+(R()-.5)*12*(1-k)+k*26*f.sd,y=f.y+k*k*150;cx.globalAlpha=Math.min(1,(1-q)*3.5);bossP(f,x,y,f.r*3.1*(1-.3*k),f.sd*k*.75,1,1,{t:f.t*9,w:.6,c:0,f:f.t*22},(f.t*16|0)%3?IM.bosses:TN.bosses);cx.globalAlpha=1}
