import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { vi } from 'vitest';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const html = readFileSync(resolve(root, 'index.html'), 'utf8');
const bodyMarkup = html.slice(html.indexOf('<body>') + '<body>'.length, html.lastIndexOf('</body>'))
  .replace(/<script[\s\S]*?<\/script>/g, '');

export const observers = { section: [], reveal: [], all: [] };

let frameCallbacks = new Map();
let frameId = 0;

function stubAnimationFrames() {
  frameCallbacks = new Map();
  frameId = 0;
  window.requestAnimationFrame = vi.fn((callback) => {
    frameId += 1;
    frameCallbacks.set(frameId, callback);
    return frameId;
  });
  window.cancelAnimationFrame = vi.fn((id) => frameCallbacks.delete(id));
  globalThis.requestAnimationFrame = window.requestAnimationFrame;
  globalThis.cancelAnimationFrame = window.cancelAnimationFrame;
}

/** Runs the frame callbacks queued so far, `times` generations deep. */
export async function flushFrames(times = 1) {
  for (let i = 0; i < times; i += 1) {
    const pending = [...frameCallbacks.entries()];
    pending.forEach(([id]) => frameCallbacks.delete(id));
    pending.forEach(([, callback]) => callback(performance.now()));
    await Promise.resolve();
  }
}

/**
 * Drains queued microtasks and animation frames until the hero transition
 * chain (animation promises interleaved with rAF waits) has run to completion.
 */
export async function settle(rounds = 12) {
  for (let i = 0; i < rounds; i += 1) {
    for (let tick = 0; tick < 5; tick += 1) await Promise.resolve();
    await flushFrames(1);
  }
}

export function pendingFrameCount() {
  return frameCallbacks.size;
}

let trackedListeners = [];

/**
 * script.js binds listeners to `document` and `window`, which outlive the
 * document body we re-render between tests, so each load detaches the previous
 * run's listeners and records its own.
 */
function resetGlobalListeners() {
  trackedListeners.forEach(({ target, type, listener, options }) => target.removeEventListener(type, listener, options));
  trackedListeners = [];

  [document, window].forEach((target) => {
    if (target.addEventListener.tracked) return;
    const original = target.addEventListener.bind(target);
    const tracking = (type, listener, options) => {
      trackedListeners.push({ target, type, listener, options });
      original(type, listener, options);
    };
    tracking.tracked = true;
    target.addEventListener = tracking;
  });
}

function stubMatchMedia({ pointerFine = true, reduceMotion = false }) {
  window.matchMedia = vi.fn((query) => ({
    media: query,
    matches: query.includes('pointer:fine') ? pointerFine : query.includes('prefers-reduced-motion') ? reduceMotion : false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    onchange: null,
    dispatchEvent: vi.fn()
  }));
}

function stubIntersectionObserver() {
  observers.section = [];
  observers.reveal = [];
  observers.all = [];

  class FakeIntersectionObserver {
    constructor(callback, options = {}) {
      this.callback = callback;
      this.options = options;
      this.elements = [];
      observers.all.push(this);
      if (options.rootMargin) observers.section.push(this);
      else observers.reveal.push(this);
    }

    observe(element) {
      this.elements.push(element);
    }

    unobserve(element) {
      this.elements = this.elements.filter((candidate) => candidate !== element);
    }

    disconnect() {
      this.elements = [];
    }

    trigger(entries) {
      this.callback(entries, this);
    }
  }

  window.IntersectionObserver = FakeIntersectionObserver;
  globalThis.IntersectionObserver = FakeIntersectionObserver;
}

export function createCanvasContext() {
  return {
    calls: [],
    setTransform: vi.fn(),
    clearRect: vi.fn(),
    beginPath: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    stroke: vi.fn(),
    fillStyle: '',
    strokeStyle: ''
  };
}

function stubAnimations() {
  const animations = new WeakMap();

  Element.prototype.animate = vi.fn(function animate(keyframes, options) {
    const animation = {
      keyframes,
      options,
      cancelled: false,
      paused: false,
      finished: Promise.resolve(),
      cancel() {
        this.cancelled = true;
      },
      pause() {
        this.paused = true;
      }
    };
    const existing = animations.get(this) ?? [];
    existing.push(animation);
    animations.set(this, existing);
    return animation;
  });

  Element.prototype.getAnimations = vi.fn(function getAnimations() {
    return (animations.get(this) ?? []).filter((animation) => !animation.cancelled);
  });
}

function stubDialog() {
  const dialog = document.getElementById('projectModal');
  dialog.showModal = vi.fn(() => {
    dialog.open = true;
  });
  dialog.close = vi.fn(() => {
    dialog.open = false;
  });
  dialog.getBoundingClientRect = () => ({ left: 100, top: 100, right: 400, bottom: 400, width: 300, height: 300 });
}

/**
 * Renders index.html into the jsdom document, installs the browser stubs that
 * jsdom lacks, then evaluates script.js against that document.
 */
export async function loadPage({ pointerFine = true, reduceMotion = false, clipboard = 'ok', removeIds = [], devicePixelRatio = 2 } = {}) {
  vi.resetModules();

  document.body.innerHTML = bodyMarkup;
  removeIds.forEach((id) => document.getElementById(id).remove());
  document.body.className = '';
  document.documentElement.className = 'js';
  document.documentElement.removeAttribute('style');

  resetGlobalListeners();
  stubAnimationFrames();
  stubMatchMedia({ pointerFine, reduceMotion });
  stubIntersectionObserver();
  stubAnimations();
  stubDialog();

  const context = createCanvasContext();
  HTMLCanvasElement.prototype.getContext = vi.fn(() => context);

  const writeText = clipboard === 'ok'
    ? vi.fn(() => Promise.resolve())
    : vi.fn(() => Promise.reject(new Error('denied')));
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
  document.execCommand = vi.fn(() => true);

  window.scrollY = 0;
  Object.defineProperty(document.documentElement, 'scrollHeight', { value: 3000, configurable: true });
  window.innerHeight = 1000;
  window.innerWidth = 1200;
  window.devicePixelRatio = devicePixelRatio;

  await import('../../script.js');

  return { context, writeText, observers };
}

export function setScroll(y) {
  window.scrollY = y;
  window.dispatchEvent(new Event('scroll'));
}

export function pointerEvent(type, { clientX = 0, clientY = 0 } = {}) {
  const event = new Event(type, { bubbles: true });
  Object.assign(event, { clientX, clientY });
  return event;
}
