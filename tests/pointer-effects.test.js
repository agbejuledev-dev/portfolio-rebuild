import { beforeEach, describe, expect, it } from 'vitest';
import { loadPage, pointerEvent } from './helpers/harness.js';

function rect(element, value) {
  element.getBoundingClientRect = () => value;
}

describe('fine pointer effects', () => {
  beforeEach(async () => {
    await loadPage({ pointerFine: true });
  });

  it('tracks the cursor on the root element and the glow', () => {
    const glow = document.querySelector('.cursor-glow');

    document.dispatchEvent(pointerEvent('pointermove', { clientX: 120, clientY: 240 }));

    expect(document.documentElement.style.getPropertyValue('--mouse-x')).toBe('120px');
    expect(document.documentElement.style.getPropertyValue('--mouse-y')).toBe('240px');
    expect(glow.style.left).toBe('120px');
    expect(glow.style.top).toBe('240px');
  });

  it('activates the glow while hovering an interactive element', () => {
    const glow = document.querySelector('.cursor-glow');
    const link = document.querySelector('.nav-links a');

    link.dispatchEvent(pointerEvent('pointerenter'));
    expect(glow.classList.contains('active')).toBe(true);

    link.dispatchEvent(pointerEvent('pointerleave'));
    expect(glow.classList.contains('active')).toBe(false);
  });

  it('offsets hero panels by their depth and resets them on leave', () => {
    const heroArt = document.getElementById('heroArt');
    const panel = heroArt.querySelector('[data-depth]');
    rect(heroArt, { left: 0, top: 0, width: 100, height: 100 });

    heroArt.dispatchEvent(pointerEvent('pointermove', { clientX: 100, clientY: 100 }));

    const depth = Number(panel.dataset.depth);
    expect(panel.style.transform).toBe(`translate3d(${0.5 * 18 * depth}px, ${0.5 * 14 * depth}px, 0)`);

    heroArt.dispatchEvent(pointerEvent('pointerleave'));
    expect(panel.style.transform).toBe('');
  });

  it('tilts a card towards the cursor and resets it on leave', () => {
    const card = document.querySelector('.tilt-card');
    rect(card, { left: 0, top: 0, width: 200, height: 100 });

    card.dispatchEvent(pointerEvent('pointermove', { clientX: 200, clientY: 0 }));

    expect(card.style.transform).toBe('perspective(1400px) rotateX(0.7deg) rotateY(0.9deg)');

    card.dispatchEvent(pointerEvent('pointerleave'));
    expect(card.style.transform).toBe('');
  });

  it('pulls a magnetic element towards the cursor and resets it on leave', () => {
    const element = document.querySelector('.magnetic');
    rect(element, { left: 0, top: 0, width: 100, height: 50 });

    element.dispatchEvent(pointerEvent('pointermove', { clientX: 100, clientY: 50 }));

    expect(element.style.transform).toBe('translate(4px, 2px)');

    element.dispatchEvent(pointerEvent('pointerleave'));
    expect(element.style.transform).toBe('');
  });
});

describe('coarse pointer devices', () => {
  beforeEach(async () => {
    await loadPage({ pointerFine: false });
  });

  it('does not wire up cursor tracking', () => {
    const glow = document.querySelector('.cursor-glow');

    document.dispatchEvent(pointerEvent('pointermove', { clientX: 120, clientY: 240 }));

    expect(glow.style.left).toBe('');
    expect(document.documentElement.style.getPropertyValue('--mouse-x')).toBe('');
  });

  it('does not tilt cards', () => {
    const card = document.querySelector('.tilt-card');
    rect(card, { left: 0, top: 0, width: 200, height: 100 });

    card.dispatchEvent(pointerEvent('pointermove', { clientX: 200, clientY: 0 }));

    expect(card.style.transform).toBe('');
  });
});
