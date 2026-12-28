// Visitor stats with GoatCounter: free, no cookies, no personal data, so no consent banner needed.
// Loaded on every page by site-chrome.js. Off until GC_CODE is set.
//
// Setup (once): create a free account at https://www.goatcounter.com/signup, pick a code
// (e.g. "khalilbrik" gives https://khalilbrik.goatcounter.com), and put that code below.
//
// What it records:
//   page views                         automatically, one per page load
//   section/<id>                       a homepage section was really seen (40% on screen)
//   click/whatsapp, click/email,       contact actions, with where on the page they happened
//   click/copy-email
//   out/<site>                         clicks to Dentistia, LK-HUB, LinkedIn, GitHub...
//   form/email, form/whatsapp          the contact form was sent (after validation)
//   lang/<fr|en|ar>                    language switches
(() => {
    const GC_CODE = '';   // ← your GoatCounter code goes here, e.g. 'khalilbrik'

    const queue = [];
    const send = (path, title) => {
        const gc = window.goatcounter;
        if (gc && typeof gc.count === 'function') gc.count({ path, title: title || path, event: true });
        else queue.push([path, title]);
    };
    // Public hook used by home.js for the contact form; a no-op while stats are off
    window.track = GC_CODE ? send : () => {};
    if (!GC_CODE) return;
    if (/^(localhost|127\.|\[::1\]$)/.test(location.hostname)) return;   // never count local testing

    const s = document.createElement('script');
    s.async = true;
    s.dataset.goatcounter = `https://${GC_CODE}.goatcounter.com/count`;
    s.src = 'https://gc.zgo.at/count.js';
    s.onload = () => { queue.splice(0).forEach(([p, t]) => send(p, t)); };
    document.head.appendChild(s);

    const where = el => {
        if (el.closest('.wa-fab')) return 'floating-button';
        if (el.closest('.sf')) return 'footer';
        if (el.closest('.sh, .sheet')) return 'header';
        const sec = el.closest('section[id], .hero');
        return sec ? (sec.id || 'hero') : 'page';
    };

    document.addEventListener('click', e => {
        const el = e.target.closest('a, button');
        if (!el) return;
        if (el.matches('[data-copy]')) return send('click/copy-email', `Copied email (${where(el)})`);
        const href = el.getAttribute('href') || '';
        if (/wa\.me\//.test(href)) return send('click/whatsapp', `WhatsApp (${where(el)})`);
        if (href.startsWith('mailto:')) return send('click/email', `Email link (${where(el)})`);
        if (/^https?:\/\//.test(href)) {
            try {
                const host = new URL(href).hostname.replace(/^www\./, '');
                if (host !== location.hostname) send(`out/${host}`, `Outbound: ${host} (${where(el)})`);
            } catch (err) { /* ignore malformed links */ }
        }
    }, true);

    document.addEventListener('langchange', e => send(`lang/${e.detail.lang}`, `Switched language to ${e.detail.lang}`));

    // Homepage: which sections people actually reach (counted once a section crosses the
    // middle of the screen, which works for sections taller than the screen too)
    const watchSections = () => {
        const sections = document.querySelectorAll('main section[id]');
        if (!sections.length || !('IntersectionObserver' in window)) return;
        const io = new IntersectionObserver(entries => {
            entries.forEach(en => {
                if (!en.isIntersecting) return;
                io.unobserve(en.target);
                send(`section/${en.target.id}`, `Saw section: ${en.target.id}`);
            });
        }, { rootMargin: '-45% 0px -45% 0px' });
        sections.forEach(sec => io.observe(sec));
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchSections);
    else watchSections();
})();
