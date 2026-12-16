// ============================================================
// QWASH CARS - Main Scripts
// Lenis Smooth Scroll + GSAP Animations + Interactive Components
// ============================================================

(() => {
    'use strict';

    // ========================================================
    // 1. LENIS SMOOTH SCROLL
    // ========================================================
    let lenis = null;

    function initLenis() {
        if (typeof Lenis !== 'undefined') {
            lenis = new Lenis({
                duration: 1.4,
                easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
                smooth: true,
                smoothTouch: false,
                touchMultiplier: 2,
            });

            function raf(time) {
                lenis.raf(time);
                requestAnimationFrame(raf);
            }
            requestAnimationFrame(raf);

            // Sync with GSAP ScrollTrigger
            if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
                lenis.on('scroll', ScrollTrigger.update);
                gsap.ticker.add((time) => {
                    lenis.raf(time * 1000);
                });
                gsap.ticker.lagSmoothing(0);
            }

            window.lenis = lenis;
        }
    }

    // ========================================================
    // 2. GSAP SCROLLTRIGGER ANIMATIONS
    // ========================================================
    function initGSAP() {
        if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

        gsap.registerPlugin(ScrollTrigger);

        // Reveal up animations
        gsap.utils.toArray('.reveal-up').forEach((el, i) => {
            const delay = parseFloat(el.dataset.delay) || 0;
            gsap.fromTo(el,
                { opacity: 0, y: 50 },
                {
                    opacity: 1,
                    y: 0,
                    duration: 1,
                    delay: delay,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: el,
                        start: 'top 85%',
                        end: 'bottom 20%',
                        toggleActions: 'play none none reverse',
                        once: false,
                    }
                }
            );
        });

        // Hero stats counter animation
        gsap.utils.toArray('.stat-number[data-count]').forEach(el => {
            const target = parseInt(el.dataset.count, 10);
            gsap.fromTo(el,
                { innerText: 0 },
                {
                    innerText: target,
                    duration: 2,
                    ease: 'power2.out',
                    snap: { innerText: 1 },
                    scrollTrigger: {
                        trigger: el,
                        start: 'top 85%',
                        toggleActions: 'play none none reverse',
                    },
                    onUpdate: function() {
                        el.textContent = Math.round(this.targets()[0].innerText);
                    }
                }
            );
        });

        // Navbar scroll effect
        const navbar = document.querySelector('.navbar');
        let lastScroll = 0;

        ScrollTrigger.create({
            start: 'top top',
            end: 'bottom bottom',
            onUpdate: (self) => {
                const scrollY = window.scrollY || self.scroll();

                if (scrollY > 100) {
                    navbar.classList.add('scrolled');
                } else {
                    navbar.classList.remove('scrolled');
                }

                // Hide/show navbar on scroll direction
                if (scrollY > lastScroll && scrollY > 200) {
                    navbar.classList.add('hidden');
                } else {
                    navbar.classList.remove('hidden');
                }
                lastScroll = scrollY;
            }
        });

        // Parallax hero elements
        gsap.to('.hero-gradient-orb', {
            yPercent: 30,
            ease: 'none',
            scrollTrigger: {
                trigger: '.hero',
                start: 'top top',
                end: 'bottom top',
                scrub: 1,
            }
        });

        gsap.to('.hero-grid-pattern', {
            yPercent: 50,
            ease: 'none',
            scrollTrigger: {
                trigger: '.hero',
                start: 'top top',
                end: 'bottom top',
                scrub: 1,
            }
        });

        // Service cards
        gsap.utils.toArray('.service-card').forEach((card, i) => {
            gsap.fromTo(card,
                { opacity: 0, y: 40, scale: 0.95 },
                {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    duration: 0.8,
                    delay: i * 0.1,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: card,
                        start: 'top 85%',
                        toggleActions: 'play none none reverse',
                    }
                }
            );
        });

        // Comparison cards
        gsap.utils.toArray('.comparison-card').forEach((card, i) => {
            gsap.fromTo(card,
                { opacity: 0, y: 50 },
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.8,
                    delay: i * 0.15,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: card,
                        start: 'top 85%',
                        toggleActions: 'play none none reverse',
                    }
                }
            );
        });

        // Process steps
        gsap.utils.toArray('.step-card').forEach((step, i) => {
            gsap.fromTo(step,
                { opacity: 0, y: 40, rotateX: -10 },
                {
                    opacity: 1,
                    y: 0,
                    rotateX: 0,
                    duration: 0.8,
                    delay: i * 0.15,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: step,
                        start: 'top 85%',
                        toggleActions: 'play none none reverse',
                    }
                }
            );
        });

        // Project cards
        gsap.utils.toArray('.project-card').forEach((card, i) => {
            gsap.fromTo(card,
                { opacity: 0, y: 30, scale: 0.95 },
                {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    duration: 0.8,
                    delay: i * 0.15,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: card,
                        start: 'top 85%',
                        toggleActions: 'play none none reverse',
                    }
                }
            );
        });

        // Refresh ScrollTrigger after lenis init
        setTimeout(() => ScrollTrigger.refresh(), 100);
    }

    // ========================================================
    // 3. PARTICLE CANVAS BACKGROUND
    // ========================================================
    function initParticles() {
        const canvas = document.getElementById('particleCanvas');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        let particles = [];
        let animationId = null;
        let width = 0;
        let height = 0;
        const particleCount = Math.min(80, Math.floor((window.innerWidth * window.innerHeight) / 15000));
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (prefersReducedMotion) return;

        function resize() {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
        }

        class Particle {
            constructor() {
                this.reset();
            }

            reset() {
                this.x = Math.random() * width;
                this.y = Math.random() * height;
                this.size = Math.random() * 1.5 + 0.5;
                this.speedX = (Math.random() - 0.5) * 0.3;
                this.speedY = (Math.random() - 0.5) * 0.3;
                this.opacity = Math.random() * 0.4 + 0.1;
                this.color = Math.random() > 0.7 ? '#da1616' : '#ffcc80';
            }

            update() {
                this.x += this.speedX;
                this.y += this.speedY;

                if (this.x < -10 || this.x > width + 10 ||
                    this.y < -10 || this.y > height + 10) {
                    this.reset();
                    if (this.x < -10) this.x = width + 10;
                    if (this.x > width + 10) this.x = -10;
                    if (this.y < -10) this.y = height + 10;
                    if (this.y > height + 10) this.y = -10;
                }
            }

            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fillStyle = this.color;
                ctx.globalAlpha = this.opacity;
                ctx.fill();
                ctx.globalAlpha = 1;
            }
        }

        function init() {
            resize();
            particles = [];
            for (let i = 0; i < particleCount; i++) {
                particles.push(new Particle());
            }
        }

        function animate() {
            ctx.clearRect(0, 0, width, height);

            // Draw connections
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const dist = Math.sqrt(dx * dx + dy * dy);

                    if (dist < 120) {
                        ctx.beginPath();
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.strokeStyle = particles[i].color;
                        ctx.globalAlpha = (1 - dist / 120) * 0.1;
                        ctx.lineWidth = 0.5;
                        ctx.stroke();
                        ctx.globalAlpha = 1;
                    }
                }
            }

            particles.forEach(p => {
                p.update();
                p.draw();
            });

            animationId = requestAnimationFrame(animate);
        }

        function stop() {
            if (animationId) {
                cancelAnimationFrame(animationId);
                animationId = null;
            }
        }

        function handleVisibilityChange() {
            if (document.hidden) stop();
            else animate();
        }

        window.addEventListener('resize', () => {
            resize();
        });

        document.addEventListener('visibilitychange', handleVisibilityChange);

        init();
        animate();
    }

    // ========================================================
    // 4. COMPARISON SLIDERS (BEFORE/AFTER) - Individual
    // ========================================================
    function initComparisonSliders() {
        const sliders = document.querySelectorAll('.comparison-slider');

        sliders.forEach(slider => {
            const afterWrapper = slider.querySelector('.after-wrapper');
            const handle = slider.querySelector('.slider-handle');
            const beforeImg = slider.querySelector('.before-img');

            if (!afterWrapper || !handle) return;

            let isDragging = false;
            let startX = 0;
            let startLeft = 50;

            function updateSlider(percentage) {
                percentage = Math.max(0, Math.min(100, percentage));
                afterWrapper.style.width = percentage + '%';
                handle.style.left = percentage + '%';
            }

            function onMove(clientX) {
                if (!isDragging) return;
                const rect = slider.getBoundingClientRect();
                const percentage = ((clientX - rect.left) / rect.width) * 100;
                updateSlider(percentage);
            }

            function onUp() {
                isDragging = false;
                document.removeEventListener('mousemove', onMouseMove);
                document.removeEventListener('touchmove', onTouchMove);
                document.removeEventListener('mouseup', onUp);
                document.removeEventListener('touchend', onUp);
            }

            function onMouseMove(e) { onMove(e.clientX); }
            function onTouchMove(e) { onMove(e.touches[0].clientX); }

            handle.addEventListener('mousedown', (e) => {
                isDragging = true;
                e.preventDefault();
                document.addEventListener('mousemove', onMouseMove);
                document.addEventListener('mouseup', onUp);
            });

            handle.addEventListener('touchstart', (e) => {
                isDragging = true;
                e.preventDefault();
                document.addEventListener('touchmove', onTouchMove, { passive: false });
                document.addEventListener('touchend', onUp);
            }, { passive: false });

            // Click on slider to move handle
            slider.addEventListener('click', (e) => {
                if (e.target === handle || e.target.closest('.slider-handle')) return;
                const rect = slider.getBoundingClientRect();
                const percentage = ((e.clientX - rect.left) / rect.width) * 100;
                updateSlider(percentage);
            });

            // Keyboard support
            handle.addEventListener('keydown', (e) => {
                let percentage = parseFloat(afterWrapper.style.width) || 50;
                if (e.key === 'ArrowLeft') percentage -= 5;
                if (e.key === 'ArrowRight') percentage += 5;
                if (e.key === 'Home') percentage = 0;
                if (e.key === 'End') percentage = 100;
                updateSlider(percentage);
            });

            // Touch drag on whole slider
            slider.addEventListener('touchmove', (e) => {
                if (isDragging) return;
                const rect = slider.getBoundingClientRect();
                const percentage = ((e.touches[0].clientX - rect.left) / rect.width) * 100;
                updateSlider(percentage);
            }, { passive: true });

            // Initialize at 50%
            updateSlider(50);
        });
    }

    // ========================================================
    // 5. GALLERY CAROUSEL (MAIN)
    // ========================================================
    function initGalleryCarousel() {
        const track = document.getElementById('carouselTrack');
        const prevBtn = document.querySelector('.carousel-prev');
        const nextBtn = document.querySelector('.carousel-next');
        const dotsContainer = document.getElementById('carouselDots');

        if (!track || !prevBtn || !nextBtn) return;

        const slides = track.querySelectorAll('.carousel-slide');
        const slideCount = slides.length;
        let currentIndex = 0;
        let isAnimating = false;

        // Create dots
        slides.forEach((_, i) => {
            const dot = document.createElement('button');
            dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
            dot.setAttribute('aria-label', `Slide ${i + 1}`);
            dot.addEventListener('click', () => goToSlide(i));
            dotsContainer?.appendChild(dot);
        });

        const dots = dotsContainer?.querySelectorAll('.carousel-dot');

        function updateDots() {
            dots?.forEach((dot, i) => {
                dot.classList.toggle('active', i === currentIndex);
            });
        }

        function goToSlide(index) {
            if (isAnimating) return;
            isAnimating = true;
            currentIndex = (index + slideCount) % slideCount;

            const slideWidth = slides[0].offsetWidth + 20; // gap
            track.scrollTo({
                left: currentIndex * slideWidth,
                behavior: 'smooth'
            });

            updateDots();

            setTimeout(() => { isAnimating = false; }, 500);
        }

        function nextSlide() { goToSlide(currentIndex + 1); }
        function prevSlide() { goToSlide(currentIndex - 1); }

        prevBtn.addEventListener('click', prevSlide);
        nextBtn.addEventListener('click', nextSlide);

        // Keyboard navigation
        track.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') prevSlide();
            if (e.key === 'ArrowRight') nextSlide();
        });

        // Auto-scroll detection
        track.addEventListener('scroll', () => {
            if (isAnimating) return;
            const slideWidth = slides[0].offsetWidth + 20;
            const newIndex = Math.round(track.scrollLeft / slideWidth);
            if (newIndex !== currentIndex && newIndex >= 0 && newIndex < slideCount) {
                currentIndex = newIndex;
                updateDots();
            }
        }, { passive: true });

        // Touch swipe
        let touchStartX = 0;
        track.addEventListener('touchstart', (e) => {
            touchStartX = e.touches[0].clientX;
        }, { passive: true });

        track.addEventListener('touchend', (e) => {
            const touchEndX = e.changedTouches[0].clientX;
            const diff = touchStartX - touchEndX;
            if (Math.abs(diff) > 50) {
                if (diff > 0) nextSlide();
                else prevSlide();
            }
        }, { passive: true });

        // Auto-play
        let autoPlayInterval = null;
        function startAutoPlay() {
            autoPlayInterval = setInterval(nextSlide, 5000);
        }
        function stopAutoPlay() {
            clearInterval(autoPlayInterval);
        }

        track.addEventListener('mouseenter', stopAutoPlay);
        track.addEventListener('mouseleave', startAutoPlay);
        track.addEventListener('touchstart', stopAutoPlay, { passive: true });
        track.addEventListener('touchend', startAutoPlay, { passive: true });

        startAutoPlay();
    }

    // ========================================================
    // 6. MAGNETIC BUTTON EFFECT
    // ========================================================
    function initMagneticButtons() {
        const magneticElements = document.querySelectorAll('.magnetic');

        magneticElements.forEach(el => {
            let bounds = null;

            function updateBounds() {
                bounds = el.getBoundingClientRect();
            }

            el.addEventListener('mousemove', (e) => {
                if (!bounds) updateBounds();
                const x = e.clientX - bounds.left - bounds.width / 2;
                const y = e.clientY - bounds.top - bounds.height / 2;

                gsap.to(el, {
                    x: x * 0.15,
                    y: y * 0.15,
                    duration: 0.3,
                    ease: 'power2.out'
                });
            });

            el.addEventListener('mouseleave', () => {
                gsap.to(el, {
                    x: 0,
                    y: 0,
                    duration: 0.4,
                    ease: 'power2.out'
                });
            });

            el.addEventListener('mouseenter', updateBounds);
            window.addEventListener('resize', updateBounds);
        });
    }

    // ========================================================
    // 7. ADMIN SECRET ACCESS (invisível ao cliente)
    // ========================================================
    const ADMIN_PASSWORD = 'ADMIN1';

    function initAdminAccess() {
        const brand = document.querySelector('.brand');
        const brandLogo = document.querySelector('.brand-logo-img') || document.querySelector('.brand img');

        if (!brandLogo) return;

        let tapCount = 0;
        let tapTimer = null;

        function showAdminUnlock() {
            // Remove qualquer painel anterior
            const existing = document.getElementById('admin-unlock-panel');
            if (existing) existing.remove();

            const panel = document.createElement('div');
            panel.id = 'admin-unlock-panel';
            panel.setAttribute('role', 'dialog');
            panel.setAttribute('aria-modal', 'true');
            panel.setAttribute('aria-label', 'Acesso ao painel de administração');
            panel.style.cssText = `
                position: fixed;
                top: 50%; left: 50%;
                transform: translate(-50%, -50%);
                z-index: 50000;
                background: #111;
                border: 1px solid #333;
                box-shadow: 0 20px 60px rgba(0,0,0,0.8);
                padding: 2rem;
                border-radius: 16px;
                font-family: inherit;
                color: #fff;
                max-width: 320px;
                display: flex;
                flex-direction: column;
                gap: 1rem;
            `;

            const title = document.createElement('div');
            title.textContent = 'Acesso Administrador';
            title.style.cssText = 'font-weight: 800; font-size: 1.1rem; letter-spacing: 1px; text-align: center; text-transform: uppercase;';

            const input = document.createElement('input');
            input.type = 'password';
            input.placeholder = 'Palavra-passe';
            input.style.cssText = `
                width: 100%; padding: 0.75rem 1rem; border: 1px solid #444;
                border-radius: 8px; background: #0a0a0a; color: #fff;
                font-size: 1rem; outline: none;
            `;
            input.addEventListener('focus', () => { input.style.borderColor = '#da1616'; });

            const hint = document.createElement('div');
            hint.textContent = 'Apenas o administrador. Fecha com ESC.';
            hint.style.cssText = 'font-size: 0.75rem; color: #777; text-align: center;';

            const row = document.createElement('div');
            row.style.cssText = 'display: flex; gap: 0.75rem; margin-top: 0.5rem;';

            const okBtn = document.createElement('button');
            okBtn.type = 'button';
            okBtn.textContent = 'Entrar';
            okBtn.style.cssText = `
                flex: 1; padding: 0.75rem 1rem; border: none; border-radius: 8px;
                background: #da1616; color: #fff; font-weight: 700; cursor: pointer;
            `;
            okBtn.addEventListener('click', () => {
                if (input.value === ADMIN_PASSWORD) {
                    sessionStorage.setItem('qwash_admin_unlocked', 'true');
                    showAdminLink();
                    panel.remove();
                    document.body.style.overflow = '';
                } else {
                    input.value = '';
                    input.style.borderColor = '#ef4444';
                    setTimeout(() => { input.style.borderColor = '#444'; }, 400);
                }
            });

            const cancelBtn = document.createElement('button');
            cancelBtn.type = 'button';
            cancelBtn.textContent = 'Fechar';
            cancelBtn.style.cssText = `
                flex: 1; padding: 0.75rem 1rem; border: 1px solid #444; border-radius: 8px;
                background: #0a0a0a; color: #ccc; font-weight: 600; cursor: pointer;
            `;
            cancelBtn.addEventListener('click', () => { panel.remove(); document.body.style.overflow = ''; });

            row.appendChild(cancelBtn);
            row.appendChild(okBtn);

            panel.appendChild(title);
            panel.appendChild(input);
            panel.appendChild(hint);
            panel.appendChild(row);
            document.body.appendChild(panel);
            input.focus();

            document.addEventListener('keydown', function esc(e) {
                if (e.key === 'Escape' && panel.isConnected) {
                    panel.remove();
                    document.body.style.overflow = '';
                    document.removeEventListener('keydown', esc);
                }
            });
        }

        function showAdminLink() {
            // Remove link anterior, se houver
            const old = document.getElementById('admin-secret-link');
            if (old) old.remove();

            const link = document.createElement('a');
            link.id = 'admin-secret-link';
            link.href = '/admin.html';
            link.textContent = '🔧 ADMIN';
            link.title = 'Painel de administração';
            link.style.cssText = `
                position: fixed;
                bottom: 1.2rem; right: 1.2rem;
                z-index: 60000;
                font-size: 0.75rem; font-weight: 700; text-transform: uppercase;
                letter-spacing: 1px;
                color: #da1616;
                text-decoration: none;
                background: #0a0a0a;
                border: 1px solid #da1616;
                padding: 0.45rem 0.9rem;
                border-radius: 20px;
                box-shadow: 0 4px 12px rgba(218, 22, 22, 0.25);
            `;
            link.addEventListener('mouseenter', () => {
                link.style.background = '#da1616';
                link.style.color = '#fff';
            });
            link.addEventListener('mouseleave', () => {
                link.style.background = '#0a0a0a';
                link.style.color = '#da1616';
            });
            document.body.appendChild(link);
        }

        brandLogo.addEventListener('click', (e) => {
            tapCount++;
            if (tapTimer) clearTimeout(tapTimer);
            if (tapCount >= 5) {
                tapCount = 0;
                if (tapTimer) clearTimeout(tapTimer);
                showAdminUnlock();
                e.preventDefault();
                return;
            }
            tapTimer = setTimeout(() => { tapCount = 0; }, 800);
        });

        // Se já desbloqueado nesta sessão (navegação entre páginas), mostra o link
        if (sessionStorage.getItem('qwash_admin_unlocked') === 'true') {
            showAdminLink();
        }
    }

    // ========================================================
    // 8. LANGUAGE SWITCHER
    // ========================================================
    function initLanguageSwitcher() {
        const langBtn = document.getElementById('langBtn');
        const langPt = document.getElementById('langPt');
        const langEn = document.getElementById('langEn');
        let currentLang = localStorage.getItem('qwash_lang') || 'pt';

        function applyLanguage(lang) {
            currentLang = lang;
            localStorage.setItem('qwash_lang', lang);

            if (lang === 'pt') {
                langPt.classList.add('active');
                langEn.classList.remove('active');
            } else {
                langEn.classList.add('active');
                langPt.classList.remove('active');
            }

            document.querySelectorAll('[data-pt]').forEach(el => {
                const val = el.getAttribute(`data-${lang}`);
                if (val) {
                    if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT') {
                        el.placeholder = val;
                    } else if (el.tagName === 'OPTION') {
                        el.textContent = val;
                    } else {
                        el.innerHTML = val;
                    }
                }
            });
        }

        applyLanguage(currentLang);

        if (langBtn) {
            langBtn.addEventListener('click', () => {
                const newLang = currentLang === 'pt' ? 'en' : 'pt';
                applyLanguage(newLang);
            });
        }
    }

    // ========================================================
    // 9. BOOKING FORM - 3 STEPS
    // ========================================================
    function initBookingForm() {
        const bookingForm = document.getElementById('bookingForm');
        const formStatus = document.getElementById('formStatus');
        const submitBtn = document.getElementById('submitBtn');

        if (!bookingForm) return;

        // Set min date to today
        const dateInput = document.getElementById('date');
        if (dateInput) {
            const today = new Date().toISOString().split('T')[0];
            dateInput.min = today;
        }

        // Form steps
        const formSteps = document.querySelectorAll('.form-step');
        const prevBtns = document.querySelectorAll('.btn-prev');
        const nextBtns = document.querySelectorAll('.btn-next');

        // Initialize first step
        formSteps[0]?.classList.add('active');

        function showStep(stepIndex) {
            formSteps.forEach((step, i) => {
                step.classList.toggle('active', i === stepIndex);
            });
        }

        function enableNextButton(index) {
            const nextBtn = nextBtns[index];
            if (nextBtn) {
                nextBtn.disabled = false;
            }
        }

        function disableNextButton(index) {
            const nextBtn = nextBtns[index];
            if (nextBtn) {
                nextBtn.disabled = true;
            }
        }

        // Next step handlers
        nextBtns.forEach((btn, i) => {
            btn.addEventListener('click', () => {
                const currentActive = document.querySelector('.form-step.active');
                const currentIndex = Array.from(formSteps).indexOf(currentActive);

                if (currentIndex < formSteps.length - 1) {
                    // Validate current step
                    const isValid = validateCurrentStep(currentIndex);
                    if (isValid) {
                        disableNextButton(currentIndex);
                        showStep(currentIndex + 1);
                        enableNextButton(currentIndex + 1);
                    }
                }
            });
        });

        // Prev step handlers
        prevBtns.forEach((btn) => {
            btn.addEventListener('click', () => {
                const currentActive = document.querySelector('.form-step.active');
                const currentIndex = Array.from(formSteps).indexOf(currentActive);

                if (currentIndex > 0) {
                    disableNextButton(currentIndex - 1);
                    showStep(currentIndex - 1);
                }
            });
        });

        // Form validation per step
        function validateCurrentStep(stepIndex) {
            const currentStep = formSteps[stepIndex];
            const inputs = currentStep.querySelectorAll('input[required], select[required], textarea[required]');
            let isValid = true;

            inputs.forEach(input => {
                if (!input.value.trim()) {
                    isValid = false;
                    input.style.borderColor = '#ff1744';
                } else {
                    input.style.borderColor = '';
                }
            });

            return isValid;
        }

        // Form submit
        bookingForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const currentLang = localStorage.getItem('qwash_lang') || 'pt';
            const originalBtnText = submitBtn.textContent;

            submitBtn.textContent = currentLang === 'pt' ? 'A ENVIAR...' : 'SENDING...';
            submitBtn.disabled = true;
            if (formStatus) {
                formStatus.textContent = '';
                formStatus.style.color = '';
            }

            // Collect all form data from all steps
            const allFormData = {
                name: document.getElementById('name').value.trim(),
                email: document.getElementById('email').value.trim(),
                phone: document.getElementById('phone').value.trim(),
                vehicle: document.getElementById('vehicle').value.trim(),
                date: document.getElementById('date').value,
                time: document.getElementById('time').value,
                service: document.getElementById('service')?.value || '',
                message: document.getElementById('message')?.value.trim() || ''
            };

            // Basic validation
            if (!allFormData.name || !allFormData.email || !allFormData.phone ||
                !allFormData.vehicle || !allFormData.date || !allFormData.time || !allFormData.service) {
                showError(currentLang === 'pt' ? 'Por favor, preencha todos os campos obrigatórios.' : 'Please fill in all required fields.');
                return;
            }

            // Email validation
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(allFormData.email)) {
                showError(currentLang === 'pt' ? 'Email inválido.' : 'Invalid email.');
                return;
            }

            try {
                const res = await fetch('/api/bookings', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(allFormData)
                });

                const data = await res.json();

                if (data.success) {
                    showSuccess(currentLang === 'pt'
                        ? '✓ Marcação realizada com sucesso! Receberá um email de confirmação.'
                        : '✓ Booking confirmed! You will receive a confirmation email.');
                    bookingForm.reset();
                    showStep(formSteps.length - 1); // Go to success state
                } else {
                    showError(currentLang === 'pt' ? 'Erro: ' + (data.error || 'Tente novamente.') : 'Error: ' + (data.error || 'Try again.'));
                }
            } catch (err) {
                console.error('Booking error:', err);
                showError(currentLang === 'pt'
                    ? 'Erro de ligação ao servidor. Tente novamente mais tarde.'
                    : 'Server connection error. Please try again later.');
            } finally {
                // Only reset button if form is still visible (not on success)
                if (!bookingForm.hidden) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = submitBtn.dataset.pt || 'CONFIRMAR MARCAÇÃO';
                }
            }
        });

        function showSuccess(msg) {
            const successScreen = document.getElementById('formSuccess');
            if (successScreen) {
                successScreen.hidden = false;
                bookingForm.hidden = true;
            }
        }

        function showError(msg) {
            if (formStatus) {
                formStatus.style.color = '#ff1744';
                formStatus.textContent = msg;
            }
            submitBtn.disabled = false;
            submitBtn.textContent = submitBtn.dataset.pt || 'CONFIRMAR MARCAÇÃO';
        }
    }

    // ========================================================
    // 10. TESTIMONIALS MARQUEE
    // ========================================================
    function initTestimonialsMarquee() {
        const marqueeTrack = document.getElementById('marqueeTrack');
        if (!marqueeTrack) return;

        const testimonials = [
            {
                pt: 'Agradeço imenso pelo serviço, ficou impecável e super cheiroso.',
                en: 'Thank you so much for the service, it was spotless and smelled amazing.',
                rating: '★★★★★'
            },
            {
                pt: 'Serviço brilhante. Acabamento muito bom. 100%.',
                en: 'Brilliant service. Very good finish. 100%.',
                rating: '★★★★★'
            },
            {
                pt: 'Experimentei hoje a @qwash_cars e adorei o resultado! Sinto que tenho um carro completamente novo.',
                en: 'I tried @qwash_cars today and loved the result! I feel like I have a completely new car.',
                rating: '★★★★★'
            },
            {
                pt: 'Adorei o resultado da limpeza. Ficou tudo impecável, super limpinho e com um cuidado incrível.',
                en: 'I loved the cleaning result. Everything was spotless, super clean.',
                rating: '★★★★★'
            },
            {
                pt: 'Só tenho a agradecer o excelente trabalho! Foste incrível.',
                en: 'I just have to thank you for the excellent work! You were incredible.',
                rating: '★★★★★'
            }
        ];

        function createMarqueeItem(testimonial, lang) {
            const item = document.createElement('div');
            item.className = 'marquee-item testimonial-card';
            item.innerHTML = `
                <div class="testimonial-stars">${testimonial.rating}</div>
                <p class="testimonial-text">"${testimonial[lang]}"</p>
                <div class="testimonial-author">
                    <span class="author-anon">👤 Cliente Anónimo</span>
                </div>
            `;
            return item;
        }

        // Initialize with current language
        const currentLang = localStorage.getItem('qwash_lang') || 'pt';

        // Create all testimonials
        testimonials.forEach(test => {
            const item = createMarqueeItem(test, currentLang);
            marqueeTrack.appendChild(item);
        });

        // Duplicate entire set for seamless loop
        const items = [...marqueeTrack.children];
        items.forEach(item => {
            const clone = item.cloneNode(true);
            marqueeTrack.appendChild(clone);
        });
    }

    // ========================================================
    // 11. PROJECT MODAL
    // ========================================================
    function initProjectModal() {
        const modal = document.getElementById('projectModal');
        const modalClose = modal?.querySelector('.modal-close');
        const modalPrev = modal?.querySelector('.modal-prev');
        const modalNext = modal?.querySelector('.modal-next');
        const modalThumbs = modal?.querySelector('.modal-thumbs');

        if (!modal || !modalClose) return;

        // Sample project data - will be populated dynamically
        const projects = {
            audi: {
                title: 'Audi A5 - Lavagem Completa',
                badge: 'Lavagem Completa',
                images: [
                    'assets/audi-1.jpg',
                    'assets/audi-2.jpg',
                    'assets/audi-3.jpg',
                    'assets/audi-4.jpg',
                    'assets/audi-5.jpg',
                    'assets/audi-6.jpg',
                    'assets/audi-7.jpg',
                    'assets/audi-8.jpg',
                    'assets/audi-9.jpg',
                    'assets/audi-10.jpg',
                    'assets/audi-11.jpg',
                    'assets/audi-12.jpg'
                ]
            },
            seat: {
                title: 'SEAT Ateca - Lavagem Premium',
                badge: 'Lavagem Premium',
                images: [
                    'assets/seat-1.jpg',
                    'assets/seat-2.jpg',
                    'assets/seat-3.jpg',
                    'assets/seat-4.jpg',
                    'assets/seat-5.jpg',
                    'assets/seat-6.jpg',
                    'assets/seat-7.jpg',
                    'assets/seat-8.jpg',
                    'assets/seat-9.jpg',
                    'assets/seat-10.jpg',
                    'assets/seat-11.jpg'
                ]
            },
            golf: {
                title: 'VW Golf - Limpeza Detalhada',
                badge: 'Limpeza Detalhada',
                images: [
                    'assets/golf-1.jpg',
                    'assets/golf-2.jpg',
                    'assets/golf-3.jpg',
                    'assets/golf-4.jpg',
                    'assets/golf-5.jpg',
                    'assets/golf-6.jpg',
                    'assets/golf-7.jpg',
                    'assets/golf-8.jpg',
                    'assets/golf-9.jpg'
                ]
            }
        };

        let currentProject = null;
        let currentIndex = 0;

        function showImage(idx) {
            if (!currentProject) return;
            const total = currentProject.images.length;
            currentIndex = (idx + total) % total;
            const imgs = modal.querySelectorAll('#modalGallery img');
            imgs.forEach((img, i) => img.classList.toggle('active', i === currentIndex));
            const thumbs = modal.querySelectorAll('.modal-thumb');
            thumbs.forEach((t, i) => t.classList.toggle('active', i === currentIndex));
            thumbs[currentIndex]?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
            const counter = modal.querySelector('#modalCounter');
            if (counter) counter.textContent = `${currentIndex + 1} / ${total}`;
        }

        function openProject(projectKey) {
            const project = projects[projectKey];
            if (!project) return;
            currentProject = project;
            currentIndex = 0;

            const modalTitle = modal.querySelector('#modalTitle');
            const modalBadge = modal.querySelector('#modalBadge');
            const modalGallery = modal.querySelector('#modalGallery');
            const modalCounter = modal.querySelector('#modalCounter');
            const modalThumbsEl = modal.querySelector('#modalThumbs');

            if (modalTitle) modalTitle.textContent = project.title;
            if (modalBadge) {
                modalBadge.textContent = project.badge;
                modalBadge.className = 'modal-badge';
            }

            if (modalGallery) {
                modalGallery.innerHTML = '';
                project.images.forEach((imgSrc, i) => {
                    const img = document.createElement('img');
                    img.src = imgSrc;
                    img.alt = `${project.title} - Foto ${i + 1}`;
                    img.loading = i === 0 ? 'eager' : 'lazy';
                    img.className = i === 0 ? 'active' : '';
                    img.addEventListener('click', () => showImage(i + 1));
                    modalGallery.appendChild(img);
                });
            }

            if (modalThumbsEl) {
                modalThumbsEl.innerHTML = '';
                project.images.forEach((imgSrc, i) => {
                    const thumb = document.createElement('button');
                    thumb.type = 'button';
                    thumb.className = `modal-thumb${i === 0 ? ' active' : ''}`;
                    thumb.setAttribute('aria-label', `Foto ${i + 1}`);
                    thumb.innerHTML = `<img src="${imgSrc}" alt="" loading="lazy">`;
                    thumb.addEventListener('click', () => showImage(i));
                    modalThumbsEl.appendChild(thumb);
                });
                modalThumbsEl.scrollLeft = 0;
            }

            if (modalCounter) {
                modalCounter.textContent = `1 / ${project.images.length}`;
            }

            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
            modalClose?.focus({ preventScroll: true });
        }

        function closeProject() {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        }

        modalClose?.addEventListener('click', closeProject);
        modal.querySelector('.modal-prev')?.addEventListener('click', () => showImage(currentIndex - 1));
        modal.querySelector('.modal-next')?.addEventListener('click', () => showImage(currentIndex + 1));
        modal.querySelector('.modal-backdrop')?.addEventListener('click', closeProject);
        modal.addEventListener('click', (e) => { if (e.target === modal) closeProject(); });

        document.addEventListener('keydown', (e) => {
            if (!modal.classList.contains('active')) return;
            if (e.key === 'Escape') closeProject();
            else if (e.key === 'ArrowLeft') showImage(currentIndex - 1);
            else if (e.key === 'ArrowRight') showImage(currentIndex + 1);
        });

        // Swipe no telemóvel
        let touchStartX = null;
        modal.addEventListener('touchstart', (e) => { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
        modal.addEventListener('touchend', (e) => {
            if (touchStartX === null) return;
            const dx = e.changedTouches[0].clientX - touchStartX;
            if (Math.abs(dx) > 50) showImage(currentIndex + (dx < 0 ? 1 : -1));
            touchStartX = null;
        }, { passive: true });

        // Clique em qualquer parte do card (foto, texto ou botão da câmara)
        document.querySelectorAll('.project-card').forEach(card => {
            card.style.cursor = 'pointer';
            card.setAttribute('role', 'button');
            card.setAttribute('tabindex', '0');
            card.setAttribute('aria-label', `Ver todas as fotos de ${projects[card.dataset.project]?.title || ''}`);
            card.addEventListener('click', (e) => {
                e.preventDefault();
                if (card.dataset.project) openProject(card.dataset.project);
            });
            card.addEventListener('keydown', (e) => {
                if ((e.key === 'Enter' || e.key === ' ') && card.dataset.project) {
                    e.preventDefault();
                    openProject(card.dataset.project);
                }
            });
        });
    }

    // ========================================================
    // 12. BOTÕES "ESCOLHER ESTE SERVIÇO"
    // ========================================================
    function initServiceSelection() {
        const serviceSelect = document.getElementById('service');
        if (!serviceSelect) return;

        const titleToService = {
            'lavagem simples': 'simples',
            'lavagem premium': 'premium',
            'lavagem de estofos': 'estofos',
            'lavagem ao domicílio': 'domicilio',
            'simple wash': 'simples',
            'premium wash': 'premium',
            'upholstery wash': 'estofos',
            'at-home wash': 'domicilio'
        };

        const serviceButtons = document.querySelectorAll('.card-cta.magnetic');

        serviceButtons.forEach(button => {
            const card = button.closest('.service-card');
            const h3 = card?.querySelector('h3');
            const titlePt = h3?.getAttribute('data-pt') || h3?.textContent?.trim() || '';
            const serviceValue = titleToService[titlePt.toLowerCase()];

            if (!serviceValue) return;

            button.addEventListener('click', () => {
                serviceSelect.value = serviceValue;
                serviceSelect.dispatchEvent(new Event('change', { bubbles: true }));

                const formStatus = document.getElementById('formStatus');
                if (formStatus) {
                    const label = h3?.textContent?.trim() || serviceValue;
                    formStatus.textContent = 'Serviço selecionado: ' + label;
                    formStatus.style.color = '#10b981';
                    setTimeout(() => {
                        formStatus.textContent = '';
                        formStatus.style.color = '';
                    }, 3000);
                }

                const bookingSection = document.getElementById('booking');
                if (bookingSection) {
                    if (lenis) {
                        lenis.scrollTo(bookingSection, { offset: -80 });
                    } else {
                        bookingSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                }
            });
        });
    }

    // ========================================================
    // 13. FOCUS VISIBLE POLYFILL
    // ========================================================
    function initFocusVisible() {
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') {
                document.body.classList.add('keyboard-nav');
            }
        });

        document.addEventListener('mousedown', () => {
            document.body.classList.remove('keyboard-nav');
        });
    }

    // ========================================================
    // 14. REVIEW FORM
    // ========================================================
    function initReviewForm() {
        const reviewForm = document.getElementById('reviewForm');
        const reviewStatus = document.getElementById('reviewStatus');
        const submitReviewBtn = document.getElementById('submitReviewBtn');

        if (!reviewForm) return;

        reviewForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const rating = reviewForm.querySelector('input[name="rating"]:checked');
            const message = document.getElementById('reviewMessage').value.trim();
            const currentLang = localStorage.getItem('qwash_lang') || 'pt';

            if (!rating) {
                reviewStatus.textContent = currentLang === 'pt' ? 'Por favor, selecione uma nota.' : 'Please select a rating.';
                reviewStatus.style.color = '#ff1744';
                return;
            }

            submitReviewBtn.disabled = true;
            submitReviewBtn.textContent = currentLang === 'pt' ? 'A ENVIAR...' : 'SENDING...';

            // Simulação de envio
            setTimeout(() => {
                reviewStatus.textContent = currentLang === 'pt' ? 'Obrigado pela sua avaliação!' : 'Thank you for your review!';
                reviewStatus.style.color = '#10b981';
                reviewForm.reset();
                submitReviewBtn.disabled = false;
                submitReviewBtn.textContent = submitReviewBtn.dataset.pt || 'ENVIAR AVALIAÇÃO';
            }, 1000);
        });
    }

    // ========================================================
    // INITIALIZATION
    // ========================================================
    document.addEventListener('DOMContentLoaded', () => {
        // Core initializations
        initLenis();
        initParticles();
        initAdminAccess();
        initLanguageSwitcher();
        initBookingForm();
        initComparisonSliders();
        initGalleryCarousel();
        initFocusVisible();
        initReviewForm(); // Adicionado aqui

        // GSAP needs a moment for Lenis to be ready
        setTimeout(() => {
            initGSAP();
            initMagneticButtons();
            initTestimonialsMarquee();
            initProjectModal();
            initServiceSelection();
        }, 100);

        // Handle page transitions / back-forward cache
        window.addEventListener('pageshow', (e) => {
            if (e.persisted) {
                ScrollTrigger?.refresh();
                lenis?.resize();
            }
        });
    });

    // Expose for debugging
    window.QwashCars = {
        lenis: () => lenis,
        refresh: () => { ScrollTrigger?.refresh(); lenis?.resize(); }
    };
})();