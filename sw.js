const F=['./','index.html','app.js','zxing.js','manifest.json'];
self.addEventListener('install',e=>e.waitUntil(caches.open('nl2').then(c=>c.addAll(F))));
self.addEventListener('fetch',e=>{if(e.request.method=='GET'&&new URL(e.request.url).origin==location.origin)e.respondWith(fetch(e.request).catch(()=>caches.match(e.request)))});
