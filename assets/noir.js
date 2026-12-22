(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const room = document.querySelector('.room');
  const night = room.querySelector('.night');

  // The lit room is the same room again in lamplight, showing only where the blinds let light through.
  const lit = night.cloneNode(true);
  lit.className = 'layer lit';
  lit.setAttribute('aria-hidden', 'true');
  lit.inert = true;
  lit.querySelectorAll('h1').forEach(h => { const d = document.createElement('div'); d.className = 'as-h1'; d.textContent = h.textContent; h.replaceWith(d); });
  night.after(lit);

  // Hovering the real control also changes its lit twin.
  const real = [...night.querySelectorAll('a,button')], twin = [...lit.querySelectorAll('a,button')];
  real.forEach((el, i) => {
    el.addEventListener('pointerenter', () => twin[i].classList.add('is-hover'));
    el.addEventListener('pointerleave', () => twin[i].classList.remove('is-hover', 'is-down'));
    el.addEventListener('focus', () => el.matches(':focus-visible') && (twin[i].style.outline = '3px solid', twin[i].style.outlineOffset = '4px'));
    el.addEventListener('blur', () => (twin[i].style.outline = ''));
  });

  let open = still ? .62 : 0, tilt = .62, flood = 0, raised = false, p = 0, raf = 0;
  const paint = () => {
    raf = 0;
    const wantP = raised ? 1 : flood;
    const wantO = Math.max(raised ? 1 : tilt, clamp(flood * 1.5));
    const near = (a, b, k) => Math.abs(b - a) < .002 || still ? b : a + (b - a) * k;
    open = near(open, wantO, .11);
    p = near(p, wantP, raised || p > flood + .02 ? .12 : .4);
    lit.style.setProperty('--open', open.toFixed(4));
    lit.style.setProperty('--p', p.toFixed(4));
    lit.classList.toggle('full', open > .995 && p > .995);
    if (open !== wantO || p !== wantP) queue();
  };
  const queue = () => { raf ||= requestAnimationFrame(paint); };

  room.addEventListener('pointermove', e => {
    if (still || e.pointerType === 'touch') return;
    tilt = .3 + .5 * clamp(e.clientY / innerHeight);
    queue();
  });
  const cord = night.querySelector('.cord'), cordTwin = lit.querySelector('.cord');
  cord.addEventListener('pointerdown', () => cordTwin.classList.add('is-down'));
  addEventListener('pointerup', () => cordTwin.classList.remove('is-down'));
  cord.addEventListener('click', () => {
    raised = !raised;
    cord.setAttribute('aria-pressed', raised);
    queue();
  });

  // Film leader: scroll drives the sweep, and the numbers change on a hard cut.
  const process = document.querySelector('.process');
  const leader = process.querySelector('.leader'), num = leader.querySelector('.num');
  const steps = [...process.querySelectorAll('.steps li')];
  if (!still) document.documentElement.classList.add('js');
  let shown = -1;
  const roll = () => {
    const r = process.getBoundingClientRect();
    const t = clamp(-r.top / (r.height - innerHeight)) * steps.length;
    const i = Math.min(steps.length - 1, Math.floor(t));
    leader.style.setProperty('--sweep', (i === steps.length - 1 ? 0 : (t - i) * 360) + 'deg');
    if (i === shown) return;
    shown = i;
    steps.forEach((s, n) => s.classList.toggle('on', n === i));
    leader.classList.toggle('go', i === steps.length - 1);
    num.textContent = steps.length - 1 - i;
  };

  const onScroll = () => {
    if (still) return;
    flood = clamp(scrollY / (room.offsetHeight - innerHeight) * 1.15);
    queue(); roll();
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll(); queue();
})();
