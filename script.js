/**
 * PORTFOLIO — ALEX SILVA SANTOS
 * Main script: Canvas, Cursor, Scroll, Modal, Counter
 */

// Shared site state (language is set by the accessibility module below)
const SITE = { lang: document.documentElement.lang === 'pt-BR' ? 'pt' : 'en' };

// ===========================
// 1. PARTICLE CANVAS
// ===========================
(function initCanvas() {
    const canvas = document.getElementById('bg-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let W, H, particles = [];
    const isLight = () => document.documentElement.getAttribute('data-theme') === 'light';

    function resize() {
        W = canvas.width = window.innerWidth;
        H = canvas.height = window.innerHeight;
    }

    class Particle {
        constructor() { this.reset(true); }
        reset(init) {
            this.x = Math.random() * W;
            this.y = init ? Math.random() * H : H + 10;
            this.size = Math.random() * 1.5 + 0.3;
            this.speed = Math.random() * 0.3 + 0.1;
            this.opacity = Math.random() * 0.4 + 0.05;
            this.alt = Math.random() > 0.6;
            this.drift = (Math.random() - 0.5) * 0.2;
        }
        update() {
            this.y -= this.speed;
            this.x += this.drift;
            if (this.y < -10) this.reset(false);
        }
        draw() {
            ctx.save();
            ctx.globalAlpha = this.opacity;
            ctx.fillStyle = isLight() ? (this.alt ? '#0369a1' : '#6d28d9') : (this.alt ? '#38bdf8' : '#a78bfa');
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    function initParticles() {
        particles = [];
        const count = Math.min(120, Math.floor((W * H) / 14000));
        for (let i = 0; i < count; i++) particles.push(new Particle());
    }

    function loop() {
        // Dyslexia-friendly mode: no animated background
        if (document.documentElement.getAttribute('data-dys') === '1') {
            requestAnimationFrame(loop);
            return;
        }
        ctx.clearRect(0, 0, W, H);

        // Subtle background grid
        ctx.strokeStyle = isLight() ? 'rgba(15,23,42,0.06)' : 'rgba(255,255,255,0.025)';
        ctx.lineWidth = 0.5;
        const gridSize = 80;
        for (let x = 0; x < W; x += gridSize) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
        }
        for (let y = 0; y < H; y += gridSize) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
        }

        particles.forEach(p => { p.update(); p.draw(); });
        requestAnimationFrame(loop);
    }

    resize();
    initParticles();
    loop();
    window.addEventListener('resize', () => { resize(); initParticles(); });
})();

// ===========================
// 2. CUSTOM CURSOR
// ===========================
(function initCursor() {
    const cursor = document.getElementById('cursor');
    const follower = document.getElementById('cursor-follower');
    if (!cursor || window.matchMedia('(max-width: 768px)').matches) return;

    let mouseX = 0, mouseY = 0;
    let followerX = 0, followerY = 0;

    document.addEventListener('mousemove', e => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        cursor.style.left = mouseX + 'px';
        cursor.style.top = mouseY + 'px';
    });

    document.addEventListener('mousedown', () => document.body.classList.add('cursor-clicking'));
    document.addEventListener('mouseup', () => document.body.classList.remove('cursor-clicking'));

    function animateFollower() {
        followerX += (mouseX - followerX) * 0.12;
        followerY += (mouseY - followerY) * 0.12;
        follower.style.left = followerX + 'px';
        follower.style.top = followerY + 'px';
        requestAnimationFrame(animateFollower);
    }
    animateFollower();

    // Hover effect
    document.querySelectorAll('a, button, .project-card-v2, .stack-category').forEach(el => {
        el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
        el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });
})();

// ===========================
// 3. READING PROGRESS BAR
// ===========================
(function initReadingBar() {
    const bar = document.getElementById('reading-bar');
    if (!bar) return;
    window.addEventListener('scroll', () => {
        const total = document.body.scrollHeight - window.innerHeight;
        const pct = total > 0 ? (window.scrollY / total) * 100 : 0;
        bar.style.width = pct + '%';
    });
})();

// ===========================
// 4. SCROLLED HEADER
// ===========================
(function initHeader() {
    const header = document.getElementById('header');
    if (!header) return;
    window.addEventListener('scroll', () => {
        header.classList.toggle('scrolled', window.scrollY > 40);
    });
})();

// ===========================
// 5. MOBILE MENU
// ===========================
(function initMobileMenu() {
    const toggle = document.getElementById('menuToggle');
    const menu = document.getElementById('mobileMenu');
    if (!toggle || !menu) return;

    toggle.addEventListener('click', () => {
        menu.classList.toggle('open');
    });

    document.querySelectorAll('.m-link').forEach(link => {
        link.addEventListener('click', () => menu.classList.remove('open'));
    });
})();

// ===========================
// 6. SCROLL REVEAL
// ===========================
(function initReveal() {
    const els = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
    if (!els.length) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Respect inline animation-delay
                const el = entry.target;
                const delay = parseFloat(el.style.animationDelay || '0') * 1000;
                setTimeout(() => el.classList.add('revealed'), delay);
                observer.unobserve(el);
            }
        });
    }, { threshold: 0.12 });

    els.forEach(el => observer.observe(el));
})();

// ===========================
// 7. ANIMATED COUNTER (HERO STATS)
// ===========================
(function initCounters() {
    const counters = document.querySelectorAll('.stat-num[data-target]');
    if (!counters.length) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            const target = parseInt(el.getAttribute('data-target'));
            const duration = 1200;
            const start = performance.now();

            function tick(now) {
                const elapsed = now - start;
                const progress = Math.min(elapsed / duration, 1);
                const ease = 1 - Math.pow(1 - progress, 3);
                el.textContent = Math.round(ease * target);
                if (progress < 1) requestAnimationFrame(tick);
                else el.textContent = target;
            }
            requestAnimationFrame(tick);
            observer.unobserve(el);
        });
    }, { threshold: 0.5 });

    counters.forEach(el => observer.observe(el));
})();

// ===========================
// 8. SMOOTH SCROLL
// ===========================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        const id = this.getAttribute('href');
        const target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        window.scrollTo({ top: target.offsetTop - 70, behavior: 'smooth' });
    });
});

// ===========================
// 9. PROJECT DATABASE
// ===========================
const projectData = [
    {
        title: "Case Control — IT Santa Isabel",
        sub: "Deployment of the system in a real-world environment · Santa Isabel City Hall",
        stack: ["Python", "Django", "SQL", "PDF Reports", "Login/Auth"],
        content: `
            <h3>Context</h3>
            <p>Corporate system developed and deployed at the IT Directorate of Santa Isabel City Hall. In daily use by the technical team.</p>
            <h3>Delivered Features</h3>
            <ul>
                <li>Total replacement of manual processes with a digital system;</li>
                <li>Complete case management: creation, reopening, and closing;</li>
                <li>PDF report generation with filters by period and responsible party;</li>
                <li>Secure access control via login, with differentiated user profiles.</li>
            </ul>
            <h3>Impact</h3>
            <p>Drastically reduced ticket tracking time and centralized the city hall's maintenance history into a single auditable system.</p>
        `
    },
    {
        title: "Real-Time Libras Communication System",
        sub: "AI & Computer Vision · Web Application",
        stack: ["Python", "Flask", "OpenCV", "MediaPipe", "TensorFlow", "LSTM", "PostgreSQL", "gTTS", "REST API", "JavaScript"],
        content: `
            <h3>About the Project</h3>
            <p>A web application that makes communication between deaf and hearing people easier by recognizing Brazilian Sign Language (Libras) signs in real time and converting them into text and audio.</p>
            <h3>How it works</h3>
            <ul>
                <li>The camera captures the user's hand movements;</li>
                <li><strong>OpenCV</strong> handles image capture and processing, and <strong>MediaPipe</strong> extracts 21 hand landmarks per hand;</li>
                <li>A <strong>TensorFlow LSTM</strong> model classifies the sequence of movements into signs;</li>
                <li>Recognized signs become text and are then spoken aloud using <strong>gTTS</strong>.</li>
            </ul>
            <h3>Main Features</h3>
            <ul>
                <li>Real-time sign capture and recognition through the camera;</li>
                <li>Sign-to-text conversion and audio playback of the recognized text;</li>
                <li>Accessible interface built with HTML, CSS, and JavaScript;</li>
                <li>Admin area to follow usage statistics, stored in PostgreSQL.</li>
            </ul>
            <h3>Architecture & Development</h3>
            <p>The frontend and backend are separated and communicate through a Flask REST API. The project followed an <strong>incremental methodology</strong>, building features gradually with tests and improvements along the way.</p>
            <h3>Goal</h3>
            <p>Promote digital and social inclusion of the deaf community, using AI, computer vision, and web development to reduce communication barriers.</p>
        `
    },
    {
        title: "School Library Control System",
        sub: "Management & Logistics · School Environment",
        stack: ["Python", "Flask", "MySQL", "Role-Based Access", "UX/UI"],
        content: `
            <h3>Objective</h3>
            <p>Develop a system capable of organizing collections, registering loans, and verifying book availability to support school library management.</p>
            <h3>Key Features</h3>
            <ul>
                <li><strong>Role-Based Access:</strong> Specific permissions for Students, Teachers, and Administrators.</li>
                <li><strong>Loan Management:</strong> Complete control over check-outs, returns, and deadline renewals.</li>
                <li><strong>Detailed Registration:</strong> Captures essential data including Name, CPF, Class, and Contact info.</li>
                <li><strong>Responsibility Score:</strong> A unique evaluation system for students and teachers based on their return history.</li>
            </ul>
            <h3>Business Rules</h3>
            <ul>
                <li>Standard loan period of one week with administrative renewal options.</li>
                <li>Full CRUD (Create, Read, Update, Delete) capabilities for administrative profiles.</li>
                <li>System-wide availability alerts and organization reminders.</li>
            </ul>
        `
    },
    {
        title: "Ecological Park Platform",
        sub: "GovTech & Institutional Portal · FATEC & City Hall",
        stack: ["PHP", "MySQL", "JavaScript", "Networking", "Agile"],
        content: `
            <h3>About the Project</h3>
            <p>An academic initiative developed at FATEC in partnership with the City Hall of Itaquaquecetuba to modernize public services and park management.</p>
            <h3>My Role & Contributions</h3>
            <ul>
                <li><strong>Network Management:</strong> Supported infrastructure organization and technical communication within a multidisciplinary team.</li>
                <li><strong>Coordination:</strong> Acted in project management and team synchronization using Agile Methodologies.</li>
                <li><strong>Admin System:</strong> Developed features for visitor scheduling, engagement tracking, and environmental education management.</li>
                <li><strong>Modernization:</strong> Delivered a complete institutional website to improve public service accessibility and digital presence.</li>
            </ul>
        `
    },
    {
        title: "Senai Library",
        sub: "Web Application · Python + Django",
        stack: ["Python 3", "Django", "ORM", "SQLite", "HTML/CSS"],
        content: `
            <h3>About the Project</h3>
            <p>Complete web platform for academic library management, built with Python and Django following modern software engineering standards.</p>
            <h3>Features</h3>
            <ul>
                <li>Intuitive interface for fast book searching and consultation;</li>
                <li>Optimization of loan and return workflows;</li>
                <li>Database integration via Django ORM;</li>
                <li>Significant improvement in end-user experience.</li>
            </ul>
        `
    },
    {
        title: "School Integration System",
        sub: "Web Portal · C# + ASP.NET",
        stack: ["C#", "ASP.NET", "SQL Server", "MVC", "Responsive Design"],
        content: `
            <h3>Problem Solved</h3>
            <p>Communication gaps between families and schools directly impact academic performance. This system provides real-time access to grades, attendance, and teacher remarks.</p>
            <h3>Technical Specs</h3>
            <ul>
                <li>Developed with <strong>C# (ASP.NET) and SQL Server</strong>;</li>
                <li>Role differentiation: Parents, Teachers, and Students;</li>
                <li>Instant access to grades, frequency, and announcements;</li>
                <li>Responsive interface adapted for mobile devices.</li>
            </ul>
        `
    },
    {
        title: "Sustainable School Recycling",
        sub: "Gamification Platform · Front-End",
        stack: ["HTML5", "CSS3", "JavaScript", "Responsive Design"],
        content: `
            <h3>Proposal</h3>
            <p>A system that encourages recycling in the school environment by transforming delivered waste into educational credits — featuring a class ranking for collective engagement.</p>
            <h3>Features</h3>
            <ul>
                <li>Recyclable material delivery registry for students and staff;</li>
                <li>Point attribution (Ecocredits) exchangeable for books and school kits;</li>
                <li>"Sustainable Classes" ranking to promote healthy competition;</li>
                <li>Environmental impact reports per grade level.</li>
            </ul>
        `
    },
    {
        title: "ECOCREDITS — SGTS",
        sub: "Sustainable Exchange Management System",
        stack: ["HTML5", "CSS3", "JavaScript"],
        content: `
            <h3>Social Inclusion and Sustainability</h3>
            <p>Focused on valuing recyclable material pickers. Transforms collection work into direct returns — credits exchangeable for food and basic necessities.</p>
            <h3>How it works</h3>
            <ul>
                <li>Collaborators deliver materials (cans, iron, electronics) and accumulate credits;</li>
                <li>Credits are exchanged for <strong>food products</strong>;</li>
                <li>Combats social invisibility and precarious working conditions;</li>
                <li>Encourages collective awareness regarding waste disposal.</li>
            </ul>
        `
    },
    {
        title: "Panco Process BPMN",
        sub: "Process Engineering · Corporate Modeling",
        stack: ["BPMN 2.0", "Process Modeling", "IT Management"],
        content: `
            <h3>Process Engineering</h3>
            <p>Complete technical modeling of a corporate management process for Panco, using industry-standard BPMN notation.</p>
            <h3>Scope</h3>
            <ul>
                <li>Detailed flow mapping using BPMN 2.0 notation;</li>
                <li>Identification of bottlenecks and critical control points;</li>
                <li>Optimization proposal for greater transparency and agility;</li>
                <li>Documentation focused on internal process standardization.</li>
            </ul>
        `
    },
];

// ===========================
// 10. PROJECT MODAL
// ===========================
(function initModal() {
    const modal = document.getElementById('projectModal');
    const backdrop = document.getElementById('modalBackdrop');
    const panel = document.getElementById('modalPanel');
    const closeBtn = document.getElementById('closeModal');
    const modalData = document.getElementById('modal-data');
    if (!modal) return;

    let currentIndex = null;

    function openModal(index) {
        const base = projectData[index];
        if (!base) return;
        const tr = (SITE.lang === 'pt' && window.I18N && I18N.projects && I18N.projects[base.title]) || {};
        const proj = Object.assign({}, base, tr);
        currentIndex = index;

        const stackHTML = proj.stack.map(t => `<span>${t}</span>`).join('');
        modalData.innerHTML = `
            <h2>${proj.title}</h2>
            <p class="modal-sub">${proj.sub}</p>
            <div class="modal-body">${proj.content}</div>
            <div class="modal-stack">${stackHTML}</div>
        `;

        modal.classList.add('open');
        document.body.style.overflow = 'hidden';
    }

    function closeModal() {
        currentIndex = null;
        modal.classList.remove('open');
        document.body.style.overflow = '';
    }

    // Open when clicking cards
    document.querySelectorAll('.project-card-v2').forEach(card => {
        card.addEventListener('click', () => {
            const idx = parseInt(card.getAttribute('data-index'));
            openModal(idx);
        });
    });

    // Re-render the open modal when the language changes
    window.refreshModal = () => {
        if (currentIndex !== null && modal.classList.contains('open')) openModal(currentIndex);
    };

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (backdrop) backdrop.addEventListener('click', closeModal);

    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') closeModal();
    });
})();

// ===========================
// 11. SUBTLE HERO PARALLAX EFFECT
// ===========================
(function initParallax() {
    const hero = document.getElementById('hero');
    if (!hero || window.matchMedia('(max-width: 768px)').matches) return;

    window.addEventListener('scroll', () => {
        const scrolled = window.scrollY;
        const heroInner = hero.querySelector('.hero-inner');
        if (heroInner) {
            heroInner.style.transform = `translateY(${scrolled * 0.18}px)`;
            heroInner.style.opacity = 1 - scrolled * 0.001;
        }
    });
})();

// ===========================
// 12. ACCESSIBILITY PANEL
//     theme · text size · dyslexia mode · language (EN / PT)
// ===========================
(function initA11y() {
    const STORE = 'portfolio-a11y';
    const root = document.documentElement;
    const I = window.I18N || {};
    const dict = I.pt || {};
    const titleEn = document.title;
    const MAX_FS = 4;
    const FS_LABELS = ['88%', '100%', '113%', '125%', '150%'];

    // ---- state (persisted) ----
    const state = { theme: 'dark', fs: 1, dys: false, lang: 'en' };
    try { Object.assign(state, JSON.parse(localStorage.getItem(STORE) || '{}')); } catch (e) {}
    state.theme = state.theme === 'light' ? 'light' : 'dark';
    const n = parseInt(state.fs, 10);
    state.fs = (n >= 0 && n <= MAX_FS) ? n : 1;
    state.dys = state.dys === true;
    state.lang = state.lang === 'pt' ? 'pt' : 'en';

    function save() {
        try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) {}
    }

    // ---- elements ----
    const wrap = document.getElementById('a11y');
    const toggle = document.getElementById('a11yToggle');
    const panel = document.getElementById('a11yPanel');
    if (!wrap || !toggle || !panel) return;
    const themeBtns = panel.querySelectorAll('[data-theme-set]');
    const langBtns = panel.querySelectorAll('[data-lang-set]');
    const fsDown = document.getElementById('fsDown');
    const fsUp = document.getElementById('fsUp');
    const fsValue = document.getElementById('fsValue');
    const dysBtn = document.getElementById('dysToggle');
    const resetBtn = document.getElementById('a11yReset');

    // ---- translation targets (collected once, while the page is still in English) ----
    const norm = s => s.replace(/\s+/g, ' ').trim();
    const SKIP = new Set(['SCRIPT', 'STYLE', 'SVG', 'CANVAS', 'NOSCRIPT', 'TITLE']);
    const modalData = document.getElementById('modal-data');
    const has = k => Object.prototype.hasOwnProperty.call(dict, k);
    // Fallback for dates that are not in the dictionary (e.g. "Dec 2026", "Sep/2025 — Present")
    const MONTHS = { Jan: 'Jan', Feb: 'Fev', Mar: 'Mar', Apr: 'Abr', May: 'Mai', Jun: 'Jun', Jul: 'Jul', Aug: 'Ago', Sep: 'Set', Oct: 'Out', Nov: 'Nov', Dec: 'Dez' };
    const MONTH_RE = /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g;
    const DATE_RE = /^(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)(?:[\/ ]\d{4})?|\d{4}|Present|Current|—|-|\s)+$/;
    function autoDate(key) {
        MONTH_RE.lastIndex = 0;
        if (!DATE_RE.test(key) || !MONTH_RE.test(key)) return null;
        MONTH_RE.lastIndex = 0;
        return key.replace(MONTH_RE, m => MONTHS[m]).replace(/\b(Present|Current)\b/g, 'Atual');
    }

    const targets = [];

    (function collect(parent) {
        for (const el of parent.children) {
            if (SKIP.has(el.tagName.toUpperCase()) || el === modalData) continue;
            const html = el.innerHTML;
            if (html.trim()) {
                const key = norm(html);
                const pt = has(key) ? dict[key] : autoDate(key);
                if (pt !== null) { targets.push({ el, en: html, pt }); continue; }
            }
            collect(el);
        }
    })(document.body);

    const ariaEls = Array.from(document.querySelectorAll('[aria-label]'))
        .map(el => ({ el, en: el.getAttribute('aria-label') }));

    // ---- appliers ----
    function applyTheme() {
        root.setAttribute('data-theme', state.theme);
        themeBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.themeSet === state.theme)));
    }

    function applyFs() {
        root.setAttribute('data-fs', state.fs);
        fsValue.textContent = FS_LABELS[state.fs];
        fsDown.disabled = state.fs <= 0;
        fsUp.disabled = state.fs >= MAX_FS;
    }

    function applyDys() {
        if (state.dys) root.setAttribute('data-dys', '1'); else root.removeAttribute('data-dys');
        dysBtn.setAttribute('aria-checked', String(state.dys));
    }

    function applyLang() {
        const pt = state.lang === 'pt';
        targets.forEach(t => { t.el.innerHTML = pt ? t.pt : t.en; });
        ariaEls.forEach(a => a.el.setAttribute('aria-label', (pt && has(a.en)) ? dict[a.en] : a.en));
        root.lang = pt ? 'pt-BR' : 'en';
        document.title = (pt && I.titlePt) ? I.titlePt : titleEn;
        SITE.lang = state.lang;
        langBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.langSet === state.lang)));
        if (window.refreshModal) window.refreshModal();
    }

    // ---- events ----
    themeBtns.forEach(b => b.addEventListener('click', () => {
        state.theme = b.dataset.themeSet; applyTheme(); save();
    }));
    langBtns.forEach(b => b.addEventListener('click', () => {
        state.lang = b.dataset.langSet; applyLang(); save();
    }));
    fsDown.addEventListener('click', () => { if (state.fs > 0) { state.fs--; applyFs(); save(); } });
    fsUp.addEventListener('click', () => { if (state.fs < MAX_FS) { state.fs++; applyFs(); save(); } });
    dysBtn.addEventListener('click', () => { state.dys = !state.dys; applyDys(); save(); });
    resetBtn.addEventListener('click', () => {
        state.theme = 'dark'; state.fs = 1; state.dys = false;
        applyTheme(); applyFs(); applyDys(); save();
    });

    function setOpen(open) {
        panel.classList.toggle('open', open);
        toggle.setAttribute('aria-expanded', String(open));
    }
    toggle.addEventListener('click', () => setOpen(!panel.classList.contains('open')));
    document.addEventListener('click', e => {
        if (panel.classList.contains('open') && !wrap.contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && panel.classList.contains('open')) {
            setOpen(false);
            toggle.focus();
        }
    });

    // ---- init ----
    applyTheme();
    applyFs();
    applyDys();
    applyLang();
})();
