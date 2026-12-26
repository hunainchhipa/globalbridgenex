// Mobile menu, the home page arrow and the "Current phase" tag
const $ = (id) => document.getElementById(id);
const nav = $('nav'),
  menu = $('menu');

const setMenu = (open) => {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
  menu.textContent = open ? 'Close' : 'Menu';
};
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
// The browser can restore this page with the menu still open after going back
addEventListener('pagehide', () => setMenu(false));

$('down')?.addEventListener('click', () => {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  $('intro').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
  $('intro').focus({ preventScroll: true });
});

// Roadmap: data-from and data-to count quarters from Q1 2026
const now = new Date();
const quarter = (now.getFullYear() - 2026) * 4 + Math.floor(now.getMonth() / 3);
document.querySelectorAll('.when.now').forEach((tag) => {
  tag.hidden = quarter < +tag.dataset.from || quarter >= +tag.dataset.to;
});
