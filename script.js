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



const chat=document.getElementById('chat-screen'), messages=document.getElementById('chat-messages'), form=document.getElementById('chat-form');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let finished=false, stopped=false;
const sound=n=>window.archiveSound?.(n);

function scroll(){messages.scrollTop=messages.scrollHeight;}
function add(text,who='bot'){const e=document.createElement('div');e.className='message '+who;e.textContent=text;messages.append(e);scroll();if(who==='bot')sound('message');if(who==='user')sound('sent');return e;}
async function say(...lines){for(const text of lines){const d=add('','typing');d.innerHTML='<i></i><i></i><i></i>';await sleep(Math.min(1800,550+text.length*17));d.remove();add(text);await sleep(160);}}
function choose(options){form.hidden=false;form.classList.add('choice-mode');form.replaceChildren();return new Promise(resolve=>{let picked=false;for(const [i,text] of options.entries()){const b=document.createElement('button');b.type='button';b.className='choice';b.textContent=text;b.onclick=()=>{if(picked)return;picked=true;form.hidden=true;form.classList.remove('choice-mode');form.replaceChildren();add(text,'user');resolve(i)};form.append(b)}requestAnimationFrame(scroll)}); }
async function exchange(options,replies){const i=await choose(options);if(replies[i])await say(replies[i]);return i;}
function shutdown(){stopped=true;document.querySelectorAll('audio,video').forEach(a=>a.pause());const black=document.createElement('div');black.style.cssText='position:fixed;inset:0;background:black;z-index:2147483647';document.body.append(black);}
async function attachment(){const b=document.createElement('button');b.className='gift-file';b.type='button';b.innerHTML='<span class="file-icon">📄</span><span><strong>4U4U</strong><small>Protected file · Tap to open</small></span>';const tapped=new Promise(r=>{b.onclick=()=>{b.disabled=true;r()}});messages.append(b);sound('message');scroll();await say('good luck btw :)');await tapped;}
function passwordPanel(initial=false){return new Promise(resolve=>{const overlay=document.createElement('div');overlay.className='ascii-lock';overlay.innerHTML=`<section><pre aria-hidden="true">   .------.
   | .--. |
   | |  | |
 .-+------+-.
 |   [##]   |
 '----------'</pre><div class="ascii-label">4U4U // ENCRYPTED</div><p>ACCESS KEY REQUIRED</p><form><label for="gift-key">PASSWORD &gt;</label><input id="gift-key" autocomplete="off" autocapitalize="characters" spellcheck="false" required><button type="submit">[ UNLOCK ]</button></form>${initial?'<button type="button" class="ask-hint">[ ASK R FOR A HINT ]</button>':''}</section>`;document.body.append(overlay);const f=overlay.querySelector('form'),input=f.querySelector('input');let done=false;function close(v){if(done)return;done=true;overlay.remove();resolve(v)}f.onsubmit=e=>{e.preventDefault();if(input.value.trim())close(input.value.trim())};overlay.querySelector('.ask-hint')?.addEventListener('click',()=>close(null));});}
async function acceptKey(value){if(value===null)return false;if(value.toUpperCase().replace(/\s/g,'')!=='LUCKYTOHAVEYOU')return false;finished=true;sound('unlock');await say('THERE WE GOOO','enjoy ur present :)');await snowfall();return true;}
async function cipher(){await exchange(['WHY IS THERE A PASSWORD','what’s the passworddd','bro i thought this was a present'],['HEHEHE','figure it out :)','IT IS???']);await say("can't make it THAT easy for u",'ever heard of a Caesar cipher?');await exchange(['OH I KNOW THIS','what the hell is a Caesar cipher','can u js give me the password'],['GOOD GOOD','a salad.','HELL NAH GO ASK UR GF FOR IT']);await say('okay okay',"i'll give u a hint.",'OXFNBWRKDYHBRX','3 steps backwards, no spaces :)');await password();}
async function password(){while(!finished){const value=await passwordPanel();if(await acceptKey(value))return;await say('U R D U M B','try againnn');}}
async function run(){await say('Good morning boo <3');while(await choose(['Morningg bby','GOOODMORNINGGG!!1111!!1','gm'])===2){await say('Yaudah gajadi dah.','Ngambek.');await choose(['EH IYA IYA MAAP']);}await say("SOOO how are u feelin'?");if(await choose(['SUUUUUUPER EXCITED',"feelin' like a sweet boy",'Ehh okay ig'])===2){await say('OH GITUUU','FINE! BYE.');await sleep(400);shutdown();return;}await say('as you should :)',"someone's getting old todayyy");await exchange(['SHUT UP IM STILL YOUNG','wiser, not older.',"where's my present tho"],['whatever helps u sleep at night','debatable.','DAMN SABAR DONG']);await say('eh',"today's about u, unfortunately.");await exchange(['AS IT SHOULD BE','everyday is about me wdym','unfortunately???'],['iya iyaaa','gede bgt egonya','salah ketik :)']);await say('i admire how much effort u put into the things u do','and i really hope all that hard work pays off','rooting for u alwaysss :)');await exchange(["THAT'S SO SWEET STOP",'doing my besttt :)',"don't make me emotional this early pls"],['HEHEHE','keep it up thennn','EH MAAF']);await say('ANYWAYYY','ready for ur present or what?');await exchange(['BEEN READY SINCE I WOKE UP','YES YES YES','depends, what did u get me?'],['someone’s impatienttt','OKAY OKAYYY','bukannya buka dulu 😭']);await say('here u gooo');await attachment();const key=await passwordPanel(true);if(await acceptKey(key))return;if(key!==null)await say("U R D U M B","try againnn");await cipher();}
async function snowfall(){
const c=document.createElement('canvas');c.className='gift-snow';c.style.opacity="0";document.body.append(c);const ctx=c.getContext('2d');const launch=()=>{chat.hidden=true;window.startGalaxyPreview?.()};if(!ctx||matchMedia('(prefers-reduced-motion: reduce)').matches){launch();c.remove();return;}
const w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio||1,1.5);c.width=Math.round(w*d);c.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);
const rand=Math.random,clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};const palette=['#ffadc9','#a8cfff','#ffeda5','#c9b5ff','#a9e9ce','#f5c39f'],cosmic=['#635bff','#528fff','#b35bf6','#ee6ed1','#89aeff','#d8afff'];
const cell=Math.max(12,Math.sqrt(w*h/1000)),nx=Math.ceil(w/cell),ny=Math.ceil(h/cell),cw=w/nx,ch=h/ny;
const pile=document.createElement('canvas');pile.width=c.width;pile.height=c.height;const pc=pile.getContext('2d');pc.setTransform(d,0,0,d,0,0);
const ps=[];for(let row=0;row<ny;row++)for(let j=0;j<nx;j++){const k=rand(),outer=k<.18,r=outer?.8+rand()*.65:Math.pow(rand(),.8),a=outer?rand()*6.28:(j%4)*Math.PI/2+r*6+(rand()-.5)*.6;ps.push({x:(j+.5)*cw,y:-ch-rand()*h*.35,tx:(j+.5)*cw,ty:h-(row+.5)*ch,born:1.2+row/ny*1.8+rand()*.3,v:20,rot:rand()*6.28,spin:(rand()-.5)*5,ci:Math.floor(rand()*6),r,a,outer,rest:false,bounce:false})}
const flakes=Array.from({length:70},()=>({x:rand()*w,y:rand()*h,v:35+rand()*50,phase:rand()*6.28}));let settled=0,morph=null,launched=false,last=performance.now(),start=last;
await new Promise(resolve=>{function frame(now){const t=(now-start)/1000,dt=Math.min(.05,(now-last)/1000);last=now;ctx.clearRect(0,0,w,h);ctx.fillStyle='#050611';ctx.fillRect(0,0,w,h);if(morph===null)c.style.opacity=String(ease(t/1.15));
if(morph===null){ctx.globalAlpha=1;ctx.drawImage(pile,0,0,w,h);ctx.font='12px monospace';ctx.fillStyle='#eef4ff';ctx.globalAlpha=1-ease((t-1.3)/1.5);for(const f of flakes){f.y=(f.y+f.v*dt)%h;ctx.fillText('*',f.x+Math.sin(t+f.phase)*8,f.y)}ctx.globalAlpha=1;
for(const p of ps){if(p.rest||t<p.born)continue;p.v=Math.min(1800,p.v+dt*1800);p.y+=p.v*dt;p.rot+=p.spin*dt;if(p.y>=p.ty&&p.v>0){p.y=p.ty;if(!p.bounce){p.v=-Math.min(100,p.v*.12);p.bounce=true}else{p.rest=true;settled++;pc.fillStyle=palette[p.ci];pc.fillRect(p.tx-cw/2-.5,p.ty-ch/2-.5,cw+1,ch+1);continue}}ctx.save();ctx.translate(p.x+Math.sin(t*3+p.rot)*cw*.2,p.y);ctx.rotate(p.rot);ctx.fillStyle=palette[p.ci];ctx.fillRect(-cw*.48,-ch*.48,cw*.96,ch*.96);ctx.restore();}
if(settled===ps.length){morph=now;}}
else{const elapsed=(now-morph)/1000,q=ease((elapsed-.15)/2.8),R=Math.min(w,h)*.43;ctx.textAlign='center';ctx.textBaseline='middle';for(const p of ps){const a=p.a+(1-q)*3.2;const x=p.tx*(1-q)+(w/2+Math.cos(a)*p.r*R)*q,y=p.ty*(1-q)+(h/2+Math.sin(a)*p.r*R*(p.outer?1:.76))*q;const from=palette[p.ci],to=p.outer?'#e1eaff':cosmic[p.ci];ctx.fillStyle='rgb('+[1,3,5].map(i=>Math.round(parseInt(from.slice(i,i+2),16)*(1-q)+parseInt(to.slice(i,i+2),16)*q)).join(',')+')';const size=cell*(1-q)+3*q;ctx.globalAlpha=1-q*.25;ctx.globalAlpha=(1-q)*(1-q*.25);ctx.fillRect(x-size/2,y-size/2,size+1,size+1);ctx.globalAlpha=q*(1-q*.25);ctx.font=(p.outer?8:6)+'px monospace';ctx.fillText(p.outer?'✦':'+',x,y);}ctx.globalAlpha=1;if(elapsed>2.8&&!launched){launched=true;launch();sound('galaxy')}if(launched)c.style.opacity=String(1-ease((elapsed-2.8)/1.4));if(elapsed>4.25){resolve();return;}}
requestAnimationFrame(frame)}requestAnimationFrame(frame)});c.remove();}
const params=new URLSearchParams(location.search);document.getElementById('install-screen').hidden=true;document.getElementById('terminal').hidden=true;form.hidden=true;form.onsubmit=e=>e.preventDefault();if(!params.has('galaxy')){chat.hidden=false;messages.innerHTML='<div class="chat-date">iMessage<br>Today</div>';if(params.has('snow')||params.has('crash')||params.has('bouquet')){finished=true;snowfall()}else if(params.has('cipher')){cipher()}else{run()}}else chat.hidden=true;