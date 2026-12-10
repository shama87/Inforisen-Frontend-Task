// Reveal on scroll, and count up the stat numbers once visible.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

function countUp(el) {
  const target = Number(el.dataset.n.replaceAll(',', ''));
  const start = performance.now();
  requestAnimationFrame(function step(now) {
    const t = Math.min((now - start) / 1500, 1);
    el.textContent = Math.round(target * t).toLocaleString('en-IN'); // lakh grouping, as designed
    if (t < 1) requestAnimationFrame(step);
  });
}

const observer = new IntersectionObserver((entries) => {
  entries.filter((e) => e.isIntersecting).forEach(({ target }) => {
    target.classList.add('in');
    const num = target.querySelector('[data-n]');
    if (num && !calm) countUp(num);
    observer.unobserve(target);
  });
}, { threshold: 0.15 });

document.documentElement.classList.add('js');
document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

// Service tabs. The design only supplies Facebook copy; other platforms use a short variant.
const tabs = document.querySelectorAll('[role="tab"]');
const text = document.getElementById('p-text');
const facebookText = text.textContent;
tabs.forEach((tab) => tab.addEventListener('click', () => {
  const name = tab.textContent;
  tabs.forEach((t) => t.setAttribute('aria-selected', t === tab));
  const panel = document.getElementById('panel');
  panel.classList.remove('swap'); void panel.offsetWidth; panel.classList.add('swap');
  document.getElementById('p-title').textContent = `Best SMM Panel for ${name}`;
  document.getElementById('p-btn').textContent = `Our ${name} Service`;
  text.textContent = name === 'Facebook' ? facebookText
    : `Use our ${name} SMM panel to extend your reach and grow engagement.`;
}));

// Arrow keys move between tabs.
tabs.forEach((tab, i) => tab.addEventListener('keydown', (e) => {
  const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (!step) return;
  const next = tabs[(i + step + tabs.length) % tabs.length];
  next.focus(); next.click();
}));

// Key-features carousels: arrows scroll one card; disabled at the ends.
document.querySelectorAll('.carousel').forEach((c) => {
  const track = c.querySelector('.track');
  const prev = c.querySelector('.prev');
  const next = c.querySelector('.next');
  const step = () => track.firstElementChild.offsetWidth + 31;
  const sync = () => {
    prev.disabled = track.scrollLeft < 4;
    next.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 4;
  };
  prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
  next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
  track.addEventListener('scroll', sync, { passive: true });
  addEventListener('resize', sync);
  sync();
});

// Accordions: only one item open per group, like the design.
document.querySelectorAll('.accs').forEach((group) => {
  group.querySelectorAll('details').forEach((d) => d.addEventListener('toggle', () => {
    if (d.open) group.querySelectorAll('details[open]').forEach((o) => { if (o !== d) o.open = false; });
  }));
});


// Accessible responsive navigation.
const menuToggle = document.querySelector('.menu-toggle');
const primaryNavigation = document.querySelector('.primary-nav');
if (menuToggle && primaryNavigation) {
  const closeMenu = () => {
    primaryNavigation.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation menu');
  };
  menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    primaryNavigation.classList.toggle('is-open', !isOpen);
    menuToggle.setAttribute('aria-expanded', String(!isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Open navigation menu' : 'Close navigation menu');
  });
  primaryNavigation.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 900) closeMenu();
  });
}
