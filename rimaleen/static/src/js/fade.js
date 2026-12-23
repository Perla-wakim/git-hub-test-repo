(function () {
    function start() {
        const items = document.querySelectorAll(
            ".rm-page .rm-section > .container, .rm-page .rm-hero > .container, " +
            ".rm-page .rm-carousel-text, #wrap:not(.rm-page) > section"
        );
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("rm-visible");
                    observer.unobserve(entry.target);
                }
            });
        });
        items.forEach((item) => {
            item.classList.add("rm-fade");
            observer.observe(item);
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", start);
    } else {
        start();
    }
})();
