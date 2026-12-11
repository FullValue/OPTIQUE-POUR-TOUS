/* ==========================================================================
   Optique pour tous — Socle commun : layout, panier, recherche, essayage virtuel
   ========================================================================== */
(function () {
  const RC = window.RC;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  RC.$ = $; RC.$$ = $$;
  RC.euro = n => (Math.round(n * 100) / 100).toLocaleString("fr-FR", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + " €";
  RC.params = () => new URLSearchParams(location.search);
  RC.esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  RC.store = {
    get: (k, d) => { try { const v = localStorage.getItem("opt_" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: (k, v) => { try { localStorage.setItem("opt_" + k, JSON.stringify(v)); } catch (e) {} }
  };

  /* ---------------- Icônes ---------------- */
  const I = (d, extra = "") => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
  RC.icon = {
    search: I('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M20 20l-4.8-4.8"/>'),
    bag: I('<path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6.5a3 3 0 016 0V8"/>'),
    menu: I('<path d="M4 9h16M4 15h16"/>'),
    close: I('<path d="M5 5l14 14M19 5L5 19"/>', 'stroke-width="2.2"'),
    left: I('<path d="M15 5l-7 7 7 7"/>', 'stroke-width="2.2"'),
    right: I('<path d="M9 5l7 7-7 7"/>', 'stroke-width="2.2"'),
    pause: '<svg viewBox="0 0 12 12" aria-hidden="true"><rect x="2" y="1.5" width="2.6" height="9" rx="1" fill="currentColor"/><rect x="7.4" y="1.5" width="2.6" height="9" rx="1" fill="currentColor"/></svg>',
    play: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.6v8.8a.6.6 0 00.9.5l7-4.4a.6.6 0 000-1L3.9 1.1a.6.6 0 00-.9.5z" fill="currentColor"/></svg>',
    check: I('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 'stroke-width="2.6"'),
    star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z"/></svg>',
    pin: I('<path d="M12 21s-7-6.2-7-11.5A7 7 0 0112 2.5a7 7 0 017 7C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
    clock: I('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>'),
    eye: I('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    truck: I('<path d="M2.5 6.5h11v9h-11zM13.5 9.5h4l3 3v3h-7z"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>'),
    shield: I('<path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.3-7.5 9.5-4.3-1.2-7.5-4.9-7.5-9.5V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>'),
    sparkle: I('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>'),
    camera: I('<path d="M3 8.5A1.5 1.5 0 014.5 7h2.8l1.5-2.2h6.4L16.7 7h2.8A1.5 1.5 0 0121 8.5v9a1.5 1.5 0 01-1.5 1.5h-15A1.5 1.5 0 013 17.5z"/><circle cx="12" cy="12.8" r="3.6"/>'),
    upload: I('<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 15v3.5A1.5 1.5 0 005.5 20h13a1.5 1.5 0 001.5-1.5V15"/>'),
    file: I('<path d="M6 2.5h8l4.5 4.5v14.5H6z"/><path d="M14 2.5V7h4.5M9 12h6M9 15.5h6"/>'),
    glasses: I('<circle cx="6.5" cy="13.5" r="3.8"/><circle cx="17.5" cy="13.5" r="3.8"/><path d="M10.3 13.2c1-1 2.4-1 3.4 0M2.7 13l-.7-4M21.3 13l.7-4"/>'),
    store: I('<path d="M3.5 9.5L5 4h14l1.5 5.5"/><path d="M3.5 9.5a2.8 2.8 0 005.6 0 2.8 2.8 0 005.8 0 2.8 2.8 0 005.6 0"/><path d="M5 12v8h14v-8M10 20v-5h4v5"/>'),
    calendar: I('<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
    phone: I('<path d="M5 3.5h3.5l1.8 4.5-2.3 1.4a11 11 0 006.6 6.6l1.4-2.3 4.5 1.8V19a1.5 1.5 0 01-1.5 1.5C10.5 20.5 3.5 13.5 3.5 5A1.5 1.5 0 015 3.5z"/>'),
    gift: I('<rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8.5h14V12M12 8v12.5M12 8S10.5 3.5 8 4.2 7.5 8 12 8zm0 0s1.5-4.5 4-3.8S16.5 8 12 8z"/>'),
    bolt: I('<path d="M13 2.5L4.5 13.5H12l-1 8 8.5-11H12z"/>'),
    euro: I('<path d="M17.5 6.2A7 7 0 106 15.5M4 10h9M4 13.5h8"/>'),
    lens: I('<circle cx="12" cy="12" r="8.5"/><path d="M8 8.5a5 5 0 016-1.6"/>'),
    doc: I('<rect x="4.5" y="3" width="15" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>'),
    user: I('<circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5c1.2-4 4.2-5.8 7.5-5.8s6.3 1.8 7.5 5.8"/>'),
    refresh: I('<path d="M20 11a8 8 0 00-14.3-4.6L4 8.5M4 4v4.5h4.5M4 13a8 8 0 0014.3 4.6l1.7-2.1M20 20v-4.5h-4.5"/>'),
    globe: I('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>'),
    download: I('<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>'),
    instagram: I('<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".6" fill="currentColor"/>'),
    tiktok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.6 3c.3 2.3 1.6 3.8 3.9 4v3a7.4 7.4 0 01-3.9-1.2v6.3a5.9 5.9 0 11-5.9-5.9c.3 0 .6 0 .9.1v3.1a2.8 2.8 0 102 2.7V3z"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.5 21v-7.5H16l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4A21 21 0 0014.3 4c-2.3 0-3.9 1.4-3.9 4v2.5H7.8v3h2.6V21z"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.9 8.8H3.8V20h3.1zM5.3 3.8a1.8 1.8 0 100 3.6 1.8 1.8 0 000-3.6zM20.2 13.6c0-3-1.6-5-4.3-5a3.7 3.7 0 00-3.3 1.8V8.8H9.6V20h3.1v-5.6c0-1.5.3-2.9 2.1-2.9s1.9 1.7 1.9 3V20h3.1z"/></svg>'
  };

  RC.logo = (onDark = false) => `<img class="brand-logo" src="assets/img/${onDark ? "logo-optique-clair.svg" : "logo-optique.svg"}" width="226" height="115" alt="">`;
  RC.BRAND = "Optique pour tous";

  /* ---------------- Carte produit ---------------- */
  RC.catLabel = c => ({ optique: "Optique", solaire: "Solaire", sport: "Sport", blue: "Anti-lumière bleue", enfants: "Enfants" }[c] || "");
  RC.productUrl = (p, code) => `produit.html?id=${encodeURIComponent(p.id)}${code ? "&c=" + encodeURIComponent(code) : ""}`;
  RC.imgTag = (p, color, w = 600, cls = "", extra = "") =>
    `<img src="${RC.img(color.i[0], w)}" alt="${RC.esc(p.name)} – ${RC.esc(RC.catLabel(p.cat))} ${RC.esc(p.shape)} ${RC.esc(color.n)}" loading="lazy" decoding="async" class="${cls}${/\.png$/i.test(color.i[0]) ? "" : " photo"}" ${extra} onerror="this.onerror=null;this.replaceWith(Object.assign(document.createElement('div'),{className:'img-fallback',innerHTML:RC.frame('${p.shape}','BLK',{material:'${p.material}'})}))">`;
  RC.swatch = (code, family, title, cls = "swatch") =>
    `<span class="${cls}" title="${RC.esc(title)}" style="background:${RC.FAMILY_HEX[family] || "#bbb"} url('${RC.swatchImg(code)}') center/cover"></span>`;

  RC.card = function (p, opts = {}) {
    const col = RC.colorOf(p, opts.color);
    const shown = p.colors.slice(0, 5);
    const more = p.colors.length - shown.length;
    const badges = [];
    if (p.isNew) badges.push('<span class="badge new">Nouveau</span>');
    if (p.cat === "optique" || p.cat === "enfants") badges.push('<span class="badge eligible">2 paires · 0 €</span>');
    if (p.cat === "solaire") badges.push('<span class="badge">À votre vue</span>');
    if (!p.avail) badges.push('<span class="badge">En magasin</span>');
    return `<article class="card" data-id="${p.id}">
      <div class="card-badges">${badges.slice(0, 2).join("")}</div>
      <button class="card-try" data-tryon="${p.id}" data-color="${col.c}" aria-label="Essayer ${RC.esc(p.name)} virtuellement">${RC.icon.camera}Essayer</button>
      <div class="card-media">${RC.imgTag(p, col, 600)}</div>
      <div class="card-body">
        <div class="swatches" role="group" aria-label="Coloris">
          ${shown.map(c => `<button class="swatch-btn${c.c === col.c ? " active" : ""}" data-swatch="${c.c}" aria-label="${RC.esc(c.n)}" title="${RC.esc(c.n)}">${RC.swatch(c.c, c.f, c.n)}</button>`).join("")}
          ${more > 0 ? `<span class="swatch-more">+${more}</span>` : ""}
        </div>
        <h3 class="card-title"><a href="${RC.productUrl(p, col.c)}">${RC.esc(p.name)}</a></h3>
        <div class="card-meta">${RC.esc(p.shape)} · ${RC.esc(p.material)}</div>
        <div class="card-price"><b>${RC.euro(p.price)}</b><span class="muted small">verres inclus</span></div>
      </div>
    </article>`;
  };

  // Survol/clic d'une pastille : change l'image de la carte
  document.addEventListener("pointerover", e => {
    const b = e.target.closest && e.target.closest("[data-swatch]"); if (!b) return;
    swapCard(b);
  });
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-swatch]"); if (b) { e.preventDefault(); swapCard(b); }
  });
  function swapCard(b) {
    const card = b.closest(".card"); if (!card) return;
    const p = RC.product(card.dataset.id); const col = RC.colorOf(p, b.dataset.swatch);
    $$(".swatch-btn", card).forEach(x => x.classList.toggle("active", x === b));
    const img = $(".card-media img", card); if (img && !img.src.includes(col.i[0].split("?")[0])) img.src = RC.img(col.i[0], 600);
    const a = $(".card-title a", card); if (a) a.href = RC.productUrl(p, col.c);
    const t = $(".card-try", card); if (t) t.dataset.color = col.c;
  }

  /* ---------------- Header ---------------- */
  const shapeLink = (cat, s) => `<a class="mega-shape" href="collection.html?c=${cat}&forme=${encodeURIComponent(s)}">${RC.frame(s, "BLK", { material: s === "Aviateur" ? "Métal" : "Acétate", lens: cat === "solaire" ? "sun" : "clear", shadow: false })}${s}</a>`;
  const megaFrames = (cat, label) => `
    <div class="container mega-inner">
      <div class="mega-col primary"><h6>${label}</h6><ul>
        <li><a href="collection.html?c=${cat}">Toutes les montures</a></li>
        <li><a href="collection.html?c=${cat}&genre=Femme">Femmes</a></li>
        <li><a href="collection.html?c=${cat}&genre=Homme">Hommes</a></li>
        <li><a href="collection.html?c=enfants">Enfants</a></li>
      </ul></div>
      <div class="mega-col"><h6>Collections & services</h6><ul>
        ${cat === "optique" ? '<li><a href="collection.html?c=blue">Anti-lumière bleue</a></li>' : '<li><a href="collection.html?c=sport">Sport & montagne</a></li>'}
        <li><a href="collection.html?c=${cat}&tri=nouveautes">Nouveautés</a></li>
        <li><a href="collection.html?c=${cat}&tri=ventes">Meilleures ventes</a></li>
        <li><a href="#" data-tryon-any>Essayage virtuel</a></li>
        <li><a href="configurateur.html">Configurer mes verres</a></li>
        <li><a href="offre.html">Offre 2 paires · 0 €</a></li>
      </ul></div>
      <div class="mega-col"><h6>Par forme</h6><div class="mega-shapes">${["Rond", "Aviateur", "Carré", "Ovale", "Papillon", "Rectangle"].map(s => shapeLink(cat, s)).join("")}</div></div>
    </div>`;
  const megaLenses = `
    <div class="container mega-inner">
      <div class="mega-col primary"><h6>Nos verres</h6><ul>
        ${RC.LENSES.map(l => `<li><a href="verres.html#${l.id}">${l.name}</a></li>`).join("")}
      </ul></div>
      <div class="mega-col"><h6>Inclus, sans supplément</h6><ul>
        ${RC.TREATMENTS.map(t => `<li><a href="verres.html#traitements">${t}</a></li>`).join("")}
      </ul></div>
      <div class="mega-col"><h6>Commander à distance</h6><ul>
        <li><a href="configurateur.html">Configurer mes verres</a></li>
        <li><a href="configurateur.html#ordonnance">Envoyer mon ordonnance</a></li>
        <li><a href="services.html#livraison">Livraison & retrait</a></li>
        <li><a href="services.html#garanties">Garanties</a></li>
      </ul></div>
    </div>`;

  function renderHeader() {
    const host = $("#site-header"); if (!host) return;
    host.outerHTML = `
    <a class="skip" href="#main">Aller au contenu</a>
    <div class="announce" role="note"><a href="offre.html">2 paires · 0 € de reste à charge*</a><span class="sep">·</span><span class="hide-sm">Fabriquées en 10 min en magasin</span><span class="sep hide-sm">·</span><span>Livraison offerte</span></div>
    <header class="nav" id="nav">
      <div class="container wide nav-inner">
        <a href="index.html" class="logo" aria-label="${RC.BRAND} – Accueil">${RC.logo()}</a>
        <ul class="nav-links" role="menubar">
          <li><button data-mega="optique" aria-expanded="false" aria-haspopup="true">Optique</button></li>
          <li><button data-mega="solaire" aria-expanded="false" aria-haspopup="true">Solaire</button></li>
          <li><a href="collection.html?c=blue">Lumière bleue</a></li>
          <li><a href="collection.html?c=enfants">Enfants</a></li>
          <li><button data-mega="verres" aria-expanded="false" aria-haspopup="true">Nos verres</button></li>
          <li><a href="offre.html">L’offre</a></li>
          <li><a href="services.html">Services</a></li>
          <li><a href="magasins.html">Magasins</a></li>
        </ul>
        <div class="nav-actions">
          <button class="icon-btn" data-open-search aria-label="Rechercher">${RC.icon.search}</button>
          <button class="icon-btn" data-open-cart aria-label="Panier">${RC.icon.bag}<span class="cart-count" data-cart-count></span></button>
          <a class="btn small nav-cta" href="rdv.html">Prendre RDV</a>
          <button class="icon-btn burger" data-open-menu aria-label="Menu">${RC.icon.menu}</button>
        </div>
      </div>
    </header>
    <div class="mega" id="mega-optique" role="menu">${megaFrames("optique", "Optique")}</div>
    <div class="mega" id="mega-solaire" role="menu">${megaFrames("solaire", "Solaire")}</div>
    <div class="mega" id="mega-verres" role="menu">${megaLenses}</div>
    <div class="scrim" id="scrim"></div>

    <div class="mobile-menu" id="mobile-menu" aria-hidden="true">
      <div class="mm-top"><a href="index.html" class="logo" aria-label="${RC.BRAND} – Accueil">${RC.logo()}</a><button class="close-btn" data-close-menu aria-label="Fermer">${RC.icon.close}</button></div>
      <ul class="mm-list">
        ${[["Optique", "optique"], ["Solaire", "solaire"]].map(([l, c]) => `<li><button aria-expanded="false" data-mm>${l}<span class="mm-chev">›</span></button>
          <ul class="mm-sub"><li><a href="collection.html?c=${c}">Toutes les montures</a></li><li><a href="collection.html?c=${c}&genre=Femme">Femmes</a></li><li><a href="collection.html?c=${c}&genre=Homme">Hommes</a></li>
          ${RC.SHAPES.slice(0, 6).map(s => `<li><a href="collection.html?c=${c}&forme=${encodeURIComponent(s)}">${s}</a></li>`).join("")}</ul></li>`).join("")}
        <li><a href="collection.html?c=blue">Lumière bleue</a></li>
        <li><a href="collection.html?c=enfants">Enfants</a></li>
        <li><button aria-expanded="false" data-mm>Nos verres<span class="mm-chev">›</span></button><ul class="mm-sub">${RC.LENSES.map(l => `<li><a href="verres.html#${l.id}">${l.name}</a></li>`).join("")}<li><a href="configurateur.html">Configurer mes verres</a></li></ul></li>
        <li><a href="offre.html">L’offre 2 paires</a></li>
        <li><a href="services.html">Services</a></li>
        <li><a href="magasins.html">Magasins</a></li>
      </ul>
      <div class="mm-cta"><a class="btn lg" href="rdv.html">Prendre rendez-vous</a><a class="btn lg gray" href="configurateur.html#ordonnance">Envoyer mon ordonnance</a></div>
    </div>

    <div class="search-panel" id="search-panel" role="dialog" aria-label="Recherche" aria-hidden="true">
      <div class="container wide">
        <div class="search-field">${RC.icon.search}<input type="search" id="search-input" placeholder="Rechercher une monture…" autocomplete="off" aria-label="Rechercher une monture"><button class="close-btn" data-close-search aria-label="Fermer">${RC.icon.close}</button></div>
        <div class="search-results" id="search-results"></div>
      </div>
    </div>

    <div class="overlay" id="overlay"></div>
    <aside class="drawer" id="cart-drawer" aria-label="Panier" aria-hidden="true">
      <div class="drawer-head"><h3>Votre panier</h3><button class="close-btn" data-close-cart aria-label="Fermer">${RC.icon.close}</button></div>
      <div class="drawer-body" id="cart-body"></div>
      <div class="drawer-foot" id="cart-foot"></div>
    </aside>
    <div class="toast" id="toast" role="status" aria-live="polite"></div>`;
  }

  function renderFooter() {
    const host = $("#site-footer"); if (!host) return;
    const col = (t, links) => `<div class="footer-menu"><h2>${t}</h2><ul>${links.map(([l, h]) => `<li><a href="${h}">${l}</a></li>`).join("")}</ul></div>`;
    const country = RC.store.get("country", "FR");
    const home = true; // même footer complet sur toutes les pages
    host.outerHTML = `
    <div class="footer-curtain" data-footer-curtain>
    <footer class="footer${home ? " footer-with-cta" : ""}">
      ${home ? `<section class="footer-cta" aria-labelledby="footer-cta-title">
        <div class="footer-cta-copy">
          <h2 id="footer-cta-title">Trouvez la monture qui vous ressemble.</h2>
          <p>Lunettes de vue ou de soleil, à essayer en ligne ou en magasin.</p>
          <div class="btns"><a class="btn light" href="collection.html?c=optique">Voir les montures</a><a class="footer-cta-link" href="rdv.html">Prendre rendez-vous <span aria-hidden="true">↗</span></a></div>
        </div>
        <img src="assets/img/cta-montures.webp" width="990" height="660" alt="" loading="lazy" decoding="async">
      </section>` : ""}
      <div class="footer-content">
        <a href="index.html" class="logo" aria-label="${RC.BRAND} – Accueil">${RC.logo(true)}</a>
        <nav class="footer-cols" aria-label="Liens utiles">
          ${col("À propos", [["Notre histoire", "infos.html#histoire"], ["Examen de vue", "services.html#examen"], ["L’offre 2 paires & 100 % Santé", "offre.html"], ["Offre pro", "infos.html#pro"], ["Carrière", "infos.html#carriere"], ["Presse", "infos.html#presse"]])}
          ${col("Nos montures", [["Optique", "collection.html?c=optique"], ["Solaire", "collection.html?c=solaire"], ["Anti-lumière bleue", "collection.html?c=blue"], ["Enfants", "collection.html?c=enfants"], ["Sport", "collection.html?c=sport"]])}
          ${col("Nos verres", [["Unifocaux", "verres.html#unifocaux"], ["Progressifs", "verres.html#progressifs"], ["Solaires", "verres.html#solaires"], ["Anti-lumière bleue", "verres.html#bleue"], ["Myopie enfant", "verres.html#myopie"], ["Configurer mes verres", "configurateur.html"]])}
          ${col("Services", [["Prendre rendez-vous", "rdv.html"], ["Nos magasins", "magasins.html"], ["Envoyer mon ordonnance", "configurateur.html#ordonnance"], ["Livraison & retrait", "services.html#livraison"], ["Suivi de commande", "infos.html#suivi"], ["Retours", "infos.html#retours"]])}
          ${col("Besoin d’aide ?", [["Questions fréquentes", "infos.html#faq"], ["Garanties", "services.html#garanties"], ["Nous contacter", "contact.html"]])}
        </nav>
        ${home ? `<div class="footer-newsletter">
          <div><h2>Gardons le contact.</h2><p>Nouvelles collections, conseils et inspirations.</p></div>
          <form id="nl-form" novalidate>
            <div class="footer-newsletter-field"><label for="nl-email" class="sr-only">E-mail</label><input id="nl-email" type="email" placeholder="Votre adresse e-mail" autocomplete="email" aria-describedby="nl-note" required><button class="btn light" type="submit">S’inscrire</button></div>
            <p class="form-msg" id="nl-msg" role="status"></p>
            <p id="nl-note" class="footer-newsletter-note">En vous inscrivant, vous acceptez de recevoir nos e-mails. Désinscription possible à tout moment.</p>
          </form>
        </div>` : ""}
        <div class="footer-note">
          <p>* Offre 2 paires à 0 € de reste à charge : équipements 100 % Santé de classe A, avec une complémentaire santé responsable ou la Complémentaire santé solidaire et des droits au renouvellement ouverts. Éligibilité vérifiée sur ordonnance. Voir <a href="offre.html#conditions">conditions</a>.</p>
          <p>Lunettes fabriquées en 10 minutes en magasin pour les corrections et traitements éligibles. Livraison offerte en France métropolitaine. L’examen de vue réalisé par nos opticiens ne remplace pas une consultation médicale.</p>
        </div>
        <div class="footer-bottom">
          <div>Copyright © ${new Date().getFullYear()} ${RC.BRAND}. Tous droits réservés.</div>
          <nav class="footer-legal" aria-label="Mentions légales">
            <a href="infos.html#mentions">Mentions légales</a><a href="infos.html#cgv">CGV</a><a href="infos.html#confidentialite">Confidentialité</a><a href="#" data-cookie-settings>Cookies</a>
          </nav>
          <div class="socials">
            <a href="#" aria-label="Instagram">${RC.icon.instagram}</a><a href="#" aria-label="TikTok">${RC.icon.tiktok}</a><a href="#" aria-label="Facebook">${RC.icon.facebook}</a><a href="#" aria-label="LinkedIn">${RC.icon.linkedin}</a>
          </div>
          <button class="country-btn" data-country>${RC.icon.globe.replace("<svg", '<svg width="14" height="14"')} ${country === "BE" ? "Belgique · EUR" : "France · EUR"}</button>
        </div>
      </div>
    </footer>
    </div>
    <div class="cookie" id="cookie" role="dialog" aria-label="Cookies">
      <p>Nous utilisons des cookies pour mesurer l’audience et personnaliser nos publicités. Vous pouvez accepter ou refuser, et changer d’avis à tout moment. <a href="infos.html#confidentialite">En savoir plus</a></p>
      <div class="btns"><button class="btn gray small" data-cookie="refuse">Refuser</button><button class="btn small" data-cookie="accept">Accepter</button></div>
    </div>
    <div class="modal" id="country-modal" role="dialog" aria-modal="true" aria-label="Pays">
      <div class="modal-box">
        <button class="close-btn" data-close-modal aria-label="Fermer">${RC.icon.close}</button>
        <div class="stack">
          <h3 class="h3">Pays de votre magasin</h3>
          <p class="muted">Les offres et la prise en charge varient selon le pays.</p>
          <div class="options">
            <label class="opt"><input type="radio" name="country" value="FR" ${country === "FR" ? "checked" : ""}><div class="opt-main"><b>France</b><span>EUR · 100 % Santé</span></div></label>
            <label class="opt"><input type="radio" name="country" value="BE" ${country === "BE" ? "checked" : ""}><div class="opt-main"><b>Belgique</b><span>EUR · Offres locales</span></div></label>
          </div>
          <button class="btn block" data-save-country>Voir les offres de ce pays</button>
        </div>
      </div>
    </div>
    <div class="overlay" id="modal-overlay"></div>`;
  }

  /* ---------------- Interactions header ---------------- */
  function initNav() {
    const nav = $("#nav"), scrim = $("#scrim");
    let current = null, closeT;
    const open = key => {
      clearTimeout(closeT);
      $$(".mega").forEach(m => m.classList.toggle("show", m.id === "mega-" + key));
      $$("[data-mega]").forEach(b => b.setAttribute("aria-expanded", b.dataset.mega === key));
      const r = nav.getBoundingClientRect();
      document.documentElement.style.setProperty("--nav-top", r.top + "px");
      scrim.classList.add("show"); nav.classList.add("open"); current = key;
    };
    const close = () => {
      $$(".mega").forEach(m => m.classList.remove("show"));
      $$("[data-mega]").forEach(b => b.setAttribute("aria-expanded", "false"));
      scrim.classList.remove("show"); nav.classList.remove("open"); current = null;
    };
    $$("[data-mega]").forEach(b => {
      b.addEventListener("mouseenter", () => open(b.dataset.mega));
      b.addEventListener("click", () => current === b.dataset.mega ? close() : open(b.dataset.mega));
    });
    $$(".nav-links > li > a").forEach(a => a.addEventListener("mouseenter", close));
    $$(".mega").forEach(m => { m.addEventListener("mouseenter", () => clearTimeout(closeT)); m.addEventListener("mouseleave", () => closeT = setTimeout(close, 180)); });
    nav.addEventListener("mouseleave", e => { if (!e.relatedTarget || !e.relatedTarget.closest(".mega")) closeT = setTimeout(close, 180); });
    scrim.addEventListener("click", close);
    document.addEventListener("keydown", e => { if (e.key === "Escape") { close(); closeAll(); } });

    // menu mobile
    const mm = $("#mobile-menu");
    $("[data-open-menu]").addEventListener("click", () => { mm.classList.add("show"); mm.setAttribute("aria-hidden", "false"); document.body.classList.add("no-scroll"); });
    $("[data-close-menu]").addEventListener("click", () => { mm.classList.remove("show"); mm.setAttribute("aria-hidden", "true"); document.body.classList.remove("no-scroll"); });
    $$("[data-mm]").forEach(b => b.addEventListener("click", () => {
      const ex = b.getAttribute("aria-expanded") === "true"; b.setAttribute("aria-expanded", !ex); b.nextElementSibling.classList.toggle("show", !ex);
    }));

    // recherche
    const sp = $("#search-panel"), si = $("#search-input");
    $$("[data-open-search]").forEach(b => b.addEventListener("click", () => { sp.classList.add("show"); sp.setAttribute("aria-hidden", "false"); $("#overlay").classList.add("show"); setTimeout(() => si.focus(), 300); renderSearch(""); }));
    $("[data-close-search]").addEventListener("click", closeAll);
    si.addEventListener("input", () => renderSearch(si.value));
    si.addEventListener("keydown", e => { if (e.key === "Enter" && si.value.trim()) location.href = "collection.html?q=" + encodeURIComponent(si.value.trim()); });

    // panier
    $$("[data-open-cart]").forEach(b => b.addEventListener("click", RC.openCart));
    $("[data-close-cart]").addEventListener("click", closeAll);
    $("#overlay").addEventListener("click", closeAll);

    // pays
    $$("[data-country]").forEach(b => b.addEventListener("click", () => RC.openModal("country-modal")));
    $("[data-save-country]").addEventListener("click", () => {
      const v = ($('input[name="country"]:checked') || {}).value || "FR"; RC.store.set("country", v); RC.closeModal(); location.reload();
    });

    // cookies
    const ck = $("#cookie");
    if (RC.store.get("cookies", null) === null) setTimeout(() => ck.classList.add("show"), 1200);
    $$("[data-cookie]").forEach(b => b.addEventListener("click", () => { RC.store.set("cookies", b.dataset.cookie); ck.classList.remove("show"); }));
    $$("[data-cookie-settings]").forEach(b => b.addEventListener("click", e => { e.preventDefault(); ck.classList.add("show"); }));

    // essayage virtuel (délégation)
    document.addEventListener("click", e => {
      const t = e.target.closest("[data-tryon]");
      if (t) { e.preventDefault(); e.stopPropagation(); RC.openTryOn(t.dataset.tryon, t.dataset.color); return; }
      const any = e.target.closest("[data-tryon-any]");
      if (any) { e.preventDefault(); RC.openTryOn(RC.bestSellers("optique")[0].id); }
    }, true);
  }

  function closeAll() {
    ["#search-panel", "#cart-drawer"].forEach(s => { const el = $(s); if (el) { el.classList.remove("show"); el.setAttribute("aria-hidden", "true"); } });
    const o = $("#overlay"); if (o) o.classList.remove("show");
    document.body.classList.remove("no-scroll");
  }
  RC.closeAll = closeAll;

  RC.openModal = id => { const m = $("#" + id); if (!m) return; m.classList.add("show"); document.body.classList.add("no-scroll"); m.querySelectorAll("[data-close-modal]").forEach(b => b.onclick = () => RC.closeModal(id)); m.onclick = e => { if (e.target === m) RC.closeModal(id); }; };
  RC.closeModal = id => { $$(id ? "#" + id : ".modal").forEach(m => m.classList.remove("show")); document.body.classList.remove("no-scroll"); if (RC._onModalClose) { RC._onModalClose(); RC._onModalClose = null; } };

  RC.toast = (html, ms = 3200) => { const t = $("#toast"); if (!t) return; t.innerHTML = html; t.classList.add("show"); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove("show"), ms); };

  /* ---------------- Recherche ---------------- */
  RC.norm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  RC.search = q => {
    const n = RC.norm(q).trim(); if (!n) return [];
    const terms = n.split(/\s+/);
    return RC.PRODUCTS.filter(p => {
      const hay = RC.norm([p.name, p.shape, p.material, RC.catLabel(p.cat), p.genders.join(" "), p.colors.map(c => c.n + " " + c.f).join(" ")].join(" "));
      return terms.every(t => hay.includes(t));
    }).sort((a, b) => (RC.norm(a.name).startsWith(n) ? -1 : 0) - (RC.norm(b.name).startsWith(n) ? -1 : 0) || a.rank - b.rank);
  };
  function renderSearch(q) {
    const box = $("#search-results");
    if (!q.trim()) {
      box.innerHTML = `<h6>Liens rapides</h6><ul class="search-quick">
        <li><a href="collection.html?c=optique&tri=ventes">→ Meilleures ventes optique</a></li>
        <li><a href="collection.html?c=solaire">→ Lunettes de soleil</a></li>
        <li><a href="offre.html">→ L’offre 2 paires · 0 €</a></li>
        <li><a href="configurateur.html#ordonnance">→ Envoyer mon ordonnance</a></li>
        <li><a href="magasins.html">→ Trouver un magasin</a></li></ul>`;
      return;
    }
    const res = RC.search(q).slice(0, 12);
    box.innerHTML = res.length ? `<h6>${RC.search(q).length} résultat(s) · <a href="collection.html?q=${encodeURIComponent(q)}">Tout voir</a></h6><div class="search-grid">${res.map(p => {
      const c = p.colors[0];
      return `<a class="search-item" href="${RC.productUrl(p)}"><img src="${RC.img(c.i[0], 300)}" alt="" loading="lazy"><b>${RC.esc(p.name)}</b><span>${RC.catLabel(p.cat)} · ${RC.euro(p.price)}</span></a>`;
    }).join("")}</div>` : `<p class="muted">Aucune monture ne correspond à « ${RC.esc(q)} ». Essayez une forme (rond, carré…) ou une couleur.</p>`;
  }

  /* ---------------- Sélections ---------------- */
  RC.bestSellers = (cat, n = 12) => {
    const list = RC.PRODUCTS.filter(p => (!cat || p.cat === cat) && p.avail);
    const best = list.filter(p => p.best).sort((a, b) => a.best - b.best);
    const rest = list.filter(p => !p.best).sort((a, b) => a.rank - b.rank);
    return best.concat(rest).slice(0, n);
  };

  /* ---------------- Panier ---------------- */
  RC.cart = {
    items: () => RC.store.get("cart", []),
    save: items => { RC.store.set("cart", items); RC.cart.render(); },
    add: item => {
      const items = RC.cart.items();
      item.key = item.key || Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      item.qty = item.qty || 1;
      const same = !item.cfg && items.find(i => !i.cfg && i.id === item.id && i.color === item.color);
      if (same) same.qty++; else items.push(item);
      RC.cart.save(items);
    },
    remove: key => RC.cart.save(RC.cart.items().filter(i => i.key !== key)),
    qty: (key, d) => { const items = RC.cart.items(); const it = items.find(i => i.key === key); if (!it) return; it.qty = Math.max(1, Math.min(9, it.qty + d)); RC.cart.save(items); },
    count: () => RC.cart.items().reduce((a, i) => a + i.qty, 0),
    subtotal: () => RC.cart.items().reduce((a, i) => a + i.price * i.qty, 0),
    clear: () => RC.cart.save([]),
    render: () => {
      $$("[data-cart-count]").forEach(el => { const n = RC.cart.count(); el.textContent = n || ""; el.dataset.n = n; });
      const body = $("#cart-body"), foot = $("#cart-foot"); if (!body) return;
      const items = RC.cart.items();
      if (!items.length) {
        body.innerHTML = `<div class="empty-state">${RC.frame("Rond", "TRC", { lens: "clear", shadow: false })}<b style="color:var(--text);font-size:19px">Votre panier est vide.</b><p>Trouvez la monture qui vous ressemble.</p><a class="btn" href="collection.html?c=optique">Découvrir les montures</a></div>`;
        foot.innerHTML = ""; return;
      }
      body.innerHTML = items.map(i => {
        const p = RC.product(i.id); if (!p) return "";
        const c = RC.colorOf(p, i.color);
        return `<div class="line-item">
          <div class="thumb"><img src="${RC.img(c.i[0], 240)}" alt=""></div>
          <div><h4>${RC.esc(p.name)}</h4><div class="opts">${i.offer ? "Offre 2 paires 100 % Santé" : RC.catLabel(p.cat)} · ${RC.esc(c.n)}${i.cfg ? "<br>" + RC.cfgLabel(i.cfg) : "<br>Monture seule · verres à choisir"}${i.rx ? "<br>Ordonnance : " + RC.esc(i.rx) : ""}${i.mutuelle && i.mutuelle.name ? "<br>Mutuelle : " + RC.esc(i.mutuelle.name) : ""}</div>
            ${i.offer ? "" : `<div class="qty"><button aria-label="Diminuer" data-q="-1" data-k="${i.key}">−</button><span>${i.qty}</span><button aria-label="Augmenter" data-q="1" data-k="${i.key}">+</button></div>`}
            ${!i.cfg ? `<a class="remove" href="configurateur.html?id=${p.id}&c=${c.c}&replace=${i.key}">Ajouter des verres</a>` : `<a class="remove" href="configurateur.html?id=${p.id}&c=${c.c}&edit=${i.key}${i.offer ? "&mode=offre" : ""}">${i.offer ? "Modifier" : "Modifier les verres"}</a>`}
            <button class="remove" data-rm="${i.key}">Supprimer</button></div>
          <div class="price">${i.offer ? RC.euro(0) + '<span class="muted">*</span>' : RC.euro(i.price * i.qty)}</div></div>`;
      }).join("");
      const nOffer = items.filter(i => i.offer).length, nPaid = items.length - nOffer;
      if (nOffer) body.insertAdjacentHTML("afterbegin", `<div class="eligible-box cart-offer">${RC.icon.euro}<div><b>Demande offre 2 paires · ${nOffer} paire${nOffer > 1 ? "s" : ""}</b><br>Rien à payer en ligne pour ces paires : validez votre demande, votre magasin vérifie vos droits puis vous appelle pour finaliser sur place.${nOffer < 2 ? ' <a href="collection.html?c=optique">Ajouter ma 2e paire</a>' : ""}${nPaid ? '<br><span class="muted">Les autres articles du panier seront payés normalement.</span>' : ""}</div></div>`);
      const sub = RC.cart.subtotal();
      foot.innerHTML = `<div class="totals"><div class="row"><span class="muted">Sous-total</span><span>${RC.euro(sub)}</span></div><div class="row"><span class="muted">Livraison</span><span style="color:var(--green)">Offerte</span></div><div class="row total"><span>Total TTC</span><span>${RC.euro(sub)}</span></div></div>
        <a class="btn lg block" href="commande.html">${sub ? "Commander" : "Valider ma demande"}</a><button class="btn gray block" data-close-cart2>Continuer mes achats</button>
        <p class="tiny center">Paiement sécurisé · Retour gratuit 30 jours · Prise en charge mutuelle</p>`;
      $$("[data-q]", body).forEach(b => b.onclick = () => RC.cart.qty(b.dataset.k, +b.dataset.q));
      $$("[data-rm]", body).forEach(b => b.onclick = () => RC.cart.remove(b.dataset.rm));
      const c2 = $("[data-close-cart2]", foot); if (c2) c2.onclick = closeAll;
    }
  };
  RC.openCart = () => { RC.cart.render(); $("#cart-drawer").classList.add("show"); $("#cart-drawer").setAttribute("aria-hidden", "false"); $("#overlay").classList.add("show"); document.body.classList.add("no-scroll"); };

  RC.cfgLabel = cfg => {
    if (!cfg) return "";
    const C = RC.CONFIG, n = (l, id) => (l.find(x => x.id === id) || {}).name || "";
    const parts = [n(C.correction, cfg.correction)];
    if (cfg.correction !== "neutre") parts.push(n(C.index, cfg.index));
    parts.push(n(C.usage, cfg.usage));
    if (cfg.usage === "soleil") parts.push(`${n(C.tints, cfg.tint)} ${n(C.tintStyles, cfg.tintStyle).toLowerCase()}`);
    const extra = (cfg.treatments || []).filter(t => !(C.treatments.find(x => x.id === t) || {}).included).map(t => n(C.treatments, t));
    return parts.concat(extra).filter(Boolean).join(" · ");
  };

  /* ---------------- Shelf (carrousel horizontal) ---------------- */
  RC.initShelf = (shelf, prev, next) => {
    const upd = () => { prev.disabled = shelf.scrollLeft < 8; next.disabled = shelf.scrollLeft + shelf.clientWidth >= shelf.scrollWidth - 8; };
    const step = () => (shelf.firstElementChild ? shelf.firstElementChild.getBoundingClientRect().width + 20 : 300) * 2;
    prev.onclick = () => shelf.scrollBy({ left: -step(), behavior: "smooth" });
    next.onclick = () => shelf.scrollBy({ left: step(), behavior: "smooth" });
    shelf.addEventListener("scroll", upd, { passive: true }); window.addEventListener("resize", upd); upd(); setTimeout(upd, 300);
  };

  /* ---------------- Apparition au scroll ---------------- */
  RC.reveal = () => {
    const els = $$(".reveal:not(.in)");
    if (!("IntersectionObserver" in window)) { els.forEach(e => e.classList.add("in")); return; }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    els.forEach(e => io.observe(e));
  };

  /* ---------------- Accordéons ---------------- */
  RC.accordions = (root = document) => $$(".acc-item > button", root).forEach(b => {
    if (b._acc) return; b._acc = 1;
    b.addEventListener("click", () => b.setAttribute("aria-expanded", b.getAttribute("aria-expanded") !== "true"));
  });

  /* ---------------- Avis ---------------- */
  // Avis qui défilent : deux rangées en sens inverse, pause au survol / au clavier / bouton
  RC.reviewCard = r => `
    <figure class="review" style="margin:0">
      <div class="stars" aria-label="5 étoiles sur 5">${RC.icon.star.repeat(5)}</div>
      <p>« ${RC.esc(r.text)} »</p>
      <figcaption class="who"><span class="avatar ghost" aria-hidden="true"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="14" r="6.6" fill="currentColor"/><path d="M4.5 36c1.4-7.6 6.9-11.4 13.5-11.4S30.1 28.4 31.5 36z" fill="currentColor"/></svg></span><span><b>${RC.esc(r.name)}</b><span>${RC.esc(r.city)} · <span class="verified">${RC.icon.check.replace("<svg", '<svg width="11" height="11"')} Avis vérifié</span></span></span></figcaption>
    </figure>`;
  RC.reviewsMarquee = (host, list = RC.REVIEWS) => {
    if (!host) return;
    const rowHTML = (items, rev, dur) => {
      let fill = items.slice(); while (fill.length < 8) fill = fill.concat(items); // assez de cartes pour couvrir l'écran
      const g = fill.map(RC.reviewCard).join("");
      return `<div class="marquee-row${rev ? " reverse" : ""}" style="--dur:${dur}s"><div class="marquee-group">${g}</div><div class="marquee-group" aria-hidden="true">${g}</div></div>`;
    };
    const half = Math.ceil(list.length / 2);
    host.innerHTML = `<div class="reviews-marquee">${rowHTML(list.slice(0, half), false, 80)}${list.length > 3 ? rowHTML(list.slice(half).reverse(), true, 95) : ""}</div>
      <div class="container wide marquee-toggle"><button type="button" aria-label="Mettre en pause le défilement des avis">${RC.icon.pause}</button></div>`;
    host.querySelectorAll('.marquee-group[aria-hidden] a, .marquee-group[aria-hidden] button').forEach(e => e.tabIndex = -1);
    const box = host.querySelector(".reviews-marquee"), btn = host.querySelector(".marquee-toggle button");
    btn.onclick = () => { const p = box.classList.toggle("paused"); btn.innerHTML = p ? RC.icon.play : RC.icon.pause; btn.setAttribute("aria-label", p ? "Relancer le défilement des avis" : "Mettre en pause le défilement des avis"); };
  };
  RC.reviewsHTML = (n = 6) => RC.REVIEWS.slice(0, n).map((r, i) => `
    <figure class="review" style="margin:0">
      <div class="stars" aria-label="5 étoiles sur 5">${RC.icon.star.repeat(5)}</div>
      <p>« ${RC.esc(r.text)} »</p>
      <figcaption class="who"><span class="avatar" style="background:${["#0071e3", "#bf4800", "#008009", "#8e44ad", "#1d1d1f", "#c2185b"][i % 6]}">${r.name[0]}</span><span><b>${RC.esc(r.name)}</b><span>${RC.esc(r.city)} · <span class="verified">${RC.icon.check.replace("<svg", '<svg width="11" height="11"')} Avis vérifié</span></span></span></figcaption>
    </figure>`).join("");

  /* ======================================================================
     ESSAYAGE VIRTUEL (devis §7)
     - Caméra frontale (getUserMedia) ou photo importée, rien n'est envoyé.
     - Placement automatique si l'API FaceDetector est disponible (Chrome),
       sinon placement manuel (glisser, taille, rotation).
     - En production Shopify : brancher ici une solution tierce (ex. SDK
       d'essayage 3D) via RC.tryOnProvider si besoin.
     ====================================================================== */
  let tryState = null;
  RC.openTryOn = function (id, colorCode) {
    let p = RC.product(id) || RC.bestSellers("optique")[0];
    let col = RC.colorOf(p, colorCode);
    if (!/\.png$/i.test(col.i[0])) col = p.colors.find(c => /\.png$/i.test(c.i[0])) || col;
    let host = $("#tryon-modal");
    if (!host) {
      host = document.createElement("div");
      host.className = "modal"; host.id = "tryon-modal"; host.setAttribute("role", "dialog"); host.setAttribute("aria-modal", "true"); host.setAttribute("aria-label", "Essayage virtuel");
      document.body.appendChild(host);
    }
    const png = x => /\.png$/i.test(x.colors[0].i[0]);
    const peers = RC.PRODUCTS.filter(x => x.cat === p.cat && x.avail && png(x)).slice(0, 30);
    if (!peers.includes(p)) peers.unshift(p);
    host.innerHTML = `<div class="modal-box wide">
      <button class="close-btn" data-close-modal aria-label="Fermer">${RC.icon.close}</button>
      <div class="stack" style="margin-bottom:18px"><p class="eyebrow">Essayage virtuel</p><h3 class="h3" id="to-title">${RC.esc(p.name)} <span class="muted" style="font-weight:500">· ${RC.esc(col.n)}</span></h3></div>
      <div class="tryon">
        <div class="tryon-stage" id="to-stage">
          <div class="guide" id="to-guide">
            ${RC.icon.camera.replace("<svg", '<svg style="width:56px;height:56px"')}
            <h4 class="h4">Essayez cette monture sur votre visage</h4>
            <p class="small" style="opacity:.75;max-width:380px">Placez-vous face à la caméra, bien éclairé. Aucune image n’est enregistrée ni envoyée : tout se passe dans votre navigateur.</p>
            <div class="btns center"><button class="btn" id="to-cam">Activer la caméra</button><label class="btn ghost-light" style="cursor:pointer">Importer une photo<input type="file" accept="image/*" id="to-file" hidden></label></div>
            <p class="tiny" id="to-err" style="color:#ff8a80"></p>
          </div>
        </div>
        <div class="tryon-side">
          <div><div class="color-label">Coloris : <b id="to-colname">${RC.esc(col.n)}</b></div><div class="pdp-swatches" id="to-colors"></div></div>
          <div class="ctrl"><label for="to-size">Taille</label><input type="range" id="to-size" min="20" max="90" value="46"></div>
          <div class="ctrl"><label for="to-rot">Inclinaison</label><input type="range" id="to-rot" min="-25" max="25" value="0"></div>
          <p class="tiny" id="to-mode">Glissez la monture pour l’ajuster sur vos yeux.</p>
          <div class="ctrl"><span>Autres montures</span><div class="tryon-frames" id="to-frames"></div></div>
          <div class="btns"><button class="btn gray small" id="to-shot">${RC.icon.download.replace("<svg", '<svg width="14" height="14"')} Photo</button><a class="btn small" id="to-go" href="${RC.productUrl(p, col.c)}">Voir la monture</a></div>
        </div>
      </div></div>`;
    RC.openModal("tryon-modal");

    const stage = $("#to-stage", host);
    const gl = document.createElement("img"); gl.className = "glasses hide"; gl.alt = ""; gl.crossOrigin = "anonymous"; gl.draggable = false;
    stage.appendChild(gl);
    const st = tryState = { x: .5, y: .42, size: 46, rot: 0, stream: null, auto: false, raf: 0, media: null };
    const setFrame = () => {
      gl.src = RC.img(col.i[0], 800);
      $("#to-colname", host).textContent = col.n;
      $("#to-title", host).innerHTML = `${RC.esc(p.name)} <span class="muted" style="font-weight:500">· ${RC.esc(col.n)}</span>`;
      $("#to-go", host).href = RC.productUrl(p, col.c);
      $("#to-colors", host).innerHTML = p.colors.map(c => `<button aria-pressed="${c.c === col.c}" data-c="${c.c}" title="${RC.esc(c.n)}" style="background:${RC.FAMILY_HEX[c.f]} url('${RC.swatchImg(c.c)}') center/cover"></button>`).join("");
      $$("#to-colors button", host).forEach(b => b.onclick = () => { col = RC.colorOf(p, b.dataset.c); setFrame(); });
      $$("#to-frames button", host).forEach(b => b.classList.toggle("active", b.dataset.id === p.id));
    };
    $("#to-frames", host).innerHTML = peers.map(x => `<button data-id="${x.id}" title="${RC.esc(x.name)}"><img src="${RC.img(x.colors[0].i[0], 200)}" alt="${RC.esc(x.name)}" loading="lazy"></button>`).join("");
    $$("#to-frames button", host).forEach(b => b.onclick = () => { p = RC.product(b.dataset.id); col = p.colors[0]; setFrame(); });
    setFrame();

    const apply = () => {
      gl.style.width = st.size + "%";
      gl.style.left = (st.x * 100) + "%"; gl.style.top = (st.y * 100) + "%";
      gl.style.transform = `translate(-50%,-50%) rotate(${st.rot}deg)`;
    };
    apply();
    const sz = $("#to-size", host), rot = $("#to-rot", host);
    sz.oninput = () => { st.size = +sz.value; st.auto = false; apply(); };
    rot.oninput = () => { st.rot = +rot.value; st.auto = false; apply(); };

    // glisser
    let drag = null;
    gl.addEventListener("pointerdown", e => { drag = { sx: e.clientX, sy: e.clientY, x: st.x, y: st.y }; gl.setPointerCapture(e.pointerId); st.auto = false; });
    gl.addEventListener("pointermove", e => { if (!drag) return; const r = stage.getBoundingClientRect(); st.x = drag.x + (e.clientX - drag.sx) / r.width; st.y = drag.y + (e.clientY - drag.sy) / r.height; apply(); });
    gl.addEventListener("pointerup", () => drag = null);
    stage.addEventListener("wheel", e => { if (gl.classList.contains("hide")) return; e.preventDefault(); st.size = Math.max(20, Math.min(90, st.size - e.deltaY * .03)); sz.value = st.size; apply(); }, { passive: false });

    const showMedia = el => {
      $("#to-guide", host).remove(); stage.prepend(el); st.media = el;
      const oval = document.createElement("div"); oval.className = "face-oval"; stage.appendChild(oval); setTimeout(() => oval.remove(), 2600);
      gl.classList.remove("hide"); stage.appendChild(gl);
      startDetection(el);
    };
    $("#to-cam", host).onclick = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false });
        st.stream = stream;
        const v = document.createElement("video"); v.autoplay = true; v.playsInline = true; v.muted = true; v.srcObject = stream;
        await v.play().catch(() => {});
        const live = document.createElement("span"); live.className = "live"; live.textContent = "En direct"; stage.appendChild(live);
        showMedia(v);
      } catch (err) {
        $("#to-err", host).textContent = "Caméra indisponible ou refusée. Vous pouvez importer une photo à la place.";
      }
    };
    $("#to-file", host).onchange = e => {
      const f = e.target.files[0]; if (!f) return;
      const im = new Image(); im.className = "photo"; im.onload = () => showMedia(im); im.src = URL.createObjectURL(f);
    };

    // Détection automatique des yeux
    function startDetection(media) {
      if (!("FaceDetector" in window)) { $("#to-mode", host).textContent = "Glissez la monture sur vos yeux, ajustez la taille et l’inclinaison."; return; }
      let fd; try { fd = new window.FaceDetector({ fastMode: true, maxDetectedFaces: 1 }); } catch (e) { return; }
      st.auto = true; $("#to-mode", host).textContent = "Suivi automatique du visage activé. Touchez un réglage pour reprendre la main.";
      const loop = async () => {
        if (!tryState || tryState !== st) return;
        if (st.auto && (media.readyState === undefined || media.readyState >= 2 || media.complete)) {
          try {
            const faces = await fd.detect(media);
            const f = faces[0];
            if (f) {
              const mw = media.videoWidth || media.naturalWidth, mh = media.videoHeight || media.naturalHeight;
              const r = stage.getBoundingClientRect();
              const scale = Math.max(r.width / mw, r.height / mh), ox = (r.width - mw * scale) / 2, oy = (r.height - mh * scale) / 2;
              const mirror = media.tagName === "VIDEO";
              const eyes = (f.landmarks || []).filter(l => l.type === "eye").map(l => l.locations[0]);
              let cx, cy, w, ang = 0;
              if (eyes.length >= 2) {
                const [a, b] = eyes; cx = (a.x + b.x) / 2; cy = (a.y + b.y) / 2;
                const d = Math.hypot(b.x - a.x, b.y - a.y); w = d * 2.35; ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI; if (Math.abs(ang) > 90) ang -= 180 * Math.sign(ang);
              } else { const bb = f.boundingBox; cx = bb.x + bb.width / 2; cy = bb.y + bb.height * .4; w = bb.width * 1.02; }
              let sx = cx * scale + ox; if (mirror) sx = r.width - sx;
              const tx = sx / r.width, ty = (cy * scale + oy) / r.height, tw = (w * scale) / r.width * 100;
              st.x += (tx - st.x) * .5; st.y += (ty - st.y) * .5; st.size += (tw - st.size) * .5; st.rot += ((mirror ? -ang : ang) - st.rot) * .5;
              sz.value = st.size; rot.value = st.rot; apply();
            }
          } catch (e) { /* ignore */ }
        }
        st.raf = media.tagName === "VIDEO" ? setTimeout(loop, 90) : 0;
      };
      loop();
    }

    // Capture photo (composition canvas)
    $("#to-shot", host).onclick = async () => {
      if (!st.media) { RC.toast("Activez d’abord la caméra ou importez une photo."); return; }
      const r = stage.getBoundingClientRect(), cv = document.createElement("canvas"), k = 2;
      cv.width = r.width * k; cv.height = r.height * k; const ctx = cv.getContext("2d");
      const m = st.media, mw = m.videoWidth || m.naturalWidth, mh = m.videoHeight || m.naturalHeight;
      const scale = Math.max(cv.width / mw, cv.height / mh);
      ctx.save(); if (m.tagName === "VIDEO") { ctx.translate(cv.width, 0); ctx.scale(-1, 1); }
      ctx.drawImage(m, (cv.width - mw * scale) / 2, (cv.height - mh * scale) / 2, mw * scale, mh * scale); ctx.restore();
      try {
        const gw = cv.width * st.size / 100, gh = gw * (gl.naturalHeight / gl.naturalWidth);
        ctx.translate(st.x * cv.width, st.y * cv.height); ctx.rotate(st.rot * Math.PI / 180); ctx.drawImage(gl, -gw / 2, -gh / 2, gw, gh);
        const a = document.createElement("a"); a.download = `essayage-${p.id}.png`; a.href = cv.toDataURL("image/png"); a.click();
      } catch (e) { RC.toast("Capture impossible avec ce visuel."); }
    };

    RC._onModalClose = () => { if (st.stream) st.stream.getTracks().forEach(t => t.stop()); clearTimeout(st.raf); tryState = null; };
  };

  function initFooterCurtain() {
    const curtain = $("[data-footer-curtain]");
    const panel = curtain?.querySelector(".footer");
    if (!panel) return;

    const nav = $("#nav");
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    let pending = false;

    const update = () => {
      pending = false;
      const { top } = curtain.getBoundingClientRect();
      const { height } = panel.getBoundingClientRect();
      const viewport = window.innerHeight;
      const pinnedTop = Math.max(nav?.offsetHeight ?? 0, viewport - height);
      // A tall footer returns to the document flow once its top is revealed.
      const pinned = !reducedMotion.matches && top > pinnedTop && top < viewport;

      if (pinned) {
        curtain.style.setProperty("--footer-height", `${height}px`);
        curtain.style.setProperty("--footer-top", `${pinnedTop}px`);
        curtain.style.setProperty("--footer-cover", `${top - pinnedTop}px`);
      }
      curtain.classList.toggle("is-pinned", pinned);
    };

    const schedule = () => {
      if (pending) return;
      pending = true;
      requestAnimationFrame(update);
    };

    curtain.addEventListener("focusin", ({ target }) => {
      if (!curtain.classList.contains("is-pinned")) return;
      const { top } = curtain.getBoundingClientRect();
      if (target.getBoundingClientRect().top < top) {
        window.scrollBy({ top: top - panel.getBoundingClientRect().top, behavior: "instant" });
        update();
      }
    });
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reducedMotion.addEventListener("change", schedule);
    if ("ResizeObserver" in window) new ResizeObserver(schedule).observe(panel);
    update();
  }

  /* ---------------- Init ---------------- */
  RC.boot = fn => {
    const run = () => { renderHeader(); renderFooter(); initFooterCurtain(); initNav(); RC.cart.render(); try { fn && fn(); } catch (e) { console.error(e); } RC.reveal(); RC.accordions(); };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
  };
})();
