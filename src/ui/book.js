// The story book on screen: a cover, then spreads that turn like pages.
// openBook({pages,art,title,owner,at,onPage,onClose,sound}) -> close()
//   pages    from bookPages(); art(id,{locked}) returns an SVG string
//   title    on the cover; owner  the hero's name, on the cover
//   at       spread to open on: 0 is the cover, then contents, then one per page
//   onPage(n) called on every turn; onClose() once when it shuts; sound() plays a page turn
// The book is a single element #book added to document.body. Calling close() twice is harmless.
// Spreads: 0 the closed cover, 1 contents, 2+ one per page. The data-go of a contents row is a spread index.
import {esc} from '../game/data.js';
import './book.css';

const MS = 450;

export function openBook({pages = [], art = () => '', title = '', owner = '', at = 0, onPage, onClose, sound} = {}) {
  const last = pages.length + 1;
  const clamp = n => Math.max(0, Math.min(last, Math.trunc(+n) || 0));
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const had = document.activeElement;
  let cur = clamp(at), anim = null, closed = false, down = null, swiped = false;

  const root = document.createElement('div');
  root.id = 'book';
  root.tabIndex = -1;
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-label', title || 'Story book');
  root.innerHTML = `<button class="bk-btn bk-toc" aria-label="Contents" title="Contents"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h11"/></svg></button>
    <button class="bk-btn bk-close" aria-label="Close the book" title="Close">✕</button>
    <button class="bk-btn bk-rew" aria-label="Turn back a page" title="Back a page"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
    <button class="bk-btn bk-fwd" aria-label="Turn the page" title="Next page"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
    <div class="bk-book"><div class="bk-half bk-left"></div><div class="bk-half bk-right"></div>
    <div class="bk-prev" aria-label="Previous page"></div><div class="bk-next" aria-label="Next page"></div></div>`;
  const $ = s => root.querySelector(s);
  const book = $('.bk-book'), left = $('.bk-left'), right = $('.bk-right');

  const page = (side, body, no) =>
    `<div class="bk-page bk-${side}page">${body}${no ? `<span class="bk-no">${no}</span>` : ''}</div>`;

  const row = (p, i) => `<button class="bk-row" data-go="${i + 2}"${p.locked ? ' disabled' : ''}>
    <span class="bk-mark">${p.locked
      ? '<svg viewBox="0 0 24 24" aria-label="Locked"><path d="M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z"/></svg>'
      : i + 1}</span>
    <span class="bk-name">${esc(p.title)}${p.locked ? `<small>Clear stage ${esc(p.after)} to read</small>` : ''}</span></button>`;

  // the two sides of a spread; an empty string is no page there (beside the closed cover)
  function spread(n) {
    if (n === 0) return ['', `<div class="bk-page bk-cover" role="button" tabindex="0" aria-label="Open the book">
      <div class="bk-title">${esc(title)}</div><div class="bk-emblem">${art('cover', {})}</div>
      <div class="bk-owner">the tale of ${esc(owner)}</div></div>`];
    if (n === 1) {
      const half = Math.ceil(pages.length / 2);
      const list = (from, to) => `<div class="bk-list">${pages.slice(from, to).map((p, i) => row(p, from + i)).join('')}</div>`;
      return [page('l', `<div class="bk-head">Contents</div>${list(0, half)}`),
        page('r', `<div class="bk-head" aria-hidden="true">&nbsp;</div>${list(half, pages.length)}`)];
    }
    const p = pages[n - 2], locked = !!p.locked, no = (n - 2) * 2 + 1;
    const words = locked
      ? `<p class="bk-unwritten">This page is not yet written. Clear stage ${esc(p.after)}.</p>`
      : (p.text || []).map(t => `<p>${esc(t)}</p>`).join('');
    return [page('l', `<div class="bk-pic">${art(p.art || p.id, {locked})}</div>`, no),
      page('r', `<div class="bk-scroll"><div class="bk-words"><div class="bk-head">${esc(p.title)}</div>${words}</div></div>`, no + 1)];
  }

  function show(n) {
    const [l, r] = spread(n);
    left.innerHTML = l;
    right.innerHTML = r;
  }

  function chrome() {
    root.dataset.spread = cur;
    $('.bk-toc').hidden = cur < 2;
    $('.bk-prev').hidden = cur === 0;
    $('.bk-next').hidden = cur === 0 || cur === last;
    $('.bk-rew').hidden = cur === 0;
    // only while there is something left to read: locked pages can still be swiped to
    $('.bk-fwd').hidden = !pages.some((p, i) => i + 2 > cur && !p.locked);
  }

  // ends a turn at once, so the next one starts from a clean book
  function settle() {
    if (!anim) return;
    anim.forEach(a => { a.onfinish = null; a.cancel(); });
    anim = null;
    book.querySelector('.bk-leaf')?.remove();
    show(cur);
  }

  function turn(to) {
    to = clamp(to);
    if (closed || to === cur) return;
    settle();
    const from = cur, on = to > from;
    cur = to;
    chrome();
    root.focus({preventScroll: true});
    if (still.matches || !book.animate) show(cur);
    else {
      // The leaf hangs on the spine over the right half. Its front is the right page of the
      // earlier spread, its back the left page of the later one; the rest lies flat beneath.
      const a = spread(Math.min(from, to)), b = spread(Math.max(from, to));
      left.innerHTML = a[0];
      right.innerHTML = b[1];
      const leaf = document.createElement('div');
      leaf.className = 'bk-leaf';
      leaf.inert = true;
      leaf.innerHTML = `<div class="bk-face bk-front">${a[1]}<i></i></div><div class="bk-face bk-back">${b[0]}<i></i></div>`;
      book.appendChild(leaf);
      const opts = {duration: MS, easing: 'cubic-bezier(.4,.1,.3,1)', fill: 'forwards'};
      const flat = 'rotateY(0deg)', over = 'rotateY(-180deg)';
      anim = [leaf.animate({transform: on ? [flat, over] : [over, flat]}, opts)];
      leaf.querySelectorAll('i').forEach(s => anim.push(s.animate([{opacity: 0}, {opacity: 1}, {opacity: 0}], opts)));
      anim[0].onfinish = settle;
    }
    sound?.();
    onPage?.(cur);
  }

  function close() {
    if (closed) return;
    closed = true;
    anim?.forEach(a => { a.onfinish = null; a.cancel(); });
    anim = null;
    removeEventListener('keydown', key, true);
    root.remove();
    if (had?.isConnected) had.focus?.({preventScroll: true});
    onClose?.();
  }

  // capture, so the arrows do not also walk the hero behind the book
  function key(e) {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    const open = (e.key === 'Enter' || e.key === ' ') && e.target.classList?.contains('bk-cover');
    if (!step && !open) return;
    e.preventDefault();
    e.stopPropagation();
    turn(cur + (step || 1));
  }

  root.addEventListener('pointerdown', e => {
    swiped = false;
    down = e.isPrimary && !e.button ? {id: e.pointerId, x: e.clientX, y: e.clientY} : null;
  });
  root.addEventListener('pointerup', e => {
    if (!down || down.id !== e.pointerId) return;
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    down = null;
    // a drag is never also a tap on whatever it ended over
    swiped = Math.hypot(dx, dy) > 12;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) turn(cur + (dx < 0 ? 1 : -1));
  });
  root.addEventListener('pointercancel', () => { down = null; });
  root.addEventListener('click', e => {
    const drag = swiped && e.detail > 0;
    swiped = false;
    if (drag) return;
    const hit = s => e.target.closest(s);
    if (hit('.bk-close')) close();
    else if (hit('.bk-toc')) turn(1);
    else if (hit('[data-go]')) turn(+hit('[data-go]').dataset.go);
    else if (hit('.bk-cover')) turn(1);
    else if (hit('.bk-next, .bk-fwd')) turn(cur + 1);
    else if (hit('.bk-prev, .bk-rew')) turn(cur - 1);
  });
  addEventListener('keydown', key, true);

  show(cur);
  chrome();
  document.body.appendChild(root);
  root.focus({preventScroll: true});
  return close;
}
