import { beforeEach, describe, expect, it } from 'vitest';
import { loadPage } from './helpers/harness.js';

function openButton(key) {
  return document.querySelector(`.project-open[data-modal="${key}"]`);
}

describe('project modal', () => {
  let modal;

  beforeEach(async () => {
    await loadPage();
    modal = document.getElementById('projectModal');
  });

  it('fills the modal with the selected project and opens it', () => {
    openButton('certchain').click();

    expect(modal.showModal).toHaveBeenCalled();
    expect(document.getElementById('modalEyebrow').textContent).toBe('Education / Blockchain');
    expect(document.getElementById('modalTitle').textContent).toBe('CertChain Nigeria');
    expect(document.getElementById('modalDescription').textContent).toContain('certificate verification platform');
    expect(document.getElementById('modalImage').getAttribute('src')).toBe('assets/project-certchain.webp');
    expect(document.getElementById('modalImage').alt).toBe('CertChain Nigeria product interface cover');
    expect(document.getElementById('modalLink').getAttribute('href')).toBe('https://github.com/agbejuledev-dev');
  });

  it('renders each highlight as its own span', () => {
    openButton('avuna').click();

    const points = [...document.querySelectorAll('#modalPoints span')].map((span) => span.textContent);
    expect(points).toEqual(['Verified resource discovery', 'Emergency contact directory', 'Admin review and reporting']);
  });

  it('replaces the previous project content when another project is opened', () => {
    openButton('certchain').click();
    openButton('kodecamp').click();

    expect(document.getElementById('modalTitle').textContent).toBe('KodeCamp E-Commerce');
    expect(document.querySelectorAll('#modalPoints span')).toHaveLength(3);
  });

  it('does nothing for an unknown project key', () => {
    const button = openButton('certchain');
    button.dataset.modal = 'unknown-project';

    button.click();

    expect(modal.showModal).not.toHaveBeenCalled();
    expect(document.getElementById('modalTitle').textContent).toBe('');
  });

  it('closes from the close button', () => {
    openButton('certchain').click();

    document.getElementById('modalClose').click();

    expect(modal.close).toHaveBeenCalled();
  });

  it('closes on Escape while open', () => {
    openButton('certchain').click();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

    expect(modal.close).toHaveBeenCalled();
  });

  it('does not close on Escape when it is already closed', () => {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

    expect(modal.close).not.toHaveBeenCalled();
  });

  it('closes on a click outside its bounding box', () => {
    openButton('certchain').click();

    const event = new Event('click', { bubbles: true });
    Object.assign(event, { clientX: 10, clientY: 10 });
    modal.dispatchEvent(event);

    expect(modal.close).toHaveBeenCalled();
  });

  it('stays open when the click lands inside its bounding box', () => {
    openButton('certchain').click();
    modal.close.mockClear();

    const event = new Event('click', { bubbles: true });
    Object.assign(event, { clientX: 200, clientY: 200 });
    modal.dispatchEvent(event);

    expect(modal.close).not.toHaveBeenCalled();
  });
});
