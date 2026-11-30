
const workProjects = [
  {
    "category": "SHORT FILM",
    "title": "THE FOUR HORSEMAN",
    "description": "T F H is a short film produced in Sydney, Australia, in 2025. It reinterprets the four horsemen of the Apocalypse through a contemporary lens, exploring war, famine, pestilence and death as forces embedded in everyday life through symbolic imagery and visual storytelling.",
    "id": "1233166026",
    "cover": "./images/work/tfh.png"
  },
  {
    "category": "ANIMATION REEL",
    "title": "ANIMATION REEL",
    "description": "A collection of 2D and 3D animation projects exploring movement, composition, texture and visual experimentation. The reel brings together different techniques and aesthetics, highlighting the creative possibilities of animation.",
    "id": "1249476386",
    "cover": "./images/work/animation-reel.jpg"
  },
  {
    "category": "3D ANIMATION",
    "title": "ONE",
    "description": "ONE is an experimental animation created in Blender, inspired by Try the Substance. The piece explores organic forms, textures and movement, creating an immersive and surreal visual experience.",
    "id": "1250490641",
    "cover": "./images/work/one.jpg"
  },
  {
    "category": "2D ANIMATION",
    "title": "GRAVITY",
    "description": "GRAVITY was born out of a curiosity about quantum physics and aims to explain the concept of gravity in the simplest way possible. Through animation, the project explores the curvature of spacetime, translating complex concepts of relativity into a more accessible visual experience.",
    "id": "1250490758",
    "cover": "./images/work/gravity.jpg"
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

    function render(i) {

        if (i === active) return;

        stop();

        active = i;

        const p = workProjects[i];

        cover.src = p.cover;
        cover.alt = p.title;

        q('.work-project-number').textContent =
            String(i + 1).padStart(2, '0');

        q('.work-project-name').textContent =
            p.title;

        q('.work-project-description').textContent =
            p.description;

        buttons.forEach((b, n) => {

            b.classList.toggle(
                'is-active',
                n === i
            );

            b.setAttribute(
                'aria-current',
                String(n === i)
            );

        });

    }

    function measure() {

        step = Math.max(
            260,
            window.innerHeight * .8
        );

        travel =
            step * (workProjects.length - 1);

        track.style.height =
            (panel.offsetHeight + travel) + 'px';

        update();

    }

    function update() {

        const r = track.getBoundingClientRect();

        const offset = Math.max(
            0,
            Math.min(travel, -r.top)
        );

        panel.style.transform =
            `translate(-50%, ${offset}px)`;

        render(
            Math.max(
                0,
                Math.min(
                    workProjects.length - 1,
                    Math.floor(offset / step + .5)
                )
            )
        );

        if (
            (r.bottom <= 0 ||
             r.top >= innerHeight) &&
            !start.hidden
        ) return;

        if (
            (r.bottom <= 0 ||
             r.top >= innerHeight) &&
            start.hidden
        ) stop();

    }

    buttons.forEach((b, i) => {

        b.addEventListener('click', () => {

            const y =
                window.scrollY +
                track.getBoundingClientRect().top +
                i * step;

            window.scrollTo({
                top: y,
                behavior: reduce.matches
                    ? 'instant'
                    : 'smooth'
            });

        });

    });

    window.addEventListener(
        'scroll',
        update,
        { passive: true }
    );

    window.addEventListener(
        'resize',
        measure,
        { passive: true }
    );

    if (window.ResizeObserver) {

        new ResizeObserver(measure)
            .observe(panel);

    }

    document.fonts?.ready.then(measure);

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

    function fail() {

        stop();

        error.hidden = false;

        error.querySelector('a').href =
            'https://vimeo.com/' +
            workProjects[active].id;

    }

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

    start.addEventListener('click', async () => {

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

            instance.on('play', () => {

                if (player === instance) {
                    setPaused(false);
                }

            });

            instance.on('pause', () => {

                if (player === instance) {
                    setPaused(true);
                }

            });

            instance.on('ended', () => {

                if (player === instance) {
                    setPaused(true);
                }

            });

            instance.on('error', () => {

                if (player === instance) {
                    fail();
                }

            });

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
