/* ARCHIVE original sound effects */
(() => {
let ac, master, lastDraw=0, key=0;
function unlock(){try{if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();master=ac.createGain();master.gain.value=.5;master.connect(ac.destination);}if(ac.state!=='running')ac.resume().catch(()=>{});}catch(e){}}
['pointerdown','touchend','keydown','click'].forEach(e=>document.addEventListener(e,unlock,{passive:true,capture:true}));

window.archiveSound=function(name){try{if(!ac||ac.state!=='running')return;const t=ac.currentTime;
function tone(f,e,d,v=.08,type='sine',delay=0){const o=ac.createOscillator(),g=ac.createGain(),s=t+delay;o.type=type;o.frequency.setValueAtTime(f,s);o.frequency.exponentialRampToValueAtTime(e,s+d);g.gain.setValueAtTime(.0001,s);g.gain.linearRampToValueAtTime(v,s+Math.min(.035,d/4));g.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(g);g.connect(master);o.start(s);o.stop(s+d);}
function noise(d,v,f,e,delay=0){const b=ac.createBuffer(1,Math.ceil(ac.sampleRate*d),ac.sampleRate),a=b.getChannelData(0);for(let j=0;j<a.length;j++)a[j]=Math.random()*2-1;const o=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain(),s=t+delay;o.buffer=b;q.type='bandpass';q.Q.value=.7;q.frequency.setValueAtTime(f,s);q.frequency.exponentialRampToValueAtTime(e,s+d);g.gain.setValueAtTime(.0001,s);g.gain.linearRampToValueAtTime(v,s+d*.15);g.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(q);q.connect(g);g.connect(master);o.start(s);}
switch(name){
case 'boot':[130,195,260,390].forEach((f,j)=>tone(f,f,.35,.055,'triangle',j*.15));break;
case 'typing':{const f=1050+(key++%4)*150;tone(f,f,.035,.035);tone(2100,1800,.025,.01);break;}
case 'message':tone(880,880,.15,.055);tone(1175,1175,.22,.035,'sine',.075);break;
case 'sent':noise(.16,.09,650,2400);tone(450,820,.13,.025,'sine');break;
case 'unlock':[523,659,784,1047].forEach((f,j)=>tone(f,f,.65,.045,'sine',j*.09));break;
case 'crash':for(let j=0;j<18;j++){noise(.038,.12,700+Math.random()*4200,200+Math.random()*900,j*.045);tone(100+Math.random()*700,50+Math.random()*100,.034,.065,'square',j*.045);}noise(.18,.22,4500,150,.81);tone(90,24,.8,.15,'sine',.81);break;
case 'galaxy':noise(2.4,.09,180,3500);[130,195,261,392,523].forEach((f,j)=>tone(f,f,2.2,.035,'sine',j*.12));break;
case 'enter':noise(1.3,.16,350,4500);tone(110,440,1.3,.06);break;
case 'return':noise(1.3,.13,4500,250);tone(440,110,1.3,.045);break;
case 'album':noise(.35,.15,900,300);noise(.22,.07,1600,600,.25);break;
case 'draw':if(t-lastDraw<.35)return;lastDraw=t;[1300,1800,2400].forEach((f,j)=>tone(f,f*.98,.22,.025,'sine',j*.07));break;
case 'launch':[392,523,659,784,1047,1568].forEach((f,j)=>tone(f,f,1.1,.045,'sine',j*.15));noise(1.8,.04,500,5000);break;
case 'seal':noise(.07,.23,2400,500);tone(220,65,.1,.06,'triangle');noise(.12,.07,1800,700,.08);break;
case 'paper':noise(.65,.13,1300,500);noise(.5,.1,2400,800,.4);noise(.35,.09,1800,400,.9);break;
}}catch(e){console.warn('ARCHIVE sound:',e);}};
})();


const chat = document.getElementById('chat-screen'), messages = document.getElementById('chat-messages'), form = document.getElementById('chat-form'), input = document.getElementById('chat-input');
const sleep = ms => new Promise(r=>setTimeout(r,ms));
let stage=0,busy=false,finished=false;
const key='How lucky I am that you found me.';
function sound(name){window.archiveSound?.(name);}
function scroll(){messages.scrollTop=messages.scrollHeight;}
function add(text,who='bot'){const el=document.createElement('div');el.className='message '+who;el.textContent=text;messages.append(el);scroll();if(who==='bot')sound('message');if(who==='user')sound('sent');return el;}
async function reply(text){const dots=add('','typing');dots.innerHTML='<i></i><i></i><i></i>';await sleep(Math.min(1900,650+text.length*18));dots.remove();add(text);}
function lock(v){busy=v;form.querySelector('button').disabled=v;}
function attachment(){if(document.querySelector('.gift-file'))return;const b=document.createElement('button');b.className='gift-file';b.innerHTML='<span class="file-icon">▤</span><span><strong>something_for_you.zip</strong><small>Protected file · Tap to open</small></span>';b.onclick=()=>{if(!busy&&!finished)showCipher();};messages.append(b);sound('message');scroll();}
let identityQuestions=0, extraChats=0;
async function respond(text){
 const s=text.toLowerCase().replace(/[’‘]/g,"'");
 const tired=/tired|sleepy|exhaust|rough|stress|bad|awful|terrible|sad/.test(s);
 const good=/\b(good|great|nice|fun|amazing|okay|fine|alright)\b/.test(s);
 if(/who (are|r) (you|u)|who.s this|who is this|who dis|your name|ur name/.test(s)){
  await reply(['just someone passing by :)','a little mystery never hurt','u can call me a random number for now'][Math.min(identityQuestions++,2)]);
  await reply(['did i catch u at a bad time?','how was ur day though?','did u get any time to relax?','what did u get up to today?','anything ure looking forward to?','any birthday plans?','wanna see something?'][Math.min(stage,6)]);return;
 }
 if(stage===0){stage++;await reply(tired?'ahh, won’t keep u up too long': 'ahh good, caught u at the right time');await reply('how was ur day?');}
 else if(stage===1){stage++;await reply(tired?'ahh, sounds like a long day':good?'aw, glad to hear that':'mm, i see');await reply('did u get any time to relax at least?');}
 else if(stage===2){stage++;await reply(/no|not really|busy/.test(s)?'hope u get a little time to urself soon':'that sounds nice actually');await reply('what did u get up to today?');}
 else if(stage===3){stage++;await reply(/work|study|class|school/.test(s)?'sounds like u had quite a bit going on':/nothing|sleep|rest/.test(s)?'sometimes those are the nicest days':'ahh okay okay');await reply('anything ure looking forward to this week?');}
 else if(stage===4){stage++;await reply(/nothing|nope|not really|idk/.test(s)?'fair enough, no need to have everything planned out':'hope it goes well for u :)');await reply('any plans for ur birthday?');}
 else if(stage===5){stage++;await reply(/nothing|nope|not really|^no$/.test(s)?'a quiet birthday sounds nice too':'hope u have a lovely time');await reply('oh btw, happy birthday :)');await reply('wanna see something?');}
 else if(stage===6){if(/^(no|not now|later|wait)\b/.test(s)&&extraChats++<2){await reply('no rush at all');await reply('just tell me when ure ready');return;}stage++;await reply('made a little something for u');attachment();await reply('there’s a little puzzle first, have fun figuring it out :)');}
 else{await reply(/hint|help|cipher|code|password/.test(s)?'try shifting the letters back by three':/thank|thanks|cute/.test(s)?'hope it makes ur day a little nicer :)':/what|file|open/.test(s)?'tap the file whenever ure ready':'no rush, take ur time');}
}
form.addEventListener('submit',async e=>{e.preventDefault();const text=input.value.trim();if(!text||busy||finished)return;input.value='';add(text,'user');lock(true);try{await respond(text);}finally{if(!finished)lock(false);}});
function showCipher(){if(document.querySelector('.gift-modal'))return;const modal=document.createElement('div');modal.className='gift-modal';modal.innerHTML=`<section><button class="gift-close" aria-label="Close">×</button><div class="gift-lock" style="font-family: Apple Color Emoji, sans-serif; font-size:42px">📄</div><h2>Protected file</h2><p>Decode the message to open your gift.</p><div class="gift-code">KRZ OXFNB L DP WKDW BRX IRXQG PH</div><p>Caesar cipher · Key: 03</p><form><input aria-label="Decoded message" placeholder="Enter decoded message" autocomplete="off" autocorrect="off"><button type="submit">Open file</button><small aria-live="polite"></small></form></section>`;document.body.append(modal);modal.querySelector('.gift-close').onclick=()=>modal.remove();let tries=0;modal.querySelector('form').onsubmit=async e=>{e.preventDefault();const norm=s=>s.toLowerCase().replace(/[^a-z]/g,'');if(norm(modal.querySelector('input').value)!==norm(key)){modal.querySelector('small').textContent=++tries===1?'not quite, try again :)':tries===2?'shift each letter three places backward':'KRZ becomes HOW. OXFNB becomes LUCKY.';return;}if(finished)return;finished=true;lock(true);modal.remove();sound('unlock');await reply('there u go :)');await snowfall();};}
async function snowfall(){
 const c=document.createElement('canvas');c.className='gift-snow';document.body.append(c);
 const ctx=c.getContext('2d');if(!ctx){c.remove();chat.hidden=true;window.startGalaxyPreview?.();return;}
 let w,h,dpr;const resize=()=>{w=innerWidth;h=innerHeight;dpr=Math.min(devicePixelRatio||1,2);c.width=w*dpr;c.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);};resize();window.addEventListener('resize',resize);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const smooth=(a,b,t)=>{const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x);};
 const flakes=Array.from({length:Math.min(1800,Math.max(550,Math.floor(w*h/650)))},()=>({x:Math.random(),y:-Math.random()*.7,v:.10+Math.random()*.16,r:5+Math.random()*8,p:Math.random()*6.28,depth:Math.random(),ch:['*','·','+','.'][Math.floor(Math.random()*4)],born:Math.random()*5}));
 const start=performance.now();let launched=false;
 await new Promise(resolve=>{function frame(now){const t=(now-start)/1000*(reduced?8:1);const cover=smooth(4,7.5,t),dark=smooth(7.5,10,t),reveal=smooth(10,13,t);ctx.clearRect(0,0,w,h);
 const base=Math.round(255-248*dark);ctx.fillStyle=`rgba(${base},${base},${Math.round(255-239*dark)},${cover})`;ctx.fillRect(0,0,w,h);
 const bank=smooth(2,7.5,t);if(t<7.5){ctx.fillStyle='rgba(255,255,255,.94)';ctx.beginPath();ctx.moveTo(0,h);for(let x=0;x<=w+12;x+=12)ctx.lineTo(x,h-bank*h+Math.sin(x/48)*5*bank);ctx.lineTo(w,h);ctx.fill();}
 ctx.textAlign='center';ctx.textBaseline='middle';for(const f of flakes){if(t<f.born)continue;const age=Math.min(t,7.5)-f.born;const x=f.x*w+Math.sin(age*.65+f.p)*12;const y=((f.y+age*f.v)%1.12)*h;const yy=y<0?y+h*1.12:y;const drift=Math.max(0,t-7.5)*f.depth*2;const alpha=smooth(f.born,f.born+.7,t)*(.35+f.depth*.55)*(1-reveal);const shade=Math.round(160+95*dark);ctx.fillStyle=`rgba(${shade},${Math.min(255,shade+12)},${Math.min(255,shade+25)},${alpha})`;ctx.font=`${f.r*(1-dark)+5*dark}px monospace`;ctx.fillText(f.ch,x,yy+drift);}
 if(t>=8&&!launched){launched=true;chat.hidden=true;window.startGalaxyPreview?.();}c.style.opacity=String(1-reveal);if(t<13)requestAnimationFrame(frame);else resolve();}requestAnimationFrame(frame);});window.removeEventListener('resize',resize);c.remove();
}
const params=new URLSearchParams(location.search);document.getElementById('install-screen').hidden=true;document.getElementById('terminal').hidden=true;if(!params.has('galaxy')){chat.hidden=false;messages.innerHTML='<div class="chat-date">iMessage<br>Today</div>';if(params.has('snow')||params.has('crash')||params.has('bouquet')){finished=true;lock(true);snowfall();}else if(params.has('cipher')){attachment();showCipher();}else{lock(true);reply('hey, ure up?').finally(()=>lock(false));}}