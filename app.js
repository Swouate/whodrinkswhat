/* La Tournée : application de commande de boissons. */
(function () {
  'use strict';

  const { GLASSES, LIQUIDS, BACKGROUNDS, DEFAULT_DRINKS, drinkSVG, isLight } = window.Drinks;
  const STORE_KEY = 'wdw.v1';
  const DOUBLE_TAP_MS = 320;

  const $ = (sel) => document.querySelector(sel);
  const grid = $('#grid');

  // ---------- État ----------
  let state = load();
  let editMode = false;
  let lastTap = null; // { id, time, before }

  function newId() {
    return 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const s = JSON.parse(raw);
        if (Array.isArray(s.drinks)) return { drinks: s.drinks, counts: s.counts || {} };
      }
    } catch (e) { /* données illisibles : on repart des valeurs par défaut */ }
    return { drinks: DEFAULT_DRINKS.map(d => ({ id: newId(), ...d })), counts: {} };
  }

  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* stockage plein */ }
  }

  const countOf = (id) => state.counts[id] || 0;
  const totalCount = () => state.drinks.reduce((n, d) => n + countOf(d.id), 0);

  function setCount(id, n) {
    if (n > 0) state.counts[id] = n; else delete state.counts[id];
    save();
  }

  // ---------- Rendu de la grille ----------
  function tileInner(d) {
    const light = isLight(d.bg);
    return `<div class="tile-art">${drinkSVG(d)}</div>` +
      `<div class="tile-name ${light ? 'on-light' : ''}">${escapeHTML(d.name || 'Sans nom')}</div>`;
  }

  function render() {
    grid.classList.toggle('editing', editMode);
    document.body.classList.toggle('editing', editMode);
    let html = '';
    state.drinks.forEach((d, i) => {
      const c = countOf(d.id);
      html +=
        `<div class="tile" data-id="${d.id}" style="--bg:${d.bg}">` +
          `<button class="tile-hit" aria-label="${escapeHTML(d.name)}${c ? ', ' + c : ''}">${tileInner(d)}</button>` +
          `<span class="badge ${c ? '' : 'zero'}">${c || ''}</span>` +
          (editMode
            ? `<div class="tile-tools">` +
                `<button class="tool" data-move="-1" ${i === 0 ? 'disabled' : ''} aria-label="Déplacer avant">◀</button>` +
                `<button class="tool" data-move="1" ${i === state.drinks.length - 1 ? 'disabled' : ''} aria-label="Déplacer après">▶</button>` +
              `</div>`
            : '') +
        `</div>`;
    });
    if (editMode) {
      html += `<button class="tile add-tile" id="btn-add" aria-label="Ajouter une boisson"><span>＋</span><small>Nouvelle boisson</small></button>`;
    }
    grid.innerHTML = html;
    updateTotals();
    $('#btn-edit').textContent = editMode ? 'Terminé' : '✎';
    $('#btn-edit').classList.toggle('done', editMode);
    $('#hint').textContent = editMode
      ? 'Touche une boisson pour la modifier · ◀ ▶ pour l’ordre'
      : 'Touche pour ajouter · double-touche pour retirer';
  }

  function updateTile(id) {
    const tile = grid.querySelector(`.tile[data-id="${id}"]`);
    if (!tile) return;
    const c = countOf(id);
    const badge = tile.querySelector('.badge');
    badge.textContent = c || '';
    badge.classList.toggle('zero', !c);
    badge.classList.remove('bump');
    void badge.offsetWidth; // relance l'animation
    badge.classList.add('bump');
    updateTotals();
  }

  function updateTotals() {
    const t = totalCount();
    $('#total').textContent = t + (t > 1 ? ' boissons' : ' boisson');
    $('#summary-count').textContent = t ? `(${t})` : '';
    $('#btn-reset').disabled = t === 0;
  }

  // ---------- Interactions sur la grille ----------
  grid.addEventListener('click', (e) => {
    if (e.target.closest('#btn-add')) { openEditor(null); return; }
    const tile = e.target.closest('.tile');
    if (!tile) return;
    const id = tile.dataset.id;

    const move = e.target.closest('[data-move]');
    if (move) { moveDrink(id, Number(move.dataset.move)); return; }

    if (editMode) { openEditor(id); return; }
    tap(id);
  });

  // Une touche ajoute 1. Une seconde touche rapide sur la même boisson
  // annule la première et retire 1 : le double-tap vaut donc -1 au total.
  function tap(id) {
    const now = performance.now();
    if (lastTap && lastTap.id === id && now - lastTap.time < DOUBLE_TAP_MS) {
      setCount(id, Math.max(0, lastTap.before - 1));
      lastTap = null;
      flash(id, 'minus');
    } else {
      lastTap = { id, time: now, before: countOf(id) };
      setCount(id, countOf(id) + 1);
      flash(id, 'plus');
    }
    updateTile(id);
  }

  function flash(id, kind) {
    const tile = grid.querySelector(`.tile[data-id="${id}"]`);
    if (!tile) return;
    tile.classList.remove('pulse-plus', 'pulse-minus');
    void tile.offsetWidth;
    tile.classList.add(kind === 'plus' ? 'pulse-plus' : 'pulse-minus');
  }

  function moveDrink(id, dir) {
    const i = state.drinks.findIndex(d => d.id === id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= state.drinks.length) return;
    const [d] = state.drinks.splice(i, 1);
    state.drinks.splice(j, 0, d);
    save();
    render();
  }

  $('#btn-edit').addEventListener('click', () => {
    editMode = !editMode;
    lastTap = null;
    render();
  });

  // ---------- Vider la commande (avec annulation) ----------
  $('#btn-reset').addEventListener('click', () => {
    if (!totalCount()) return;
    const backup = { ...state.counts };
    state.counts = {};
    save();
    render();
    toast('Commande vidée', 'Annuler', () => { state.counts = backup; save(); render(); });
  });

  // ---------- Résumé pour le barman ----------
  let wakeLock = null;

  $('#btn-summary').addEventListener('click', openSummary);
  $('#btn-close-summary').addEventListener('click', closeSummary);
  $('#summary').addEventListener('click', (e) => { if (e.target.id === 'summary') closeSummary(); });

  function openSummary() {
    const items = state.drinks.filter(d => countOf(d.id) > 0);
    const list = $('#summary-list');
    if (!items.length) {
      list.innerHTML = '<li class="empty">Aucune boisson pour l’instant.</li>';
    } else {
      list.innerHTML = items.map(d =>
        `<li><span class="qty">${countOf(d.id)}</span><span class="x">×</span><span class="nm">${escapeHTML(d.name)}</span></li>`
      ).join('');
    }
    const t = totalCount();
    $('#summary-total').textContent = t ? `Total : ${t} ${t > 1 ? 'boissons' : 'boisson'}` : '';
    $('#summary').hidden = false;
    if ('wakeLock' in navigator) {
      navigator.wakeLock.request('screen').then(l => { wakeLock = l; }).catch(() => {});
    }
  }

  function closeSummary() {
    $('#summary').hidden = true;
    if (wakeLock) { wakeLock.release().catch(() => {}); wakeLock = null; }
  }

  // ---------- Éditeur ----------
  let draft = null;
  let editingId = null;

  function openEditor(id) {
    editingId = id;
    const src = id ? state.drinks.find(d => d.id === id) : null;
    draft = src ? { ...src } : { name: '', glass: 'pinte', liquid: '#f6b41c', bg: '#2b2140', foam: true };
    $('#editor-title').textContent = src ? 'Modifier' : 'Nouvelle boisson';
    $('#ed-name').value = draft.name;
    $('#ed-foam').checked = !!draft.foam;
    $('#ed-delete').hidden = !src;
    buildGlassPicker();
    buildSwatches('#ed-liquid', LIQUIDS, 'liquid');
    buildSwatches('#ed-bg', BACKGROUNDS, 'bg');
    refreshPreview();
    $('#editor').hidden = false;
    if (!src) setTimeout(() => $('#ed-name').focus(), 250);
  }

  function closeEditor() {
    $('#editor').hidden = true;
    draft = null; editingId = null;
    document.activeElement && document.activeElement.blur();
  }

  function refreshPreview() {
    const p = $('#ed-preview');
    p.style.setProperty('--bg', draft.bg);
    p.innerHTML = tileInner({ ...draft, name: draft.name || 'Nom' });
    document.querySelectorAll('#ed-glasses .glass-opt').forEach(b =>
      b.classList.toggle('sel', b.dataset.glass === draft.glass));
    markSwatches('#ed-liquid', draft.liquid);
    markSwatches('#ed-bg', draft.bg);
  }

  function buildGlassPicker() {
    $('#ed-glasses').innerHTML = Object.entries(GLASSES).map(([key, g]) =>
      `<button class="glass-opt" data-glass="${key}" style="--bg:${draft.bg}" aria-label="${g.label}">` +
        drinkSVG({ glass: key, liquid: draft.liquid, bg: draft.bg, foam: draft.foam }) +
        `<small>${g.label}</small>` +
      `</button>`
    ).join('');
  }

  function buildSwatches(sel, colors, field) {
    const box = $(sel);
    const current = draft[field];
    const custom = colors.includes(current) ? '#888888' : current;
    box.innerHTML = colors.map(c =>
      `<button class="swatch" data-color="${c}" style="--c:${c}" aria-label="Couleur ${c}"></button>`
    ).join('') +
      `<label class="swatch custom" aria-label="Couleur personnalisée" style="--c:${custom}">` +
        `<input type="color" value="${custom}">` +
      `</label>`;
    box.onclick = (e) => {
      const b = e.target.closest('.swatch[data-color]');
      if (!b) return;
      draft[field] = b.dataset.color;
      afterStyleChange();
    };
    box.querySelector('input[type=color]').oninput = (e) => {
      draft[field] = e.target.value;
      e.target.parentElement.style.setProperty('--c', e.target.value);
      afterStyleChange();
    };
  }

  function markSwatches(sel, color) {
    let found = false;
    document.querySelectorAll(`${sel} .swatch[data-color]`).forEach(b => {
      const on = b.dataset.color.toLowerCase() === String(color).toLowerCase();
      b.classList.toggle('sel', on);
      if (on) found = true;
    });
    const custom = document.querySelector(`${sel} .swatch.custom`);
    if (custom) custom.classList.toggle('sel', !found);
  }

  function afterStyleChange() {
    buildGlassPicker();
    refreshPreview();
  }

  $('#ed-glasses').addEventListener('click', (e) => {
    const b = e.target.closest('.glass-opt');
    if (!b) return;
    draft.glass = b.dataset.glass;
    refreshPreview();
  });

  $('#ed-name').addEventListener('input', (e) => { draft.name = e.target.value; refreshPreview(); });
  $('#ed-foam').addEventListener('change', (e) => { draft.foam = e.target.checked; afterStyleChange(); });
  $('#ed-cancel').addEventListener('click', closeEditor);
  $('#editor').addEventListener('click', (e) => { if (e.target.id === 'editor') closeEditor(); });

  $('#ed-save').addEventListener('click', () => {
    const name = draft.name.trim() || GLASSES[draft.glass].label;
    const data = { name, glass: draft.glass, liquid: draft.liquid, bg: draft.bg, foam: !!draft.foam };
    if (editingId) {
      const i = state.drinks.findIndex(d => d.id === editingId);
      if (i >= 0) state.drinks[i] = { ...state.drinks[i], ...data };
    } else {
      state.drinks.push({ id: newId(), ...data });
    }
    save();
    closeEditor();
    render();
  });

  $('#ed-delete').addEventListener('click', () => {
    const i = state.drinks.findIndex(d => d.id === editingId);
    if (i < 0) return;
    const removed = state.drinks[i];
    const removedCount = countOf(removed.id);
    state.drinks.splice(i, 1);
    delete state.counts[removed.id];
    save();
    closeEditor();
    render();
    toast(`« ${removed.name} » supprimée`, 'Annuler', () => {
      state.drinks.splice(i, 0, removed);
      if (removedCount) state.counts[removed.id] = removedCount;
      save(); render();
    });
  });

  // ---------- Toast ----------
  let toastTimer = null;
  function toast(msg, actionLabel, action) {
    const t = $('#toast');
    t.innerHTML = `<span>${escapeHTML(msg)}</span>` + (actionLabel ? `<button>${escapeHTML(actionLabel)}</button>` : '');
    t.hidden = false;
    const btn = t.querySelector('button');
    if (btn) btn.onclick = () => { action(); hideToast(); };
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, 5000);
  }
  function hideToast() { $('#toast').hidden = true; }

  function escapeHTML(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // Empêche le zoom par double-tap / pincement sur iOS.
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });

  render();

  // ---------- Hors-ligne ----------
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    });
  }
})();
