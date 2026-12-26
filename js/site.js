// Mobile menu and the home page arrow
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
  $('intro').scrollIntoView();
  $('intro').focus({ preventScroll: true });
});
