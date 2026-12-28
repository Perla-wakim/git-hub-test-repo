(function () {
    // ---------- settings you can change ----------
    const FAINT = 0.15;         // how visible the building is behind the text (0 to 1)
    const TURNS = 1;            // how many full turns while it gets built
    const END_ANGLE = -0.55;    // the side you see when it is finished
    const SIZE = 2.2;          // how big the building is
    const DOWN = 0.2;           // moves it up (bigger) or down (smaller)

    // ---------- colors ----------
    const WHITE = [0.95, 0.94, 0.92], DARK = [0.16, 0.17, 0.2], WOOD = [0.42, 0.25, 0.18],
          GREEN = [0.25, 0.5, 0.22], STONE = [0.72, 0.71, 0.69], GRASS = [0.55, 0.68, 0.4];

    // ---------- the building: every part is a box [x, y, z, width, height, depth] ----------
    // x = left/right, y = height from the ground, z = back/front
    const parts = [];   // each part also remembers when it gets built (0 to 1)

    function box(x, y, z, w, h, d, color, start, length) {
        parts.push({ x, y, z, w, h, d, color, start, length: length || 0.08 });
    }

    // a white block with windows on all four sides and plants on the roof
    function block(x, y, z, w, h, d, start, plants) {
        box(x, y, z, w, h, d, WHITE, start, 0.1);
        const floors = Math.max(1, Math.round(h));
        for (let f = 0; f < floors; f++) {
            const wy = y + (h / floors) * f + 0.18;
            const tall = (h / floors) * 0.66;
            const color = (f + Math.round(x + w)) % 3 === 0 ? WOOD : DARK;
            const when = start + 0.05 + f * 0.012;
            for (let c = 0; c < Math.floor(w); c++) {
                if ((c + f) % 3 === 2) continue;                       // leave some wall
                const wx = x - w / 2 + 0.5 + c * (w / Math.floor(w));
                box(wx, wy, z + d / 2, 0.45, tall, 0.06, color, when, 0.05);
                box(wx, wy, z - d / 2, 0.45, tall, 0.06, color, when, 0.05);
            }
            for (let c = 0; c < Math.floor(d); c++) {
                if ((c + f) % 3 === 1) continue;
                const wz = z - d / 2 + 0.5 + c * (d / Math.floor(d));
                box(x - w / 2, wy, wz, 0.06, tall, 0.45, color, when, 0.05);
                box(x + w / 2, wy, wz, 0.06, tall, 0.45, color, when, 0.05);
            }
        }
        if (plants) {
            box(x, y + h, z + d / 2 - 0.15, w * 0.9, 0.22, 0.25, GREEN, start + 0.12, 0.05);
            box(x + w / 2 - 0.15, y + h, z, 0.25, 0.22, d * 0.8, GREEN, start + 0.13, 0.05);
        }
    }

    // ground and base
    box(0, -0.25, 0, 11, 0.25, 9, GRASS, 0, 0.04);
    box(0.4, 0, -0.3, 6.6, 0.6, 4.6, STONE, 0.02);
    // front steps
    for (let i = 0; i < 5; i++) box(-3.2, 0, 3.9 - i * 0.32, 2.6, 0.12 * (i + 1), 0.32, STONE, 0.04 + i * 0.008);
    // the stacked blocks, from bottom to top
    block(-1.2, 0.6, 0.2, 2.6, 2, 3.2, 0.07, false);
    block(1.6, 0.6, -0.2, 3.0, 2, 3.0, 0.12, true);
    block(-0.9, 2.6, 0.0, 2.4, 2, 2.8, 0.21, false);
    block(1.5, 2.6, -0.4, 2.4, 1, 3.0, 0.26, true);
    block(1.1, 3.6, -0.2, 2.2, 2, 2.4, 0.34, false);
    block(-1.1, 4.6, 0.2, 2.0, 1, 3.0, 0.40, true);
    block(-0.3, 5.6, -0.1, 2.2, 1, 2.4, 0.48, false);
    block(1.3, 5.6, -0.4, 1.8, 1, 2.2, 0.53, true);
    block(-1.5, 6.6, 0.3, 2.8, 1.2, 2.6, 0.61, true);    // the box that sticks out on the left
    block(0.7, 6.6, -0.3, 1.8, 2, 2.0, 0.66, true);
    block(0.2, 8.6, -0.4, 1.4, 0.8, 1.6, 0.75, true);
    // gate house
    box(-4.3, 0, 1.4, 1.2, 1, 1.2, WHITE, 0.8);
    box(-4.3, 1, 1.4, 1.5, 0.1, 1.5, STONE, 0.84);
    box(-4.3, 0, 2.01, 0.35, 0.7, 0.04, DARK, 0.85);
    // palm trees: trunk, then leaves
    [[-2.5, 2.6, 4.2], [1.0, 2.2, 3.4], [2.9, 2.1, 4.0], [4.4, -1.0, 2.8]].forEach(([x, z, h], i) => {
        const when = 0.84 + i * 0.02;
        box(x, 0, z, 0.16, h, 0.16, WOOD, when, 0.06);
        box(x, h, z, 1.5, 0.1, 0.28, GREEN, when + 0.05, 0.04);
        box(x, h + 0.02, z, 0.28, 0.1, 1.5, GREEN, when + 0.05, 0.04);
        box(x, h + 0.08, z, 0.7, 0.22, 0.7, GREEN, when + 0.06, 0.04);
    });

    // ---------- drawing (WebGL, no library needed) ----------
    const VERTEX = `
        attribute vec3 position;
        uniform vec3 size, place, tint;
        uniform float angle, aspect, side, size_, down;
        varying vec3 color;
        void main() {
            vec3 p = position * size + place;
            float c = cos(angle), s = sin(angle);
            p = vec3(c * p.x + s * p.z, p.y - 4.2, c * p.z - s * p.x);
            // tilt the camera a little, to look down on the building
            float t = 0.22;
            p = vec3(p.x, cos(t) * p.y - sin(t) * p.z, sin(t) * p.y + cos(t) * p.z);
            float depth = 22.0 - p.z;
            float zoom = size_ * min(1.0, aspect * 0.9);   // smaller on narrow screens
            gl_Position = vec4(p.x * zoom / aspect, p.y * zoom + down * depth, (depth - 22.0) * depth / 14.0, depth);
            // light: top is brightest, sides are shaded
            float light = side < 0.5 ? 1.05 : side < 1.5 ? 0.9 : 0.72;
            color = tint * light;
        }`;
    const FRAGMENT = `
        precision mediump float;
        varying vec3 color;
        void main() { gl_FragColor = vec4(color, 1.0); }`;

    // the 6 faces of a box, standing on y = 0
    const A = -0.5, B = 0.5;
    const FACES = [
        { side: 0, q: [[A, 1, B], [B, 1, B], [B, 1, A], [A, 1, A]] },   // top
        { side: 1, q: [[A, 0, B], [B, 0, B], [B, 1, B], [A, 1, B]] },   // front
        { side: 1, q: [[B, 0, A], [A, 0, A], [A, 1, A], [B, 1, A]] },   // back
        { side: 2, q: [[B, 0, B], [B, 0, A], [B, 1, A], [B, 1, B]] },   // right
        { side: 2, q: [[A, 0, A], [A, 0, B], [A, 1, B], [A, 1, A]] },   // left
        { side: 2, q: [[A, 0, A], [B, 0, A], [B, 0, B], [A, 0, B]] },   // bottom
    ];

    function start() {
        const carousel = document.querySelector(".rm-home .rm-carousel");
        const ending = document.querySelector(".rm-home .rm-finale");
        const wrapper = document.querySelector("#wrapwrap");
        if (!carousel || !ending || !wrapper) return;

        const canvas = document.createElement("canvas");
        const gl = canvas.getContext("webgl", { antialias: true });
        if (!gl) return;
        canvas.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100vh;z-index:0;pointer-events:none;opacity:0";
        wrapper.appendChild(canvas);

        // the words and link below the finished building
        const words = document.createElement("div");
        words.className = "rm-together";
        words.innerHTML = "<h2>Let's work together!</h2><a href='/contact'>Contact us</a>";
        wrapper.appendChild(words);

        // keep the text and pictures above the building, and leave room at the end to admire it
        const style = document.createElement("style");
        style.textContent =
            ".rm-home > section{position:relative;z-index:1}" +
            ".rm-home .rm-finale{height:100vh}" +
            ".rm-together{position:fixed;left:0;bottom:3vh;width:100%;z-index:2;text-align:center;" +
            "padding:0 16px;pointer-events:none;opacity:0;visibility:hidden}" +
            ".rm-together h2{margin:0 0 6px;color:#f28c28;font-weight:400;font-size:clamp(1.8em,6vh,3.4em);" +
            "}" +
            ".rm-together a{display:inline-block;pointer-events:auto;color:#0d3f73;font-size:1.2em;" +
            "text-decoration:underline;text-underline-offset:6px}" +
            ".rm-together a:hover{color:#f28c28}";
        document.head.appendChild(style);

        const program = gl.createProgram();
        [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]].forEach(([type, code]) => {
            const shader = gl.createShader(type);
            gl.shaderSource(shader, code);
            gl.compileShader(shader);
            gl.attachShader(program, shader);
        });
        gl.linkProgram(program);
        gl.useProgram(program);

        const points = [];
        FACES.forEach(({ q }) => [0, 1, 2, 0, 2, 3].forEach((i) => points.push(...q[i])));
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
        const position = gl.getAttribLocation(program, "position");
        gl.enableVertexAttribArray(position);
        gl.vertexAttribPointer(position, 3, gl.FLOAT, false, 0, 0);
        const at = {};
        ["size", "place", "tint", "angle", "aspect", "side", "size_", "down"].forEach((n) => (at[n] = gl.getUniformLocation(program, n)));
        gl.enable(gl.DEPTH_TEST);

        function draw(progress) {
            const ratio = Math.min(window.devicePixelRatio || 1, 2);
            const width = Math.round(canvas.clientWidth * ratio);
            const height = Math.round(canvas.clientHeight * ratio);
            if (canvas.width !== width || canvas.height !== height) {
                canvas.width = width;
                canvas.height = height;
            }
            gl.viewport(0, 0, width, height);
            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
            gl.uniform1f(at.aspect, width / height);
            gl.uniform1f(at.size_, SIZE);
            gl.uniform1f(at.down, DOWN);
            gl.uniform1f(at.angle, END_ANGLE - (1 - progress) * TURNS * Math.PI * 2);

            parts.forEach((part) => {
                let grow = Math.min(Math.max((progress - part.start) / part.length, 0), 1);
                if (grow <= 0) return;
                grow = 1 - Math.pow(1 - grow, 3);                        // slow down at the end
                gl.uniform3f(at.size, part.w, part.h * grow, part.d);    // grows from its bottom
                gl.uniform3f(at.place, part.x, part.y, part.z);
                gl.uniform3fv(at.tint, part.color);
                FACES.forEach((face, i) => {
                    gl.uniform1f(at.side, face.side);
                    gl.drawArrays(gl.TRIANGLES, i * 6, 6);
                });
            });
        }

        // where are we between the carousel (0) and the end of the page (1)?
        let target = 0, current = 0;
        function measure() {
            const screen = window.innerHeight;
            const top = carousel.getBoundingClientRect().bottom;
            const last = ending.getBoundingClientRect();
            const end = last.bottom;
            const travel = end - top - screen * 0.4;
            target = Math.min(Math.max((screen * 0.6 - top) / travel, 0), 1);

            const shown = top < screen * 0.6;
            // solid only once the text above has moved out of the way
            const full = Math.min(Math.max((screen * 0.6 - last.top) / (screen * 0.4), 0), 1);
            canvas.style.opacity = shown ? FAINT + (1 - FAINT) * full : 0;
            const move = "translateY(" + Math.min(end - screen, 0) + "px)";
            canvas.style.transform = move;
            words.style.transform = move;
            words.style.opacity = shown ? full : 0;
            words.style.visibility = shown && full > 0 ? "visible" : "hidden";
        }

        function loop() {
            measure();
            const next = current + (target - current) * 0.12;            // smooth movement
            if (Math.abs(next - current) > 0.0001) {
                current = next;
                draw(current);
            }
            requestAnimationFrame(loop);
        }
        window.addEventListener("resize", () => draw(current));
        draw(0);
        loop();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", start);
    } else {
        start();
    }
})();
