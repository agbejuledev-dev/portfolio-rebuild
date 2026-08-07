const body = document.body;
const header = document.querySelector('.site-header');
const progress = document.getElementById('scrollProgress');
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');
const copyEmail = document.getElementById('copyEmail');
const toast = document.getElementById('toast');
const currentYear = document.getElementById('currentYear');
const cursorGlow = document.querySelector('.cursor-glow');
const heroArt = document.getElementById('heroArt');
const modal = document.getElementById('projectModal');
const modalClose = document.getElementById('modalClose');

currentYear.textContent = new Date().getFullYear();

function closeMenu() {
  menuToggle.classList.remove('active');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open menu');
  navLinks.classList.remove('open');
  body.classList.remove('menu-open');
}

menuToggle.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  menuToggle.classList.toggle('active', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  body.classList.toggle('menu-open', open);
});

document.querySelectorAll('.nav-links a').forEach((link) => link.addEventListener('click', closeMenu));

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeMenu();
    if (modal.open) modal.close();
  }
});

function updateScrollUI() {
  const max = document.documentElement.scrollHeight - innerHeight;
  const amount = max > 0 ? (scrollY / max) * 100 : 0;
  progress.style.width = `${amount}%`;
  header.classList.toggle('scrolled', scrollY > 26);
}
window.addEventListener('scroll', updateScrollUI, { passive: true });
updateScrollUI();

const sections = [...document.querySelectorAll('section[id]')];
const navAnchors = [...document.querySelectorAll('.nav-links a')];
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    navAnchors.forEach((anchor) => anchor.classList.toggle('active', anchor.getAttribute('href') === `#${entry.target.id}`));
  });
}, { rootMargin: '-35% 0px -55%', threshold: 0 });
sections.forEach((section) => sectionObserver.observe(section));

const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('visible');
    observer.unobserve(entry.target);
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 2300);
}

copyEmail.addEventListener('click', async () => {
  const email = copyEmail.dataset.email;
  try {
    await navigator.clipboard.writeText(email);
  } catch {
    const input = document.createElement('input');
    input.value = email;
    document.body.appendChild(input);
    input.select();
    document.execCommand('copy');
    input.remove();
  }
  showToast('Email copied.');
});

if (matchMedia('(pointer:fine)').matches) {
  document.addEventListener('pointermove', (event) => {
    document.documentElement.style.setProperty('--mouse-x', `${event.clientX}px`);
    document.documentElement.style.setProperty('--mouse-y', `${event.clientY}px`);
    cursorGlow.style.left = `${event.clientX}px`;
    cursorGlow.style.top = `${event.clientY}px`;
  });

  document.querySelectorAll('a,button,.project-media').forEach((el) => {
    el.addEventListener('pointerenter', () => cursorGlow.classList.add('active'));
    el.addEventListener('pointerleave', () => cursorGlow.classList.remove('active'));
  });

  heroArt.addEventListener('pointermove', (event) => {
    const rect = heroArt.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    heroArt.querySelectorAll('[data-depth]').forEach((panel) => {
      const depth = Number(panel.dataset.depth);
      panel.style.transform = `translate3d(${x * 18 * depth}px, ${y * 14 * depth}px, 0)`;
    });
  });
  heroArt.addEventListener('pointerleave', () => heroArt.querySelectorAll('[data-depth]').forEach((panel) => panel.style.transform = ''));

  document.querySelectorAll('.tilt-card').forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(1400px) rotateX(${y * -1.4}deg) rotateY(${x * 1.8}deg)`;
    });
    card.addEventListener('pointerleave', () => card.style.transform = '');
  });

  document.querySelectorAll('.magnetic').forEach((element) => {
    element.addEventListener('pointermove', (event) => {
      const rect = element.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;
      element.style.transform = `translate(${x * 0.08}px, ${y * 0.08}px)`;
    });
    element.addEventListener('pointerleave', () => element.style.transform = '');
  });
}

const projects = {
  certchain: {
    eyebrow: 'Education / Blockchain',
    title: 'CertChain Nigeria',
    description: 'A full-stack certificate verification platform designed for Nigerian universities. It combines secure administrative access, QR-based verification, REST APIs, database persistence and blockchain-backed records.',
    image: 'assets/project-certchain.webp',
    alt: 'CertChain Nigeria product interface cover',
    points: ['Register and issue certificates', 'Verify with ID or QR code', 'Persist trusted records'],
    link: 'https://github.com/agbejuledev-dev'
  },
  avuna: {
    eyebrow: 'Public-help platform / In progress',
    title: 'AVUNA',
    description: 'AVUNA is being built as a verified public-help platform for Nigerians to discover trusted resources, emergency contacts and support information with clear verification status and review dates.',
    image: 'assets/project-avuna.webp',
    alt: 'AVUNA brand identity and product direction',
    points: ['Verified resource discovery', 'Emergency contact directory', 'Admin review and reporting'],
    link: 'https://github.com/agbejuledev-dev'
  },
  kodecamp: {
    eyebrow: 'E-commerce / Frontend',
    title: 'KodeCamp E-Commerce',
    description: 'A responsive React shopping experience with authentication, protected routes, Redux Toolkit state, validated forms and full product, account and checkout workflows.',
    image: 'assets/project-ecommerce.webp',
    alt: 'KodeCamp e-commerce product interface cover',
    points: ['Protected account routes', 'Shared Redux state', 'Responsive checkout flows'],
    link: 'https://github.com/agbejuledev-dev'
  }
};

function openProjectModal(key) {
  const project = projects[key];
  if (!project) return;
  document.getElementById('modalEyebrow').textContent = project.eyebrow;
  document.getElementById('modalTitle').textContent = project.title;
  document.getElementById('modalDescription').textContent = project.description;
  const image = document.getElementById('modalImage');
  image.src = project.image;
  image.alt = project.alt;
  const points = document.getElementById('modalPoints');
  points.replaceChildren(...project.points.map((point) => {
    const span = document.createElement('span');
    span.textContent = point;
    return span;
  }));
  document.getElementById('modalLink').href = project.link;
  modal.showModal();
}

document.querySelectorAll('.project-open').forEach((button) => button.addEventListener('click', () => openProjectModal(button.dataset.modal)));
modalClose.addEventListener('click', () => modal.close());
modal.addEventListener('click', (event) => {
  const rect = modal.getBoundingClientRect();
  const outside = event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
  if (outside) modal.close();
});



const canvas = document.getElementById('ambientCanvas');
const ctx = canvas.getContext('2d');
let particles = [];
let animationFrame;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

const heroMessages = [
  { role: 'Product-minded frontend developer', lead: 'I build products.', accent: 'People remember them.' },
  { role: 'Interface builder & problem solver', lead: 'Complex ideas.', accent: 'Clear experiences.' },
  { role: 'Creative software engineer', lead: 'From concept.', accent: 'To confident launch.' },
  { role: 'Frontend engineer with range', lead: 'Design with purpose.', accent: 'Code built to last.' },
  { role: 'Builder of useful software', lead: 'Real problems.', accent: 'Useful software.' }
];

const heroRole = document.getElementById('heroRole');
const heroTitle = document.getElementById('heroTitle');
const heroStatementLead = document.getElementById('heroStatementLead');
const heroStatementAccent = document.getElementById('heroStatementAccent');
const heroRotationCounter = document.getElementById('heroRotationCounter');
const heroRotationProgress = document.getElementById('heroRotationProgress');
const HERO_ROTATION_MS = 5000;
let heroMessageIndex = 0;
let heroRotationTimer = null;
let heroTransitioning = false;

function setHeroMessage(index) {
  const message = heroMessages[index];
  if (!message || !heroRole || !heroTitle || !heroStatementLead || !heroStatementAccent || !heroRotationCounter) return;

  heroRole.textContent = message.role;
  heroStatementLead.textContent = message.lead;
  heroStatementAccent.textContent = message.accent;
  heroTitle.setAttribute('aria-label', `${message.lead} ${message.accent}. Activate to show the next message.`);
  heroRotationCounter.textContent = `${String(index + 1).padStart(2, '0')} / ${String(heroMessages.length).padStart(2, '0')}`;
}

function restartHeroProgress() {
  if (!heroRotationProgress) return;
  heroRotationProgress.getAnimations().forEach((animation) => animation.cancel());
  heroRotationProgress.style.transform = 'scaleX(0)';

  if (reduceMotion || typeof heroRotationProgress.animate !== 'function') {
    heroRotationProgress.style.transform = 'scaleX(1)';
    return;
  }

  heroRotationProgress.animate(
    [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
    { duration: HERO_ROTATION_MS, easing: 'linear', fill: 'forwards' }
  );
}

function waitForAnimation(animation) {
  return animation.finished.catch(() => undefined);
}

async function renderHeroMessage(index, animate = true) {
  const message = heroMessages[index];
  if (!message || !heroRole || !heroTitle || !heroStatementLead || !heroStatementAccent || !heroRotationCounter) return;
  if (heroTransitioning) return;

  if (!animate || reduceMotion || typeof heroTitle.animate !== 'function') {
    setHeroMessage(index);
    restartHeroProgress();
    return;
  }

  heroTransitioning = true;
  heroTitle.classList.add('is-transitioning');

  const titleOut = heroTitle.animate(
    [
      { opacity: 1, transform: 'translateY(0)', clipPath: 'inset(0 0 0 0)' },
      { opacity: 0, transform: 'translateY(-20px)', clipPath: 'inset(0 0 100% 0)' }
    ],
    { duration: 280, easing: 'cubic-bezier(.55,.06,.68,.19)', fill: 'forwards' }
  );

  const roleOut = heroRole.animate(
    [
      { opacity: 1, transform: 'translateY(0)' },
      { opacity: 0, transform: 'translateY(-8px)' }
    ],
    { duration: 210, easing: 'ease-in', fill: 'forwards' }
  );

  await Promise.all([waitForAnimation(titleOut), waitForAnimation(roleOut)]);

  titleOut.cancel();
  roleOut.cancel();
  setHeroMessage(index);

  heroTitle.style.opacity = '0';
  heroTitle.style.transform = 'translateY(24px)';
  heroTitle.style.clipPath = 'inset(100% 0 0 0)';
  heroRole.style.opacity = '0';
  heroRole.style.transform = 'translateY(8px)';

  // Let the browser paint the new copy in its hidden starting state.
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

  const titleIn = heroTitle.animate(
    [
      { opacity: 0, transform: 'translateY(24px)', clipPath: 'inset(100% 0 0 0)' },
      { opacity: 1, transform: 'translateY(0)', clipPath: 'inset(0 0 0 0)' }
    ],
    { duration: 620, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' }
  );

  const roleIn = heroRole.animate(
    [
      { opacity: 0, transform: 'translateY(8px)' },
      { opacity: 1, transform: 'translateY(0)' }
    ],
    { duration: 420, delay: 90, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' }
  );

  await Promise.all([waitForAnimation(titleIn), waitForAnimation(roleIn)]);

  titleIn.cancel();
  roleIn.cancel();
  heroTitle.removeAttribute('style');
  heroRole.removeAttribute('style');
  heroTitle.classList.remove('is-transitioning');
  heroTransitioning = false;
  restartHeroProgress();
}

function advanceHeroMessage() {
  if (heroTransitioning) return;
  heroMessageIndex = (heroMessageIndex + 1) % heroMessages.length;
  renderHeroMessage(heroMessageIndex, true);
}

function startHeroRotation() {
  window.clearInterval(heroRotationTimer);
  heroRotationTimer = window.setInterval(advanceHeroMessage, HERO_ROTATION_MS);
  restartHeroProgress();
}

setHeroMessage(heroMessageIndex);
startHeroRotation();

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    window.clearInterval(heroRotationTimer);
    heroRotationProgress?.getAnimations().forEach((animation) => animation.pause());
  } else {
    startHeroRotation();
  }
});

heroTitle?.addEventListener('click', () => {
  advanceHeroMessage();
  startHeroRotation();
});

heroTitle?.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    advanceHeroMessage();
    startHeroRotation();
  }
});


function resizeCanvas() {
  const dpr = Math.min(devicePixelRatio || 1, 1.7);
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  canvas.style.width = `${innerWidth}px`;
  canvas.style.height = `${innerHeight}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  particles = Array.from({ length: Math.min(70, Math.floor(innerWidth / 22)) }, () => ({
    x: Math.random() * innerWidth,
    y: Math.random() * innerHeight,
    vx: (Math.random() - .5) * .12,
    vy: (Math.random() - .5) * .12,
    r: Math.random() * 1.2 + .25,
    a: Math.random() * .35 + .08
  }));
}

function drawCanvas() {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  particles.forEach((p, index) => {
    p.x += p.vx; p.y += p.vy;
    if (p.x < 0 || p.x > innerWidth) p.vx *= -1;
    if (p.y < 0 || p.y > innerHeight) p.vy *= -1;
    ctx.beginPath(); ctx.fillStyle = `rgba(145,163,255,${p.a})`; ctx.arc(p.x,p.y,p.r,0,Math.PI*2); ctx.fill();
    for (let j = index + 1; j < particles.length; j++) {
      const q = particles[j]; const dx = p.x-q.x; const dy = p.y-q.y; const dist = Math.hypot(dx,dy);
      if (dist < 100) { ctx.beginPath(); ctx.strokeStyle = `rgba(91,124,255,${(1-dist/100)*.045})`; ctx.moveTo(p.x,p.y); ctx.lineTo(q.x,q.y); ctx.stroke(); }
    }
  });
  animationFrame = requestAnimationFrame(drawCanvas);
}
resizeCanvas();
if (!reduceMotion) drawCanvas(); else { drawCanvas(); cancelAnimationFrame(animationFrame); }
window.addEventListener('resize', resizeCanvas);
