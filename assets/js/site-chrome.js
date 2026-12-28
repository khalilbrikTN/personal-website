// Shared site header, language switcher, theme toggle, floating WhatsApp button and footer:
// the single source of truth for every page.
//
// Usage: place this tag as the first element inside <body>; the header renders in place:
//   <script src="assets/js/site-chrome.js"></script>        (root pages)
//   <script src="../assets/js/site-chrome.js"></script>     (projects/, posts/)
// and, where the footer should go:
//   <footer data-site-footer></footer>
//
// Language: ?lang=fr|en|ar, else the saved choice, else English. Pages whose <html> carries
// data-i18n-page also get lang/dir set and translate their own content (assets/js/i18n.js);
// every other page translates only this chrome. Changes fire a "langchange" event on document.
(function () {
    const root = document.documentElement;
    const LANGS = ['fr', 'en', 'ar'];
    const store = (k, v) => { try { v === undefined ? (v = localStorage.getItem(k)) : localStorage.setItem(k, v); } catch (e) { v = null; } return v; };

    const saved = store('theme');
    if (saved === 'light' || saved === 'dark') root.dataset.theme = saved;

    const urlLang = new URLSearchParams(location.search).get('lang');
    let lang = LANGS.includes(urlLang) ? urlLang : (LANGS.includes(store('lang')) ? store('lang') : 'en');
    const i18nPage = root.hasAttribute('data-i18n-page');

    const script = document.currentScript;
    const base = script.src.replace(/assets\/js\/site-chrome\.js.*$/, '');
    const path = location.pathname;
    const file = path.split('/').pop() || 'index.html';
    const isHome = file === 'index.html' && !/\/(projects|posts)\//.test(path);
    const isBlog = file === 'blog.html' || /\/posts\//.test(path);

    const EMAIL = 'mohamedkhalil.brik@aucegypt.edu';
    const LINKEDIN = 'https://www.linkedin.com/in/mohamed-khalil-brik-457164183/';
    const GITHUB = 'https://github.com/khalilbrikTN';
    const SCHOLAR = 'https://scholar.google.com/citations?user=lmmjDp8AAAAJ&hl=en';

    const T = {
        en: {
            work: 'Work', services: 'Services', experience: 'Experience', education: 'Education', writing: 'Writing', contact: 'Contact',
            resume: 'Resume', download: 'Download resume', skip: 'Skip to content', theme: 'Toggle dark mode',
            open: 'Open menu', close: 'Close menu', lang: 'Language', email: 'Email',
            wa: 'Message me on WhatsApp', waText: 'Hi Khalil, I found your website and would like to talk about an AI Engineering role.',
            more: 'Academics', certs: 'Certifications', freelance: 'Freelance', resources: 'Resources',
        },
        fr: {
            work: 'Projets', services: 'Services', experience: 'Expérience', education: 'Formation', writing: 'Articles', contact: 'Contact',
            resume: 'CV', download: 'Télécharger le CV', skip: 'Aller au contenu', theme: 'Changer de thème',
            open: 'Ouvrir le menu', close: 'Fermer le menu', lang: 'Langue', email: 'E-mail',
            wa: 'M’écrire sur WhatsApp', waText: 'Bonjour Khalil, j’ai vu votre site et j’aimerais échanger au sujet d’un poste en IA.',
            more: 'Parcours académique', certs: 'Certifications', freelance: 'Freelance', resources: 'Ressources',
        },
        ar: {
            work: 'الأعمال', services: 'الخدمات', experience: 'الخبرات', education: 'التعليم', writing: 'المقالات', contact: 'تواصل',
            resume: 'السيرة الذاتية', download: 'تحميل السيرة الذاتية', skip: 'انتقل إلى المحتوى', theme: 'تبديل الوضع الداكن',
            open: 'فتح القائمة', close: 'إغلاق القائمة', lang: 'اللغة', email: 'البريد',
            wa: 'راسلني على واتساب', waText: 'مرحبًا خليل، اطلعت على موقعك وأود التحدث معك بخصوص وظيفة في الذكاء الاصطناعي.',
            more: 'المسار الأكاديمي', certs: 'الشهادات', freelance: 'العمل الحر', resources: 'موارد',
        },
    };
    const t = k => (T[lang] && T[lang][k]) || T.en[k];
    const waHref = () => 'https://wa.me/393522282361?text=' + encodeURIComponent(t('waText'));

    const section = hash => (isHome ? hash : base + 'index.html' + hash);
    const NAV = [
        { k: 'work', href: section('#work') },
        { k: 'services', href: section('#services') },
        { k: 'experience', href: section('#experience') },
        { k: 'education', href: section('#education') },
        // Writing (blog.html) is hidden from the nav for now; the pages still exist. Uncomment to bring it back:
        // { k: 'writing', href: base + 'blog.html', active: isBlog },
        { k: 'contact', href: section('#contact') },
    ];

    const svg = (d, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
    const I_MENU = svg('<path d="M4 7h16M4 12h16M4 17h16"/>');
    const I_CLOSE = svg('<path d="M18 6 6 18M6 6l12 12"/>');
    const I_MOON = svg('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>', 'i-moon');
    const I_SUN = svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>', 'i-sun');
    const I_DOWN = svg('<path d="M12 4v12M6 11l6 6 6-6M5 20h14"/>');
    const I_WA = '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" focusable="false"><path fill="currentColor" d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35M12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.57.94.95-3.48-.22-.36a9.44 9.44 0 0 1-1.45-5.03c0-5.2 4.24-9.44 9.45-9.44a9.38 9.38 0 0 1 6.68 2.77 9.39 9.39 0 0 1 2.76 6.68c0 5.21-4.24 9.44-9.45 9.44m8.04-17.48A11.3 11.3 0 0 0 12.05.69C5.78.69.68 5.79.68 12.05c0 2 .52 3.96 1.52 5.68L.58 23.31l5.7-1.5a11.33 11.33 0 0 0 5.77 1.47h.01c6.26 0 11.36-5.1 11.36-11.36 0-3.04-1.18-5.89-3.33-8.04"/></svg>';

    const navLinks = () => NAV.map(n =>
        `<a href="${n.href}"${n.active ? ' aria-current="page"' : ''}>${t(n.k)}</a>`).join('');
    const switcher = () => `<div class="lang-switch" role="group" aria-label="${t('lang')}">${
        [['fr', 'FR', 'Français'], ['en', 'EN', 'English'], ['ar', 'ع', 'العربية']].map(([code, label, name]) =>
            `<button type="button" data-lang="${code}" lang="${code}" aria-label="${name}" aria-pressed="${code === lang}">${label}</button>`).join('')
    }</div>`;

    script.insertAdjacentHTML('beforebegin', `
    <a href="#main" class="skip-link">${t('skip')}</a>
    <header class="sh">
        <div class="wrap sh-inner">
            <a href="${base}index.html" class="sh-brand" aria-label="Mohamed Khalil Brik">
                <img src="${base}assets/img/me.webp" alt="" width="28" height="28">
                <span>Khalil Brik</span>
            </a>
            <nav class="sh-nav" aria-label="Main">${navLinks()}</nav>
            <div class="sh-actions">
                ${switcher()}
                <button type="button" class="icon-btn theme-toggle" aria-label="${t('theme')}">${I_MOON}${I_SUN}</button>
                <button type="button" class="icon-btn sh-menu" aria-label="${t('open')}" aria-expanded="false" aria-controls="sheet">${I_MENU}</button>
            </div>
        </div>
    </header>
    <div class="sheet-backdrop" aria-hidden="true"></div>
    <nav class="sheet" id="sheet" aria-label="Mobile">
        <div class="sheet-links">${navLinks()}</div>
    </nav>
    <a href="${waHref()}" class="wa-fab" target="_blank" rel="noopener noreferrer" aria-label="${t('wa')}">${I_WA}<span class="wa-fab-label">${t('wa')}</span></a>`);

    const header = document.querySelector('.sh');
    const sheet = document.getElementById('sheet');
    const menuBtn = header.querySelector('.sh-menu');
    const fab = document.querySelector('.wa-fab');

    const backdrop = document.querySelector('.sheet-backdrop');
    const setMenu = open => {
        sheet.classList.toggle('is-open', open);
        backdrop.classList.toggle('is-open', open);
        document.body.classList.toggle('menu-open', open);
        menuBtn.setAttribute('aria-expanded', String(open));
        menuBtn.setAttribute('aria-label', t(open ? 'close' : 'open'));
        menuBtn.innerHTML = open ? I_CLOSE : I_MENU;
    };
    menuBtn.addEventListener('click', () => setMenu(!sheet.classList.contains('is-open')));
    sheet.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
    backdrop.addEventListener('click', () => setMenu(false));
    // Close the menu if the screen grows past the phone layout (rotation, resize)
    matchMedia('(min-width: 1025px)').addEventListener('change', e => { if (e.matches) setMenu(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

    header.querySelector('.theme-toggle').addEventListener('click', () => {
        const dark = root.dataset.theme
            ? root.dataset.theme === 'dark'
            : matchMedia('(prefers-color-scheme: dark)').matches;
        root.dataset.theme = dark ? 'light' : 'dark';
        store('theme', root.dataset.theme);
    });

    const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 8);
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // ── Language ───────────────────────────────────────
    const loadArabicFonts = () => {
        if (document.getElementById('ar-fonts')) return;
        const l = document.createElement('link');
        l.id = 'ar-fonts';
        l.rel = 'stylesheet';
        l.href = 'https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=IBM+Plex+Sans+Arabic:wght@400;500;600&display=swap';
        document.head.appendChild(l);
    };

    const footerHTML = () => `
        <div class="wrap sf-inner">
            <p>&copy; ${new Date().getFullYear()} Mohamed Khalil Brik</p>
            <p class="sf-links">
                <a href="mailto:${EMAIL}">${t('email')}</a>
                <a href="${LINKEDIN}" target="_blank" rel="noopener noreferrer">LinkedIn</a>
                <a href="${GITHUB}" target="_blank" rel="noopener noreferrer">GitHub</a>
                <a href="${SCHOLAR}" target="_blank" rel="noopener noreferrer">Scholar</a>
                <a href="${waHref()}" target="_blank" rel="noopener noreferrer">WhatsApp</a>
            </p>
        </div>`;

    const renderChrome = () => {
        header.querySelector('.sh-nav').innerHTML = navLinks();
        sheet.querySelector('.sheet-links').innerHTML = navLinks();
        header.querySelector('.theme-toggle').setAttribute('aria-label', t('theme'));
        header.querySelector('.lang-switch').setAttribute('aria-label', t('lang'));
        header.querySelectorAll('.lang-switch button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
        document.querySelector('.skip-link').textContent = t('skip');
        menuBtn.setAttribute('aria-label', t(sheet.classList.contains('is-open') ? 'close' : 'open'));
        fab.href = waHref();
        fab.setAttribute('aria-label', t('wa'));
        fab.querySelector('.wa-fab-label').textContent = t('wa');
        document.querySelectorAll('.sf').forEach(f => { f.innerHTML = footerHTML(); });
    };

    const applyLang = () => {
        root.dataset.lang = lang;
        if (i18nPage) {
            root.lang = lang;
            root.dir = lang === 'ar' ? 'rtl' : 'ltr';
        }
        if (lang === 'ar') loadArabicFonts();
    };
    applyLang();

    header.querySelector('.lang-switch').addEventListener('click', e => {
        const b = e.target.closest('button[data-lang]');
        if (!b || b.dataset.lang === lang) return;
        lang = b.dataset.lang;
        store('lang', lang);
        if (urlLang) history.replaceState(null, '', location.pathname + location.hash);
        applyLang();
        renderChrome();
        document.dispatchEvent(new CustomEvent('langchange', { detail: { lang } }));
    });

    window.siteLang = () => lang;

    // Visitor stats (GoatCounter, cookie-free); stays off until a code is set in stats.js
    const stats = document.createElement('script');
    stats.src = base + 'assets/js/stats.js?v=1';
    stats.async = true;
    document.head.appendChild(stats);

    // Highlight the section in view (homepage only)
    if (isHome && 'IntersectionObserver' in window) {
        document.addEventListener('DOMContentLoaded', () => {
            const io = new IntersectionObserver(entries => {
                entries.forEach(en => {
                    if (!en.isIntersecting) return;
                    header.querySelectorAll('.sh-nav a[href^="#"]').forEach(a =>
                        a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id));
                });
            }, { rootMargin: '-45% 0px -50% 0px' });
            NAV.forEach(n => {
                const target = n.href.startsWith('#') && document.querySelector(n.href);
                if (target) io.observe(target);
            });
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        if (!document.getElementById('main')) {
            const target = document.querySelector('main, article, .container, section');
            if (target) target.id = target.id || 'main';
        }
        document.querySelectorAll('[data-site-footer]').forEach(footer => {
            footer.className = 'sf';
            footer.innerHTML = footerHTML();
        });
    });
})();
