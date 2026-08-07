import { beforeEach, describe, expect, it } from 'vitest';
import { loadPage, observers } from './helpers/harness.js';

describe('section spy observer', () => {
  beforeEach(async () => {
    await loadPage();
  });

  it('observes every section that has an id', () => {
    const [sectionObserver] = observers.section;
    const ids = sectionObserver.elements.map((element) => element.id);

    expect(ids).toEqual(['projects', 'experience', 'skills', 'contact']);
  });

  it('marks only the anchor matching the intersecting section as active', () => {
    const [sectionObserver] = observers.section;
    const target = document.getElementById('skills');

    sectionObserver.trigger([{ isIntersecting: true, target }]);

    const active = [...document.querySelectorAll('.nav-links a.active')].map((anchor) => anchor.getAttribute('href'));
    expect(active).toEqual(['#skills']);
  });

  it('moves the active anchor when another section intersects', () => {
    const [sectionObserver] = observers.section;

    sectionObserver.trigger([{ isIntersecting: true, target: document.getElementById('skills') }]);
    sectionObserver.trigger([{ isIntersecting: true, target: document.getElementById('contact') }]);

    const active = [...document.querySelectorAll('.nav-links a.active')].map((anchor) => anchor.getAttribute('href'));
    expect(active).toEqual(['#contact']);
  });

  it('ignores entries that are not intersecting', () => {
    const [sectionObserver] = observers.section;

    sectionObserver.trigger([{ isIntersecting: false, target: document.getElementById('skills') }]);

    expect(document.querySelectorAll('.nav-links a.active')).toHaveLength(0);
  });
});

describe('reveal observer', () => {
  beforeEach(async () => {
    await loadPage();
  });

  it('observes every reveal element', () => {
    const [revealObserver] = observers.reveal;

    expect(revealObserver.elements).toHaveLength(document.querySelectorAll('.reveal').length);
    expect(revealObserver.elements.length).toBeGreaterThan(0);
  });

  it('reveals an element once and stops observing it', () => {
    const [revealObserver] = observers.reveal;
    const target = document.querySelector('.reveal');
    const observedBefore = revealObserver.elements.length;

    revealObserver.trigger([{ isIntersecting: true, target }]);

    expect(target.classList.contains('visible')).toBe(true);
    expect(revealObserver.elements).toHaveLength(observedBefore - 1);
    expect(revealObserver.elements).not.toContain(target);
  });

  it('leaves elements hidden while they are off screen', () => {
    const [revealObserver] = observers.reveal;
    const target = document.querySelector('.reveal');

    revealObserver.trigger([{ isIntersecting: false, target }]);

    expect(target.classList.contains('visible')).toBe(false);
    expect(revealObserver.elements).toContain(target);
  });
});
