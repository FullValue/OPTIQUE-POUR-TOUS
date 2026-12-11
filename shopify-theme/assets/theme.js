/* ==========================================================================
   Optique pour tous — thème Shopify : socle commun
   Navigation, recherche prédictive, panier AJAX (monture + options de verres),
   cartes produit, carrousels, modales, accordéons.
   ========================================================================== */
(function () {
  const RC = window.RC = window.RC || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  RC.$ = $; RC.$$ = $$;
  RC.esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  RC.money = cents => {
    const v = cents / 100;
    try { return new Intl.NumberFormat((RC.settings && RC.settings.locale) || "fr", { style: "currency", currency: (RC.settings && RC.settings.currency) || "EUR", minimumFractionDigits: v % 1 ? 2 : 0 }).format(v); }
    catch (e) { return v.toFixed(2) + " €"; }
  };
  RC.store = {
    get: (k, d) => { try { const v = localStorage.getItem("opt_" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: (k, v) => { try { localStorage.setItem("opt_" + k, JSON.stringify(v)); } catch (e) {} }
  };
  RC.swatchImg = code => {
    const p = RC.settings && RC.settings.swatchPattern;
    return p && code ? p.replace("{code}", encodeURIComponent(code)) : "";
  };
  RC.isPng = url => /\.png(\?|$)/i.test(url || "");
  RC.img = (url, w) => {
    if (!url) return "";
    if (url.startsWith("//")) url = "https:" + url;
    if (!w) return url;
    try { const u = new URL(url); u.searchParams.set("width", w); return u.toString(); } catch (e) { return url; }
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


  /* ---------------- Illustrations SVG (formes, aperçus) ---------------- */
  RC.drawFrames = (root = document) => {
    if (!RC.frame) return;
    $$("[data-frame]", root).forEach(el => {
      if (el._drawn) return; el._drawn = 1;
      el.innerHTML = RC.frame(el.dataset.frame || "Rond", el.dataset.color || "BLK", { material: el.dataset.material || "Acétate", lens: el.dataset.lens || "clear", shadow: el.dataset.shadow !== "false", view: el.dataset.view || "front" });
    });
  };

  /* ---------------- Overlay, modales, toast ---------------- */
  RC.lock = on => document.body.classList.toggle("no-scroll", on);
  RC.closeAll = () => {
    $$(".search-panel.show, .drawer.show, .mobile-menu.show").forEach(el => { el.classList.remove("show"); el.setAttribute("aria-hidden", "true"); });
    const o = $("#overlay"); if (o) o.classList.remove("show");
    RC.lock(false);
  };
  RC.openModal = (id, onClose) => {
    const m = typeof id === "string" ? $("#" + id) : id; if (!m) return;
    m.classList.add("show"); RC.lock(true); m._onClose = onClose || m._onClose;
    $$("[data-close-modal]", m).forEach(b => b.onclick = () => RC.closeModal(m));
    m.onclick = e => { if (e.target === m) RC.closeModal(m); };
    const f = $("button, a, input", m); if (f) setTimeout(() => f.focus({ preventScroll: true }), 50);
  };
  RC.closeModal = id => {
    const list = id ? [typeof id === "string" ? $("#" + id) : id] : $$(".modal.show");
    list.filter(Boolean).forEach(m => { m.classList.remove("show"); if (m._onClose) { const f = m._onClose; m._onClose = null; f(); } });
    RC.lock(false);
  };
  RC.toast = (html, ms = 3200) => { const t = $("#toast"); if (!t) return; t.innerHTML = html; t.classList.add("show"); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove("show"), ms); };

  /* ---------------- En-tête : méga-menus, menu mobile ---------------- */
  function initHeader() {
    const nav = $("#nav"), scrim = $("#scrim");
    if (!nav) return;
    let current = null, closeT;
    const open = key => {
      clearTimeout(closeT);
      $$(".mega").forEach(m => m.classList.toggle("show", m.id === "mega-" + key));
      $$("[data-mega]").forEach(b => b.setAttribute("aria-expanded", b.dataset.mega === key));
      document.documentElement.style.setProperty("--nav-top", nav.getBoundingClientRect().top + "px");
      scrim && scrim.classList.add("show"); nav.classList.add("open"); current = key;
      RC.drawFrames($("#mega-" + key));
    };
    const close = () => {
      $$(".mega").forEach(m => m.classList.remove("show"));
      $$("[data-mega]").forEach(b => b.setAttribute("aria-expanded", "false"));
      scrim && scrim.classList.remove("show"); nav.classList.remove("open"); current = null;
    };
    $$("[data-mega]").forEach(b => {
      b.addEventListener("mouseenter", () => open(b.dataset.mega));
      b.addEventListener("click", () => current === b.dataset.mega ? close() : open(b.dataset.mega));
    });
    $$(".nav-links > li > a").forEach(a => a.addEventListener("mouseenter", close));
    $$(".mega").forEach(m => { m.addEventListener("mouseenter", () => clearTimeout(closeT)); m.addEventListener("mouseleave", () => closeT = setTimeout(close, 180)); });
    nav.addEventListener("mouseleave", e => { if (!e.relatedTarget || !e.relatedTarget.closest(".mega")) closeT = setTimeout(close, 180); });
    scrim && scrim.addEventListener("click", close);
    document.addEventListener("keydown", e => { if (e.key === "Escape") { close(); RC.closeAll(); RC.closeModal(); } });

    const mm = $("#mobile-menu");
    $$("[data-open-menu]").forEach(b => b.addEventListener("click", () => { mm.classList.add("show"); mm.setAttribute("aria-hidden", "false"); RC.lock(true); }));
    $$("[data-close-menu]").forEach(b => b.addEventListener("click", () => { mm.classList.remove("show"); mm.setAttribute("aria-hidden", "true"); RC.lock(false); }));
    $$("[data-mm]").forEach(b => b.addEventListener("click", () => {
      const ex = b.getAttribute("aria-expanded") === "true"; b.setAttribute("aria-expanded", !ex); b.nextElementSibling.classList.toggle("show", !ex);
    }));
    const o = $("#overlay"); if (o) o.addEventListener("click", RC.closeAll);
  }

  /* ---------------- Recherche prédictive (API Shopify) ---------------- */
  function initSearch() {
    const sp = $("#search-panel"), si = $("#search-input"), box = $("#search-results");
    if (!sp || !si) return;
    const quick = box.innerHTML;
    $$("[data-open-search]").forEach(b => b.addEventListener("click", e => {
      e.preventDefault(); sp.classList.add("show"); sp.setAttribute("aria-hidden", "false"); $("#overlay").classList.add("show"); setTimeout(() => si.focus(), 250);
    }));
    $$("[data-close-search]").forEach(b => b.addEventListener("click", RC.closeAll));
    let ctl, t;
    si.addEventListener("input", () => {
      clearTimeout(t);
      const q = si.value.trim();
      if (!q) { box.innerHTML = quick; return; }
      t = setTimeout(async () => {
        if (ctl) ctl.abort(); ctl = new AbortController();
        try {
          const url = `${RC.routes.predictive}.json?q=${encodeURIComponent(q)}&resources[type]=product&resources[limit]=10&resources[options][unavailable_products]=last`;
          const res = await fetch(url, { signal: ctl.signal }).then(r => r.json());
          const optType = (RC.settings.optionType || "").toLowerCase();
          const items = ((res.resources && res.resources.results && res.resources.results.products) || []).filter(p => (p.type || "").toLowerCase() !== optType);
          const all = `${RC.routes.search}?q=${encodeURIComponent(q)}&type=product`;
          box.innerHTML = items.length
            ? `<h6>Montures · <a href="${all}">Tout voir</a></h6><div class="search-grid">${items.map(p => `<a class="search-item" href="${p.url}"><img src="${RC.img(p.featured_image && p.featured_image.url || p.image, 300)}" alt="" loading="lazy"><b>${RC.esc(p.title)}</b><span>${RC.esc(p.type || "")} · ${RC.money(Math.round(parseFloat(p.price) * 100))}</span></a>`).join("")}</div>`
            : `<p class="muted">Aucune monture ne correspond à « ${RC.esc(q)} ». Essayez une forme (rond, carré…) ou une couleur.</p>`;
        } catch (e) { if (e.name !== "AbortError") box.innerHTML = `<p class="muted">Recherche indisponible. <a href="${RC.routes.search}?q=${encodeURIComponent(q)}">Lancer la recherche</a></p>`; }
      }, 180);
    });
  }

  /* ======================================================================
     PANIER (API Ajax de Shopify + Section Rendering API)
     Une paire configurée = 1 ligne « monture » + N lignes « options de verres »
     (produits à prix, masqués du catalogue), reliées par la propriété _bundle.
     ====================================================================== */
  const CART_SECTIONS = ["cart-drawer"];
  RC.cart = {
    async request(url, body, isForm) {
      const opts = { method: "POST", headers: { Accept: "application/json" } };
      if (isForm) { body.append("sections", CART_SECTIONS.join(",")); body.append("sections_url", location.pathname); opts.body = body; }
      else { opts.headers["Content-Type"] = "application/json"; opts.body = JSON.stringify(Object.assign({ sections: CART_SECTIONS, sections_url: location.pathname }, body)); }
      const res = await fetch(url, opts);
      const data = await res.json();
      if (!res.ok || data.status) throw new Error(data.description || data.message || "Erreur panier");
      if (data.sections) RC.cart.renderSections(data.sections);
      return data;
    },
    add(items) { return RC.cart.request(RC.routes.cart_add + ".js", { items }); },
    addForm(formData) { return RC.cart.request(RC.routes.cart_add + ".js", formData, true); },
    update(updates) { return RC.cart.request(RC.routes.cart_update + ".js", { updates }); },
    async refresh() {
      const r = await fetch(`${location.pathname}?sections=${CART_SECTIONS.join(",")}`);
      RC.cart.renderSections(await r.json());
    },
    renderSections(sections) {
      const html = sections["cart-drawer"];
      if (!html) return;
      const doc = new DOMParser().parseFromString(html, "text/html");
      ["#cart-body", "#cart-foot"].forEach(sel => { const n = $(sel, doc), o = $(sel); if (n && o) o.innerHTML = n.innerHTML; });
      const meta = $("[data-cart-meta]", doc);
      if (meta) {
        const n = +meta.dataset.count;
        $$("[data-cart-count]").forEach(el => { el.textContent = n || ""; el.dataset.n = n; });
        const orphans = (meta.dataset.orphans || "").split(",").filter(Boolean);
        if (orphans.length) RC.cart.update(Object.fromEntries(orphans.map(k => [k, 0])));
      }
      RC.drawFrames($("#cart-drawer"));
      if ($("#main-cart") && !RC.cart._busyPage) { RC.cart._busyPage = 1; location.reload(); }
    }
  };
  RC.openCart = () => {
    const d = $("#cart-drawer"); if (!d) { location.href = RC.routes.cart; return; }
    d.classList.add("show"); d.setAttribute("aria-hidden", "false"); $("#overlay").classList.add("show"); RC.lock(true);
  };

  function initCart() {
    const meta = $("#cart-drawer [data-cart-meta]");
    if (meta) {
      $$("[data-cart-count]").forEach(el => { el.textContent = +meta.dataset.count || ""; el.dataset.n = meta.dataset.count; });
      const orphans = (meta.dataset.orphans || "").split(",").filter(Boolean);
      if (orphans.length) RC.cart.update(Object.fromEntries(orphans.map(k => [k, 0]))).catch(() => {});
    }
    $$("[data-open-cart]").forEach(b => b.addEventListener("click", e => { e.preventDefault(); RC.openCart(); }));
    // quantités / suppression (drawer + page panier) : toutes les lignes d'une paire bougent ensemble
    document.addEventListener("click", async e => {
      const q = e.target.closest("[data-qty]"), rm = e.target.closest("[data-remove]");
      if (e.target.closest("[data-close-cart]")) { RC.closeAll(); return; }
      if (!q && !rm) return;
      e.preventDefault();
      const el = q || rm;
      const keys = el.dataset.keys.split(",");
      const qty = rm ? 0 : Math.max(0, Math.min(9, +el.dataset.current + +el.dataset.qty));
      el.closest(".line-item") && el.closest(".line-item").classList.add("loading");
      try { await RC.cart.update(Object.fromEntries(keys.map(k => [k, qty]))); }
      catch (err) { RC.toast(RC.esc(err.message)); RC.cart.refresh(); }
    });
    // formulaires « monture seule »
    document.addEventListener("submit", async e => {
      const f = e.target.closest("form[data-ajax-cart]"); if (!f) return;
      e.preventDefault();
      const btn = $("[type=submit]", f); if (btn) btn.disabled = true;
      try { await RC.cart.addForm(new FormData(f)); RC.openCart(); RC.toast(`${RC.icon.check.replace("<svg", '<svg width="16" height="16"')} ${RC.esc(RC.strings.added)}`); }
      catch (err) { RC.toast(RC.esc(err.message)); }
      finally { if (btn) btn.disabled = false; }
    });
  }

  /* ---------------- Cartes produit : pastilles ---------------- */
  function swapCard(b) {
    const card = b.closest(".card"); if (!card) return;
    $$(".swatch-btn", card).forEach(x => x.classList.toggle("active", x === b));
    const img = $(".card-media img", card);
    if (img && b.dataset.img && img.dataset.cur !== b.dataset.img) {
      img.dataset.cur = b.dataset.img; img.removeAttribute("srcset"); img.src = RC.img(b.dataset.img, 600);
      img.classList.toggle("photo", !RC.isPng(b.dataset.img));
    }
    $$("a[data-card-link]", card).forEach(a => a.href = b.dataset.url);
    const t = $(".card-try", card); if (t) t.dataset.color = b.dataset.name;
  }
  document.addEventListener("pointerover", e => { const b = e.target.closest && e.target.closest("[data-swatch]"); if (b) swapCard(b); });
  document.addEventListener("click", e => { const b = e.target.closest("[data-swatch]"); if (b) { e.preventDefault(); swapCard(b); } });

  /* ---------------- Carrousels horizontaux ---------------- */
  RC.initShelf = (shelf, prev, next) => {
    if (!shelf || !prev || !next || shelf._shelf) return; shelf._shelf = 1;
    const upd = () => { prev.disabled = shelf.scrollLeft < 8; next.disabled = shelf.scrollLeft + shelf.clientWidth >= shelf.scrollWidth - 8; };
    const step = () => (shelf.firstElementChild ? shelf.firstElementChild.getBoundingClientRect().width + 20 : 300) * 2;
    prev.onclick = () => shelf.scrollBy({ left: -step(), behavior: "smooth" });
    next.onclick = () => shelf.scrollBy({ left: step(), behavior: "smooth" });
    shelf.addEventListener("scroll", upd, { passive: true }); window.addEventListener("resize", upd); upd(); setTimeout(upd, 300);
  };
  function initShelves(root = document) {
    $$("[data-shelf-wrap]", root).forEach(w => {
      const visible = $$(".shelf", w).filter(s => !s.hidden);
      visible.forEach(s => RC.initShelf(s, $("[data-shelf-prev]", w), $("[data-shelf-next]", w)));
    });
    // onglets (ex. meilleures ventes optique / solaire / lumière bleue)
    $$("[data-tabs]", root).forEach(tabs => {
      if (tabs._tabs) return; tabs._tabs = 1;
      const wrap = tabs.closest("section");
      $$("button[data-tab]", tabs).forEach(b => b.addEventListener("click", () => {
        $$("button[data-tab]", tabs).forEach(x => x.setAttribute("aria-pressed", x === b));
        $$("[data-tab-panel]", wrap).forEach(p => {
          const on = p.dataset.tabPanel === b.dataset.tab; p.hidden = !on;
          if (on) { p._shelf = 0; p.scrollLeft = 0; RC.initShelf(p, $("[data-shelf-prev]", wrap), $("[data-shelf-next]", wrap)); }
        });
        const more = $("[data-tab-more]", wrap); if (more && b.dataset.url) more.href = b.dataset.url;
      }));
    });
  }

  /* ---------------- Diaporama (accueil) ---------------- */
  function initSlideshow(root = document) {
    $$("[data-slideshow]", root).forEach(hero => {
      if (hero._ss) return; hero._ss = 1;
      const track = $(".hero-track", hero), slides = $$(".slide", hero), dots = $$(".dot", hero), play = $("[data-play]", hero);
      if (slides.length < 2) return;
      let i = 0, timer = null, playing = hero.dataset.autoplay === "true" && !matchMedia("(prefers-reduced-motion: reduce)").matches;
      const ms = (+hero.dataset.speed || 6) * 1000;
      const show = n => {
        i = (n + slides.length) % slides.length;
        track.style.transform = "translateX(-" + (i * 100) + "%)";
        slides.forEach((s, j) => { s.setAttribute("aria-hidden", j !== i); s.inert = j !== i; });
        dots.forEach((d, j) => { d.classList.remove("active"); void d.offsetWidth; d.classList.toggle("active", j === i); d.setAttribute("aria-selected", j === i); });
        RC.drawFrames(slides[i]);
        clearTimeout(timer); if (playing) timer = setTimeout(() => show(i + 1), ms);
      };
      const setPlay = p => { playing = p; hero.classList.toggle("paused", !p); if (play) { play.innerHTML = p ? RC.icon.pause : RC.icon.play; play.setAttribute("aria-label", p ? "Mettre en pause" : "Lecture"); } show(i); };
      dots.forEach((d, j) => d.addEventListener("click", () => show(j)));
      if (play) play.addEventListener("click", () => setPlay(!playing));
      let sx = null;
      track.addEventListener("touchstart", e => { sx = e.touches[0].clientX; }, { passive: true });
      track.addEventListener("touchend", e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) show(i + (dx < 0 ? 1 : -1)); sx = null; });
      document.addEventListener("visibilitychange", () => { if (document.hidden) clearTimeout(timer); else show(i); });
      hero.addEventListener("shopify:block:select", e => { const j = slides.indexOf(e.target); if (j >= 0) { setPlay(false); show(j); } });
      setPlay(playing);
    });
  }

  /* ---------------- Apparition au scroll ---------------- */
  RC.reveal = (root = document) => {
    const els = $$(".reveal:not(.in)", root);
    if (!("IntersectionObserver" in window) || window.Shopify && Shopify.designMode) { els.forEach(e => e.classList.add("in")); return; }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    els.forEach(e => io.observe(e));
  };

  /* ---------------- Accordéons ---------------- */
  RC.accordions = (root = document) => $$(".acc-item > button", root).forEach(b => {
    if (b._acc) return; b._acc = 1;
    b.addEventListener("click", () => b.setAttribute("aria-expanded", b.getAttribute("aria-expanded") !== "true"));
  });

  /* ---------------- Cookies (bannière du thème, optionnelle) ---------------- */
  function initCookies() {
    const ck = $("#cookie"); if (!ck) return;
    const api = window.Shopify && Shopify.customerPrivacy;
    if (RC.store.get("cookies", null) === null) setTimeout(() => ck.classList.add("show"), 1200);
    $$("[data-cookie]", ck).forEach(b => b.addEventListener("click", () => {
      const ok = b.dataset.cookie === "accept";
      RC.store.set("cookies", b.dataset.cookie); ck.classList.remove("show");
      if (api && api.setTrackingConsent) api.setTrackingConsent({ analytics: ok, marketing: ok, preferences: ok, sale_of_data: ok }, () => {});
    }));
    $$("[data-cookie-settings]").forEach(b => b.addEventListener("click", e => { e.preventDefault(); ck.classList.add("show"); }));
  }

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

  /* ---------------- Initialisation (et rechargement dans l'éditeur) ---------------- */
  RC.init = (root = document) => { RC.drawFrames(root); initShelves(root); initSlideshow(root); RC.reveal(root); RC.accordions(root); };
  // Arrivée depuis la page offre (?offre=1) : le configurateur s'ouvre en mode « offre 2 paires »
  try { if (new URLSearchParams(location.search).has("offre")) RC.store.set("mode", "offre"); } catch (e) {}
  // Avis qui défilent : bouton pause / lecture
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-marquee-toggle]"); if (!b) return;
    const box = b.closest(".shopify-section, section").querySelector("[data-marquee]"); if (!box) return;
    const p = box.classList.toggle("paused");
    b.innerHTML = p ? RC.icon.play : RC.icon.pause;
    b.setAttribute("aria-label", p ? "Relancer le défilement des avis" : "Mettre en pause le défilement des avis");
  });
  const boot = () => { initHeader(); initSearch(); initCart(); initCookies(); if (!window.Shopify?.designMode) initFooterCurtain(); RC.init(); document.dispatchEvent(new CustomEvent("rc:ready")); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
  document.addEventListener("shopify:section:load", e => { RC.init(e.target); if (e.target.querySelector("#nav")) initHeader(); });
})();
