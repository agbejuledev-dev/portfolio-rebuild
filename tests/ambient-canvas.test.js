import { afterEach, describe, expect, it, vi } from 'vitest';
import { flushFrames, loadPage, pendingFrameCount } from './helpers/harness.js';

const canvas = () => document.getElementById('ambientCanvas');

describe('ambient canvas', () => {
  it('sizes the backing store by the capped device pixel ratio', async () => {
    const { context } = await loadPage();

    expect(canvas().width).toBe(1200 * 1.7);
    expect(canvas().height).toBe(1000 * 1.7);
    expect(canvas().style.width).toBe('1200px');
    expect(canvas().style.height).toBe('1000px');
    expect(context.setTransform).toHaveBeenCalledWith(1.7, 0, 0, 1.7, 0, 0);
  });

  it('falls back to a ratio of 1 when the device pixel ratio is unavailable', async () => {
    const { context } = await loadPage({ devicePixelRatio: 0 });

    expect(canvas().width).toBe(1200);
    expect(context.setTransform).toHaveBeenCalledWith(1, 0, 0, 1, 0, 0);
  });

  it('caps the particle count at 70 on wide viewports', async () => {
    const { context } = await loadPage();
    window.innerWidth = 4000;
    window.dispatchEvent(new Event('resize'));
    context.arc.mockClear();

    await flushFrames(1);

    expect(context.arc).toHaveBeenCalledTimes(70);
  });

  it('scales the particle count down on narrow viewports', async () => {
    const { context } = await loadPage();
    window.innerWidth = 440;
    window.dispatchEvent(new Event('resize'));
    context.arc.mockClear();

    await flushFrames(1);

    expect(context.arc).toHaveBeenCalledTimes(20);
  });

  it('clears and redraws on every frame', async () => {
    const { context } = await loadPage();
    context.clearRect.mockClear();

    await flushFrames(3);

    expect(context.clearRect).toHaveBeenCalledTimes(3);
    expect(context.clearRect).toHaveBeenCalledWith(0, 0, 1200, 1000);
  });

  it('keeps requesting frames while motion is allowed', async () => {
    await loadPage();

    await flushFrames(1);

    expect(pendingFrameCount()).toBe(1);
  });

  it('stops the animation loop when reduced motion is requested', async () => {
    await loadPage({ reduceMotion: true });

    expect(pendingFrameCount()).toBe(0);
  });
});

describe('ambient canvas particle physics', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('bounces particles off the viewport edges and links neighbours', async () => {
    // Every particle starts in the far corner with an outward velocity, so the
    // first frame pushes each one past both edges and leaves them overlapping.
    vi.spyOn(Math, 'random').mockReturnValue(1);
    const { context } = await loadPage();

    // The first draw happens on load and already pushes the particle out of bounds.
    const [[firstX, firstY]] = context.arc.mock.calls;
    context.arc.mockClear();

    await flushFrames(2);
    const [[nextX, nextY]] = context.arc.mock.calls;

    expect(context.stroke).toHaveBeenCalled();
    expect(firstX).toBeGreaterThan(window.innerWidth);
    expect(firstY).toBeGreaterThan(window.innerHeight);
    expect(nextX).toBeLessThan(firstX);
    expect(nextY).toBeLessThan(firstY);
  });
});
