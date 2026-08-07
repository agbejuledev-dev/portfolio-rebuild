import { byId, on, onEach, qs, qsa, setText, toggleClass } from './js/dom.js';
import { bindPointerTransform, hasFinePointer } from './js/pointer.js';
import { applyStyles, canAnimate, nextFrame, playKeyframes, reduceMotion, settleAnimations } from './js/motion.js';

const body = document.body;
const header = qs('.site-header');
const progress = byId('scrollProgress');
const menuToggle = byId('menuToggle');
const navLinks = byId('navLinks');
const copyEmail = byId('copyEmail');
const toast = byId('toast');
const cursorGlow = qs('.cursor-glow');
const heroArt = byId('heroArt');
const modal = byId('projectModal');
const modalClose = byId('modalClose');

setText('currentYear', new Date().getFullYear());

function closeMenu() {
  menuToggle.classList.remove('active');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open menu');
  navLinks.classList.remove('open');
  body.classList.remove('menu-open');
}

on(menuToggle, 'click', () => {
  const open = navLinks.classList.toggle('open');
  menuToggle.classList.toggle('active', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  body.classList.toggle('menu-open', open);
});

const navAnchors = qsa('.nav-links a');
onEach(navAnchors, 'click', closeMenu);

on(document, 'keydown', (event) => {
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
on(window, 'scroll', updateScrollUI, { passive: true });
updateScrollUI();

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    toggleClass(navAnchors, 'active', (anchor) => anchor.getAttribute('href') === `#${entry.target.id}`);
  });
}, { rootMargin: '-35% 0px -55%', threshold: 0 });
qsa('section[id]').forEach((section) => sectionObserver.observe(section));

const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('visible');
    observer.unobserve(entry.target);
  });
}, { threshold: 0.12 });
qsa('.reveal').forEach((el) => revealObserver.observe(el));

function showToast(message) {
  setText(toast, message);
  toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 2300);
}

on(copyEmail, 'click', async () => {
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

if (hasFinePointer()) {
  on(document, 'pointermove', (event) => {
    document.documentElement.style.setProperty('--mouse-x', `${event.clientX}px`);
    document.documentElement.style.setProperty('--mouse-y', `${event.clientY}px`);
    applyStyles(cursorGlow, { left: `${event.clientX}px`, top: `${event.clientY}px` });
  });

  qsa('a,button,.project-media').forEach((el) => {
    on(el, 'pointerenter', () => cursorGlow.classList.add('active'));
    on(el, 'pointerleave', () => cursorGlow.classList.remove('active'));
  });

  bindPointerTransform(
    heroArt,
    ({ ratioX, ratioY }, panel) => {
      const depth = Number(panel.dataset.depth);
      return `translate3d(${ratioX * 18 * depth}px, ${ratioY * 14 * depth}px, 0)`;
    },
    (host) => qsa('[data-depth]', host)
  );

  qsa('.tilt-card').forEach((card) => bindPointerTransform(
    card,
    ({ ratioX, ratioY }) => `perspective(1400px) rotateX(${ratioY * -1.4}deg) rotateY(${ratioX * 1.8}deg)`
  ));

  qsa('.magnetic').forEach((element) => bindPointerTransform(
    element,
    ({ centerX, centerY }) => `translate(${centerX * 0.08}px, ${centerY * 0.08}px)`
  ));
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
  setText('modalEyebrow', project.eyebrow);
  setText('modalTitle', project.title);
  setText('modalDescription', project.description);
  const image = byId('modalImage');
  image.src = project.image;
  image.alt = project.alt;
  byId('modalPoints').innerHTML = project.points.map((point) => `<span>${point}</span>`).join('');
  byId('modalLink').href = project.link;
  modal.showModal();
}

qsa('.project-open').forEach((button) => on(button, 'click', () => openProjectModal(button.dataset.modal)));
on(modalClose, 'click', () => modal.close());
on(modal, 'click', (event) => {
  const rect = modal.getBoundingClientRect();
  const outside = event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
  if (outside) modal.close();
});

const canvas = byId('ambientCanvas');
const ctx = canvas.getContext('2d');
let particles = [];
let animationFrame;

const heroMessages = [
  { role: 'Product-minded frontend developer', lead: 'I build products.', accent: 'People remember them.' },
  { role: 'Interface builder & problem solver', lead: 'Complex ideas.', accent: 'Clear experiences.' },
  { role: 'Creative software engineer', lead: 'From concept.', accent: 'To confident launch.' },
  { role: 'Frontend engineer with range', lead: 'Design with purpose.', accent: 'Code built to last.' },
  { role: 'Builder of useful software', lead: 'Real problems.', accent: 'Useful software.' }
];

const heroRole = byId('heroRole');
const heroTitle = byId('heroTitle');
const heroStatementLead = byId('heroStatementLead');
const heroStatementAccent = byId('heroStatementAccent');
const heroRotationCounter = byId('heroRotationCounter');
const heroRotationProgress = byId('heroRotationProgress');
const HERO_ROTATION_MS = 5000;
let heroMessageIndex = 0;
let heroRotationTimer = null;
let heroTransitioning = false;

const heroMessageAt = (index) => {
  const ready = heroRole && heroTitle && heroStatementLead && heroStatementAccent && heroRotationCounter;
  return ready ? heroMessages[index] : undefined;
};

function setHeroMessage(index) {
  const message = heroMessageAt(index);
  if (!message) return;

  setText(heroRole, message.role);
  setText(heroStatementLead, message.lead);
  setText(heroStatementAccent, message.accent);
  heroTitle.setAttribute('aria-label', `${message.lead} ${message.accent}. Activate to show the next message.`);
  setText(heroRotationCounter, `${String(index + 1).padStart(2, '0')} / ${String(heroMessages.length).padStart(2, '0')}`);
}

function restartHeroProgress() {
  if (!heroRotationProgress) return;
  heroRotationProgress.getAnimations().forEach((animation) => animation.cancel());
  heroRotationProgress.style.transform = 'scaleX(0)';

  if (reduceMotion || !canAnimate(heroRotationProgress)) {
    heroRotationProgress.style.transform = 'scaleX(1)';
    return;
  }

  playKeyframes(
    heroRotationProgress,
    [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
    { duration: HERO_ROTATION_MS, easing: 'linear' }
  );
}

async function renderHeroMessage(index, animate = true) {
  if (!heroMessageAt(index) || heroTransitioning) return;

  if (!animate || reduceMotion || !canAnimate(heroTitle)) {
    setHeroMessage(index);
    restartHeroProgress();
    return;
  }

  heroTransitioning = true;
  heroTitle.classList.add('is-transitioning');

  await settleAnimations([
    playKeyframes(
      heroTitle,
      [
        { opacity: 1, transform: 'translateY(0)', clipPath: 'inset(0 0 0 0)' },
        { opacity: 0, transform: 'translateY(-20px)', clipPath: 'inset(0 0 100% 0)' }
      ],
      { duration: 280, easing: 'cubic-bezier(.55,.06,.68,.19)' }
    ),
    playKeyframes(
      heroRole,
      [
        { opacity: 1, transform: 'translateY(0)' },
        { opacity: 0, transform: 'translateY(-8px)' }
      ],
      { duration: 210, easing: 'ease-in' }
    )
  ]);

  setHeroMessage(index);

  applyStyles(heroTitle, { opacity: '0', transform: 'translateY(24px)', clipPath: 'inset(100% 0 0 0)' });
  applyStyles(heroRole, { opacity: '0', transform: 'translateY(8px)' });

  // Let the browser paint the new copy in its hidden starting state.
  await nextFrame();

  await settleAnimations([
    playKeyframes(
      heroTitle,
      [
        { opacity: 0, transform: 'translateY(24px)', clipPath: 'inset(100% 0 0 0)' },
        { opacity: 1, transform: 'translateY(0)', clipPath: 'inset(0 0 0 0)' }
      ],
      { duration: 620, easing: 'cubic-bezier(.16,1,.3,1)' }
    ),
    playKeyframes(
      heroRole,
      [
        { opacity: 0, transform: 'translateY(8px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ],
      { duration: 420, delay: 90, easing: 'cubic-bezier(.16,1,.3,1)' }
    )
  ]);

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

function advanceHeroRotationManually() {
  advanceHeroMessage();
  startHeroRotation();
}

setHeroMessage(heroMessageIndex);
startHeroRotation();

on(document, 'visibilitychange', () => {
  if (document.hidden) {
    window.clearInterval(heroRotationTimer);
    heroRotationProgress?.getAnimations().forEach((animation) => animation.pause());
  } else {
    startHeroRotation();
  }
});

on(heroTitle, 'click', advanceHeroRotationManually);

on(heroTitle, 'keydown', (event) => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    advanceHeroRotationManually();
  }
});

function resizeCanvas() {
  const dpr = Math.min(devicePixelRatio || 1, 1.7);
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  applyStyles(canvas, { width: `${innerWidth}px`, height: `${innerHeight}px` });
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
drawCanvas();
if (reduceMotion) cancelAnimationFrame(animationFrame);
on(window, 'resize', resizeCanvas);
