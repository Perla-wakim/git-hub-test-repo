(function () {
    function start() {
        const header = document.querySelector("#wrapwrap > header");
        if (!header || header.querySelector(".rm-waves")) return;

        const canvas = document.createElement("canvas");
        canvas.className = "rm-waves";
        header.prepend(canvas);
        const ctx = canvas.getContext("2d");

        const HANG = 70; // how far the waves hang below the menu (px)
        // back wave first, front wave last
        const layers = [
            { depth: 1.00, amp: 18, length: 420, speed: 0.6,  fill: "#1a4f9c", line: "77,163,230" },
            { depth: 0.84, amp: 15, length: 310, speed: -0.8, fill: "#163f8a", line: "110,190,245" },
            { depth: 0.68, amp: 12, length: 250, speed: 1.1,  fill: "#12296b", line: "255,255,255" },
        ];
        const ROOM = 50;  // spare space so the mouse bulge is not cut off
        let width = 0, height = 0;
        let mouseX = 0, targetX = 0, targetY = 0, power = 0, over = false;

        function resize() {
            const ratio = window.devicePixelRatio || 1;
            width = header.offsetWidth;
            height = header.offsetHeight + HANG;
            canvas.width = width * ratio;
            canvas.height = (height + ROOM) * ratio;
            canvas.style.height = height + ROOM + "px";
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

            // on our pages the menu lies over the first section
            if (document.querySelector("#wrap.rm-page")) {
                header.classList.add("rm-overlay");
            }
        }

        function edge(layer, x, t) {
            const k = (Math.PI * 2) / layer.length;
            let y = height * layer.depth - layer.amp * 1.8
                + Math.sin(x * k + t * layer.speed) * layer.amp
                + Math.sin(x * k * 0.47 - t * layer.speed * 1.3) * layer.amp * 0.6;
            // the bulge that follows the mouse
            const distance = (x - mouseX) / 130;
            y += Math.exp(-distance * distance) * power * targetY;
            return y;
        }

        function path(layer, t, shift) {
            ctx.moveTo(0, edge(layer, 0, t) - shift);
            for (let x = 8; x <= width + 8; x += 8) {
                ctx.lineTo(x, edge(layer, x, t) - shift);
            }
        }

        function draw(time) {
            const t = time / 1000;
            mouseX += (targetX - mouseX) * 0.08;
            power += ((over ? 1 : 0) - power) * 0.05;
            ctx.clearRect(0, 0, width, height + ROOM);

            for (const layer of layers) {
                ctx.setLineDash([]);
                ctx.fillStyle = layer.fill;
                ctx.beginPath();
                path(layer, t, 0);
                ctx.lineTo(width, 0);
                ctx.lineTo(0, 0);
                ctx.fill();

                // dashed lines that follow the wave
                for (let i = 0; i < 9; i++) {
                    ctx.strokeStyle = `rgba(${layer.line},${0.8 - i * 0.085})`;
                    ctx.lineWidth = 1.3;
                    ctx.setLineDash([10 + (i % 3) * 5, 4 + (i % 4) * 2]);
                    ctx.lineDashOffset = -t * 14 * layer.speed - i * 7;
                    ctx.beginPath();
                    path(layer, t + i * 0.09, i * 5);
                    ctx.stroke();
                }
            }
        }

        window.addEventListener("mousemove", (event) => {
            const box = canvas.getBoundingClientRect();
            over = event.clientY >= box.top && event.clientY <= box.top + height;
            if (over) {
                targetX = event.clientX - box.left;
                // the lower the mouse, the deeper the wave
                targetY = 14 + (event.clientY - box.top) * 0.25;
            }
        });
        document.documentElement.addEventListener("mouseleave", () => (over = false));
        new ResizeObserver(resize).observe(header);
        resize();

        const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        // solid menu without waves once you scroll down
        const scroller = document.querySelector("#wrapwrap");
        let scrolled = false;
        function onScroll() {
            scrolled = Math.max(window.scrollY, scroller.scrollTop) > 40;
            header.classList.toggle("rm-scrolled", scrolled);
        }
        window.addEventListener("scroll", onScroll, { passive: true, capture: true });
        onScroll();

        function frame(time) {
            if (!scrolled) draw(time);
            if (!still) requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", start);
    } else {
        start();
    }
})();
