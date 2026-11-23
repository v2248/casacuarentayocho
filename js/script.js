
/* =========================================
   CASA 48 — LIGHT / DARK MODE
========================================= */

const TOOGLE_BUTTON = document.getElementById(
    'toggle-theme-btn'
);

if (TOOGLE_BUTTON) {
    TOOGLE_BUTTON.addEventListener('click', () => {
        document.body.classList.toggle('dark-theme');
    });
}


/* =========================================
   CASA 48 — WELCOME
   CUADRADOS ORIGINALES
========================================= */

(() => {

    const section = document.querySelector('#welcome-c48');

    if (!section || section.dataset.blocksReady === 'true') {
        return;
    }

    const base = section.querySelector('.welcome-layer--base');

    if (!base) return;

    section.dataset.blocksReady = 'true';

    let reveal = section.querySelector('.welcome-layer--reveal');

    if (!reveal) {
        reveal = base.cloneNode(true);

        reveal.classList.replace(
            'welcome-layer--base',
            'welcome-layer--reveal'
        );

        reveal.setAttribute('aria-hidden', 'true');
        section.appendChild(reveal);
    }

    const blocks = new Map();

    const holdTime = 900;
    const maxBlocks = 36;

    let lastPointer = null;
    let isOver = false;
    let blockSize = 80;


    function addBlock(x, y) {

        const key = `${
            Math.floor(x / blockSize)
        }:${
            Math.floor(y / blockSize)
        }`;

        blocks.delete(key);

        blocks.set(
            key,
            performance.now() + holdTime
        );

        while (blocks.size > maxBlocks) {
            blocks.delete(blocks.keys().next().value);
        }
    }


    function drawBlocks() {

        const now = performance.now();

        for (const [key, expiry] of blocks) {
            if (expiry < now) {
                blocks.delete(key);
            }
        }

        if (!blocks.size) {

            const empty =
                'linear-gradient(transparent,transparent)';

            reveal.style.maskImage = empty;
            reveal.style.webkitMaskImage = empty;

            return;
        }

        const pos = [...blocks.keys()].map(key =>
            key.split(':').map(Number)
        );

        const images = pos.map(
            () => 'linear-gradient(#000,#000)'
        ).join(',');

        const positions = pos.map(([x, y]) =>
            `${x * blockSize}px ${y * blockSize}px`
        ).join(',');

        const sizes = pos.map(
            () => `${blockSize}px ${blockSize}px`
        ).join(',');

        reveal.style.maskImage = images;
        reveal.style.webkitMaskImage = images;

        reveal.style.maskPosition = positions;
        reveal.style.webkitMaskPosition = positions;

        reveal.style.maskSize = sizes;
        reveal.style.webkitMaskSize = sizes;

        reveal.style.maskRepeat = 'no-repeat';
        reveal.style.webkitMaskRepeat = 'no-repeat';
    }


    section.addEventListener('pointerenter', () => {
        isOver = true;
        lastPointer = null;
    });


    section.addEventListener('pointermove', event => {

        if (
            event.pointerType === 'touch' &&
            event.buttons === 0
        ) return;

        isOver = true;

        const rect = section.getBoundingClientRect();

        blockSize = Math.max(
            48,
            Math.min(110, Math.round(rect.width * 0.055))
        );

        const point = {
            x: event.clientX - rect.left,
            y: event.clientY - rect.top
        };

        if (lastPointer) {

            const distance = Math.hypot(
                point.x - lastPointer.x,
                point.y - lastPointer.y
            );

            const steps = Math.min(
                25,
                Math.max(
                    1,
                    Math.ceil(distance / (blockSize * 0.45))
                )
            );

            for (let i = 1; i <= steps; i++) {

                const t = i / steps;

                addBlock(
                    lastPointer.x + (point.x - lastPointer.x) * t,
                    lastPointer.y + (point.y - lastPointer.y) * t
                );
            }

        } else {
            addBlock(point.x, point.y);
        }

        lastPointer = point;

        drawBlocks();
    });


    section.addEventListener('pointerleave', () => {
        isOver = false;
        lastPointer = null;
    });


    window.setInterval(() => {

        if (!isOver && blocks.size === 0) return;

        if (isOver && lastPointer) {
            addBlock(lastPointer.x, lastPointer.y);
        }

        drawBlocks();

    }, 90);

    drawBlocks();

})();


/* =========================================
   CASA 48 — CURSOR ESTRELLA
   TODA LA PÁGINA

   VERDE ORIGINAL
   CONTORNO AMARILLO
   RECOLORACIÓN EN INTERSECCIONES
========================================= */

(() => {

    function init() {

        const source = document.querySelector('.site-shell');

        if (
            !source ||
            document.querySelector('#c48-color-portal')
        ) return;


        /* =====================================
           CONFIGURACIÓN
        ====================================== */

        const SIZE = 68;

        const POINTS = [
            '95,0',
            '147,89',
            '200,0',
            '181,104',
            '284,68',
            '201,136',
            '300,173',
            '196,174',
            '246,264',
            '166,197',
            '147,300',
            '129,197',
            '49,264',
            '98,174',
            '0,172',
            '95,137',
            '19,68',
            '114,104'
        ].join(' ');


        function svg(fill, stroke, sw) {

            const code = `
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="-6 -6 312 312"
                >
                    <polygon
                        points="${POINTS}"
                        fill="${fill}"
                        stroke="${stroke}"
                        stroke-width="${sw}"
                        stroke-linejoin="miter"
                    />
                </svg>
            `;

            return `url("data:image/svg+xml,${
                encodeURIComponent(code)
            }")`;
        }


        /* =====================================
           ESTRELLA VERDE
        ====================================== */

        let fill = document.querySelector(
            '.custom-cursor-oval'
        );

        if (!fill) {

            fill = document.createElement('div');

            fill.className = 'custom-cursor-oval';

            fill.setAttribute('aria-hidden', 'true');

            document.body.appendChild(fill);
        }


        /* =====================================
           CONTORNO AMARILLO INDEPENDIENTE
        ====================================== */

        const outline = document.createElement('div');

        outline.className = 'c48-cursor-outline';

        outline.setAttribute('aria-hidden', 'true');

        document.body.appendChild(outline);


        const appearance = {

            position: 'fixed',

            top: '0',
            left: '0',

            width: `${SIZE}px`,
            height: `${SIZE}px`,

            transform: 'translate(-50%, -50%)',

            border: '0',
            borderRadius: '0',

            backgroundColor: 'transparent',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            backgroundSize: 'contain',

            pointerEvents: 'none',

            visibility: 'hidden',

            opacity: '1',

            mixBlendMode: 'normal'
        };


        Object.assign(fill.style, appearance, {

            backgroundImage: svg(
                '#1b5308',
                'none',
                0
            ),

            zIndex: '2147483643'
        });


        Object.assign(outline.style, appearance, {

            backgroundImage: svg(
                'none',
                '#f9ff00',
                10
            ),

            zIndex: '2147483645'
        });


        /* =====================================
           CAPA DE RECOLORACIÓN
        ====================================== */

        const portal = document.createElement('div');

        portal.id = 'c48-color-portal';

        portal.setAttribute('aria-hidden', 'true');

        portal.inert = true;

        Object.assign(portal.style, {

            position: 'fixed',

            inset: '0',

            overflow: 'hidden',

            pointerEvents: 'none',

            visibility: 'hidden',

            background: 'transparent',

            zIndex: '2147483644'
        });


        /* =====================================
           COPIA VISUAL DEL CONTENIDO

           NO MODIFICA LA PÁGINA ORIGINAL
        ====================================== */

        const clone = source.cloneNode(true);

        clone.classList.add('c48-color-copy');

        clone.querySelectorAll(
            'script, canvas, .welcome-layer--reveal, .custom-cursor-oval'
        ).forEach(el => el.remove());

        clone.querySelectorAll('.peace-ready').forEach(el => {
            el.classList.remove('peace-ready');
        });

        clone.querySelectorAll('[id]').forEach(el => {
            el.removeAttribute('id');
        });


        Object.assign(clone.style, {

            position: 'absolute',

            left: '0',
            top: '0',

            width: '100%',

            margin: '0',

            background: 'transparent'
        });


        portal.appendChild(clone);

        document.body.appendChild(portal);


        /* =====================================
           MÁSCARA DE LA ESTRELLA
        ====================================== */

        const mask = svg('#ffffff', '#ffffff', 0);

        Object.assign(portal.style, {

            maskImage: mask,
            webkitMaskImage: mask,

            maskRepeat: 'no-repeat',
            webkitMaskRepeat: 'no-repeat',

            maskSize: `${SIZE}px ${SIZE}px`,
            webkitMaskSize: `${SIZE}px ${SIZE}px`,

            maskPosition: '-999px -999px',
            webkitMaskPosition: '-999px -999px'
        });


        /* =====================================
           PALETA DE COLOR CASA 48

           EL VERDE DE LA ESTRELLA NO CAMBIA
           SALVO DONDE CRUZA CONTENIDO
        ====================================== */

        const style = document.createElement('style');

        style.textContent = `

            @media (hover: hover) and (pointer: fine) {

                html,
                body,
                body * {
                    cursor: none !important;
                }
            }


            /* SIN FONDOS OPACOS EN LA COPIA */

            #c48-color-portal .site-shell,
            #c48-color-portal .masthead,
            #c48-color-portal .cover-grid,
            #c48-color-portal .grid-row,
            #c48-color-portal .grid-cell,
            #c48-color-portal .about-section,
            #c48-color-portal .about-inner,
            #c48-color-portal .work-section,
            #c48-color-portal .work-grid,
            #c48-color-portal .work-display,
            #c48-color-portal .work-sidebar,
            #c48-color-portal .work-details,
            #c48-color-portal .welcome-section,
            #c48-color-portal .welcome-layer--base,
            #c48-color-portal .welcome-layer--reveal,
            #c48-color-portal .theme-light,
            #c48-color-portal .theme-dark {

                background: transparent !important;
                background-color: transparent !important;
            }


            /* EVITAR DUPLICAR LÍNEAS DE RETÍCULA */

            #c48-color-portal .site-shell::before,
            #c48-color-portal .site-shell::after,
            #c48-color-portal .masthead::before,
            #c48-color-portal .masthead::after,
            #c48-color-portal .grid-row::after {

                background: transparent !important;
            }


            #c48-color-portal .grid-cell,
            #c48-color-portal .work-header,
            #c48-color-portal .work-sidebar,
            #c48-color-portal .work-details,
            #c48-color-portal .theme-switch {

                border-color: transparent !important;
            }


            /* LETRAS EN AMARILLO */

            #c48-color-portal .hero-word,
            #c48-color-portal .about-title,
            #c48-color-portal .about-description,
            #c48-color-portal .welcome-line,
            #c48-color-portal .work-category,
            #c48-color-portal .work-project-number,
            #c48-color-portal .work-project-name,
            #c48-color-portal .work-project-description,
            #c48-color-portal .theme-switch,
            #c48-color-portal .theme-light,
            #c48-color-portal .theme-dark {

                color: #f9ff00 !important;

                -webkit-text-fill-color: #f9ff00 !important;

                -webkit-text-stroke: 0 transparent !important;
            }


            /* LOGO 48 */

            #c48-color-portal .brand-logo {

                color: #f9ff00 !important;
            }


            /* ABOUT */

            #c48-color-portal .about-highlight {

                background: #ff00a4 !important;

                color: #f9ff00 !important;

                -webkit-text-fill-color: #f9ff00 !important;
            }


            #c48-color-portal .about-ellipse {

                border-color: #ff00a4 !important;
            }


            /* WORK */

            #c48-color-portal .work-header h2 {

                color: #ff5b00 !important;
            }


            /* WELCOME */

            #c48-color-portal .welcome-line--last,
            #c48-color-portal .welcome-line--last span {

                color: #ff5b00 !important;

                -webkit-text-fill-color: #ff5b00 !important;
            }


            /* ESTRELLA AZUL DE LA PORTADA */

            #c48-color-portal .cell-star polygon {

                fill: #ff5b00 !important;
            }


            #c48-color-portal .blue-star {

                background: #ff5b00 !important;
            }


            /* PEACE & LOVE */

            #c48-color-portal .peace-symbol {

                visibility: visible !important;

                stroke: #ff00a4 !important;
            }


            /* EVITAR DUPLICAR CRUZ FIJA */

            #c48-color-portal .crosshair {

                visibility: hidden !important;
            }


            /* DARK MODE */

            body.dark-theme
            #c48-color-portal .hero-word,

            body.dark-theme
            #c48-color-portal .welcome-line {

                color: #f9ff00 !important;

                -webkit-text-fill-color: #f9ff00 !important;
            }

        `;

        document.head.appendChild(style);


        /* =====================================
           ALINEACIÓN DE LA COPIA
        ====================================== */

        function sync() {

            const r = source.getBoundingClientRect();

            clone.style.top = `${r.top}px`;

            clone.style.left = `${r.left}px`;

            clone.style.width = `${r.width}px`;
        }

        sync();

        window.addEventListener(
            'scroll',
            sync,
            { passive: true }
        );

        window.addEventListener(
            'resize',
            sync,
            { passive: true }
        );


        /* =====================================
           MOVIMIENTO DEL CURSOR
        ====================================== */

        function move(event) {

            if (event.pointerType === 'touch') {
                hide();
                return;
            }

            fill.style.left =
                outline.style.left =
                `${event.clientX}px`;

            fill.style.top =
                outline.style.top =
                `${event.clientY}px`;

            fill.style.visibility =
                outline.style.visibility =
                'visible';


            const pos = `${
                event.clientX - SIZE / 2
            }px ${
                event.clientY - SIZE / 2
            }px`;


            portal.style.maskPosition = pos;

            portal.style.webkitMaskPosition = pos;

            portal.style.visibility = 'visible';

            sync();
        }


        /* =====================================
           OCULTAR AL SALIR
        ====================================== */

        function hide() {

            fill.style.visibility = 'hidden';

            outline.style.visibility = 'hidden';

            portal.style.visibility = 'hidden';
        }


        window.addEventListener(
            'pointermove',
            move,
            { passive: true }
        );


        document.addEventListener('pointerout', event => {

            if (!event.relatedTarget) {
                hide();
            }
        });


        window.addEventListener('blur', hide);

    }


    /* =====================================
       INICIAR CUANDO CARGUE EL HTML
    ====================================== */

    if (document.readyState === 'loading') {

        document.addEventListener(
            'DOMContentLoaded',
            init,
            { once: true }
        );

    } else {

        init();
    }

})();
