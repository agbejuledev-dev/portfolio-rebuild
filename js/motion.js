export const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

export const canAnimate = (element) => typeof element?.animate === 'function';

export const nextFrame = () => new Promise((resolve) => {
  requestAnimationFrame(() => requestAnimationFrame(resolve));
});

export function playKeyframes(element, keyframes, options) {
  return element.animate(keyframes, { fill: 'forwards', ...options });
}

export async function settleAnimations(animations) {
  await Promise.all(animations.map((animation) => animation.finished.catch(() => undefined)));
  animations.forEach((animation) => animation.cancel());
}

export function applyStyles(element, styles) {
  Object.assign(element.style, styles);
}
