import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadPage } from './helpers/harness.js';

const flushMicrotasks = () => Promise.resolve().then(() => Promise.resolve());

describe('copy email', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('writes the address from the data attribute to the clipboard and confirms with a toast', async () => {
    const { writeText } = await loadPage();
    const toast = document.getElementById('toast');

    document.getElementById('copyEmail').click();
    await flushMicrotasks();
    expect(toast.classList.contains('show')).toBe(true);

    expect(writeText).toHaveBeenCalledWith('agbejule.dev@gmail.com');
    expect(toast.textContent).toBe('Email copied.');
  });

  it('falls back to execCommand when the clipboard API rejects', async () => {
    await loadPage({ clipboard: 'reject' });
    const toast = document.getElementById('toast');

    document.getElementById('copyEmail').click();
    await flushMicrotasks();
    expect(toast.classList.contains('show')).toBe(true);

    expect(document.execCommand).toHaveBeenCalledWith('copy');
    expect(document.querySelectorAll('body > input')).toHaveLength(0);
  });

  it('hides the toast after 2300ms', async () => {
    await loadPage();
    const toast = document.getElementById('toast');

    document.getElementById('copyEmail').click();
    await flushMicrotasks();
    expect(toast.classList.contains('show')).toBe(true);

    vi.advanceTimersByTime(2299);
    expect(toast.classList.contains('show')).toBe(true);

    vi.advanceTimersByTime(1);
    expect(toast.classList.contains('show')).toBe(false);
  });

  it('restarts the hide timer when copied twice in quick succession', async () => {
    await loadPage();
    const toast = document.getElementById('toast');
    const button = document.getElementById('copyEmail');

    button.click();
    await flushMicrotasks();
    expect(toast.classList.contains('show')).toBe(true);

    vi.advanceTimersByTime(2000);
    button.click();
    await flushMicrotasks();
    expect(toast.classList.contains('show')).toBe(true);

    vi.advanceTimersByTime(2000);
    expect(toast.classList.contains('show')).toBe(true);

    vi.advanceTimersByTime(300);
    expect(toast.classList.contains('show')).toBe(false);
  });
});
