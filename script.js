document.addEventListener('DOMContentLoaded', () => {

    /* ---------- 1. Mobile menu ---------- */
    const menuBtn = document.getElementById('menu-btn');
    const navbar = document.querySelector('.navbar');

    function closeMenu() {
        if (!navbar || !menuBtn) return;
        navbar.classList.remove('active');
        document.body.classList.remove('menu-open');
        menuBtn.setAttribute('aria-expanded', 'false');
        menuBtn.innerHTML = '<i class="fa-solid fa-bars"></i>';
    }

    if (menuBtn && navbar) {
        menuBtn.addEventListener('click', () => {
            const isOpen = navbar.classList.toggle('active');
            document.body.classList.toggle('menu-open', isOpen);
            menuBtn.setAttribute('aria-expanded', String(isOpen));
            menuBtn.innerHTML = isOpen
                ? '<i class="fa-solid fa-xmark"></i>'
                : '<i class="fa-solid fa-bars"></i>';
        });

        navbar.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', closeMenu);
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 768) closeMenu();
        });
    }

    /* ---------- 2. Highlight the current page in the menu ---------- */
    const currentPage = document.body.dataset.nav || window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.navbar a').forEach(link => {
        if (link.getAttribute('href') === currentPage) {
            link.classList.add('active');
            link.setAttribute('aria-current', 'page');
        }
    });

    /* ---------- 3. Footer year ---------- */
    document.querySelectorAll('.year').forEach(el => {
        el.textContent = new Date().getFullYear();
    });

    /* ---------- 4. Reveal-on-scroll ---------- */
    const revealItems = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });
        revealItems.forEach(item => observer.observe(item));
    } else {
        revealItems.forEach(item => item.classList.add('visible'));
    }

    /* ---------- 5. About page tabs ---------- */
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabPanels = document.querySelectorAll('.tab-panel');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            tabButtons.forEach(btn => {
                btn.classList.remove('active');
                btn.setAttribute('aria-selected', 'false');
            });
            tabPanels.forEach(panel => panel.classList.remove('active'));

            button.classList.add('active');
            button.setAttribute('aria-selected', 'true');
            const target = document.getElementById(button.dataset.tab);
            if (target) target.classList.add('active');
        });
    });

    /* ---------- 6. Publications filter ---------- */
    const filterButtons = document.querySelectorAll('.filter-btn');
    const pubItems = document.querySelectorAll('.pub-item');

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            const category = button.dataset.filter;
            pubItems.forEach(item => {
                const show = category === 'all' || item.dataset.category === category;
                item.classList.toggle('hidden', !show);
            });
        });
    });

    /* ---------- 7. Contact form (Formspree, sent in the background) ---------- */
    const form = document.getElementById('contact-form');
    const status = document.getElementById('form-status');

    if (form && status) {
        form.addEventListener('submit', async event => {
            event.preventDefault();

            const submitBtn = form.querySelector('button[type="submit"]');
            const originalLabel = submitBtn.innerHTML;
            submitBtn.disabled = true;
            submitBtn.innerHTML = 'Sending…';
            status.className = 'form-status';

            try {
                const response = await fetch(form.action, {
                    method: 'POST',
                    body: new FormData(form),
                    headers: { 'Accept': 'application/json' }
                });

                if (response.ok) {
                    status.textContent = 'Thank you! Your message has been sent. I will get back to you soon.';
                    status.classList.add('success');
                    form.reset();
                } else {
                    throw new Error('Request failed');
                }
            } catch (error) {
                status.textContent = 'Sorry, something went wrong. Please try again, or reach me on LinkedIn.';
                status.classList.add('error');
            } finally {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalLabel;
            }
        });
    }
    /* ---------- 8. Design gallery lightbox ---------- */
    const lightbox = document.getElementById('lightbox');
    const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));

    if (lightbox && galleryItems.length) {
        const lbImg = lightbox.querySelector('img');
        const lbCaption = lightbox.querySelector('figcaption');
        let current = 0;

        function show(index) {
            current = (index + galleryItems.length) % galleryItems.length;
            const item = galleryItems[current];
            lbImg.src = item.dataset.full;
            lbImg.alt = item.querySelector('img').alt;
            lbCaption.innerHTML = item.dataset.caption;
        }

        galleryItems.forEach((item, i) => {
            item.addEventListener('click', () => {
                show(i);
                if (typeof lightbox.showModal === 'function') lightbox.showModal();
                else lightbox.setAttribute('open', '');
            });
        });

        lightbox.querySelector('.lightbox-close').addEventListener('click', () => lightbox.close());
        lightbox.querySelector('.lightbox-prev').addEventListener('click', () => show(current - 1));
        lightbox.querySelector('.lightbox-next').addEventListener('click', () => show(current + 1));

        lightbox.addEventListener('click', event => {
            if (event.target === lightbox) lightbox.close();
        });

        lightbox.addEventListener('keydown', event => {
            if (event.key === 'ArrowLeft') show(current - 1);
            if (event.key === 'ArrowRight') show(current + 1);
        });
    }
});
