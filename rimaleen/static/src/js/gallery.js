// Gallery page: three sideways sliders
//   one click   = bring the photo to the front (left)
//   double click = open it large
// Gallery: facts shown beside each photo. Keep in step with the Projects and Infrastructure pages.
const RM_FACTS = {
    "Lebanese Embassy, Abuja": { Location: "Central Area, Abuja", Work: "Embassy building", Size: "1,700 m2 on 8,500 m2 land", Status: "Completed" },
    "Sokoto - Badagry Superhighway": { Location: "Sokoto", Work: "Highway earthworks", Status: "In progress" },
    "Cultural Zone, Abuja": { Location: "Abuja", Work: "Earthworks and box culvert", Status: "In progress" },
    "Handrail Works, Lagos": { Location: "Iganmu, Marine, Lagos", Work: "Concrete handrail", Size: "Over 8,000 lm", Status: "In progress" },
    "Our Equipment": { Work: "Plant and machinery" },
};

(function () {
    function start() {
        const sliders = document.querySelectorAll(".rm-gallery .rm-slider");
        if (!sliders.length) return;

        // ---------- the large photo ----------
        const box = document.createElement("div");
        box.className = "rm-viewer";
        box.hidden = true;
        box.innerHTML =
            '<button type="button" class="rm-viewer-close" aria-label="Close">&#215;</button>' +
            '<button type="button" class="rm-viewer-prev" aria-label="Previous photo">&#8249;</button>' +
            '<figure><img alt=""/><figcaption></figcaption></figure>' +
            '<button type="button" class="rm-viewer-next" aria-label="Next photo">&#8250;</button>';
        document.body.appendChild(box);
        const picture = box.querySelector("img");
        const caption = box.querySelector("figcaption");
        let links = [], index = 0;

        function show(i) {
            index = (i + links.length) % links.length;
            const image = links[index].querySelector("img");
            picture.src = links[index].getAttribute("href");
            picture.alt = image.alt;
            caption.textContent = image.alt;
        }
        function close() {
            box.hidden = true;
            document.removeEventListener("keydown", keys);
        }
        function keys(event) {
            if (event.key === "Escape") close();
            if (event.key === "ArrowLeft") show(index - 1);
            if (event.key === "ArrowRight") show(index + 1);
        }
        function open(all, i) {
            links = all;
            show(i);
            box.hidden = false;
            document.addEventListener("keydown", keys);
        }
        box.addEventListener("click", (event) => {
            if (event.target.closest(".rm-viewer-prev")) show(index - 1);
            else if (event.target.closest(".rm-viewer-next")) show(index + 1);
            else if (event.target !== picture) close();
        });

        // ---------- soft entrance: each slider glides in as you scroll to it ----------
        if (window.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    entry.target.classList.add("rm-in");
                    observer.unobserve(entry.target);
                });
            }, { rootMargin: "0px 0px -15% 0px" });
            sliders.forEach((slider) => {
                slider.classList.add("rm-wait");
                observer.observe(slider);
            });
        }

        // ---------- each slider works on its own ----------
        sliders.forEach((slider) => {
            const track = slider.querySelector(".rm-shots");
            const originals = Array.from(track.querySelectorAll(".rm-shot"));
            const total = originals.length;
            const all = originals.map((card) => card.querySelector("a"));
            const count = slider.querySelector(".rm-position");
            let current = total, wanted = null, settle = 0, wait = 0, rest = 0;

            // endless loop: a copy of the photos before and after, so there is never an empty space
            const copy = (card) => {
                const clone = card.cloneNode(true);
                clone.setAttribute("aria-hidden", "true");
                clone.querySelector("a").setAttribute("tabindex", "-1");
                return clone;
            };
            track.prepend(...originals.map(copy));
            track.append(...originals.map(copy));
            const cards = Array.from(track.querySelectorAll(".rm-shot"));

            const start = () => parseFloat(getComputedStyle(track).paddingLeft);
            const place = (i) => cards[i].offsetLeft - start();

            // ---------- beside the words: project facts and small photos ----------
            const names = originals.map((card) => card.querySelector("figcaption small").textContent.trim());
            const side = document.createElement("aside");
            side.className = "rm-side";
            slider.appendChild(side);
            let shown = -1;

            function facts(i) {
                if (i === shown) return;
                shown = i;
                const list = document.createElement("dl");
                Object.entries(RM_FACTS[names[i]] || {}).forEach(([title, value]) => {
                    const item = document.createElement("div");
                    item.append(document.createElement("dt"), document.createElement("dd"));
                    item.firstChild.textContent = title;
                    item.lastChild.textContent = value;
                    list.appendChild(item);
                });
                const thumbs = document.createElement("div");
                thumbs.className = "rm-thumbs";
                const same = names.map((name, n) => n).filter((n) => names[n] === names[i]);
                if (same.length > 1) {
                    same.forEach((n) => {
                        const image = originals[n].querySelector("img");
                        const button = document.createElement("button");
                        button.type = "button";
                        button.setAttribute("aria-label", image.alt);
                        button.classList.toggle("rm-on", n === i);
                        const small = document.createElement("img");
                        small.src = image.getAttribute("src");
                        small.alt = "";
                        button.appendChild(small);
                        // go to the nearest copy of that photo
                        button.addEventListener("click", () => {
                            const copies = [n, n + total, n + total * 2];
                            go(copies.reduce((best, c) => (Math.abs(c - current) < Math.abs(best - current) ? c : best)));
                        });
                        thumbs.appendChild(button);
                    });
                }
                side.replaceChildren(list, thumbs);
            }
            // the panel starts just under the photos
            const under = () => slider.style.setProperty("--rm-photo", originals[0].querySelector("a").offsetHeight + "px");
            new ResizeObserver(under).observe(originals[0].querySelector("a"));

            function mark() {
                cards.forEach((card, i) => card.classList.toggle("rm-current", i === current));
                count.textContent = (current % total) + 1 + " / " + total;
                facts(current % total);
            }
            // the photo nearest the left starting place is the current one
            function update() {
                const front = track.scrollLeft + start();
                const gap = (card) => Math.abs(card.offsetLeft - front);
                current = cards.reduce((best, card, i) => (gap(card) < gap(cards[best]) ? i : best), 0);
                mark();
            }
            // move without any animation
            function jump(i) {
                track.classList.add("rm-jump");
                current = i;
                mark();
                track.scrollTo({ left: place(i), behavior: "instant" });
                requestAnimationFrame(() => requestAnimationFrame(() => track.classList.remove("rm-jump")));
            }
            // when the sliding stops on a copy, swap to the same photo in the middle set
            function recentre() {
                wanted = null;
                if (current < total) jump(current + total);
                else if (current >= total * 2) jump(current - total);
            }
            function go(i) {
                wanted = Math.min(Math.max(i, 0), cards.length - 1);
                track.scrollTo({ left: place(wanted), behavior: "smooth" });
            }

            slider.querySelector(".rm-prev").addEventListener("click", () => go((wanted ?? current) - 1));
            slider.querySelector(".rm-next").addEventListener("click", () => go((wanted ?? current) + 1));
            track.addEventListener("scroll", () => {
                update();
                clearTimeout(rest);
                rest = setTimeout(recentre, 200);
            }, { passive: true });
            window.addEventListener("resize", () => jump(current));

            cards.forEach((card, i) => {
                const link = card.querySelector("a");
                link.addEventListener("click", (event) => {
                    event.preventDefault();
                    clearTimeout(wait);
                    if (event.detail === 0) return open(all, i % total);   // keyboard: Enter opens it
                    if (event.detail > 1) return;                          // second click of a double click
                    // wait a moment, so the photo does not move during a double click
                    wait = setTimeout(() => go(i), 280);
                });
                link.addEventListener("dblclick", (event) => {
                    event.preventDefault();
                    clearTimeout(wait);
                    open(all, i % total);
                });
            });
            jump(total);
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", start);
    } else {
        start();
    }
})();
