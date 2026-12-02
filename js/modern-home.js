document.documentElement.classList.add('js');

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const header = document.querySelector('.site-header');
const menuButton = document.querySelector('.menu-button');
const mobileNav = document.querySelector('.mobile-nav');
const progress = document.createElement('div');
progress.className = 'scroll-progress';
progress.setAttribute('aria-hidden', 'true');
document.body.prepend(progress);

function closeMenu() {
  menuButton?.setAttribute('aria-expanded', 'false');
  menuButton?.setAttribute('aria-label', 'Abrir menú');
  mobileNav?.classList.remove('open');
  document.body.classList.remove('menu-open');
}

menuButton?.addEventListener('click', () => {
  const willOpen = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(willOpen));
  menuButton.setAttribute('aria-label', willOpen ? 'Cerrar menú' : 'Abrir menú');
  mobileNav?.classList.toggle('open', willOpen);
  document.body.classList.toggle('menu-open', willOpen);
});

mobileNav?.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeMenu();
});

let scrollFrame = 0;
function updateScrollUI() {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = maxScroll > 0 ? window.scrollY / maxScroll : 0;
  progress.style.transform = `scaleX(${Math.min(1, Math.max(0, ratio))})`;
  header?.classList.toggle('is-scrolled', window.scrollY > 18);
  scrollFrame = 0;
}
window.addEventListener('scroll', () => {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScrollUI);
}, { passive: true });
updateScrollUI();

const revealTargets = document.querySelectorAll([
  '.intro-grid > *', '.service-list article', '.work-heading > *', '.project',
  '.process-copy', '.process-steps li', '.plans-title > *', '.plan-grid article',
  '.faq-layout > *', '.faq-list details', '.contact-copy > *', '.contact-form'
].join(','));

revealTargets.forEach((element, index) => {
  element.classList.add('reveal-item');
  element.style.setProperty('--reveal-delay', `${Math.min(index % 4, 3) * 70}ms`);
});

if (reducedMotion || !('IntersectionObserver' in window)) {
  revealTargets.forEach(element => element.classList.add('is-visible'));
} else {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  revealTargets.forEach(element => revealObserver.observe(element));
}

const navLinks = [...document.querySelectorAll('.desktop-nav a, .mobile-nav a')];
const trackedSections = [...document.querySelectorAll('main section[id]')];
if ('IntersectionObserver' in window) {
  const sectionObserver = new IntersectionObserver(entries => {
    const visible = entries.filter(entry => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visible) return;
    navLinks.forEach(link => {
      const active = link.getAttribute('href') === `#${visible.target.id}`;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }, { rootMargin: '-30% 0px -55% 0px', threshold: [0, 0.25, 0.6] });
  trackedSections.forEach(section => sectionObserver.observe(section));
}

document.querySelectorAll('.project img').forEach(image => {
  const markLoaded = () => image.classList.add('is-loaded');
  if (image.complete) markLoaded();
  else image.addEventListener('load', markLoaded, { once: true });
});

document.querySelectorAll('.faq-list details').forEach(item => {
  item.addEventListener('toggle', () => {
    if (!item.open) return;
    document.querySelectorAll('.faq-list details[open]').forEach(openItem => {
      if (openItem !== item) openItem.removeAttribute('open');
    });
  });
});

document.querySelectorAll('[data-plan]').forEach(link => link.addEventListener('click', () => {
  const select = document.querySelector('#project');
  const message = document.querySelector('#message');
  if (select) select.value = 'Página web';
  if (message) message.value = `Me interesa el plan ${link.dataset.plan}. Quiero conocer los detalles.`;
}));

const phoneInput = document.querySelector('#phone');
phoneInput?.addEventListener('input', () => {
  const digits = phoneInput.value.replace(/\D/g, '').slice(0, 10);
  phoneInput.value = digits.replace(/(\d{3})(\d{3})(\d{1,4})/, '$1 $2 $3').trim();
  phoneInput.setCustomValidity(digits.length === 10 ? '' : 'Escribe un número de WhatsApp de 10 dígitos.');
});

document.querySelector('#contactForm')?.addEventListener('submit', event => {
  event.preventDefault();
  const formElement = event.currentTarget;
  const digits = String(new FormData(formElement).get('phone') || '').replace(/\D/g, '');
  phoneInput?.setCustomValidity(digits.length === 10 ? '' : 'Escribe un número de WhatsApp de 10 dígitos.');
  if (!formElement.reportValidity()) return;

  const form = new FormData(formElement);
  const text = [
    'Hola QZ Web Solutions, quiero cotizar un proyecto.', '',
    `Nombre: ${form.get('name')}`, `WhatsApp: ${digits}`,
    `Negocio: ${form.get('business') || 'No indicado'}`,
    `Proyecto: ${form.get('project')}`, `Detalles: ${form.get('message')}`
  ].join('\n');
  window.open(`https://wa.me/527228964383?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
});
