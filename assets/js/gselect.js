/* GORPAT dropdown — replaces the browser's own option picker with the brand's glassy
 * orange card, on the website and in the admin. Every <select> is enhanced automatically,
 * including ones added later. The real <select> stays in the form (hidden), so form
 * submission, validation and FormData keep working unchanged.
 * Opens right under the field that was tapped (or above it when there's no room).
 * Type to filter; use arrow keys and Enter to choose, Escape or Tab to close. */
(function () {
  const CALM = window.matchMedia('(prefers-reduced-motion: reduce)');
  // Solar Icons, line-duotone (see icons.js)
  const CHEVRON = '<svg class="gs-chev" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="m19 9l-7 6l-7-6"/></svg>';
  const CHECK = '<svg class="gs-check" viewBox="0 0 24 24" aria-hidden="true"><g transform="translate(12 12) scale(1.6) translate(-12 -12)"><g fill="none" stroke="currentColor" stroke-width="0.938"><path stroke-linecap="round" stroke-linejoin="round" d="m8.5 12.5l2 2l5-5"/></g></g></svg>';
  let uid = 0;
  let open = null; // { sel, trig, pop, scrim, items, idx }

  function labelFor(sel) {
    const l = sel.closest('label');
    if (!l) return sel.getAttribute('aria-label') || '';
    const t = Array.from(l.childNodes).filter((n) => n.nodeType === 3).map((n) => n.textContent).join(' ').trim();
    return t || sel.name || '';
  }

  function sync(sel) {
    const trig = sel._gsTrig; if (!trig) return;
    const opt = sel.options[sel.selectedIndex];
    const v = trig.querySelector('.gs-value');
    v.textContent = opt ? opt.text : '';
    trig.classList.toggle('gs-placeholder', !opt || opt.value === '' && /^(choose|select|—|-)/i.test(opt.text.trim()));
    trig.classList.toggle('invalid', sel.classList.contains('invalid'));
    trig.disabled = sel.disabled;
  }

  function enhance(sel) {
    if (sel._gsTrig || sel.multiple || sel.size > 1 || sel.hasAttribute('data-native')) return;
    const trig = document.createElement('button');
    trig.type = 'button';
    trig.className = 'gs-trigger';
    trig.setAttribute('aria-haspopup', 'listbox');
    trig.setAttribute('aria-expanded', 'false');
    trig.innerHTML = '<span class="gs-value"></span>' + CHEVRON;
    sel.classList.add('gs-native');
    sel.tabIndex = -1;
    sel.setAttribute('aria-hidden', 'true');
    sel.parentNode.insertBefore(trig, sel); // first labelable element → the <label> opens it
    sel._gsTrig = trig;
    trig._gsSel = sel;
    sync(sel);
    sel.addEventListener('change', () => sync(sel));
    new MutationObserver(() => sync(sel)).observe(sel, { attributes: true, attributeFilter: ['class', 'disabled'], childList: true, subtree: true });
    const form = sel.form;
    if (form && !form._gsReset) { form._gsReset = true; form.addEventListener('reset', () => setTimeout(() => form.querySelectorAll('select').forEach(sync))); }
    trig.addEventListener('click', (e) => { e.preventDefault(); open && open.sel === sel ? close() : show(sel); });
    trig.addEventListener('keydown', (e) => {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); show(sel); }
      else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); show(sel, e.key); }
    });
  }

  function show(sel, query = '') {
    close(true);
    document.querySelectorAll('.gs-pop, .gs-scrim').forEach(el => el.remove());
    const trig = sel._gsTrig;
    const id = 'gs-list-' + (++uid);
    const scrim = document.createElement('div');
    scrim.className = 'gs-scrim';
    const pop = document.createElement('div');
    pop.className = 'gs-pop';
    const title = labelFor(sel);
    const opts = Array.from(sel.options);
    pop.innerHTML = `<span class="gs-glow a" aria-hidden="true"></span><span class="gs-glow b" aria-hidden="true"></span><span class="gs-shine" aria-hidden="true"></span>
      <div class="gs-search-wrap"><input class="gs-search" type="search" role="combobox" aria-expanded="true" aria-autocomplete="list" aria-controls="${id}" aria-label="Search ${escapeHtml(title || 'options')}" placeholder="Type to search…" autocomplete="off"></div>
      <ul class="gs-list" role="listbox" id="${id}" tabindex="-1"${title ? ` aria-label="${escapeHtml(title)}"` : ''}>
        ${opts.map((o, i) => `<li role="option" id="${id}-${i}" class="gs-opt${o.disabled ? ' disabled' : ''}" style="--i:${Math.min(i, 10)}" data-i="${i}" aria-selected="${i === sel.selectedIndex}"${o.disabled ? ' aria-disabled="true"' : ''}><span>${escapeHtml(o.text)}</span>${CHECK}</li>`).join('')}
      </ul><p class="gs-empty" role="status" hidden>No matching options</p>`;
    document.body.append(scrim, pop);
    const list = pop.querySelector('.gs-list');
    const items = Array.from(pop.querySelectorAll('.gs-opt'));
    const search = pop.querySelector('.gs-search');
    open = { sel, trig, pop, scrim, list, items, search, idx: Math.max(0, sel.selectedIndex) };
    trig.setAttribute('aria-expanded', 'true');
    trig.setAttribute('aria-controls', id);
    place();
    const follow = () => { if (open && open.pop === pop) { place(); requestAnimationFrame(follow); } };
    requestAnimationFrame(() => { pop.classList.add('in'); scrim.classList.add('in'); follow(); });
    search.value = query;
    search.addEventListener('input', filter);
    filter();
    search.focus({ preventScroll: true });

    pop.addEventListener('click', (e) => { const li = e.target.closest('.gs-opt'); if (li) choose(Number(li.dataset.i)); });
    pop.addEventListener('mousemove', (e) => { if (!open || open.pop !== pop) return; const li = e.target.closest('.gs-opt'); if (li && !li.classList.contains('disabled') && Number(li.dataset.i) !== open.idx) focusItem(Number(li.dataset.i)); });
    pop.addEventListener('keydown', onKey);
    scrim.addEventListener('click', () => close());
  }

  function place() {
    if (!open) return;
    const r = open.trig.getBoundingClientRect();
    const pop = open.pop;
    const w = Math.min(Math.max(r.width, 220), window.innerWidth - 16);
    pop.style.width = w + 'px';
    pop.style.left = Math.min(Math.max(8, r.left), window.innerWidth - w - 8) + 'px';
    if (r.bottom < 0 || r.top > window.innerHeight) { close(true); return; }
    const below = window.innerHeight - r.bottom - 12, above = r.top - 12;
    const want = Math.min(380, open.list.scrollHeight + 68 + (open.pop.querySelector('.gs-empty').hidden ? 0 : 44));
    // open below the field whenever the options (or a comfortable 200px) fit; otherwise flip up
    const down = below >= Math.min(want, 200) || below >= above;
    pop.style.maxHeight = Math.min(want, down ? below : above) + 'px';
    if (down) { pop.style.top = (r.bottom + 6) + 'px'; pop.style.bottom = ''; pop.classList.remove('up'); }
    else { pop.style.top = ''; pop.style.bottom = (window.innerHeight - r.top + 6) + 'px'; pop.classList.add('up'); }
  }

  function focusItem(i, center) {
    if (!open) return;
    if (!open.items[i] || open.items[i].hidden || open.items[i].classList.contains('disabled')) return;
    open.items.forEach((li, k) => li.classList.toggle('active', k === i));
    open.idx = i;
    open.list.setAttribute('aria-activedescendant', open.items[i].id);
    open.search.setAttribute('aria-activedescendant', open.items[i].id);
    const li = open.items[i];
    const lt = open.list.getBoundingClientRect(), r = li.getBoundingClientRect();
    if (center) open.list.scrollTop = li.offsetTop - open.list.clientHeight / 2 + li.offsetHeight / 2;
    else if (r.top < lt.top) open.list.scrollTop -= lt.top - r.top + 4;
    else if (r.bottom > lt.bottom) open.list.scrollTop += r.bottom - lt.bottom + 4;
  }
  function step(d) {
    let i = open.idx;
    for (let k = 0; k < open.items.length; k++) { i = (i + d + open.items.length) % open.items.length; if (!open.items[i].hidden && !open.items[i].classList.contains('disabled')) break; }
    focusItem(i);
  }

  function filter() {
    if (!open) return;
    const query = open.search.value.trim().toLocaleLowerCase();
    open.items.forEach(li => { li.hidden = !li.textContent.toLocaleLowerCase().includes(query); li.classList.remove('active'); });
    const first = !query && open.items[open.sel.selectedIndex] && !open.items[open.sel.selectedIndex].classList.contains('disabled') ? open.sel.selectedIndex : open.items.findIndex(li => !li.hidden && !li.classList.contains('disabled'));
    open.idx = -1;
    open.list.removeAttribute('aria-activedescendant'); open.search.removeAttribute('aria-activedescendant');
    open.pop.querySelector('.gs-empty').hidden = open.items.some(li => !li.hidden);
    if (first >= 0) focusItem(first);
    place();
  }
  function onKey(e) {
    if (!open) return;
    const k = e.key;
    if (k === 'ArrowDown') { e.preventDefault(); step(1); }
    else if (k === 'ArrowUp') { e.preventDefault(); step(-1); }
    else if (k === 'Home' && e.target !== open.search) { e.preventDefault(); focusItem(open.items.findIndex(li => !li.hidden && !li.classList.contains('disabled'))); }
    else if (k === 'End' && e.target !== open.search) { e.preventDefault(); focusItem(open.items.findLastIndex(li => !li.hidden && !li.classList.contains('disabled'))); }
    else if (k === 'Enter' || k === ' ' && e.target !== open.search) { e.preventDefault(); choose(open.idx); }
    else if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
    else if (k === 'Tab') { close(); }
  }

  function choose(i) {
    const { sel, items } = open;
    if (!items[i] || items[i].hidden || items[i].classList.contains('disabled')) return;
    const changed = sel.selectedIndex !== i;
    sel.selectedIndex = i;
    close();
    sync(sel);
    if (changed) { sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true })); }
  }

  function close(instant) {
    if (!open) return;
    const { pop, scrim, trig } = open;
    open = null;
    pop.inert = true;
    pop.setAttribute('aria-hidden', 'true');
    scrim.style.pointerEvents = 'none';
    trig.setAttribute('aria-expanded', 'false');
    trig.removeAttribute('aria-controls');
    if (instant || CALM.matches) { pop.remove(); scrim.remove(); }
    else { pop.classList.remove('in'); scrim.classList.remove('in'); setTimeout(() => { pop.remove(); scrim.remove(); }, 180); }
    if (!instant && document.contains(trig)) trig.focus({ preventScroll: true });
  }

  function escapeHtml(s) { return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

  window.addEventListener('resize', () => { if (open) place(); });
  window.addEventListener('scroll', (e) => { if (open && !open.pop.contains(e.target)) { if (document.contains(open.trig)) place(); else close(true); } }, true);
  window.addEventListener('hashchange', () => close(true));

  function scan(root) { (root.querySelectorAll ? root : document).querySelectorAll('select').forEach(enhance); if (root.tagName === 'SELECT') enhance(root); }
  new MutationObserver((muts) => {
    for (const m of muts) for (const n of m.addedNodes) if (n.nodeType === 1) scan(n);
    if (open && !document.contains(open.trig)) close(true);
  }).observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => scan(document)); else scan(document);
  window.GTSelect = { refresh: (sel) => (sel ? sync(sel) : document.querySelectorAll('select').forEach(sync)) };
})();
