/* ==========================================================================
   Configurateur de verres (devis §4, §5, §6)
   Gabarit : templates/product.configurateur.json → /products/<handle>?view=configurateur
   Chaque supplément payant est une variante du produit « Options de verres » :
   le prix affiché ici est donc celui facturé au checkout.
   Ajout au panier : options (JSON) puis monture (FormData, avec les fichiers
   d'ordonnance en propriétés de ligne), reliées par la propriété _bundle.
   ========================================================================== */
(function () {
  const RC = window.RC = window.RC || {};
  const init = () => {
    const root = document.querySelector("[data-configurator]");
    if (!root || root._cfg) return; root._cfg = 1;
    const $ = s => root.querySelector(s), $$ = s => Array.from(root.querySelectorAll(s));
    const D = JSON.parse(root.querySelector("[data-cfg-json]").textContent);
    const G = D.groups, I = RC.icon, esc = RC.esc;
    const P = new URLSearchParams(location.search);
    const replaceKeys = (P.get("replace") || "").split(",").filter(Boolean);
    let saved = {}; try { saved = JSON.parse(P.get("cfg") || "{}"); } catch (e) {}

    let variant = D.product.variants.find(v => String(v.id) === P.get("variant")) || D.product.variants.find(v => v.id === D.product.selected) || D.product.variants[0];
    const first = (list, id) => (list.find(o => o.id === id) || list[0] || {}).id;
    const cfg = Object.assign({
      correction: first(G.correction, "unifocal"),
      usage: first(G.usage, D.product.sun ? "soleil" : "clair"),
      index: first(G.index),
      tint: first(G.tints),
      tintStyle: first(G.tintStyles),
      treatments: G.treatments.filter(t => t.included || (t.id === "blue" && D.product.blue)).map(t => t.id)
    }, saved);
    const rx = { mode: "upload", files: [], mutuelle: false, mutFiles: [] };
    /* ---------- Mode de règlement : en ligne, ou demande « offre 2 paires » à 0 € finalisée en magasin ---------- */
    const O = D.offer;
    let pay = O && (P.get("mode") === "offre" || RC.store.get("mode", "") === "offre" || saved._mode === "offre") ? "offre" : "ligne";
    delete saved._mode; delete cfg._mode;
    const offer = () => pay === "offre";
    if (O && replaceKeys.length && pay === "offre") O.count = Math.max(0, O.count - 1); // modification d'une paire déjà demandée
    const get = (list, id) => list.find(o => o.id === id) || {};
    const isNeutral = () => !!get(G.correction, cfg.correction).neutral;
    const corrections = () => offer() ? G.correction.filter(o => !o.neutral) : G.correction;
    const isSun = () => get(G.usage, cfg.usage).sun;
    const freeBlue = t => t.id === "blue" && D.product.blue;

    const ALL = ["correction", "verres", "options", "ordonnance", "recap"];
    const LABELS = { correction: "Correction", verres: "Verres", options: "Options", ordonnance: "Ordonnance", recap: "Récapitulatif" };
    const steps = () => ALL.filter(s => !(s === "ordonnance" && isNeutral()));
    let cur = 0;
    if (location.hash === "#ordonnance") cur = steps().indexOf("ordonnance");

    const priceTag = (o, incl) => { incl = incl || offer(); return `<span class="opt-price${!o.price || incl ? " incl" : ""}">${incl || !o.price ? "Inclus" : "+ " + RC.money(o.price)}${o.missing ? ' <span class="option-note">(variante introuvable)</span>' : ""}</span>`; };
    const radioOpts = (sel, list, key, ico) => {
      $(sel).innerHTML = list.map(o => `<label class="opt"><input type="radio" name="${key}" value="${esc(o.id)}" ${cfg[key] === o.id ? "checked" : ""}>${ico ? `<span class="opt-ico">${ico(o)}</span>` : ""}<span class="opt-main"><b>${esc(o.name)}</b><span>${esc(o.desc || "")}</span></span>${priceTag(o)}</label>`).join("");
      $$(`${sel} input`).forEach(i => i.onchange = () => { cfg[key] = i.value; renderAll(); });
    };

    /* ---------- Ordonnance : listes de valeurs ---------- */
    const range = (a, b, s, f) => { const r = []; for (let v = a; v <= b + 1e-9; v += s) r.push(f(+v.toFixed(2))); return r; };
    const signed = v => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(2);
    const fill = (name, vals, def) => $$(`[data-rx="${name}"]`).forEach(s => s.innerHTML = vals.map(v => `<option value="${v[0]}" ${v[0] === def ? "selected" : ""}>${v[1]}</option>`).join(""));
    ["od", "og"].forEach(e => {
      fill(e + "_sph", range(-12, 8, .25, v => [String(v), signed(v)]), "0");
      fill(e + "_cyl", range(-6, 0, .25, v => [String(v), signed(v)]), "0");
      fill(e + "_axe", [["", "—"]].concat(range(0, 180, 1, v => [String(v), v + "°"])), "");
      fill(e + "_add", [["", "—"]].concat(range(.75, 3.5, .25, v => [String(v), signed(v)])), "");
    });
    $("[data-rx=ep]").innerHTML = `<option value="">Je ne sais pas</option>` + range(50, 76, .5, v => `<option>${v}</option>`).join("");
    $("[data-rx=date]").max = new Date().toISOString().slice(0, 10);
    const rxVal = n => $(`[data-rx="${n}"]`).value;
    const maxSph = () => Math.max(...["od", "og"].map(e => Math.abs(+rxVal(e + "_sph")) + Math.abs(+rxVal(e + "_cyl")) / 2));
    const suggestedIndex = () => {
      const m = maxSph();
      const sorted = G.index.slice().sort((a, b) => (a.max || 99) - (b.max || 99));
      return (sorted.find(o => m <= (o.max || 99)) || sorted[sorted.length - 1] || {}).id;
    };
    $$("[data-rx-manual] select").forEach(s => s.addEventListener("change", () => { if (rx.mode === "manual") { cfg.index = suggestedIndex() || cfg.index; renderAll(); } }));

    /* ---------- Fichiers ---------- */
    const fmtSize = n => n > 1e6 ? (n / 1e6).toFixed(1) + " Mo" : Math.round(n / 1e3) + " Ko";
    function bindFiles(input, listEl, arr) {
      const draw = () => {
        listEl.innerHTML = arr.map((f, i) => `<div class="file-row">${f.type.startsWith("image/") ? `<img src="${f.url}" alt="">` : `<span class="fi">PDF</span>`}<span class="fn">${esc(f.name)}<br><span class="fs">${fmtSize(f.size)}</span></span><button type="button" class="remove" data-i="${i}" style="margin:0">Retirer</button></div>`).join("");
        listEl.querySelectorAll("[data-i]").forEach(b => b.onclick = () => { arr.splice(+b.dataset.i, 1); draw(); renderSummary(); });
      };
      const add = files => {
        [...files].forEach(f => {
          if (arr.length >= 3) { RC.toast("3 fichiers maximum."); return; }
          if (f.size > 10e6) { RC.toast(`« ${esc(f.name)} » dépasse 10 Mo.`); return; }
          if (!/^image\/|application\/pdf/.test(f.type)) { RC.toast("Formats acceptés : photo ou PDF."); return; }
          arr.push({ name: f.name, size: f.size, type: f.type, url: f.type.startsWith("image/") ? URL.createObjectURL(f) : "", file: f });
        });
        draw(); renderSummary();
      };
      input.addEventListener("change", e => { add(e.target.files); e.target.value = ""; });
      const zone = input.closest(".dropzone");
      ["dragenter", "dragover"].forEach(ev => zone.addEventListener(ev, e => { e.preventDefault(); zone.classList.add("drag"); }));
      ["dragleave", "drop"].forEach(ev => zone.addEventListener(ev, e => { e.preventDefault(); zone.classList.remove("drag"); }));
      zone.addEventListener("drop", e => add(e.dataTransfer.files));
    }
    bindFiles($("[data-rx-files]"), $("[data-rx-list]"), rx.files);
    bindFiles($("[data-mut-files]"), $("[data-mut-list]"), rx.mutFiles);
    $("[data-mutuelle]").onchange = e => { rx.mutuelle = e.target.checked; $("[data-mutuelle-box]").classList.toggle("hide", !rx.mutuelle); };

    /* ---------- Monture (coloris) ---------- */
    function renderColors() {
      const box = $("[data-cfg-colors]"); if (!box) return;
      box.innerHTML = D.product.variants.map(v => `<button type="button" aria-pressed="${v === variant}" title="${esc(v.color)}${v.available ? "" : " (épuisé)"}" data-v="${v.id}" style="background:#bbb ${RC.swatchImg(v.code) ? `url('${RC.swatchImg(v.code)}') center/cover` : ""}${v.available ? "" : ";opacity:.35"}"></button>`).join("");
      box.querySelectorAll("button").forEach(b => b.onclick = () => {
        variant = D.product.variants.find(v => String(v.id) === b.dataset.v);
        const u = new URL(location.href); u.searchParams.set("variant", variant.id); history.replaceState(null, "", u);
        renderColors(); renderSummary();
      });
      $("[data-cfg-colorname]").textContent = variant.color;
    }

    /* ---------- Rendu des étapes ---------- */
    function renderAll() {
      const lensIco = o => RC.frame ? RC.frame("Rond", "ARG", { material: "Métal", lens: o.sun ? "sun" : o.photo ? "#7a8597" : "clear", shadow: false }) : "";
      if (offer() && isNeutral()) cfg.correction = (corrections()[0] || {}).id;
      radioOpts("[data-opt=correction]", corrections(), "correction", o => o.neutral ? I.sparkle : o.id === "progressif" ? I.glasses : o.id === "lecture" ? I.doc : I.eye);
      radioOpts("[data-opt=usage]", G.usage, "usage", lensIco);
      $("[data-group=tint]").classList.toggle("hide", !isSun());
      $("[data-opt=tint]").innerHTML = G.tints.map(t => `<label class="tint-opt"><input type="radio" name="tint" value="${esc(t.id)}" ${cfg.tint === t.id ? "checked" : ""}><span class="tint-dot" style="background:linear-gradient(180deg,${RC.mix ? RC.mix(t.hex, "#000", .2) : t.hex},${RC.mix ? RC.mix(t.hex, "#fff", .25) : t.hex})"></span>${esc(t.name)}</label>`).join("");
      $$("[data-opt=tint] input").forEach(i => i.onchange = () => { cfg.tint = i.value; renderAll(); });
      radioOpts("[data-opt=tintStyle]", G.tintStyles, "tintStyle");
      $("[data-group=index]").classList.toggle("hide", isNeutral());
      radioOpts("[data-opt=index]", G.index, "index", o => `<span class="thickness" style="height:30px"><i style="height:${Math.round(30 * (o.thick || 1))}px"></i></span>`);
      if (rx.mode === "manual" && suggestedIndex()) $("[data-index-hint]").innerHTML = `D’après votre ordonnance, nous recommandons <b>${esc(get(G.index, suggestedIndex()).name)}</b>.`;
      $("[data-opt=treatments]").innerHTML = G.treatments.map(t => `<label class="opt${t.included ? " selected" : ""}"><input type="checkbox" value="${esc(t.id)}" ${cfg.treatments.includes(t.id) ? "checked" : ""} ${t.included ? "disabled" : ""}><span class="opt-ico">${t.included ? I.check : I.sparkle}</span><span class="opt-main"><b>${esc(t.name)}</b><span>${esc(t.desc || "")}</span></span>${priceTag(t, t.included || freeBlue(t))}</label>`).join("");
      $$("[data-opt=treatments] input").forEach(i => i.onchange = () => { cfg.treatments = i.checked ? [...cfg.treatments, i.value] : cfg.treatments.filter(x => x !== i.value); renderSummary(); });
      $("[data-opt=rxmode]").innerHTML = [["upload", "Importer", "Photo ou PDF", I.upload], ["manual", "Saisir", "Je recopie mes valeurs", I.doc], offer() ? ["later", "En magasin", O.later, I.store || I.clock] : ["later", "Plus tard", "Après la commande", I.clock]]
        .map(([v, b, s, i]) => `<label class="opt"><input type="radio" name="rxmode" value="${v}" ${rx.mode === v ? "checked" : ""}><span class="opt-ico">${i}</span><span class="opt-main"><b>${b}</b><span>${s}</span></span></label>`).join("");
      $$("[data-opt=rxmode] input").forEach(i => i.onchange = () => { rx.mode = i.value; showRx(); renderAll(); });
      $$(".add-col").forEach(td => td.classList.toggle("hide", cfg.correction !== "progressif"));
      // Mutuelle : obligatoire pour l'offre (vérification des droits)
      const mutCb = $("[data-mutuelle]");
      if (offer()) { mutCb.checked = true; rx.mutuelle = true; }
      $("[data-mut-check]").classList.toggle("hide", offer());
      $("[data-mut-offer]").classList.toggle("hide", !offer());
      $("[data-mut-title]").textContent = offer() ? "Votre mutuelle" : "Prise en charge (facultatif)";
      $("[data-mutuelle-box]").classList.toggle("hide", !rx.mutuelle);
      renderSummary();
    }
    const showRx = () => ["upload", "manual", "later"].forEach(m => $(`[data-rx-${m}]`).classList.toggle("hide", m !== rx.mode));

    // Lignes d'options payantes correspondant à la configuration
    function chosen() {
      const out = [];
      if (offer()) return out; // tout est inclus dans l'offre : aucune option facturée
      const push = (o, label) => { if (o && o.variant && o.price && !o.included) out.push({ id: o.variant, price: o.price, label: label || o.name }); };
      push(get(G.correction, cfg.correction));
      if (!isNeutral()) push(get(G.index, cfg.index));
      push(get(G.usage, cfg.usage));
      if (isSun()) push(get(G.tintStyles, cfg.tintStyle), "Teinte " + get(G.tintStyles, cfg.tintStyle).name.toLowerCase());
      cfg.treatments.forEach(id => { const t = get(G.treatments, id); if (!freeBlue(t)) push(t); });
      return out;
    }
    const total = () => offer() ? 0 : variant.price + chosen().reduce((a, o) => a + o.price, 0);
    const lensForPreview = () => isSun() ? (cfg.tintStyle === "miroir" ? "mirror" : get(G.tints, cfg.tint).hex) : get(G.usage, cfg.usage).photo ? "#8a93a3" : "clear";
    const label = () => {
      const parts = [get(G.correction, cfg.correction).name];
      if (!isNeutral()) parts.push(get(G.index, cfg.index).name);
      parts.push(get(G.usage, cfg.usage).name);
      if (isSun()) parts.push(`${get(G.tints, cfg.tint).name} ${(get(G.tintStyles, cfg.tintStyle).name || "").toLowerCase()}`);
      return parts.filter(Boolean).join(" · ");
    };
    const treatLabel = () => cfg.treatments.map(id => get(G.treatments, id).name).filter(Boolean).join(", ");

    function renderSummary() {
      const s = $("[data-summary]");
      const line = (l, v, p) => `<div><dt>${l}</dt><dd>${esc(v)}${p ? ` <span class="muted">+${RC.money(p)}</span>` : ""}</dd></div>`;
      const extras = chosen();
      const shape = D.product.shape === "Masque" ? "Carré" : (D.product.shape || "Carré");
      s.innerHTML = `
        <div class="sum-frame"><img src="${RC.img(variant.img || D.product.img, 600)}" alt="${esc(D.product.title)}"></div>
        <div><h4>${esc(D.product.title)}</h4><p class="small muted">${esc(variant.color)}${D.product.shape ? " · " + esc(D.product.shape) : ""}</p></div>
        ${RC.frame ? `<div class="lens-preview" style="padding:10px 14px">${RC.frame(shape, "BLK", { material: D.product.material || "Acétate", lens: lensForPreview(), shadow: false })}<span class="small muted">Aperçu de vos verres</span></div>` : ""}
        <dl>
          ${offer() ? line("Offre", "2 paires 100 % Santé") : line("Monture", RC.money(variant.price))}
          ${line("Verres", label())}
          ${extras.map(o => line("Option", o.label, o.price)).join("")}
          ${line("Traitements", treatLabel() || "Anti-reflets, rayures, salissures")}
          ${!isNeutral() ? line("Ordonnance", rx.mode === "upload" ? (rx.files.length ? `${rx.files.length} fichier(s)` : "À importer") : rx.mode === "manual" ? "Saisie manuelle" : offer() ? "En magasin" : "Envoi ultérieur") : ""}
        </dl>
        <div class="total"><span>${offer() ? "Reste à charge" : "Total"}<small>${offer() ? "estimé" : "TTC"}</small></span><span>${RC.money(total())}${offer() ? "*" : ""}</span></div>
        <p class="tiny">${esc(offer() ? O.summary : D.summaryNote || "")}</p>`;
    }

    function renderRecap() {
      $("[data-recap]").innerHTML = `
        <div class="perks" style="padding:6px 22px"><ul>
          <li>${I.glasses}<span><b>${esc(D.product.title)}</b> · ${esc(variant.color)}</span></li>
          <li>${I.lens}<span>${esc(label())}</span></li>
          <li>${I.sparkle}<span>${esc(treatLabel())}</span></li>
          ${!isNeutral() ? `<li>${I.doc}<span>Ordonnance : ${rx.mode === "upload" ? rx.files.map(f => esc(f.name)).join(", ") : rx.mode === "manual" ? "valeurs saisies" : offer() ? "apportée en magasin" : "envoi après commande"}</span></li>` : ""}
          ${offer() ? `<li>${I.euro || I.check}<span>Paire ${Math.min(O.count + 1, O.max)} sur ${O.max} · mutuelle : ${esc($("[data-mut-name]").value)}</span></li>` : D.leadTime ? `<li>${I.bolt}<span>${esc(D.leadTime)}</span></li>` : ""}
        </ul></div>
        ${offer() ? `<div class="eligible-box" style="margin-top:12px">${I.store || I.check}<div><b>Finalisation en magasin</b><br>${esc(O.notice)}</div></div>` : ""}
        ${!isNeutral() ? `<label class="checkbox" style="margin-top:8px"><input type="checkbox" data-consent> ${D.consentHtml}</label>` : ""}`;
    }

    function validate(step) {
      if (step === "verres" && !variant.available && !offer()) { RC.toast("Ce coloris est épuisé en ligne. Choisissez-en un autre."); return false; }
      if (step === "ordonnance" && rx.mode === "upload" && !rx.files.length) { RC.toast("Ajoutez votre ordonnance, saisissez-la, ou choisissez « Plus tard »."); return false; }
      if (step === "ordonnance" && offer()) {
        const f = $("[data-mut-name]").closest(".field"), bad = !$("[data-mut-name]").value.trim();
        f.classList.toggle("has-error", bad);
        if (bad) { RC.toast("Indiquez votre mutuelle pour que nous vérifiions vos droits."); return false; }
      }
      if (step === "recap" && offer() && O.count >= O.max) { RC.toast(`Votre demande compte déjà ${O.max} paires.`); return false; }
      if (step === "recap" && !isNeutral() && !$("[data-consent]").checked) { RC.toast("Merci d’accepter le traitement de votre ordonnance."); return false; }
      return true;
    }

    function go(i) {
      const S = steps(); cur = Math.max(0, Math.min(S.length - 1, i));
      const name = S[cur];
      $$(".step").forEach(s => s.classList.toggle("active", s.dataset.step === name));
      $("[data-stepper]").innerHTML = S.map((s, j) => `<li class="${j < cur ? "done" : j === cur ? "current" : ""}"><div class="bar-step"><i></i></div><span>${LABELS[s]}</span></li>`).join("");
      $("[data-prev]").style.visibility = cur === 0 ? "hidden" : "visible";
      $("[data-next]").textContent = name === "recap" ? (replaceKeys.length ? "Mettre à jour le panier" : offer() ? O.button : "Ajouter au panier") : "Continuer";
      if (name === "recap") renderRecap();
      if (name === "ordonnance") showRx();
      root.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    async function addToCart(btn) {
      btn.disabled = true; btn.textContent = "Ajout en cours…";
      const bundle = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const frameLabel = `${D.product.title} · ${variant.color}`;
      try {
        if (replaceKeys.length) await RC.cart.update(Object.fromEntries(replaceKeys.map(k => [k, 0])));
        const opts = chosen();
        if (!offer() && opts.length) await RC.cart.add(opts.map(o => ({ id: o.id, quantity: 1, properties: { Monture: frameLabel, _bundle: bundle } })));
        const fd = new FormData();
        fd.append("id", offer() ? O.variant : variant.id); fd.append("quantity", 1);
        const prop = (k, v) => { if (v !== undefined && v !== null && v !== "") fd.append(`properties[${k}]`, v); };
        if (offer()) {
          prop("Paire", `${Math.min(O.count + 1, O.max)} sur ${O.max}`);
          prop("Monture", `${frameLabel}${variant.sku ? " (" + variant.sku + ")" : ""}`);
          prop("_frame_url", `${D.product.url}?variant=${variant.id}`);
          prop("_img", variant.img || D.product.img);
        }
        prop("Verres", label());
        prop("Traitements", treatLabel());
        prop("_bundle", bundle);
        prop("_cfg", JSON.stringify(Object.assign({}, cfg, offer() ? { _mode: "offre" } : {})));
        if (!isNeutral()) {
          if (rx.mode === "upload") rx.files.forEach((f, i) => fd.append(`properties[Ordonnance${rx.files.length > 1 ? " " + (i + 1) : ""}]`, f.file, f.name));
          if (rx.mode === "manual") {
            const eye = e => `SPH ${rxVal(e + "_sph")} · CYL ${rxVal(e + "_cyl")}${rxVal(e + "_axe") ? " · AXE " + rxVal(e + "_axe") + "°" : ""}${cfg.correction === "progressif" && rxVal(e + "_add") ? " · ADD " + rxVal(e + "_add") : ""}`;
            prop("Œil droit (OD)", eye("od")); prop("Œil gauche (OG)", eye("og"));
            prop("Écart pupillaire", rxVal("ep") ? rxVal("ep") + " mm" : "À mesurer");
            prop("Date de l’ordonnance", rxVal("date"));
            prop("Ordonnance", "Copie à transmettre avant fabrication");
          }
          if (rx.mode === "later") prop("Ordonnance", offer() ? "Apportée en magasin" : "À envoyer après la commande");
          prop("_consentement_donnees_sante", new Date().toISOString());
        }
        if (rx.mutuelle) {
          prop("Mutuelle", $("[data-mut-name]").value); prop("N° adhérent", $("[data-mut-num]").value);
          rx.mutFiles.forEach((f, i) => fd.append(`properties[Carte mutuelle${rx.mutFiles.length > 1 ? " " + (i + 1) : ""}]`, f.file, f.name));
        }
        await RC.cart.addForm(fd);
        RC.openCart();
        if (offer()) {
          if (!replaceKeys.length) O.count++;
          RC.toast(O.count < O.max ? `${I.check.replace("<svg", '<svg width="16" height="16"')} Paire ${O.count} ajoutée. <a href="${O.nextUrl}" style="color:inherit;text-decoration:underline">${esc(O.next)}</a>` : `${I.check.replace("<svg", '<svg width="16" height="16"')} Vos ${O.max} paires sont prêtes : validez votre demande.`);
        } else RC.toast(`${I.check.replace("<svg", '<svg width="16" height="16"')} Vos lunettes sont dans le panier.`);
      } catch (err) {
        RC.toast(esc(err.message || "Ajout impossible"));
      } finally { btn.disabled = false; go(cur); }
    }

    const modeInputs = $$("[data-opt=paymode] input");
    modeInputs.forEach(i => {
      i.checked = i.value === pay;
      i.onchange = () => { pay = i.value; RC.store.set("mode", pay === "offre" ? "offre" : ""); renderAll(); go(cur); };
    });
    $("[data-prev]").onclick = () => go(cur - 1);
    $("[data-next]").onclick = e => {
      const S = steps(), name = S[cur];
      if (!validate(name)) return;
      if (name !== "recap") return go(cur + 1);
      addToCart(e.currentTarget);
    };

    renderColors();
    renderAll();
    go(cur);
    window.scrollTo(0, 0);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
  document.addEventListener("shopify:section:load", init);
})();
