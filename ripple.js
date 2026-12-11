(function() {
    document.addEventListener("DOMContentLoaded", () => {
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        const finePointer = window.matchMedia('(any-pointer: fine)');
        const hoverPointer = window.matchMedia('(hover: hover)');

        if (reduceMotion.matches || (!finePointer.matches && !hoverPointer.matches)) {
            return;
        }

        const heroSections = Array.from(document.querySelectorAll('.hero-section-1'));
        if (!heroSections.length) {
            return;
        }

        const SPOTLIGHT_PADDING = 340;
        const LERP_FACTOR = 0.22;

        let pointerInsideWindow = false;
        let hasPointer = false;
        let targetClientX = -1000;
        let targetClientY = -1000;
        let currentClientX = -1000;
        let currentClientY = -1000;
        let rafId = 0;

        function hideAllSpotlights() {
            pointerInsideWindow = false;
            heroSections.forEach((section) => {
                section.classList.remove('is-spotlight-active');
            });
            if (rafId) {
                window.cancelAnimationFrame(rafId);
                rafId = 0;
            }
        }

        function updateHeroSections() {
            heroSections.forEach((section) => {
                const rect = section.getBoundingClientRect();
                const inRange =
                    pointerInsideWindow &&
                    currentClientY >= rect.top - SPOTLIGHT_PADDING &&
                    currentClientY <= rect.bottom + SPOTLIGHT_PADDING &&
                    currentClientX >= rect.left - SPOTLIGHT_PADDING &&
                    currentClientX <= rect.right + SPOTLIGHT_PADDING;

                if (inRange) {
                    const localX = currentClientX - rect.left;
                    const localY = currentClientY - rect.top;
                    section.style.setProperty('--hero-mx', localX.toFixed(1) + 'px');
                    section.style.setProperty('--hero-my', localY.toFixed(1) + 'px');
                    section.classList.add('is-spotlight-active');
                } else {
                    section.classList.remove('is-spotlight-active');
                }
            });
        }

        function animate() {
            const dx = targetClientX - currentClientX;
            const dy = targetClientY - currentClientY;

            currentClientX += dx * LERP_FACTOR;
            currentClientY += dy * LERP_FACTOR;

            if (Math.abs(dx) < 0.4 && Math.abs(dy) < 0.4) {
                currentClientX = targetClientX;
                currentClientY = targetClientY;
                updateHeroSections();
                rafId = 0;
                return;
            }

            updateHeroSections();
            rafId = window.requestAnimationFrame(animate);
        }

        function scheduleRender() {
            if (!rafId) {
                rafId = window.requestAnimationFrame(animate);
            }
        }

        window.addEventListener('pointermove', (event) => {
            targetClientX = event.clientX;
            targetClientY = event.clientY;
            pointerInsideWindow = true;

            if (!hasPointer) {
                hasPointer = true;
                currentClientX = targetClientX;
                currentClientY = targetClientY;
                updateHeroSections();
                return;
            }

            scheduleRender();
        }, { passive: true });

        window.addEventListener('scroll', () => {
            if (!pointerInsideWindow || !hasPointer) return;
            updateHeroSections();
        }, { passive: true });

        document.addEventListener('pointerleave', hideAllSpotlights, { passive: true });
        window.addEventListener('blur', hideAllSpotlights, { passive: true });
    });
})();
