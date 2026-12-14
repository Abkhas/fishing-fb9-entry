// Tiny DOM helpers: make an element, empty one, show or hide one.
export function el(tag, className = '', text = '') {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== '') node.textContent = text;
  return node;
}

export function clear(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
}

export function show(node, visible) {
  node.classList.toggle('hidden', !visible);
}

/** Grams as kilograms with one decimal. */
export function fmtKg(grams) {
  return `${(grams / 1000).toFixed(1)} kg`;
}

/** A labelled bar; set() takes 0..100 and a tone class. */
export function bar(label) {
  const wrap = el('div', 'bar-wrap');
  wrap.append(el('span', 'bar-label', label));
  const track = el('div', 'bar-track');
  const fill = el('div', 'bar-fill');
  track.append(fill);
  wrap.append(track);
  return {
    node: wrap,
    set(percent, tone = '') {
      fill.style.width = `${Math.max(0, Math.min(100, percent))}%`;
      fill.className = `bar-fill ${tone}`;
    },
  };
}
