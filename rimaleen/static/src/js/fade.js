(function () {
    // calls onEnter when an element scrolls into view, onLeave when you scroll back up past it
    function watch(selector, onEnter, onLeave) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    onEnter(entry.target);
                } else if (entry.boundingClientRect.top > 0 && onLeave) {
                    onLeave(entry.target);
                }
            });
        }, { rootMargin: "0px 0px -10% 0px" });
        const items = document.querySelectorAll(selector);
        items.forEach((item) => observer.observe(item));
        return items;
    }

    // numbers go from 0 up to their value
    function countUp(element) {
        const target = Number(element.dataset.target);
        const startTime = performance.now();
        cancelAnimationFrame(element.frame);
        function step(now) {
            const progress = Math.min((now - startTime) / 1800, 1);
            element.textContent = Math.round(target * progress).toLocaleString("en-US");
            if (progress < 1) element.frame = requestAnimationFrame(step);
        }
        element.frame = requestAnimationFrame(step);
    }

    function start() {
        // hide the waves once the menu has passed the carousel (or the page banner)
        const header = document.querySelector("#wrapwrap > header");
        const banner = document.querySelector(".rm-page .rm-carousel, .rm-page .rm-hero");
        if (header && banner) {
            const check = () => header.classList.toggle(
                "rm-past",
                banner.getBoundingClientRect().bottom <= header.getBoundingClientRect().bottom
            );
            window.addEventListener("scroll", check, { capture: true, passive: true });
            check();
        }

        // photos and text: fade in going down, fade out going up
        watch(
            ".rm-page .rm-hero-title, .rm-page .rm-hero-text, .rm-page .rm-title, " +
            ".rm-page .rm-subtitle, .rm-page .rm-text, .rm-page .rm-img, " +
            ".rm-page .rm-card, .rm-page .rm-project, .rm-page .rm-gallery-item, " +
            ".rm-page .rm-row, .rm-page .rm-feature, " +
            ".rm-page .rm-logo, .rm-page .rm-contact-card, .rm-page .rm-stat, .rm-page .rm-photo, " +
            ".rm-certifications .rm-cert, .rm-page .rm-factor",
            (item) => item.classList.add("rm-visible"),
            (item) => item.classList.remove("rm-visible")
        ).forEach((item) => item.classList.add("rm-fade"));

        // residential and commercial: each project opens up as you reach it
        watch(
            ".rm-residential .rm-item, .rm-commercial .rm-item",
            (item) => item.classList.add("rm-shown"),
            (item) => item.classList.remove("rm-shown")
        ).forEach((item) => item.classList.add("rm-reveal"));

        // client circles: pop in
        watch(".rm-client", (item) => item.classList.add("rm-visible"), (item) => item.classList.remove("rm-visible"));

        // title underlines: draw from left to right
        watch(
            ".rm-page .rm-hero-title, .rm-page .rm-title, .rm-page .rm-subtitle, " +
            ".rm-page .rm-card-title, .rm-page .rm-project-title",
            (title) => title.classList.add("rm-line-on"),
            (title) => title.classList.remove("rm-line-on")
        );

        // remember each number, then count it when it appears
        document.querySelectorAll(".rm-count").forEach((element) => {
            element.dataset.target = element.textContent.replace(/,/g, "").trim();
        });
        watch(".rm-count", countUp, (element) => (element.textContent = "0"));
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", start);
    } else {
        start();
    }
})();

// ---------- "Projects" in the menu opens the projects page ----------
window.addEventListener("click", (event) => {
    const link = event.target.closest && event.target.closest("header a.dropdown-toggle, header a.accordion-button");
    if (!link || document.body.classList.contains("editor_enable") ||
        !link.parentElement.querySelector('a[href="/projects/residential"]')) return;
    // on phones the arrow on the right still opens the sub menu
    if (link.classList.contains("accordion-button") && event.clientX > link.getBoundingClientRect().right - 60) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    window.location.href = "/projects";
}, true);

// ---------- Our Team: photos lean towards the mouse ----------
(function () {
    const card = (event) => event.target.closest && event.target.closest(".rm-ourteam .rm-tilt");
    document.addEventListener("pointermove", (event) => {
        const flip = card(event);
        if (!flip || event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const box = flip.getBoundingClientRect();
        flip.style.setProperty("--ry", ((event.clientX - box.left) / box.width - 0.5) * 22 + "deg");
        flip.style.setProperty("--rx", (0.5 - (event.clientY - box.top) / box.height) * 22 + "deg");
    });
    document.addEventListener("pointerout", (event) => {
        const flip = card(event);
        if (!flip || flip.contains(event.relatedTarget)) return;
        flip.style.removeProperty("--rx");
        flip.style.removeProperty("--ry");
    });
})();

// Infrastructure page: the truck follows your scrolling, and the site lists loop without a gap
(function () {
    function start() {
        document.querySelectorAll(".rm-infra .rm-ticker .rm-scope").forEach((list) => {
            [...list.children].forEach((item) => {
                const copy = item.cloneNode(true);
                copy.setAttribute("aria-hidden", "true");
                list.appendChild(copy);
            });
        });
        const route = document.querySelector(".rm-infra .rm-route");
        if (!route) return;
        const drive = () => {
            const box = route.getBoundingClientRect();
            const done = (window.innerHeight * 0.6 - box.top) / box.height;
            route.style.setProperty("--rm-drive", Math.min(Math.max(done, 0), 1));
        };
        window.addEventListener("scroll", drive, { capture: true, passive: true });
        drive();
    }
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", start);
    } else {
        start();
    }
})();
