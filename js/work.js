const workProjects = [

    {

        "category": "SHORT FILM",

        "title": "THE FOUR HORSEMAN",

        "description": "<strong>TFH</strong> is a short film produced in Sydney, Australia, in 2025.<br><br>It reinterprets <span class=\"work-highlight\">the four horsemen of the Apocalypse</span> through a contemporary lens, exploring war, famine, pestilence and death as forces embedded in everyday life through symbolic imagery and visual storytelling.",

        "id": "1233166026",

        "cover": "./images/work/tfh.jpg"

    },

    {

        "category": "ANIMATION REEL",

        "title": "ANIMATION REEL",

        "description": "A collection of <strong>2D</strong> and <strong>3D</strong> animation projects exploring movement, composition, texture and visual experimentation.<br><br>The reel brings together different techniques and aesthetics, <span class=\"work-highlight\">highlighting the creative possibilities of animation.</span>",

        "id": "1249476386",

        "cover": "./images/work/animation-reel.jpg"

    },

    {

        "category": "3D ANIMATION",

        "title": "ONE",

        "description": "<strong>ONE</strong> is an experimental animation created in Blender, <span class=\"work-highlight\">inspired by The Substance.</span><br><br>The piece explores organic forms, textures and movement, creating an immersive and surreal visual experience.",

        "id": "1250490641",

        "cover": "./images/work/one.jpg"

    },

    {

        "category": "2D ANIMATION",

        "title": "GRAVITY",

        "description": "<strong>GRAVITY</strong> was born out of a curiosity about quantum physics and <span class=\"work-highlight\">aims to explain the concept of gravity in the simplest way possible.</span><br><br>Through animation, the project explores the curvature of spacetime, translating complex concepts of relativity into a more accessible visual experience.",

        "id": "1250490758",

        "cover": "./images/work/gravity.jpg"

    },
    {
        category: "PHOTOGRAPHY",
        title: "AM I PRETTY NOW?",
        description: "<strong>Am I Pretty Now?</strong> is a photographic series that <span class=\"work-highlight\">questions beauty standards</span> and the relationship between appearance and self-perception.<br><br>Through six images, the project explores the pressure to conform to ideals of beauty.",
        cover: "./images/work/aipn-01.jpg",
        photos: Array.from({ length: 6 }, (_, i) => `./images/work/aipn-${String(i + 1).padStart(2, '0')}.jpg`)
    }

];

(() => {

const track = document.querySelector('#work');

    if (!track) return;

const q = s => track.querySelector(s);

const panel = q('.work-section');

const media = q('.work-media');

const cover = q('.work-cover');

const embed = q('.work-embed');

const start = q('.work-start');

const controls = q('.work-controls');

const interact = q('.work-interact');

const seek = q('.work-seek');

const time = q('.work-time');

const toggle = q('.work-toggle');

const sound = q('.work-sound');

const error = q('.work-error');
    const gallery = q('.work-gallery-controls');
    const photoCount = q('.work-photo-count');
    let photoIndex = 0;

    function showPhoto(index) {
        const project = workProjects[active];
        if (!project.photos) return;
        photoIndex = (index + project.photos.length) % project.photos.length;
        cover.src = project.photos[photoIndex];
        cover.alt = `${project.title} — ${photoIndex + 1}/${project.photos.length}`;
        photoCount.textContent = `${String(photoIndex + 1).padStart(2, '0')}/${String(project.photos.length).padStart(2, '0')}`;
    }
    q('.work-photo-prev').addEventListener('click', () => showPhoto(photoIndex - 1));
    q('.work-photo-next').addEventListener('click', () => showPhoto(photoIndex + 1));

const buttons = [

        ...track.querySelectorAll('.work-category')

    ];

let active = 0;

let player = null;

let generation = 0;

let timer = 0;

let duration = 0;

let paused = true;

let muted = false;

let step = 1;

let travel = 0;

let seeking = false;

let sdkPromise;

let scrollFrame = 0;

const reduce = matchMedia(

        '(prefers-reduced-motion: reduce)'

    );

const fmt = t => {

        t = Math.max(0, Math.floor(t || 0));

        return String(

            Math.floor(t / 60)

        ).padStart(2, '0') + ':' +

        String(t % 60).padStart(2, '0');

    };

/* =========================================

       CONTROLES DEL REPRODUCTOR

    ========================================= */

function show() {

        controls.classList.remove('is-idle');

        clearTimeout(timer);

        if (!paused) {

            timer = setTimeout(() => {

                if (

                    !controls.contains(

                        document.activeElement

                    )

                ) {

                    controls.classList.add('is-idle');

                }

            }, 2200);

        }

    }

/* =========================================

       DETENER VIDEO

    ========================================= */

function stop() {

        generation++;

        clearTimeout(timer);

const old = player;

        player = null;

        if (old) {

            old.destroy().catch(() => {});

        }

        embed.replaceChildren();

        cover.hidden = false;

        start.hidden = false;

        controls.hidden = true;

        interact.hidden = true;

        error.hidden = true;

        paused = true;

        muted = false;

        seeking = false;

        duration = 0;

        seek.value = 0;

        time.textContent = '00:00 / 00:00';

    }

/* =========================================

       CAMBIO DE PROYECTO

    ========================================= */

/* =========================================

       WORK — TEXTOS CON SCROLL CONTINUO

    ========================================= */

const details = q('.work-details');

const slides = workProjects.map((project, index) => {

const slide = document.createElement('div');

        slide.className = 'work-detail-slide';

const number = document.createElement('div');

const title = document.createElement('div');

const description = document.createElement('p');

        number.className = 'work-project-number';

        title.className = 'work-project-name';

        description.className = 'work-project-description';

        number.textContent = String(index + 1).padStart(2, '0');

        title.textContent = project.title;

        description.innerHTML = project.description;

        [number, title, description].forEach((element, n) => {

            element.dataset.workText = `${index}-${n}`;

            slide.appendChild(element);

        });

        slide.setAttribute('aria-hidden', String(index !== 0));

        return slide;

    });

    details.replaceChildren(...slides);

    details.classList.add('work-details--scrub');

// Carrete del reproductor: una ranura por proyecto que avanza
// en sentido inverso a los textos de .work-details.
const display = q('.work-display');
const playerEl = q('.work-player');
const reel = document.createElement('div');
    reel.className = 'work-reel';
const reelSlots = workProjects.map((project, index) => {
const slot = document.createElement('div');
        slot.className = 'work-reel-slot';
const preview = document.createElement('div');
        preview.className = 'work-player work-reel-preview';
        preview.setAttribute('aria-hidden', 'true');
const frame = document.createElement('div');
        frame.className = 'work-media' + (project.photos ? ' is-gallery' : '');
const img = document.createElement('img');
        img.className = 'work-cover';
        img.src = project.cover;
        img.alt = '';
        img.loading = 'lazy';
        frame.appendChild(img);
        if (project.photos) {
const bar = gallery.cloneNode(true);
            bar.hidden = false;
            bar.removeAttribute('aria-label');
            bar.querySelector('.work-photo-count').textContent =
                `01/${String(project.photos.length).padStart(2, '0')}`;
            bar.querySelectorAll('button').forEach(b => { b.tabIndex = -1; });
            frame.appendChild(bar);
        } else {
const play = document.createElement('span');
            play.className = 'work-start';
            play.innerHTML = start.innerHTML;
            frame.appendChild(play);
        }
        preview.appendChild(frame);
        slot.appendChild(preview);
        slot.inert = true;
        reel.appendChild(slot);
        return slot;
    });
    display.replaceChildren(reel);
    display.classList.add('work-display--reel');
function placePlayer(i) {
        reelSlots.forEach((slot, n) => {
            slot.inert = n !== i;
            slot.querySelector('.work-reel-preview').hidden = n === i;
        });
        reelSlots[i].appendChild(playerEl);
    }
    placePlayer(0);
let reelHeight = 0;




const textNodes = [...details.querySelectorAll('[data-work-text]')];

let slideHeight = 0;

let stickyTop = 0;

let lastProgress = -1;

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));



// Mantener las copias del cursor dentro de la columna derecha.

function syncTextCursor() {

const layer = document.getElementById('c48-foreground-copy');

        if (!layer) return;

const bounds = details.getBoundingClientRect();

        textNodes.forEach(source => {

const clone = layer.querySelector(`[data-work-text="${source.dataset.workText}"]`);

            if (!clone) return;

const r = source.getBoundingClientRect();

const top = Math.max(0, bounds.top - r.top);

const bottom = Math.max(0, r.bottom - bounds.bottom);

const left = Math.max(0, bounds.left - r.left);

const right = Math.max(0, r.right - bounds.right);

            clone.style.setProperty('left', `${r.left}px`, 'important');

            clone.style.setProperty('top', `${r.top}px`, 'important');

            clone.style.setProperty('width', `${r.width}px`, 'important');

            clone.style.setProperty('height', `${r.height}px`, 'important');

            clone.style.setProperty('clip-path', `inset(${top}px ${right}px ${bottom}px ${left}px)`, 'important');

            clone.dataset.workClipped = 'true';

        });

    }



function render(i) {

        if (i === active) return;

        stop();

        active = i;

const p = workProjects[i];

        cover.src = p.cover;

        cover.alt = p.title;
        media.classList.toggle('is-gallery', Boolean(p.photos));
        gallery.hidden = !p.photos;
        start.hidden = Boolean(p.photos);
        if (p.photos) showPhoto(0);

        placePlayer(i);
        slides.forEach((slide, n) => {

            slide.setAttribute('aria-hidden', String(n !== i));

        });

        buttons.forEach((b, n) => {

            b.classList.toggle('is-active', n === i);

            b.setAttribute('aria-current', String(n === i));

        });

    }



function measure() {

        step = Math.max(390, window.innerHeight * 1.2);

        travel = step * (workProjects.length - 1 + 0.35);

        slideHeight = details.clientHeight;
        reelHeight = display.clientHeight;

        stickyTop = Math.min(0, window.innerHeight - panel.offsetHeight);

        panel.style.setProperty('--work-sticky-top', `${stickyTop}px`);

const nextHeight = (panel.offsetHeight + travel) + 'px';

        if (track.style.height !== nextHeight) {

            track.style.height = nextHeight;

        }

        panel.style.removeProperty('transform');

        lastProgress = -1;

        update();

        requestAnimationFrame(syncTextCursor);

    }



function update() {

        if (document.fullscreenElement || document.webkitFullscreenElement) return;

const rect = track.getBoundingClientRect();

const offset = clamp(stickyTop - rect.top, 0, travel);

const raw = clamp(offset / step, 0, workProjects.length - 1);

const base = Math.floor(raw);

const fraction = raw - base;

// Breve pausa visual a cada lado, sin temporizadores ni fades.

const progress = reduce.matches

            ? Math.round(raw)

            : base + clamp((fraction - 0.15) / 0.7, 0, 1);

        if (progress !== lastProgress) {

            slides.forEach((slide, i) => {

                slide.style.transform = `translate3d(0, ${(i - progress) * slideHeight}px, 0)`;

            });

            reelSlots.forEach((slot, i) => {
                slot.style.transform = `translate3d(0, ${(progress - i) * reelHeight}px, 0)`;
            });
            lastProgress = progress;

        }

const next = clamp(Math.round(raw), 0, workProjects.length - 1);

        render(next);

        syncTextCursor();

        if ((rect.bottom <= 0 || rect.top >= window.innerHeight) && !workProjects[active].photos && start.hidden) {

            stop();

        }

    }



function onScroll() {

        if (scrollFrame) return;

        scrollFrame = requestAnimationFrame(() => {

            scrollFrame = 0;

            update();

        });

    }



    buttons.forEach((b, i) => {

        b.addEventListener('click', () => {

const y = window.scrollY + track.getBoundingClientRect().top - stickyTop + i * step;

            window.scrollTo({ top: y, behavior: reduce.matches ? 'auto' : 'smooth' });

        });

    });



    window.addEventListener('scroll', onScroll, { passive: true });


    window.addEventListener('resize', measure, { passive: true });

    document.addEventListener('fullscreenchange', onScroll);

    document.addEventListener('webkitfullscreenchange', onScroll);

    reduce.addEventListener?.('change', onScroll);

    if (window.ResizeObserver) {

        new ResizeObserver(measure).observe(panel);

    }

    document.fonts?.ready.then(measure);

// El cursor original se inicializa después de work.js.

    window.addEventListener('load', () => {

        requestAnimationFrame(syncTextCursor);

    }, { once: true });

    measure();



function sdk() {

        if (window.Vimeo?.Player) {

            return Promise.resolve();

        }

        if (!sdkPromise) {

            sdkPromise = new Promise(

                (resolve, reject) => {

const s =

                        document.createElement('script');

                    s.src =

                        'https://player.vimeo.com/api/player.js';

                    s.onload = resolve;

                    s.onerror = () => {

                        sdkPromise = null;

                        s.remove();

                        reject(

                            new Error('SDK unavailable')

                        );

                    };

                    document.head.append(s);

                }

            );

        }

        return sdkPromise;

    }

/* =========================================

       ERROR DE REPRODUCCIÓN

    ========================================= */

function fail() {

        stop();

        error.hidden = false;

        error.querySelector('a').href =

            'https://vimeo.com/' +

            workProjects[active].id;

    }

/* =========================================

       ESTADO PLAY / PAUSE

    ========================================= */

function setPaused(v) {

        paused = v;

        toggle.textContent =

            v ? '▶' : 'Ⅱ';

        toggle.setAttribute(

            'aria-label',

            v ? 'Play' : 'Pause'

        );

        show();

    }

/* =========================================

       INICIAR REPRODUCCIÓN

    ========================================= */

    start.addEventListener('click', async () => {
        if (workProjects[active].photos) return;

const token = ++generation;

const p = workProjects[active];

        start.hidden = true;

        error.hidden = true;

        try {

            await sdk();

            if (token !== generation) return;

const frame =

                document.createElement('iframe');

            frame.src =

                'https://player.vimeo.com/video/' +

                p.id +

                '?controls=0' +

                '&title=0' +

                '&byline=0' +

                '&portrait=0' +

                '&badge=0' +

                '&autoplay=1' +

                '&playsinline=1';

            frame.title = p.title;

            frame.allow =

                'autoplay; fullscreen; picture-in-picture';

            frame.allowFullscreen = true;

            embed.append(frame);

const instance =

                new Vimeo.Player(frame);

            player = instance;

/* PLAY */

            instance.on('play', () => {

                if (player === instance) {

                    setPaused(false);

                }

            });

/* PAUSE */

            instance.on('pause', () => {

                if (player === instance) {

                    setPaused(true);

                }

            });

/* VIDEO TERMINADO */

            instance.on('ended', () => {

                if (player === instance) {

                    setPaused(true);

                }

            });

/* ERROR */

            instance.on('error', () => {

                if (player === instance) {

                    fail();

                }

            });

/* DURACIÓN Y PROGRESO */

            instance.on('timeupdate', e => {

                if (player !== instance) return;

                duration = e.duration || duration;

                seek.max = duration || 1;

                if (!seeking) {

                    seek.value = e.seconds;

                }

                time.textContent =

                    fmt(e.seconds) +

                    ' / ' +

                    fmt(duration);

            });

            await instance.ready();

            if (token !== generation) return;

            duration =

                await instance.getDuration();

            if (token !== generation) return;

            seek.max = duration || 1;

            time.textContent =

                '00:00 / ' + fmt(duration);

            cover.hidden = true;

            controls.hidden = false;

            interact.hidden = false;

            sound.textContent = 'SOUND ON';

            sound.setAttribute(

                'aria-label',

                'Mute'

            );

            setPaused(true);

            instance.play().catch(() => {});

        } catch (e) {

            if (token === generation) {

                fail();

            }

        }

    });

/* =========================================

       BOTÓN PLAY / PAUSE

    ========================================= */

function togglePlay() {

        if (player) {

            (

                paused

                    ? player.play()

                    : player.pause()

            ).catch(() => {});

        }

        show();

    }

    toggle.addEventListener(

        'click',

        togglePlay

    );

    interact.addEventListener('click', () => {

        if (

            controls.classList.contains('is-idle')

        ) {

            show();

        } else {

            togglePlay();

        }

    });

/* =========================================

       CONTROLES VISIBLES AL INTERACTUAR

    ========================================= */

    media.addEventListener(

        'pointermove',

        show

    );

    media.addEventListener(

        'pointerleave',

        show

    );

    media.addEventListener(

        'focusin',

        show

    );

/* =========================================

       BARRA DE REPRODUCCIÓN

    ========================================= */

    seek.addEventListener('input', () => {

        seeking = true;

        time.textContent =

            fmt(+seek.value) +

            ' / ' +

            fmt(duration);

        show();

    });

    seek.addEventListener('change', () => {

        if (player) {

            player.setCurrentTime(+seek.value)

                .catch(() => {})

                .finally(() => {

                    seeking = false;

                });

        } else {

            seeking = false;

        }

    });

/* =========================================

       CONTROL DE SONIDO

    ========================================= */

    sound.addEventListener('click', async () => {

const instance = player;

        if (!instance) return;

        try {

            await instance.setMuted(!muted);

            if (player !== instance) return;

            muted = !muted;

            sound.textContent =

                muted ? 'SOUND OFF' : 'SOUND ON';

            sound.setAttribute(

                'aria-label',

                muted ? 'Unmute' : 'Mute'

            );

            show();

        } catch (e) {}

    });

/* =========================================

       PANTALLA COMPLETA

    ========================================= */

    q('.work-full').addEventListener('click', () => {

        if (document.fullscreenElement) {

            document.exitFullscreen();

        } else if (media.requestFullscreen) {

            media.requestFullscreen()

                .catch(() =>

                    player?.requestFullscreen()

                        .catch(() => {})

                );

        } else if (media.webkitRequestFullscreen) {

            media.webkitRequestFullscreen();

        } else {

            player?.requestFullscreen()

                .catch(() => {});

        }

    });

})();

