// Infrastructure page: a winding road that a road roller builds as you scroll
(function () {
    const NS = "http://www.w3.org/2000/svg";

    // ---------- settings you can change ----------
    const ROAD_WIDTH = 110;     // road width on computers (pixels)
    const SWING = 0.25;         // how far the road swings to each side (0.5 = middle)
    const SPEED = 0.06;         // how fast the roller follows you (smaller = softer)

    function make(tag, attributes, parent) {
        const element = document.createElementNS(NS, tag);
        Object.entries(attributes).forEach(([name, value]) => element.setAttribute(name, value));
        if (parent) parent.appendChild(element);
        return element;
    }

    // the map lines behind the page drift slowly while scrolling
    function drift() {
        const page = document.querySelector(".rm-infra");
        if (!page || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const move = () => page.style.setProperty("--rm-drift", (page.getBoundingClientRect().top * 0.15) + "px");
        document.addEventListener("scroll", move, { capture: true, passive: true });
    }

    function start() {
        drift();
        const road = document.querySelector(".rm-road");
        if (!road) return;
        const stops = Array.from(road.querySelectorAll(".rm-stop"));

        const svg = make("svg", { class: "rm-road-svg", "aria-hidden": "true" });
        road.prepend(svg);
        const mask = make("mask", { id: "rm-built", maskUnits: "userSpaceOnUse", x: 0, y: 0 }, make("defs", {}, svg));
        const reveal = make("path", { style: "stroke:#fff;fill:none" }, mask);
        const sand = make("path", { class: "rm-sand" }, svg);
        const built = make("g", { mask: "url(#rm-built)" }, svg);
        const asphalt = make("path", { class: "rm-asphalt" }, built);
        const edge = make("path", { class: "rm-edge" }, built);       // thin white sides
        const surface = make("path", { class: "rm-asphalt" }, built);
        const line = make("path", { class: "rm-line" }, built);
        const dots = stops.map(() => make("circle", { class: "rm-dot" }, svg));

        // the road roller, seen from above, driving down
        const roller = make("g", { class: "rm-machine" }, svg);
        const body = make("g", { transform: "translate(-32 -48)" }, roller);
        [[4, 4, 56, 20, 6, "#3a3f47"], [12, 22, 40, 50, 7, "#f5b700"], [19, 32, 26, 24, 4, "#12296b"],
         [23, 36, 18, 16, 2, "#cfe3ff"], [2, 72, 60, 22, 6, "#3a3f47"], [14, 68, 36, 7, 0, "#c99500"]]
            .forEach(([x, y, width, height, rx, fill]) => make("rect", { x, y, width, height, rx, fill }, body));

        let length = 0, marks = [], scale = 1;

        // draw the road so that it bends around each project
        function build() {
            const width = road.clientWidth;
            const height = road.clientHeight;
            const phone = window.matchMedia("(max-width: 48em)").matches;
            const size = phone ? 34 : Math.min(ROAD_WIDTH, width * 0.14);
            svg.setAttribute("width", width);
            svg.setAttribute("height", height);
            mask.setAttribute("width", width);
            mask.setAttribute("height", height);

            const points = stops.map((stop, i) => ({
                x: phone ? size / 2 + 6 : width * (i % 2 ? SWING : 1 - SWING),
                y: stop.offsetTop + stop.offsetHeight / 2,
            }));
            const middle = phone ? size / 2 + 6 : width / 2;
            const all = [{ x: middle, y: size / 2 }, ...points, { x: middle, y: height - size / 2 }];
            let d = "M " + all[0].x + " " + all[0].y;
            for (let i = 1; i < all.length; i++) {
                const a = all[i - 1], b = all[i], half = (a.y + b.y) / 2;
                d += " C " + a.x + " " + half + " " + b.x + " " + half + " " + b.x + " " + b.y;
            }
            [sand, asphalt, edge, surface, line, reveal].forEach((path) => path.setAttribute("d", d));
            sand.style.strokeWidth = size;
            asphalt.style.strokeWidth = size;
            edge.style.strokeWidth = size * 0.86;
            surface.style.strokeWidth = size * 0.86 - 3;
            reveal.style.strokeWidth = size + 4;
            line.style.strokeWidth = Math.max(2, size * 0.025);
            length = asphalt.getTotalLength();
            reveal.style.strokeDasharray = length;
            scale = (size * 0.62) / 64;
            marks = points;
            points.forEach((point, i) => {
                dots[i].setAttribute("cx", point.x);
                dots[i].setAttribute("cy", point.y);
                dots[i].setAttribute("r", size * 0.11);
            });
        }

        // the distance along the road that is at this height
        function distanceAt(y) {
            let low = 0, high = length;
            for (let i = 0; i < 20; i++) {
                const half = (low + high) / 2;
                if (asphalt.getPointAtLength(half).y < y) low = half; else high = half;
            }
            return low;
        }

        let current = 0;
        function loop() {
            const box = road.getBoundingClientRect();
            const target = Math.min(Math.max(window.innerHeight * 0.65 - box.top, 0), box.height);
            current += (target - current) * SPEED;                      // smooth movement

            const distance = distanceAt(current);
            reveal.style.strokeDashoffset = length - distance;
            const here = asphalt.getPointAtLength(distance);
            const ahead = asphalt.getPointAtLength(Math.min(distance + 8, length));
            const behind = asphalt.getPointAtLength(Math.max(distance - 8, 0));
            const angle = Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180 / Math.PI - 90;
            roller.setAttribute("transform", `translate(${here.x} ${here.y}) rotate(${angle}) scale(${scale})`);

            // light up each project the roller has reached
            marks.forEach((point, i) => {
                const reached = current >= point.y - 60;
                stops[i].classList.toggle("rm-reached", reached);
                dots[i].classList.toggle("rm-on", reached);
            });
            requestAnimationFrame(loop);
        }

        road.classList.add("rm-live");
        build();
        new ResizeObserver(build).observe(road);
        loop();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", start);
    } else {
        start();
    }
})();