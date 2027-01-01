// Toernooien: één bouwsteen voor elk groot toernooi (WK, EK, CL-knock-out, ...).
// - In het sporttabblad een smalle strook: per lopend toernooi één regel
//   (naam, fase van vandaag, zender). Tik = het blok klapt open; steeds maar één open.
// - In het menu Meer een lijst met alle lopende en komende toernooien.
// Elk toernooi levert met describe() zijn fases en (optioneel) overzichtstabs;
// de gegevens komen altijd uit een echte bron (zie de module per toernooi).
// Niets verklappen: strook en overzicht starten dicht, geen aantallen in de kop.
// Open/dicht wordt alleen onthouden tot herladen (niet opgeslagen).
(function () {
    'use strict';

    const MONTHS = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
    const SPORT_LABELS = { voetbal: 'Voetbal', darts: 'Darts', f1: 'F1', motogp: 'MotoGP', handbal: 'Handbal' };

    const escapeHtml = value => String(value ?? '')
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

    // Toernooien met een eigen blok. describe(ctx) geeft { phases, panels, sub }.
    const registry = [];
    // Alleen voor de lijst in het menu: toernooien zonder (nog) eigen blok.
    const calendar = [];
    // Open/dicht tot herladen: id van de open kaart, en open overzichten.
    const state = { openCard: '', openOverview: new Set(), tab: new Map() };

    function register(tournament) {
        const index = registry.findIndex(t => t.id === tournament.id);
        if (index >= 0) registry.splice(index, 1, tournament); else registry.push(tournament);
    }

    function addCalendar(items = []) {
        items.forEach(item => {
            if (!calendar.some(c => c.id === item.id)) calendar.push(item);
        });
    }

    function dateKey(d) {
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }

    function addDays(key, days) {
        const d = new Date(`${key}T12:00:00`);
        d.setDate(d.getDate() + days);
        return dateKey(d);
    }

    function formatRange(from, to) {
        const a = new Date(`${from}T12:00:00`);
        const b = new Date(`${to}T12:00:00`);
        if (from === to) return `${a.getDate()} ${MONTHS[a.getMonth()]}`;
        const year = a.getFullYear() !== b.getFullYear() ? ` ${b.getFullYear()}` : '';
        if (a.getMonth() === b.getMonth() && !year) return `${a.getDate()}–${b.getDate()} ${MONTHS[b.getMonth()]}`;
        return `${a.getDate()} ${MONTHS[a.getMonth()]}–${b.getDate()} ${MONTHS[b.getMonth()]}${year}`;
    }

    function daysBetween(fromKey, toKey) {
        return Math.round((new Date(`${toKey}T12:00:00`) - new Date(`${fromKey}T12:00:00`)) / 86400000);
    }

    // Een toernooi staat in de strook van een week voor de start tot en met de finaledag.
    function isShown(t, todayKey) {
        return todayKey >= (t.showFrom || addDays(t.from, -7)) && todayKey <= (t.showTo || t.to);
    }

    function activeFor(sport, todayKey) {
        return registry.filter(t => t.sport === sport && isShown(t, todayKey)).sort((a, b) => a.from.localeCompare(b.from));
    }

    function phaseTarget(phase, todayKey, dates) {
        const running = todayKey >= phase.from && todayKey <= phase.to;
        if (running && dates.has(todayKey)) return todayKey;
        const candidates = Array.isArray(phase.dates) && phase.dates.length ? [...phase.dates].sort() : null;
        if (candidates) return candidates.find(d => dates.has(d)) || '';
        for (let key = phase.from; key <= phase.to; key = addDays(key, 1)) if (dates.has(key)) return key;
        return '';
    }

    // Korte stand van zaken voor de kop van de kaart (zonder uitslagen).
    function statusLabel(t, phases, todayKey) {
        const running = phases.filter(p => todayKey >= p.from && todayKey <= p.to);
        if (running.length) return running.map(p => p.name).join(' · ');
        if (todayKey < t.from) {
            const days = daysBetween(todayKey, t.from);
            return days === 1 ? 'begint morgen' : `begint over ${days} dagen`;
        }
        const next = phases.find(p => todayKey < p.from);
        return next ? `${next.name} vanaf ${formatRange(next.from, next.from)}` : 'afgelopen';
    }

    function cardHtml(t, ctx) {
        const info = t.describe(ctx) || {};
        const phases = info.phases || [];
        const dates = new Set(ctx.availableDates || []);
        const open = state.openCard === t.id;
        const chips = phases.map(phase => {
            const running = ctx.todayKey >= phase.from && ctx.todayKey <= phase.to;
            const target = phaseTarget(phase, ctx.todayKey, dates);
            const cls = `wk-chip${running ? ' wk-now' : ''}${ctx.todayKey > phase.to ? ' wk-done' : ''}`;
            return `<button type="button" class="${cls}"${target ? ` data-wk-date="${target}"` : ' disabled'}${running ? ' aria-current="date"' : ''}>`
                + `<span class="wk-chip-name">${escapeHtml(phase.name)}</span><span class="wk-chip-date">${escapeHtml(formatRange(phase.from, phase.to))}</span></button>`;
        }).join('');

        const panels = (info.panels || []).filter(p => p && p.html);
        let overview = '';
        if (panels.length) {
            const activeTab = panels.some(p => p.key === state.tab.get(t.id)) ? state.tab.get(t.id) : (info.defaultPanel || panels[0].key);
            const tabs = panels.length > 1
                ? `<div class="hwk-tabs" role="tablist">${panels.map(p => `<button type="button" role="tab" class="hwk-tab" data-tn-tab="${escapeHtml(p.key)}" aria-selected="${p.key === activeTab}">${escapeHtml(p.name)}</button>`).join('')}</div>`
                : '';
            const icon = info.overviewIcon ? `<img src="${escapeHtml(info.overviewIcon)}" alt="" class="wk-flag">` : '';
            overview = `<details class="wk-dutch tn-overview" data-tn-overview="${escapeHtml(t.id)}"${state.openOverview.has(t.id) ? ' open' : ''}>`
                + `<summary><span class="wk-dutch-title">${icon}${escapeHtml(info.overviewTitle || 'Overzicht')}</span></summary>`
                + tabs
                + panels.map(p => `<div class="tn-panel" data-tn-panel="${escapeHtml(p.key)}"${p.key === activeTab ? '' : ' hidden'}>${p.html}</div>`).join('')
                + `</details>`;
        }

        return `<details class="tn-card tn-${escapeHtml(t.sport)}" data-tn="${escapeHtml(t.id)}"${open ? ' open' : ''}>`
            + `<summary class="tn-summary"><span class="tn-text"><span class="tn-name">${escapeHtml(t.name)}</span>`
            + `<span class="tn-status">${escapeHtml(statusLabel(t, phases, ctx.todayKey))} · ${escapeHtml(formatRange(t.from, t.to))}</span></span>`
            + `<span class="wk-channel tn-channel">${escapeHtml(t.channel)}</span></summary>`
            + `<div class="tn-body">`
            + (info.sub ? `<p class="wk-sub tn-sub">${escapeHtml(info.sub)}</p>` : '')
            + (chips ? `<div class="wk-rounds" role="list">${chips}</div>` : '')
            + overview
            + `</div></details>`;
    }

    function renderStrip(sport, ctx = {}) {
        if (!ctx.todayKey) return '';
        const list = activeFor(sport, ctx.todayKey);
        if (!list.length) return '';
        return `<section class="tn-strip" aria-label="Toernooien">${list.map(t => cardHtml(t, ctx)).join('')}</section>`;
    }

    // Lijst voor het menu: lopend en komend, alle sporten.
    function listItems(todayKey) {
        const blocks = registry.map(t => ({ id: t.id, sport: t.sport, name: t.name, from: t.from, to: t.to, channel: t.channel, block: true }));
        const extra = calendar.filter(c => !blocks.some(b => b.id === c.id)).map(c => ({ ...c, block: false }));
        return [...blocks, ...extra]
            .filter(item => item.to >= todayKey)
            .sort((a, b) => a.from.localeCompare(b.from) || a.name.localeCompare(b.name));
    }

    function renderMenuList(todayKey) {
        const items = listItems(todayKey);
        if (!items.length) return '<p class="tn-empty">Geen toernooien gepland.</p>';
        return items.map(item => {
            const running = todayKey >= item.from;
            const days = daysBetween(todayKey, item.from);
            const when = running ? 'nu bezig' : days === 1 ? 'morgen' : days <= 60 ? `over ${days} dagen` : '';
            const reg = registry.find(t => t.id === item.id);
            const tappable = item.block && reg && isShown(reg, todayKey);
            const tag = tappable ? 'button type="button"' : 'div';
            const close = tappable ? 'button' : 'div';
            return `<${tag} class="tn-item tn-${escapeHtml(item.sport)}${running ? ' tn-running' : ''}"${tappable ? ` data-tn-open="${escapeHtml(item.id)}" data-tn-sport="${escapeHtml(item.sport)}"` : ''}>`
                + `<span class="tn-item-sport">${escapeHtml(SPORT_LABELS[item.sport] || item.sport)}</span>`
                + `<span class="tn-item-name">${escapeHtml(item.name)}</span>`
                + `<span class="tn-item-meta">${escapeHtml(formatRange(item.from, item.to))}${item.channel ? ` · ${escapeHtml(item.channel)}` : ''}${when ? ` · <strong>${escapeHtml(when)}</strong>` : ''}</span>`
                + `</${close}>`;
        }).join('');
    }

    // Klik- en open/dicht-afhandeling (aan te roepen vanuit de app).
    function handleToggle(target) {
        if (target.matches?.('details.tn-card')) {
            const id = target.dataset.tn;
            if (target.open) {
                state.openCard = id;
                const row = target.querySelector('.wk-rounds');
                const now = row?.querySelector('.wk-now');
                if (row && now) row.scrollLeft = Math.max(0, row.scrollLeft + now.getBoundingClientRect().left - row.getBoundingClientRect().left - 14);
                target.closest('.tn-strip')?.querySelectorAll('details.tn-card[open]').forEach(other => { if (other !== target) other.open = false; });
            } else if (state.openCard === id) state.openCard = '';
            return true;
        }
        if (target.matches?.('details.tn-overview')) {
            const id = target.dataset.tnOverview;
            if (target.open) state.openOverview.add(id); else state.openOverview.delete(id);
            return true;
        }
        return false;
    }

    function handleTab(tab) {
        const box = tab.closest('.tn-overview');
        if (!box) return false;
        state.tab.set(box.dataset.tnOverview, tab.dataset.tnTab);
        box.querySelectorAll('[data-tn-tab]').forEach(node => node.setAttribute('aria-selected', String(node === tab)));
        box.querySelectorAll('[data-tn-panel]').forEach(node => { node.hidden = node.dataset.tnPanel !== tab.dataset.tnTab; });
        return true;
    }

    function openCard(id) { state.openCard = id; }

    // Komende toernooien voor de lijst in het menu (nog zonder eigen blok). Alleen met
    // een officiële bron; zender alleen als die bevestigd is. Opgezocht 2-1-2027:
    // UEFA-kalender 2027 (uefa.com), Ziggo Sport t/m 2031 (vodafoneziggo.nl),
    // FIFA (inside.fifa.com), KNVB-handboek bekerfinale 2027, UEFA EURO 2028-schema,
    // EHF (eurohandball.com).
    addCalendar([
        { id: 'cl-vrouwen-2027-ko', sport: 'voetbal', name: 'Champions League vrouwen · knock-out', from: '2027-02-03', to: '2027-05-29' },
        { id: 'cl-2027-ko', sport: 'voetbal', name: 'Champions League · knock-out', from: '2027-02-16', to: '2027-06-05', channel: 'Ziggo Sport' },
        { id: 'knvb-beker-finale-2027', sport: 'voetbal', name: 'KNVB-bekerfinale', from: '2027-04-18', to: '2027-04-18' },
        { id: 'el-finale-2027', sport: 'voetbal', name: 'Europa League-finale', from: '2027-05-26', to: '2027-05-26', channel: 'Ziggo Sport' },
        { id: 'ehf-cl-vrouwen-final4-2027', sport: 'handbal', name: 'EHF Champions League vrouwen · Final4', from: '2027-05-29', to: '2027-05-30' },
        { id: 'ecl-finale-2027', sport: 'voetbal', name: 'Conference League-finale', from: '2027-06-02', to: '2027-06-02', channel: 'Ziggo Sport' },
        { id: 'nations-league-finals-2027', sport: 'voetbal', name: 'Nations League · finaleronde', from: '2027-06-09', to: '2027-06-13' },
        { id: 'wk-voetbal-vrouwen-2027', sport: 'voetbal', name: 'WK voetbal vrouwen', from: '2027-06-24', to: '2027-07-25' },
        { id: 'ek-handbal-mannen-2028', sport: 'handbal', name: 'EK handbal mannen', from: '2028-01-13', to: '2028-01-30' },
        { id: 'ek-voetbal-2028', sport: 'voetbal', name: 'EK voetbal', from: '2028-06-09', to: '2028-07-09' }
    ]);

    window.SPORT_OP_TV_TOERNOOIEN = {
        register, addCalendar, registry, calendar, state, renderStrip, renderMenuList, listItems,
        activeFor, isShown, statusLabel, formatRange, handleToggle, handleTab, openCard, escapeHtml
    };
})();
