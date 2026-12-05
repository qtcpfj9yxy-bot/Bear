
(() => {
    "use strict";

    let root;
    let current = -1;
    let done = null;
    let raf = null;
    let cleanup = null;
    let resetLetter = null;
    let wishRenderer = null;

    const audio = new Audio();
    audio.preload = "metadata";

    const $ = selector => root.querySelector(selector);

    const bear = `
        <svg viewBox="0 0 80 80">
            <path d="M12 29 A12 12 0 1 1 29 15
                Q40 11 51 15 A12 12 0 1 1 68 29
                C76 39 77 53 67 63
                C55 76 25 76 13 63
                C3 53 4 39 12 29Z"
                fill="none"
                stroke="#f4dfc2"
                stroke-width="2"/>
            <circle cx="30" cy="40" r="2" fill="#f4dfc2"/>
            <circle cx="50" cy="40" r="2" fill="#f4dfc2"/>
        </svg>
    `;

    /* =========================================
       INITIALIZE ALL THREE STARS
       ========================================= */

    function init() {

        if (root) return;

        root = document.createElement("div");

        root.id = "star-experience";
        root.hidden = true;

        root.innerHTML = `
            <button class="star-return"
                aria-label="Return to galaxy">←</button>

            <section class="star-page music-page" hidden>
                <div class="vm-glow"></div><div class="vm-stars"></div>
                <div class="vm-library"><div class="star-eyebrow">ARCHIVE / MUSIC</div><h2>The record collection.</h2><p class="vm-hint">Pick a record to explore.</p><div class="vm-stack"></div></div>
                <div class="vm-player" hidden><button class="vm-back">← Collection</button><div class="vm-assembly"><div class="vm-disc"><div class="vm-label"></div></div><div class="vm-cover"></div></div><div class="vm-song"><div><h2></h2><p></p></div><button class="vm-fav" aria-label="Favorite">♡</button></div><input class="vm-seek" type="range" min="0" max="1000" value="0" aria-label="Seek"><div class="vm-times"><span>0:00</span><span>−:−</span></div><div class="vm-controls"><button class="vm-shuffle" aria-label="Shuffle">⤨</button><button class="vm-prev" aria-label="Previous">Ⅰ◀</button><button class="vm-play" aria-label="Play">▶</button><button class="vm-next" aria-label="Next">▶Ⅰ</button><button class="vm-repeat" aria-label="Repeat">↻</button></div><div class="vm-error" role="status"></div></div>
            </section>

            <section class="star-page wish-page" hidden>
<div class="wish-sky"></div><h2 class="wish-heading">Draw your star.</h2><canvas class="wish-canvas" width="600" height="600" aria-label="Draw your star"></canvas>
<div class="wish-tools"><div class="wish-colors"></div><input class="wish-width" type="range" min="2" max="12" value="4" aria-label="Brush width"><div><button class="wish-undo">Undo</button><button class="wish-clear">Clear</button><button class="wish-next">Continue</button></div><p class="wish-status"></p></div>
<div class="wish-form" hidden><textarea class="wish-text" maxlength="1000" placeholder="Make a wish..."></textarea><p>Your drawing and wish will remain visible in this galaxy until the page is refreshed.</p><button class="wish-back">Back</button><button class="wish-launch">Launch your star</button><p class="wish-form-status"></p></div><div class="scenery-error" hidden></div></section>

            <section class="star-page letter-page" hidden>

                <div class="letter-stage">

                    <div class="letter-object">

                        <div class="sheet">

                            <div class="panel middle">

                                <div class="face">

                                    <p>
                                        I’m right wherever you are,
                                        here to love you, support you,
                                        or even to just give you a kiss
                                        and tell you everything’s alright.
                                        You’re loved. Especially by me :3 hehe
                                    </p>

                                </div>

                            </div>

                            <div class="panel lower">

                                <div class="face">

                                    <p>
                                        Whenever the world feels too big
                                        for you to handle, reach out to me
                                        and I will always answer.
                                    </p>

                                    <p class="letter-signature">
                                        I love you bear &lt;3
                                    </p>

                                </div>

                                <div class="face reverse"></div>

                            </div>

                            <div class="panel upper">

                                <div class="face">

                                    <div class="letter-date">
                                        07.12.2026
                                    </div>

                                    <p class="letter-opening">
                                        Happy 19th birthday sayang &lt;3,
                                    </p>

                                    <p>
                                        You’ve come such a long way and
                                        i’m so proud of you, for the
                                        smallest, biggest things you’ve
                                        achieved, you’ve done so so much.
                                        You’re the best thing to ever happen
                                        to me, so please keep on living
                                        your life to the fullest.
                                    </p>

                                </div>

                                <div class="face reverse"
                                    role="button"
                                    tabindex="0"
                                    aria-label="Unfold letter">

                                    ${bear}

                                    <i>For you, always.</i>

                                </div>

                            </div>

                        </div>

                    </div>

                </div>

            </section>
        `;

        document.body.appendChild(root);

        $(".star-return").onclick = () => {window.archiveSound?.("return");close();};

        setupMusic();
        setupLetter();

        document.addEventListener("keydown", e => {

            if (e.key === "Escape" && !root.hidden) {
                close();
            }
        });
    }

    /* =========================================
       STAR 001 — MUSIC PLAYER
       ========================================= */

    function setupMusic() {
        const tracks = [
            ['Sun Shower','The Poles','sun-shower','#d3a56c'],
            ['Honesty Man','Anri','honest-man','#789ac7'],
            ['Missing You','Naoko Gushima','missing-you','#b97c8e'],
            ['Rainy Tapestry','Lamp','rainy-tapestry','#7ca896'],
            ['Lift','Radiohead','lift','#a8b9c7'],
            ['MISS ME','keshi','miss-me','#a18ac7'],
            ['Rodrick Rules','Malcolm Todd','rodrick-rules','#c1ae95'],
            ['Up in Flame','Chase','up-in-flame','#c27c65'],
            ['Signal Fire','Snow Patrol','signal-fire','#8598bc'],
            ['Fallingforyou','The 1975','fallingforyou','#b9b9b9']
        ];
        const page = $('.music-page'), stack = $('.vm-stack'), player = $('.vm-player'), library = $('.vm-library');
        let selected=-1, playing=-1, shuffle=false, request=0;
        const favorites=new Set();
        const seek = $('.vm-seek');
        let scrubbing=false, seekGuard=0;
        const path=(i,folder,ext)=>`assets/music/${folder}/${tracks[i][2]}.${ext}`;
        function cover(i, target) {
            target.replaceChildren(); target.style.background=tracks[i][3];
            const fallback=document.createElement('span'); fallback.textContent=tracks[i][0]; target.append(fallback);
            const img=new Image(); img.alt=tracks[i][0]; img.onload=()=>{img.hidden=false;}; img.onerror=()=>{img.hidden=true;}; img.hidden=true; img.src=path(i,'covers','jpg'); target.append(img);
            return img;
        }
        for(let i=0;i<120;i++){const star=document.createElement('i'); star.style.cssText=`left:${i*37.31%100}%;top:${i*23.71%100}%;opacity:${.15+i%5*.15};width:${i%9===0?2:1}px;height:${i%9===0?2:1}px`; $('.vm-stars').append(star);}
        tracks.forEach((t,i)=>{const button=document.createElement('button'); button.className='vm-sleeve'; button.style.setProperty('--i',i); button.setAttribute('aria-label',t[0]); const sleeveImg=cover(i,button); sleeveImg.addEventListener("load",()=>{hue(sleeveImg,i);}); const title=document.createElement('b'); title.textContent=t[0]; button.append(title); button.onclick=()=>{window.archiveSound?.("album");if(selected===i){if(playing===i&&!audio.paused){library.hidden=true;player.hidden=false;page.classList.add('vm-active');page.classList.remove('vm-preview');update();}else start(i);return;} selected=i; page.classList.add("vm-preview"); page.style.setProperty("--vm-hue",albumHues.get(i)||t[3]); if(sleeveImg.complete&&sleeveImg.naturalWidth)hue(sleeveImg,i); [...stack.children].forEach((el,j)=>el.classList.toggle('selected',i===j)); $('.vm-hint').textContent='Tap the selected cover again to play.';}; stack.append(button);});
        const albumHues = new Map();
        function hue(img,i){
            try {
                const c=document.createElement('canvas'); c.width=c.height=64;
                const ctx=c.getContext('2d'); ctx.drawImage(img,0,0,64,64);
                const data=ctx.getImageData(0,0,64,64).data;
                const bins=Array.from({length:24},()=>[0,0,0,0]);
                let neutral=[0,0,0,0];
                for(let j=0;j<data.length;j+=4){
                    const r=data[j],g=data[j+1],b=data[j+2],hi=Math.max(r,g,b),lo=Math.min(r,g,b),d=hi-lo;
                    if(data[j+3]<128)continue;
                    if(hi<35||d<18||d/hi<.13){if(hi>=35&&hi<240){neutral[0]++;neutral[1]+=r;neutral[2]+=g;neutral[3]+=b;}continue;}
                    let h=hi===r?(g-b)/d:hi===g?2+(b-r)/d:4+(r-g)/d;
                    h=(h+6)%6; const v=bins[Math.floor(h*4)%24],w=.5+d/255;
                    v[0]+=w;v[1]+=r*w;v[2]+=g*w;v[3]+=b*w;
                }
                const v=bins.sort((a,b)=>b[0]-a[0])[0]; const best=v[0]?v:neutral;
                if(!best[0])return;
                let rgb=best.slice(1).map(n=>n/best[0]);
                const scale=Math.max(1,155/Math.max(...rgb,1));
                const color=`rgb(${rgb.map(n=>Math.min(255,Math.round(n*scale))).join(',')})`;
                albumHues.set(i,color);
                if(library.hidden?playing===i:selected===i)page.style.setProperty('--vm-hue',color);
            }catch{}
        }
        function start(i){scrubbing=false;seekGuard=0;playing=i;selected=i;const token=++request;page.style.setProperty('--vm-hue',albumHues.get(i)||tracks[i][3]);library.hidden=true;player.hidden=false;page.classList.remove('vm-preview');page.classList.add('vm-active');page.classList.remove('vm-playing');const img=cover(i,$('.vm-cover'));img.addEventListener('load',()=>hue(img,i));if(img.complete&&img.naturalWidth)hue(img,i);$('.vm-song h2').textContent=tracks[i][0];$('.vm-song p').textContent=tracks[i][1];$('.vm-fav').textContent=favorites.has(i)?'♥':'♡';$('.vm-error').textContent='';audio.src=path(i,'audio','mp3');audio.play().catch(()=>{if(token===request)$('.vm-error').textContent='Audio unavailable. Add '+path(i,'audio','mp3');});update();}
        function time(n){return Number.isFinite(n)?Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0'):'−:−';}
        function update(){page.classList.toggle('vm-playing',!audio.paused);$('.vm-play').textContent=audio.paused?'▶':'Ⅱ';$('.vm-play').setAttribute('aria-label',audio.paused?'Play':'Pause');if(!scrubbing) $('.vm-times span:first-child').textContent=time(audio.currentTime);$('.vm-times span:last-child').textContent=time(audio.duration);if(!scrubbing) seek.value=Number.isFinite(audio.duration)&&audio.duration>0?audio.currentTime/audio.duration*1000:0;}
        function step(d){if(playing<0)return;start(shuffle?(playing+1+Math.floor(Math.random()*(tracks.length-1)))%tracks.length:(playing+d+tracks.length)%tracks.length);}
        $('.vm-back').onclick=()=>{player.hidden=true;library.hidden=false;page.classList.remove('vm-active','vm-playing','vm-preview');selected=-1;[...stack.children].forEach(el=>el.classList.remove('selected'));$('.vm-hint').textContent='Pick a record to explore.';};
        $('.vm-play').onclick=()=>{if(audio.paused)audio.play().catch(()=>{$('.vm-error').textContent='Audio unavailable.';});else audio.pause();};
        $('.vm-prev').onclick=()=>step(-1);$('.vm-next').onclick=()=>step(1);$('.vm-shuffle').onclick=e=>{shuffle=!shuffle;e.currentTarget.classList.toggle('on',shuffle);};$('.vm-repeat').onclick=e=>{audio.loop=!audio.loop;e.currentTarget.classList.toggle('on',audio.loop);};$('.vm-fav').onclick=()=>{if(favorites.has(playing))favorites.delete(playing);else favorites.add(playing);$('.vm-fav').textContent=favorites.has(playing)?'♥':'♡';};seek.style.touchAction='none';
        function previewSeek(){if(!Number.isFinite(audio.duration)||audio.duration<=0)return;$('.vm-times span:first-child').textContent=time(Number(seek.value)/1000*audio.duration);}
        function commitSeek(){if(!scrubbing)return;const fraction=Number(seek.value)/1000;scrubbing=false;if(Number.isFinite(audio.duration)&&audio.duration>0){seekGuard=performance.now()+750;audio.currentTime=Math.max(0,Math.min(fraction*audio.duration,audio.duration- Math.min(1,audio.duration/2)));}update();}
        seek.addEventListener('pointerdown',()=>{scrubbing=true;seekGuard=performance.now()+750;});
        seek.addEventListener('input',()=>{scrubbing=true;previewSeek();});
        seek.addEventListener('change',commitSeek);
        window.addEventListener('pointerup',commitSeek);
        window.addEventListener('pointercancel',()=>{scrubbing=false;update();});
        seek.addEventListener('blur',commitSeek);
        ['play','pause','timeupdate','loadedmetadata'].forEach(e=>audio.addEventListener(e,update));audio.addEventListener('ended',()=>{if(!audio.loop&&!scrubbing&&performance.now()>=seekGuard&&audio.ended)step(1);});
    }

    /* =========================================
       STAR 003 — TRIFOLD LETTER
       ========================================= */

    function setupLetter() {
        const obj = $(".letter-object");
        const panels = ['upper','middle','lower'].map(name => obj.querySelector(`.${name} .face:not(.reverse)`).innerHTML);
        obj.classList.add('clean-envelope');
        obj.innerHTML = `<div class="ce-scene"><div class="ce-back"></div><div class="ce-flap"></div><article class="ce-paper">${panels.map((html,i)=>`<section class="ce-panel ce-${i}"><div class="ce-face">${html}</div><div class="ce-reverse"></div></section>`).join('')}</article><div class="ce-front"></div><button class="ce-seal" aria-label="Open envelope">${bear}</button></div>`;
        const style = document.createElement('style');
        style.textContent = `
        #star-experience .clean-envelope {width:min(100%,340px);padding:0;transform-style:flat;}
        .ce-scene {position:relative;--h:200px;--u:200px;--m:200px;--l:200px;--start:max(calc(var(--h) + 85px),calc(50dvh - var(--h)/2));height:calc(var(--start) + var(--h) + 30px);isolation:isolate;}
        .ce-back,.ce-front,.ce-flap {position:absolute;left:0;width:100%;top:var(--start);height:var(--h);border-radius:0;transition:transform .9s ease,opacity .9s ease;}
        .ce-back {background:linear-gradient(145deg,#9b2945,#541022);box-shadow:0 15px 30px #0005;z-index:1;}
        .ce-front {z-index:4;background:linear-gradient(145deg,#a32d49,#651328);clip-path:polygon(0 0,50% 55%,100% 0,100% 100%,0 100%);}
        .ce-flap {z-index:5;height:calc(var(--h)*.6);background:linear-gradient(155deg,#b63c58,#74152e);clip-path:polygon(0 0,100% 0,50% 100%);transform-origin:top center;}
        .ce-seal {position:absolute;z-index:6;left:50%;top:calc(var(--start) + var(--h)*.55);transform:translate(-50%,-50%);width:49px;height:49px;border-radius:50%;border:2px solid #d06b76;background:radial-gradient(circle at 30% 25%,#b84658,#761429);box-shadow:0 3px 7px #30091499;cursor:pointer;transition:opacity .25s;}
        .ce-seal svg {width:30px;height:30px;}
        .ce-paper {visibility:hidden;position:absolute;left:4%;width:92%;height:var(--m);top:calc(var(--start) + 6px);z-index:3;perspective:1500px;transition:transform 1.1s cubic-bezier(.25,.65,.3,1);}
        .ce-panel {position:absolute;inset:0;transform-style:preserve-3d;-webkit-transform-style:preserve-3d;transition:transform 1.25s cubic-bezier(.25,.65,.3,1);}
        .ce-face,.ce-reverse {position:absolute;inset:0;background:linear-gradient(120deg,#fff3db,#e9d5b6);backface-visibility:hidden;-webkit-backface-visibility:hidden;box-shadow:inset 0 0 15px #a77a5325;}
        .ce-face {box-sizing:border-box;padding:14px 16px;color:#593e35;font:14px/1.5 Georgia,serif;overflow:hidden;}
        #star-experience .ce-1 .ce-face, #star-experience .ce-2 .ce-face {display:flex;flex-direction:column;justify-content:center;text-align:left;}
        .ce-face p {margin:0 0 8px;}
        .ce-face p:last-child {margin-bottom:0;}
        .ce-reverse {transform:rotateX(180deg);background:linear-gradient(120deg,#ead7b8,#f5e7cf);}
        .ce-0 {top:calc(-1 * var(--u));bottom:auto;height:var(--u);transform-origin:bottom center;transform:rotateX(-180deg) translateZ(-2px);z-index:3;}
        .ce-1 {z-index:1;height:var(--m);bottom:auto;}
        .ce-2 {top:var(--m);bottom:auto;height:var(--l);transform-origin:top center;transform:rotateX(180deg) translateZ(-1px);z-index:2;}
        .ce-open .ce-seal {opacity:0;pointer-events:none;}
        .ce-open .ce-flap {transform:perspective(1200px) rotateX(180deg);}
        .ce-lift .ce-flap {z-index:0;}
        .ce-open .ce-paper {visibility:visible;}
        .ce-lift .ce-paper {transform:translateY(calc(-1 * var(--h) - 12px));}
        .ce-away .ce-back,.ce-away .ce-front,.ce-away .ce-flap {opacity:0;transform:translateY(180px);transition:opacity .8s,transform .8s;}
        .ce-away .ce-flap {transform:translateY(180px) perspective(1200px) rotateX(180deg);}
        .ce-away .ce-paper {z-index:7;transform:translateY(calc(80px + var(--u) - var(--start) - 6px));}
        .ce-away .ce-scene {height:calc(112px + var(--u) + var(--m) + var(--l));}
        .ce-upper .ce-0,.ce-lower .ce-2 {transform:rotateX(0);}
        .ce-upper .ce-0 .ce-face,.ce-lower .ce-2 .ce-face {box-shadow:inset 0 1px #b99b7033;}
        .ce-measure .ce-face {position:relative;inset:auto;height:auto;min-height:0;}
        #star-experience .ce-measure .ce-1 .ce-face, #star-experience .ce-measure .ce-2 .ce-face {display:block;}
        @media(prefers-reduced-motion:reduce){.clean-envelope *{transition:none!important;animation:none!important;}}
        `;
        root.appendChild(style);
        const seal = obj.querySelector('.ce-seal');
        const scene = obj.querySelector('.ce-scene');
        const measure = () => {
            obj.classList.add('ce-measure');
            const heights = [...obj.querySelectorAll('.ce-face')].map(face => Math.ceil(face.offsetHeight));
            obj.classList.remove('ce-measure');
            if (!heights.every(h => h > 0)) return;
            const panelHeight = Math.max(...heights, 150) + 8;
            ['--u','--m','--l'].forEach(key=>scene.style.setProperty(key, panelHeight+'px'));
            scene.style.setProperty('--h', (panelHeight+12)+'px');
        };
        let timers=[];
        resetLetter=()=>{timers.forEach(clearTimeout);timers=[];obj.classList.remove('ce-open','ce-lift','ce-away','ce-upper','ce-lower');seal.disabled=false;measure();};
        seal.onclick=()=>{if(seal.disabled)return;seal.disabled=true;window.archiveSound?.("seal");obj.classList.add('ce-open');if(matchMedia('(prefers-reduced-motion: reduce)').matches){obj.classList.add('ce-lift','ce-away','ce-upper','ce-lower');return;}[[950,'ce-lift'],[2150,'ce-away'],[3350,'ce-upper'],[4700,'ce-lower']].forEach(([ms,c])=>timers.push(setTimeout(()=>{obj.classList.add(c);if(c!=="ce-away")window.archiveSound?.("paper");},ms)));};
    }

    /* =========================================
       STAR 002 — CHRISTMAS LAKESIDE
       OPTIMIZED FOR MOBILE
       ========================================= */

    function lakeside() {
        const page = $('.wish-page'), canvas = $('.wish-canvas'), ctx = canvas.getContext('2d');
        const tools = $('.wish-tools'), form = $('.wish-form'), heading = $('.wish-heading');
        let strokes=[], active=null, color='#e5edff', width=4, launching=false, animation=null;
        const paint=()=>{ctx.clearRect(0,0,600,600); for(const s of strokes){ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=s.color;ctx.shadowColor=s.color;ctx.shadowBlur=18;ctx.lineWidth=s.width;ctx.beginPath();ctx.moveTo(...s.points[0]);for(const p of s.points)ctx.lineTo(...p);if(s.points.length===1)ctx.lineTo(s.points[0][0]+.1,s.points[0][1]);ctx.stroke();ctx.shadowBlur=0;}};
        const point=e=>{const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*600/r.width,(e.clientY-r.top)*600/r.height];};
        canvas.onpointerdown=e=>{if(tools.hidden||launching)return;e.preventDefault();canvas.setPointerCapture(e.pointerId);active={color,width:width*2,points:[point(e)]};strokes.push(active);window.archiveSound?.("draw");paint();};
        canvas.onpointermove=e=>{if(active){active.points.push(point(e));window.archiveSound?.("draw");paint();}};
        canvas.onpointerup=canvas.onpointercancel=()=>active=null;
        $('.wish-colors').replaceChildren();for(const c of ['#e5edff','#f6b7d6','#ffe894','#b9eac6','#b9b0ff','#9be5ff']){const b=document.createElement('button');b.type='button';b.style.background=c;b.style.boxShadow=`0 0 12px ${c}`;b.setAttribute('aria-label',c);b.onclick=()=>{color=c;for(const x of b.parentNode.children)x.classList.toggle('selected',x===b);};b.classList.toggle('selected',c===color);$('.wish-colors').append(b);}
        $('.wish-width').oninput=e=>width=+e.target.value;
        $('.wish-clear').onclick=()=>{strokes=[];paint();};$('.wish-undo').onclick=()=>{strokes.pop();paint();};
        $('.wish-next').onclick=()=>{if(!strokes.length){$('.wish-status').textContent='Draw something first.';return;}$('.wish-status').textContent='';tools.hidden=true;form.hidden=false;heading.textContent='Launch your star.';};
        $('.wish-back').onclick=()=>{form.hidden=true;tools.hidden=false;heading.textContent='Draw your star.';};
        $('.wish-launch').onclick = () => {
            if (launching) return;
            const bridge = wishRenderer || window.archiveWishRenderer;
            const scene = bridge?.scene;
            if (!scene?.isConnected || typeof bridge.add !== 'function') {
                $('.wish-form-status').textContent = 'Galaxy not ready. Check that bouquet.js is updated.'; return;
            }
            const item = {id: Date.now().toString(36), image: canvas.toDataURL('image/png'), wish: $('.wish-text').value.trim()};
            launching = true;
            window.archiveSound?.("launch");
            const r = canvas.getBoundingClientRect();
            const ghost = document.createElement('img'); ghost.src = item.image;
            ghost.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;z-index:2147483647;pointer-events:none;object-fit:contain;`;
            document.body.append(ghost);
            close();
            const sprite = bridge.add(item);
            const start = performance.now();
            function fly(now) {
                if (!sprite.button.isConnected) { ghost.remove(); return; }
                const dest = sprite.button.getBoundingClientRect();
                const p = Math.min(1,(now-start)/2300), q = 1-Math.pow(1-p,3);
                const dx = dest.left+dest.width/2-r.left-r.width/2, dy = dest.top+dest.height/2-r.top-r.height/2;
                ghost.style.transform = `translate(${dx*q}px,${dy*q}px) scale(${1+(dest.width/r.width-1)*q})`;
                if (p < 1) requestAnimationFrame(fly);
                else { ghost.remove(); sprite.finish(); }
            }
            requestAnimationFrame(fly);
        };
        tools.hidden=false;form.hidden=true;heading.textContent='Draw your star.';heading.style.opacity='';$('.star-return').style.opacity='';$('.wish-text').value='';$('.wish-status').textContent='';$('.wish-form-status').textContent='';paint();
        cleanup=()=>{active=null;$('.star-return').style.opacity='';};
    }
    function close() {

        if (raf !== null) {

            cancelAnimationFrame(raf);

            raf = null;
        }

        if (cleanup) {

            cleanup();

            cleanup = null;
        }

        current = -1;

        root.hidden = true;

        const callback = done;

        done = null;

        if (typeof callback === "function") {

            callback();
        }
    }

    /* =========================================
       OPEN STAR
       ========================================= */

    window.openStarExperience = (
        index,
        onClose,
        renderer
    ) => {

        init();

        if (!root.hidden) return;

        if (![0, 1, 2].includes(index)) {

            if (typeof onClose === "function") {

                onClose();
            }

            return;
        }

        current = index;
        done = onClose;
        wishRenderer = renderer || window.archiveWishRenderer || null;

        root.querySelectorAll(".star-page")
            .forEach((page, i) => {

                page.hidden = i !== index;
            });

        root.hidden = false;

        if (index === 1) {

            const error = $(".scenery-error");

            error.hidden = true;

            try {

                lakeside();

            } catch (err) {

                console.error(
                    "Scenery error:",
                    err
                );

                error.textContent =
                    "Unable to render scenery. " +
                    "Return to the galaxy and try again.";

                error.hidden = false;
            }
        }

        if (index === 2) {

            if (resetLetter) resetLetter();

            const obj = $(".letter-object");

            obj.style.animation = "none";

            void obj.offsetWidth;

            obj.style.animation = "";
        }
    };

})();