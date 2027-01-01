// Oyunun dosyalarını cihazda saklar: ikinci açılış internetsiz de olur. yayin_hazirla.py doldurur.
const OZET = '5e9c597e260a', SURUM = 'kalkan-' + OZET, DOSYALAR = ['index.html', 'index.js', 'index.pck', 'ekler.pck', 'index.icon.png', 'manifest.webmanifest', 'motor0.wasm', 'motor1.wasm', 'index.audio.position.worklet.js', 'index.audio.worklet.js'];
let eski = false;      // Ağdan yeni sürümün sayfası geldi: öteki dosyalar da ağdan alınır, iki sürüm karışmaz.
self.addEventListener('install', e => e.waitUntil((async () => {
	const k = await caches.open(SURUM);
	await k.addAll(DOSYALAR);
	await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
	for (const ad of await caches.keys()) if (ad.startsWith('kalkan-') && ad !== SURUM) await caches.delete(ad);
	await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
	const u = new URL(e.request.url), kok = new URL('./', self.location).pathname;
	if (e.request.method !== 'GET' || u.origin !== self.location.origin || !u.pathname.startsWith(kok)) return;
	const ad = u.pathname.slice(kok.length) || 'index.html';
	e.respondWith((async () => {
		const k = await caches.open(SURUM);
		// Sayfa önce ağdan: yeni sürüm varsa hemen gelir. Ağ yoksa saklanan açılır.
		if (ad === 'index.html') {
			try {
				const y = await fetch(e.request);
				if (y.ok) { eski = !(await y.clone().text()).includes(`content="${OZET}"`); return y; }
			} catch {}
			eski = false;
			return await k.match('index.html') || Response.error();
		}
		const s = !eski && await k.match(ad);
		if (s) return s;
		const y = await fetch(e.request);
		if (y.ok && ad.startsWith('ses/')) k.put(ad, y.clone());      // Ezgi bir kez çalındıysa internetsiz de çalar.
		return y;
	})());
});
