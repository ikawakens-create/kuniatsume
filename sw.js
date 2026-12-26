// くにあつめ の サービスワーカー：一度ひらけば 電波がなくても あそべるように する
const VERSION = '39e3c303a3';
const CACHE = 'kuniatsume-' + VERSION;
const ART = 'kuniatsume-art'; // 景品の絵。ゲームが 新しくなっても 消さない
const FILES = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('kuniatsume-') && k !== CACHE && k !== ART).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // ページは ネットを先に見て、つながらなければ 保存しておいた版を出す
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); return res; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  // そのほか（アイコンなど）は 保存しておいた版を先に出す
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => { if (res.ok) { const copy = res.clone(); caches.open(new URL(req.url).pathname.includes('/items/') ? ART : CACHE).then(c => c.put(req, copy)); } return res; })));
});
