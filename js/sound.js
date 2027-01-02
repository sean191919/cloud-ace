/* 소리(12판에서 새로 만듦): 효과음과 배경 음악을 미리 만들어 두고(버퍼) 틀기만 한다.
   원작 영상을 재 보니 소리 힘의 70%가 200Hz 아래, 빠르기 약 141, 1초에 소리 9~10번이었다. 그 느낌에 맞춰 저음과 타격을 키웠다.
   가락과 효과음은 모두 새로 지은 것이다. 음 높이는 미디 번호(69 = 라 440Hz). */
let AC=null,outS=null,outM=null,lpM=null,dkM=null,nowM='',srcM=null,gM=null,hM=null,lpV=0,htV=-1;
const last={},BUF={},LOOP={},OAC=window.OfflineAudioContext||window.webkitOfflineAudioContext,midi=m=>440*2**((m-69)/12);

/* 악기 상자: o = 음(파형, 시작 Hz, 끝 Hz, 시각, 길이, 크기), n = 잡음(필터, 시작 Hz, 끝 Hz, 날카로움, 시각, 길이, 크기) */
function kit(c,out,t0=0,t1=1e9){const no=t=>t<t0-1e-6||t>=t1-1e-6;const nb=c.createBuffer(1,c.sampleRate*1.5|0,c.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const env=(t,d,v,a)=>{const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0004,t+Math.max(d,a+.01));return g};
 return{c,out,o(type,f,f2,t,d,v,{a=.003,lp=0,det=0,to=out,vib=0,hold=0}={}){if(no(t))return;t=Math.max(0,t-t0);const o=c.createOscillator();o.type=type;o.detune.value=det;o.frequency.setValueAtTime(f,t);if(f2!==f)o.frequency.exponentialRampToValueAtTime(Math.max(18,f2),t+d);
   let g;if(hold){g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.setValueAtTime(v,t+Math.max(a,d*hold));g.gain.linearRampToValueAtTime(0,t+d)}else g=env(t,d,v,a);
   if(vib){const l=c.createOscillator(),k=c.createGain();l.frequency.value=5.6;k.gain.setValueAtTime(0,t);k.gain.linearRampToValueAtTime(vib,t+d*.6);l.connect(k).connect(o.detune);l.start(t);l.stop(t+d)}
   if(lp){const q=c.createBiquadFilter();q.type='lowpass';q.Q.value=1.2;q.frequency.setValueAtTime(lp,t);q.frequency.exponentialRampToValueAtTime(Math.max(120,lp*.4),t+d);o.connect(q).connect(g)}else o.connect(g);g.connect(to);o.start(t);o.stop(t+d+.02)},
  n(type,f,f2,q,t,d,v,{a=.001,to=out}={}){if(no(t))return;t=Math.max(0,t-t0);const s=c.createBufferSource(),b=c.createBiquadFilter();s.buffer=nb;s.loop=true;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(Math.max(30,f2),t+d);s.connect(b).connect(env(t,d,v,a)).connect(to);s.start(t,Math.random());s.stop(t+d+.02)},
  /* 북이 칠 때마다 다른 악기를 잠깐 눌러 출렁이게 한다 */
  pump(g,t,d,v=.35){if(no(t))return;t=Math.max(0,t-t0);g.gain.setValueAtTime(v,t);g.gain.linearRampToValueAtTime(1,t+d)}}}
/* 미리 만들기: 세게 밀어 넣을수록(dr) 저음에 윗소리가 생겨 작은 폰 스피커에서도 들린다 */
async function ren(sec,f,i=0,dr=.6){const rate=44100,c=new OAC(1,Math.ceil(sec*rate),rate),g=c.createGain(),w=c.createWaveShaper(),cv=new Float32Array(1025);for(let i=0;i<1025;i++)cv[i]=Math.tanh((i/512-1)*1.8);w.curve=cv;g.gain.value=dr;/* 폰 스피커가 잘 내는 1~3kHz를 키워 작은 스피커에서도 딱딱 때리는 소리가 나게 한다 */
 const pq=c.createBiquadFilter();pq.type='peaking';pq.frequency.value=1700;pq.Q.value=.45;pq.gain.value=11;g.connect(pq).connect(w).connect(c.destination);f(kit(c,g),i);
 const b=await c.startRendering(),o=b.getChannelData(0),N=o.length;let pk=.001;for(let i=0;i<N;i++){const q=Math.abs(o[i]);if(q>pk)pk=q}for(let i=0;i<N;i++)o[i]*=.9/pk*Math.min(1,(N-1-i)/200);return b}

/* ---------- 효과음: [최소 간격(초), 크기, 길이, 만들기, 높낮이 흔들림, 변주 수, 세기] ---------- */
const bell=(k,m,t,d,v)=>{const f=midi(m);k.o('triangle',f,f,t,d,v);k.o('sine',f*2,f*2,t,d*.7,v*.35);k.o('sine',f*3.01,f*3.01,t,d*.3,v*.12)},
 sub=(k,f,f2,t,d,v)=>{k.o('sine',f,f2,t,d,v);k.o('triangle',f*1.5,f2*1.4,t,d*.5,v*.3)},
 stab=(k,ms,t,d,v,lp=3200)=>{for(const m of ms)for(const e of[-8,8])k.o('sawtooth',midi(m),midi(m),t,d,v,{lp,det:e,a:.008,hold:.55})},
 dust=(k,t,n,v,s=.4)=>{for(let i=0;i<n;i++)k.n('bandpass',700+R()*2600,500,2.5,t+R()*s,.05,v*(.4+R()*.6))};
const SND={
 /* 쏘기: 무기가 초월할수록 묵직한 소리로 바뀐다 */
 shot:[.085,.17,.14,(k,i)=>{k.n('bandpass',2500+i*450,800,.7,0,.055,2.4);k.o('triangle',420-i*35,90,0,.08,.8);k.o('square',1250,330,0,.03,.6);k.o('sine',165,58,0,.09,.8)},.04,3,.9],
 shot1:[.085,.19,.17,(k,i)=>{k.n('bandpass',2900+i*350,600,.7,0,.06,.9);k.o('sawtooth',520-i*30,110,0,.1,.5,{lp:3600});sub(k,185,52,0,.12,1.1)},.04,3,1],
 shot2:[.085,.22,.2,(k,i)=>{k.n('lowpass',5200,420,.8,0,.1,1);k.o('sawtooth',380-i*25,70,0,.13,.6,{lp:2600});sub(k,170,44,0,.15,1.3);k.n('highpass',5200,3000,.7,0,.03,.4)},.04,3,1.3],
 shot3:[.085,.23,.24,(k,i)=>{k.o('sawtooth',1500+i*120,170,0,.14,.45,{lp:6500});k.o('sine',2400,500,0,.1,.3);k.n('bandpass',3600,700,.8,0,.08,.8);sub(k,180,42,0,.18,1.3)},.04,3,1.2],
 /* 맞는 소리: 속성마다 다르다 */
 hit:[.055,.27,.11,(k,i)=>{k.n('bandpass',1900+i*300,800,.7,0,.055,3.2);k.o('sine',220-i*14,66,0,.08,.75);k.o('square',620+i*70,210,0,.035,.8);k.n('highpass',5200,4200,.7,0,.016,1)},.1,4,1],
 hitf:[.07,.27,.2,(k,i)=>{k.n('lowpass',3400,260,.9,0,.16,1);sub(k,190-i*12,54,0,.12,1);dust(k,.03,4,.4,.1)},.1,3,.9],
 hiti:[.07,.25,.24,(k,i)=>{bell(k,93+i*3,0,.16,.45);k.n('highpass',6200,4200,.9,0,.06,.6);k.o('sine',230,84,0,.08,.9);bell(k,100+i*2,.03,.12,.25)},.06,3,.7],
 hite:[.07,.25,.15,(k,i)=>{k.n('highpass',3000,1700,.8,0,.08,.8);k.o('sawtooth',1900+i*200,180,0,.08,.45,{lp:5200});k.o('sine',170,58,0,.1,1)},.12,3,1],
 hitl:[.07,.24,.17,(k,i)=>{k.o('sine',1000+i*130,300,0,.1,.6);k.o('triangle',2000,620,0,.06,.4);sub(k,200,62,0,.11,1)},.08,3,.9],
 hitp:[.07,.27,.2,(k,i)=>{k.o('sine',340-i*30,100,0,.09,1);k.n('bandpass',1300,500,1.4,0,.1,2.6);k.o('sine',170,430,.06,.06,.5)},.12,3,.8],
 crit:[.1,.5,.34,(k,i)=>{k.n('bandpass',3300,480,.8,0,.09,1.3);sub(k,250,36,0,.25,1.6);k.o('square',560-i*40,90,0,.05,.5);bell(k,88+i*3,.015,.2,.35);k.n('highpass',6000,4000,.7,0,.03,.5)},.05,3,1.5],
 blast:[.1,.5,.42,(k,i)=>{k.n('lowpass',5600,220,.8,0,.32,1.2);sub(k,175-i*10,36,0,.3,1.5);k.o('square',420,80,0,.05,.3);dust(k,.08,5,.35,.2)},.06,3,1.3],
 beam:[.2,.24,.6,k=>{k.o('sawtooth',220,165,0,.55,.4,{lp:2600,a:.02});k.o('sawtooth',443,334,0,.55,.35,{lp:3200,a:.02});k.o('sine',110,82,0,.5,.7);k.n('bandpass',1800,4200,2,0,.5,.35,{a:.05})},.04],
 /* 터지는 소리: 작은 적, 큰 적, 여러 마리 한꺼번에, 정예와 보스 */
 pop:[.045,.44,.34,(k,i)=>{k.n('lowpass',5200-i*500,190,1,0,.2,1.15);sub(k,262-i*22,42,0,.22,1.4);k.o('square',740-i*60,120,0,.038,.35);dust(k,.06,3+i,.35,.16)},.07,5,1.2],
 popB:[.09,.6,.62,(k,i)=>{k.n('lowpass',4200,120,.9,0,.42,1.25);sub(k,190-i*14,32,0,.42,1.6);k.n('bandpass',1500,300,.9,0,.12,.8);dust(k,.1,8,.4,.32)},.06,3,1.5],
 thump:[.28,.72,.7,k=>{sub(k,120,27,0,.55,1.7);k.n('lowpass',1300,70,.9,0,.45,1.1);k.n('bandpass',2600,700,.8,0,.05,.6)},.05,2,1.7],
 boom:[.16,.82,1.5,(k,i)=>{k.n('lowpass',3400,60,.8,0,1.2,1.2);sub(k,135-i*12,24,0,1,1.7);k.n('bandpass',1200,180,.8,0,.3,.9);k.o('square',90,32,0,.28,.5);dust(k,.1,14,.45,.7)},.05,2,1.6],
 rocket:[.12,.24,.4,k=>{k.n('bandpass',380,2300,1.3,0,.34,1,{a:.03});k.o('sine',110,230,0,.25,.6);k.o('sine',150,50,0,.1,.9)},.1,2,.9],
 gem:[.045,.19,.2,k=>{bell(k,84,0,.17,.7);k.n('highpass',7000,9000,.7,0,.02,.2)},0],
 coin:[.05,.2,.26,k=>{bell(k,88,0,.07,.6);bell(k,93,.055,.2,.8)},.02],
 hurt:[.1,.7,.45,k=>{k.o('sawtooth',280,46,0,.32,.8,{lp:1800});k.n('lowpass',2600,160,.8,0,.28,1);sub(k,120,30,0,.38,1.5)},.05,1,1.3],
 heal:[.2,.34,.6,k=>[72,76,79,84].forEach((m,i)=>bell(k,m,i*.07,.35,.6)),0],
 lv:[.2,.55,1.1,k=>{sub(k,150,45,0,.25,1.1);[67,72,76,79,84].forEach((m,i)=>bell(k,m,i*.05,.5,.7));stab(k,[60,64,67,72],.25,.6,.16);k.n('highpass',5000,11000,.7,.1,.6,.18,{a:.2})},0],
 combo:[.3,.5,.7,k=>{sub(k,170,50,0,.2,1);[76,81,88].forEach((m,i)=>bell(k,m,i*.045,.4,.7));k.n('bandpass',1800,1500,.7,.0,.12,.9)},0],
 card:[.05,.5,.6,k=>{k.n('bandpass',700,4200,1.2,0,.14,.9,{a:.02});k.o('square',300,150,.06,.04,.5);sub(k,180,60,.06,.14,1);[76,83].forEach((m,i)=>bell(k,m,.08+i*.05,.35,.5))},0],
 chest:[.2,.55,1.1,k=>{k.o('triangle',180,80,0,.1,.9);k.n('lowpass',1900,260,1,0,.12,1);sub(k,130,44,0,.25,1);[72,79,84,88,91].forEach((m,i)=>bell(k,m,.1+i*.06,.55,.55))},0],
 zap:[.12,.34,.24,(k,i)=>{k.n('highpass',3000,1500,.8,0,.15,.9);k.o('sawtooth',2500-i*250,120,0,.16,.55,{lp:6000});sub(k,150,48,0,.18,1.1);dust(k,.03,3,.4,.12)},.1,3,1.1],
 slash:[.12,.4,.3,(k,i)=>{k.n('bandpass',800,7600-i*600,1.3,0,.13,1.2,{a:.025});k.n('highpass',6000,3000,.8,.06,.14,.4);sub(k,190,54,.05,.16,1.1);k.o('sine',1400+i*120,2700,.03,.14,.18)},.06,3,1],
 warn:[.5,.55,1.9,k=>{for(let i=0;i<3;i++){const t=i*.6;k.o('sawtooth',311,466,t,.45,.6,{lp:2200,a:.03,hold:.8});k.o('sawtooth',314,470,t,.45,.6,{lp:2200,a:.03,hold:.8});sub(k,92,48,t,.45,1.3)}},0],
 ult:[.5,.8,1.8,k=>{k.n('bandpass',260,6500,1,0,.42,.9,{a:.35});k.o('sawtooth',110,880,0,.42,.5,{a:.3,lp:3600});k.n('lowpass',4200,60,.8,.4,1.3,1.3);sub(k,150,24,.4,1.1,1.8);stab(k,[48,60,67,72],.4,.8,.16,2600)},0,1,1.1],
 tap:[.03,.24,.09,k=>{k.o('sine',760,1180,0,.05,.8);k.n('highpass',3000,3000,.7,0,.012,.3)},.03],
 clack:[.04,.45,.16,k=>{k.o('square',420,190,0,.035,.5);sub(k,210,80,0,.1,1);k.n('bandpass',2800,1700,2,0,.05,.8)},.06,2],
 win:[1,.6,2.4,k=>{[[67,0],[67,.13],[67,.26],[72,.4],[71,.7],[72,.85],[76,1]].forEach(([m,t],i)=>{const d=i>5?1.2:i===3?.3:.14;stab(k,[m],t,d,.34,3600);bell(k,m+12,t,d+.2,.25)});stab(k,[48,55,60,64],1,1.2,.13,2000);for(const t of[0,.4,1])sub(k,130,38,t,.35,1.4);k.n('highpass',5200,3000,.6,1,1,.3)},0,1,.8],
 lose:[1,.46,1.5,k=>[67,63,60,55].forEach((m,i)=>{k.o('triangle',midi(m),midi(m)*.985,i*.2,i>2?.8:.24,.7);k.o('sawtooth',midi(m-12),midi(m-12)*.985,i*.2,i>2?.8:.24,.3,{lp:900})}),0],
 charge:[.25,.55,1.2,k=>{k.o('sawtooth',80,640,0,1.1,.4,{a:.7,lp:3800});k.n('bandpass',300,7000,1.4,0,1.1,.55,{a:.8});for(let i=0;i<14;i++)sub(k,140+i*9,55,1.05*(1-(1-i/14)**1.7),.09,.5+i*.04)},0],
 burst:[.2,.75,1.4,k=>{k.n('lowpass',7000,80,.8,0,1,1.3);sub(k,160,26,0,.8,1.6);[72,76,79,84,88].forEach((m,i)=>bell(k,m,.05+i*.04,.8,.6));k.n('highpass',6000,12000,.7,.05,.9,.25,{a:.1})},0,1,1],
 flip:[.03,.34,.3,k=>{k.n('bandpass',900,5200,1.2,0,.09,.7,{a:.02});k.o('sine',200,90,.03,.08,.7);bell(k,86,.04,.22,.6)},.05],
 epic:[.1,.62,1.1,k=>{sub(k,150,40,0,.35,1.3);[72,79,84,91].forEach((m,i)=>bell(k,m,i*.05,.6,.7));stab(k,[60,67,72],0,.6,.13)},0],
 legend:[.2,.8,2.3,k=>{k.n('lowpass',5000,70,.8,0,.7,1.1);sub(k,145,26,0,.8,1.6);[[60,64,67,72],[65,69,72,77],[67,71,74,79,83]].forEach((c,i)=>{stab(k,c,i*.2,i>1?1.4:.22,.15,3800);sub(k,120,44,i*.2,.25,1);c.forEach(m=>bell(k,m+12,i*.2,i>1?1.3:.3,.2))});k.n('highpass',7000,12000,.7,.4,1.5,.2,{a:.3})},0,1,.8],
 slam:[.2,.75,.8,k=>{sub(k,140,26,0,.55,1.7);k.n('lowpass',2000,70,.9,0,.38,1.3);k.o('square',420,390,.02,.3,.3);k.n('bandpass',3000,2600,6,.03,.3,.5)},0,1,1.3],
 crank:[.2,.5,.9,k=>{for(let i=0;i<7;i++){k.o('square',180+i*22,90,i*.11,.05,.5);k.n('bandpass',2600+i*200,1800,4,i*.11,.05,.7)}},0],
 crystal:[.2,.5,1.4,k=>{[84,88,91,96,100].forEach((m,i)=>bell(k,m,i*.13,.7,.5));k.n('highpass',5000,11000,.8,0,1,.2,{a:.4})},0],
 shatter:[.2,.6,1.2,k=>{for(let i=0;i<14;i++)k.o('sine',2200+R()*4200,1500+R()*2000,R()*.3,.18,.3);k.n('highpass',4500,9000,.8,0,.5,1);[76,83,88].forEach((m,i)=>bell(k,m,.06+i*.05,.8,.6))},0],
 mech:[.2,.45,1.1,k=>{k.o('sawtooth',110,440,0,.8,.35,{lp:2400});for(let i=0;i<5;i++)k.o('square',900+i*180,900+i*180,i*.14,.05,.3)},0],
 holy:[.3,.6,2,k=>{[48,60,67,72,76].forEach((m,i)=>{for(const e of[-6,6])k.o('sawtooth',midi(m),midi(m),i*.12,1.5,.16,{lp:2600,det:e,a:.35,hold:.6})});k.n('highpass',6000,11000,.7,.2,1.4,.18,{a:.7})},0],
 tear:[.2,.6,.9,k=>{k.n('bandpass',1200,7500,1.4,0,.28,1.4,{a:.04});[79,84,91].forEach((m,i)=>bell(k,m,.22+i*.05,.6,.6))},0],
 merge:[.1,.58,.9,k=>{k.o('square',240,120,0,.06,.6);sub(k,170,50,0,.2,1.2);k.n('bandpass',3200,2400,3,0,.12,1);k.o('triangle',1900,1880,0,.4,.5);[79,84,91].forEach((m,i)=>bell(k,m,.12+i*.05,.5,.6))},.02],
 build:[.1,.5,.8,k=>{for(const t of[0,.13,.26]){k.o('square',300,140,t,.05,.5);k.n('bandpass',2400,1600,2.5,t,.07,.9)}[76,83,88].forEach((m,i)=>bell(k,m,.4+i*.05,.35,.6))},.02],
 /* 축제: 다트 던지기와 꽂히기, 흙 파기, 드릴, 심지, 주사위 */
 whip:[.06,.42,.24,(k,i)=>{k.n('bandpass',600+i*200,5600,1.6,0,.18,1.1,{a:.05});k.o('sine',300,900,0,.14,.3,{a:.04})},.06,3],
 stick:[.06,.6,.3,k=>{k.n('bandpass',2400,500,1.2,0,.05,1.4);sub(k,230,90,0,.12,1.2);for(let i=0;i<4;i++)k.o('triangle',260-i*12,240,.05+i*.045,.04,.3-i*.06)},.06,2],
 dirt:[.07,.55,.36,(k,i)=>{k.n('lowpass',1700-i*200,260,1.1,0,.16,1.5);sub(k,130-i*10,48,0,.14,1.1);dust(k,.1,9,.5,.2)},.09,3,1.2],
 pick:[.07,.5,.34,(k,i)=>{k.o('triangle',1900+i*260,1860+i*260,0,.22,.5);k.o('square',900,300,0,.03,.5);k.n('bandpass',3200,1500,2,0,.05,1);sub(k,180,60,0,.1,.9)},.06,3],
 fuse:[.1,.4,.3,k=>{k.n('highpass',4200,6500,.9,0,.26,.5);k.o('square',1050,1040,0,.05,.5)},0],
 dice:[.05,.55,.16,(k,i)=>{k.o('square',700-i*90,260,0,.03,.6);k.n('bandpass',2300-i*250,1200,2.4,0,.05,1.2);sub(k,240-i*20,90,0,.07,.9)},.12,4,1.1],
 boing:[.05,.4,.2,k=>{k.o('sine',300,780,0,.11,.9);k.o('triangle',600,1500,0,.07,.25)},.02],
 /* 초월 큐브: 돌아가는 소리, 그리고 노랑 빨강 보라 순서로 커지는 소리 */
 spin:[.03,.34,.15,k=>{k.n('bandpass',700,2600,1.5,0,.1,1,{a:.03});k.o('triangle',520,780,0,.05,.6);k.o('sine',190,90,0,.07,.8)},0],
 cube1:[.3,.8,1.5,k=>{k.n('lowpass',6500,90,.8,0,.7,1.1);sub(k,165,32,0,.6,1.6);stab(k,[60,64,67,72],.02,.7,.15,4200);[84,88,91,96].forEach((m,i)=>bell(k,m,.08+i*.05,.7,.4))},0,1,.9],
 cube2:[.3,.88,1.8,k=>{k.n('lowpass',5200,60,.8,0,1.1,1.3);sub(k,150,25,0,.9,1.9);stab(k,[45,52,57,60,64],.02,.5,.15,3000);stab(k,[46,53,58,62,65],.34,.9,.15,3600);k.o('sawtooth',70,140,0,.5,.5,{lp:900});dust(k,.1,18,.4,.9)},0,1,1.1],
 cube3:[.3,.95,2.8,k=>{k.n('bandpass',300,8000,1.1,0,.36,1,{a:.34});k.o('sawtooth',90,720,0,.36,.45,{a:.3,lp:4200});k.n('lowpass',6500,50,.8,.38,1.6,1.3);sub(k,160,22,.38,1.3,2);stab(k,[48,55,60,64,67,71],.4,1.9,.12,3800);[79,83,86,91,95,98,103].forEach((m,i)=>bell(k,m,.5+i*.07,1,.3));k.n('highpass',6500,12500,.7,.5,1.8,.22,{a:.5})},0,1,.95],
 /* 보급, 대박 */
 reel:[.022,.3,.05,k=>{k.o('square',1300,640,0,.018,.5);k.n('bandpass',2900,1900,2.5,0,.022,.9);k.o('sine',240,120,0,.03,.7)},.02,2],
 stop:[.05,.66,.5,k=>{sub(k,210,52,0,.2,1.5);k.o('square',330,160,0,.05,.6);k.n('bandpass',2500,1600,2.4,0,.08,1);bell(k,84,.02,.35,.6);bell(k,91,.06,.35,.4)},0,1,1.1],
 jack:[.8,.85,2.4,k=>{sub(k,150,30,0,.6,1.6);for(let i=0;i<18;i++)bell(k,[72,76,79,84,88,91][i%6]+(i>8?12:0),i*.07,.25,.5);for(const t of[0,.42,.84])stab(k,[60,64,67,72],t,t>.8?1.3:.34,.14,4200);for(let i=0;i<20;i++)k.o('sine',2600+R()*2600,2400+R()*2400,.5+R()*1.5,.08,.16);for(const t of[0,.42,.84])sub(k,130,44,t,.25,1)},0,1,.85],
 /* 합성 작업대 */
 arm:[.15,.42,.5,k=>{k.o('sawtooth',120,360,0,.3,.5,{lp:1800,a:.03});k.o('square',240,700,0,.28,.14,{lp:3000});k.n('bandpass',2400,1700,3,.3,.06,1);sub(k,190,60,.3,.14,1.2)},.05,2],
 weld:[.12,.5,.45,k=>{k.n('highpass',3400,5200,.9,0,.32,.7);for(let i=0;i<9;i++)k.n('bandpass',2600+R()*3000,1500,2,R()*.3,.03,1);k.o('sawtooth',110,118,0,.34,.45,{lp:1400});k.o('square',1900,1870,0,.2,.16);sub(k,170,60,0,.12,1)},.06,3],
 forge:[.2,.85,2,k=>{sub(k,160,28,0,.7,1.8);k.n('lowpass',6000,80,.8,0,.8,1.2);for(const[f,v]of[[523,.5],[1410,.35],[2210,.25],[3340,.14]])k.o('triangle',f,f*.995,0,1,v);stab(k,[60,67,72,76],.22,1.1,.13,4000);[84,88,91,96].forEach((m,i)=>bell(k,m,.26+i*.06,.9,.4))},0,1,.9]};
const HITS={phy:'hit',fire:'hitf',ice:'hiti',ele:'hite',lit:'hitl',poi:'hitp'},DUCK={boom:.35,popB:.72,thump:.5,crit:.85,ult:.3,burst:.4,legend:.25,cube1:.3,cube2:.25,cube3:.2,jack:.25,forge:.3,slam:.45,hurt:.5,win:.1,lose:.15};

/* ---------- 음악 ---------- 화음과 가락은 열두 마디만 적고 열여섯 마디로 펼친다: 앞 넷, 앞 둘+맺음 둘, 뒤 넷, 뒤 둘+맺음 둘
   두 겹으로 만든다: a 겹은 바탕(베이스, 화음, 가락, 큰북), b 겹은 달아오르는 악기(작은북, 타악기, 빠른 음, 겹가락). 전투가 뜨거울수록 b가 커진다 */
const MIN=[0,3,7],MAJ=[0,4,7],BARS=[0,1,2,3,0,1,4,5,6,7,8,9,6,7,10,11];
const SONG={
 /* 산호 바다: 밝고 통통 튀는 장조 */
 a0:{bpm:140,st:'pop',ld:'sq',bs:'oct',ch:[[41,MAJ],[43,MAJ],[40,MIN],[45,MIN],[43,MAJ],[36,MAJ],[38,MIN],[43,MAJ],[40,MIN],[45,MIN],[43,MAJ],[43,MAJ]],
  mel:[[81,3,79,1,77,2,72,2],[79,3,77,1,74,2,71,2],[76,2,79,2,83,3,79,1],[81,4,76,2,79,2],[79,2,81,2,83,2,79,2],[84,5,0,1,79,1,84,1],[86,3,84,1,81,2,77,2],[83,3,81,1,79,2,74,2],[79,2,83,2,88,3,86,1],[84,4,81,2,76,2],[79,1,79,1,81,1,83,1,86,2,83,2],[86,2,83,2,79,2,83,2]]},
 /* 붉은 협곡: 말 달리는 단조 */
 a1:{bpm:148,st:'gal',ld:'brass',bs:'gal',ch:[[38,MIN],[38,MIN],[36,MAJ],[45,MIN],[46,MAJ],[36,MAJ],[46,MAJ],[36,MAJ],[38,MIN],[45,MIN],[38,MIN],[45,MAJ]],
  mel:[[74,2,74,1,77,1,76,2,74,2],[69,3,74,1,77,2,81,2],[79,3,76,1,72,2,76,2],[76,5,0,1,69,2],[77,2,74,2,70,2,74,2],[79,3,76,1,79,4],[82,3,81,1,77,2,74,2],[79,3,77,1,76,2,72,2],[77,2,81,2,86,3,84,1],[81,4,76,2,72,2],[81,2,77,2,74,2,77,2],[76,2,73,2,76,2,81,2]]},
 /* 눈꽃 산맥: 종소리와 쪼갠 북 */
 a2:{bpm:138,st:'brk',ld:'bell',bs:'syn',ch:[[40,MIN],[36,MAJ],[43,MAJ],[38,MAJ],[45,MIN],[35,MAJ],[36,MAJ],[38,MAJ],[40,MIN],[43,MAJ],[40,MIN],[40,MIN]],
  mel:[[83,2,79,1,83,1,88,4],[84,3,83,1,79,2,76,2],[79,2,83,2,86,3,83,1],[81,5,0,1,78,2],[84,2,81,2,76,2,81,2],[83,4,78,2,75,2],[88,3,86,1,84,2,79,2],[86,3,84,1,81,2,78,2],[83,2,88,2,91,3,88,1],[86,4,83,2,79,2],[88,3,83,1,79,2,83,2],[88,5,0,1,83,1,86,1]]},
 /* 노을 도시: 밤거리 신시사이저 */
 a3:{bpm:134,st:'syw',ld:'saw',bs:'oct',ch:[[45,MIN],[41,MAJ],[36,MAJ],[43,MAJ],[38,MIN],[40,MAJ],[41,MAJ],[43,MAJ],[45,MIN],[36,MAJ],[45,MIN],[45,MIN]],
  mel:[[76,4,72,2,76,2],[81,3,79,1,77,2,72,2],[79,4,76,2,72,2],[74,3,76,1,74,2,71,2],[77,2,74,2,81,2,77,2],[80,3,76,1,83,4],[84,3,81,1,77,2,81,2],[83,3,79,1,74,2,79,2],[84,2,83,1,81,1,76,4],[79,2,84,2,88,3,86,1],[81,3,83,1,84,2,88,2],[81,5,0,1,76,1,79,1]]},
 /* 초록 유적: 북이 많은 부족 느낌 */
 a4:{bpm:150,st:'tri',ld:'pluck',bs:'syn',ch:[[43,MIN],[41,MAJ],[39,MAJ],[41,MAJ],[39,MAJ],[38,MAJ],[36,MIN],[41,MAJ],[46,MAJ],[39,MAJ],[38,MAJ],[43,MIN]],
  mel:[[79,1,79,1,82,1,79,1,74,2,79,2],[77,1,77,1,81,1,77,1,72,2,77,2],[75,2,79,2,82,3,79,1],[81,4,77,4],[82,2,79,2,75,2,79,2],[78,3,81,1,86,4],[84,3,82,1,79,2,75,2],[81,3,79,1,77,2,72,2],[82,2,86,2,89,3,86,1],[87,4,82,2,79,2],[78,2,81,2,84,2,81,2],[79,5,0,1,74,1,77,1]]},
 /* 용암 공장: 쇳소리 나는 공장 */
 a5:{bpm:154,st:'ind',ld:'brass',bs:'gal',ch:[[36,MIN],[36,MIN],[44,MAJ],[46,MAJ],[44,MAJ],[43,MAJ],[41,MIN],[43,MAJ],[36,MIN],[44,MAJ],[36,MIN],[43,MAJ]],
  mel:[[72,2,75,1,72,1,79,1,77,1,75,2],[72,2,75,1,79,1,84,4],[80,3,79,1,75,2,72,2],[77,4,74,2,70,2],[84,3,82,1,80,2,75,2],[79,2,83,2,86,4],[80,3,84,1,89,2,84,2],[83,3,86,1,83,2,79,2],[84,2,87,2,91,3,87,1],[87,4,84,2,80,2],[87,2,84,2,79,2,75,2],[79,2,83,2,86,2,89,2]]},
 /* 정예 */
 boss:{bpm:156,st:'dbl',ld:'saw',bs:'run',ch:[[38,MIN],[38,MIN],[46,MAJ],[36,MAJ],[46,MAJ],[45,MAJ],[43,MIN],[45,MAJ],[38,MIN],[46,MAJ],[38,MIN],[45,MAJ]],
  mel:[[62,2,65,1,69,1,68,2,69,2],[74,3,72,1,69,2,65,2],[70,2,74,2,77,4],[76,3,74,1,72,2,76,2],[82,3,81,1,77,2,74,2],[76,4,73,2,76,2],[79,3,77,1,74,2,70,2],[76,3,73,1,69,2,73,2],[77,3,76,1,74,2,69,2],[70,2,74,2,77,2,82,2],[74,5,0,1,69,2],[73,2,76,2,79,2,81,2]]},
 /* 마지막 보스 */
 boss2:{bpm:166,st:'dbl',ld:'brass',bs:'run',ch:[[40,MIN],[36,MAJ],[38,MAJ],[35,MAJ],[45,MIN],[35,MAJ],[45,MIN],[35,MAJ],[40,MIN],[36,MAJ],[40,MIN],[35,MAJ]],
  mel:[[76,1,76,1,79,1,76,1,83,2,82,2],[79,2,84,2,83,2,79,2],[78,3,81,1,86,2,81,2],[83,4,78,2,75,2],[81,2,84,2,88,3,86,1],[87,4,83,4],[88,3,86,1,84,2,81,2],[87,3,86,1,83,2,78,2],[88,2,91,2,95,3,91,1],[91,4,88,2,84,2],[91,2,88,2,83,2,79,2],[83,2,87,2,90,2,95,2]]},
 menu:{bpm:104,st:'',ld:'soft',bs:'slow',flat:1,ch:[[48,MAJ],[45,MIN],[41,MAJ],[43,MAJ],[48,MAJ],[40,MIN],[41,MAJ],[43,MAJ]],
  mel:[[76,3,79,3,84,2],[83,2,79,4,76,2],[81,3,79,3,77,2],[74,6,0,2],[76,3,79,3,84,2],[86,2,83,4,79,2],[81,2,84,2,79,2,77,2],[79,6,0,2]]}};
/* 북 치는 모양(열여섯 칸): K 큰북, S 작은북(소문자는 살살), P 타악기, O 열린 심벌 */
const DRM={pop:['x...x...x...x...','....X..s....X..s','..p..p....p..p..','..o...o...o...o.'],gal:['x..xx..xx..xx..x','....X.......X.s.','p.pp..pp..pp..pp','..o...o...o...o.'],brk:['x.....x...x...x.','....X..s.s..X..s','...p..p....p..pp','......o.......o.'],syw:['x...x...x...x...','....X.......X...','............p.pp','..o...o...o...o.'],tri:['x..x..x.x..x..x.','....X.......X..s','p.p..pp.p.p..ppp','......o.......o.'],ind:['x.x...x.x.x..x..','....X.......X..X','p...p..pp...p..p','..o...o...o...o.'],dbl:['x.xxx.x.x.xxx.x.','....X..s....X.sX','..p..p....p..ppp','..o...o...o...o.']};
const BASS={oct:[0,12,0,12,0,12,0,12],syn:[0,-1,0,7,-1,0,12,7],run:[0,0,12,0,7,0,12,10]};
function compose(s,stem,N){return(k,c,out)=>{const b8=30/s.bpm,b16=b8/2,bar=b8*8,rv=c.createConvolver(),ir=c.createBuffer(2,c.sampleRate*.9|0,c.sampleRate),wet=c.createGain(),bus=c.createGain(),pu=c.createGain(),D=DRM[s.st],A=stem==='a';for(let h=0;h<2;h++){const d=ir.getChannelData(h);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**3}rv.buffer=ir;wet.gain.value=.26;bus.connect(out);bus.connect(rv).connect(wet).connect(out);pu.connect(out);
 const L=c.createStereoPanner?.(),Rr=c.createStereoPanner?.();if(L){L.pan.value=-.5;Rr.pan.value=.5;L.connect(bus);Rr.connect(bus)}
 const kick=(t,v=1)=>{k.o('sine',175,45,t,.23,1.15*v);k.o('triangle',260,70,t,.06,.5*v);k.n('highpass',3500,2500,.7,t,.008,.35*v)},snare=(t,v=1)=>{k.n('bandpass',1900,1300,.6,t,s.st==='syw'?.24:.16,.8*v,{to:bus});k.n('highpass',5200,4200,.7,t,.1,.28*v);k.o('triangle',235,130,t,.11,.75*v)},hat=(t,o,v=1)=>k.n('highpass',8200,8200,.8,t,o?.15:.035,(o?.17:.13)*v),
  perc=(t,j)=>s.st==='ind'?(k.o('square',610+j%3*190,600,t,.07,.16),k.n('bandpass',3600,2900,5,t,.08,.5)):s.st==='tri'||s.st==='syw'?k.o('sine',[190,150,120,240][j%4],70,t,.16,.55):k.n('bandpass',5200,4300,2,t,.03,.34);
 const lead=(m,t,d,v,to=bus)=>{const y=s.ld;if(y==='sq'){k.o('square',midi(m),midi(m),t,d*.9,v*.75,{lp:3600,a:.006,hold:.7,to,vib:d>.5?12:0});k.o('square',midi(m),midi(m),t,d*.9,v*.35,{lp:2400,det:9,a:.006,hold:.7,to})}else if(y==='bell'){bell({o:(a,b,c,e,f,g)=>k.o(a,b,c,e,f,g,{to})},m,t,Math.max(.4,d*1.3),v*1.5);k.o('sawtooth',midi(m-12),midi(m-12),t,d*.9,v*.4,{lp:2200,a:.02,hold:.7,to})}else if(y==='pluck'){k.o('sawtooth',midi(m),midi(m),t,Math.min(.32,d),v*1.4,{lp:5200,to});k.o('triangle',midi(m),midi(m),t,d*.95,v*.9,{to});k.o('square',midi(m-12),midi(m-12),t,Math.min(.25,d),v*.5,{lp:1800,to})}
  else if(y==='soft'){k.o('sine',midi(m),midi(m),t,d*1.1,v*2,{to,a:.01});k.o('triangle',midi(m+12),midi(m+12),t,d*.5,v*.5,{to})}else{const b=y==='brass';for(const e of[-9,9])k.o('sawtooth',midi(m),midi(m),t,d*.96,v,{lp:b?3000:4400,det:e,a:b?.025:.01,hold:.72,to,vib:d>.5?14:0});k.o(b?'sawtooth':'square',midi(m-12),midi(m-12),t,d*.9,v*(b?.7:.35),{lp:2200,a:.01,hold:.7,to})}};
 for(let i=0;i<N;i++){const x=s.flat?i:BARS[i],[r,q]=s.ch[x],t=i*bar,lo=r>43?r-12:r,up=i>=N/2,end=i%8===7;
  if(D){for(let j=0;j<16;j++)if(D[0][j]==='x')k.pump(pu,t+j*b16,b16*2.6)}
  if(A){for(const m of q)for(const e of[-8,8])k.o('sawtooth',midi(r+12+m),midi(r+12+m),t,bar*1.02,D?.055:.07,{a:D?.03:.25,lp:D?1700:1100,det:e,to:D?pu:bus,hold:.82});
   if(!D){for(const j of[0,3,6])k.o('triangle',midi(lo),midi(lo),t+j*b8,b8*2.4,.42);for(let j=0;j<8;j++){const a=[0,1,2,3,2,1,2,3][j],m=r+24+(a===3?12:q[a]);k.o('triangle',midi(m),midi(m),t+j*b8,.4,.13,{to:L?j%2?L:Rr:bus})}kick(t,.45);kick(t+4*b8,.35);for(let j=1;j<8;j+=2)hat(t+j*b8,0,.45)}
   else{const B=(m,u,d,v=1)=>{k.o('sawtooth',midi(m),midi(m),u,d,.5*v,{lp:1150,to:pu});k.o('sine',midi(m),midi(m),u,d,.55*v,{to:pu});k.o('square',midi(m),midi(m),u,d*.6,.12*v,{lp:700,to:pu})};if(s.bs==='gal')for(let j=0;j<16;j++){if(j%4!==1)B(lo+(j%8===7?12:j===14?7:0),t+j*b16,b16*(j%4?.9:1.7),j%4?.8:1)}else BASS[s.bs].forEach((o,j)=>{if(o>=0)B(lo+o,t+j*b8,b8*.92)});
    for(let j=0;j<16;j++)if(D[0][j]==='x')kick(t+j*b16,j%4?.75:1);for(let j=0;j<16;j+=2)hat(t+j*b16,0,j%4?1:.6);if(i%8===0)k.n('highpass',5200,3000,.6,t,1.1,.3)}
   let u=t;const M=s.mel[x];for(let j=0;j<M.length;j+=2){const d=M[j+1]*b8;if(M[j])lead(M[j],u,d,s.flat?.13:.2);u+=d}}
  else{for(let j=0;j<16;j++){const u=t+j*b16,S=D[1][j];if(S==='X')snare(u);else if(S==='s')snare(u,.35);if(D[2][j]==='p')perc(u,j);if(D[3][j]==='o')hat(u,1);else if(j%2)hat(u,0,.7);
    const a=[0,1,2,3,2,1,3,2][j%8],m=r+24+(a===3?12:q[a]);k.o(s.ld==='sq'||s.ld==='bell'?'triangle':'square',midi(m),midi(m),u,.12,s.ld==='sq'||s.ld==='bell'?.15:.06,{lp:3000,to:L?j%2?L:Rr:bus})}
   if(end)for(let j=10;j<16;j++)snare(t+j*b16,.35+.11*(j-10));if(i%4===0)k.n('highpass',5600,3200,.6,t,.9,.2);
   if(up){let u=t;const M=s.mel[x];for(let j=0;j<M.length;j+=2){const d=M[j+1]*b8;if(M[j])lead(M[j]+(s.ld==='brass'?0:-12),u,d,.09,Rr||bus);u+=d}}if(D&&i%2===0)stab({o:(...a)=>k.o(...a)},q.map(m=>r+24+m),t,b8*1.4,.05,3000)}}}}
/* 두 마디씩 나눠 만들어 이어 붙인다(한꺼번에 만들면 폰이 버거워한다). 끝의 울림은 맨 앞에 겹쳐 이음매를 없앤다 */
const rest=(t=0)=>new Promise(q=>setTimeout(q,t));
async function renStem(s,stem,cut,rate=32000){const nb=s.flat?s.ch.length:16,bar=240/s.bpm,N=Math.round(nb*bar*rate),ch=stem==='a'?2:1,r=new OAC(ch,N,rate).createBuffer(ch,N,rate),f=compose(s,stem,nb);
 for(let i=0;i<nb;i+=2){if(cut?.())return null;const a=i*bar,c=new OAC(ch,Math.ceil((bar*2+1.2)*rate),rate),g=c.createGain();g.gain.value=.34;g.connect(c.destination);f(kit(c,g,a,a+bar*2),c,g);const b=await c.startRendering(),o=Math.round(a*rate);
  for(let h=0;h<ch;h++){const x=b.getChannelData(h),y=r.getChannelData(h);for(let j=0;j<x.length;j++)y[(o+j)%N]+=x[j]}await rest(mode==='play'?60:10)}
 for(let h=0;h<ch;h++){const y=r.getChannelData(h);for(let j=0;j<N;){const e=Math.min(N,j+50000);for(;j<e;j++){const v=y[j]*1.5;y[j]=.92*v/(1+Math.abs(v)*.42)/1.25}await rest()}}return r}

/* 화면을 띄우는 동안 뒤에서 차례로 만든다. 지역 곡은 그 지역에 갈 때 만들고, 오래된 것은 버려 메모리를 아낀다 */
let baked=0,mkQ=[],mkN='';
function need(k,first){if(LOOP[k]||mkN===k||!SONG[k])return;mkQ=mkQ.filter(x=>x!==k);first?mkQ.unshift(k):mkQ.push(k);if(!mkN&&baked>1)mkGo()}
async function mkGo(){while(mkQ.length){const k=mkN=mkQ.shift();try{const a=await renStem(SONG[k],'a'),b=SONG[k].flat?null:await renStem(SONG[k],'b');LOOP[k]=[a,b];const A=Object.keys(LOOP).filter(x=>/^a\d/.test(x)&&x!==k&&x!==nowM);while(A.length>1)delete LOOP[A.shift()]}catch(e){console.error('곡 만들기 실패',e)}mkN=''}}
async function bake(){if(!OAC||baked)return;baked=1;try{for(const k in SND){const d=SND[k],v=d[5]||1;BUF[k]=[];for(let i=0;i<v;i++)BUF[k].push(await ren(d[2],d[3],i,d[6]))}baked=2;need('menu');need('a'+S.ch%6);need('boss');need('boss2');await mkGo();return 1}catch(e){console.error('소리 만들기 실패',e)}}
function audio(){if(!S.snd&&!S.mus)return;try{if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();const cp=AC.createDynamicsCompressor();cp.threshold.value=-11;cp.ratio.value=6;cp.attack.value=.003;cp.release.value=.14;cp.connect(AC.destination);outS=AC.createGain();outS.gain.value=1;outS.connect(cp);lpM=AC.createBiquadFilter();lpM.type='lowpass';lpM.frequency.value=16000;dkM=AC.createGain();outM=AC.createGain();outM.gain.value=.42;lpM.connect(dkM).connect(outM).connect(cp)}
 if(AC.state!=='running')AC.resume().catch(()=>{})}catch{AC=null}}
/* 경험치를 이어서 먹으면 음이 한 칸씩 올라간다 */
let gemN=0,gemT=0,vc=0;const PENTA=[0,2,4,7,9,12,14,16,19,21,24];
let muteS=0;
function sfx(k,p=1,v=1){if(muteS||!AC||!S.snd||AC.state!=='running'||!BUF[k]?.length)return;const n=AC.currentTime,d=SND[k];if(n-(last[k]??-9)<d[0]||(vc>26&&d[1]<.5))return;last[k]=n;let r=1+(Math.random()*2-1)*d[4];if(k==='gem'){gemN=n-gemT<.6?Math.min(PENTA.length-1,gemN+1):0;gemT=n;r=2**((PENTA[gemN]-7)/12)}r*=p;
 try{const s=AC.createBufferSource(),g=AC.createGain();s.buffer=BUF[k][Math.random()*BUF[k].length|0];s.playbackRate.value=r;g.gain.value=d[1]*v;s.connect(g).connect(outS);vc++;s.onended=()=>{vc--};s.start();const q=DUCK[k];if(q){dkM.gain.cancelScheduledValues(n);dkM.gain.setTargetAtTime(q,n,.008);dkM.gain.setTargetAtTime(1,n+.06+(1-q)*.35,.13)}}catch{}}
function playM(k){const n=AC.currentTime;if(srcM){const s=srcM,g=gM;g.gain.cancelScheduledValues(n);g.gain.setTargetAtTime(0,n,.15);for(const x of s)x.stop(n+.9);srcM=null}nowM=k;if(!k)return;const[a,b]=LOOP[k],t=n+.04;gM=AC.createGain();gM.gain.setValueAtTime(0,n);gM.gain.linearRampToValueAtTime(1,n+.3);gM.connect(lpM);hM=AC.createGain();hM.gain.value=.5;htV=-1;hM.connect(gM);srcM=[a,b].filter(Boolean).map((x,i)=>{const s=AC.createBufferSource();s.buffer=x;s.loop=true;s.connect(i?hM:gM);s.start(t);return s})}
/* 매 프레임: 지금 화면에 맞는 곡인지 보고 바뀔 때만 손댄다. 손을 떼거나 카드를 고르는 동안은 먹먹하게 */
function music(){if(!AC||AC.state!=='running')return;const fight=G&&['play','pick','pause','rl','safe'].includes(mode);let k=S.mus?fight?G.boss?G.boss.fin?'boss2':'boss':'a'+bgN():'menu':'';
 if(k&&!LOOP[k]){if(fight&&!G.boss)need(k,1);k=nowM&&(nowM!=='menu'||!fight)?nowM:fight?Object.keys(LOOP).find(x=>x!=='menu')||nowM:nowM}if(k!==nowM&&(!k||LOOP[k]))playM(k);
 if(fight&&hM){const h=G.boss?1:Math.min(1,.45+.55*(G.kind==='ch'?G.w/G.max:Math.min(1,G.t/70))+Math.min(.3,num(G.cb)/150));if(Math.abs(h-htV)>.04){htV=h;hM.gain.setTargetAtTime(h,AC.currentTime,.5)}}
 const f=!fight?16000:mode!=='play'?750:G.ts<.5?1400:16000;if(f!==lpV){lpV=f;lpM.frequency.setTargetAtTime(f,AC.currentTime,.07)}}
document.addEventListener('visibilitychange',()=>{if(AC)document.hidden?AC.suspend().catch(()=>{}):AC.resume().catch(()=>{})});
