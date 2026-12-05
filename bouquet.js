
(() => {
    "use strict";

    /* =====================================
       CONFIGURATION
       ===================================== */

    const GALAXY_PARTICLES = 14500;
    const BACKGROUND_STARS = 650;
    const TWINKLING_STARS = 32;

    const GALAXY_ROTATION = 120;
    const COLLAPSE_DURATION = 10500;
    const RECONSTRUCTION_DURATION = 20000;
    const ASCII_INTERVAL = 12;

    const captionText =
        "surpriseee! Find my three brightest stars baby <3";

    const terminalText = "Happy birthday <3";

    const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    const random = Math.random;

    const ascii = "01#%&@/\\<>[]{}$!?+=░▒▓█";

    const errors = [
        "ACCESS DENIED",
        "ERR_0x00000007",
        "INVALID RESPONSE",
        "0xFF3A004B",
        "UNKNOWN SOURCE",
        "MEMORY OVERFLOW",
        "PROCESS FAILED",
        "NULL_REFERENCE",
        "FATAL EXCEPTION",
        "INVALID FRAGMENT",
        "RECOVERY FAILED",
        "OVERRIDE REJECTED",
        "07.12.████",
        "████████████████",
        "0xFFFFFFFF",
        "BUFFER CORRUPTED",
        "UNRESOLVED DATA",
        "SIGNATURE MISMATCH",
        "CONNECTION LOST",
        "SYSTEM FAILURE"
    ];

    const personalMessages = [
        "I finally found you.",
        "Oh, how much I love you.",
        "I want to feel you.",
        "All this, just for you.",
        "How lucky I am that you found me.",
        "I hope you know how loved you are.",
        "Happy birthday."
    ];

    const colors = [
        [121, 120, 183],
        [179, 178, 230],
        [203, 217, 255],
        [138, 171, 217],
        [216, 180, 220],
        [241, 223, 200]
    ];

    const specialStars = [
        {
            x: 28,
            y: 39,
            color: "#FFE4F1",
            name: "Music"
        },
        {
            x: 72,
            y: 46,
            color: "#D7EAFF",
            name: "Winter"
        },
        {
            x: 44,
            y: 70,
            color: "#FFF0BD",
            name: "Letter"
        }
    ];

    const clamp = (n, min = 0, max = 1) =>
        Math.max(min, Math.min(max, n));

    const pick = array =>
        array[Math.floor(random() * array.length)];

    const character = () => pick(ascii);
    const binary = () => random() > 0.5 ? "1" : "0";

    function smooth(t) {
        t = clamp(t);
        return t * t * t * (t * (t * 6 - 15) + 10);
    }

    function mixColor(from, to, progress) {
        return from.map((value, i) =>
            Math.round(
                value + (to[i] - value) * progress
            )
        );
    }

    function redact(text) {
        return Array.from(text).map(char =>
            char === " "
                ? char
                : random() < 0.52
                    ? "█"
                    : char
        ).join("");
    }

    /* =====================================
       GALAXY STYLES
       ===================================== */

    const style = document.createElement("style");

    style.textContent = `
        #binary-bouquet {
            position: fixed;
            inset: 0;
            width: 100%;
            height: 100dvh;
            z-index: 2147483646;
            overflow: hidden;
            pointer-events: none;
            font-family: "Courier New", monospace;
        }

        #binary-bouquet .crash-canvas {
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
        }

        .galaxy-scene {
            position: absolute;
            inset: 0;
            overflow: hidden;
            opacity: 0;
            pointer-events: none;

            background: radial-gradient(
                ellipse at 50% 43%,
                #21172E 0%,
                #100D20 35%,
                #05040C 75%
            );
        }

        .galaxy-scene.ready {
            pointer-events: auto;
        }

        .background-starfield {
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: 1;
        }

        .background-twinkles {
            position: absolute;
            inset: 0;
            overflow: hidden;
            pointer-events: none;
            z-index: 2;
        }

        .tiny-ascii-star {
            position: absolute;
            display: block;
            font-family: monospace;
            line-height: 1;
            pointer-events: none;
            user-select: none;
            opacity: .2;

            animation: distantTwinkle
                var(--duration)
                ease-in-out infinite;

            animation-delay: var(--delay);
        }

        @keyframes distantTwinkle {
            0%, 100% { opacity: .15; }
            50% { opacity: .65; }
        }

        .galaxy-disk {
            position: absolute;
            left: 50%;
            top: 43%;

            width: min(100vw, 76dvh, 650px);
            aspect-ratio: 1;

            transform: translate(-50%, -50%);
            transform-origin: center;

            will-change: transform;
            pointer-events: none;
            z-index: 3;
        }

        .galaxy-disk.rotating {
            animation: galaxyOrbit
                ${GALAXY_ROTATION}s linear infinite;
        }

        .galaxy-disk.paused {
            animation-play-state: paused !important;
        }

        @keyframes galaxyOrbit {
            from {
                transform:
                    translate(-50%, -50%)
                    rotate(0deg);
            }

            to {
                transform:
                    translate(-50%, -50%)
                    rotate(360deg);
            }
        }

        .galaxy-disk canvas {
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
        }

        .galaxy-star {
            position: absolute;

            width: 58px;
            height: 58px;

            transform: translate(-50%, -50%);

            display: grid;
            place-items: center;

            border: none;
            padding: 0;
            background: transparent;

            cursor: pointer;
            pointer-events: none;

            touch-action: manipulation;
            -webkit-tap-highlight-color: transparent;

            z-index: 10;
        }

        .galaxy-star.visible:not(:disabled) {
            pointer-events: auto !important;
        }

        .galaxy-star:disabled {
            pointer-events: none !important;
        }

        .star-light {
            display: block;
            font-family: monospace;
            font-size: 25px;
            line-height: 1;

            opacity: 0;
            transform: scale(.1);

            pointer-events: none;

            transition:
                opacity 3.5s ease,
                transform 3.5s ease;
        }

        .galaxy-star.visible .star-light {
            opacity: 1;
            transform: scale(1);
        }

        .galaxy-star.pulsing .star-light {
            animation: starPulse
                4.5s ease-in-out infinite;
        }

        @keyframes starPulse {
            0%, 100% {
                opacity: 1;
                transform: scale(1);
            }

            50% {
                opacity: .6;
                transform: scale(.85);
            }
        }

        .galaxy-caption {
            position: absolute;

            bottom: max(
                15%,
                calc(env(safe-area-inset-bottom) + 35px)
            );

            left: 0;
            width: 100%;

            padding: 0 25px;
            text-align: center;

            color: #E5CFF5;
            font-size: 13px;
            line-height: 1.8;
            letter-spacing: .5px;

            opacity: 0;
            transform: translateY(8px);

            transition:
                opacity 4s ease,
                transform 4s ease;

            pointer-events: none;
            z-index: 4;

            text-shadow: 0 0 12px #05040C;
        }

        .galaxy-caption.visible {
            opacity: 1;
            transform: translateY(0);
        }

        .galaxy-load-error {
            position: absolute;
            bottom: 6%;
            left: 10%;
            width: 80%;

            text-align: center;
            color: #E8B3C4;
            font-size: 11px;
            line-height: 1.6;

            z-index: 20;
            pointer-events: none;
        }

        @media (max-width: 600px) {
            .galaxy-caption {
                font-size: 12px;
            }

            .star-light {
                font-size: 23px;
            }
        }

        @media (prefers-reduced-motion: reduce) {
            .galaxy-disk.rotating,
            .galaxy-star.pulsing .star-light,
            .tiny-ascii-star {
                animation: none !important;
            }

            .tiny-ascii-star {
                opacity: .4;
            }

            .star-light,
            .galaxy-caption {
                transition: none;
            }
        }
    `;

    document.head.appendChild(style);

    /* =====================================
       BACKGROUND ASCII STARS
       ===================================== */

    function createBackgroundStars(scene) {

        const canvas = document.createElement("canvas");
        canvas.className = "background-starfield";
        canvas.setAttribute("aria-hidden", "true");

        const twinkles = document.createElement("div");
        twinkles.className = "background-twinkles";
        twinkles.setAttribute("aria-hidden", "true");

        scene.append(canvas, twinkles);

        const ctx = canvas.getContext("2d");

        const starColors = [
            "#E7DFF5",
            "#B4B6DC",
            "#8EA6D2",
            "#D2B7DB",
            "#F0E5D5",
            "#777EAC"
        ];

        const starCharacters = ".......::+*01";
        const stars = [];

        let seed = 719;

        function rand() {
            seed = seed * 16807 % 2147483647;
            return seed / 2147483647;
        }

        for (let i = 0; i < BACKGROUND_STARS; i++) {

            const x = rand();
            const y = rand();

            const distance = Math.hypot(
                x - .5,
                (y - .43) * 1.4
            );

            const brightness = .12 + rand() * .48;

            stars.push({
                x,
                y,
                size: 2 + rand() ** 2 * 5,

                alpha: distance < .25
                    ? brightness * .45
                    : brightness,

                char: starCharacters[
                    Math.floor(
                        rand() * starCharacters.length
                    )
                ],

                color: starColors[
                    Math.floor(rand() * starColors.length)
                ]
            });
        }

        function renderBackground() {

            const width = scene.clientWidth;
            const height = scene.clientHeight;

            const dpr = Math.min(
                window.devicePixelRatio || 1,
                2
            );

            canvas.width = width * dpr;
            canvas.height = height * dpr;

            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, width, height);

            ctx.textAlign = "center";
            ctx.textBaseline = "middle";

            const count = Math.min(
                stars.length,
                Math.max(
                    250,
                    Math.round(width * height / 650)
                )
            );

            for (let i = 0; i < count; i++) {

                const star = stars[i];

                ctx.font =
                    `${star.size}px "Courier New", monospace`;

                ctx.fillStyle = star.color;
                ctx.globalAlpha = star.alpha;

                ctx.fillText(
                    star.char,
                    star.x * width,
                    star.y * height
                );
            }

            ctx.globalAlpha = 1;
        }

        renderBackground();

        window.addEventListener(
            "resize",
            renderBackground
        );

        for (let i = 0; i < TWINKLING_STARS; i++) {

            const star = document.createElement("span");

            star.className = "tiny-ascii-star";
            star.textContent = pick([".", ".", "+", "*", ":"]);

            star.style.left = `${rand() * 100}%`;
            star.style.top = `${rand() * 100}%`;
            star.style.fontSize = `${3 + rand() * 4}px`;

            star.style.color = pick(starColors);

            star.style.textShadow =
                `0 0 5px ${star.style.color}`;

            star.style.setProperty(
                "--duration",
                `${5 + rand() * 9}s`
            );

            star.style.setProperty(
                "--delay",
                `${-rand() * 12}s`
            );

            twinkles.appendChild(star);
        }
    }

    /* =====================================
       GENERATE MILKY WAY
       ===================================== */

    function generateGalaxy() {

        let seed = 173;

        function rand() {
            seed = seed * 16807 % 2147483647;
            return seed / 2147483647;
        }

        function gaussian() {
            return Math.sqrt(
                -2 * Math.log(Math.max(.00001, rand()))
            ) * Math.cos(2 * Math.PI * rand());
        }

        const points = [];
        const characters = "..::01+*";

        for (let i = 0; i < GALAXY_PARTICLES; i++) {

            let x;
            let y;
            let color;

            if (i < 11000) {

                const radius =
                    12 + rand() ** .83 * 340;

                const arm = i % 4;

                const angle =
                    arm * Math.PI / 2 +
                    Math.log(radius / 28) * 1.9 +
                    gaussian() * .17;

                x =
                    Math.cos(angle) * radius +
                    gaussian() * 5;

                y =
                    Math.sin(angle) * radius * .76 +
                    gaussian() * 4;

                color = colors[
                    Math.floor(rand() * 5)
                ];

            } else if (i < 13200) {

                x = gaussian() * 43;
                y = gaussian() * 20;

                color = rand() > .5
                    ? [255, 231, 183]
                    : [255, 242, 226];

            } else {

                const radius = Math.sqrt(rand()) * 390;
                const angle = rand() * Math.PI * 2;

                x = Math.cos(angle) * radius;
                y = Math.sin(angle) * radius;

                color = colors[i % colors.length];
            }

            points.push({
                x: 400 + x,
                y: 400 + y,
                color,

                alpha: .2 + rand() * .75,
                size: 2.4 + rand() * 3.5,

                char: characters[
                    Math.floor(rand() * characters.length)
                ],

                digit: rand() > .5 ? "1" : "0",

                sx: 0,
                sy: 0,
                sourceAlpha: 0,

                delay: rand() * .3,
                curve: (rand() - .5) * 100
            });
        }

        return points;
    }

    function renderGalaxy(canvas, points) {

        const ctx = canvas.getContext("2d");
        const wishParticles = [];

        const particles = points.map((p, i) => {

            const x = p.x - 400;
            const y = p.y - 400;

            const radius = Math.hypot(x, y);

            const depth =
                Math.sin(i * 127.1 + 311.7) *
                (12 + radius * 0.12);

            return {
                ...p,
                x,
                y,
                z: depth,
                fill: `rgb(${p.color.join(",")})`
            };
        });

        const camera = {
            x: 0,
            y: 0,
            z: -900,
            roll: 0,
            yaw: 0,
            pitch: 0
        };

        let width = 0;
        let height = 0;
        let dpr = 1;
        let unit = 1;

        const focal = 900;

        function resize() {

            const w = canvas.clientWidth;
            const h = canvas.clientHeight;

            const ratio = Math.min(
                window.devicePixelRatio || 1,
                2
            );

            if (
                width === w &&
                height === h &&
                dpr === ratio
            ) return;

            width = w;
            height = h;
            dpr = ratio;

            canvas.width = Math.max(
                1,
                Math.round(width * dpr)
            );

            canvas.height = Math.max(
                1,
                Math.round(height * dpr)
            );

            unit = Math.min(width, height) / 800;
        }

        function project(x, y, z) {

            let dx = x - camera.x;
            let dy = y - camera.y;
            let dz = z - camera.z;

            const cy = Math.cos(camera.yaw);
            const sy = Math.sin(camera.yaw);

            const rx = dx * cy - dz * sy;

            dz = dx * sy + dz * cy;
            dx = rx;
            

            const cp = Math.cos(camera.pitch);
            const sp = Math.sin(camera.pitch);

            const ry = dy * cp - dz * sp;

            dz = dy * sp + dz * cp;
            dy = ry;

            if (dz <= 15) return null;

        const cr = Math.cos(camera.roll);
        const sr = Math.sin(camera.roll);

        const px = dx * cr - dy * sr;
        const py = dx * sr + dy * cr;

        const perspective = focal / dz;

        return {
            x: width / 2 +
                px * perspective * unit,

            y: height / 2 +
                py * perspective * unit,

            scale: perspective * unit,

            depth: dz
        };
    }

    // Cache crisp glyphs at multiple resolutions instead of rasterizing text every frame.
    const glyphs = new Map();
    function glyph(p, pixels) {
        const size = pixels <= 8 ? 8 : pixels <= 16 ? 16 : pixels <= 32 ? 32 : pixels <= 64 ? 64 : pixels <= 128 ? 128 : 256;
        const key = p.fill + '|' + p.char + '|' + size;
        if (!glyphs.has(key)) {
            const tile = document.createElement('canvas');
            tile.width = tile.height = size * 2;
            const g = tile.getContext('2d');
            g.font = `${size}px "Courier New", monospace`;
            g.textAlign = 'center';
            g.textBaseline = 'middle';
            g.fillStyle = p.fill;
            g.fillText(p.char, size, size);
            glyphs.set(key, tile);
        }
        return glyphs.get(key);
    }

    function draw() {

        resize();

        if (!width || !height) return;

        ctx.setTransform(
            dpr, 0, 0, dpr, 0, 0
        );

        ctx.clearRect(0, 0, width, height);

        const center = project(0, 0, 0);

        if (center) {

            const radius = Math.min(
                395 * center.scale,
                Math.max(width, height) * 4
            );

            if (radius > 0) {

                const glow = ctx.createRadialGradient(
                    center.x,
                    center.y,
                    0,
                    center.x,
                    center.y,
                    radius
                );

                glow.addColorStop(0, "#69505B");
                glow.addColorStop(.13, "#30243F");
                glow.addColorStop(.55, "#15122B88");
                glow.addColorStop(1, "#05040C00");

                ctx.fillStyle = glow;

                ctx.fillRect(
                    0, 0, width, height
                );
            }
        }

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        const moving = camera.z > -899 || camera.x !== 0 || camera.y !== 0;
        const stride = moving ? 3 : 1;
        for (let i = 0; i < particles.length; i += stride) {
            const p = particles[i];

            const q = project(p.x, p.y, p.z);

            if (!q) continue;

            const size = Math.min(
                120,
                Math.max(.6, p.size * q.scale)
            );

            if (
                q.x < -size ||
                q.x > width + size ||
                q.y < -size ||
                q.y > height + size
            ) continue;

            const nearFade = Math.min(
                1,
                Math.max(0, (q.depth - 15) / 50)
            );

            ctx.globalAlpha =
                p.alpha * nearFade;

            const tile = glyph(p, size * dpr);
            ctx.drawImage(tile, q.x - size, q.y - size, size * 2, size * 2);
        }

        ctx.globalAlpha = 1;

        // Wishes are world-space sprites, not HTML artwork.
        for (const wish of wishParticles) {
            const q = project(wish.x, wish.y, wish.z);
            if (!q || wish.launching || !wish.image.complete || !wish.image.naturalWidth) continue;
            const size = Math.min(1200, 100 * q.scale);
            ctx.save();
            ctx.globalAlpha = Math.min(1, Math.max(0, (q.depth - 15) / 50));
            ctx.translate(q.x, q.y);
            ctx.rotate(camera.roll);
            ctx.drawImage(wish.image, -size / 2, -size / 2, size, size);
            ctx.restore();
        }

        // Feather the entire canvas, including particles and nebula glow.
        ctx.save();
        ctx.globalCompositeOperation = "destination-in";
        const edge = Math.min(width, height) / 2;
        const mask = ctx.createRadialGradient(width / 2, height / 2, edge * .65, width / 2, height / 2, edge);
        mask.addColorStop(0, "rgba(0,0,0,1)");
        mask.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = mask;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
    }

    function reset() {

        Object.assign(camera, {
            x: 0,
            y: 0,
            z: -900,
            roll: 0,
            yaw: 0,
            pitch: 0
        });

        draw();
    }

    draw();

    return {
        camera,
        wishParticles,
        project,
        draw,
        reset
    };
}


/* =====================================
   INTERACTIVE 3D GALAXY SCENE
   ===================================== */

function createGalaxyScene(root, points) {

    const scene = document.createElement("div");

    scene.className = "galaxy-scene";

    root.appendChild(scene);

    createBackgroundStars(scene);

    const disk = document.createElement("div");

    disk.className = "galaxy-disk";

    const canvas = document.createElement("canvas");

    canvas.setAttribute("aria-hidden", "true");

    disk.appendChild(canvas);
    scene.appendChild(disk);

    const renderer = renderGalaxy(canvas, points);

    const camera = renderer.camera;

    const caption = document.createElement("div");

    caption.className = "galaxy-caption";
    caption.textContent = captionText;

    scene.appendChild(caption);

    const stars = [];

    let experienceOpen = false;
    let activeStar = null;
    let cameraFrame = null;

    const starPositions = specialStars.map(data => ({
        x: data.x * 8 - 400,
        y: data.y * 8 - 400,
        z: 0
    }));

    const lerp = (a, b, t) =>
        a + (b - a) * t;


    /* =====================================
       UPDATE STAR PROJECTION
       ===================================== */

    function updateStars() {
        for (const wish of renderer.wishParticles) {
            const p = renderer.project(wish.x, wish.y, wish.z);
            const button = wish.button;
            button.style.display = p ? '' : 'none';
            if (!p) continue;
            button.style.left = `${p.x}px`;
            button.style.top = `${p.y}px`;
            button.style.width = button.style.height = `${100 * p.scale}px`;
            button.disabled = experienceOpen || wish.launching;
        }

        stars.forEach((star, index) => {

            const p = starPositions[index];

            const projected = renderer.project(
                p.x,
                p.y,
                p.z
            );

            if (!projected) {

                star.style.visibility = "hidden";

                return;
            }

            star.style.visibility = "visible";

            star.style.left = `${projected.x}px`;
            star.style.top = `${projected.y}px`;

            const baseScale =
                canvas.clientWidth / 800;

            const perspective =
                projected.scale /
                Math.max(.001, baseScale);

            const light = star.querySelector(
                ".star-light"
            );

            light.style.fontSize =
                `${Math.min(420, 25 * perspective)}px`;
        });
    }


    /* =====================================
       RESTORE CAMERA
       ===================================== */

    scene.archiveAddWish = function(item) {
        const n = renderer.wishParticles.length;
        const angle = n * 2.399963 + .8;
        const radius = 150 + (n % 3) * 55;
        const image = new Image();
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'archive-wish';
        button.dataset.wishId = item.id;
        button.setAttribute('aria-label', 'Read wish');
        button.style.cssText = 'position:absolute;transform:translate(-50%,-50%);opacity:0!important;background:none;border:0;pointer-events:auto;';
        const sprite = { x: Math.cos(angle)*radius, y: Math.sin(angle)*radius, z: Math.sin(angle)*24, image, button, launching:true };
        renderer.wishParticles.push(sprite);
        disk.append(button);
        button.onclick = () => {
            if (experienceOpen) return;
            scene.querySelector('.wish-popup')?.remove();
            const panel = document.createElement('div'); panel.className = 'wish-popup';
            const text = document.createElement('p'); text.textContent = item.wish || 'A wish left unwritten.';
            const close = document.createElement('button'); close.textContent = 'Close'; close.onclick = () => panel.remove();
            panel.append(text, close); scene.append(panel);
        };
        image.onload = () => renderer.draw();
        image.src = item.image;
        updateStars();
        return { button, finish() { sprite.launching = false; renderer.draw(); updateStars(); } };
    };

    window.archiveWishRenderer = { scene, add: item => scene.archiveAddWish(item) };

    function resetCamera() {

        if (cameraFrame !== null) {

            cancelAnimationFrame(cameraFrame);

            cameraFrame = null;
        }

        renderer.reset();

        disk.style.opacity = "";

        caption.style.opacity = "";

        updateStars();
    }


    /* =====================================
       TRUE 3D ORBITAL APPROACH
       ===================================== */

    function enterOrbit(index, callback) {

        if (reduced) {

            callback();

            return;
        }

        const target = starPositions[index];

        const duration = 3200;

        const start = performance.now();
        let lastDraw = -Infinity;

        const direction =
            target.x >= 0 ? 1 : -1;

        const initial = { ...camera };

        function animate(now) {
            if (now - lastDraw < 30 && now - start < duration) {
                cameraFrame = requestAnimationFrame(animate);
                return;
            }
            lastDraw = now;

            const progress = clamp(
                (now - start) / duration
            );

            const travel = smooth(progress);

            const arc =
                Math.sin(travel * Math.PI);

            /*
                Camera travels along a curved
                path through the galaxy.
            */

            camera.x =
                lerp(initial.x, target.x, travel) +
                direction * arc * 75;

            camera.y =
                lerp(initial.y, target.y, travel) -
                arc * 40;

            camera.z =
                target.z -
                900 * Math.pow(55 / 900, travel);

            /*
                Subtle three-dimensional
                camera rotation.
            */

            camera.yaw =
                direction * arc * .12;

            camera.pitch =
                -arc * .07;

            camera.roll =
                direction * arc * .25;

            /*
                Reproject every individual
                galaxy particle at its actual
                perspective size.
            */

            renderer.draw();

            updateStars();

            caption.style.opacity = String(
                Math.max(0, 1 - progress * 4)
            );

            /*
                Smooth transition into the
                original star experience.
            */

            if (progress > .90) {

                disk.style.opacity = String(
                    1 - smooth(
                        (progress - .90) / .10
                    )
                );
            }

            if (progress < 1) {

                cameraFrame =
                    requestAnimationFrame(animate);

            } else {

                cameraFrame = null;

                callback();
            }
        }

        cameraFrame =
            requestAnimationFrame(animate);
    }


    /* =====================================
       RESTORE ORIGINAL GALAXY
       ===================================== */

    function restoreGalaxy() {

        resetCamera();

        experienceOpen = false;
        updateStars();

        disk.classList.remove("paused");

        stars.forEach(star => {

            star.disabled =
                !star.classList.contains("visible");

            if (!star.disabled) {

                star.style.pointerEvents = "auto";
            }
        });

        if (activeStar) {

            activeStar.focus({
                preventScroll: true
            });
        }

        activeStar = null;
    }


    /* =====================================
       ERROR HANDLING
       ===================================== */

    function showLoadError(message) {

        const oldError = scene.querySelector(
            ".galaxy-load-error"
        );

        if (oldError) oldError.remove();

        const error = document.createElement("div");

        error.className = "galaxy-load-error";

        error.textContent = message;

        scene.appendChild(error);

        setTimeout(() => error.remove(), 5000);
    }


    /* =====================================
       OPEN STAR EXPERIENCE
       ===================================== */

    function openExperience(index) {

        if (experienceOpen) return;

        if (
            typeof window.openStarExperience !==
            "function"
        ) {

            console.error(
                "stars.js is not loaded correctly."
            );

            showLoadError(
                "Unable to open archive. Check stars.js."
            );

            return;
        }

        window.archiveSound?.("enter");
        experienceOpen = true;
        scene.querySelector('.wish-popup')?.remove();
        updateStars();

        activeStar = stars[index];

        disk.classList.add("paused");

        stars.forEach(star => {

            star.disabled = true;

            star.style.pointerEvents = "none";
        });

        enterOrbit(index, () => {

            try {

                window.openStarExperience(
                    index,
                    restoreGalaxy,
                    { scene, add: item => scene.archiveAddWish(item) }
                );

                resetCamera();

            } catch (error) {

                console.error(
                    "Star experience failed:",
                    error
                );

                restoreGalaxy();

                showLoadError(
                    "Unable to open this archive."
                );
            }
        });
    }


    /* =====================================
       ORIGINAL SPECIAL STARS
       ===================================== */

    specialStars.forEach((data, index) => {

        const star = document.createElement("button");

        star.type = "button";

        star.className = "galaxy-star";

        star.disabled = true;

        star.style.left = `${data.x}%`;

        star.style.top = `${data.y}%`;

        star.style.color = data.color;

        star.dataset.starIndex = String(index);

        star.setAttribute(
            "aria-label",
            `Open star ${index + 1}: ${data.name}`
        );

        const light = document.createElement("span");

        light.className = "star-light";

        light.textContent = "✦";

        light.style.textShadow = `
            0 0 5px ${data.color},
            0 0 12px ${data.color},
            0 0 24px ${data.color},
            0 0 40px ${data.color}
        `;

        star.appendChild(light);

        star.addEventListener("click", event => {

            event.preventDefault();

            event.stopPropagation();

            openExperience(index);
        });

        disk.appendChild(star);

        stars.push(star);
    });


    /* =====================================
       RESPONSIVE RETINA RENDERING
       ===================================== */

    function resizeGalaxy() {

        if (!scene.isConnected) return;

        renderer.draw();

        updateStars();
    }

    window.addEventListener(
        "resize",
        resizeGalaxy
    );

    requestAnimationFrame(resizeGalaxy);


    /* =====================================
       ORIGINAL STAR REVEAL
       ===================================== */

    function revealStars() {
        window.archiveSound?.("galaxy");

        root.style.pointerEvents = "auto";

        scene.classList.add("ready");

        scene.style.pointerEvents = "auto";

        disk.classList.add("rotating");

        resizeGalaxy();

        stars.forEach((star, index) => {

            const delay = reduced
                ? 0
                : 1500 + index * 2200;

            setTimeout(() => {

                star.classList.add("visible");

                star.disabled = experienceOpen;

                star.style.pointerEvents =
                    experienceOpen
                        ? "none"
                        : "auto";

                setTimeout(() => {

                    star.classList.add("pulsing");

                }, reduced ? 0 : 3500);

            }, delay);
        });

        setTimeout(() => {

            caption.classList.add("visible");

        }, reduced ? 0 : 8500);
    }

    return {
        scene,
        revealStars
    };
}

    /* =====================================
       CRASH EFFECT
       ===================================== */

    window.createCrashEffect = function () {

        const existing = document.getElementById(
            "binary-bouquet"
        );

        if (existing && existing.crashController) {
            return existing.crashController;
        }

        const chat = document.getElementById(
            "chat-screen"
        );

        const root = document.createElement("div");

        root.id = "binary-bouquet";

        const canvas = document.createElement("canvas");

        canvas.className = "crash-canvas";

        root.appendChild(canvas);
        document.body.appendChild(root);

        const ctx = canvas.getContext("2d");

        let w = 0;
        let h = 0;

        let intensity = 0;
        let mode = "corrupt";

        let previousFrame = 0;
        let lastUpdate = 0;
        let lastError = 0;
        let lastPersonal = 0;
        let lastGlitch = 0;
        let nextJitter = 0;

        function jitterChat(now, strength) {
            if (!chat || reduced || now < nextJitter) return;
            nextJitter = now + 35 + random() * 85;
            const rest = random() < .35;
            const x = rest ? 0 : Math.round((random() * 2 - 1) * 6 * strength);
            const y = rest ? 0 : Math.round((random() * 2 - 1) * 3 * strength);
            chat.style.transition = "none";
            chat.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        }

        let collapseAt = 0;
        let morphAt = 0;

        let collapseResolve = null;
        let collapsePromise = null;

        let galaxyScene = null;

        let visibleCharacters = 0;
        let nextCharacterAt = 0;

        let visibleInterface = 0;
        let lastInterfaceTime = 0;

        const particles = [];
        const logs = [];
        const slices = [];
        const glitchBands = [];
        const pendingPersonal = [];

        const galaxyPoints = generateGalaxy();

        function resize() {

            const oldW = w;
            const oldH = h;

            w = root.clientWidth;
            h = root.clientHeight;

            const dpr = Math.min(
                window.devicePixelRatio || 1,
                2
            );

            canvas.width = w * dpr;
            canvas.height = h * dpr;

            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            if (oldW && oldH) {

                particles.forEach(p => {
                    p.x *= w / oldW;
                    p.y *= h / oldH;
                });

                galaxyPoints.forEach(p => {
                    p.sx *= w / oldW;
                    p.sy *= h / oldH;
                });

                logs.forEach(log => {
                    log.x *= w / oldW;
                    log.y *= h / oldH;
                });
            }
        }

        resize();

        window.addEventListener("resize", resize);

        /* Create ASCII grid */

        const spacingX = Math.max(
            8,
            Math.sqrt(w * h / 8500)
        );

        const spacingY = spacingX * 1.55;

        for (let y = 6; y < h; y += spacingY) {

            for (let x = 4; x < w; x += spacingX) {

                particles.push({
                    x,
                    y,
                    digit: binary(),
                    char: character(),
                    alpha: .25 + random() * .75,
                    threshold: random(),
                    used: false,
                    drift: (random() - .5) * 100,
                    born: null
                });
            }
        }

        particles.sort(
            (a, b) => a.threshold - b.threshold
        );

        /* Capture chat interface */

        function captureInterface() {

            slices.length = 0;

            if (!chat || chat.hidden) return;

            const elements = chat.querySelectorAll(
                ".chat-header, .message, " +
                ".retrieval-log, .cipher-card, #chat-form"
            );

            elements.forEach(element => {

                const rect =
                    element.getBoundingClientRect();

                if (
                    rect.bottom < 0 ||
                    rect.top > h ||
                    rect.width <= 0
                ) return;

                slices.push({
                    x: rect.left,
                    y: Math.max(0, rect.top),
                    width: rect.width,

                    height: Math.min(
                        rect.bottom,
                        h
                    ) - Math.max(0, rect.top),

                    user: element.classList.contains(
                        "user"
                    )
                });
            });
        }

        /* Error messages */

        function spawnError(text = null, personal = false) {

            text = text || pick(errors);

            const size = personal
                ? 13 + random() * 2
                : 9 + random() * 4;

            ctx.font = `${size}px monospace`;

            const textWidth =
                ctx.measureText(text).width;

            logs.push({
                text,
                personal,
                size,

                x: 8 + random() * Math.max(
                    0,
                    w - textWidth - 16
                ),

                y: 25 + random() * Math.max(
                    0,
                    h - 50
                ),

                opacity: personal
                    ? 1
                    : .45 + random() * .55,

                created: performance.now(),

                duration: personal
                    ? 1800 + random() * 1200
                    : 8000
            });

            const maxLogs = Math.min(
                140,
                Math.ceil(h / 5)
            );

            if (logs.length > maxLogs) {

                const index = logs.findIndex(
                    log => !log.personal
                );

                logs.splice(index >= 0 ? index : 0, 1);
            }
        }

        function drawErrors(opacity, now) {

            if (opacity <= 0) return;

            for (let i = logs.length - 1; i >= 0; i--) {

                if (
                    now - logs[i].created >
                    logs[i].duration
                ) {
                    logs.splice(i, 1);
                }
            }

            const ordered = [
                ...logs.filter(log => !log.personal),
                ...logs.filter(log => log.personal)
            ];

            for (const log of ordered) {

                const age = now - log.created;

                const arrival = smooth(age / 400);

                const fade = 1 - smooth(
                    (age - log.duration * .65) /
                    (log.duration * .35)
                );

                const alpha =
                    opacity *
                    log.opacity *
                    fade *
                    arrival;

                ctx.font = `${log.size}px monospace`;
                ctx.textAlign = "left";
                ctx.textBaseline = "middle";

                const width = Math.max(
                    1,
                    Math.min(
                        ctx.measureText(log.text).width,
                        w - log.x - 4
                    )
                );

                ctx.fillStyle =
                    `rgba(12,0,6,${alpha * .85})`;

                ctx.fillRect(
                    log.x - 3,
                    log.y - log.size / 2,
                    width + 6,
                    log.size + 3
                );

                ctx.fillStyle = log.personal
                    ? `rgba(255,125,155,${alpha})`
                    : `rgba(255,35,75,${alpha})`;

                ctx.fillText(
                    log.text,
                    log.x,
                    log.y,
                    width
                );
            }
        }

        function revealPersonal(now) {

            if (
                mode !== "corrupt" ||
                intensity < .28 ||
                intensity > .72
            ) return;

            if (now - lastPersonal < 1900) return;

            lastPersonal = now;

            const message =
                pendingPersonal.shift() ||
                pick(personalMessages);

            spawnError(redact(message), true);
        }

        function removePersonal() {

            for (let i = logs.length - 1; i >= 0; i--) {

                if (logs[i].personal) {
                    logs.splice(i, 1);
                }
            }
        }

        /* Corrupt chat text */

        function corruptText(level) {

            if (!chat || reduced) return;

            const elements = chat.querySelectorAll(
                ".message, .chat-header h2, .chat-header span"
            );

            elements.forEach(element => {

                if (
                    element.textContent !==
                    element.dataset.lastCorruption
                ) {

                    element.dataset.originalText =
                        element.textContent;
                }

                const original =
                    element.dataset.originalText ||
                    element.textContent;

                const corrupted = Array.from(
                    original
                ).map(char => {

                    if (char === " ") return char;

                    return random() < level * .85
                        ? character()
                        : char;

                }).join("");

                element.textContent = corrupted;

                element.dataset.lastCorruption =
                    corrupted;
            });
        }

        /* Localized glitch bands */

        function updateGlitches(level, now) {

            if (reduced) return;

            for (
                let i = glitchBands.length - 1;
                i >= 0;
                i--
            ) {

                if (
                    now - glitchBands[i].created > 850
                ) {
                    glitchBands.splice(i, 1);
                }
            }

            if (now - lastGlitch < 420) return;

            lastGlitch = now;

            if (
                level > .12 &&
                glitchBands.length < Math.ceil(level * 6)
            ) {

                glitchBands.push({
                    x: random() * w * .8,
                    y: random() * h,

                    width: 25 + random() * w * .45,
                    height: 2 + random() * 16,

                    shift:
                        (random() - .5) * 35 * level,

                    alpha: .08 + random() * .22,
                    created: now
                });
            }
        }

        function drawGlitches(level, now) {

            if (reduced) return;

            for (const band of glitchBands) {

                const age = now - band.created;

                if (age > 850) continue;

                const arrival = smooth(age / 180);

                const fade = 1 - smooth(
                    (age - 350) / 500
                );

                const alpha =
                    band.alpha *
                    level *
                    fade *
                    arrival;

                ctx.fillStyle =
                    `rgba(197,3,55,${alpha})`;

                ctx.fillRect(
                    band.x + band.shift,
                    band.y,
                    band.width,
                    band.height
                );

                ctx.fillStyle =
                    `rgba(70,10,45,${alpha})`;

                ctx.fillRect(
                    band.x - band.shift,
                    band.y + 2,
                    band.width * .8,
                    Math.max(1, band.height / 2)
                );

                ctx.font = "9px monospace";
                ctx.textAlign = "left";

                ctx.fillStyle =
                    `rgba(255,70,110,${alpha})`;

                ctx.fillText(
                    "01█0 ERR_0xFF ▓▒░ 101",
                    band.x,
                    band.y
                );
            }
        }

        /* Interface dissolves into characters */

        function drawInterface(level, now) {

            if (reduced || level <= 0) return;

            if (now - lastInterfaceTime > 100) {

                visibleInterface = Math.min(
                    1,
                    visibleInterface + .008
                );

                lastInterfaceTime = now;
            }

            ctx.font = "10px monospace";
            ctx.textAlign = "left";
            ctx.textBaseline = "middle";

            for (const slice of slices) {

                for (
                    let y = slice.y;
                    y < slice.y + slice.height;
                    y += 12
                ) {

                    for (
                        let x = slice.x;
                        x < slice.x + slice.width;
                        x += 9
                    ) {

                        const hash = Math.abs(
                            Math.sin(
                                x * 12.9898 +
                                y * 78.233
                            ) * 43758.5453
                        );

                        const threshold =
                            hash - Math.floor(hash);

                        const density =
                            visibleInterface *
                            level * .7;

                        if (threshold > density) continue;

                        const shift =
                            Math.sin(y * .3) *
                            level * 8;

                        const alpha = smooth(
                            (density - threshold) / .08
                        );

                        ctx.fillStyle = slice.user
                            ? `rgba(255,65,100,${
                                level * .85 * alpha
                            })`
                            : `rgba(197,3,55,${
                                level * .7 * alpha
                            })`;

                        ctx.fillText(
                            character(),
                            x + shift,
                            y
                        );
                    }
                }
            }
        }

        /* Characters appear one by one */

        function drawBinary(level, frozen, now) {

            if (level <= 0) return;

            const target = Math.floor(
                particles.length * clamp(level)
            );

            if (!nextCharacterAt) {
                nextCharacterAt = now;
            }

            if (visibleCharacters >= target) {

                nextCharacterAt = now;

            } else {

                let added = 0;

                while (
                    visibleCharacters < target &&
                    now >= nextCharacterAt &&
                    added < 4
                ) {

                    particles[visibleCharacters].born =
                        nextCharacterAt;

                    visibleCharacters++;
                    nextCharacterAt += ASCII_INTERVAL;
                    added++;
                }

                if (now - nextCharacterAt > 100) {
                    nextCharacterAt = now;
                }
            }

            ctx.font = "10px monospace";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";

            for (let i = 0; i < visibleCharacters; i++) {

                const p = particles[i];

                const arrival = smooth(
                    (now - p.born) / 450
                );

                const alpha =
                    p.alpha *
                    Math.min(1, level + .2) *
                    arrival;

                ctx.fillStyle =
                    `rgba(220,20,60,${alpha})`;

                ctx.fillText(
                    frozen ? p.digit : p.char,
                    p.x,
                    p.y
                );
            }
        }

        /* =====================================
           HAPPY BIRTHDAY — GHOST SIGNAL
           ===================================== */

        const terminalSymbols = "#%+*░▒▓";

        const terminalGlyphs = Array.from(
            terminalText
        ).map((char, index) => ({

            char,
            index,

            revealAt: 200 + index * 120,
            decryptAt: 700 + index * 150,

            phase: random() * Math.PI * 2
        }));

        function drawTerminalMessage(elapsed, now) {

            const fontSize = Math.min(24, w * .048);

            const centerX = w / 2;
            const centerY = h / 2;

            const appearance = smooth(elapsed / 2200);

            const fade = 1 - smooth(
                (elapsed - 6800) / 3700
            );

            const opacity = appearance * fade;

            if (opacity <= 0) return;

            ctx.save();

            ctx.font =
                `${fontSize}px "Courier New", monospace`;

            ctx.textAlign = "center";
            ctx.textBaseline = "middle";

            const glow = ctx.createRadialGradient(
                centerX,
                centerY,
                0,
                centerX,
                centerY,
                Math.max(1, w * .45)
            );

            glow.addColorStop(
                0,
                `rgba(197,3,55,${opacity * .15})`
            );

            glow.addColorStop(1, "rgba(197,3,55,0)");

            ctx.fillStyle = glow;
            ctx.fillRect(0, 0, w, h);

            const spacing = 2;

            const totalWidth =
                ctx.measureText(terminalText).width +
                spacing * (terminalText.length - 1);

            let x = centerX - totalWidth / 2;

            terminalGlyphs.forEach(glyph => {

                const char = glyph.char;

                const width =
                    ctx.measureText(char).width;

                const reveal = smooth(
                    (elapsed - glyph.revealAt) / 1400
                );

                const decrypt = reduced
                    ? 1
                    : smooth(
                        (elapsed - glyph.decryptAt) / 1400
                    );

                const breathing = reduced
                    ? 1
                    : .94 + Math.sin(now * .0015) * .06;

                const alpha =
                    opacity * reveal * breathing;

                const float = reduced
                    ? 0
                    : Math.sin(
                        now * .0009 +
                        glyph.index * .25
                    ) * 1.8;

                const glyphX = x + width / 2;

                const glyphY =
                    centerY + float - (1 - reveal) * 3;

                if (char !== " ") {

                    const tick = Math.floor(elapsed / 360);

                    const noise = (
                        Math.sin(
                            glyph.index * 12.7 +
                            tick * 3.1 +
                            glyph.phase
                        ) + 1
                    ) / 2;

                    const symbol = terminalSymbols[
                        Math.min(
                            terminalSymbols.length - 1,
                            Math.floor(
                                noise * terminalSymbols.length
                            )
                        )
                    ];

                    const scrambleAlpha =
                        alpha * (1 - decrypt);

                    if (scrambleAlpha > .001) {

                        ctx.shadowColor = "#C50337";
                        ctx.shadowBlur = 10;

                        ctx.fillStyle =
                            `rgba(255,69,105,${
                                scrambleAlpha * .5
                            })`;

                        ctx.fillText(
                            symbol,
                            glyphX,
                            glyphY
                        );
                    }

                    const clearAlpha = alpha * decrypt;

                    ctx.shadowColor = "#C50337";
                    ctx.shadowBlur = 22 * clearAlpha;

                    ctx.fillStyle =
                        `rgba(255,69,105,${clearAlpha})`;

                    ctx.fillText(
                        char,
                        glyphX,
                        glyphY
                    );
                }

                x += width + spacing;
            });

            ctx.restore();
        }

        /* =====================================
           GALAXY RECONSTRUCTION
           ===================================== */

        const transitionCount =
            w <= 600 ? 1600 : 2600;

        const step = Math.max(
            1,
            Math.ceil(
                galaxyPoints.length / transitionCount
            )
        );

        const transitionPoints = galaxyPoints.filter(
            (_, index) => index % step === 0
        );

        function assignParticles() {

            const pool = particles.slice(
                0,
                visibleCharacters
            );

            for (let i = pool.length - 1; i > 0; i--) {

                const j = Math.floor(
                    random() * (i + 1)
                );

                [pool[i], pool[j]] =
                    [pool[j], pool[i]];
            }

            transitionPoints.forEach((point, index) => {

                const source = pool[index];

                if (source) {

                    source.used = true;

                    point.sx = source.x;
                    point.sy = source.y;

                    point.digit = source.digit;
                    point.sourceAlpha = source.alpha;

                } else {

                    point.sx = random() * w;
                    point.sy = random() * h;
                    point.sourceAlpha = 0;
                }
            });
        }

        function project(point) {

            const size = Math.min(
                w,
                h * .76,
                650
            );

            const scale = size / 800;

            return {
                x: w / 2 + (point.x - 400) * scale,
                y: h * .43 + (point.y - 400) * scale,
                scale
            };
        }

        /* =====================================
           MAIN ANIMATION
           ===================================== */

        function animate(now) {

            if (now - previousFrame < 33) {

                requestAnimationFrame(animate);
                return;
            }

            previousFrame = now;

            ctx.clearRect(0, 0, w, h);

            /* PHASE 1 — CORRUPTION */

            if (mode === "corrupt") {

                if (intensity > 0) {

                    if (now - lastUpdate > 200) {

                        lastUpdate = now;

                        captureInterface();

                        if (intensity > .18) {
                            corruptText(intensity);
                        }

                        if (chat && !reduced) {

                            chat.style.filter =
                                `blur(${intensity * .35}px)`;
                        }

                        for (
                            let i = 0;
                            i < visibleCharacters;
                            i++
                        ) {

                            if (
                                random() <
                                intensity * .65
                            ) {

                                particles[i].char =
                                    character();
                            }
                        }
                    }

                    jitterChat(now, intensity);

                    const errorInterval =
                        1000 - intensity * 750;

                    if (
                        intensity > .08 &&
                        now - lastError > errorInterval
                    ) {

                        lastError = now;
                        spawnError();
                    }

                    revealPersonal(now);

                    if (intensity > .72) {
                        removePersonal();
                    }

                    updateGlitches(intensity, now);

                    ctx.fillStyle =
                        `rgba(8,0,5,${intensity * .25})`;

                    ctx.fillRect(0, 0, w, h);

                    if (!reduced) {

                        drawInterface(
                            intensity * .75,
                            now
                        );

                        drawBinary(
                            intensity * .75,
                            false,
                            now
                        );

                        drawGlitches(intensity, now);
                    }

                    drawErrors(
                        Math.min(1, .65 + intensity),
                        now
                    );

                    if (chat) {

                        chat.style.opacity =
                            1 - intensity * .45;
                    }
                }
            }

            /* PHASE 2 — COLLAPSE */

            else if (mode === "collapse") {

                const elapsed = now - collapseAt;

                const duration = reduced
                    ? 4500
                    : COLLAPSE_DURATION;

                const progress = clamp(
                    elapsed / duration
                );

                const ease = smooth(progress);

                const terminalTime =
                    progress * COLLAPSE_DURATION;

                removePersonal();

                if (now - lastUpdate > 220) {

                    lastUpdate = now;

                    corruptText(1);

                    for (
                        let i = 0;
                        i < visibleCharacters;
                        i++
                    ) {

                        const p = particles[i];

                        p.char = progress > .65
                            ? p.digit
                            : character();
                    }
                }

                if (
                    progress < .65 &&
                    now - lastError > 250
                ) {

                    lastError = now;
                    spawnError();
                }

                if (chat) {

                    chat.style.opacity =
                        .55 * (1 - ease);

                    if (!reduced) {

                        jitterChat(now, 1 - ease);
                    }
                }

                ctx.fillStyle =
                    `rgba(8,5,9,${.3 + ease * .7})`;

                ctx.fillRect(0, 0, w, h);

                if (!reduced) {

                    updateGlitches(1 - ease, now);

                    drawInterface(
                        (1 - ease) * .9,
                        now
                    );

                    drawGlitches(1 - ease, now);

                    ctx.globalAlpha =
                        1 - ease * .85;

                    drawBinary(
                        .75 + ease * .25,
                        progress > .65,
                        now
                    );

                    ctx.globalAlpha = 1;
                }

                drawErrors(1 - ease, now);

                const veil = ctx.createRadialGradient(
                    w / 2,
                    h / 2,
                    0,
                    w / 2,
                    h / 2,
                    Math.max(1, w * .45)
                );

                veil.addColorStop(
                    0,
                    `rgba(8,5,9,${
                        smooth(progress * 3) *
                        .75 *
                        (1 - smooth(
                            (progress - .7) / .3
                        ))
                    })`
                );

                veil.addColorStop(
                    1,
                    "rgba(8,5,9,0)"
                );

                ctx.fillStyle = veil;
                ctx.fillRect(0, 0, w, h);

                drawTerminalMessage(
                    terminalTime,
                    now
                );

                if (progress >= 1) {

                    if (chat) {

                        chat.hidden = true;
                        chat.style.transform = "";
                        chat.style.transition = "";
                        chat.style.filter = "";
                    }

                    logs.length = 0;
                    glitchBands.length = 0;

                    assignParticles();

                    morphAt = now;
                    mode = "morph";
                }
            }

            /* PHASE 3 — RECONSTRUCTION */

            else if (mode === "morph") {

                const duration = reduced
                    ? 1800
                    : RECONSTRUCTION_DURATION;

                const mix = clamp(
                    (now - morphAt) / duration
                );

                const ease = smooth(mix);

                const background =
                    ctx.createRadialGradient(
                        w / 2,
                        h * .43,
                        0,
                        w / 2,
                        h * .43,
                        Math.max(w, h) * .65
                    );

                background.addColorStop(
                    0,
                    "#30203C"
                );

                background.addColorStop(
                    .45,
                    "#151225"
                );

                background.addColorStop(
                    1,
                    "#05040C"
                );

                ctx.fillStyle = "#080509";
                ctx.fillRect(0, 0, w, h);

                ctx.globalAlpha = ease;

                ctx.fillStyle = background;
                ctx.fillRect(0, 0, w, h);

                ctx.globalAlpha = 1;

                /* Remaining red ASCII */

                ctx.font = "10px monospace";
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";

                for (
                    let i = 0;
                    i < visibleCharacters;
                    i++
                ) {

                    const p = particles[i];

                    if (p.used) continue;

                    const fade = 1 - smooth(
                        (mix - p.threshold * .2) / .8
                    );

                    const drift = reduced
                        ? 0
                        : Math.sin(Math.PI * ease) *
                            p.drift;

                    ctx.fillStyle =
                        `rgba(220,20,60,${
                            p.alpha * fade * .15
                        })`;

                    ctx.fillText(
                        p.digit,
                        p.x + drift,
                        p.y - ease * 35
                    );
                }

                /* Galaxy core glow */

                const coreGlow = smooth(
                    (mix - .15) / .85
                );

                const radius = Math.max(
                    1,
                    Math.min(w, h) * .22
                );

                const core = ctx.createRadialGradient(
                    w / 2,
                    h * .43,
                    0,
                    w / 2,
                    h * .43,
                    radius
                );

                core.addColorStop(
                    0,
                    `rgba(255,218,170,${coreGlow * .22})`
                );

                core.addColorStop(
                    .3,
                    `rgba(216,180,220,${coreGlow * .1})`
                );

                core.addColorStop(
                    1,
                    "rgba(216,180,220,0)"
                );

                ctx.fillStyle = core;
                ctx.fillRect(0, 0, w, h);

                /* ASCII particles move into position */

                for (const p of transitionPoints) {

                    const target = project(p);

                    const progress = smooth(
                        (mix - p.delay) /
                        (1 - p.delay)
                    );

                    const arc = reduced
                        ? 0
                        : Math.sin(
                            Math.PI * progress
                        ) * p.curve;

                    const x =
                        p.sx +
                        (target.x - p.sx) * progress +
                        arc;

                    const y =
                        p.sy +
                        (target.y - p.sy) * progress -
                        Math.abs(arc) * .4;

                    const size =
                        10 + (
                            Math.max(
                                1,
                                p.size * target.scale
                            ) - 10
                        ) * progress;

                    const alpha =
                        p.sourceAlpha * .15 +
                        (
                            p.alpha -
                            p.sourceAlpha * .15
                        ) * progress;

                    const color = mixColor(
                        [220, 20, 60],
                        p.color,
                        smooth((progress - .15) / .85)
                    );

                    ctx.font = `${size}px monospace`;

                    ctx.fillStyle =
                        `rgba(${color.join(",")},${alpha})`;

                    ctx.fillText(
                        progress > .8
                            ? p.char
                            : p.digit,
                        x,
                        y
                    );
                }

                /* Fade into completed galaxy */

                if (mix >= .55 && !galaxyScene) {

                    galaxyScene = createGalaxyScene(
                        root,
                        galaxyPoints
                    );
                }

                if (galaxyScene) {

                    galaxyScene.scene.style.opacity =
                        smooth((mix - .68) / .32);
                }

                if (mix >= 1) {

                    mode = "galaxy";

                    if (!galaxyScene) {

                        galaxyScene = createGalaxyScene(
                            root,
                            galaxyPoints
                        );
                    }

                    galaxyScene.scene.style.opacity = 1;

                    canvas.remove();

                    galaxyScene.revealStars();

                    particles.length = 0;
                    transitionPoints.length = 0;
                    galaxyPoints.length = 0;

                    logs.length = 0;
                    slices.length = 0;
                    pendingPersonal.length = 0;
                    glitchBands.length = 0;

                    window.removeEventListener(
                        "resize",
                        resize
                    );

                    if (collapseResolve) {

                        collapseResolve();
                        collapseResolve = null;
                    }

                    return;
                }
            }

            requestAnimationFrame(animate);
        }

        requestAnimationFrame(animate);

        /* =====================================
           PUBLIC CRASH CONTROLLER
           ===================================== */

        const controller = {

            setIntensity(value) {
                intensity = clamp(value);
            },

            addWarning(text, personal = false) {

                const birthdayFragment =
                    /^H[█4A]PPY B/i.test(text);

                if (personal || birthdayFragment) {

                    if (
                        mode === "corrupt" &&
                        intensity <= .72
                    ) {

                        pendingPersonal.push(text);
                    }

                    return;
                }

                spawnError(text);
            },

            collapse() {

                if (collapsePromise) {
                    return collapsePromise;
                }

                captureInterface();

                intensity = 1;

                collapseAt = performance.now();
                mode = "collapse";

                collapsePromise = new Promise(resolve => {

                    collapseResolve = resolve;
                });

                return collapsePromise;
            }
        };

        root.crashController = controller;

        return controller;
    };

    /* =====================================
       GALAXY PREVIEW
       ===================================== */

    window.startBouquet = function () {

        if (
            document.getElementById("binary-bouquet")
        ) return;

        const crash = window.createCrashEffect();

        crash.setIntensity(1);
        crash.collapse();
    };

    /* =====================================
       INSTANT GALAXY PREVIEW
       ===================================== */

    window.startGalaxyPreview = function () {

        if (
            document.getElementById("binary-bouquet")
        ) return;

        const root = document.createElement("div");

        root.id = "binary-bouquet";

        document.body.appendChild(root);

        const points = generateGalaxy();

        const galaxy = createGalaxyScene(
            root,
            points
        );

        galaxy.scene.style.opacity = 1;

        galaxy.revealStars();
    };

    document.addEventListener(
        "DOMContentLoaded",
        () => {

            const params = new URLSearchParams(
                window.location.search
            );

            if (!params.has("galaxy")) return;

            [
                "install-screen",
                "terminal",
                "chat-screen"
            ].forEach(id => {

                const element =
                    document.getElementById(id);

                if (element) {
                    element.hidden = true;
                }
            });

            window.startGalaxyPreview();
        }
    );

})();