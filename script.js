/* ARCHIVE original sound effects */
(() => {
let ac, master, lastDraw=0, key=0;
function unlock(){try{if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();master=ac.createGain();master.gain.value=.5;master.connect(ac.destination);}if(ac.state!=='running')ac.resume().catch(()=>{});}catch(e){}}
['pointerdown','touchend','keydown','click'].forEach(e=>document.addEventListener(e,unlock,{passive:true,capture:true}));

// Approved crash recordings. Use the existing unlocked Web Audio context.
const crashFiles = { glitch: 'assets/sfx/glitch-gentle.wav', finale: 'assets/sfx/reality-breaking.wav' };
const crashBuffers = {};
let glitchRate = 1;
let crashTrack = null, crashNode = null, crashGain = null, crashRequest = 0;
function loadCrashTrack(name) {
    if (!crashBuffers[name]) crashBuffers[name] = fetch(crashFiles[name])
        .then(r => { if (!r.ok) throw new Error('SFX HTTP ' + r.status); return r.arrayBuffer(); })
        .then(b => ac.decodeAudioData(b))
        .catch(e => { delete crashBuffers[name]; throw e; });
    return crashBuffers[name];
}
function stopCrashTrack() {
    crashRequest++;
    if (crashNode && ac) {
        const now = ac.currentTime;
        crashGain.gain.cancelScheduledValues(now);
        crashGain.gain.setTargetAtTime(0, now, .035);
        try { crashNode.stop(now + .18); } catch (_) {}
    }
    crashNode = null; crashGain = null;
}
async function playCrashTrack() {
    if (!ac || ac.state !== 'running' || !crashTrack || crashNode) return;
    const name = crashTrack, request = ++crashRequest;
    try {
        const buffer = await loadCrashTrack(name);
        if (request !== crashRequest || crashTrack !== name) return;
        const node = ac.createBufferSource(), gain = ac.createGain();
        node.buffer = buffer; node.loop = name === 'glitch';
        node.playbackRate.value = name === 'glitch' ? glitchRate : 1;
        gain.gain.setValueAtTime(0, ac.currentTime);
        gain.gain.linearRampToValueAtTime(1, ac.currentTime + .08);
        node.connect(gain); gain.connect(ac.destination);
        crashNode = node; crashGain = gain;
        node.onended = () => { node.disconnect(); gain.disconnect(); if (crashNode === node) { crashNode = null; crashGain = null; crashTrack = null; } };
        node.start();
    } catch (e) { console.warn('ARCHIVE crash audio:', e); }
}
window.archiveCrashAudio = name => {
    if (crashTrack === name) return;
    stopCrashTrack(); crashTrack = name;
    if (name === "glitch") glitchRate = 1;
    if (name) playCrashTrack();
};
window.archiveGlitchSpeed = rate => {
    glitchRate = rate;
    if (crashTrack === "glitch" && crashNode && ac)
        crashNode.playbackRate.setTargetAtTime(rate, ac.currentTime, .12);
};
function prepareCrashAudio() {
    if (!ac) return;
    for (const name of Object.keys(crashFiles)) loadCrashTrack(name).catch(() => {});
    if (ac.state === 'running') playCrashTrack();
    else ac.resume().then(playCrashTrack).catch(() => {});
}
['pointerdown','touchend','keydown','click'].forEach(e => document.addEventListener(e, prepareCrashAudio, {passive:true,capture:true}));

window.archiveSound=function(name){try{if(!ac||ac.state!=='running')return;const t=ac.currentTime;
function tone(f,e,d,v=.08,type='sine',delay=0){const o=ac.createOscillator(),g=ac.createGain(),s=t+delay;o.type=type;o.frequency.setValueAtTime(f,s);o.frequency.exponentialRampToValueAtTime(e,s+d);g.gain.setValueAtTime(.0001,s);g.gain.linearRampToValueAtTime(v,s+Math.min(.035,d/4));g.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(g);g.connect(master);o.start(s);o.stop(s+d);}
function noise(d,v,f,e,delay=0){const b=ac.createBuffer(1,Math.ceil(ac.sampleRate*d),ac.sampleRate),a=b.getChannelData(0);for(let j=0;j<a.length;j++)a[j]=Math.random()*2-1;const o=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain(),s=t+delay;o.buffer=b;q.type='bandpass';q.Q.value=.7;q.frequency.setValueAtTime(f,s);q.frequency.exponentialRampToValueAtTime(e,s+d);g.gain.setValueAtTime(.0001,s);g.gain.linearRampToValueAtTime(v,s+d*.15);g.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(q);q.connect(g);g.connect(master);o.start(s);}
switch(name){
case 'boot':[130,195,260,390].forEach((f,j)=>tone(f,f,.35,.055,'triangle',j*.15));break;
case 'typing':{const f=1050+(key++%4)*150;tone(f,f,.035,.035);tone(2100,1800,.025,.01);break;}
case 'message':tone(660,660,.18,.08);tone(880,880,.25,.045,'sine',.1);break;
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


const terminal = document.getElementById("terminal");
const log = document.getElementById("log");
const chatScreen = document.getElementById("chat-screen");
const chatForm = document.getElementById("chat-form");
const chatInput = document.getElementById("chat-input");
const chatMessages = document.getElementById("chat-messages");
const chatStatus = document.getElementById("chat-status");
const installScreen = document.getElementById("install-screen");

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const pick = array => array[Math.floor(Math.random() * array.length)];

let stage = 0;
let busy = false;
let cipherActive = false;
let cipherAttempts = 0;

const ACCESS_KEY = "How lucky I am that you found me.";

/* =========================
   TERMINAL
========================= */

function print(text) {
    window.archiveSound?.("typing");
    log.textContent += text + "\n";
    terminal.scrollTop = terminal.scrollHeight;
}

function toBinary(text) {
    return Array.from(text)
        .map(char => char.charCodeAt(0).toString(2).padStart(8, "0"))
        .join(" ");
}

async function runSequence(lines, speed) {
    for (const line of lines) {
        print(line);
        await sleep(speed);
    }
}

async function breachSequence() {
    window.archiveSound?.("boot");

    installScreen.hidden = true;
    terminal.hidden = false;

    await runSequence([
        "Initializing virtual environment...",
        "Loading system configuration...",
        "Loading archive directory...",
        "Reading configuration file...",
        "Verifying system parameters...",
        "Checking archive integrity...",
        "Validating message signatures...",
        "Loading communication protocol...",
        "Allocating virtual memory...",
        "Checking message buffer...",
        "Buffer status: AVAILABLE",
        "Archive status: LOCKED",
        "Establishing communication channel...",
        "Awaiting system response...",
        "Response received.",
        "System status: ONLINE",
        "Running diagnostic sequence...",
        "Diagnostic sequence complete.",
        "Verifying archive permissions...",
        "Archive reference: [REDACTED]"
    ], 220);

    await sleep(700);

    await runSequence([
        "[WARNING] Unexpected signal detected.",
        "Analyzing incoming signal...",
        "Signal signature: 0x8F3A91B2",
        "Source: [REDACTED]",
        "Verifying signal integrity...",
        "ERROR: SIGNATURE MISMATCH",
        "Unexpected archive response.",
        "[WARNING] Unknown message fragment.",
        "Rechecking archive status...",
        "Archive status: UNAVAILABLE",
        "ERR_0x004F: INVALID RESPONSE",
        "[CRITICAL] SIMULATED SECURITY BREACH",
        "Communication interrupted.",
        "Message buffer unstable.",
        "Archive integrity compromised.",
        "ERROR: INVALID DATA",
        "Diagnostic response: NULL",
        "Initiating RUNBACKS"
    ], 130);

    await sleep(600);

    await runSequence([
        "Attempting archive recovery...",
        "Reading fragment 001...",
        "ERROR: DATA UNAVAILABLE",
        "Reading fragment 002...",
        "ERROR: INVALID CHECKSUM",
        "Reading fragment 003...",
        "Fragment incomplete.",
        "Recovery status: FAILED",
        "Reinitializing message buffer...",
        "Searching for alternative fragments...",
        "Archive reference located.",
        "Reference integrity: 14.82%",
        "Attempting reconstruction...",
        "ERROR: INSUFFICIENT DATA",
        "0x00000000 :: NULL",
        "0xFF3A004B :: INVALID",
        "Unexpected encoded fragment detected.",
        toBinary("HAPPY BIRTHDAY."),
        "Fragment classification: UNKNOWN",
        "Message origin: [REDACTED]",
        "Attempting to resolve message...",
        "ERROR: MESSAGE INCOMPLETE",
        "Recovery interrupted."
    ], 160);

    await sleep(1200);

    await runSequence([
        "Secondary archive detected.",
        "Archive identifier: 00",
        "Checking secondary archive...",
        "Archive signature verified.",
        "Reconstructing missing fragments...",
        "Fragment 001: RECOVERED",
        "Archive integrity: 18.42%",
        "Fragment 002: RECOVERED",
        "Archive integrity: 27.91%",
        "Verifying reconstructed data...",
        "Checksum validation: PASSED",
        "Encoded fragment located.",
        toBinary("DECEMBER 7."),
        "Fragment 003: RECOVERED",
        "Archive integrity: 46.83%",
        "Restoring message sequence...",
        "Archive integrity: 58.16%",
        "Recipient reference: [REDACTED]",
        "Date signature: [REDACTED]",
        "Fragment 004: RECOVERED",
        "Archive integrity: 71.48%",
        "Resolving message signature...",
        "Archive integrity: 83.62%",
        "Final encoded fragment detected.",
        toBinary("A LITTLE SURPRISE."),
        "Reconstructing final message...",
        "Archive integrity: 94.81%",
        "Checking recovered fragments...",
        "Archive integrity: 98.72%",
        "Validating archive structure...",
        "Archive integrity: 100%",
        "ARCHIVE RECOVERY COMPLETE."
    ], 200);

    await sleep(1500);

    await runSequence([
        "Extracting recovered message...",
        "Message identifier: 0001",
        "Message origin: [REDACTED]",
        "Recipient: UNRESOLVED",
        "Checking date signature...",
        "Date signature verified.",
        "Resolving recipient...",
        "Recipient identified.",
        "Loading dialogue sequence...",
        "Verifying communication channel...",
        "Communication channel restored.",
        "Message status: READY"
    ], 350);

    await sleep(1800);

    print("");
    print("INITIALIZING CHATBOT...");

    await sleep(1500);

    terminal.style.transition = "opacity 1s ease";
    terminal.style.opacity = "0";

    await sleep(1000);

    showChat();
}

/* =========================
   CHAT FUNCTIONS
========================= */

function showChat() {

    installScreen.hidden = true;
    terminal.hidden = true;
    chatScreen.hidden = false;

    chatScreen.animate(
        [{ opacity: 0 }, { opacity: 1 }],
        {
            duration: 1000,
            easing: "ease-in-out"
        }
    );
}

function scrollChat() {
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function addMessage(text, sender = "bot") {

    if(sender === "bot") window.archiveSound?.("message");
    const message = document.createElement("div");

    message.className = `message ${sender}`;
    message.textContent = text;

    chatMessages.appendChild(message);

    scrollChat();

    return message;
}

async function reply(text, delay = null) {

    const typing = addMessage("...", "typing");

    await sleep(
        delay ?? Math.min(1800, 500 + text.length * 18)
    );

    typing.remove();

    return addMessage(text);
}

function lockInput(locked) {

    busy = locked;

    chatInput.disabled = locked;

    chatForm.querySelector("button").disabled = locked;
}

function detectIntent(text) {

    const value = text.toLowerCase().trim();

    if (/\b(stop|quit|go away|leave me alone)\b/.test(value))
        return "stop";

    if (/\b(creepy|scary|afraid|terrified|uncomfortable)\b/.test(value))
        return "concerned";

    if (/\b(who|identity|your name)\b/.test(value))
        return "identity";

    if (/\b(birthday|birth day)\b/.test(value))
        return "birthday";

    if (/\b(no|nah|nope|never|not really|don't)\b/.test(value))
        return "negative";

    if (/\b(yes|yeah|yea|yep|sure|okay|ok|mhm|yup)\b/.test(value))
        return "positive";

    if (/\b(hello|hi|hey|heyy)\b/.test(value))
        return "greeting";

    if (/\b(lol|lmao|haha|funny)\b/.test(value))
        return "amused";

    if (/\b(real|fake|bot|robot|ai|human)\b/.test(value))
        return "skeptical";

    if (/\b(what|why|how|huh|confused|wtf|idk)\b/.test(value))
        return "confused";

    return "unknown";
}

async function contextualReply(intent, responses) {

    const options =
        responses[intent] ||
        responses.unknown ||
        ["Understood."];

    await reply(pick(options));
}

/* =========================
   DATA RETRIEVAL
========================= */

async function retrieveData() {

    await reply("There is something in this archive addressed to you.");

    await reply("Give me a moment.");

    await sleep(600);

    chatStatus.textContent = "Processing";

    const output = document.createElement("div");

    output.className = "retrieval-log";

    chatMessages.appendChild(output);

    const lines = [
        "Initializing virtual session...",
        "Establishing connection...",
        "Loading simulated profile...",
        "Resolving recipient...",
        "Reading fictional archive...",
        "Checking date signature...",
        "Decrypting fragments...",
        "DATA RETRIEVAL COMPLETE.",
        "ARCHIVE_007: LOCKED."
    ];

    for (const line of lines) {

        output.textContent += line + "\n";

        scrollChat();

        await sleep(350);
    }

    await sleep(800);

    chatStatus.textContent = "Online";

    await reply("Data retrieved.");

    await reply("You have an unopened archive.");

    await reply("Access is restricted.");

    await reply("Naturally, you'll need a key.");

    showCipher();
}

/* =========================
   CIPHER
========================= */

function normalize(text) {

    return text
        .toLowerCase()
        .replace(/[^a-z]/g, "");
}

function showCipher() {

    if (cipherActive) return;

    cipherActive = true;
    cipherAttempts = 0;
    stage = 2;

    lockInput(true);

    chatInput.placeholder = "Awaiting authentication...";

    const card = document.createElement("div");

    card.className = "cipher-card";

    card.innerHTML = `
        <div class="cipher-header">
            <span>ARCHIVE_007</span>
            <span class="cipher-status">LOCKED</span>
        </div>

        <div class="cipher-text">
            KRZ OXFNB L DP WKDW BRX IRXQG PH
        </div>

        <div class="cipher-key">
            CIPHER KEY: 03
        </div>

        <form class="cipher-form">

            <input
                type="text"
                placeholder="Enter access key..."
                autocomplete="off"
                autocorrect="off"
                spellcheck="false"
                aria-label="Archive access key"
            >

            <button type="submit">
                Authenticate
            </button>

            <div class="cipher-hint" aria-live="polite"></div>

        </form>
    `;

    chatMessages.appendChild(card);

    scrollChat();

    const form = card.querySelector(".cipher-form");
    const input = form.querySelector("input");
    const hint = form.querySelector(".cipher-hint");

    form.addEventListener("submit", async event => {

        event.preventDefault();

        if (!cipherActive) return;

        const answer = input.value.trim();

        if (!answer) return;

        if (normalize(answer) !== normalize(ACCESS_KEY)) {

            cipherAttempts++;

            if (cipherAttempts === 1) {

                hint.textContent = "ACCESS DENIED.";

            } else if (cipherAttempts === 2) {

                hint.textContent =
                    "Shift each letter three places backward.";

            } else {

                hint.textContent =
                    "KRZ becomes HOW. OXFNB becomes LUCKY.";
            }

            return;
        }

        window.archiveSound?.("unlock");
        cipherActive = false;

        card.classList.add("unlocked");

        card.querySelector(".cipher-status").textContent =
            "VERIFIED";

        card.querySelector(".cipher-text").textContent =
            ACCESS_KEY;

        card.querySelector(".cipher-key").remove();

        form.remove();

        const sender = document.createElement("div");

        sender.className = "cipher-sender";
        sender.textContent = "SENDER: [REDACTED]";

        card.appendChild(sender);

        addMessage(answer, "user");

        await sleep(800);

        addMessage(
            "[SYSTEM] ACCESS KEY ACCEPTED.",
            "system"
        );

        await reply("Access granted.");

        await reply("Retrieving archive.");

        await crashSequence();
    });
}

/* =========================
   SYSTEM MALFUNCTION
========================= */

async function crashSequence() {

    stage = 7;

    lockInput(true);

    chatStatus.textContent = "Processing";

    chatInput.placeholder = "Processing archive...";

    await sleep(1800);

    const crash = window.createCrashEffect();

    await reply("...", 1100);

    crash.setIntensity(.06);

    crash.addWarning("ACCESS DENIED");
    window.archiveCrashAudio?.("glitch");

    chatStatus.textContent = "Error";

    await sleep(1700);

    await reply("Retrying.", 1000);

    crash.setIntensity(.12);
    window.archiveGlitchSpeed?.(1.15);

    crash.addWarning("ERR_0x00000007");

    await sleep(900);

    // Personal messages appear on the overlay only.

    crash.addWarning(
        "I finally found you.",
        true
    );

    await sleep(2400);

    await reply("Unexpected response.", 1000);

    crash.setIntensity(.20);
    window.archiveGlitchSpeed?.(1.3);

    crash.addWarning("UNKNOWN SOURCE");

    crash.addWarning(
        "Oh, how much I love you.",
        true
    );

    await sleep(2400);

    await reply("Attempting recovery.", 900);

    chatStatus.textContent = "Unstable";

    crash.setIntensity(.28);
    window.archiveGlitchSpeed?.(1.45);

    crash.addWarning("INVALID RESPONSE");

    crash.addWarning(
        "I want to feel you.",
        true
    );

    await sleep(2200);

    await reply("Access denied.", 800);

    crash.setIntensity(.38);
    window.archiveGlitchSpeed?.(1.6);

    crash.addWarning("MEMORY OVERFLOW");

    crash.addWarning(
        "All this, just for you.",
        true
    );

    await sleep(1800);

    await reply("Recovery failed.", 650);

    crash.setIntensity(.48);
    window.archiveGlitchSpeed?.(1.75);

    crash.addWarning(
        "How lucky I am that you found me.",
        true
    );

    await sleep(1500);

    await reply("Retrying.", 500);

    crash.setIntensity(.60);
    window.archiveGlitchSpeed?.(1.9);

    chatStatus.textContent = "Critical";

    crash.addWarning("PROCESS FAILED");
    crash.addWarning("ACCESS DENIED");

    await sleep(1200);

    await reply("ACCESS DENIED.", 400);

    crash.setIntensity(.72);
    window.archiveGlitchSpeed?.(2.05);

    chatInput.placeholder = "ACCESS DENIED";

    crash.addWarning(
        "I hope you know how loved you are.",
        true
    );

    await sleep(1700);

    crash.setIntensity(.82);
    window.archiveGlitchSpeed?.(2.2);

    const finalWarnings = [
        "ACCESS DENIED",
        "ERR_0x00000007",
        "I finally found you.",
        "INVALID RESPONSE",
        "Oh, how much I love you.",
        "0xFF3A004B",
        "I want to feel you.",
        "NULL_REFERENCE",
        "All this, just for you.",
        "ACCESS DENIED",
        "07.12.████",
        "MEMORY OVERFLOW",
        "How lucky I am that you found me.",
        "FATAL EXCEPTION"
    ];

    for (const warning of finalWarnings) {

        const personal = /^(I |Oh,|All |How )/.test(warning);

        crash.addWarning(warning, personal);

        await sleep(230);
    }

    chatStatus.textContent = "FATAL";

    crash.setIntensity(.92);

    window.archiveCrashAudio?.("finale");
    crash.addWarning("Happy birthday.", true);

    await sleep(1800);

    crash.addWarning("H4ppy b1rthd@y.", true);

    await sleep(700);

    crash.addWarning("H█PPY B██THD█Y.");

    await sleep(700);

    crash.addWarning("ACCESS DENIED");

    await sleep(600);

    await crash.collapse();
}

/* =========================
   CONVERSATION
========================= */

async function handleResponse(text) {

    const intent = detectIntent(text);

    if (intent === "stop") {

        await reply("Session suspended.");

        return;
    }

    if (intent === "concerned") {

        await reply(
            "This is a fictional interactive archive. No personal data is being accessed."
        );

        return;
    }

    if (stage === 0) {

        if (intent === "identity") {

            await reply("Curious. I like that.");

            await reply("You may call me R.");

            await retrieveData();

            return;
        }

        await contextualReply(intent, {

            greeting: [
                "There you are.",
                "I was wondering when you'd arrive."
            ],

            confused: [
                "An unfamiliar interface, I suppose."
            ],

            amused: [
                "Quite the introduction, isn't it?"
            ],

            skeptical: [
                "A program, technically."
            ],

            unknown: [
                "An unexpected introduction.",
                "That's one way to begin."
            ]
        });

        await reply("Aren't you curious who I am?");

        stage = 1;

        return;
    }

    if (stage === 1) {

        await contextualReply(intent, {

            positive: [
                "You may call me R.",
                "R. That should suffice."
            ],

            negative: [
                "Fair enough. R, nonetheless."
            ],

            identity: [
                "R. For the time being.",
                "You may call me R."
            ],

            skeptical: [
                "A collection of instructions, technically."
            ],

            confused: [
                "R. The name is rather short."
            ],

            unknown: [
                "Perhaps introductions aren't necessary. R, nonetheless."
            ]
        });

        await retrieveData();
    }
}

/* =========================
   CHAT SUBMISSION
========================= */

chatForm.addEventListener("submit", async event => {

    event.preventDefault();

    if (busy || cipherActive || stage === 7) return;

    const text = chatInput.value.trim();

    if (!text) return;

    addMessage(text, "user");

    chatInput.value = "";

    lockInput(true);

    try {

        await handleResponse(text);

    } catch (error) {

        console.error(error);

        addMessage(
            "[SYSTEM] Unexpected application error.",
            "system"
        );

    } finally {

        if (!cipherActive && stage !== 7) {

            lockInput(false);
        }
    }
});

/* =========================
   STARTUP AND TEST MODES
========================= */

document.addEventListener("DOMContentLoaded", () => {

    const params = new URLSearchParams(window.location.search);

    const standalone =
        window.matchMedia("(display-mode: standalone)").matches ||
        window.navigator.standalone === true;

    if (params.has("bouquet")) {

        installScreen.hidden = true;
        terminal.hidden = true;
        chatScreen.hidden = true;

        window.startBouquet();

        return;
    }

    if (params.has("crash")) {

        showChat();

        chatMessages.innerHTML = "";

        addMessage("Access granted.");
        addMessage("Retrieving archive.");

        crashSequence();

        return;
    }

    if (params.has("cipher")) {

        showChat();

        chatMessages.innerHTML = "";

        addMessage("Data retrieved.");
        addMessage("You have an unopened archive.");
        addMessage("Access is restricted.");
        addMessage("Naturally, you'll need a key.");

        showCipher();

        return;
    }

    if (params.has("chat")) {

        showChat();

        return;
    }

    if (standalone || params.has("dev")) {

        breachSequence();

        return;
    }

    installScreen.hidden = false;
});