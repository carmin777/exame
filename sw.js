// Service worker: guarda o app para funcionar offline.
// O build troca 67271ed8c87b por um hash do conteúdo; cada versão tem o seu cache.
// Versão nova é instalada em segundo plano e só passa a valer quando o app é
// aberto de novo (sem skipWaiting): uma lista em preparo nunca some por atualização.
const CACHE = "exame-67271ed8c87b";
const ARQUIVOS = ["./", "index.html", "manifest.webmanifest",
  "icone-192.png", "icone-512.png", "icone-mascaravel.png", "icone-apple.png"];

self.addEventListener("install", (ev) => {
  ev.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS)));
});

self.addEventListener("activate", (ev) => {
  ev.waitUntil(caches.keys().then((ks) =>
    Promise.all(ks.filter((k) => k.startsWith("exame-") && k !== CACHE).map((k) => caches.delete(k)))));
});

// o app pede para ativar já (só quando não há nada marcado na sessão)
self.addEventListener("message", (ev) => { if (ev.data === "ativar") self.skipWaiting(); });

// Primeiro o cache (funciona offline); a rede só para o que não estiver nele.
self.addEventListener("fetch", (ev) => {
  const req = ev.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  ev.respondWith(caches.match(req, { ignoreSearch: true }).then((r) => r || fetch(req)));
});
