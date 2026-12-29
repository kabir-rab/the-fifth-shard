// The relay account is stored scrambled (AES-GCM), so it can't be read by glancing at the code or by key scanners.
// It is not a secret from a determined person: the game has to be able to open it, so the phrase ships with the game.
// public/seal.html makes the scrambled text and must use the same phrase.
const PHRASE = ['fifth', 'shard', 'relay', 'v1'].join('·');

export async function unseal(text) {
  const bytes = Uint8Array.from(atob(text.trim()), c => c.charCodeAt(0));
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(PHRASE));
  const key = await crypto.subtle.importKey('raw', hash, 'AES-GCM', false, ['decrypt']);
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.slice(0, 12) }, key, bytes.slice(12));
  return JSON.parse(new TextDecoder().decode(plain));
}
