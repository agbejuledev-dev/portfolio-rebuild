export const byId = (id) => document.getElementById(id);

export const qs = (selector, root = document) => root.querySelector(selector);

export const qsa = (selector, root = document) => [...root.querySelectorAll(selector)];

export function setText(target, text) {
  const element = typeof target === 'string' ? byId(target) : target;
  if (element) element.textContent = text;
  return element;
}

export function on(target, type, handler, options) {
  target?.addEventListener(type, handler, options);
}

export function onEach(targets, type, handler, options) {
  targets.forEach((target) => target.addEventListener(type, handler, options));
}

export function toggleClass(elements, className, predicate) {
  elements.forEach((element) => element.classList.toggle(className, predicate(element)));
}
