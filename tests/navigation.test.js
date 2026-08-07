import { beforeEach, describe, expect, it } from 'vitest';
import { loadPage, setScroll } from './helpers/harness.js';

describe('mobile menu', () => {
  beforeEach(async () => {
    await loadPage();
  });

  it('opens on toggle click and reflects state on the button and body', () => {
    const toggle = document.getElementById('menuToggle');
    const navLinks = document.getElementById('navLinks');

    toggle.click();

    expect(navLinks.classList.contains('open')).toBe(true);
    expect(toggle.classList.contains('active')).toBe(true);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(toggle.getAttribute('aria-label')).toBe('Close menu');
    expect(document.body.classList.contains('menu-open')).toBe(true);
  });

  it('closes again on a second toggle click', () => {
    const toggle = document.getElementById('menuToggle');
    const navLinks = document.getElementById('navLinks');

    toggle.click();
    toggle.click();

    expect(navLinks.classList.contains('open')).toBe(false);
    expect(toggle.classList.contains('active')).toBe(false);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(toggle.getAttribute('aria-label')).toBe('Open menu');
    expect(document.body.classList.contains('menu-open')).toBe(false);
  });

  it('closes when a navigation link is followed', () => {
    const toggle = document.getElementById('menuToggle');
    const navLinks = document.getElementById('navLinks');

    toggle.click();
    navLinks.querySelector('a').click();

    expect(navLinks.classList.contains('open')).toBe(false);
    expect(document.body.classList.contains('menu-open')).toBe(false);
  });

  it('closes on Escape', () => {
    const toggle = document.getElementById('menuToggle');
    toggle.click();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

    expect(document.getElementById('navLinks').classList.contains('open')).toBe(false);
  });

  it('ignores unrelated keys', () => {
    const toggle = document.getElementById('menuToggle');
    toggle.click();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));

    expect(document.getElementById('navLinks').classList.contains('open')).toBe(true);
  });
});

describe('scroll UI', () => {
  beforeEach(async () => {
    await loadPage();
  });

  it('starts with no progress and an unscrolled header', () => {
    expect(document.getElementById('scrollProgress').style.width).toBe('0%');
    expect(document.querySelector('.site-header').classList.contains('scrolled')).toBe(false);
  });

  it('maps scroll position to progress width and adds the scrolled header state', () => {
    setScroll(1000);

    expect(document.getElementById('scrollProgress').style.width).toBe('50%');
    expect(document.querySelector('.site-header').classList.contains('scrolled')).toBe(true);
  });

  it('completes the progress bar at the bottom of the document', () => {
    setScroll(2000);

    expect(document.getElementById('scrollProgress').style.width).toBe('100%');
  });

  it('keeps the header unscrolled within the 26px threshold', () => {
    setScroll(26);

    expect(document.querySelector('.site-header').classList.contains('scrolled')).toBe(false);
  });

  it('reports zero progress when the document is not scrollable', () => {
    Object.defineProperty(document.documentElement, 'scrollHeight', { value: 500, configurable: true });
    setScroll(200);

    expect(document.getElementById('scrollProgress').style.width).toBe('0%');
  });
});

describe('footer', () => {
  it('renders the current year', async () => {
    await loadPage();

    expect(document.getElementById('currentYear').textContent).toBe(String(new Date().getFullYear()));
  });
});
