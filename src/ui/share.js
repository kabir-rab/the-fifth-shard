// Share the game: a QR code, the link, the phone's share sheet and Copy link.
// The address is read from the page itself, so it stays right if the game moves to another domain.
import QRCode from 'qrcode';
import './share.css';

export const gameUrl = () => new URL('./', location.href).href; // drops index.html, ?join= and #

export function shareGame(dialog) {
  const url = gameUrl(), can = !!navigator.share;
  dialog('Share the game', `<div class="sharegame"><div class="sqr"></div><div><p>Scan the code, or send the link.</p>
    <input class="surl" readonly aria-label="Link to the game" value="${url.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}">
    ${can ? '<button class="ssend">Share…</button>' : ''}<button class="scopy">Copy link</button></div></div>`, [['Back']]);
  const d = document.querySelector('#dlg'), field = d.querySelector('.surl'), copy = d.querySelector('.scopy');
  d.dataset.ask = '1'; // the phone's Back button closes it
  QRCode.toDataURL(url, {width: 340, margin: 2}).then(src => {
    const q = d.querySelector('.sqr');
    if (q) q.innerHTML = `<img src="${src}" alt="QR code for the game link">`;
  });
  const send = d.querySelector('.ssend');
  if (send) send.onclick = () => navigator.share({title: 'The Fifth Shard', text: 'Play The Fifth Shard', url}).catch(() => {});
  // without a clipboard the link is selected, ready to copy by hand
  const byHand = () => { field.focus(); field.select(); copy.textContent = 'Press and hold to copy'; };
  copy.onclick = () => navigator.clipboard
    ? navigator.clipboard.writeText(url).then(() => { copy.textContent = 'Copied'; }, byHand)
    : byHand();
}
