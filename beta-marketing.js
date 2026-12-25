document.addEventListener('DOMContentLoaded', () => {
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');

    if (menuToggle && navLinks) {
        const closeMenu = () => {
            navLinks.classList.remove('active');
            menuToggle.setAttribute('aria-expanded', 'false');
            menuToggle.setAttribute('aria-label', 'Open menu');
        };

        menuToggle.addEventListener('click', () => {
            const isOpen = navLinks.classList.toggle('active');
            menuToggle.setAttribute('aria-expanded', String(isOpen));
            menuToggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
        });

        navLinks.addEventListener('click', (event) => {
            if (event.target.closest('a')) closeMenu();
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && navLinks.classList.contains('active')) {
                closeMenu();
                menuToggle.focus();
            }
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 760) closeMenu();
        });

        // Enable compact navigation only after its handlers are installed.
        // If this script fails to load, the marketing links remain visible.
        document.body?.classList.add('navigation-ready');
    }

    const header = document.querySelector('.site-header');

    if (header) {
        const handleScroll = () => {
            if (window.scrollY > 20) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        handleScroll();
    }

    // Product illustrations only: a short entrance once as each preview
    // comes into view. Content is never pre-hidden, and a failed observer or
    // unsupported browser leaves the exact same fully visible page.
    if (document.body?.classList.contains('marketing-page') &&
        typeof window.IntersectionObserver === 'function' &&
        typeof window.matchMedia === 'function') {
        const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
        if (preference.matches) return;
        const previews = document.querySelectorAll(
            '.p-hero-image .iphone-shell, .hero-phone-pair .device-frame, .screen-figure .device-frame, ' +
            '.feature-shot .device-frame, .ipad-device, .watch-device, .p-feature-image .iphone-shell, .duo-shell, .recipe-state, .watch-face, .tablet-shell'
        );
        const visible = new Set();
        const settled = new WeakSet();
        const listening = new WeakSet();
        const finish = (preview, animate) => {
            if (settled.has(preview)) return;
            settled.add(preview);
            visible.delete(preview);
            observer.unobserve(preview);
            if (!animate || preference.matches) return;
            const cleanup = (event) => {
                if (event.target === preview && event.animationName.startsWith('vantage-preview')) {
                    preview.classList.remove('preview-arrived');
                }
            };
            preview.addEventListener?.('animationend', cleanup);
            preview.addEventListener?.('animationcancel', cleanup);
            preview.classList.add('preview-arrived');
        };
        const consider = (preview) => {
            if (settled.has(preview) || !visible.has(preview)) return;
            if (preference.matches) return finish(preview, false);
            // Do not play an entrance on an empty lazy-loaded device frame.
            const image = preview.querySelector?.('img');
            if (!image || image.complete) return finish(preview, !image || image.naturalWidth > 0);
            if (listening.has(preview)) return;
            listening.add(preview);
            image.addEventListener('load', () => consider(preview), { once: true });
            image.addEventListener('error', () => finish(preview, false), { once: true });
            // Cover an image completing between the check and listener attachment.
            if (image.complete) consider(preview);
        };
        const observer = new window.IntersectionObserver((entries) => {
            for (const entry of entries) {
                if (entry.isIntersecting && (entry.intersectionRatio ?? 1) >= 0.15) {
                    visible.add(entry.target);
                    consider(entry.target);
                } else {
                    visible.delete(entry.target);
                }
            }
        }, { threshold: 0.15 });
        previews.forEach(preview => observer.observe(preview));
        // If Reduce Motion is enabled during the visit, cancel all remaining
        // entrances. Turning it off again should not replay the page.
        preference.addEventListener?.('change', (event) => {
            if (!event.matches) return;
            observer.disconnect();
            previews.forEach(preview => {
                settled.add(preview);
                preview.classList.remove('preview-arrived');
            });
            visible.clear();
        });
    }
});
