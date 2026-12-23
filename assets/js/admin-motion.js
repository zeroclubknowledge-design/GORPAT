/* Quiet motion for the admin: figures settle on a page's first visit, chart bars grow, windows leave the way
 * they came. Nothing waits for it: any press or key finishes it at once, and it is off for reduced motion. */
(function () {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const on = () => !!window.gsap && !calm.matches;
  const seen = new Set();
  let running = [];
  const settle = () => { running.forEach((t) => t.progress(1)); running = []; };
  document.addEventListener('pointerdown', settle, true);
  document.addEventListener('keydown', settle, true);
  window.addEventListener('beforeprint', settle);

  // "₦1.25M" -> prefix, number, suffix; anything without one plain number is left alone
  function count(el) {
    const node = el.childNodes.length === 1 && el.firstChild.nodeType === 3 && el.firstChild, text = node && node.data;
    const m = text && text.match(/^([^\d]*)(\d[\d,]*)(\.\d+)?([^\d]*)$/); if (!m) return;
    const end = parseFloat(m[2].replace(/,/g, '') + (m[3] || '')), places = m[3] ? m[3].length - 1 : 0;
    if (!end) return;
    const o = { v: end * .6 }, show = (v) => m[1] + v.toLocaleString('en-US', { minimumFractionDigits: places, maximumFractionDigits: places, useGrouping: m[2].includes(',') }) + m[4];
    running.push(gsap.to(o, { v: end, duration: .55, ease: 'expo.out', onUpdate: () => { node.data = show(o.v); }, onComplete: () => { node.data = text; } }));
  }

  window.GT_MOTION = {
    // once per page per visit, so moving around all day stays instant
    page(main, name) {
      settle();
      if (!on() || document.hidden || seen.has(name)) return; seen.add(name);
      main.querySelectorAll('.kpi b, .wb-stat b').forEach(count);
      const bars = main.querySelectorAll('.chart .bar');
      if (bars.length) running.push(gsap.from(bars, { scaleY: 0, transformOrigin: '50% 100%', duration: .6, ease: 'expo.out', stagger: { amount: .2 }, clearProps: 'transform' }));
    },
    // the closed window is already gone for the app; only its picture fades out
    leave(wrap) {
      const box = wrap.firstElementChild; if (!on() || !box) return;
      const ghost = document.createElement('div'); ghost.className = 'modal-ghost'; ghost.inert = true; ghost.setAttribute('aria-hidden', 'true');
      ghost.append(box); document.body.append(ghost);
      const sheet = matchMedia('(max-width: 760px)').matches, done = () => ghost.remove();
      gsap.set(box, { animation: 'none' });
      gsap.to(box, { y: sheet ? 60 : 8, scale: sheet ? 1 : .985, autoAlpha: 0, duration: .16, ease: 'power2.in' });
      gsap.to(ghost, { backgroundColor: 'rgba(20,20,30,0)', duration: .18, ease: 'power1.in', onComplete: done });
      setTimeout(done, 400);
    },
  };
})();
