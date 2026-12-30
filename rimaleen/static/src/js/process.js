// How We Work: the line draws itself as you scroll.  Before / after photos: a drag slider.
(function () {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");

    function process() {
        document.querySelectorAll(".rm-process").forEach((list) => {
            const points = [...list.children];
            const last = points[points.length - 1];
            const measure = () => list.style.setProperty("--rm-end", (last.offsetTop + 8) + "px");
            window.addEventListener("resize", measure);
            measure();
            if (still.matches) return;                       // shown complete, nothing moves
            list.classList.add("rm-live");
            const draw = () => {
                const box = list.getBoundingClientRect();
                const across = window.innerWidth >= 992;
                measure();
                const span = across ? window.innerHeight * 0.4 : last.offsetTop;
                let done = (window.innerHeight * (across ? 0.92 : 0.75) - box.top) / span;
                done = Math.min(Math.max(done, 0), 1);
                list.style.setProperty("--rm-draw", done);
                points.forEach((point, number) => {
                    // where this point's dot sits on the line, from 0 to 1
                    const at = across ? number / (points.length - 1) : point.offsetTop / last.offsetTop;
                    point.classList.toggle("rm-on", done > 0 && done >= at);
                });
            };
            window.addEventListener("scroll", draw, { capture: true, passive: true });
            window.addEventListener("resize", draw);
            draw();
        });
    }

    function sliders() {
        document.querySelectorAll(".rm-ba").forEach((frame) => {
            const handle = frame.querySelector(".rm-ba-handle");
            let movement = 0;
            const place = (value) => {
                value = Math.min(Math.max(value, 0), 100);
                frame.style.setProperty("--rm-pos", value + "%");
                handle.setAttribute("aria-valuenow", Math.round(value));
            };
            const follow = (event) => {
                const box = frame.getBoundingClientRect();
                place((event.clientX - box.left) / box.width * 100);
            };
            frame.addEventListener("pointerdown", (event) => {
                cancelAnimationFrame(movement);
                frame.setPointerCapture(event.pointerId);
                follow(event);
            });
            frame.addEventListener("pointermove", (event) => {
                if (frame.hasPointerCapture(event.pointerId)) follow(event);
            });
            handle.addEventListener("keydown", (event) => {
                const step = { ArrowLeft: -5, ArrowRight: 5 }[event.key];
                if (!step) return;
                event.preventDefault();
                cancelAnimationFrame(movement);
                place(Number(handle.getAttribute("aria-valuenow")) + step);
            });
            place(50);
            if (still.matches) return;
            // one soft sway the first time it is seen
            const seen = new IntersectionObserver((entries) => {
                if (!entries[0].isIntersecting) return;
                seen.disconnect();
                const start = performance.now();
                const sway = (now) => {
                    const t = Math.min((now - start) / 1800, 1);
                    place(50 + Math.sin(t * Math.PI * 2) * 14 * (1 - t * 0.4));
                    if (t < 1) movement = requestAnimationFrame(sway);
                };
                movement = requestAnimationFrame(sway);
            }, { threshold: 0.6 });
            seen.observe(frame);
        });
    }

    function start() {
        process();
        sliders();
    }
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", start);
    } else {
        start();
    }
})();
