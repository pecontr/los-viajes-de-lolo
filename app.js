// Los viajes de Lolo — web estática sin servidor ni base de datos.
// Rutas por hash: #/  #/viajes  #/viaje/<slug>  #/fotos  #/sobre  #/admin

var LS_KEY = "lolo_custom_trips";
var ADMIN_PASSWORD = "lolo2026"; // demo local: esto es un HTML estático, sin seguridad real

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
function slugify(s) {
  return String(s || "viaje")
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "").slice(0, 80) || "viaje";
}
function fmtDate(iso) {
  if (!iso) return "";
  var d = new Date(iso + "T12:00:00");
  return isNaN(d) ? iso : d.toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });
}
function fmtMonth(iso) {
  if (!iso) return "";
  var d = new Date(iso + "T12:00:00");
  return isNaN(d) ? iso : d.toLocaleDateString("es-ES", { month: "short", year: "numeric" });
}
function tripDays(t) {
  if (!t.startDate) return null;
  if (!t.endDate) return 1;
  var ms = new Date(t.endDate) - new Date(t.startDate);
  return isNaN(ms) ? null : Math.max(1, Math.round(ms / 86400000) + 1);
}

/* ── Datos: semilla (data.js) + lo creado en el panel (localStorage) ── */
function getCustom() {
  try {
    var v = JSON.parse(localStorage.getItem(LS_KEY) || "[]");
    return Array.isArray(v) ? v : [];
  } catch (e) { return []; }
}
function saveCustom(arr) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(arr));
    return true;
  } catch (e) {
    alert("No se pudo guardar: el navegador está lleno (las fotos pesan). Prueba con menos fotos o más pequeñas.");
    return false;
  }
}
function allTrips() {
  var seed = window.LOLO_SEED || [];
  var custom = getCustom();
  var bySlug = {};
  seed.forEach(function (t) { bySlug[t.slug] = t; });
  custom.forEach(function (t) { bySlug[t.slug] = t; });
  return seed.map(function (t) { return bySlug[t.slug]; })
    .concat(custom.filter(function (t) { return !seed.some(function (s) { return s.slug === t.slug; }); }));
}
function seedSlugs() {
  return (window.LOLO_SEED || []).map(function (t) { return t.slug; });
}
function isSeedTrip(t) { return seedSlugs().indexOf(t.slug) !== -1; }
function pubTrips() {
  return allTrips().filter(function (t) { return t.status !== "draft"; });
}
function isAuthed() { return sessionStorage.getItem("lolo_admin") === "1"; }

/* ── Piezas de HTML ── */
function tagsHtml(t) {
  return (t.tags || []).slice(0, 4).map(function (tag) {
    return '<a class="tag" href="#/viajes?tag=' + encodeURIComponent(tag) + '">#' + esc(tag) + "</a>";
  }).join("");
}
function cardHtml(t) {
  var days = tripDays(t);
  return (
    '<article class="card">' +
      '<a class="pic" href="#/viaje/' + esc(t.slug) + '">' +
        '<img loading="lazy" src="' + esc(t.cover) + '" alt="' + esc((t.photos && t.photos[0] && t.photos[0].alt) || t.title) + '">' +
        '<span class="where">📍 ' + esc(t.country) + (t.region ? " · " + esc(t.region) : "") + "</span>" +
        (t.featured ? '<span class="badge-feat">★ Destacado</span>' : "") +
      "</a>" +
      '<div class="card-body">' +
        '<p class="meta"><span>🗓 ' + esc(fmtMonth(t.startDate)) + (days ? " · " + days + " días" : "") + "</span>" +
        "<span>📷 " + ((t.photos || []).length) + " fotos</span>" +
        (t.continent ? '<span class="pill">' + esc(t.continent) + "</span>" : "") + "</p>" +
        '<h3><a href="#/viaje/' + esc(t.slug) + '">' + esc(t.title) + "</a></h3>" +
        "<p>" + esc(t.excerpt) + "</p>" +
        '<div class="tags">' + tagsHtml(t) + "</div>" +
      "</div>" +
    "</article>"
  );
}
function storyHtml(md) {
  return String(md || "").split(/\n\n+/).map(function (block) {
    var b = block.trim();
    if (!b) return "";
    var safe = esc(b).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    if (safe.indexOf("## ") === 0) return "<h2>" + safe.slice(3) + "</h2>";
    if (safe.indexOf("&gt; ") === 0) return "<blockquote>" + safe.replace(/^&gt; ?/gm, " ") + "</blockquote>";
    if (safe.indexOf("- ") === 0) {
      return "<ul>" + safe.split("\n").map(function (l) { return "<li>" + l.replace(/^- /, "") + "</li>"; }).join("") + "</ul>";
    }
    return "<p>" + safe.replace(/\n/g, " ") + "</p>";
  }).join("");
}
var currentGallery = [];
function galleryHtml(items) {
  currentGallery = items;
  return '<div class="gallery">' + items.map(function (it, i) {
    return (
      '<button type="button" data-photo="' + i + '" aria-label="Abrir foto: ' + esc(it.caption || it.alt) + '">' +
        '<img loading="lazy" src="' + esc(it.src) + '" alt="' + esc(it.alt || it.caption) + '">' +
        '<span class="cap">' + esc(it.caption || it.alt) + (it.label ? "<br>" + esc(it.label) : "") + "</span>" +
      "</button>"
    );
  }).join("") + "</div>";
}

/* ── Vistas ── */
function homeView() {
  var trips = pubTrips();
  var featured = trips.filter(function (t) { return t.featured; });
  var latest = trips.slice().sort(function (a, b) { return (b.startDate || "").localeCompare(a.startDate || ""); }).slice(0, 6);
  var hero = featured[0] || trips[0];
  var countries = {}; trips.forEach(function (t) { countries[t.country] = 1; });
  var continents = {}; trips.forEach(function (t) { continents[t.continent] = 1; });
  var photoCount = trips.reduce(function (m, t) { return m + (t.photos || []).length; }, 0);
  var places = trips.filter(function (t) { return t.lat != null; }).map(function (t) {
    return '<a class="place" href="#/viaje/' + esc(t.slug) + '"><span class="dot"></span>' + esc(t.country) + " — " + esc(t.title) + "</a>";
  }).join("");

  return (
    (hero ? '<section class="hero"><img class="bg" src="' + esc(hero.cover) + '" alt="' + esc(hero.title) + '"><div class="shade"></div>' +
      '<div class="hero-in"><span class="eyebrow">El blog de Manolo, viajero</span>' +
      "<h1>Los viajes de Lolo</h1>" +
      '<p class="lead">Historias que me va encontrando el camino: amaneceres en Kioto, auroras en Lofoten, tacos en CDMX y viento patagónico. Todo contado tal y como lo viví, con las fotos de cada día.</p>' +
      '<div class="btn-row"><a class="btn" href="#/viajes">Explorar los viajes →</a><a class="btn ghost" href="#/sobre">Conocer a Lolo</a></div>' +
      '<dl class="hero-stats">' +
        "<div><dt>Viajes contados</dt><dd>" + trips.length + "</dd></div>" +
        "<div><dt>Países</dt><dd>" + Object.keys(countries).length + "</dd></div>" +
        "<div><dt>Continentes</dt><dd>" + Object.keys(continents).length + "</dd></div>" +
        "<div><dt>Fotos en la mochila</dt><dd>" + photoCount + "</dd></div>" +
      "</dl></div></section>" : "") +

    (featured.length ? '<section class="block"><div class="section-head"><div><p class="kicker">Imprescindibles</p><h2 class="title">Viajes destacados</h2></div><a class="more-link" href="#/viajes">Ver todos →</a></div><div class="grid cols-2">' + featured.map(cardHtml).join("") + "</div></section>" : "") +

    (places ? '<section class="block"><p class="kicker">Por dónde ando</p><h2 class="title">Los lugares de Lolo</h2><p class="sub">Cada sitio es una historia publicada. Toca uno y salta directamente al viaje.</p><div class="place-list">' + places + "</div></section>" : "") +

    '<section class="block"><div class="section-head"><div><p class="kicker">Recién llegados</p><h2 class="title">Últimos viajes</h2></div><a class="more-link" href="#/viajes">Todos los viajes →</a></div><div class="grid cols-3">' + latest.map(cardHtml).join("") + "</div></section>" +

    '<section class="block"><p class="kicker">Manifiesto viajero</p><h2 class="title">Así viaja Lolo</h2><div class="grid cols-3">' +
      '<div class="panel" style="margin-top:0"><h3>📝 Historias primero</h3><p>Cada viaje se cuenta como una historia: qué pasó, a quién conocí y qué me llevé. Los datos útiles vienen después, en las notas del final.</p></div>' +
      '<div class="panel" style="margin-top:0"><h3>📷 Fotos con pie y memoria</h3><p>Ninguna foto va sola: lleva su pie explicando el momento. Y en el panel puedo añadir álbumes nuevos en minutos, recién llegado a casa.</p></div>' +
      '<div class="panel" style="margin-top:0"><h3>🧭 Sin prisa, con mapa</h3><p>Madrugo para ver los sitios vacíos, camino sin GPS en los cascos antiguos y anoto en la libreta lo que la cámara no sabe contar.</p></div>' +
    "</div></section>"
  );
}

function tripsView(params) {
  var q = (params.get("q") || "").toLowerCase();
  var continent = params.get("continente") || "";
  var tag = params.get("tag") || "";
  var all = pubTrips();
  var results = all.filter(function (t) {
    if (continent && t.continent !== continent) return false;
    if (tag && (t.tags || []).indexOf(tag) === -1) return false;
    if (q) {
      var hay = [t.title, t.country, t.region, t.excerpt, (t.tags || []).join(" ")].join(" ").toLowerCase();
      if (hay.indexOf(q) === -1) return false;
    }
    return true;
  });
  var continents = [].filter.call(all.map(function (t) { return t.continent; }), function (v, i, a) { return v && a.indexOf(v) === i; });
  var tags = [];
  all.forEach(function (t) { (t.tags || []).forEach(function (x) { if (tags.indexOf(x) === -1) tags.push(x); }); });

  var html =
    '<div class="page-pad"><p class="kicker">El archivo</p><h1 style="font-family:var(--serif);font-size:44px;margin:6px 0 10px">Todos los viajes</h1>' +
    '<p class="sub">Busca por país, ciudad o palabra —«aurora», «tacos», «sakura»— o filtra por continente y etiquetas. Cada tarjeta abre la historia completa con su álbum.</p>' +
    '<div class="filters"><form id="filterForm">' +
      '<input type="search" id="f-q" placeholder="Buscar país, ciudad o palabra…" value="' + esc(params.get("q") || "") + '">' +
      '<select id="f-continent" aria-label="Continente"><option value="">Todos los continentes</option>' +
      continents.map(function (c) { return '<option value="' + esc(c) + '"' + (c === continent ? " selected" : "") + ">" + esc(c) + "</option>"; }).join("") +
      "</select>" +
      '<button class="btn" type="submit">Buscar</button></form>' +
      '<div class="tags"><span style="font-size:11px;font-weight:700;color:var(--muted)">ETIQUETAS:</span>' +
      tags.slice(0, 14).map(function (x) { return '<a class="tag' + (x === tag ? " on" : "") + '" href="#/viajes?tag=' + encodeURIComponent(x) + '">#' + esc(x) + "</a>"; }).join("") +
      ((q || continent || tag) ? ' <a href="#/viajes" style="font-size:12px;font-weight:700">Limpiar filtros</a>' : "") +
      "</div></div>" +
    '<p style="color:var(--muted);font-size:14px;margin-top:26px">' + results.length + (results.length === 1 ? " viaje encontrado" : " viajes encontrados") + (q ? ' para «<strong style="color:var(--ink)">' + esc(params.get("q")) + "</strong>»" : "") + "</p>";

  if (results.length) {
    html += '<div class="grid cols-3">' + results.map(cardHtml).join("") + "</div>";
  } else {
    html += '<div class="empty"><p style="font-size:34px;margin:0">🔍</p><h2 style="font-family:var(--serif)">Nada por aquí… todavía</h2><p>No hay viajes que coincidan con esa búsqueda.</p><a class="btn" href="#/viajes">Ver todos los viajes</a></div>';
  }
  return html + "</div>";
}

function detailView(slug, params) {
  var preview = params.get("preview") === "1" && isAuthed();
  var t = allTrips().filter(function (x) { return x.slug === slug; })[0];
  if (!t || (t.status === "draft" && !preview)) {
    return '<div class="page-pad empty"><h2 style="font-family:var(--serif)">Este viaje aún no existe (o sigue en borrador)</h2><p><a class="btn" href="#/viajes">Ver los viajes publicados</a></p></div>';
  }
  var days = tripDays(t);
  var facts = [
    ["Fechas", fmtDate(t.startDate) + (t.endDate && t.endDate !== t.startDate ? " → " + fmtDate(t.endDate) : "")],
    days ? ["Duración", days + (days === 1 ? " día" : " días")] : null,
    t.continent ? ["Continente", t.continent] : null,
    t.travelStyle ? ["Estilo", t.travelStyle] : null,
    t.budgetEur ? ["Presupuesto total", Number(t.budgetEur).toLocaleString("es-ES") + " €"] : null,
    ["Fotos del álbum", String((t.photos || []).length)]
  ].filter(Boolean);

  var related = pubTrips().filter(function (x) { return x.slug !== t.slug; })
    .map(function (x) {
      var score = (x.continent && x.continent === t.continent ? 2 : 0) +
        (x.tags || []).filter(function (tag) { return (t.tags || []).indexOf(tag) !== -1; }).length;
      return { x: x, score: score };
    })
    .sort(function (a, b) { return b.score - a.score; })
    .slice(0, 3).map(function (r) { return r.x; });

  var html =
    '<section class="detail-hero"><img class="bg" src="' + esc(t.cover) + '" alt="' + esc(t.title) + '"><div class="shade"></div>' +
      '<div class="in"><a class="back-link" href="#/viajes">← Todos los viajes</a>' +
      '<p style="margin:18px 0 0"><span class="badge" style="background:var(--clay);color:#fff">📍 ' + esc(t.country) + (t.region ? " · " + esc(t.region) : "") + "</span>" +
      (t.status === "draft" ? ' <span class="badge draft">Borrador</span>' : "") + "</p>" +
      "<h1>" + esc(t.title) + "</h1><p>" + esc(t.excerpt) + "</p></div></section>" +
    '<div class="facts">' + facts.map(function (f) { return '<div class="fact"><strong>' + esc(f[0]) + "</strong><span>" + esc(f[1]) + "</span></div>"; }).join("") + "</div>" +
    '<div class="detail-layout"><div><h2 style="font-family:var(--serif);font-size:30px;margin:0">La historia</h2>' +
      '<div class="article" style="margin-top:14px">' + storyHtml(t.story) + "</div>" +
      (t.tips ? '<div class="tips-box"><h3>💡 Notas de Lolo para tu viaje</h3><p style="margin:0">' + esc(t.tips) + "</p></div>" : "") +
      '<div class="share-row"><span class="lbl">Compartir:</span>' +
        '<a class="chip-btn green" target="_blank" rel="noreferrer" href="https://wa.me/?text=' + encodeURIComponent("Los viajes de Lolo — " + t.title + ": " + location.href.split("#")[0] + "#/viaje/" + t.slug) + '">WhatsApp</a>' +
        '<a class="chip-btn dark" target="_blank" rel="noreferrer" href="https://twitter.com/intent/tweet?text=' + encodeURIComponent(t.title) + '">X / Twitter</a>' +
        (t.lat != null && t.lng != null ? '<a class="chip-btn" target="_blank" rel="noreferrer" href="https://www.google.com/maps/search/?api=1&query=' + t.lat + "," + t.lng + '">📍 Ver en el mapa</a>' : "") +
      "</div></div>" +
      "<aside>" +
        ((t.highlights && t.highlights.length) ? '<div class="moments"><h3>✨ Momentos que no olvido</h3><ul style="margin:0;padding-left:20px">' + t.highlights.map(function (h) { return "<li>" + esc(h) + "</li>"; }).join("") + "</ul></div>" : "") +
        ((t.tags && t.tags.length) ? '<div class="moments" style="margin-top:18px"><h3>Etiquetas</h3><div class="tags">' + t.tags.map(function (tag) { return '<a class="tag" href="#/viajes?tag=' + encodeURIComponent(tag) + '">#' + esc(tag) + "</a>"; }).join("") + "</div></div>" : "") +
        '<div class="moments" style="margin-top:18px;background:var(--ink);color:#fff;border-color:var(--ink)"><h3>¿Quién cuenta esto?</h3><p style="color:rgba(255,255,255,.85);font-size:14px">Soy <strong>Manolo</strong> —para los amigos, Lolo—. Viajo, hago fotos y luego lo cuento aquí.</p><a href="#/sobre" style="color:#f0a08a;font-weight:700">Conocer a Lolo →</a></div>' +
      "</aside></div>" +
    '<section class="block"><p class="kicker">El álbum</p><h2 class="title">📷 Fotos del viaje <span style="font-size:18px;color:var(--muted)">(' + ((t.photos || []).length) + ")</span></h2>" +
      ((t.photos || []).length ? galleryHtml(t.photos) : '<div class="empty"><p>Todavía no hay fotos en este viaje.</p></div>') +
    "</section>" +
    (related.length ? '<section class="block"><h2 class="title">Viajes que te pueden gustar</h2><div class="grid cols-3">' + related.map(cardHtml).join("") + "</div></section>" : "");
  return html;
}

function photosView() {
  var trips = pubTrips();
  var items = [];
  trips.forEach(function (t) {
    (t.photos || []).forEach(function (p) {
      items.push({ src: p.src, caption: p.caption || p.alt || "", alt: p.alt || p.caption || "", label: t.country + " — " + t.title });
    });
  });
  return (
    '<div class="page-pad"><p class="kicker">La mochila fotográfica</p><h1 style="font-family:var(--serif);font-size:44px;margin:6px 0 10px">Todas las fotos</h1>' +
    '<p class="sub">' + items.length + " imágenes de todos los viajes publicados. Haz clic en cualquiera para verla en grande con su pie.</p>" +
    galleryHtml(items) + "</div>"
  );
}

function aboutView() {
  var trips = pubTrips().slice().sort(function (a, b) { return (a.startDate || "").localeCompare(b.startDate || ""); });
  var photoCount = pubTrips().reduce(function (m, t) { return m + (t.photos || []).length; }, 0);
  var timeline = trips.map(function (t) {
    return '<a href="#/viaje/' + esc(t.slug) + '"><img loading="lazy" src="' + esc(t.cover) + '" alt=""><span><small>' + esc(fmtMonth(t.startDate)) + " · " + esc(t.country) + "</small><strong>" + esc(t.title) + "</strong></span></a>";
  }).join("");
  var mine = [
    { src: "assets/img/lolo/aeropuerto.jpg", caption: "Esperando el vuelo con la maleta entre los pies: el ritual de siempre", alt: "Hombre esperando en un aeropuerto con una maleta" },
    { src: "assets/img/lolo/furgoneta.jpg", caption: "Roadtrip por carretera secundaria: la furgoneta sabe el camino", alt: "Furgoneta amarilla en una carretera entre rocas rojas" },
    { src: "assets/img/lolo/nubes.jpg", caption: "Ventana 23A, sobre las nubes: donde empiezan todas las historias", alt: "Vista desde la ventanilla de un avión sobre las nubes al atardecer" }
  ];
  return (
    '<div class="page-pad"><p class="kicker">Detrás de la mochila</p><h1 style="font-family:var(--serif);font-size:44px;margin:6px 0">Hola, soy Lolo</h1>' +
    '<div class="about-grid">' +
      '<div class="about-photo"><img src="assets/img/lolo/retrato.jpg" alt="Lolo de espaldas con su mochila roja junto a un lago de montaña"><p>«La mochila pesa menos si la historia merece la pena.»</p></div>' +
      "<div>" +
        "<p>Me llamo <strong>Manolo</strong>, pero en cuanto cojo la mochila dejo de ser Manolo y paso a ser <strong>Lolo</strong>. Este blog nace de una libreta de papel chaquetera y de la terquedad de contar cada viaje como se lo contaría a un amigo: sin prisa, con nombres, con olores y con las fotos de verdad.</p>" +
        "<p>Viajo madrugando para fotografiar los sitios vacíos, regateando en los zocos, comiendo en los puestos con más cola y durmiendo donde quepa la tienda. Luego vuelvo a casa, revelo las fotos y escribo la historia aquí, en <em>Los viajes de Lolo</em>.</p>" +
        "<p>Si estás leyendo esto, probablemente también te pica el gusanillo. Bienvenido: ponte cómodo, el álbum está abierto y el próximo destino aún está por decidir.</p>" +
        '<div class="grid cols-3" style="margin-top:20px">' +
          '<div class="panel" style="margin-top:0;text-align:center"><strong style="font-family:var(--serif);font-size:30px;color:var(--clay)">' + trips.length + '</strong><br><small style="color:var(--muted);font-weight:700">VIAJES</small></div>' +
          '<div class="panel" style="margin-top:0;text-align:center"><strong style="font-family:var(--serif);font-size:30px;color:var(--clay)">' + new Set(trips.map(function (t) { return t.country; })).size + '</strong><br><small style="color:var(--muted);font-weight:700">PAÍSES</small></div>' +
          '<div class="panel" style="margin-top:0;text-align:center"><strong style="font-family:var(--serif);font-size:30px;color:var(--clay)">' + photoCount + '</strong><br><small style="color:var(--muted);font-weight:700">FOTOS</small></div>' +
        "</div>" +
      "</div>" +
    "</div>" +
    '<section class="block"><h2 class="title">El cuaderno, por orden</h2><div class="timeline">' + timeline + "</div></section>" +
    '<section class="block"><h2 class="title">Lolo en ruta</h2>' + galleryHtml(mine) + "</section></div>"
  );
}

/* ── Admin (local, en el navegador) ── */
var pendingPhotos = [];
var editingSlug = null;

function adminView() {
  if (!isAuthed()) {
    return (
      '<div class="page-pad" style="max-width:440px;margin:0 auto"><div class="panel"><h2>🧭 Hola, Lolo</h2>' +
      "<p>Este es tu panel: desde aquí añades viajes nuevos y subes las fotos del álbum. Todo se guarda en este navegador (modo sencillo, sin servidor).</p>" +
      '<p id="loginErr" class="alert-err" hidden>Contraseña incorrecta.</p>' +
      '<form id="loginForm" class="field"><label for="loginPass">Contraseña de autor</label>' +
      '<input id="loginPass" type="password" required placeholder="••••••••" autocomplete="current-password">' +
      '<button class="btn" type="submit" style="margin-top:14px;width:100%">Entrar a mi panel</button></form>' +
      '<p class="note" style="margin-top:16px"><strong>Demo:</strong> la contraseña es <code>lolo2026</code>. Al ser una web estática no hay seguridad real: cualquiera que sepa la contraseña entra, pero tus cambios solo se guardan en tu navegador.</p>' +
      "</div></div>"
    );
  }

  var all = allTrips();
  var custom = getCustom();
  var listItems = all.map(function (t) {
    var isCustom = !isSeedTrip(t);
    var badge = t.status === "draft" ? '<span class="badge draft">Borrador</span>' : '<span class="badge">Publicado</span>';
    var buttons = isCustom
      ? '<button type="button" class="small-btn" data-edit="' + esc(t.slug) + '">Editar</button>' +
        '<button type="button" class="small-btn danger" data-del="' + esc(t.slug) + '">Borrar</button>'
      : '<span style="font-size:12px;color:var(--muted)">de ejemplo (se edita en data.js)</span>';
    return "<li><span class=\"grow\"><strong>" + esc(t.title) + "</strong> " + badge + '<br><small style="color:var(--muted)">' + esc(t.country || "Sin país") + " · " + ((t.photos || []).length) + " fotos · " + (isCustom ? "creado en el panel" : "incluido en data.js") + "</small></span>" + buttons + "</li>";
  }).join("") || "<li>Sin viajes todavía.</li>";

  return (
    '<div class="page-pad"><p class="kicker">Panel de autor</p><h1 style="font-family:var(--serif);font-size:40px;margin:6px 0">Mis viajes, Lolo</h1>' +
    '<p class="sub">Modo sencillo: lo que guardes aquí se queda en <strong>este navegador</strong>. Para publicar un viaje en la web real, exporta el JSON y pégalo en <code>data.js</code> (o en el repositorio), como explica el README.</p>' +
    '<div class="btn-row-gap"><button type="button" class="small-btn" id="btnLogout">Salir del panel</button></div>' +

    '<form id="tripForm" class="panel"><h2 id="formTitle">Contar un viaje nuevo</h2>' +
      '<p id="formMsg"></p>' +
      '<div class="form-grid cols2">' +
        '<div class="field span2"><label for="f-title">Título *</label><input id="f-title" required placeholder="Ej.: Japón en primavera: templos, sakura y neones"></div>' +
        '<div class="field"><label for="f-country">País</label><input id="f-country" placeholder="Ej.: Japón"></div>' +
        '<div class="field"><label for="f-region">Región / ciudades</label><input id="f-region" placeholder="Ej.: Kioto y Tokio"></div>' +
        '<div class="field"><label for="f-continent">Continente</label><select id="f-continent"><option value="">Sin especificar</option><option>Europa</option><option>Asia</option><option>América</option><option>África</option><option>Oceanía</option><option>Otro</option></select></div>' +
        '<div class="field"><label for="f-style">Estilo de viaje</label><input id="f-style" placeholder="Ej.: Mochilero clásico"></div>' +
        '<div class="field"><label for="f-start">Fecha de inicio</label><input id="f-start" type="date"></div>' +
        '<div class="field"><label for="f-end">Fecha de fin</label><input id="f-end" type="date"></div>' +
        '<div class="field"><label for="f-budget">Presupuesto total (€)</label><input id="f-budget" type="number" min="0" step="any" placeholder="Ej.: 2450"></div>' +
        '<div class="field"><label for="f-tags">Etiquetas (separadas por comas)</label><input id="f-tags" placeholder="Naturaleza, Ciudades"></div>' +
        '<div class="field"><label for="f-lat">Latitud (para el mapa de enlaces)</label><input id="f-lat" type="number" step="any"></div>' +
        '<div class="field"><label for="f-lng">Longitud</label><input id="f-lng" type="number" step="any"></div>' +
        '<div class="field"><label for="f-status">Estado</label><select id="f-status"><option value="published">Publicado</option><option value="draft">Borrador</option></select></div>' +
        '<label style="display:flex;align-items:flex-end;gap:8px;font-weight:600;font-size:14px;padding-bottom:8px"><input id="f-featured" type="checkbox" style="width:18px;height:18px"> Marcar como destacado</label>' +
        '<div class="field span2"><label for="f-excerpt">Extracto (resumen corto)</label><textarea id="f-excerpt" rows="2" placeholder="Una o dos frases que den ganas de leer la historia…"></textarea></div>' +
        '<div class="field span2"><label for="f-story">La historia</label><textarea id="f-story" rows="10" placeholder="## El primer día\n\nCuéntalo como se lo contarías a un amigo…\n\n> Una frase para recordar"></textarea><p class="hint">Markdown sencillo: <code>##</code> capítulo, <code>**negrita**</code>, <code>-</code> lista y <code>&gt;</code> cita. Separa párrafos con una línea en blanco.</p></div>' +
        '<div class="field"><label for="f-highlights">Momentos que no olvido (uno por línea)</label><textarea id="f-highlights" rows="4"></textarea></div>' +
        '<div class="field"><label for="f-tips">Notas prácticas para otros viajeros</label><textarea id="f-tips" rows="4"></textarea></div>' +
        '<div class="field span2"><label for="f-cover">Foto de portada por URL (opcional)</label><input id="f-cover" placeholder="Déjalo vacío para usar la primera foto subida"><p class="hint">Si subes fotos, la primera será la portada salvo que pongas una URL aquí.</p></div>' +
        '<div class="field span2"><label for="f-photos">Fotos del álbum (puedes elegir varias)</label><input id="f-photos" type="file" accept="image/*" multiple><p class="hint">Se reducirán a máx. 1200 px para que quepan en el navegador. Pon el pie de foto de cada una debajo de su miniatura.</p><div id="thumbRow" class="thumb-row"></div></div>' +
      "</div>" +
      '<div class="btn-row-gap"><button class="btn" type="submit" id="btnSaveTrip">Guardar viaje</button><button class="small-btn" type="button" id="btnCancelEdit" hidden>Cancelar edición</button></div>' +
    "</form>" +

    '<section class="panel"><h2>Datos para publicar en la web real</h2>' +
      "<p>El botón de abajo descarga todos los viajes (ejemplos + los tuyos de este navegador) en JSON. Para hacerlo oficial: sustituye el contenido de <code>window.LOLO_SEED</code> en <code>data.js</code> por ese JSON y haz commit/push. Las fotos subidas en el panel viajan dentro del JSON como imágenes incrustadas (data URL), así que el fichero puede crecer: para pocos viajes vale perfectamente.</p>" +
      '<div class="btn-row-gap"><button type="button" class="btn" id="btnExport">⬇ Exportar datos (JSON)</button>' +
      '<label class="small-btn" style="cursor:pointer">⬆ Importar JSON<input id="importFile" type="file" accept="application/json,.json" hidden></label></div>' +
      '<p id="importMsg"></p>' +
    "</section>" +

    '<section class="panel"><h2>Todos los viajes (' + all.length + ')</h2><ul class="mini-list">' + listItems + "</ul>" +
    "<p class=\"note\">Los viajes creados en el panel (" + custom.length + ") se guardan solo en este navegador. Los de ejemplo vienen de <code>data.js</code>.</p></section>" +
    "</div>"
  );
}

/* ── Admin: lógica ── */
function downscale(file) {
  return new Promise(function (resolve, reject) {
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function () {
      var max = 1200;
      var w = img.width, h = img.height;
      if (Math.max(w, h) > max) {
        var r = max / Math.max(w, h);
        w = Math.round(w * r); h = Math.round(h * r);
      }
      var c = document.createElement("canvas");
      c.width = w; c.height = h;
      c.getContext("2d").drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = reject;
    img.src = url;
  });
}

function renderThumbs() {
  var row = document.getElementById("thumbRow");
  if (!row) return;
  row.innerHTML = pendingPhotos.map(function (p, i) {
    return "<figure><img src=\"" + esc(p.src) + "\" alt=\"\"><input class=\"thumb-caption\" data-idx=\"" + i + "\" value=\"" + esc(p.caption) + "\" placeholder=\"Pie de foto\" style=\"width:110px;margin-top:4px;border:1px solid var(--sand);border-radius:8px;padding:5px 7px;font-size:12px\"></figure>";
  }).join("");
}

function fillForm(t) {
  function set(id, v) { var el = document.getElementById(id); if (el) el.value = v == null ? "" : v; }
  set("f-title", t.title); set("f-country", t.country); set("f-region", t.region);
  set("f-continent", t.continent); set("f-style", t.travelStyle);
  set("f-start", t.startDate); set("f-end", t.endDate);
  set("f-budget", t.budgetEur); set("f-tags", (t.tags || []).join(", "));
  set("f-lat", t.lat); set("f-lng", t.lng); set("f-status", t.status);
  set("f-excerpt", t.excerpt); set("f-story", t.story);
  set("f-highlights", (t.highlights || []).join("\n")); set("f-tips", t.tips);
  set("f-cover", t.cover && t.cover.indexOf("data:") !== 0 && t.cover.indexOf("assets/") !== 0 ? t.cover : "");
  var feat = document.getElementById("f-featured"); if (feat) feat.checked = !!t.featured;
  pendingPhotos = (t.photos || []).map(function (p) { return { src: p.src, caption: p.caption || "" }; });
  renderThumbs();
  var ft = document.getElementById("formTitle"); if (ft) ft.textContent = "Editar: " + t.title;
  var cancel = document.getElementById("btnCancelEdit"); if (cancel) cancel.hidden = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function resetForm() {
  editingSlug = null;
  pendingPhotos = [];
  var form = document.getElementById("tripForm");
  if (form) form.reset();
  renderThumbs();
  var ft = document.getElementById("formTitle"); if (ft) ft.textContent = "Contar un viaje nuevo";
  var cancel = document.getElementById("btnCancelEdit"); if (cancel) cancel.hidden = true;
}

function bindAdmin() {
  var loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var pw = document.getElementById("loginPass").value;
      if (pw === ADMIN_PASSWORD) {
        sessionStorage.setItem("lolo_admin", "1");
        router();
      } else {
        document.getElementById("loginErr").hidden = false;
      }
    });
    return;
  }

  var logout = document.getElementById("btnLogout");
  if (logout) logout.addEventListener("click", function () {
    sessionStorage.removeItem("lolo_admin");
    resetForm();
    router();
  });

  var photosInput = document.getElementById("f-photos");
  if (photosInput) photosInput.addEventListener("change", function () {
    var files = Array.prototype.slice.call(photosInput.files || []);
    Promise.all(files.map(function (f) {
      return downscale(f).then(function (src) { return { src: src, caption: "" }; })
        .catch(function () { return null; });
    })).then(function (results) {
      results.filter(Boolean).forEach(function (p) { pendingPhotos.push(p); });
      renderThumbs();
    });
  });

  var cancel = document.getElementById("btnCancelEdit");
  if (cancel) cancel.addEventListener("click", resetForm);

  var form = document.getElementById("tripForm");
  if (form) form.addEventListener("submit", function (e) {
    e.preventDefault();
    function val(id) { var el = document.getElementById(id); return el ? el.value.trim() : ""; }
    function num(id) { var v = val(id); var n = Number(v.replace(",", ".")); return v && isFinite(n) ? n : null; }
    var msg = document.getElementById("formMsg");
    var title = val("f-title");
    if (!title) { msg.innerHTML = '<span class="alert-err">El título es obligatorio.</span>'; return; }

    document.querySelectorAll(".thumb-caption").forEach(function (inp) {
      var i = Number(inp.getAttribute("data-idx"));
      if (pendingPhotos[i]) pendingPhotos[i].caption = inp.value;
    });

    var coverUrl = val("f-cover");
    var photos = pendingPhotos.map(function (p) { return { src: p.src, caption: p.caption || "", alt: p.caption || title }; });
    var cover = coverUrl || (photos[0] && photos[0].src) || "assets/img/lolo/retrato.jpg";
    if (!photos.length && coverUrl) photos = [{ src: coverUrl, caption: "", alt: title }];

    var baseSlug = slugify(title);
    var slug = baseSlug;
    if (slug !== editingSlug) {
      var existing = allTrips().map(function (t) { return t.slug; });
      var n = 2;
      while (existing.indexOf(slug) !== -1 && slug !== editingSlug) { slug = baseSlug + "-" + (n++); }
    }

    var trip = {
      slug: slug,
      title: title,
      country: val("f-country"),
      region: val("f-region"),
      continent: val("f-continent"),
      lat: num("f-lat"),
      lng: num("f-lng"),
      startDate: val("f-start") || null,
      endDate: val("f-end") || null,
      budgetEur: num("f-budget"),
      travelStyle: val("f-style"),
      tags: val("f-tags").split(",").map(function (s) { return s.trim(); }).filter(Boolean),
      status: val("f-status") === "draft" ? "draft" : "published",
      featured: document.getElementById("f-featured").checked,
      excerpt: val("f-excerpt"),
      story: val("f-story"),
      highlights: val("f-highlights").split("\n").map(function (s) { return s.trim(); }).filter(Boolean),
      tips: val("f-tips"),
      cover: cover,
      photos: photos
    };

    var custom = getCustom();
    if (editingSlug) {
      custom = custom.map(function (t) { return t.slug === editingSlug ? trip : t; });
    } else {
      custom.push(trip);
    }
    if (saveCustom(custom)) {
      msg.innerHTML = '<span class="alert-ok">Guardado en este navegador. Ya aparece en el blog de esta visita.</span>';
      resetForm();
      setTimeout(router, 400);
    }
  });

  document.querySelectorAll("[data-edit]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var t = allTrips().filter(function (x) { return x.slug === btn.getAttribute("data-edit"); })[0];
      if (t) { editingSlug = t.slug; fillForm(t); }
    });
  });
  document.querySelectorAll("[data-del]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var slug = btn.getAttribute("data-del");
      if (!confirm("¿Seguro que quieres borrar este viaje de este navegador?")) return;
      saveCustom(getCustom().filter(function (t) { return t.slug !== slug; }));
      if (editingSlug === slug) resetForm();
      router();
    });
  });

  var exp = document.getElementById("btnExport");
  if (exp) exp.addEventListener("click", function () {
    var blob = new Blob(["window.LOLO_SEED = " + JSON.stringify(allTrips(), null, 2) + ";\n"], { type: "text/javascript" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "data.js";
    a.click();
    URL.revokeObjectURL(a.href);
  });

  var imp = document.getElementById("importFile");
  if (imp) imp.addEventListener("change", function () {
    var file = imp.files && imp.files[0];
    if (!file) return;
    file.text().then(function (text) {
      var msg = document.getElementById("importMsg");
      try {
        var cleaned = text.replace(/^\s*window\.LOLO_SEED\s*=\s*/, "").replace(/;\s*$/, "");
        var data = JSON.parse(cleaned);
        var trips = Array.isArray(data) ? data : data.trips;
        if (!Array.isArray(trips)) throw new Error("formato");
        var seeds = seedSlugs();
        saveCustom(trips.filter(function (t) { return seeds.indexOf(t.slug) === -1; }));
        msg.innerHTML = '<span class="alert-ok">Datos importados: ' + trips.length + " viajes en total.</span>";
        setTimeout(router, 500);
      } catch (err) {
        msg.innerHTML = '<span class="alert-err">No pude leer ese fichero. Usa el data.js exportado desde aquí.</span>';
      }
    });
  });
}

/* ── Lightbox ── */
var lbIndex = 0;
function openLb(i) {
  lbIndex = i;
  updateLb();
  document.getElementById("lightbox").hidden = false;
  document.body.style.overflow = "hidden";
}
function closeLb() {
  document.getElementById("lightbox").hidden = true;
  document.body.style.overflow = "";
}
function updateLb() {
  var it = currentGallery[lbIndex];
  if (!it) return;
  document.getElementById("lb-img").src = it.src;
  document.getElementById("lb-img").alt = it.alt || it.caption || "";
  document.getElementById("lb-cap").textContent = (it.caption || it.alt || "") + (it.label ? " — " + it.label : "");
  document.getElementById("lb-count").textContent = (lbIndex + 1) + " / " + currentGallery.length;
}
function stepLb(d) {
  lbIndex = (lbIndex + d + currentGallery.length) % currentGallery.length;
  updateLb();
}
document.addEventListener("click", function (e) {
  var btn = e.target.closest ? e.target.closest("[data-photo]") : null;
  if (btn) openLb(Number(btn.getAttribute("data-photo")));
});
document.querySelector(".lb-close").addEventListener("click", closeLb);
document.querySelector(".lb-prev").addEventListener("click", function () { stepLb(-1); });
document.querySelector(".lb-next").addEventListener("click", function () { stepLb(1); });
document.getElementById("lightbox").addEventListener("click", function (e) {
  if (e.target === this) closeLb();
});
document.addEventListener("keydown", function (e) {
  if (document.getElementById("lightbox").hidden) return;
  if (e.key === "Escape") closeLb();
  if (e.key === "ArrowRight") stepLb(1);
  if (e.key === "ArrowLeft") stepLb(-1);
});

/* ── Router ── */
function parseHash() {
  var raw = (location.hash || "#/").replace(/^#/, "");
  var parts = raw.split("?");
  var path = parts[0] || "/";
  var params = new URLSearchParams(parts[1] || "");
  var seg = path.split("/").filter(Boolean);
  return { seg: seg, params: params };
}

function router() {
  var parsed = parseHash();
  var seg = parsed.seg;
  var params = parsed.params;
  var app = document.getElementById("app");
  var html;
  document.title = "Los viajes de Lolo — Historias y fotos de Manolo";

  if (seg.length === 0) {
    html = homeView();
  } else if (seg[0] === "viajes") {
    html = tripsView(params);
    document.title = "Viajes · Los viajes de Lolo";
  } else if (seg[0] === "viaje" && seg[1]) {
    html = detailView(decodeURIComponent(seg[1]), params);
    var t = allTrips().filter(function (x) { return x.slug === decodeURIComponent(seg[1]); })[0];
    if (t) document.title = t.title + " · Los viajes de Lolo";
  } else if (seg[0] === "fotos") {
    html = photosView();
    document.title = "Galería de fotos · Los viajes de Lolo";
  } else if (seg[0] === "sobre") {
    html = aboutView();
    document.title = "Sobre Lolo · Los viajes de Lolo";
  } else if (seg[0] === "admin") {
    html = adminView();
    document.title = "Panel de Lolo · Los viajes de Lolo";
  } else {
    html = homeView();
  }

  app.innerHTML = html;
  window.scrollTo(0, 0);

  if (seg[0] === "viajes") {
    var ff = document.getElementById("filterForm");
    if (ff) ff.addEventListener("submit", function (e) {
      e.preventDefault();
      var q = document.getElementById("f-q").value.trim();
      var c = document.getElementById("f-continent").value;
      var qs = [];
      if (q) qs.push("q=" + encodeURIComponent(q));
      if (c) qs.push("continente=" + encodeURIComponent(c));
      location.hash = "#/viajes" + (qs.length ? "?" + qs.join("&") : "");
      if (qs.length === 0) router();
    });
    var sel = document.getElementById("f-continent");
    if (sel) sel.addEventListener("change", function () {
      document.getElementById("filterForm").requestSubmit();
    });
  }
  if (seg[0] === "admin") bindAdmin();
}

document.getElementById("year").textContent = new Date().getFullYear();
window.addEventListener("hashchange", router);
router();
