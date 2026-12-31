/* 화면 그리기. 그림은 img 폴더의 시트에서 칸 번호로 꺼내 쓴다 */
const cv=$('cv'),ctx=cv.getContext('2d'),INK='#0b1430';
const SH={planes:[3,256],pilots:[3,420],heads:[3,128],bosses:[3,420],enemies:[4,176],weapons:[4,160],modules:[4,136],gear:[6,136],town:[4,200],chest:[5,240],icon2:[5,120],cards:[6,132],cpack:[2,240],fair:[4,120],frame:[4,200],items:[4,128],nav:[4,112],fx:[4,256],wings:[4,128],meta:[4,128],branch:[5,132],evo:[6,160],evmark:[3,132],relic:[4,132],town2:[4,200],town3:[4,200],town4:[4,200]},ROWS={branch:24,evo:4,evmark:3,relic:4,town2:3,town3:3,town4:3,town:3,chest:2,icon2:5,cards:4,cpack:1,fair:2,frame:2,planes:2,pilots:4,heads:4,bosses:2,enemies:3,weapons:6,modules:3,gear:6,items:4,nav:3,fx:4,wings:2,meta:4};
const IMG={};let homeT=0,qual=2;
const loadImg=n=>new Promise(r=>{const i=new Image;i.onload=async()=>{try{const b=await createImageBitmap(i);b.naturalWidth=b.width;IMG[n]=b;ctx.globalAlpha=.004;ctx.drawImage(b,0,0,2,2);ctx.globalAlpha=1}catch{}r(1)};i.onerror=()=>r(0);i.src='img/'+n+'.webp';IMG[n]=i});
const ok=n=>IMG[n]&&IMG[n].naturalWidth;
function size(){const a=$('app'),w=a.clientWidth,h=a.clientHeight;if(!w||!h)return;const o=H,q=Math.min(qual,devicePixelRatio||1);H=h/w*W;cv.width=Math.round(w*q);cv.height=Math.round(h*q);K=cv.width/W;if(G&&o)ty=G.p.y=clamp(G.p.y*H/o,60,H-24);draw(0)}
/* 시트의 i번 칸을 z 크기로 */
function spr(n,i,x,y,z,a=0,al=1,add){const m=IMG[n];if(!m||!m.naturalWidth||al<=.01)return;const c=SH[n][0],s=SH[n][1],o=ctx.globalAlpha,q=z/2;if(al<1)ctx.globalAlpha=o*al;if(add)ctx.globalCompositeOperation='lighter';
 if(a){ctx.translate(x,y);ctx.rotate(a);ctx.drawImage(m,(i%c)*s,(i/c|0)*s,s,s,-q,-q,z,z);ctx.rotate(-a);ctx.translate(-x,-y)}else ctx.drawImage(m,(i%c)*s,(i/c|0)*s,s,s,x-q,y-q,z,z);if(add)ctx.globalCompositeOperation='source-over';if(al<1)ctx.globalAlpha=o}
/* 작은 총알과 빛은 미리 그려 둔다 */
const PRE={};
function pre(k,w,h,f){const c=document.createElement('canvas');c.width=w*3;c.height=h*3;const g=c.getContext('2d');g.scale(3,3);g.translate(w/2,h/2);f(g);c.W=w;c.H=h;PRE[k]=c}
const rad=(g,r,st)=>{const q=g.createRadialGradient(0,0,0,0,0,r);st.forEach(s=>q.addColorStop(s[0],s[1]));return q};
function pres(){const bar=(k,w,h,a,b)=>pre(k,w+12,h+12,g=>{g.shadowColor=a;g.shadowBlur=14;g.fillStyle=a;g.beginPath();g.roundRect(-w/2,-h/2,w,h,w/2);g.fill();g.shadowBlur=0;g.fillStyle=b;g.beginPath();g.roundRect(-w/4,-h/2+2,w/2,h-5,w/4);g.fill()});
 bar('gun',6,20,'#ffb20a','#fffbd0');bar('shot',5,13,'#ff8a1f','#fff3b0');bar('drone',5,18,'#17d9c0','#e6fffb');bar('mini',6,13,'#ff5a2a','#ffe9a0');
 pre('shard',16,26,g=>{g.shadowColor='#3fc4ff';g.shadowBlur=10;g.fillStyle='#8fe3ff';g.beginPath();g.moveTo(0,-11);g.lineTo(5,2);g.lineTo(0,11);g.lineTo(-5,2);g.fill();g.shadowBlur=0;g.fillStyle='#fff';g.beginPath();g.moveTo(0,-9);g.lineTo(2,1);g.lineTo(0,5);g.lineTo(-2,1);g.fill()});
 // 적 총알: 꼬리 달린 불덩이(위쪽이 진행 방향)
 pre('eb',26,44,g=>{g.translate(0,-8);const t=g.createLinearGradient(0,0,0,28);t.addColorStop(0,'#ff3a1ee6');t.addColorStop(1,'#ff3a1e00');g.fillStyle=t;g.beginPath();g.moveTo(-8,0);g.quadraticCurveTo(-5,16,0,28);g.quadraticCurveTo(5,16,8,0);g.fill();g.fillStyle=rad(g,12,[[0,'#ff5a2a'],[.6,'#ff2a14cc'],[1,'#ff2a1400']]);g.beginPath();g.arc(0,0,12,0,TAU);g.fill();g.fillStyle='#8f0f12';g.beginPath();g.arc(0,0,7.6,0,TAU);g.fill();g.fillStyle='#ff6a2b';g.beginPath();g.arc(0,0,6.4,0,TAU);g.fill();g.fillStyle='#fff6c9';g.beginPath();g.arc(0,-.6,3.7,0,TAU);g.fill()});
 const rk=(n,A,c,c2,c3,o)=>pre(n,132,132,g=>{const P=A.map((r,i)=>[Math.cos(i*TAU/A.length)*r,Math.sin(i*TAU/A.length)*r]),pa=(k,x,y)=>{g.beginPath();P.forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0]*k+x,p[1]*k+y));g.closePath()};g.lineJoin='round';pa(1,0,0);g.fillStyle=c;g.fill();g.save();g.clip();pa(.86,-9,-10);g.fillStyle=c2;g.fill();for(const[x,y,r]of[[-22,-20,11],[20,-4,8],[-8,24,9],[24,28,6],[-34,8,5]]){g.fillStyle=o;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.fillStyle=c;g.beginPath();g.arc(x+2,y+2.5,r-2.5,0,TAU);g.fill()}g.strokeStyle=c3;g.lineWidth=4;g.beginPath();g.moveTo(-46,-24);g.lineTo(-26,-46);g.lineTo(4,-52);g.stroke();g.restore();pa(1,0,0);g.strokeStyle=o;g.lineWidth=6;g.stroke()});
 rk('astr',[60,54,61,50,58,62,52,60,55,61],'#4a5470','#6d7a9c','#a9b8dc','#1a2038');rk('armr',[61,50,60,46,62,52,58,48],'#2f6b3c','#4f9a55','#b6f2a0','#12291c');
 pre('ebp',34,34,g=>{g.fillStyle=rad(g,16,[[0,'#ff4fb0'],[.55,'#ff2f9acc'],[1,'#ff2f9a00']]);g.beginPath();g.arc(0,0,16,0,TAU);g.fill();g.fillStyle='#8f0f5a';g.beginPath();g.arc(0,0,9,0,TAU);g.fill();g.fillStyle='#ff7ac8';g.beginPath();g.arc(0,0,7.6,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(0,-.6,4.4,0,TAU);g.fill()});
 pre('lance',26,96,g=>{g.shadowColor='#ffc933';g.shadowBlur=12;g.fillStyle='#fff3c0';g.beginPath();g.moveTo(0,-46);g.lineTo(9,-22);g.lineTo(3.5,-16);g.lineTo(3,44);g.lineTo(-3,44);g.lineTo(-3.5,-16);g.lineTo(-9,-22);g.fill();g.shadowBlur=0;g.fillStyle='#ffb21e';g.beginPath();g.moveTo(0,-40);g.lineTo(5,-22);g.lineTo(0,-14);g.lineTo(-5,-22);g.fill()});
 pre('bubble',40,40,g=>{g.fillStyle=rad(g,17,[[0,'#bff4ff22'],[.7,'#7fdcff66'],[.92,'#d9fbffee'],[1,'#7fdcff00']]);g.beginPath();g.arc(0,0,17,0,TAU);g.fill();g.fillStyle='#ffffffe0';g.beginPath();g.ellipse(-6,-7,4,2.6,-.7,0,TAU);g.fill()});
 pre('prism',34,34,g=>{g.shadowColor='#2fe0c2';g.shadowBlur=10;g.fillStyle='#d8fff6';g.beginPath();for(let i=0;i<8;i++){const a=i*PI/4,r=i%2?4:13;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.fill()});
 pre('spk',10,18,g=>{const t=g.createLinearGradient(0,-8,0,8);t.addColorStop(0,'#fff');t.addColorStop(.35,'#ffe27a');t.addColorStop(1,'#ff7a1e00');g.fillStyle=t;g.beginPath();g.roundRect(-1.8,-8,3.6,16,2);g.fill()});
 for(const[k,c]of[['red','#ff3a2a'],['gold','#ffc933'],['cyan','#4fdcff'],['white','#ffffff'],['purp','#a366f0'],['green','#5dff6a'],['pink','#ff4fb0']])pre('g_'+k,64,64,g=>{g.fillStyle=rad(g,32,[[0,c+'cc'],[.5,c+'55'],[1,c+'00']]);g.fillRect(-32,-32,64,64)})}
function dp(k,x,y,s=1,a=0,al=1,add){const c=PRE[k],w=c.W*s,h=c.H*s,o=ctx.globalAlpha;if(al<1)ctx.globalAlpha=o*al;if(add)ctx.globalCompositeOperation='lighter';if(a){ctx.translate(x,y);ctx.rotate(a);ctx.drawImage(c,-w/2,-h/2,w,h);ctx.rotate(-a);ctx.translate(-x,-y)}else ctx.drawImage(c,x-w/2,y-h/2,w,h);if(add)ctx.globalCompositeOperation='source-over';if(al<1)ctx.globalAlpha=o}
/* 피해 숫자: 글자를 매번 그리면 느려서 숫자판을 한 번 그려 두고 잘라 쓴다 */
const NC=['#ffffff','#ffd21e','#7dff5a'];let NA=null;
function numA(){const c=document.createElement('canvas'),g=c.getContext('2d'),F='36px Jua,"Apple SD Gothic Neo",sans-serif',w={},x={};let p=8;g.font=F;for(const h of'0123456789.K'){w[h]=g.measureText(h).width;x[h]=p;p+=w[h]+14}c.width=p;c.height=150;g.font=F;g.lineJoin='round';g.lineWidth=8;g.strokeStyle=INK;NC.forEach((k,r)=>{g.fillStyle=k;for(const h in w){g.strokeText(h,x[h],r*50+38);g.fillText(h,x[h],r*50+38)}});NA={c,w,x}}
document.fonts?.addEventListener?.('loadingdone',()=>{NA=null});
function numT(s,x,y,z,r){if(!NA)numA();s=String(s);const k=z/36;let t=0;for(const h of s)t+=NA.w[h]*k;let X=x-t/2;for(const h of s){const w=NA.w[h];ctx.drawImage(NA.c,NA.x[h]-6,r*50,w+12,50,X-6*k,y-38*k,(w+12)*k,50*k);X+=w*k}return t}

function bg(dt){const i=G?G.endless?(G.t/70|0)%6:bioI():0,b=BIO[i];ctx.fillStyle=b.c;ctx.fillRect(-12,-12,W+24,H+24);if(!ok('bg'+i))return;bgY+=dt*88;const h=W*1.5,o=bgY%(h*2);
 for(let n=-2;n<Math.ceil(H/h)+1;n++){const y=n*h+o;if(y>H+12||y+h<-12)continue;ctx.save();if(n&1){ctx.translate(0,y+h);ctx.scale(1,-1);ctx.drawImage(IMG['bg'+i],-8,0,W+16,h+1)}else ctx.drawImage(IMG['bg'+i],-8,y,W+16,h+1);ctx.restore()}
 ctx.fillStyle='#07102438';ctx.fillRect(-12,-12,W+24,H+24);
 if(!still){ctx.fillStyle='#ffffff';for(const l of LINES){l.y+=l.v*dt;if(l.y>H+60){l.y=-80-R()*120;l.x=R()*W}ctx.globalAlpha=l.a;ctx.fillRect(l.x,l.y,1.4,l.h)}ctx.globalAlpha=1}}
/* 빠르게 스쳐 가는 바람 줄 */
const LINES=Array.from({length:14},()=>({x:R()*400,y:R()*800,v:rnd(480,980),h:rnd(22,64),a:rnd(.07,.2)}));
function txt(s,x,y,z,c='#fff',al='center',o=INK){ctx.font=`${z}px Jua,"Apple SD Gothic Neo",sans-serif`;ctx.textAlign=al;ctx.lineJoin='round';if(o){ctx.lineWidth=z/4.5;ctx.strokeStyle=o;ctx.strokeText(s,x,y)}ctx.fillStyle=c;ctx.fillText(s,x,y)}
/* 양 끝이 비스듬한 막대 */
function bar(x,y,w,h,v,c,c2){const s=h*.5,q=(l,f)=>{ctx.fillStyle=f;ctx.beginPath();ctx.moveTo(x+s,y);ctx.lineTo(x+l,y);ctx.lineTo(x+l-s,y+h);ctx.lineTo(x,y+h);ctx.fill()};ctx.lineWidth=3.5;ctx.strokeStyle=INK;ctx.beginPath();ctx.moveTo(x+s,y);ctx.lineTo(x+w,y);ctx.lineTo(x+w-s,y+h);ctx.lineTo(x,y+h);ctx.closePath();ctx.stroke();q(w,'#2a3350');v=clamp(v,0,1);if(v>.02){const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,c2||'#fff');g.addColorStop(.35,c);g.addColorStop(1,c);q(Math.max(h,w*v),g)}}
function ray(x,w,c,y0){ctx.save();ctx.globalCompositeOperation='lighter';const f=1+.12*Math.sin(performance.now()/28),g=ctx.createLinearGradient(x-w*1.3*f,0,x+w*1.3*f,0);g.addColorStop(0,c+'00');g.addColorStop(.32,c+'88');g.addColorStop(.42,c);g.addColorStop(.5,'#ffffff');g.addColorStop(.58,c);g.addColorStop(.68,c+'88');g.addColorStop(1,c+'00');ctx.fillStyle=g;ctx.fillRect(x-w*1.3*f,-10,w*2.6*f,y0+10);ctx.restore();dp('g_white',x,y0,w/22,0,.9,1)}
function jag(pt,c,w){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(pt[0],pt[1]);for(let i=2;i<pt.length;i+=2){const a=pt[i-2],b=pt[i-1],x=pt[i],y=pt[i+1],n=4;for(let j=1;j<n;j++)ctx.lineTo(a+(x-a)*j/n+rnd(-10,10),b+(y-b)*j/n+rnd(-10,10));ctx.lineTo(x,y)}ctx.stroke()}
/* 비행기: 분사 불꽃, 기체, 조종석의 조종사 뒤통수 */
function ship(x,y,z,tilt=0,pl=S.plane,pi=S.pilot){const f=still?1:1+.13*Math.sin(performance.now()/38);for(const o of[-.1,.1])dp('mini',x+o*z,y+z*.42,z/62*f,0,.95,1);spr('planes',pl,x,y,z,tilt);spr('heads',pi,x,y-z*.012,z*.265,tilt)}

/* 여섯 부위를 모두 끼웠을 때 가장 낮은 등급에 맞춰 비행기 둘레 기운이 달라진다 */
function aura(p){if(G.au===undefined)G.au=Math.min(...SLOT.map(([s])=>eqG(s)?.g??0));const g=G.au;if(g<2)return;const t=G.t,k=g>4?'g_red':g>3?'g_gold':g>2?'g_purp':'g_cyan';dp(k,p.x,p.y,1.5+.12*Math.sin(t*5),0,.5,1);if(g>2)for(let i=0;i<(g>4?3:2);i++){const a=t*3+i*TAU/(g>4?3:2);dp(k,p.x+Math.cos(a)*42,p.y+Math.sin(a)*34,.32,0,.95,1)}if(g>3)spr('fx',14,p.x,p.y,104+6*Math.sin(t*4),t,.4,1);if(g>5)spr('fx',12,p.x,p.y,120,-t*4,.55,1)}

function homeScene(dt){homeT+=dt;ctx.fillStyle='#0a1c4a';ctx.fillRect(0,0,W,H);const h=Math.max(H,W*1.5),w=h*2/3,y=H*.565-h*.7;if(ok('hangar'))ctx.drawImage(IMG.hangar,(W-w)/2,y,w,h);const b=still?0:Math.sin(homeT*1.6)*5,z=Math.min(170,H*.2),py=Math.min(270,H*.285);
 const bz=Math.min(236,H*.29),by=H*.31,p2=py*.62;dp('g_red',W/2,by,bz/44,0,.55+(still?0:.15*Math.sin(homeT*2)),1);spr('bosses',(sel-1)%6,W/2,by+b,bz,still?0:Math.sin(homeT*1.1)*.03);ship(W*.63,H*.505-b*.6,z*.62);ctx.fillStyle='#05103055';ctx.beginPath();ctx.ellipse(W*.37,H*.572,p2*.33,8,0,0,TAU);ctx.fill();const s=1+(still?0:.012*Math.sin(homeT*2.4));ctx.save();ctx.translate(W*.37,H*.578);ctx.scale(1,s);spr('pilots',S.pilot,0,-p2/2,p2);ctx.restore();seasonDraw(dt);
 const g=ctx.createLinearGradient(0,0,0,H*.16);g.addColorStop(0,'#050d28d0');g.addColorStop(1,'#050d2800');ctx.fillStyle=g;ctx.fillRect(0,0,W,H*.16)}

function zoneDraw(){for(const z of G.ZO){const a=Math.min(1,z.t*2.5);
 if(z.hole){dp('g_cyan',z.x,z.y,z.r/20,0,.35*a,1);spr('fx',15,z.x,z.y,z.r*2.5*(.96+.05*Math.sin(G.t*13)),-G.t*5,a)}
 else if(z.gas){const n=G.W.cloud?.evo?.95:.75;for(let i=0;i<3;i++)spr('fx',11,z.x+Math.cos(i*2.1+G.t*.6)*z.r*.28,z.y+Math.sin(i*2.1+G.t*.6)*z.r*.28,z.r*2,G.t*(i%2?.5:-.4)+i,n*a*.62)}
 else if(z.fl2){spr('fx',9,z.x,z.y,z.r*2.3,G.t*3,.8*a,1);spr('fx',14,z.x,z.y,z.r*2.2,0,.55*a,1)}
 else if(z.mine){dp('g_red',z.x,z.y,.55,0,.5+.4*Math.sin(G.t*9),1);spr('weapons',20,z.x,z.y,30,z.q<1?z.q*9:0)}
 else if(z.pool){spr('fx',11,z.x,z.y,z.r*2.2,z.x,.75*a)}
 else if(z.met){const q=clamp(1-z.t/.45,0,1);ctx.strokeStyle='#ff5a2a';ctx.lineWidth=2.5;ctx.globalAlpha=.8;ctx.beginPath();ctx.arc(z.x,z.y,z.r*(1.25-.35*q),0,TAU);ctx.stroke();ctx.globalAlpha=1;const o=(1-q)*230;dp('g_red',z.x+o*.35,z.y-o,z.r/18,0,.9,1);spr('items',12,z.x+o*.35,z.y-o,z.r*1.5,G.t*7)}
 else{const f=2+((G.t*9+z.x)|0)%2;spr('fx',f,z.x,z.y,z.r*2.3*(.95+.06*Math.sin(G.t*17+z.y)),z.x,.72*a,1)}}}
function foeDraw(e){if(e.k==='gob'){gobDraw(e);return}if(e.k==='ast'||e.k==='arm'){astDraw(e);return}const j=e.fl>0?1+e.fl*(e.isB?.4:1.5):1,x=e.x,y=e.y;let z,n='enemies',i=FOE[e.k]?.i,a=0;
 if(e.k==='mete'&&G.ch?.k==='dgem'){dp('g_cyan',x,y,e.r/14,0,.9,1);spr('items',2,x,y,e.r*2.6,e.t*1.4+e.s);return}if(e.k==='mete'){dp('g_red',x-e.vx*.08,y-e.r*.8,e.r/16,0,.9,1);spr('items',12,x,y,e.r*3,e.t*2+e.s);return}
 if(e.isB){n='bosses';i=e.bi;z=e.r*3.8;dp('g_red',x,y,z/60,0,.4,1);a=Math.sin(e.t*1.7)*.03}
 else if(e.k==='rock'){spr('items',8,x,y,30,e.a+PI/2);dp('g_red',x-Math.cos(e.a)*13,y-Math.sin(e.a)*13,.4,0,1,1);return}
 else{z=e.r*3;if(e.elite){dp('g_red',x,y,z/40,0,.75+.2*Math.sin(e.t*5),1)}if(e.k==='bat'||e.k==='slim')a=Math.sin(e.t*9)*.13;else if(e.k==='gull')a=0;else a=Math.sin(e.t*2.2+e.s)*.05;if(e.k==='fish'){a=(e.dv?e.a:e.a||PI/2)-PI/2}}
 if(e.k==='snip'&&e.ft<.9&&e.ft>0&&e.y>=e.ty){ctx.strokeStyle=e.ft<.18?'#fff':'#ff3a2a';ctx.globalAlpha=.7;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y+8);ctx.lineTo(x+Math.cos(e.a)*900,y+8+Math.sin(e.a)*900);ctx.stroke();ctx.globalAlpha=1}
 spr(n,i,x,y,z*j,a);if(e.fl>0)spr(n,i,x,y,z*j,a,.55,1);
 if(e.frz>0)spr('fx',8,x,y,e.r*3,e.s,.75);else if(e.slow>0)dp('g_cyan',x,y,e.r/20,0,.7,1);
 if(e.elite||(!e.isB&&e.hp<e.mx&&e.mx>90*hard()))bar(x-e.r,y-z*.5-6,e.r*2,e.elite?7:4.5,e.hp/e.mx,'#ff3d2e','#ffb199')}
function shotDraw(b){const a=b.a+PI/2,k=b.sp;if(WEAP[b.k]&&num(S.sn[b.k]))dp('g_gold',b.x,b.y,(b.z||22)/34,0,.75,1);
 if(k==='gun'){dp('gun',b.x,b.y,b.z/26,a);return}if(k==='lance'){dp('lance',b.x,b.y,b.z/78,b.rt!==undefined&&b.bk?a:a);return}if(k==='bubble'){dp('bubble',b.x,b.y,b.z/30*(1+.06*Math.sin(G.t*9+b.x)));return}if(k==='prism'){dp('prism',b.x,b.y,b.z/24,G.t*5,1,1);return}if(k==='drill'){spr('weapons',21,b.x,b.y,b.z,b.a+PI*.75+Math.sin(G.t*40)*.08);return}if(k==='ball'){dp('g_cyan',b.x,b.y,b.z/40,0,.8,1);spr('weapons',22,b.x,b.y,b.z,G.t*12);return}if(k==='fwork'){dp('g_red',b.x,b.y,.5,0,1,1);dp('mini',b.x,b.y,1.3,a);return}if(k==='shot'||k==='mini'||k==='shard'||k==='drone'){dp(k,b.x,b.y,k==='shard'?b.z/22:1,a);return}
 if(k==='wave'){spr('fx',12,b.x,b.y,b.z*1.5,b.a,.95,1);return}
 if(k==='rocket'){dp('g_red',b.x-Math.cos(b.a)*b.z*.42,b.y-Math.sin(b.a)*b.z*.42,b.z/60,0,1,1);spr('items',8,b.x,b.y,b.z*1.1,a);return}
 if(k==='ice'){dp('g_cyan',b.x,b.y,.6,0,.8,1);spr('items',9,b.x,b.y,b.z,a);return}
 if(k==='saw'){spr('items',10,b.x,b.y,b.z*1.05,b.spin||0);return}
 if(k==='acid'){spr('items',13,b.x,b.y,b.z*1.15,a);return}if(k==='cloud')spr('items',14,b.x,b.y,b.z,G.t*8)}
const IT={g1:[0,17],g2:[1,24],coin:[3,19],chest:[4,46],heal:[5,30],magi:[6,30]};
function fxDraw(f){if(f.t<0)return;const q=f.t/f.l,p=G.p,x=f.fo?p.x:f.x,y=f.fo?p.y:f.y;
 if(f.k==='boom')spr('fx',Math.min(7,q*8|0),x,y,f.r*2.3,f.a,q>.7?(1-q)/.3:1,q<.6);
 else if(f.k==='burst')spr('fx',f.f,x,y,f.r*2*(.6+.5*q),f.a||0,1-q*q,1);
 else if(f.k==='ring')spr('fx',14,x,y,f.r*2*q,0,1-q,1);
 else if(f.k==='ham'){const s=Math.min(1,q*2.4);spr('fx',14,x,y,f.r*2.2*s,0,(1-q)*.9,1);spr('weapons',23,x,y-(1-s)*50,f.r*1.5,-1.5+s*1.7,q>.6?(1-q)/.4:1)}
 else if(f.k==='arc')for(let i=0;i<3;i++)spr('fx',12,x+Math.cos(f.a+q*5-i*.35)*f.r*.52,y+Math.sin(f.a+q*5-i*.35)*f.r*.52,f.r*(f.big?1.7:1.35),f.a+q*5-i*.35,(1-q)*(1-i*.3),1);
 else if(f.k==='tesla'){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=1-q;for(let i=0;i<7;i++){const a=f.a+i*TAU/7,r=f.r*(.55+.45*q);jag([x,y,x+Math.cos(a)*r,y+Math.sin(a)*r],i%2?'#7fb2ff':'#dff0ff',i%2?4:2)}ctx.restore();spr('fx',9,x,y,f.r*2*(.7+.3*q),f.a,(1-q)*.75,1);spr('fx',14,x,y,f.r*2.1*(.5+.5*q),0,(1-q)*.8,1)}
 else if(f.k==='zap'){ctx.save();ctx.globalAlpha=1-q;ctx.globalCompositeOperation='lighter';jag(f.pt,'#3f6bff',9);jag(f.pt,'#8fd0ff',4.5);jag(f.pt,'#ffffff',2);ctx.restore()}}

function draw(dt=0){ctx.setTransform(K,0,0,K,0,0);if(!G){homeScene(dt);return}
 if(shake>0&&!still){const q=performance.now()/1e3;ctx.translate(Math.sin(q*71)*shake*.55,Math.sin(q*89+1)*shake*.55);shake=Math.max(0,shake-dt*32)}
 bg(dt*G.ts*SPD[S.spd]);const p=G.p;zoneDraw();
 for(const i of G.IT){const[c,z]=IT[i.k];if(i.k!=='g1')dp(i.k==='chest'||i.k==='coin'?'g_gold':'g_cyan',i.x,i.y,z/36,0,.6,1);spr('items',c,i.x,i.y,z*(i.k==='chest'?1.05+.07*Math.sin(i.t*6):1))}
 if(G.W.laser&&G.las>0){const w=laserW()*Math.min(1,G.las*8),c=G.W.laser.evo?'#ffb52e':'#19e0c4',y=p.y-20;if(has('laser','twin')){ray(p.x-15,w,c,y);ray(p.x+15,w,c,y)}else ray(p.x,w,c,y);if(has('laser','side')){ray(p.x-62,w*.7,c,y+14);ray(p.x+62,w*.7,c,y+14)}}
 if(G.tb?.t>0)ray(p.x,56*Math.min(1,G.tb.t*5),'#19e0c4',p.y-20);if(G.mega>0)ray(p.x,120*Math.min(1,G.mega*4),'#ffb52e',p.y-20);
 for(const b of G.PB)shotDraw(b);
 for(const e of G.E)if(!e.isB)foeDraw(e);for(const e of G.E)if(e.isB)foeDraw(e);
 if(G.fla>0&&G.W.flame){const L=flameL(),wd=flameW();for(const o of has('flame','both')?[0,PI]:[0]){const a=(G.fa??-PI/2)+o;for(let i=0;i<13;i++){const q=((i/13)+G.t*2.6)%1,s=Math.sin(i*2.4)*wd*.8,r=q*L;spr('fx',q<.25?1:q<.65?2:3,p.x+Math.cos(a+s)*r,p.y+Math.sin(a+s)*r,18+q*L*wd*1.25,i+G.t*5,.95*(1-q*q*.8),1)}}}
 for(const z of G.HZ){const y=z.b.y+26;if(z.t<1.1){ctx.globalAlpha=.22+.16*Math.sin(z.t*25);ctx.fillStyle='#ff2a1e';ctx.fillRect(z.x-z.w/2,y,z.w,H);ctx.globalAlpha=1}else if(z.t<2.3){ctx.save();ctx.translate(0,H+y);ctx.scale(1,-1);ray(z.x,z.w*.8,'#ff3a1e',H);ctx.restore()}}
 if(G.W.orb)for(let i=0;i<orbN();i++){const[x,y]=orbP(i),z=orbZ();dp('g_cyan',x,y,z/12,0,.9,1);spr('fx',8,x,y,z*2.9,G.t*6)}
 if(G.W.drone)for(let i=0;i<drN();i++){const[x,y]=drP(i);if(has('drone','block'))dp('g_cyan',x,y,.55,0,.8,1);spr('items',11,x,y,27)}
 const alive=!(mode==='over'&&p.hp<=0);p.tilt+=(clamp((p.x-(p.ox??p.x))*.06,-.34,.34)-p.tilt)*.22;p.ox=p.x;
 if(alive&&S.stage>=WS)S.dq.forEach((id,n)=>{const i=WING.findIndex(w=>w.id===id);if(i<0||!dSt(i))return;const[x,y]=wingP(n),r=G.wr?.[n];if(r&&r.t>0)ray(x,r.w,'#19e0c4',y-10);dp('mini',x,y+15,.8,0,.9,1);ok('wings')?spr('wings',i,x,y,36):spr('items',11,x,y,30)});
 if(alive&&(p.inv<=0||mode!=='play'||Math.sin(p.inv*32)>-.3)){if(G.sh)dp('bubble',p.x,p.y,2.5,0,.8+.15*Math.sin(G.t*4));if(G.qk>0)dp('g_cyan',p.x,p.y,1.6,0,.7,1);aura(p);ship(p.x,p.y+(G.mz>0?2.5:0),72,p.tilt);if(G.mz>0)dp('g_gold',p.x,p.y-36,.5,0,.95,1)}
 for(const f of G.FX)fxDraw(f);for(const q of G.PT)dp(q.c,q.x,q.y,q.z,Math.atan2(q.vy,q.vx)+PI/2,1-q.t/q.l,1);
 for(const b of G.EB)b.c?dp('ebp',b.x,b.y,b.r/6.5):dp('eb',b.x,b.y,b.r/5.5,Math.atan2(b.vy,b.vx)+PI/2);
 if(alive){ctx.fillStyle='#fff';ctx.strokeStyle='#ff3a2a';ctx.lineWidth=2;ctx.beginPath();ctx.arc(p.x,p.y,3.2,0,TAU);ctx.fill();ctx.stroke();const lo=p.hp<maxhp()*.3;bar(p.x-25,p.y+39,50,7,p.hp/maxhp(),lo?'#ff3d2e':'#3fdc5a',lo?'#ffb199':'#d4ffd0');txt(Math.ceil(p.hp),p.x,p.y+59,12)}
 for(const n of G.NU){const q=n.t/.6,z=(n.c?21:n.wk?17:13)*(1+.5*Math.max(0,1-n.t*9));ctx.globalAlpha=1-q*q;const nw=numT(n.v,n.x,n.y-n.t*42,z,n.c?1:n.wk?2:0);if(n.wk){const w=nw/2+7,X=n.x+w,Y=n.y-n.t*42;ctx.fillStyle='#46e02c';ctx.beginPath();ctx.moveTo(X,Y-12);ctx.lineTo(X+5,Y-6);ctx.lineTo(X+2,Y-6);ctx.lineTo(X+2,Y);ctx.lineTo(X-2,Y);ctx.lineTo(X-2,Y-6);ctx.lineTo(X-5,Y-6);ctx.fill()}}ctx.globalAlpha=1;
 const sl=1-G.ts;if(sl>.05&&mode==='play'){const v=ctx.createRadialGradient(p.x,p.y,70,p.x,p.y,H*.7);v.addColorStop(0,'#060d2600');v.addColorStop(1,'#060d26c8');ctx.globalAlpha=sl;ctx.fillStyle=v;ctx.fillRect(-10,-10,W+20,H+20);txt(G.t<6?'화면을 누르고 끌어 보세요':'시간이 느려졌어요',W/2,H-20,17);ctx.globalAlpha=1}
 if(G.red>0){ctx.globalAlpha=G.red;ctx.fillStyle='#ff1e1e';ctx.fillRect(-10,-10,W+20,H+20);ctx.globalAlpha=1}
 hudDraw()}
function hudDraw(){ctx.setTransform(K,0,0,K,0,0);
 // 위쪽 검은 각진 판
 ctx.fillStyle='#0a1024e0';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(W,0);ctx.lineTo(W,30);ctx.lineTo(W*.72,30);ctx.lineTo(W*.67,46);ctx.lineTo(W*.33,46);ctx.lineTo(W*.28,30);ctx.lineTo(0,30);ctx.fill();ctx.strokeStyle='#3f7dff';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(0,30);ctx.lineTo(W*.28,30);ctx.lineTo(W*.33,46);ctx.lineTo(W*.67,46);ctx.lineTo(W*.72,30);ctx.lineTo(W,30);ctx.stroke();
 txt(G.ch?G.lim?'남은 시간 '+mmss(Math.max(0,Math.ceil(G.lim-G.t))):`${CH[G.ch.k].n} ${G.ch.l}`:G.endless?mmss(G.t):G.boss?'보스':`제 ${Math.min(G.wave,WAVES)}/${WAVES} 웨이브`,W/2,40,15);txt('Lv.'+G.lv,10,21,15,'#ffd84a','left');bar(56,8,W-190,13,G.xp/need(G.lv),'#2fb4ff','#d6f3ff');
 spr('items',3,W-118,15,18);txt(fmt(G.gold),W-106,21,14,'#fff','left');spr('items',15,W-56,15,19);txt(fmt(G.kills),W-44,21,14,'#fff','left');
 // 무기 칸과 패시브 칸: 빈 칸도 보여 준다
 const box=(x,y,z,c,f)=>{ctx.fillStyle=f?'#0a1024c0':'#0a102466';ctx.strokeStyle=c;ctx.lineWidth=f?1.8:1.2;ctx.beginPath();ctx.roundRect(x-z/2,y-z/2,z,z,z*.2);ctx.fill();ctx.stroke()};
 const wk=Object.keys(G.W),pk=Object.keys(G.ps),wn=Math.max(wk.length,G.wmax||5+num(S.rs.rb)),pn=Math.max(6,pk.length);
 for(let i=0;i<wn;i++){const x=20+i*28,k=wk[i],w=G.W[k];box(x,62,24,w?w.evo?'#ffd21e':EL[WEAP[k].el][1]:'#5a6ea8',w);if(w){spr(w.evo&&ok('evo')?'evo':'weapons',WEAP[k].i,x,62,w.evo?23:21);if(w.fu){ctx.strokeStyle='#ff6a4a';ctx.lineWidth=2.4;ctx.beginPath();ctx.roundRect(x-13.5,48.5,27,27,6);ctx.stroke()}txt(w.fu?'합':w.evo?'★':w.n,x+8,77,11,w.evo?'#ffd21e':'#fff')}}
 for(let i=0;i<pn;i++){const x=18+i*24,k=pk[i];box(x,91,20,k?'#4aa8ff':'#5a6ea8',k);if(k){spr('modules',PAS[k].i,x,91,18);txt(G.ps[k],x+7,103,10,G.ps[k]>=5?'#ffd21e':'#fff')}}
 if(G.boss){const b=G.boss;bar(34,126,W-68,13,b.hp/b.mx,'#ff2f24','#ffb199');txt(`${BOSS[b.bi].n} · 약점 ${EL[b.weak][0]}`,W/2,122,15)}
 if(G.warn>0){const y=H*.4;ctx.globalAlpha=.55+.35*Math.sin(G.warn*14);ctx.fillStyle='#d8201a';ctx.fillRect(0,y-42,W,62);ctx.fillStyle='#ffc933';for(let i=-1;i<12;i++)for(const q of[y-42,y+13]){ctx.beginPath();const X=i*40+(G.t*50%40);ctx.moveTo(X,q);ctx.lineTo(X+18,q);ctx.lineTo(X+11,q+7);ctx.lineTo(X-7,q+7);ctx.fill()}ctx.globalAlpha=1}
 cardHud();fnHud();
 if(G.msg)txt(G.msg[0],W/2,H*.4,33,G.msg[2])}
