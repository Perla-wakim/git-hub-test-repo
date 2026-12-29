(function () {
    // ---------- settings you can change ----------
    const CURVE = 90;            // how high the words start before curving down

    // when the building is full: the words slide in one after the other, then slide back out
    function buildingWords() {
        const finale = document.querySelector(".rm-home .rm-finale");
        if (!finale) return;
        const words = [...finale.querySelectorAll(".rm-word")].map((element, number) => (
            { element, number, side: element.classList.contains("rm-word-right") ? 1 : -1, now: 0 }
        ));
        const clamp = (value) => Math.min(Math.max(value, 0), 1);
        const sentence = finale.querySelector(".rm-story-title");

        // after the words have played, the last screen gets short, so going back up is quick
        let passed = false;
        function setPassed(value) {
            const below = finale.nextElementSibling;          // this part must not move on the screen
            const before = below.getBoundingClientRect().top;
            passed = value;
            finale.classList.toggle("rm-passed", value);
            const moved = below.getBoundingClientRect().top - before;
            const wrapper = document.querySelector("#wrapwrap");
            const scroller = wrapper.scrollHeight > wrapper.clientHeight + 1 &&
                /auto|scroll/.test(getComputedStyle(wrapper).overflowY) ? wrapper : document.scrollingElement;
            if (value && moved) scroller.scrollBy({ top: moved, behavior: "instant" });
        }

        function loop() {
            let box = finale.getBoundingClientRect();
            if (!passed && box.bottom < window.innerHeight * 0.9) {
                setPassed(true);                               // you went past it
                words.forEach((word) => (word.now = 0));
            } else if (passed && box.top > window.innerHeight) {
                setPassed(false);                              // you are back above it: start again
            }
            box = finale.getBoundingClientRect();
            // 0 = the last screen reaches the top, 1 = it starts to leave
            const scrolled = -box.top / Math.max(box.height - window.innerHeight, 1);
            const far = Math.min(window.innerWidth * 0.55, 420);
            words.forEach((word) => {
                const slideIn = clamp((scrolled - 0.02 - word.number * 0.1) / 0.1);
                const slideOut = clamp((scrolled - 0.5 - word.number * 0.04) / 0.1);
                const target = passed ? 0 : slideIn * (1 - slideOut);
                word.now += (target - word.now) * 0.1;          // soft movement
                const left = 1 - word.now;
                const x = word.side * far * left * left;
                const y = -CURVE * (1 - word.now * word.now);
                word.element.style.transform = "translate(" + x + "px, " + y + "px)";
                word.element.style.opacity = clamp(word.now * 1.4);
                word.element.style.visibility = word.now > 0.01 ? "visible" : "hidden";
            });
            // after the words: the sentence, which then leaves together with the building
            sentence.classList.toggle("rm-go", passed ? box.top <= 1 : scrolled > 0.73);
            sentence.style.transform = "translateY(" + Math.min(box.bottom - window.innerHeight, 0) + "px)";
            requestAnimationFrame(loop);
        }
        loop();
    }

    // the map and the end play when you scroll to them
    function map() {
        function watch(selector, margin) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("rm-go");
                    } else if (entry.boundingClientRect.top > 0) {
                        entry.target.classList.remove("rm-go");     // only when you scroll back up
                    }
                });
            }, { rootMargin: margin });
            document.querySelectorAll(selector).forEach((item) => {
                item.classList.add("rm-ready");
                observer.observe(item);
            });
        }
        watch(".rm-story-item", "0px 0px -12% 0px");
    }

    function start() {
        buildingWords();
        map();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", start);
    } else {
        start();
    }
})();
