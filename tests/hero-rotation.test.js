import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadPage, settle } from './helpers/harness.js';

const counter = () => document.getElementById('heroRotationCounter').textContent;
const lead = () => document.getElementById('heroStatementLead').textContent;
const accent = () => document.getElementById('heroStatementAccent').textContent;
const role = () => document.getElementById('heroRole').textContent;

describe('hero rotation without motion', () => {
  beforeEach(async () => {
    vi.useFakeTimers();
    await loadPage({ reduceMotion: true });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders the first message on load', () => {
    expect(role()).toBe('Product-minded frontend developer');
    expect(lead()).toBe('I build products.');
    expect(accent()).toBe('People remember them.');
    expect(counter()).toBe('01 / 05');
  });

  it('describes the statement for assistive technology', () => {
    expect(document.getElementById('heroTitle').getAttribute('aria-label'))
      .toBe('I build products. People remember them.. Activate to show the next message.');
  });

  it('advances every five seconds', async () => {
    vi.advanceTimersByTime(5000);
    await settle();

    expect(counter()).toBe('02 / 05');
    expect(lead()).toBe('Complex ideas.');
    expect(accent()).toBe('Clear experiences.');
  });

  it('wraps back to the first message after the last one', async () => {
    for (let i = 0; i < 5; i += 1) {
      vi.advanceTimersByTime(5000);
      await settle();
    }

    expect(counter()).toBe('01 / 05');
    expect(lead()).toBe('I build products.');
  });

  it('fills the progress indicator instantly instead of animating it', () => {
    const progress = document.getElementById('heroRotationProgress');

    expect(progress.style.transform).toBe('scaleX(1)');
    expect(progress.animate).not.toHaveBeenCalled();
  });

  it('advances on click and restarts the interval', async () => {
    const heroTitle = document.getElementById('heroTitle');

    vi.advanceTimersByTime(4000);
    heroTitle.click();
    await settle();
    expect(counter()).toBe('02 / 05');

    vi.advanceTimersByTime(4999);
    await settle();
    expect(counter()).toBe('02 / 05');

    vi.advanceTimersByTime(1);
    await settle();
    expect(counter()).toBe('03 / 05');
  });

  it.each(['Enter', ' '])('advances on %s and prevents the default action', async (key) => {
    const event = new KeyboardEvent('keydown', { key, cancelable: true });
    document.getElementById('heroTitle').dispatchEvent(event);
    await settle();

    expect(counter()).toBe('02 / 05');
    expect(event.defaultPrevented).toBe(true);
  });

  it('ignores other keys', async () => {
    document.getElementById('heroTitle').dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', cancelable: true }));
    await settle();

    expect(counter()).toBe('01 / 05');
  });

  it('pauses rotation while the tab is hidden and resumes when it returns', async () => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));

    vi.advanceTimersByTime(15000);
    await settle();
    expect(counter()).toBe('01 / 05');

    Object.defineProperty(document, 'hidden', { value: false, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));

    vi.advanceTimersByTime(5000);
    await settle();
    expect(counter()).toBe('02 / 05');
  });
});

describe('hero rotation with markup missing', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('skips rendering when a statement element is absent', async () => {
    vi.useFakeTimers();
    await loadPage({ removeIds: ['heroRole'] });

    expect(lead()).toBe('');

    vi.advanceTimersByTime(5000);
    await settle();

    expect(lead()).toBe('');
    expect(counter()).toBe('01 / 05');
  });

  it('skips the progress indicator when it is absent', async () => {
    await loadPage({ removeIds: ['heroRotationProgress'] });

    expect(lead()).toBe('I build products.');
    expect(document.getElementById('heroRotationProgress')).toBe(null);
  });
});

describe('hero rotation with motion', () => {
  beforeEach(async () => {
    vi.useFakeTimers();
    await loadPage({ reduceMotion: false });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('animates the progress indicator over the rotation window', () => {
    const progress = document.getElementById('heroRotationProgress');
    const [animation] = progress.getAnimations();

    expect(animation.options).toMatchObject({ duration: 5000, easing: 'linear' });
  });

  it('runs an exit and entry animation for the title and role, then clears inline styles', async () => {
    const heroTitle = document.getElementById('heroTitle');
    const heroRole = document.getElementById('heroRole');

    heroTitle.click();
    await settle();

    expect(heroTitle.animate).toHaveBeenCalled();
    expect(counter()).toBe('02 / 05');
    expect(heroTitle.getAttribute('style')).toBe(null);
    expect(heroRole.getAttribute('style')).toBe(null);
    expect(heroTitle.classList.contains('is-transitioning')).toBe(false);
  });

  it('ignores new advance requests while a transition is running', async () => {
    const heroTitle = document.getElementById('heroTitle');

    heroTitle.click();
    expect(heroTitle.classList.contains('is-transitioning')).toBe(true);
    heroTitle.click();
    heroTitle.click();
    await settle();

    expect(counter()).toBe('02 / 05');
  });

  it('pauses the progress animation when the tab is hidden', async () => {
    const progress = document.getElementById('heroRotationProgress');
    Object.defineProperty(document, 'hidden', { value: true, configurable: true });

    document.dispatchEvent(new Event('visibilitychange'));

    expect(progress.getAnimations().every((animation) => animation.paused)).toBe(true);
  });
});
