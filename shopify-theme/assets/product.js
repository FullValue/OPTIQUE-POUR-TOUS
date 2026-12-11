/* ==========================================================================
   Fiche produit : choix du coloris (variante), galerie filtrée par coloris,
   lien configurateur, stock magasin (Section Rendering API), barre d'achat fixe.
   Galerie : les médias dont le texte alternatif = nom du coloris sont associés
   à ce coloris (à défaut, tous les médias sont affichés).
   ========================================================================== */
(function () {
  const RC = window.RC = window.RC || {};
  const init = (scope = document) => {
    const root = scope.querySelector("[data-pdp]");
    if (!root || root._pdp) return; root._pdp = 1;
    const $ = s => root.querySelector(s), $$ = s => Array.from(root.querySelectorAll(s));
    const data = JSON.parse($("[data-product-json]").textContent);
    const P = data.product, ci = data.colorIndex;
    const opts = Array.from(P.variants.find(v => v.id === data.selected).options);
    const norm = s => String(s || "").trim().toLowerCase();
    const current = () => P.variants.find(v => v.options.every((o, i) => o === opts[i])) || P.variants.find(v => v.options[ci] === opts[ci]);

    function gallery(color) {
      const views = $$("[data-view]"), thumbs = $$("[data-thumb]");
      let match = views.filter(v => norm(v.dataset.alt) === norm(color));
      if (!match.length) match = views;
      views.forEach(v => { v.hidden = !match.includes(v); v.classList.remove("active"); });
      if (match[0]) match[0].classList.add("active");
      const ids = match.map(v => v.dataset.view);
      let n = 0;
      thumbs.forEach(t => { const on = ids.includes(t.dataset.thumb) && n < 6; if (on) n++; t.hidden = !on; t.classList.toggle("active", t.dataset.thumb === ids[0]); });
      const tw = $(".pdp-thumbs"); if (tw) tw.classList.toggle("hide", n < 2);
    }
    $$("[data-thumb]").forEach(t => t.addEventListener("click", () => {
      $$("[data-thumb]").forEach(x => x.classList.toggle("active", x === t));
      $$("[data-view]").forEach(v => v.classList.toggle("active", v.dataset.view === t.dataset.thumb));
    }));

    async function update(push) {
      const v = current(); if (!v) return;
      const color = v.options[ci];
      $$("[data-opt-btn]").forEach(b => b.setAttribute("aria-pressed", b.dataset.value === opts[+b.dataset.index]));
      $$("[data-colname]").forEach(el => el.textContent = color);
      $$("[data-variant-input]").forEach(i => i.value = v.id);
      $$("[data-price]").forEach(el => el.textContent = RC.money(v.price));
      $$("[data-cfg-link]").forEach(a => { const u = new URL(a.href, location.origin); u.searchParams.set("variant", v.id); a.href = u.pathname + u.search; });
      $$("[data-add-frame]").forEach(b => { b.disabled = !v.available; b.textContent = v.available ? b.dataset.label : b.dataset.soldout; });
      $$("[data-tryon]").forEach(b => b.dataset.color = color);
      const img = v.featured_image ? v.featured_image.src : "";
      $$("[data-sticky-img]").forEach(i => { if (img) i.src = RC.img(img, 200); });
      gallery(color);
      if (push) {
        const u = new URL(location.href); u.searchParams.set("variant", v.id); history.replaceState(null, "", u);
        // stock magasin à jour (Section Rendering API)
        const stock = $("[data-stock]");
        if (stock) {
          try {
            const html = await fetch(`${data.url}?variant=${v.id}&section_id=${root.dataset.section}`).then(r => r.text());
            const n = new DOMParser().parseFromString(html, "text/html").querySelector("[data-stock]");
            if (n) stock.innerHTML = n.innerHTML;
          } catch (e) {}
        }
      }
    }
    $$("[data-opt-btn]").forEach(b => b.addEventListener("click", () => { opts[+b.dataset.index] = b.dataset.value; update(true); }));
    $$("[data-opt-select]").forEach(s => s.addEventListener("change", () => { opts[+s.dataset.index] = s.value; update(true); }));

    // date de livraison estimée (jours ouvrés)
    const est = $("[data-delivery]");
    if (est) {
      const add = n => { const d = new Date(); let k = 0; while (k < n) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) k++; } return d; };
      const f = d => d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
      est.innerHTML = est.dataset.template.replace("{min}", f(add(+est.dataset.min))).replace("{max}", f(add(+est.dataset.max)));
    }

    // barre d'achat fixe
    const sticky = document.querySelector("[data-sticky-buy]"), cta = $("[data-cta]");
    if (sticky && cta && "IntersectionObserver" in window) {
      new IntersectionObserver(([e]) => { const on = !e.isIntersecting && e.boundingClientRect.top < 0; sticky.classList.toggle("show", on); sticky.setAttribute("aria-hidden", !on); }).observe(cta);
    }
    update(false);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => init()); else init();
  document.addEventListener("shopify:section:load", e => init(e.target));
})();
