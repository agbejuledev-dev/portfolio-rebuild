export const hasFinePointer = () => matchMedia('(pointer:fine)').matches;

export function pointerPosition(element, event) {
  const rect = element.getBoundingClientRect();
  const offsetX = event.clientX - rect.left;
  const offsetY = event.clientY - rect.top;
  return {
    rect,
    offsetX,
    offsetY,
    ratioX: offsetX / rect.width - 0.5,
    ratioY: offsetY / rect.height - 0.5,
    centerX: offsetX - rect.width / 2,
    centerY: offsetY - rect.height / 2
  };
}

export function bindPointerTransform(element, computeTransform, resolveTargets = (host) => [host]) {
  if (!element) return;

  const clear = () => resolveTargets(element).forEach((target) => {
    target.style.transform = '';
  });

  element.addEventListener('pointermove', (event) => {
    const position = pointerPosition(element, event);
    resolveTargets(element).forEach((target) => {
      target.style.transform = computeTransform(position, target);
    });
  });
  element.addEventListener('pointerleave', clear);
}
