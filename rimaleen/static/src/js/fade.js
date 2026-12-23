(function () {
    function start() {
        const items = document.querySelectorAll(
            ".rm-page .rm-hero-title, .rm-page .rm-hero-text, .rm-page .rm-title, " +
            ".rm-page .rm-subtitle, .rm-page .rm-text, .rm-page .rm-img, " +
            ".rm-page .rm-card, .rm-page .rm-project, .rm-page .rm-gallery-item, " +
            ".rm-page .rm-logo, .rm-page .rm-contact-card"
        );
        const observer = new IntersectionObserver((entries) => {
            entries.filter((entry) => entry.isIntersecting).forEach((entry, index) => {
                const item = entry.target;
                item.style.transitionDelay = index * 0.15 + "s";
                item.classList.add("rm-visible");
                observer.unobserve(item);
                // clean up afterwards so hover effects work again
                setTimeout(() => {
                    item.classList.remove("rm-fade", "rm-visible");
                    item.style.transitionDelay = "";
                }, 1000 + index * 150);
            });
        }, { rootMargin: "0px 0px -10% 0px" });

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