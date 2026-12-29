// How two phones reach each other.
// STUN tells a phone its public address. A TURN relay carries the data when the phones cannot connect directly.
// The relay account is set in public/relay.json, so it can be changed without touching the code.
const STUN = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }];
const get = async url => (await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout?.(6000) })).json();

export async function peerOptions() {
  try {
    const set = await get('./relay.json');
    let relays = set.iceServers;
    if (!relays?.length && set.meteredApp && set.apiKey)
      relays = await get(`https://${set.meteredApp.trim()}.metered.live/api/v1/turn/credentials?apiKey=${encodeURIComponent(set.apiKey.trim())}`);
    if (Array.isArray(relays) && relays.length)
      return { relay: true, options: { config: { iceServers: [...STUN, ...relays], sdpSemantics: 'unified-plan' } } };
  } catch {}
  return { relay: false, options: { config: { iceServers: STUN, sdpSemantics: 'unified-plan' } } };
}
