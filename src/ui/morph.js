// Redraw a screen by changing only what differs, so it does not flash, replay animations or lose its scroll.
// A different screen (another root or heading) is replaced outright.
const KEYS = ['id', 'data-id', 'data-cat', 'data-map', 'data-diff', 'data-title', 'data-cape', 'data-slot', 'data-tab',
  'data-run', 'data-p', 'data-do', 'data-opt', 'data-emote', 'data-h', 'data-go', 'data-form', 'data-q', 'data-k'];
const keyOf = node => {
  if (node.nodeType !== 1) return '';
  for (const k of KEYS) if (node.hasAttribute(k)) return k + '=' + node.getAttribute(k);
  return '';
};
const screenOf = root => (root.firstElementChild?.classList[0] || '') + ' ' + (root.firstElementChild?.classList[1] || '')
  + '|' + (root.querySelector('h2')?.firstChild?.textContent || '');

export function morph(el, html) {
  const next = document.createElement('template');
  next.innerHTML = html;
  if (!el.firstChild || screenOf(el) !== screenOf(next.content)) return void el.replaceChildren(next.content);
  children(el, next.content);
}

function children(a, b) {
  const keyed = new Map();
  for (const c of a.childNodes) { const k = keyOf(c); if (k) keyed.set(k, c); }
  let cur = a.firstChild;
  for (const node of [...b.childNodes]) {
    const key = keyOf(node);
    let old = key ? keyed.get(key) : cur && !keyOf(cur) ? cur : null;
    if (old && old.nodeName !== node.nodeName) old = null;
    if (!old) { a.insertBefore(node, cur); continue; }
    keyed.delete(key);
    if (old === cur) cur = cur.nextSibling; else a.insertBefore(old, cur);
    update(old, node);
  }
  while (cur) { const gone = cur; cur = cur.nextSibling; gone.remove(); }
}

function update(old, node) {
  if (old.nodeType !== 1) { if (old.nodeValue !== node.nodeValue) old.nodeValue = node.nodeValue; return; }
  // the swap class stays on once used; taking it off again would replay the entrance
  const shown = old.getAttribute('data-anim'), swapped = old.classList.contains('swap');
  // a reused element must not keep what the last drawing was listening for
  old.onclick = old.oninput = old.onchange = old.onpointerdown = null;
  for (const { name } of [...old.attributes]) if (!node.hasAttribute(name)) old.removeAttribute(name);
  for (const { name, value } of node.attributes) if (old.getAttribute(name) !== value) {
    old.setAttribute(name, value);
    if (name === 'value') old.value = value;
  }
  // filled in later by script, such as the join code
  if (!old.hasAttribute('data-keep')) children(old, node);
  // a new tab or page slides in and starts at the top
  const changed = shown !== null && shown !== old.getAttribute('data-anim');
  if (changed) { void old.offsetWidth; old.scrollTop = 0; }
  if (changed || swapped) old.classList.add('swap');
}
