// Service worker: guarda o app para funcionar offline.
// O build troca 67dde7533f99 por um hash do conteúdo; cada versão tem o seu cache.
// Versão nova é instalada em segundo plano e só passa a valer quando o app é
// aberto de novo (sem skipWaiting): uma lista em preparo nunca some por atualização.
const CACHE = "exame-67dde7533f99";
const ARQUIVOS = ["./", "index.html", "manifest.webmanifest",
  "icone-192.png", "icone-512.png", "icone-mascaravel.png", "icone-apple.png"];

self.addEventListener("install", (ev) => {
  ev.waitUntil(guardar());
});

// "reload" pula o cache do navegador: o GitHub Pages deixa guardar por 10 minutos, e a página velha
// entraria aqui com o nome da nova. Se mesmo assim vier outra versão, a instalação falha e fica para depois.
async function guardar() {
  // cada corpo é lido logo: são 7 arquivos para 6 conexões, e um corpo parado seguraria a sétima para sempre
  const corpos = await Promise.all(ARQUIVOS.map(async (a) => {
    const r = await fetch(new Request(a, { cache: "reload" }));
    if (!r.ok) throw new Error("faltou " + a);
    return [await r.blob(), r.headers.get("content-type")];
  }));
  for (const [b] of corpos.slice(0, 2)) if (!(await b.text()).includes("67dde7533f99")) throw new Error("a página ainda é de outra versão");
  const c = await caches.open(CACHE);
  await Promise.all(corpos.map(([b, tipo], i) => c.put(ARQUIVOS[i], new Response(b, { headers: { "content-type": tipo } }))));
}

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
