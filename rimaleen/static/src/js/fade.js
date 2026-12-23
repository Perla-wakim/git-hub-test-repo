(function () {
    function start() {
        const items = document.querySelectorAll(
            ".rm-page .rm-hero-title, .rm-page .rm-hero-text, .rm-page .rm-title, " +
            ".rm-page .rm-subtitle, .rm-page .rm-text, .rm-page .rm-img, " +
            ".rm-page .rm-card, .rm-page .rm-project, .rm-page .rm-gallery-item, " +
            ".rm-page .rm-logo, .rm-page .rm-contact-card"
        );
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    // scrolling down to it: fade in
                    entry.target.classList.add("rm-visible");
                } else if (entry.boundingClientRect.top > 0) {
                    // scrolling up, it left at the bottom: fade out
                    entry.target.classList.remove("rm-visible");
                }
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