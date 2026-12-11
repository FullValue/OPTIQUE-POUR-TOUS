/* ==========================================================================
   Magasins : localisateur (carte stylisée FR/BE, recherche, « Autour de moi »)
   et prise de rendez-vous. Données : snippet stores-json (métaobjets « magasin »).
   ========================================================================== */
(function () {
  const RC = window.RC = window.RC || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => RC.esc(s);
  RC.norm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const readStores = () => { const el = $("[data-stores-json]"); try { return el ? JSON.parse(el.textContent) : []; } catch (e) { return []; } };
  const hh = v => `${Math.floor(v)}h${v % 1 ? String(Math.round(v % 1 * 60)).padStart(2, "0") : ""}`;
  const isOpen = s => { const d = new Date(), day = d.getDay(), h = d.getHours() + d.getMinutes() / 60; if (day === 0 && !s.sunday) return false; return h >= s.hours[0] && h < s.hours[1]; };
  const dist = (a, b) => { const R = 6371, dLat = (b.lat - a.lat) * Math.PI / 180, dLng = (b.lng - a.lng) * Math.PI / 180; const x = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) * Math.sin(dLng / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); };

  /* ---------------- Localisateur ---------------- */
  function initLocator(root) {
    if (!root || root._loc) return; root._loc = 1;
    const STORES = readStores();
    const rdvUrl = root.dataset.rdvUrl || "";
    let country = RC.store.get("country", STORES[0] ? STORES[0].country : "FR"), me = null, active = null;
    if (!STORES.some(s => s.country === country) && STORES[0]) country = STORES[0].country;
    const map = $("[data-map]", root), list = $("[data-list]", root), q = $("[data-q]", root), msg = $("[data-geo-msg]", root);

    const B = { minLng: -5.6, maxLng: 8.6, minLat: 42.0, maxLat: 51.8 };
    const k = Math.cos(47 * Math.PI / 180), W = (B.maxLng - B.minLng) * k, H = B.maxLat - B.minLat, ratio = H / W;
    const proj = (lng, lat) => [((lng - B.minLng) * k) / W * 100, (B.maxLat - lat) / H * 100];
    const poly = pts => pts.map(([a, b]) => { const [x, y] = proj(a, b); return x + "," + (y * ratio); }).join(" ");
    const FR = [[2.37,51.05],[4.2,50.0],[4.8,49.8],[5.8,49.55],[6.4,49.45],[8.2,48.97],[7.6,47.6],[6.9,47.4],[6.1,46.2],[7.0,45.9],[6.8,44.4],[7.5,43.8],[6.0,43.1],[4.8,43.4],[3.1,43.1],[3.1,42.45],[1.7,42.5],[-1.8,43.4],[-1.2,44.6],[-1.2,46.2],[-2.2,47.1],[-4.7,47.9],[-4.6,48.6],[-1.6,48.7],[-1.9,49.7],[0.2,49.5],[1.5,50.2]];
    const BE = [[2.55,51.09],[3.4,51.35],[4.4,51.4],[5.8,51.15],[6.1,50.7],[6.4,50.3],[5.8,49.55],[4.8,49.8],[4.2,50.0]];
    const CORSE = [[9.4,43.0],[9.55,42.1],[9.2,41.4],[8.6,41.9],[8.7,42.6]];
    map.innerHTML = `<svg class="country" viewBox="0 0 100 ${ratio * 100}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <defs><pattern id="dots" width="1.6" height="1.6" patternUnits="userSpaceOnUse"><circle cx=".8" cy=".8" r=".28" fill="#c7d0d8"/></pattern></defs>
      ${[FR, BE, CORSE].map(p => `<polygon points="${poly(p)}" fill="#fff" stroke="#d2d8de" stroke-width=".4" stroke-linejoin="round"/><polygon points="${poly(p)}" fill="url(#dots)"/>`).join("")}</svg><div data-pins></div>`;
    map.style.aspectRatio = `100 / ${ratio * 100}`;

    function render() {
      $$("[data-country]", root).forEach(b => b.setAttribute("aria-selected", b.dataset.country === country));
      const n = RC.norm(q.value).trim();
      let rows = STORES.filter(s => s.country === country && (!n || RC.norm(`${s.name} ${s.city} ${s.zip} ${s.address}`).includes(n)));
      if (me) rows = rows.map(s => ({ ...s, d: dist(me, s) })).sort((a, b) => a.d - b.d);
      list.innerHTML = rows.length ? rows.map(s => {
        const open = isOpen(s);
        return `<div class="store-card${active === s.id ? " active" : ""}" data-id="${esc(s.id)}" tabindex="0" role="button" aria-label="${esc(s.name)}">
          <h4>${esc(s.name)}${s.d != null ? `<span class="small muted" style="font-weight:400">${s.d.toFixed(1)} km</span>` : ""}</h4>
          <div class="addr">${esc(s.address)}, ${esc(s.zip)} ${esc(s.city)}</div>
          <div class="row"><span class="${open ? "open-now" : "closed-now"}">${open ? "Ouvert" : "Fermé"}</span><span class="muted">${open ? "jusqu’à " + hh(s.hours[1]) : "Ouvre à " + hh(s.hours[0])} · Lun–Sam${s.sunday ? " et dim." : ""}</span></div>
          <div class="row">${rdvUrl ? `<a class="btn small" href="${rdvUrl}?store=${encodeURIComponent(s.id)}">Prendre RDV</a>` : ""}<a class="link-arrow small" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address + " " + s.zip + " " + s.city)}" target="_blank" rel="noopener">Itinéraire</a>${s.phone ? `<a class="small" href="tel:${esc(s.phone.replace(/\s/g, ""))}">${esc(s.phone)}</a>` : ""}</div>
        </div>`;
      }).join("") : `<div class="empty-state"><b style="color:var(--text)">Aucun magasin trouvé</b><p>Essayez une ville voisine ou un autre code postal.</p><button class="btn gray small" data-all>Voir tous les magasins</button></div>`;
      const all = $("[data-all]", root); if (all) all.onclick = () => { q.value = ""; render(); };
      $$(".store-card", list).forEach(c => { c.onclick = e => { if (!e.target.closest("a")) select(c.dataset.id); }; c.onkeydown = e => { if (e.key === "Enter") select(c.dataset.id); }; });
      $("[data-pins]", map).innerHTML = STORES.filter(s => s.lat && s.lng).map(s => { const [x, y] = proj(s.lng, s.lat); return `<button class="pin${active === s.id ? " active" : ""}" data-pin="${esc(s.id)}" style="left:${x}%;top:${y}%" aria-label="${esc(s.name)}"><i></i><span>${esc(s.name)}</span></button>`; }).join("") +
        (me ? (() => { const [x, y] = proj(me.lng, me.lat); return `<span class="me-pin" style="left:${x}%;top:${y}%" title="Vous êtes ici"></span>`; })() : "");
      $$("[data-pin]", map).forEach(p => p.onclick = () => { const s = STORES.find(x => x.id === p.dataset.pin); if (s) country = s.country; select(p.dataset.pin, true); });
    }
    function select(id, scroll) {
      active = id; render();
      if (scroll) { const c = $(`.store-card[data-id="${CSS.escape(id)}"]`, list); if (c) c.scrollIntoView({ behavior: "smooth", block: "nearest" }); }
    }
    q.addEventListener("input", render);
    $$("[data-country]", root).forEach(b => b.onclick = () => { country = b.dataset.country; RC.store.set("country", country); active = null; render(); });
    $("[data-near]", root).onclick = () => {
      if (!navigator.geolocation) { msg.textContent = "La géolocalisation n’est pas disponible sur cet appareil."; return; }
      msg.textContent = "Localisation en cours…";
      navigator.geolocation.getCurrentPosition(pos => {
        me = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        const nearest = STORES.map(s => ({ s, d: dist(me, s) })).sort((a, b) => a.d - b.d)[0];
        if (nearest) { country = nearest.s.country; active = nearest.s.id; }
        msg.innerHTML = `Magasins classés par distance. <button class="link-arrow" data-clear-geo>Effacer la position</button>`;
        $("[data-clear-geo]", root).onclick = () => { me = null; msg.textContent = "Votre position sert uniquement à classer les magasins les plus proches."; render(); };
        render();
      }, () => { msg.textContent = "Position refusée. Saisissez une ville ou un code postal."; }, { timeout: 8000 });
    };
    render();
  }

  /* ---------------- Prise de rendez-vous (formulaire de contact Shopify) ---------------- */
  function initRdv(root) {
    if (!root || root._rdv) return; root._rdv = 1;
    const STORES = readStores(), I = RC.icon;
    const done = $("[data-rdv-done]", root);
    if (done) {
      // Formulaire envoyé : récapitulatif + fichier calendrier
      const last = RC.store.get("rdv_last", null);
      if (last) {
        const start = new Date(last.start), end = new Date(start.getTime() + 30 * 60000), f = x => x.toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
        const ics = `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//${last.shop}//RDV//FR\r\nBEGIN:VEVENT\r\nUID:${Date.now()}@rdv\r\nDTSTAMP:${f(new Date())}\r\nDTSTART:${f(start)}\r\nDTEND:${f(end)}\r\nSUMMARY:${last.motif} – ${last.shop}\r\nLOCATION:${last.location}\r\nEND:VEVENT\r\nEND:VCALENDAR`;
        $("[data-rdv-when]", root).innerHTML = `${esc(last.motif)} le <b>${start.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })} à ${hh(start.getHours() + start.getMinutes() / 60)}</b><br>${esc(last.location)}`;
        const a = $("[data-rdv-ics]", root); a.href = "data:text/calendar;charset=utf-8," + encodeURIComponent(ics); a.hidden = false;
      }
      return;
    }
    const form = $("form", root); if (!form || !STORES.length) return;
    const motifs = $$("[data-motif]", root).map(el => ({ id: el.value, name: el.dataset.name }));
    const P = new URLSearchParams(location.search);
    const country = RC.store.get("country", "FR");
    const sorted = STORES.slice().sort((a, b) => (a.country === country ? -1 : 0) - (b.country === country ? -1 : 0));
    const st = { store: (STORES.find(s => s.id === P.get("store")) || sorted[0]).id, day: null, slot: null };
    const sel = $("[data-store]", root);
    sel.innerHTML = sorted.map(s => `<option value="${esc(s.id)}" ${s.id === st.store ? "selected" : ""}>${esc(s.name)} – ${esc(s.city)}</option>`).join("");
    sel.onchange = () => { st.store = sel.value; st.slot = null; renderDays(); };
    const pm = P.get("motif"); if (pm) { const r = $(`[data-motif][value="${CSS.escape(pm)}"]`, root); if (r) r.checked = true; }
    $$("[data-motif]", root).forEach(i => i.onchange = summary);
    const store = () => STORES.find(s => s.id === st.store);
    const motif = () => { const r = $("[data-motif]:checked", root); return motifs.find(m => r && m.id === r.value) || motifs[0]; };
    const days = [...Array(+root.dataset.days || 14)].map((_, i) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i); return d; });
    const closed = (d, s) => d.getDay() === 0 && !s.sunday;

    function renderDays() {
      const s = store();
      if (st.day === null || closed(days[st.day], s)) st.day = days.findIndex(d => !closed(d, s));
      $("[data-days]", root).innerHTML = days.map((d, i) => `<button type="button" class="day" data-i="${i}" ${closed(d, s) ? "disabled" : ""} aria-pressed="${st.day === i}"><span>${d.toLocaleDateString("fr-FR", { weekday: "short" })}</span><b>${d.getDate()}</b><span>${d.toLocaleDateString("fr-FR", { month: "short" })}</span></button>`).join("");
      $$("[data-days] .day", root).forEach(b => b.onclick = () => { st.day = +b.dataset.i; st.slot = null; renderDays(); });
      const now = new Date(), slots = [];
      for (let h = s.hours[0]; h < s.hours[1] - .25; h += .5) slots.push(h);
      $("[data-slots]", root).innerHTML = slots.map(h => { const t = `${Math.floor(h)}:${h % 1 ? "30" : "00"}`; const past = st.day === 0 && h <= now.getHours() + now.getMinutes() / 60 + .5; return `<button type="button" class="slot" data-t="${t}" ${past ? "disabled" : ""} aria-pressed="${st.slot === t}">${t.replace(":", "h")}</button>`; }).join("") || `<p class="muted">Plus de créneau ce jour-là.</p>`;
      $$("[data-slots] .slot", root).forEach(b => b.onclick = () => { st.slot = b.dataset.t; $$("[data-slots] .slot", root).forEach(x => x.setAttribute("aria-pressed", x === b)); summary(); });
      summary();
    }
    function summary() {
      const s = store(), m = motif(), d = days[st.day];
      $("[data-summary]", root).innerHTML = `<h4>Votre demande</h4><dl>
        <div><dt>Magasin</dt><dd>${esc(s.name)}</dd></div><div><dt>Adresse</dt><dd>${esc(s.address)}, ${esc(s.city)}</dd></div>
        <div><dt>Motif</dt><dd>${esc(m ? m.name : "")}</dd></div><div><dt>Date</dt><dd>${d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}</dd></div>
        <div><dt>Heure</dt><dd>${st.slot ? st.slot.replace(":", "h") : "—"}</dd></div></dl>
        <p class="tiny">${esc(root.dataset.note || "")}</p>`;
    }
    renderDays();

    form.addEventListener("submit", e => {
      if (!st.slot) { e.preventDefault(); RC.toast("Choisissez un horaire."); return; }
      let ok = true;
      $$("input[required]", form).forEach(i => { const bad = !i.value.trim() || (i.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(i.value)); i.closest(".field").classList.toggle("has-error", bad); if (bad) ok = false; });
      if (!ok) { e.preventDefault(); return; }
      const s = store(), m = motif(), d = new Date(days[st.day]); const [H, M] = st.slot.split(":"); d.setHours(+H, +M);
      const when = `${d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })} à ${st.slot.replace(":", "h")}`;
      $("[name='contact[Magasin]']", form).value = `${s.name} – ${s.address}, ${s.zip} ${s.city}`;
      $("[name='contact[Rendez-vous]']", form).value = when;
      $("[name='contact[Motif]']", form).value = m ? m.name : "";
      $("[name='contact[body]']", form).value = `Demande de rendez-vous : ${m ? m.name : ""} — ${when} — ${s.name}`;
      RC.store.set("rdv_last", { start: d.toISOString(), motif: m ? m.name : "", location: `${s.name}, ${s.address}, ${s.zip} ${s.city}`, shop: root.dataset.shop || "" });
    });
  }

  const init = (root = document) => { initLocator($("[data-store-locator]", root)); initRdv($("[data-rdv]", root)); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => init()); else init();
  document.addEventListener("shopify:section:load", e => init(e.target));
})();
