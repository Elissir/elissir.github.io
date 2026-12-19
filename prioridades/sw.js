// "Prioridades" pasó a ser Code Tasks (/code-tasks/). Este service worker reemplaza al viejo
// en los navegadores que tenían instalada la app anterior: se da de baja solo, borra su
// contador del ícono y lleva las ventanas abiertas a la dirección nueva.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    if ('clearAppBadge' in navigator) await navigator.clearAppBadge().catch(() => {});
    for (const k of await caches.keys()) await caches.delete(k);
    await self.registration.unregister();
    for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate('/code-tasks/');
  })());
});
