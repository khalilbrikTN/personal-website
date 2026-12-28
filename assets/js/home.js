// Homepage: the hero answer streams in like a grounded LLM response; hovering a citation [n]
// slides its source card out beside it. Plus copy buttons, carousels, the clock and scroll reveals.
// Re-streams the answer when the language changes (see site-chrome.js / i18n.js).
(() => {
    const root = document.documentElement;
    const hero = document.querySelector('.hero');
    const answer = document.getElementById('answer');
    const pop = document.getElementById('cite-pop');
    const srcData = document.querySelector('.src-data');
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Checked per interaction (not once at load) so hybrid touch/mouse devices behave correctly
    const canHover = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const say = window.t || (k => ({ copied: 'Email copied to clipboard', bib: 'BibTeX copied' })[k]);

    // ── Citation pop-out ───────────────────────────────
    const setHot = (n, on) => document.querySelectorAll(`.claim[data-src="${n}"], .cite[data-src="${n}"]`)
        .forEach(el => el.classList.toggle('is-hot', on));
    const SEE_ARROW = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>';

    let openFor = null, hideTimer = null;
    // Cards slide out beside the paragraph (never over the sentence being read): in the space
    // after the text column on wide screens, under the citation on narrow ones.
    const place = cite => {
        const h = hero.getBoundingClientRect();
        const c = cite.getBoundingClientRect();
        const t = answer.getBoundingClientRect();
        const rtl = root.dir === 'rtl';
        const pw = pop.offsetWidth, ph = pop.offsetHeight, gap = 20, pad = 8;
        let side = rtl ? 'left' : 'right';
        let left = rtl ? t.left - h.left - gap - pw : t.right - h.left + gap;
        let top = c.top - h.top + c.height / 2 - ph / 2;
        if (left < pad || left + pw > h.width - pad) {
            side = 'below';
            left = Math.min(Math.max(c.left - h.left + c.width / 2 - pw / 2, pad), h.width - pw - pad);
            top = c.bottom - h.top + 10;
        }
        pop.style.left = left + 'px';
        pop.style.top = Math.max(top, pad) + 'px';
        pop.dataset.side = side;
    };
    const openPop = cite => {
        if (!pop || !srcData) return;
        clearTimeout(hideTimer);
        const n = cite.dataset.src;
        const card = srcData.querySelector(`.src[data-src="${n}"]`);
        if (!card) return;
        if (openFor !== n) {
            if (openFor) setHot(openFor, false);
            const see = srcData.querySelector('.src-see');
            pop.innerHTML = card.outerHTML +
                `<a class="src-see" href="${card.dataset.href}">${see ? see.textContent : 'See the evidence'} ${SEE_ARROW}</a>`;
            pop.classList.remove('is-open');
            pop.hidden = false;
            place(cite);
            void pop.offsetWidth;
            openFor = n;
        }
        pop.classList.add('is-open');
        setHot(n, true);
    };
    const closePop = (now = false) => {
        if (!pop) return;
        clearTimeout(hideTimer);
        const done = () => {
            pop.classList.remove('is-open');
            if (openFor) setHot(openFor, false);
            openFor = null;
        };
        if (now) done(); else hideTimer = setTimeout(done, 160);
    };
    const citeOf = e => e.target.closest && e.target.closest('.hero-answer .cite');

    if (hero && pop) {
        hero.addEventListener('mouseover', e => { const c = citeOf(e); if (c && canHover()) openPop(c); });
        hero.addEventListener('mouseout', e => {
            const c = citeOf(e);
            if (c && canHover() && !(e.relatedTarget && pop.contains(e.relatedTarget))) closePop();
        });
        pop.addEventListener('mouseenter', () => clearTimeout(hideTimer));
        pop.addEventListener('mouseleave', () => closePop());
        hero.addEventListener('focusin', e => { const c = citeOf(e); if (c) openPop(c); });
        hero.addEventListener('focusout', e => {
            if (citeOf(e) && !(e.relatedTarget && pop.contains(e.relatedTarget))) closePop();
        });
        // Touch: the first tap opens the card (its link goes to the evidence); a tap elsewhere closes it
        hero.addEventListener('click', e => {
            const c = citeOf(e);
            if (c && !canHover()) {
                e.preventDefault();
                if (openFor === c.dataset.src) closePop(true); else openPop(c);
            }
        });
        document.addEventListener('click', e => {
            if (openFor && !pop.contains(e.target) && !citeOf(e)) closePop(true);
        });
        document.addEventListener('keydown', e => { if (e.key === 'Escape') closePop(true); });
        addEventListener('resize', () => closePop(true));
        document.addEventListener('langchange', () => closePop(true));
    }

    // Jumping to evidence flashes the target so the eye lands on it
    document.addEventListener('click', e => {
        const a = e.target.closest('a[href^="#"]');
        if (!a || a.getAttribute('href').length < 2 || !(a.closest('.hero') || a.closest('.cite-pop'))) return;
        if (a.classList.contains('cite') && !canHover()) return;
        const target = document.querySelector(a.getAttribute('href'));
        if (!target) return;
        closePop(true);
        target.classList.remove('flash');
        void target.offsetWidth;
        target.classList.add('flash');
        setTimeout(() => target.classList.remove('flash'), 1900);
    });

    // ── Streaming answer ───────────────────────────────
    let run = 0;
    const stream = () => {
        if (!answer || reduceMotion) return;
        const id = ++run;

        // Wrap each word in a span, keeping citations as single units
        const units = [];
        const walk = node => {
            [...node.childNodes].forEach(child => {
                if (child.nodeType === 3) {
                    const frag = document.createDocumentFragment();
                    child.textContent.split(/(\s+)/).forEach(part => {
                        if (!part) return;
                        if (/^\s+$/.test(part)) { frag.append(' '); return; }
                        const w = document.createElement('span');
                        w.className = 'w';
                        w.textContent = part;
                        frag.append(w);
                        units.push(w);
                    });
                    child.replaceWith(frag);
                } else if (child.classList && child.classList.contains('cite')) {
                    units.push(child);
                } else if (child.nodeType === 1) {
                    walk(child);
                }
            });
        };
        walk(answer);

        const caret = document.createElement('span');
        caret.className = 'caret';
        caret.setAttribute('aria-hidden', 'true');

        root.classList.add('streaming');
        root.classList.remove('stream');

        let i = 0;
        const STEP = 26;
        const tick = () => {
            if (id !== run) return;
            const u = units[i];
            if (!u) { setTimeout(() => caret.remove(), 900); return; }
            u.classList.add('on');
            u.after(caret);
            if (u.classList.contains('cite')) {
                u.classList.add('is-hot');
                setTimeout(() => u.classList.remove('is-hot'), 600);
            }
            i++;
            setTimeout(tick, u.classList.contains('cite') ? STEP * 6 : STEP);
        };
        setTimeout(tick, 450);
    };
    if (root.classList.contains('stream')) stream();
    document.addEventListener('langchange', () => {
        if (reduceMotion) return;
        stream();
    });

    // ── Copy buttons ───────────────────────────────────
    const toast = document.getElementById('toast');
    let toastTimer;
    const show = msg => {
        if (!toast) return;
        toast.textContent = msg;
        toast.classList.add('is-on');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('is-on'), 2000);
    };
    const copy = async (text, msg) => {
        try {
            await navigator.clipboard.writeText(text);
            show(msg);
        } catch (e) {
            show(text);
        }
    };
    document.addEventListener('click', e => {
        const btn = e.target.closest('[data-copy], [data-copy-bib]');
        if (!btn) return;
        if (btn.dataset.copy) return copy(btn.dataset.copy, say('copied'));
        const tpl = document.getElementById(btn.dataset.copyBib);
        if (tpl) copy(tpl.innerHTML.trim(), say('bib'));
    });

    // ── Genova local time ──────────────────────────────
    const clock = document.getElementById('clock');
    if (clock) {
        const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Rome', hour: '2-digit', minute: '2-digit' });
        const update = () => { clock.textContent = fmt.format(new Date()); };
        update();
        setInterval(update, 30000);
    }

    // ── Screenshot carousels (live sites) ──────────────
    // Auto-rotates every SHOT_MS while on screen (pauses on hover). The first time a visitor
    // uses an arrow, a dot or a swipe, that carousel switches to manual for good.
    const SHOT_MS = 2500;
    const ARROW = d => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
    document.querySelectorAll('[data-carousel]').forEach(box => {
        const slides = [...box.querySelectorAll('.shot-stage img')];
        const url = box.querySelector('.shot-url');
        const stage = box.querySelector('.shot-stage');
        if (slides.length < 2) return;

        const dots = document.createElement('div');
        dots.className = 'shot-dots';
        dots.setAttribute('aria-hidden', 'true');
        dots.innerHTML = slides.map(() => '<span></span>').join('');
        const prev = document.createElement('button');
        const next = document.createElement('button');
        prev.type = next.type = 'button';
        prev.className = 'shot-nav shot-prev';
        next.className = 'shot-nav shot-next';
        prev.innerHTML = ARROW('m15 18-6-6 6-6');
        next.innerHTML = ARROW('m9 18 6-6-6-6');
        const label = () => {
            prev.setAttribute('aria-label', say('prev') || 'Previous screenshot');
            next.setAttribute('aria-label', say('next') || 'Next screenshot');
        };
        label();
        document.addEventListener('langchange', label);
        box.append(prev, next, dots);
        box.style.setProperty('--shot-ms', SHOT_MS + 'ms');
        const marks = [...dots.children];

        let i = 0, timer = null, visible = false, hovered = false, manual = false;
        const show = n => {
            slides[i].classList.remove('is-on');
            marks[i].classList.remove('is-on');
            i = (n + slides.length) % slides.length;
            [slides[(i + 1) % slides.length], slides[(i - 1 + slides.length) % slides.length]]
                .forEach(s => { if (s.loading === 'lazy') s.loading = 'eager'; });
            slides[i].classList.add('is-on');
            void marks[i].offsetWidth;
            marks[i].classList.add('is-on');
            if (url) {
                url.classList.add('is-swapping');
                setTimeout(() => { url.textContent = slides[i].dataset.url; url.classList.remove('is-swapping'); }, 150);
            }
        };
        // Still rotates under reduced motion (a plain image swap, no zoom: see home.css)
        const running = () => !manual && visible && !hovered && !document.hidden;
        const schedule = () => {
            clearTimeout(timer);
            box.classList.toggle('is-paused', !running());
            if (!running()) return;
            marks[i].classList.remove('is-on');
            void marks[i].offsetWidth;
            marks[i].classList.add('is-on');
            timer = setTimeout(() => { show(i + 1); schedule(); }, SHOT_MS);
        };
        const go = n => {
            manual = true;
            box.classList.add('is-manual');
            show(n);
            schedule();
        };

        marks[0].classList.add('is-on');
        // In right-to-left pages the arrows sit mirrored, so "previous" is still the start side
        prev.addEventListener('click', () => go(i - 1));
        next.addEventListener('click', () => go(i + 1));
        marks.forEach((m, n) => m.addEventListener('click', () => go(n)));
        box.addEventListener('keydown', e => {
            if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
            const fwd = (e.key === 'ArrowRight') !== (root.dir === 'rtl');
            go(i + (fwd ? 1 : -1));
            e.preventDefault();
        });

        // Swipe on touch screens
        let x0 = null, y0 = 0;
        stage.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') { x0 = e.clientX; y0 = e.clientY; } });
        stage.addEventListener('pointerup', e => {
            if (x0 === null) return;
            const dx = e.clientX - x0, dy = e.clientY - y0;
            x0 = null;
            if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
            const fwd = (dx < 0) !== (root.dir === 'rtl');
            go(i + (fwd ? 1 : -1));
        });
        stage.addEventListener('pointercancel', () => { x0 = null; });

        box.addEventListener('mouseenter', () => { hovered = true; schedule(); });
        box.addEventListener('mouseleave', () => { hovered = false; schedule(); });
        document.addEventListener('visibilitychange', schedule);
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(([en]) => { visible = en.isIntersecting; schedule(); }, { threshold: 0.35 }).observe(box);
        } else {
            visible = true;
            schedule();
        }
    });

    // ── Contact form ───────────────────────────────────
    // No server: after validation it opens the visitor's email app (or WhatsApp) with the
    // message already written, addressed to me.
    const form = document.getElementById('ct-form');
    if (form) {
        const TO = 'mohamedkhalil.brik@aucegypt.edu';
        const WA_NUMBER = '393522282361';
        const tt = k => (window.t ? window.t(k) : k);
        const field = name => form.elements[name];
        const fields = ['name', 'email', 'type', 'message'];
        let tried = false;

        const check = name => {
            const el = field(name);
            const v = el.value.trim();
            let msg = '';
            if (name === 'name' && !v) msg = tt('err.name');
            if (name === 'email') msg = !v ? tt('err.email') : (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : tt('err.emailbad'));
            if (name === 'type' && !v) msg = tt('err.type');
            if (name === 'message' && !v) msg = tt('err.msg');
            el.closest('.f-field').classList.toggle('is-invalid', !!msg);
            el.setAttribute('aria-invalid', msg ? 'true' : 'false');
            document.getElementById(el.getAttribute('aria-describedby')).textContent = msg;
            return !msg;
        };
        const validate = () => {
            tried = true;
            const bad = fields.filter(n => !check(n));
            if (bad.length) field(bad[0]).focus();
            return !bad.length;
        };
        fields.forEach(n => {
            const el = field(n);
            el.addEventListener('blur', () => { if (tried || el.value.trim()) check(n); });
            el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', () => {
                if (el.closest('.f-field').classList.contains('is-invalid')) check(n);
            });
        });

        const compose = () => {
            const opt = sel => sel.value ? sel.options[sel.selectedIndex].textContent.trim() : '';
            const name = field('name').value.trim();
            const sep = root.dataset.lang === 'fr' ? ' : ' : ': ';
            const lines = [
                `${tt('lbl.name')}${sep}${name}`,
                `${tt('lbl.email')}${sep}${field('email').value.trim()}`,
                `${tt('lbl.type')}${sep}${opt(field('type'))}`,
            ];
            const budget = opt(field('budget'));
            if (budget) lines.push(`${tt('lbl.budget')}${sep}${budget}`);
            return {
                subject: `${tt('subj')} ${name} · ${opt(field('type'))}`,
                body: lines.join('\n') + '\n\n' + field('message').value.trim(),
            };
        };

        form.addEventListener('submit', e => {
            e.preventDefault();
            if (!validate()) return;
            const { subject, body } = compose();
            show(tt('opening'));
            if (window.track) window.track('form/email', 'Contact form sent by email');
            location.href = `mailto:${TO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        });
        document.getElementById('f-wa').addEventListener('click', () => {
            if (!validate()) return;
            const { subject, body } = compose();
            show(tt('opening.wa'));
            if (window.track) window.track('form/whatsapp', 'Contact form sent by WhatsApp');
            window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(subject + '\n\n' + body)}`, '_blank', 'noopener');
        });
        // Re-translate any visible errors when the language changes
        document.addEventListener('langchange', () => {
            fields.forEach(n => { if (field(n).closest('.f-field').classList.contains('is-invalid')) check(n); });
        });
    }

    // ── Scroll reveal ──────────────────────────────────
    const revealables = document.querySelectorAll('.rv');
    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(entries => {
            entries.forEach(en => {
                if (!en.isIntersecting) return;
                en.target.classList.add('in');
                io.unobserve(en.target);
            });
        }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
        revealables.forEach(el => io.observe(el));
    } else {
        revealables.forEach(el => el.classList.add('in'));
    }
})();
