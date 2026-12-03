// Nieuwe versie online? Oranje bolletje op de knop Meer en bovenaan het menu een knop
// "Nieuwe versie · bijwerken" (zoals in Detect). Kijkt bij openen, bij terugkomen in de app
// en elk halfuur. Herlaadt nooit vanzelf: pas als je op de knop tikt.
(function () {
    'use strict';
    const loaded = window.SPORT_OP_TV_RELEASE && window.SPORT_OP_TV_RELEASE.version;
    if (!loaded) return;

    const url = new URL(location.href);
    if (url.searchParams.has('bijgewerkt')) {
        url.searchParams.delete('bijgewerkt');
        history.replaceState(history.state, '', url.pathname + url.search + url.hash);
    }

    const newer = (a, b) => {
        const x = a.split('.').map(Number), y = b.split('.').map(Number);
        for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
        return false;
    };

    // Nieuwste versie uit de online release-notes.js: de eerste versie na "RELEASES = [".
    function onlineVersion(text) {
        const start = text.indexOf('RELEASES = [');
        const m = start >= 0 && /["']?version["']?\s*:\s*["'](\d+\.\d+\.\d+)["']/.exec(text.slice(start));
        return m ? m[1] : null;
    }

    let shown = false;
    function show(version) {
        if (shown) return;
        shown = true;
        const style = document.createElement('style');
        style.textContent = `
            #hamburger-btn.has-update { position:relative; }
            #hamburger-btn.has-update::after { content:""; position:absolute; top:-3px; right:-3px; width:12px; height:12px; border-radius:50%; background:#f97316; box-shadow:0 0 0 2px var(--card-bg,#fff); }
            .app-update-btn { display:flex; align-items:center; justify-content:center; gap:8px; width:100%; min-height:44px; margin:0 0 16px; padding:10px 14px; border:0; border-radius:10px; background:#f97316; color:#111; font:inherit; font-weight:700; cursor:pointer; }
            .app-update-btn::before { content:""; width:9px; height:9px; border-radius:50%; background:currentColor; }
            .app-update-btn:hover { background:#fb8c3c; }
        `;
        document.head.appendChild(style);
        document.getElementById('hamburger-btn')?.classList.add('has-update');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'app-update-btn';
        btn.textContent = 'Nieuwe versie · bijwerken';
        btn.setAttribute('aria-label', `Nieuwe versie ${version} laden`);
        btn.addEventListener('click', () => {
            const next = new URL(location.href);
            next.searchParams.set('bijgewerkt', String(Date.now()));
            location.replace(next.href);
        });
        document.querySelector('.side-menu-content')?.prepend(btn);
    }

    function check() {
        if (shown || document.visibilityState !== 'visible' || !navigator.onLine) return;
        fetch(`release-notes.js?t=${Date.now()}`, { cache: 'no-store' })
            .then(r => (r.ok ? r.text() : ''))
            .then(text => { const v = onlineVersion(text); if (v && newer(v, loaded)) show(v); })
            .catch(() => {});
    }

    check();
    document.addEventListener('visibilitychange', check);
    setInterval(check, 30 * 60 * 1000);
})();
