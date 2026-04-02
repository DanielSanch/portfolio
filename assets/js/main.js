/* ============================================
   BERLIN DEV - Portfolio JavaScript
   Typing effect, scroll animations, i18n, form
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

    // ==========================================
    // TYPED TEXT EFFECT
    // ==========================================
    const typedEl = document.getElementById('typed-text');
    const phrases = {
        en: [
            'web applications.',
            'server infrastructure.',
            'AI-powered solutions.',
            'LMS platforms.',
            'automation systems.',
            'SaaS products.',
            'business tools that work.'
        ],
        es: [
            'aplicaciones web.',
            'infraestructura de servidores.',
            'soluciones con IA.',
            'plataformas LMS.',
            'sistemas de automatización.',
            'productos SaaS.',
            'herramientas que funcionan.'
        ]
    };

    let currentLang = 'en';
    let phraseIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typingTimeout;

    function typeEffect() {
        const currentPhrases = phrases[currentLang];
        const currentPhrase = currentPhrases[phraseIndex];

        if (!isDeleting) {
            typedEl.textContent = currentPhrase.substring(0, charIndex + 1);
            charIndex++;
            if (charIndex === currentPhrase.length) {
                isDeleting = true;
                typingTimeout = setTimeout(typeEffect, 2000);
                return;
            }
            typingTimeout = setTimeout(typeEffect, 70);
        } else {
            typedEl.textContent = currentPhrase.substring(0, charIndex - 1);
            charIndex--;
            if (charIndex === 0) {
                isDeleting = false;
                phraseIndex = (phraseIndex + 1) % currentPhrases.length;
                typingTimeout = setTimeout(typeEffect, 400);
                return;
            }
            typingTimeout = setTimeout(typeEffect, 40);
        }
    }

    typeEffect();

    // ==========================================
    // NAVBAR SCROLL EFFECT
    // ==========================================
    const navbar = document.getElementById('navbar');
    let lastScroll = 0;

    window.addEventListener('scroll', () => {
        const currentScroll = window.scrollY;
        if (currentScroll > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
        lastScroll = currentScroll;
    }, { passive: true });

    // ==========================================
    // MOBILE NAVIGATION
    // ==========================================
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.querySelector('.nav-links');

    // Create overlay
    const overlay = document.createElement('div');
    overlay.className = 'nav-overlay';
    document.body.appendChild(overlay);

    function toggleMenu() {
        hamburger.classList.toggle('active');
        navLinks.classList.toggle('open');
        overlay.classList.toggle('active');
        document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
    }

    hamburger.addEventListener('click', toggleMenu);
    overlay.addEventListener('click', toggleMenu);

    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            if (navLinks.classList.contains('open')) toggleMenu();
        });
    });

    // ==========================================
    // SCROLL REVEAL ANIMATIONS
    // ==========================================
    const revealElements = document.querySelectorAll(
        '.section-header, .about-profile, .about-text, .tech-stack, .project-card, .service-card, .contact-info, .contact-form, .pricing-note'
    );

    revealElements.forEach(el => el.classList.add('reveal'));

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry, i) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, i * 80);
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -60px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));

    // ==========================================
    // LANGUAGE TOGGLE (EN/ES)
    // ==========================================
    const langToggle = document.getElementById('langToggle');
    const langFlag = langToggle.querySelector('.lang-flag');

    function switchLanguage(lang) {
        currentLang = lang;
        langFlag.textContent = lang === 'en' ? 'ES' : 'EN';

        // Update all data-en / data-es elements
        document.querySelectorAll('[data-en]').forEach(el => {
            const text = el.getAttribute(`data-${lang}`);
            if (text) {
                if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                    el.placeholder = text;
                } else if (el.tagName === 'OPTION') {
                    el.textContent = text;
                } else {
                    el.innerHTML = text;
                }
            }
        });

        // Update CV download link
        const cvLink = document.getElementById('cv-download');
        if (cvLink) {
            cvLink.href = lang === 'es'
                ? 'assets/JD_Sanchez_HojaDeVida.pdf'
                : 'assets/JD_Sanchez_Resume.pdf';
        }

        // Reset typing effect
        clearTimeout(typingTimeout);
        phraseIndex = 0;
        charIndex = 0;
        isDeleting = false;
        typedEl.textContent = '';
        typeEffect();

        // Update HTML lang
        document.documentElement.lang = lang;
    }

    langToggle.addEventListener('click', () => {
        switchLanguage(currentLang === 'en' ? 'es' : 'en');
    });

    // Auto-detect language from browser
    const browserLang = navigator.language.substring(0, 2);
    if (browserLang === 'es') {
        switchLanguage('es');
    }

    // ==========================================
    // SMOOTH SCROLL FOR NAV LINKS
    // ==========================================
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', (e) => {
            const target = document.querySelector(link.getAttribute('href'));
            if (target) {
                e.preventDefault();
                const navHeight = navbar.offsetHeight - 15;
                const targetPos = target.getBoundingClientRect().top + window.scrollY - navHeight;
                window.scrollTo({ top: targetPos, behavior: 'smooth' });
            }
        });
    });

    // ==========================================
    // CONTACT FORM (Google Apps Script)
    // ==========================================
    const FORM_ENDPOINT = 'https://script.google.com/macros/s/AKfycbxlh-DxDVEtCa8JwBljp4hcD0ivU78Q4lmFK07-6sioMpTgLqbQxup9zObleNt018CNVw/exec';
    const contactForm = document.getElementById('contactForm');

    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const submitBtn = contactForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.textContent = currentLang === 'es' ? 'Enviando...' : 'Sending...';
        submitBtn.style.opacity = '0.7';

        const formData = new FormData(contactForm);
        const data = Object.fromEntries(formData);

        try {
            await fetch(FORM_ENDPOINT, {
                method: 'POST',
                mode: 'no-cors',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            const successMsg = currentLang === 'es'
                ? { title: 'Mensaje enviado', desc: 'Gracias por escribirme. Te responderé pronto.' }
                : { title: 'Message sent', desc: 'Thanks for reaching out. I\'ll get back to you soon.' };

            contactForm.innerHTML = `
                <div class="form-success">
                    <div class="success-icon">&#x2705;</div>
                    <h3>${successMsg.title}</h3>
                    <p>${successMsg.desc}</p>
            </div>
        `;
        } catch (error) {
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
            submitBtn.style.opacity = '1';

            const errorMsg = currentLang === 'es'
                ? 'Error al enviar. Intenta de nuevo o escríbeme a hola@jdsanchez.dev'
                : 'Failed to send. Try again or email me at hola@jdsanchez.dev';
            alert(errorMsg);
        }
    });

    // ==========================================
    // CURSOR GLOW EFFECT (desktop only)
    // ==========================================
    if (window.matchMedia('(pointer: fine)').matches) {
        const glow = document.createElement('div');
        glow.className = 'cursor-glow';
        document.body.appendChild(glow);

        let mouseX = 0, mouseY = 0;
        let glowX = 0, glowY = 0;

        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            glow.classList.add('active');
        });

        document.addEventListener('mouseleave', () => {
            glow.classList.remove('active');
        });

        function animateGlow() {
            glowX += (mouseX - glowX) * 0.08;
            glowY += (mouseY - glowY) * 0.08;
            glow.style.left = glowX + 'px';
            glow.style.top = glowY + 'px';
            requestAnimationFrame(animateGlow);
        }
        animateGlow();
    }

    // ==========================================
    // ACTIVE NAV LINK HIGHLIGHT
    // ==========================================
    const sections = document.querySelectorAll('section[id]');
    const navLinksAll = document.querySelectorAll('.nav-links a[href^="#"]');

    const navObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.id;
                navLinksAll.forEach(link => {
                    link.style.color = '';
                    if (link.getAttribute('href') === `#${id}`) {
                        link.style.color = 'var(--text-primary)';
                    }
                });
            }
        });
    }, {
        threshold: 0.3,
        rootMargin: '-80px 0px -50% 0px'
    });

    sections.forEach(section => navObserver.observe(section));

    // ==========================================
    // PARALLAX ON PROJECT CARDS (subtle)
    // ==========================================
    if (window.matchMedia('(pointer: fine)').matches) {
        document.querySelectorAll('.project-card').forEach(card => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width - 0.5;
                const y = (e.clientY - rect.top) / rect.height - 0.5;
                card.style.transform = `translateY(-4px) perspective(800px) rotateX(${y * -3}deg) rotateY(${x * 3}deg)`;
            });
            card.addEventListener('mouseleave', () => {
                card.style.transform = '';
            });
        });
    }

});
