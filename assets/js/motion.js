/* Website motion. Everything is visible and usable without this file; visitors who ask their device for
 * less motion get the plain page. GSAP + ScrollTrigger + SplitText, Lenis; Swiper and Three.js on demand. */
(function () {
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const net = navigator.connection || {}, slowNet = !!net.saveData || /2g$/.test(net.effectiveType || '');

  /* ---- phones: card grids become swipe carousels ---- */
  const phone = matchMedia('(max-width: 600px)');
  let swipers = [], loading = null, onSlide = null;
  const loadSwiper = () => loading || (loading = new Promise((ok, no) => {
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'assets/vendor/swiper-bundle.min.css'; document.head.prepend(css);
    const s = document.createElement('script'); s.src = 'assets/vendor/swiper-bundle.min.js'; s.onload = ok; s.onerror = no; document.body.append(s);
  }));
  async function carousels() {
    if (!phone.matches) { swipers.forEach((s) => s.destroy(true, true)); swipers = []; $$('.rail').forEach((r) => r.classList.remove('swiper')); return; }
    try { await loadSwiper(); } catch (_) { return; }
    if (!phone.matches || swipers.length) return;
    swipers = $$('.rail').map((rail) => {
      rail.classList.add('swiper');
      return new Swiper(rail, { wrapperClass: 'rail-track', slideClass: 'rail-item', slidesPerView: 1.14, spaceBetween: 12, speed: calm ? 0 : 420, watchOverflow: true,
        pagination: { el: $('.rail-dots', rail), clickable: true }, keyboard: { enabled: true, onlyInViewport: true }, a11y: { containerMessage: rail.dataset.label } });
    });
    swipers[0].on('slideChange', () => onSlide && onSlide());
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }
  phone.addEventListener('change', carousels); carousels();

  if (calm || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger, SplitText);
  gsap.defaults({ ease: 'expo.out', duration: .8 });
  document.documentElement.classList.add('motion');

  /* ---- smooth wheel scrolling (touch keeps the phone's own) ---- */
  if (window.Lenis && matchMedia('(pointer: fine)').matches) {
    const lenis = new Lenis({ lerp: .12, allowNestedScroll: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#"]'), to = a && a.hash.length > 1 && $(a.hash);
      if (!to || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault(); history.pushState(null, '', a.hash);
      if (!to.hasAttribute('tabindex')) to.tabIndex = -1;
      to.focus({ preventScroll: true });
      lenis.scrollTo(to, { duration: 1.1 });
    });
  }

  /* ---- hero: headline rises out of its own lines, photo settles and drifts ---- */
  SplitText.create('.hero h1', { type: 'lines', mask: 'lines', autoSplit: true, onSplit: (s) => gsap.from(s.lines, { yPercent: 105, duration: 1, stagger: .09, delay: .1 }) });
  gsap.from('.hcard', { y: 26, autoAlpha: 0, duration: .8, stagger: .07, delay: .4, clearProps: 'transform,opacity,visibility' });
  if ($('.hero-bg')) gsap.fromTo('.hero-bg', { yPercent: 0 }, { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  /* ---- section headings ---- */
  $$('.split h2, .block-title').forEach((h) => SplitText.create(h, { type: 'lines', mask: 'lines', autoSplit: true,
    onSplit: (s) => gsap.from(s.lines, { yPercent: 105, duration: .8, stagger: .08, scrollTrigger: { trigger: h, start: 'top 88%', once: true } }) }));

  /* ---- procurement: each drawing is drafted as its card arrives ---- */
  $$('.spec-art').forEach((art) => {
    const lines = $$('rect, circle, path', art); lines.forEach((l) => l.setAttribute('pathLength', 1));
    gsap.fromTo(lines, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.1, stagger: .09, ease: 'power2.inOut',
      onComplete: () => lines.forEach((l) => { l.removeAttribute('pathLength'); gsap.set(l, { clearProps: 'strokeDasharray,strokeDashoffset' }); }),
      scrollTrigger: { trigger: art, start: 'top 92%', once: true } });
  });

  /* ---- industries: the list lights up as you read down it ---- */
  gsap.fromTo('.ind-list li', { opacity: .32 }, { opacity: 1, ease: 'none', stagger: .5, scrollTrigger: { trigger: '.ind-list', start: 'top 82%', end: 'bottom 58%', scrub: .4 } });

  /* ---- the 3D container ---- */
  const webgl = () => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (_) { return false; } };
  const stage = $('#about .crate-stage'), able = !slowNet && (navigator.deviceMemory || 8) >= 4 && webgl();
  if (stage && able) {
    ScrollTrigger.create({ trigger: stage, start: 'top 170%', once: true, onEnter: async () => {
      try {
        const { mount } = await import('./container3d.js?v=2');
        const box = await mount(stage, { markUrl: 'assets/mark-white.svg', still: $('.quote .crate-stage') });
        const st = ScrollTrigger.create({ trigger: stage, start: 'top 72%', end: 'bottom 45%', onUpdate: (s) => box.progress(s.progress) });
        box.progress(st.progress);
      } catch (err) { stage.classList.remove('is-3d'); console.warn('3D container not shown:', err); }   // the drawn container stays
    } });
  }
  /* ---- a 3D story per product group: follows the scroll, or plays on the card in front on phones ---- */
  const stages = $$('.p3d');
  if (stages.length && able) {
    ScrollTrigger.create({ trigger: '#procurement', start: 'top 160%', once: true, onEnter: async () => {
      try {
        const { mount } = await import('./products3d.js?v=1');
        const show = mount(stages);
        stages.forEach((el, i) => {
          const go = (st) => { if (!phone.matches) show.progress(i, st.progress); };
          go(ScrollTrigger.create({ trigger: el, start: 'top 88%', end: 'top 14%', onUpdate: go, onRefresh: go }));
        });
        let near = false;
        onSlide = () => { if (phone.matches && near) show.play(swipers[0] ? swipers[0].activeIndex : 0); };
        ScrollTrigger.create({ trigger: '#procurement .rail', start: 'top 75%', end: 'bottom 20%', onToggle: (st) => { near = st.isActive; onSlide(); } });   // can fire while being created
      } catch (err) { stages.forEach((el) => el.classList.remove('is-3d')); console.warn('3D products not shown:', err); }   // the line drawings stay
    } });
  }
  addEventListener('load', () => ScrollTrigger.refresh());
})();
