/* Retire only the old Mihrap notification worker. Browser study data is untouched. */
self.addEventListener('install', (event) => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', (event) => event.waitUntil((async () => {
  try {
    const subscription = await self.registration.pushManager?.getSubscription();
    await subscription?.unsubscribe();
  } catch {
    // Push is unavailable in some browser contexts. There is no notification
    // handler in this worker, regardless of whether subscription removal works.
  }
})()));
