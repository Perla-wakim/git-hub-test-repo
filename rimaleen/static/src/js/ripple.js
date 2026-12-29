(function () {
    // ---------- settings you can change ----------
    const SIZE = 34;        // how wide a dot spreads (px)
    const LIFE = 900;       // how long it takes to spread and fade (ms)
    const EVERY = 260;      // shortest time between two dots while the mouse moves (ms)
    const STRENGTH = 0.75;  // how visible it is (0 to 1)

    // a small, soft dot that spreads from the mouse, with a blue glow
    function start() {
        // only with a mouse, and not for people who asked for less movement
        if (!document.querySelector("#wrapwrap")) return;
        if (!matchMedia("(pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const canvas = document.createElement("canvas");
        canvas.className = "rm-ripples";
        canvas.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;z-index:5;pointer-events:none";
        document.body.appendChild(canvas);
        const ctx = canvas.getContext("2d");
        // not over the menu, things you click or type in, or the map
        const NOT_HERE = "header, a, button, summary, input, textarea, label, .rm-map, .rm-viewer, .modal";
        let drops = [], running = false, previous = -EVERY;

        function draw(now) {
            const ratio = window.devicePixelRatio || 1;
            const width = Math.round(window.innerWidth * ratio), height = Math.round(window.innerHeight * ratio);
            if (canvas.width !== width || canvas.height !== height) {
                canvas.width = width;
                canvas.height = height;
            }
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
            ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
            drops = drops.filter((drop) => now - drop.time < LIFE);
            running = drops.length > 0;
            if (!running) return;

            drops.forEach((drop) => {
                const age = Math.max(0, (now - drop.time) / LIFE);
                const r = 3 + (SIZE - 3) * (1 - Math.pow(1 - age, 3));     // fast first, then slower
                const see = STRENGTH * Math.pow(1 - age, 1.5);
                const fill = ctx.createRadialGradient(drop.x, drop.y, 0, drop.x, drop.y, r);
                fill.addColorStop(0, "rgba(150, 205, 255, " + see * 0.6 + ")");
                fill.addColorStop(0.55, "rgba(90, 160, 255, " + see * 0.14 + ")");
                fill.addColorStop(0.74, "rgba(60, 140, 240, " + see * 0.3 + ")");
                fill.addColorStop(0.86, "rgba(33, 120, 220, " + see * 0.45 + ")");
                fill.addColorStop(0.93, "rgba(150, 200, 255, " + see * 0.4 + ")");
                fill.addColorStop(1, "rgba(150, 200, 255, 0)");
                ctx.fillStyle = fill;
                ctx.beginPath();
                ctx.arc(drop.x, drop.y, r, 0, Math.PI * 2);
                ctx.fill();
            });
            requestAnimationFrame(draw);
        }

        document.addEventListener("mousemove", (event) => {
            if (!event.target.closest || event.target.closest(NOT_HERE)) return;
            const time = performance.now();
            if (time - previous < EVERY) return;
            previous = time;
            drops.push({ x: event.clientX, y: event.clientY, time });
            if (!running) {
                running = true;
                requestAnimationFrame(draw);
            }
        }, { passive: true });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", start);
    } else {
        start();
    }
})();
