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
            ".rm-page .rm-logo, .rm-page .rm-contact-card, .rm-page .rm-stat",
            (item) => item.classList.add("rm-visible"),
            (item) => item.classList.remove("rm-visible")
        ).forEach((item) => item.classList.add("rm-fade"));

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