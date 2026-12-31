/* 소리: 효과음과 배경 음악을 켤 때 한 번 미리 만들어 두고(버퍼) 틀기만 한다.
   그래서 전투 중 화면이 바빠도 음악이 밀리지 않는다. 음 높이는 미디 번호(69 = 라 440Hz). */
let AC=null,outS=null,outM=null,lpM=null,nowM='',srcM=null,gM=null,lpV=0;
const last={},BUF={},LOOP={},OAC=window.OfflineAudioContext||window.webkitOfflineAudioContext,midi=m=>440*2**((m-69)/12);

/* 악기 상자: o = 음(파형, 시작 Hz, 끝 Hz, 시각, 길이, 크기), n = 잡음(필터, 시작 Hz, 끝 Hz, 날카로움, 시각, 길이, 크기) */
function kit(c,out,t0=0,t1=1e9){const no=t=>t<t0-1e-6||t>=t1-1e-6;const nb=c.createBuffer(1,c.sampleRate*1.5|0,c.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const env=(t,d,v,a)=>{const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0004,t+Math.max(d,a+.01));return g};
 return{c,out,o(type,f,f2,t,d,v,{a=.003,lp=0,det=0,to=out,vib=0,hold=0}={}){if(no(t))return;t=Math.max(0,t-t0);const o=c.createOscillator();o.type=type;o.detune.value=det;o.frequency.setValueAtTime(f,t);if(f2!==f)o.frequency.exponentialRampToValueAtTime(Math.max(18,f2),t+d);
   let g;if(hold){g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.setValueAtTime(v,t+Math.max(a,d*hold));g.gain.linearRampToValueAtTime(0,t+d)}else g=env(t,d,v,a);
   if(vib){const l=c.createOscillator(),k=c.createGain();l.frequency.value=5.6;k.gain.setValueAtTime(0,t);k.gain.linearRampToValueAtTime(vib,t+d*.6);l.connect(k).connect(o.detune);l.start(t);l.stop(t+d)}
   if(lp){const q=c.createBiquadFilter();q.type='lowpass';q.Q.value=1.2;q.frequency.setValueAtTime(lp,t);q.frequency.exponentialRampToValueAtTime(Math.max(120,lp*.4),t+d);o.connect(q).connect(g)}else o.connect(g);g.connect(to);o.start(t);o.stop(t+d+.02)},
  n(type,f,f2,q,t,d,v,{a=.001,to=out}={}){if(no(t))return;t=Math.max(0,t-t0);const s=c.createBufferSource(),b=c.createBiquadFilter();s.buffer=nb;s.loop=true;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(Math.max(30,f2),t+d);s.connect(b).connect(env(t,d,v,a)).connect(to);s.start(t,Math.random());s.stop(t+d+.02)}}}
/* 미리 만들기: 부드럽게 눌러 찌그러짐을 막고 크기를 맞춘다 */
async function ren(sec,f){const rate=44100,c=new OAC(1,Math.ceil(sec*rate),rate),g=c.createGain(),w=c.createWaveShaper(),cv=new Float32Array(1025);for(let i=0;i<1025;i++)cv[i]=Math.tanh((i/512-1)*1.6);w.curve=cv;g.gain.value=.55;g.connect(w).connect(c.destination);f(kit(c,g),c,g);
 const b=await c.startRendering(),o=b.getChannelData(0),N=o.length;let pk=.001;for(let i=0;i<N;i++){const q=Math.abs(o[i]);if(q>pk)pk=q}for(let i=0;i<N;i++)o[i]*=.9/pk*Math.min(1,(N-1-i)/200);return b}

/* ---------- 효과음: [최소 간격(초), 크기, 길이, 만들기, 높낮이 흔들림] ---------- */
const bell=(k,m,t,d,v)=>{const f=midi(m);k.o('triangle',f,f,t,d,v);k.o('sine',f*2,f*2,t,d*.7,v*.35);k.o('sine',f*3.01,f*3.01,t,d*.3,v*.12)};
const SND={
 shot:[.1,.13,.12,k=>{k.n('bandpass',3400,900,.8,0,.05,.6);k.o('triangle',560,130,0,.09,.8);k.o('square',1500,260,0,.03,.16)},.08],
 hit:[.06,.12,.08,k=>{k.n('highpass',2600,1800,.7,0,.035,.5);k.o('square',260,110,0,.05,.35)},.18],
 blast:[.12,.34,.26,k=>{k.n('lowpass',6000,350,.8,0,.22,1);k.o('sine',190,46,0,.18,.9);k.o('square',420,90,0,.05,.25)},.08],
 beam:[.2,.2,.6,k=>{k.o('sawtooth',440,330,0,.55,.35,{lp:3200,a:.02});k.o('sawtooth',443,334,0,.55,.35,{lp:3200,a:.02});k.o('sine',1320,990,0,.5,.3);k.n('bandpass',1800,4200,2,0,.5,.35,{a:.05})},.04],
 pop:[.055,.32,.28,k=>{k.n('lowpass',4200,260,1,0,.2,1);k.o('sine',240,46,0,.17,1);k.o('square',760,130,0,.045,.3)},.22],
 boom:[.14,.62,1.1,k=>{k.n('lowpass',2600,70,.8,0,1,1.1);k.o('sine',120,27,0,.8,1.2);k.n('bandpass',1100,180,.8,0,.28,.7);k.o('square',90,34,0,.25,.4);for(let i=0;i<7;i++)k.n('bandpass',900+i*330,500,3,.12+i*.07,.06,.3)},.08],
 rocket:[.12,.16,.34,k=>{k.n('bandpass',420,2400,1.4,0,.3,1,{a:.03});k.o('sine',130,260,0,.2,.35)},.1],
 gem:[.045,.17,.2,k=>{bell(k,84,0,.17,.7);k.n('highpass',7000,9000,.7,0,.02,.2)},0],
 coin:[.05,.18,.26,k=>{bell(k,88,0,.07,.6);bell(k,93,.055,.2,.8)},.02],
 hurt:[.1,.55,.4,k=>{k.o('sawtooth',280,52,0,.3,.8,{lp:1800});k.n('lowpass',2400,200,.8,0,.25,1);k.o('sine',100,36,0,.35,1)},.05],
 heal:[.2,.32,.6,k=>[72,76,79,84].forEach((m,i)=>bell(k,m,i*.07,.35,.6)),0],
 lv:[.2,.42,1,k=>{[67,72,76,79,84].forEach((m,i)=>{bell(k,m,i*.055,.5,.7);k.o('sawtooth',midi(m),midi(m),i*.055,.25,.14,{lp:3000})});k.n('highpass',5000,11000,.7,.1,.6,.16,{a:.2})},0],
 card:[.05,.4,.7,k=>{k.n('bandpass',700,4200,1.2,0,.16,.7,{a:.03});[76,83,88].forEach((m,i)=>bell(k,m,.05+i*.04,.45,.6))},0],
 chest:[.2,.45,1.1,k=>{k.o('triangle',180,90,0,.08,.7);k.n('lowpass',1600,300,1,0,.09,.7);[72,79,84,88,91].forEach((m,i)=>bell(k,m,.1+i*.06,.55,.55))},0],
 zap:[.13,.24,.2,k=>{k.n('highpass',3200,1600,.8,0,.13,.8);k.o('sawtooth',2600,150,0,.14,.5,{lp:6000});k.o('square',110,70,0,.12,.4,{lp:1500})},.15],
 slash:[.12,.3,.24,k=>{k.n('bandpass',900,7200,1.3,0,.15,1.1,{a:.03});k.n('highpass',6000,3000,.8,.06,.14,.4);k.o('sine',1400,2600,.03,.12,.15)},.1],
 warn:[.5,.42,1.9,k=>{for(let i=0;i<3;i++){const t=i*.6;k.o('sawtooth',311,466,t,.45,.6,{lp:2200,a:.03,hold:.8});k.o('sawtooth',314,470,t,.45,.6,{lp:2200,a:.03,hold:.8});k.o('sine',62,58,t,.4,.9)}},0],
 ult:[.5,.62,1.6,k=>{k.n('bandpass',260,6500,1,0,.42,.9,{a:.35});k.o('sawtooth',110,880,0,.42,.5,{a:.3,lp:3600});k.n('lowpass',4200,70,.8,.4,1.1,1.2);k.o('sine',140,26,.4,.9,1.3);[60,67,72].forEach(m=>k.o('sawtooth',midi(m),midi(m),.4,.8,.2,{lp:2600}))},0],
 tap:[.03,.24,.09,k=>{k.o('sine',760,1180,0,.05,.8);k.n('highpass',3000,3000,.7,0,.012,.3)},.03],
 win:[1,.5,2.2,k=>{[[67,0],[67,.13],[67,.26],[72,.4],[71,.7],[72,.85],[76,1]].forEach(([m,t],i)=>{const d=i>5?1.1:i===3?.3:.14;for(const x of[-6,6])k.o('sawtooth',midi(m),midi(m),t,d,.34,{lp:3400,det:x,hold:.7,a:.01});bell(k,m+12,t,d+.2,.25)});[48,55,60,64].forEach(m=>k.o('sawtooth',midi(m),midi(m),1,1.1,.16,{lp:1600,hold:.6,a:.02}));k.o('sine',90,40,1,.3,1)},0],
 lose:[1,.42,1.5,k=>[67,63,60,55].forEach((m,i)=>{k.o('triangle',midi(m),midi(m)*.985,i*.2,i>2?.8:.24,.7);k.o('sawtooth',midi(m-12),midi(m-12)*.985,i*.2,i>2?.8:.24,.3,{lp:900})}),0],
 charge:[.3,.5,1.5,k=>{k.o('sawtooth',90,720,0,1.4,.4,{a:.9,lp:3800});k.n('bandpass',300,7000,1.4,0,1.4,.55,{a:1});for(let i=0;i<14;i++){const t=1.35*(1-(1-i/14)**1.7);k.o('sine',150+i*9,60,t,.09,.5+i*.03)}},0],
 burst:[.2,.62,1.3,k=>{k.n('lowpass',7000,90,.8,0,.9,1.2);k.o('sine',150,30,0,.7,1.2);[72,76,79,84,88].forEach((m,i)=>bell(k,m,.05+i*.04,.8,.6));k.n('highpass',6000,12000,.7,.05,.9,.25,{a:.1})},0],
 flip:[.03,.3,.3,k=>{k.n('bandpass',900,5200,1.2,0,.09,.7,{a:.02});bell(k,86,.04,.22,.6)},.05],
 epic:[.1,.5,1,k=>{[72,79,84,91].forEach((m,i)=>bell(k,m,i*.05,.6,.7));k.o('sawtooth',midi(60),midi(60),0,.6,.2,{lp:2400})},0],
 legend:[.2,.62,2,k=>{k.n('lowpass',5000,80,.8,0,.6,1);k.o('sine',130,30,0,.6,1.1);[[60,64,67,72],[65,69,72,77],[67,71,74,79,83]].forEach((c,i)=>c.forEach(m=>{for(const e of[-7,7])k.o('sawtooth',midi(m),midi(m),i*.2,i>1?1.2:.22,.17,{lp:3600,det:e,a:.01,hold:.6});bell(k,m+12,i*.2,i>1?1.2:.3,.2)}));k.n('highpass',7000,12000,.7,.4,1.3,.2,{a:.3})},0],
 slam:[.2,.6,.8,k=>{k.o('sine',120,28,0,.5,1.3);k.n('lowpass',1800,80,.9,0,.35,1.2);k.o('square',420,390,.02,.3,.3);k.n('bandpass',3000,2600,6,.03,.3,.5)},0],
 crank:[.2,.5,.9,k=>{for(let i=0;i<7;i++){k.o('square',180+i*22,90,i*.11,.05,.5);k.n('bandpass',2600+i*200,1800,4,i*.11,.05,.7)}},0],
 crystal:[.2,.5,1.4,k=>{[84,88,91,96,100].forEach((m,i)=>bell(k,m,i*.13,.7,.5));k.n('highpass',5000,11000,.8,0,1,.2,{a:.4})},0],
 shatter:[.2,.6,1.2,k=>{for(let i=0;i<14;i++)k.o('sine',2200+R()*4200,1500+R()*2000,R()*.3,.18,.3);k.n('highpass',4500,9000,.8,0,.5,1);[76,83,88].forEach((m,i)=>bell(k,m,.06+i*.05,.8,.6))},0],
 mech:[.2,.45,1.1,k=>{k.o('sawtooth',110,440,0,.8,.35,{lp:2400});for(let i=0;i<5;i++)k.o('square',900+i*180,900+i*180,i*.14,.05,.3)},0],
 holy:[.3,.55,2,k=>{[48,60,67,72,76].forEach((m,i)=>{for(const e of[-6,6])k.o('sawtooth',midi(m),midi(m),i*.12,1.5,.16,{lp:2600,det:e,a:.35,hold:.6})});k.n('highpass',6000,11000,.7,.2,1.4,.18,{a:.7})},0],
 tear:[.2,.6,.9,k=>{k.n('bandpass',1200,7500,1.4,0,.28,1.4,{a:.04});[79,84,91].forEach((m,i)=>bell(k,m,.22+i*.05,.6,.6))},0],
 merge:[.1,.5,.9,k=>{k.o('square',240,120,0,.06,.6);k.n('bandpass',3200,2400,3,0,.12,1);k.o('triangle',1900,1880,0,.4,.5);[79,84,91].forEach((m,i)=>bell(k,m,.12+i*.05,.5,.6))},.02],
 build:[.1,.5,.8,k=>{for(const t of[0,.13,.26]){k.o('square',300,140,t,.05,.5);k.n('bandpass',2400,1600,2.5,t,.07,.9)}[76,83,88].forEach((m,i)=>bell(k,m,.4+i*.05,.35,.6))},.02]};

/* ---------- 음악: 화음과 가락을 적으면 드럼, 베이스, 화음, 반짝임, 가락으로 연주한다 ---------- */
const MIN=[0,3,7],MAJ=[0,4,7];
const SONG={
 play:{bpm:140,ch:[[45,MIN],[41,MAJ],[48,MAJ],[43,MAJ],[45,MIN],[41,MAJ],[43,MAJ],[43,MAJ],[41,MAJ],[43,MAJ],[40,MIN],[45,MIN],[41,MAJ],[43,MAJ],[45,MIN],[40,MAJ]],
  mel:[69,3,72,3,76,2, 77,3,76,3,72,2, 79,3,76,3,72,2, 74,4,71,2,74,2, 69,3,72,3,76,2, 81,3,79,3,77,2, 79,4,74,4, 71,2,72,2,74,2,76,2, 72,2,81,4,79,2, 83,3,79,3,74,2, 79,3,76,3,71,2, 72,2,76,2,81,4, 81,3,79,3,77,2, 79,3,77,3,74,2, 76,6,72,2, 76,4,80,2,83,2],drum:1,lead:.2},
 boss:{bpm:156,ch:[[38,MIN],[38,MIN],[46,MAJ],[36,MAJ],[38,MIN],[38,MIN],[46,MAJ],[45,MAJ],[43,MIN],[45,MAJ],[38,MIN],[46,MAJ],[43,MIN],[45,MAJ],[38,MIN],[45,MAJ]],
  mel:[62,2,65,1,69,1,68,2,69,2, 74,3,72,3,69,2, 70,2,74,2,77,4, 76,3,74,3,72,2, 62,2,65,1,69,1,68,2,69,2, 74,3,77,3,81,2, 82,3,81,3,77,2, 76,4,73,4, 79,3,77,3,74,2, 76,3,73,3,69,2, 77,3,76,3,74,2, 70,2,74,2,77,4, 82,3,79,3,74,2, 81,3,76,3,73,2, 74,6,69,2, 73,2,76,2,79,2,81,2],drum:2,lead:.19},
 menu:{bpm:100,ch:[[48,MAJ],[45,MIN],[41,MAJ],[43,MAJ],[48,MAJ],[40,MIN],[41,MAJ],[43,MAJ]],
  mel:[76,3,79,3,84,2, 83,2,79,4,76,2, 81,3,79,3,77,2, 74,6,0,2, 76,3,79,3,84,2, 86,2,83,4,79,2, 81,2,84,2,79,2,77,2, 79,6,0,2],drum:0,lead:.13}};
const compose=s=>(k,c,out)=>{const b8=30/s.bpm,b16=b8/2,bar=b8*8,rv=c.createConvolver(),ir=c.createBuffer(2,c.sampleRate*1.3|0,c.sampleRate),wet=c.createGain(),bus=c.createGain();for(let h=0;h<2;h++){const d=ir.getChannelData(h);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**3.2}rv.buffer=ir;wet.gain.value=.34;bus.connect(out);bus.connect(rv).connect(wet).connect(out);
 const L=c.createStereoPanner?.(),Rr=c.createStereoPanner?.();if(L){L.pan.value=-.45;Rr.pan.value=.45;L.connect(bus);Rr.connect(bus)}
 const kick=(t,v=1)=>{k.o('sine',165,44,t,.2,v);k.o('triangle',900,120,t,.02,v*.4)},snare=(t,v=1)=>{k.n('bandpass',2100,1500,.7,t,.15,.62*v);k.n('highpass',5200,4200,.7,t,.09,.25*v);k.o('triangle',230,140,t,.09,.5*v)},hat=(t,o,v=1)=>k.n('highpass',8200,8200,.8,t,o?.17:.04,(o?.15:.13)*v);
 s.ch.forEach(([r,q],i)=>{const t=i*bar,bs=r>45?r-12:r,up=i>=s.ch.length/2;
  // 화음 깔개
  for(const x of q)for(const e of[-7,7])k.o('sawtooth',midi(r+12+x),midi(r+12+x),t,bar*1.02,s.drum?.05:.07,{a:s.drum?.05:.25,lp:s.drum?1500:1100,det:e,to:bus,hold:.82});
  // 베이스
  if(s.drum)for(let j=0;j<8;j++){const m=bs+(s.drum>1?[0,0,12,0,0,12,0,7][j]:j%2?12:0);k.o('sawtooth',midi(m),midi(m),t+j*b8,b8*.92,.4,{lp:950});k.o('sine',midi(m),midi(m),t+j*b8,b8*.92,.34)}else for(const j of[0,3,6])k.o('triangle',midi(bs),midi(bs),t+j*b8,b8*2.4,.42);
  // 반짝이는 분산 화음
  const ar=[0,1,2,3,2,1,2,3];for(let j=0;j<(s.drum?16:8);j++){const a=ar[j%8],m=r+24+(a===3?12:q[a]);k.o(s.drum?'square':'triangle',midi(m),midi(m),t+j*(s.drum?b16:b8),s.drum?.13:.4,s.drum?.055:.13,{lp:s.drum?2600:0,to:(L?j%2?L:Rr:bus)})}
  // 드럼
  if(s.drum){const K=s.drum>1?[0,3,4,8,10,11,14]:[0,4,8,10,12];for(const j of K)kick(t+j*b16);snare(t+4*b16);snare(t+12*b16);for(let j=0;j<16;j+=up||s.drum>1?1:2)hat(t+j*b16,j%4===2,j%2?.55:1);if(i%8===7)for(let j=12;j<16;j++)snare(t+j*b16,.4+.12*(j-11));if(i%8===0)k.n('highpass',5200,3000,.6,t,1.1,.26)}
  else{kick(t,.45);kick(t+4*b8,.35);for(let j=1;j<8;j+=2)hat(t+j*b8,0,.45)}});
 let t=0;for(let i=0;i<s.mel.length;i+=2){const m=s.mel[i],d=s.mel[i+1]*b8;if(m){if(s.drum){for(const e of[-8,8])k.o('sawtooth',midi(m),midi(m),t,d*.96,s.lead,{lp:4200,det:e,a:.012,hold:.72,to:bus,vib:d>.5?14:0});k.o('square',midi(m-12),midi(m-12),t,d*.9,s.lead*.35,{lp:2400,a:.01,hold:.7,to:bus})}else{k.o('sine',midi(m),midi(m),t,d*1.1,s.lead*2,{to:bus,a:.01});k.o('triangle',midi(m+12),midi(m+12),t,d*.5,s.lead*.5,{to:bus})}}t+=d}};
/* 곡은 두 마디씩 나눠 만들어 이어 붙인다(한꺼번에 만들면 폰이 버거워한다). 끝의 울림은 맨 앞에 겹쳐 이음매를 없앤다 */
async function renSong(s,rate=32000){const bar=240/s.bpm,N=Math.round(s.ch.length*bar*rate),r=new OAC(2,N,rate).createBuffer(2,N,rate),f=compose(s);let pk=.001;
 for(let i=0;i<s.ch.length;i+=2){const a=i*bar,c=new OAC(2,Math.ceil((bar*2+1.6)*rate),rate),g=c.createGain();g.gain.value=.4;g.connect(c.destination);f(kit(c,g,a,a+bar*2),c,g);const b=await c.startRendering(),o=Math.round(a*rate);
  for(let h=0;h<2;h++){const x=b.getChannelData(h),y=r.getChannelData(h);for(let j=0;j<x.length;j++)y[(o+j)%N]+=x[j]}await new Promise(q=>setTimeout(q,30))}
 for(let h=0;h<2;h++){const y=r.getChannelData(h);for(let j=0;j<N;j++){const q=y[j]=Math.tanh(y[j]*1.5);if(q>pk)pk=q;else if(-q>pk)pk=-q}}for(let h=0;h<2;h++){const y=r.getChannelData(h),m=.9/pk;for(let j=0;j<N;j++)y[j]*=m}return r}

/* 화면을 띄우는 동안 뒤에서 차례로 만든다 */
let baked=0;
async function bake(){if(!OAC||baked)return;baked=1;try{for(const k in SND)BUF[k]=await ren(SND[k][2],SND[k][3]);for(const k of['menu','play','boss'])LOOP[k]=await renSong(SONG[k]);baked=2}catch(e){console.error('소리 만들기 실패',e)}}
function audio(){if(!S.snd&&!S.mus)return;try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();const cp=AC.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=5;cp.attack.value=.004;cp.release.value=.16;cp.connect(AC.destination);outS=AC.createGain();outS.gain.value=.95;outS.connect(cp);lpM=AC.createBiquadFilter();lpM.type='lowpass';lpM.frequency.value=16000;outM=AC.createGain();outM.gain.value=.3;lpM.connect(outM).connect(cp)}
 if(AC.state!=='running')AC.resume().catch(()=>{})}catch{AC=null}}
/* 경험치를 이어서 먹으면 음이 한 칸씩 올라간다 */
let gemN=0,gemT=0;const PENTA=[0,2,4,7,9,12,14,16,19,21,24];
function sfx(k,p=1){if(!AC||!S.snd||AC.state!=='running'||!BUF[k])return;const n=AC.currentTime,d=SND[k];if(n-(last[k]??-9)<d[0])return;last[k]=n;let r=1+(Math.random()*2-1)*d[4];if(k==='gem'){gemN=n-gemT<.6?Math.min(PENTA.length-1,gemN+1):0;gemT=n;r=2**((PENTA[gemN]-7)/12)}r*=p;
 try{const s=AC.createBufferSource(),g=AC.createGain();s.buffer=BUF[k];s.playbackRate.value=r;g.gain.value=d[1];s.connect(g).connect(outS);s.start()}catch{}}
function playM(k){if(srcM){const s=srcM,g=gM,n=AC.currentTime;g.gain.cancelScheduledValues(n);g.gain.setTargetAtTime(0,n,.15);s.stop(n+.9);srcM=null}nowM=k;if(!k)return;srcM=AC.createBufferSource();srcM.buffer=LOOP[k];srcM.loop=true;gM=AC.createGain();gM.gain.setValueAtTime(0,AC.currentTime);gM.gain.linearRampToValueAtTime(1,AC.currentTime+.35);srcM.connect(gM).connect(lpM);srcM.start()}
/* 매 프레임: 지금 화면에 맞는 곡인지 보고 바뀔 때만 손댄다. 손을 떼거나 카드를 고르는 동안은 먹먹하게 */
function music(){if(!AC||AC.state!=='running')return;const fight=G&&['play','pick','pause','rl'].includes(mode),k=S.mus?fight?G.boss?'boss':'play':'menu':'';if(k!==nowM&&(!k||LOOP[k]))playM(k);const f=!fight?16000:mode!=='play'?700:G.ts<.5?1300:16000;if(f!==lpV){lpV=f;lpM.frequency.setTargetAtTime(f,AC.currentTime,.07)}}
document.addEventListener('visibilitychange',()=>{if(AC)document.hidden?AC.suspend().catch(()=>{}):AC.resume().catch(()=>{})});
