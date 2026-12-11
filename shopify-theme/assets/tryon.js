/* ==========================================================================
   Essayage virtuel (devis §7)
   - Caméra frontale (getUserMedia) ou photo importée : rien n'est envoyé.
   - Placement automatique via l'API FaceDetector si le navigateur la propose,
     sinon placement manuel (glisser, taille, inclinaison).
   - Données : bouton [data-tryon] portant data-product (JSON produit) et
     data-color (nom du coloris). Autres montures : API de recommandations.
   - Pour un rendu 3D, brancher un SDK tiers en remplaçant RC.openTryOn.
   ========================================================================== */
(function () {
  const RC = window.RC = window.RC || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  const colorNames = () => (RC.settings.colorOptions || "Couleur").split(",").map(s => s.trim().toLowerCase());
  // Normalise un produit JSON Shopify (/products/x.js, recommandations, products.json)
  RC.normProduct = j => {
    const opts = (j.options || []).map(o => (typeof o === "string" ? o : o.name).toLowerCase());
    let ci = opts.findIndex(o => colorNames().includes(o)); if (ci < 0) ci = 0;
    const seen = new Map();
    (j.variants || []).forEach(v => {
      const name = v.options ? v.options[ci] : v["option" + (ci + 1)];
      if (!name || seen.has(name)) return;
      const img = (v.featured_image && (v.featured_image.src || v.featured_image)) || (typeof j.featured_image === "string" ? j.featured_image : j.featured_image && j.featured_image.src) || (j.images && j.images[0] && (j.images[0].src || j.images[0]));
      const code = (v.sku || "").split("-").pop();
      seen.set(name, { name, img, code, url: (j.url || "/products/" + j.handle) + "?variant=" + v.id });
    });
    return { id: j.id, title: j.title, url: j.url || "/products/" + j.handle, type: j.type || j.product_type, colors: [...seen.values()] };
  };

  async function peersFor(p) {
    try {
      let list = [];
      if (p.id) {
        const r = await fetch(`${RC.routes.recommendations}.json?product_id=${p.id}&limit=10`).then(r => r.json());
        list = (r.products || []);
      }
      if (list.length < 4) {
        const r = await fetch(`${RC.routes.root.replace(/\/$/, "")}/collections/all/products.json?limit=24`).then(r => r.json());
        list = list.concat(r.products || []);
      }
      const opt = (RC.settings.optionType || "").toLowerCase();
      const out = [], ids = new Set([p.id]);
      list.forEach(j => { if (ids.has(j.id) || (j.type || j.product_type || "").toLowerCase() === opt) return; ids.add(j.id); const n = RC.normProduct(j); if (n.colors.length && RC.isPng(n.colors[0].img)) out.push(n); });
      return out.slice(0, 18);
    } catch (e) { return []; }
  }

  let tryState = null;
  RC.openTryOn = async function (p, colorName) {
    if (!p || !p.colors || !p.colors.length) return;
    let col = p.colors.find(c => c.name === colorName) || p.colors[0];
    if (!RC.isPng(col.img)) col = p.colors.find(c => RC.isPng(c.img)) || col;
    let host = $("#tryon-modal");
    if (!host) {
      host = document.createElement("div");
      host.className = "modal"; host.id = "tryon-modal"; host.setAttribute("role", "dialog"); host.setAttribute("aria-modal", "true"); host.setAttribute("aria-label", "Essayage virtuel");
      document.body.appendChild(host);
    }
    const I = RC.icon;
    host.innerHTML = `<div class="modal-box wide">
      <button class="close-btn" data-close-modal aria-label="Fermer">${I.close}</button>
      <div class="stack" style="margin-bottom:18px"><p class="eyebrow">Essayage virtuel</p><h3 class="h3" id="to-title"></h3></div>
      <div class="tryon">
        <div class="tryon-stage" id="to-stage">
          <div class="guide" id="to-guide">
            ${I.camera.replace("<svg", '<svg style="width:56px;height:56px"')}
            <h4 class="h4">Essayez cette monture sur votre visage</h4>
            <p class="small" style="opacity:.75;max-width:380px">Placez-vous face à la caméra, bien éclairé. Aucune image n’est enregistrée ni envoyée : tout se passe dans votre navigateur.</p>
            <div class="btns center"><button class="btn" id="to-cam">Activer la caméra</button><label class="btn ghost-light" style="cursor:pointer">Importer une photo<input type="file" accept="image/*" id="to-file" hidden></label></div>
            <p class="tiny" id="to-err" style="color:#ff8a80"></p>
          </div>
        </div>
        <div class="tryon-side">
          <div><div class="color-label">Coloris : <b id="to-colname"></b></div><div class="pdp-swatches" id="to-colors"></div></div>
          <div class="ctrl"><label for="to-size">Taille</label><input type="range" id="to-size" min="20" max="90" value="46"></div>
          <div class="ctrl"><label for="to-rot">Inclinaison</label><input type="range" id="to-rot" min="-25" max="25" value="0"></div>
          <p class="tiny" id="to-mode">Glissez la monture pour l’ajuster sur vos yeux.</p>
          <div class="ctrl"><span>Autres montures</span><div class="tryon-frames" id="to-frames"><p class="tiny">Chargement…</p></div></div>
          <div class="btns"><button class="btn gray small" id="to-shot">${I.download.replace("<svg", '<svg width="14" height="14"')} Photo</button><a class="btn small" id="to-go" href="#">Voir la monture</a></div>
        </div>
      </div></div>`;

    const stage = $("#to-stage", host);
    const gl = document.createElement("img"); gl.className = "glasses hide"; gl.alt = ""; gl.crossOrigin = "anonymous"; gl.draggable = false;
    stage.appendChild(gl);
    const st = tryState = { x: .5, y: .42, size: 46, rot: 0, stream: null, auto: false, raf: 0, media: null };
    let peers = [];
    const setFrame = () => {
      gl.src = RC.img(col.img, 800);
      $("#to-colname", host).textContent = col.name;
      $("#to-title", host).innerHTML = `${RC.esc(p.title)} <span class="muted" style="font-weight:500">· ${RC.esc(col.name)}</span>`;
      $("#to-go", host).href = col.url || p.url;
      $("#to-colors", host).innerHTML = p.colors.map((c, i) => `<button aria-pressed="${c === col}" data-i="${i}" title="${RC.esc(c.name)}" style="background:#bbb ${RC.swatchImg(c.code) ? `url('${RC.swatchImg(c.code)}') center/cover` : ""}"></button>`).join("");
      $$("#to-colors button", host).forEach(b => b.onclick = () => { col = p.colors[+b.dataset.i]; setFrame(); });
      $$("#to-frames button", host).forEach(b => b.classList.toggle("active", +b.dataset.i === peers.indexOf(p)));
    };
    setFrame();
    RC.openModal(host, () => { if (st.stream) st.stream.getTracks().forEach(t => t.stop()); clearTimeout(st.raf); tryState = null; });

    peersFor(p).then(list => {
      peers = [p].concat(list);
      const box = $("#to-frames", host); if (!box) return;
      box.innerHTML = peers.map((x, i) => `<button data-i="${i}" title="${RC.esc(x.title)}"><img src="${RC.img(x.colors[0].img, 200)}" alt="${RC.esc(x.title)}" loading="lazy"></button>`).join("");
      $$("button", box).forEach(b => b.onclick = () => { p = peers[+b.dataset.i]; col = p.colors.find(c => RC.isPng(c.img)) || p.colors[0]; setFrame(); });
      setFrame();
    });

    const apply = () => {
      gl.style.width = st.size + "%";
      gl.style.left = (st.x * 100) + "%"; gl.style.top = (st.y * 100) + "%";
      gl.style.transform = `translate(-50%,-50%) rotate(${st.rot}deg)`;
    };
    apply();
    const sz = $("#to-size", host), rot = $("#to-rot", host);
    sz.oninput = () => { st.size = +sz.value; st.auto = false; apply(); };
    rot.oninput = () => { st.rot = +rot.value; st.auto = false; apply(); };

    let drag = null;
    gl.addEventListener("pointerdown", e => { drag = { sx: e.clientX, sy: e.clientY, x: st.x, y: st.y }; gl.setPointerCapture(e.pointerId); st.auto = false; });
    gl.addEventListener("pointermove", e => { if (!drag) return; const r = stage.getBoundingClientRect(); st.x = drag.x + (e.clientX - drag.sx) / r.width; st.y = drag.y + (e.clientY - drag.sy) / r.height; apply(); });
    gl.addEventListener("pointerup", () => drag = null);
    stage.addEventListener("wheel", e => { if (gl.classList.contains("hide")) return; e.preventDefault(); st.size = Math.max(20, Math.min(90, st.size - e.deltaY * .03)); sz.value = st.size; apply(); }, { passive: false });

    const showMedia = el => {
      const g = $("#to-guide", host); if (g) g.remove();
      stage.prepend(el); st.media = el;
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

    function startDetection(media) {
      if (!("FaceDetector" in window)) { $("#to-mode", host).textContent = "Glissez la monture sur vos yeux, ajustez la taille et l’inclinaison."; return; }
      let fd; try { fd = new window.FaceDetector({ fastMode: true, maxDetectedFaces: 1 }); } catch (e) { return; }
      st.auto = true; $("#to-mode", host).textContent = "Suivi automatique du visage activé. Touchez un réglage pour reprendre la main.";
      const loop = async () => {
        if (tryState !== st) return;
        if (st.auto && (media.readyState === undefined || media.readyState >= 2 || media.complete)) {
          try {
            const f = (await fd.detect(media))[0];
            if (f) {
              const mw = media.videoWidth || media.naturalWidth, mh = media.videoHeight || media.naturalHeight;
              const r = stage.getBoundingClientRect();
              const scale = Math.max(r.width / mw, r.height / mh), ox = (r.width - mw * scale) / 2, oy = (r.height - mh * scale) / 2;
              const mirror = media.tagName === "VIDEO";
              const eyes = (f.landmarks || []).filter(l => l.type === "eye").map(l => l.locations[0]);
              let cx, cy, w, ang = 0;
              if (eyes.length >= 2) {
                const [a, b] = eyes; cx = (a.x + b.x) / 2; cy = (a.y + b.y) / 2;
                w = Math.hypot(b.x - a.x, b.y - a.y) * 2.35; ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI; if (Math.abs(ang) > 90) ang -= 180 * Math.sign(ang);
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

    $("#to-shot", host).onclick = () => {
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
        const a = document.createElement("a"); a.download = "essayage.png"; a.href = cv.toDataURL("image/png"); a.click();
      } catch (e) { RC.toast("Capture impossible avec ce visuel."); }
    };
  };

  document.addEventListener("click", async e => {
    const t = e.target.closest("[data-tryon]");
    if (t) {
      e.preventDefault(); e.stopPropagation();
      try { RC.openTryOn(JSON.parse(t.dataset.product), t.dataset.color); } catch (err) { console.error(err); }
      return;
    }
    const any = e.target.closest("[data-tryon-any]");
    if (any) {
      e.preventDefault();
      const first = document.querySelector("[data-tryon]");
      if (first) { RC.openTryOn(JSON.parse(first.dataset.product), first.dataset.color); return; }
      try {
        const r = await fetch(`${RC.routes.root.replace(/\/$/, "")}/collections/all/products.json?limit=12`).then(r => r.json());
        const opt = (RC.settings.optionType || "").toLowerCase();
        const j = (r.products || []).find(x => (x.product_type || "").toLowerCase() !== opt);
        if (j) RC.openTryOn(RC.normProduct(j));
      } catch (err) { RC.toast("Essayage indisponible pour le moment."); }
    }
  }, true);
})();
