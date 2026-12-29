// Look for a newer version while the loading screen is showing. Never blocks play if anything fails.
const sw = navigator.serviceWorker;
const hadController = !!sw?.controller; // false on the very first visit, when there is nothing to update
let swapped = false;
sw?.addEventListener('controllerchange', () => { swapped = true; });

const within = (ms, promise) => Promise.race([promise, new Promise((_, no) => setTimeout(() => no(new Error('timed out')), ms))]);
const finished = worker => new Promise(done => {
  const check = () => { if (worker.state === 'activated' || worker.state === 'redundant') done(worker.state); };
  worker.addEventListener('statechange', check);
  check();
});
// stops a reload loop if something keeps reporting a new version
const reloadedJustNow = () => { try { return Date.now() - sessionStorage.getItem('ew_updated') < 60000; } catch { return false; } };
function restart() {
  try { sessionStorage.setItem('ew_updated', Date.now()); } catch { /* private mode */ }
  location.reload();
  return true;
}

// Resolves true when the page is about to reload into the new version
export async function checkForUpdate(onDownload) {
  if (!sw || !hadController || !navigator.onLine || reloadedJustNow()) return false;
  try {
    const registration = await within(3000, sw.getRegistration());
    if (!registration) return false;
    await within(6000, registration.update());
    const next = registration.installing || registration.waiting;
    if (!next) return swapped ? restart() : false;
    onDownload();
    registration.waiting?.postMessage({ type: 'SKIP_WAITING' });
    // on a slow connection give up and play; the download carries on for next time
    return (await within(90000, finished(next))) === 'activated' ? restart() : false;
  } catch (err) {
    console.warn('Update check skipped', err);
    return false;
  }
}
