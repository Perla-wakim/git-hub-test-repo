(function () {
    // ---------- settings you can change ----------
    const FAINT = 0.15;         // how visible the building is behind the text (0 to 1)
    const TURNS = 1;            // how many full turns while it gets built
    const END_ANGLE = -0.55;    // the side you see when it is finished
    const SIZE = 2.2;          // how big the building is
    const DOWN = 0.2;           // moves it up (bigger) or down (smaller)
    const WIND = 0.22;          // how much the trees move (0 = no wind)
    const ROAD = "#c5d1e8";     // color of the two roads
    const ROAD_WIDTH = 0.1;     // width of the roads at the sides of the screen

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
        const first = parts.length;
        box(x, 0, z, 0.16, h, 0.16, WOOD, when, 0.06);
        box(x, h, z, 1.5, 0.1, 0.28, GREEN, when + 0.05, 0.04);
        box(x, h + 0.02, z, 0.28, 0.1, 1.5, GREEN, when + 0.05, 0.04);
        box(x, h + 0.08, z, 0.7, 0.22, 0.7, GREEN, when + 0.06, 0.04);
        parts.slice(first).forEach((part, n) => (part.tree = { tall: h, phase: i * 1.7 + n * 0.25 }));
    });

    // ---------- drawing (WebGL, no library needed) ----------
    const VERTEX = `
        attribute vec3 position;
        uniform vec3 size, place, tint;
        uniform float angle, aspect, side, size_, down, wind, tall;
        varying vec3 color;
        void main() {
            vec3 p = position * size + place;
            if (tall > 0.0) p.x += wind * pow(p.y / tall, 2.0);     // trees bend, more at the top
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

        // keep the text and pictures above the building, and leave room at the end to admire it
        const style = document.createElement("style");
        style.textContent =
            ".rm-home > section{position:relative;z-index:1}";
        document.head.appendChild(style);

        // the two roads, drawn behind the building
        const NS = "http://www.w3.org/2000/svg";
        const roads = document.createElementNS(NS, "svg");
        roads.setAttribute("class", "rm-roads");
        roads.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100vh;z-index:0;pointer-events:none;opacity:0";
        const shapes = [ROAD, "none", ROAD, "none"].map((color) => {
            const path = document.createElementNS(NS, "path");
            path.setAttribute("fill", color);
            if (color === "none") {                              // the white line in the middle
                path.setAttribute("stroke", "#fff");
                path.setAttribute("stroke-width", "2.5");
                path.setAttribute("stroke-dasharray", "16 14");
            }
            roads.appendChild(path);
            return path;
        });
        wrapper.insertBefore(roads, canvas);

        // where a point of the model appears on the screen, once the building is finished
        function onScreen(x, y, z) {
            const width = canvas.clientWidth, height = canvas.clientHeight, aspect = width / height;
            const c = Math.cos(END_ANGLE), s = Math.sin(END_ANGLE), t = 0.22;
            const px = c * x + s * z, pz = c * z - s * x, py = y - 4.2;
            const ty = Math.cos(t) * py - Math.sin(t) * pz;
            const depth = 22 - (Math.sin(t) * py + Math.cos(t) * pz);
            const zoom = SIZE * Math.min(1, aspect * 0.9);
            return [(px * zoom / aspect / depth + 1) / 2 * width, (1 - (ty * zoom / depth + DOWN)) / 2 * height];
        }

        // a road from the side of the screen to the building: wide when near, thin when it arrives
        function road(body, line, side, end, built) {
            const width = canvas.clientWidth, height = canvas.clientHeight;
            const wide = Math.min(width, height) * ROAD_WIDTH, thin = wide * 0.18;
            const from = [side < 0 ? -30 : width + 30, Math.min(end[1] + height * 0.17, height * 0.93)];
            const bend = [(from[0] + end[0]) / 2, from[1]];
            const left = [], right = [], middle = [];
            for (let i = 0; i <= 30; i++) {
                const t = (i / 30) * built, u = 1 - t;
                const x = u * u * from[0] + 2 * u * t * bend[0] + t * t * end[0];
                const y = u * u * from[1] + 2 * u * t * bend[1] + t * t * end[1];
                const dx = u * (bend[0] - from[0]) + t * (end[0] - bend[0]);
                const dy = u * (bend[1] - from[1]) + t * (end[1] - bend[1]);
                const length = Math.hypot(dx, dy) || 1;
                const half = (wide + (thin - wide) * t) / 2;
                left.push((x - dy / length * half) + " " + (y + dx / length * half));
                right.unshift((x + dy / length * half) + " " + (y - dx / length * half));
                middle.push(x + " " + y);
            }
            body.setAttribute("d", built > 0 ? "M" + left.concat(right).join("L") + "Z" : "");
            line.setAttribute("d", built > 0 ? "M" + middle.join("L") : "");
        }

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
        ["size", "place", "tint", "angle", "aspect", "side", "size_", "down", "wind", "tall"].forEach((n) => (at[n] = gl.getUniformLocation(program, n)));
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
                if (part.tree) {
                    const time = performance.now() / 1000 + part.tree.phase;
                    gl.uniform1f(at.tall, part.tree.tall);
                    gl.uniform1f(at.wind, WIND * (Math.sin(time * 1.6) * 0.7 + Math.sin(time * 3.7) * 0.3));
                } else {
                    gl.uniform1f(at.tall, 0);
                }
                FACES.forEach((face, i) => {
                    gl.uniform1f(at.side, face.side);
                    gl.drawArrays(gl.TRIANGLES, i * 6, 6);
                });
            });
        }

        // where are we between the carousel (0) and the end of the page (1)?
        let target = 0, current = 0, windy = false;
        function measure() {
            const screen = window.innerHeight;
            const top = carousel.getBoundingClientRect().bottom;
            const last = ending.getBoundingClientRect();
            const end = last.bottom;
            // the building is complete when the last screen reaches the top
            const travel = last.top - top + screen * 0.6;
            target = Math.min(Math.max((screen * 0.6 - top) / travel, 0), 1);

            const shown = top < screen * 0.6;
            // solid only once the text above has moved out of the way
            const full = Math.min(Math.max((screen * 0.6 - last.top) / (screen * 0.4), 0), 1);
            canvas.style.opacity = shown ? FAINT + (1 - FAINT) * full : 0;
            const move = "translateY(" + Math.min(end - screen, 0) + "px)";
            canvas.style.transform = move;

            // the roads are built towards the building while the last screen arrives
            const built = Math.min(Math.max((screen * 0.9 - last.top) / (screen * 0.9), 0), 1);
            roads.style.opacity = shown ? full : 0;
            roads.style.transform = move;
            if (shown && full > 0) {
                road(shapes[0], shapes[1], -1, onScreen(-3.2, -0.2, 4.4), built);
                road(shapes[2], shapes[3], 1, onScreen(5.4, -0.2, 1.5), built);
            }
            // the wind only needs drawing while the finished building is on the screen
            windy = shown && current > 0.85 && end > 0;
        }

        function loop() {
            measure();
            const next = current + (target - current) * 0.12;            // smooth movement
            const moving = Math.abs(next - current) > 0.0001;
            if (moving) current = next;
            if (moving || windy) draw(current);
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
