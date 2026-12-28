// sideways project rows: arrow buttons and mouse drag (touch screens swipe by themselves)
(function () {
    function start() {
        document.querySelectorAll(".rm-row").forEach((row) => {
            const track = row.querySelector(".rm-track");
            const prev = row.querySelector(".rm-prev");
            const next = row.querySelector(".rm-next");

            // one card plus the gap
            const step = () => track.firstElementChild.offsetWidth + 24;
            prev.addEventListener("click", () => track.scrollBy({ left: -step(), behavior: "smooth" }));
            next.addEventListener("click", () => track.scrollBy({ left: step(), behavior: "smooth" }));

            // grey out an arrow at the start or the end
            const check = () => {
                prev.disabled = track.scrollLeft < 5;
                next.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 5;
            };
            track.addEventListener("scroll", check, { passive: true });
            window.addEventListener("resize", check);
            check();

            // drag with the mouse
            let startX = null;
            let startLeft = 0;
            track.addEventListener("pointerdown", (event) => {
                if (event.pointerType !== "mouse" || event.button !== 0) return;
                startX = event.clientX;
                startLeft = track.scrollLeft;
                track.setPointerCapture(event.pointerId);
                track.classList.add("rm-dragging");
            });
            track.addEventListener("pointermove", (event) => {
                if (startX !== null) track.scrollLeft = startLeft - (event.clientX - startX);
            });
            const stop = () => {
                startX = null;
                track.classList.remove("rm-dragging");
            };
            track.addEventListener("pointerup", stop);
            track.addEventListener("pointercancel", stop);
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", start);
    } else {
        start();
    }
})();