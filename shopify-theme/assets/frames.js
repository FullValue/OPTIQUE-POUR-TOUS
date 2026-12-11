/* ==========================================================================
   Optique pour tous — Générateur de rendus de montures (SVG)
   RC.frame(shape, colorCode, { lens, view, title })
   lens : "clear" | "sun" | "#hex" (teinte) | "mirror"
   view : "front" | "angle" | "side" | "worn" | "icon"
   ========================================================================== */
(function () {
  const RC = window.RC = window.RC || {};
  /* Palette utilisée pour les illustrations SVG (icônes de formes, aperçus de verres) */
  RC.COLORS = {
    BLK:  { name: "Noir",                 hex: "#1d1d1f", type: "solid",   family: "Noir" },
    EFO:  { name: "Écaille foncée",       hex: "#4a2a17", spot: "#9a6232", type: "ecaille", family: "Écaille" },
    EMI:  { name: "Écaille miel",         hex: "#a8692a", spot: "#e0ad62", type: "ecaille", family: "Écaille" },
    ERO:  { name: "Écaille rose",         hex: "#b7787a", spot: "#efc1b8", type: "ecaille", family: "Écaille" },
    EBE:  { name: "Écaille beige",        hex: "#b8946a", spot: "#e8d2ae", type: "ecaille", family: "Écaille" },
    BPL:  { name: "Bordeaux plein",       hex: "#6d1f2c", type: "solid",   family: "Rouge" },
    MPL:  { name: "Marine plein",         hex: "#1f2d4d", type: "solid",   family: "Bleu" },
    BNU:  { name: "Bleu nuit",            hex: "#16203a", type: "solid",   family: "Bleu" },
    TRC:  { name: "Transparent cristal",  hex: "#dcdcdc", type: "clear",   family: "Transparent" },
    TRR:  { name: "Transparent rose",     hex: "#f0b8c0", type: "clear",   family: "Rose" },
    TRB:  { name: "Transparent bleu",     hex: "#9dbfe6", type: "clear",   family: "Bleu" },
    TRK:  { name: "Transparent kaki",     hex: "#8f9d6c", type: "clear",   family: "Vert" },
    TRG:  { name: "Transparent gris",     hex: "#a7a9ad", type: "clear",   family: "Gris" },
    CHA:  { name: "Champagne",            hex: "#e6d2ac", type: "clear",   family: "Transparent" },
    BCL:  { name: "Brun clair translucide", hex: "#a67a52", type: "clear", family: "Marron" },
    OR:   { name: "Or brillant",          hex: "#c9a55a", type: "metal",   family: "Or" },
    ORR:  { name: "Or rose",              hex: "#cf9a88", type: "metal",   family: "Rose" },
    ARG:  { name: "Argent",               hex: "#b7bbc1", type: "metal",   family: "Argent" },
    GUN:  { name: "Gun mat",              hex: "#55585e", type: "metal",   family: "Gris" },
    BLC:  { name: "Blanc mat",            hex: "#f2f0eb", type: "solid",   family: "Blanc" },
    IVO:  { name: "Ivoire",               hex: "#ece2cb", type: "solid",   family: "Blanc" },
    ROU:  { name: "Rouge",                hex: "#b3262e", type: "solid",   family: "Rouge" },
    VRT:  { name: "Vert sapin",           hex: "#2f5d46", type: "solid",   family: "Vert" },
    TAU:  { name: "Taupe",                hex: "#8b7d72", type: "solid",   family: "Marron" },
    BRN:  { name: "Marron",               hex: "#5b3a24", type: "solid",   family: "Marron" },
    ORA:  { name: "Orange milky",         hex: "#e08a3c", type: "solid",   family: "Orange" },
    JAU:  { name: "Jaune soleil",         hex: "#e7b630", type: "solid",   family: "Jaune" },
    VIO:  { name: "Violet",               hex: "#6b4c8f", type: "solid",   family: "Violet" },
    GRS:  { name: "Gris",                 hex: "#7d8087", type: "solid",   family: "Gris" }
  };

  let uid = 0;

  const hex2rgb = h => { h = h.replace("#", ""); if (h.length === 3) h = h.split("").map(c => c + c).join(""); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const rgb2hex = (r, g, b) => "#" + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
  const mix = (a, b, t) => { const A = hex2rgb(a), B = hex2rgb(b); return rgb2hex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); };
  RC.mix = mix;

  /* Demi-largeur / demi-hauteur et tracé du verre gauche (centré en 0,0, côté extérieur = x négatif) */
  const LENS = {
    "Rond":      { hw: 46, hh: 46, d: "M-46,0a46,46 0 1,0 92,0a46,46 0 1,0 -92,0Z" },
    "Ovale":     { hw: 54, hh: 38, d: "M-54,0a54,38 0 1,0 108,0a54,38 0 1,0 -108,0Z" },
    "Carré":     { hw: 54, hh: 44, d: rr(54, 44, 20) },
    "Rectangle": { hw: 58, hh: 32, d: rr(58, 32, 13) },
    "Papillon":  { hw: 57, hh: 40, d: "M-56,-26C-52,-46-30,-42-8,-40L34,-37C50,-36 56,-30 54,-14C52,8 44,36 14,38L-14,38C-44,38-56,14-58,-6C-59,-16-58,-22-56,-26Z" },
    "Aviateur":  { hw: 56, hh: 42, d: "M-52,-34C-30,-42 20,-42 50,-36C58,-34 57,-20 53,-4C46,24 30,44 4,44C-28,44-52,20-56,-6C-58,-22-58,-30-52,-34Z" },
    "Hexagonal": { hw: 56, hh: 42, d: "M-56,-2L-30,-42L30,-42L56,-2L30,42L-30,42Z" }
  };
  function rr(hw, hh, r) {
    return `M${-hw + r},${-hh}H${hw - r}Q${hw},${-hh} ${hw},${-hh + r}V${hh - r}Q${hw},${hh} ${hw - r},${hh}H${-hw + r}Q${-hw},${hh} ${-hw},${hh - r}V${-hh + r}Q${-hw},${-hh} ${-hw + r},${-hh}Z`;
  }
  const MASK = "M60,30C100,16 220,16 260,30C278,36 280,60 272,84C264,104 238,110 214,105C196,101 186,88 160,88C134,88 124,101 106,105C82,110 56,104 48,84C40,60 42,36 60,30Z";

  function materialOf(product) { return product ? product.material : "Acétate"; }

  /* ---------- Définitions de couleurs (dégradés, écaille) ---------- */
  function paintDefs(id, colorCode) {
    const c = RC.COLORS[colorCode] || RC.COLORS.BLK;
    const hex = c.hex;
    if (c.type === "ecaille") {
      // motif écaille déterministe
      let blobs = "";
      let seed = colorCode.split("").reduce((a, ch) => a + ch.charCodeAt(0), 0);
      const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
      for (let i = 0; i < 16; i++) {
        const x = rnd() * 40, y = rnd() * 40, rx = 2 + rnd() * 6, ry = 1.5 + rnd() * 4;
        const col = i % 3 === 0 ? mix(c.spot, "#000", .35) : c.spot;
        blobs += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="${col}" opacity="${(.45 + rnd() * .5).toFixed(2)}" transform="rotate(${(rnd() * 180).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
      }
      return { fill: `url(#p${id})`, defs: `<pattern id="p${id}" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(18)"><rect width="40" height="40" fill="${hex}"/>${blobs}</pattern>`, opacity: 1, type: "ecaille", hex };
    }
    if (c.type === "metal") {
      return {
        fill: `url(#m${id})`, type: "metal", hex, opacity: 1,
        defs: `<linearGradient id="m${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(hex, "#fff", .55)}"/><stop offset=".45" stop-color="${hex}"/><stop offset=".6" stop-color="${mix(hex, "#000", .3)}"/><stop offset="1" stop-color="${mix(hex, "#fff", .3)}"/></linearGradient>`
      };
    }
    if (c.type === "clear") {
      return { fill: `url(#c${id})`, type: "clear", hex, opacity: .78,
        defs: `<linearGradient id="c${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(hex, "#fff", .35)}"/><stop offset="1" stop-color="${mix(hex, "#000", .08)}"/></linearGradient>` };
    }
    return { fill: `url(#s${id})`, type: "solid", hex, opacity: 1,
      defs: `<linearGradient id="s${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(hex, "#fff", .22)}"/><stop offset=".5" stop-color="${hex}"/><stop offset="1" stop-color="${mix(hex, "#000", .25)}"/></linearGradient>` };
  }

  function lensDefs(id, lens) {
    if (!lens || lens === "clear") {
      return { fill: `url(#l${id})`, defs: `<linearGradient id="l${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".75"/><stop offset=".55" stop-color="#dfe8f1" stop-opacity=".28"/><stop offset="1" stop-color="#c9d7e6" stop-opacity=".45"/></linearGradient>` };
    }
    if (lens === "mirror") {
      return { fill: `url(#l${id})`, defs: `<linearGradient id="l${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb347"/><stop offset=".45" stop-color="#ff5e62"/><stop offset="1" stop-color="#5b2a86"/></linearGradient>` };
    }
    const tint = lens === "sun" ? "#2b2d31" : lens;
    return { fill: `url(#l${id})`, defs: `<linearGradient id="l${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(tint, "#000", .25)}" stop-opacity=".95"/><stop offset="1" stop-color="${mix(tint, "#fff", .15)}" stop-opacity=".72"/></linearGradient>` };
  }

  /* ---------- Monture de face ---------- */
  function frontGroup(shape, colorCode, opts, id) {
    const paint = paintDefs(id, colorCode);
    const lensP = lensDefs(id, opts.lens);
    const mat = opts.material || "Acétate";
    const isMetal = mat === "Métal";
    const combo = mat === "Acétate & Métal";
    const sw = isMetal ? 3.6 : combo ? 7 : (mat === "TR90" || mat === "Plastique injecté") ? 7.5 : 9;
    let defs = paint.defs + lensP.defs;
    const metalAccent = RC.COLORS.OR.hex;
    let defsAccent = "";
    if (combo) {
      defsAccent = `<linearGradient id="g${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(metalAccent, "#fff", .5)}"/><stop offset=".5" stop-color="${metalAccent}"/><stop offset="1" stop-color="${mix(metalAccent, "#000", .3)}"/></linearGradient>`;
      defs += defsAccent;
    }

    if (shape === "Masque") {
      const strap = mix(paint.hex, "#000", .15);
      return { defs, body: `
        <path d="M8,48 C24,44 36,44 48,46 L48,74 C36,76 24,76 8,72Z" fill="${strap}"/>
        <path d="M312,48 C296,44 284,44 272,46 L272,74 C284,76 296,76 312,72Z" fill="${strap}"/>
        <path d="${MASK}" fill="${lensP.fill}" stroke="${paint.fill}" stroke-width="10" stroke-linejoin="round" opacity="${paint.opacity}"/>
        <path d="M74,36 C120,26 190,26 236,34" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>
        <path d="M150,88 C154,80 166,80 170,88" fill="none" stroke="${paint.fill}" stroke-width="6"/>` };
    }

    const L = LENS[shape] || LENS["Rond"];
    const cxL = 96, cxR = 224, cy = 62;
    const by = L.hh * .38;
    const bx1 = cxL + L.hw - 5, bx2 = cxR - L.hw + 5;
    const lensFill = `<path d="${L.d}" fill="${lensP.fill}"/>`;
    const glare = `<path d="M${-L.hw * .55},${-L.hh * .45} Q${-L.hw * .1},${-L.hh * .8} ${L.hw * .35},${-L.hh * .62}" fill="none" stroke="#fff" stroke-opacity="${opts.lens && opts.lens !== "clear" ? .32 : .7}" stroke-width="3.2" stroke-linecap="round"/>`;
    const rim = `<path d="${L.d}" fill="none" stroke="${combo ? `url(#g${id})` : paint.fill}" stroke-width="${combo ? 2.6 : sw}" stroke-linejoin="round" opacity="${paint.opacity}"/>`;
    const rimHighlight = isMetal ? "" : `<path d="${L.d}" fill="none" stroke="#fff" stroke-opacity="${paint.type === "clear" ? .35 : .12}" stroke-width="1.2" transform="translate(0,-${sw * .28})"/>`;
    const brow = combo ? `<clipPath id="k${id}"><rect x="-90" y="-90" width="180" height="${90 - L.hh * .2}"/></clipPath><path d="${L.d}" fill="none" stroke="${paint.fill}" stroke-width="${sw + 5}" stroke-linejoin="round" clip-path="url(#k${id})"/>` : "";
    const one = `${lensFill}${glare}${rim}${rimHighlight}${brow}`;
    const bridgeStroke = combo ? `url(#g${id})` : paint.fill;
    const bridgeW = isMetal || combo ? 3.2 : sw - 1;
    let bridge = `<path d="M${bx1},${cy - by} Q160,${cy - by - 14} ${bx2},${cy - by}" fill="none" stroke="${bridgeStroke}" stroke-width="${bridgeW}" stroke-linecap="round" opacity="${paint.opacity}"/>`;
    if (shape === "Aviateur") {
      bridge += `<path d="M${cxL + L.hw * .55},${cy - L.hh + 2} L${cxR - L.hw * .55},${cy - L.hh + 2}" fill="none" stroke="${bridgeStroke}" stroke-width="2.8" stroke-linecap="round"/>`;
    }
    const ty = cy - L.hh * .55;
    const tw = isMetal ? 3.4 : sw - 1.5;
    const temples = `
      <path d="M${cxL - L.hw + 2},${ty} L${cxL - L.hw - 16},${ty - 2}" stroke="${combo ? bridgeStroke : paint.fill}" stroke-width="${tw}" stroke-linecap="round" opacity="${paint.opacity}"/>
      <path d="M${cxR + L.hw - 2},${ty} L${cxR + L.hw + 16},${ty - 2}" stroke="${combo ? bridgeStroke : paint.fill}" stroke-width="${tw}" stroke-linecap="round" opacity="${paint.opacity}"/>`;
    const pads = (isMetal || combo) ? `
      <path d="M${bx1 - 4},${cy - by + 6} q-2,16 -8,26" stroke="${mix(RC.COLORS.ARG.hex, "#000", .1)}" stroke-width="1.6" fill="none"/>
      <ellipse cx="${bx1 - 12}" cy="${cy - by + 34}" rx="4" ry="7" fill="#fff" fill-opacity=".7" stroke="#c9ccd1" stroke-width="1"/>
      <path d="M${bx2 + 4},${cy - by + 6} q2,16 8,26" stroke="${mix(RC.COLORS.ARG.hex, "#000", .1)}" stroke-width="1.6" fill="none"/>
      <ellipse cx="${bx2 + 12}" cy="${cy - by + 34}" rx="4" ry="7" fill="#fff" fill-opacity=".7" stroke="#c9ccd1" stroke-width="1"/>` : "";
    const rivets = isMetal ? "" : `<circle cx="${cxL - L.hw + 6}" cy="${ty}" r="1.6" fill="#e9e3d4"/><circle cx="${cxR + L.hw - 6}" cy="${ty}" r="1.6" fill="#e9e3d4"/>`;
    const body = `${temples}${pads}<g transform="translate(${cxL},${cy})">${one}</g><g transform="translate(${cxR},${cy}) scale(-1,1)">${one}</g>${bridge}${rivets}`;
    return { defs, body, L, paint, sw };
  }

  /* ---------- Vue de profil ---------- */
  function sideGroup(shape, colorCode, opts, id) {
    const paint = paintDefs(id, colorCode);
    const L = LENS[shape] || LENS["Rond"];
    const h = shape === "Masque" ? 80 : L.hh * 2;
    const top = 62 - h / 2;
    const isMetal = opts.material === "Métal";
    const tw = isMetal ? 3.5 : 7;
    const body = `
      <rect x="34" y="${top}" width="${isMetal ? 6 : 12}" height="${h}" rx="5" fill="${paint.fill}" opacity="${paint.opacity}"/>
      <path d="M${isMetal ? 38 : 44},${top + h * .22} L250,${top + h * .22 + 6} Q284,${top + h * .22 + 8} 292,${top + h * .22 + 40}" fill="none" stroke="${paint.fill}" stroke-width="${tw}" stroke-linecap="round" opacity="${paint.opacity}"/>
      <path d="M60,${top + h * .22 - 1} L240,${top + h * .22 + 4}" stroke="#fff" stroke-opacity=".25" stroke-width="1.2"/>
      <circle cx="${isMetal ? 41 : 48}" cy="${top + h * .22}" r="2.2" fill="#e9e3d4"/>`;
    return { defs: paint.defs, body };
  }

  /* ---------- Silhouette (vue portée) ---------- */
  function wornGroup(front) {
    return `
      <defs><radialGradient id="face${uid}" cx=".42" cy=".32" r=".75"><stop offset="0" stop-color="#fbfbfd"/><stop offset=".7" stop-color="#e3e3e8"/><stop offset="1" stop-color="#cfcfd6"/></radialGradient></defs>
      <path d="M118,226 L118,262 L202,262 L202,226Z" fill="#d6d6dc"/>
      <path d="M160,-14 C236,-14 268,40 268,108 C268,188 216,236 160,236 C104,236 52,188 52,108 C52,40 84,-14 160,-14Z" fill="url(#face${uid})"/>
      <path d="M52,98 C42,94 36,104 38,120 C40,136 48,142 56,138Z M268,98 C278,94 284,104 282,120 C280,136 272,142 264,138Z" fill="#dadade"/>
      <path d="M160,96 C158,124 154,142 150,152 C156,156 164,156 170,152 C166,142 162,124 160,96" fill="#000" fill-opacity=".04"/>
      <g transform="translate(0,42)">${front.body}</g>`;
  }

  /* ---------- API principale ---------- */
  RC.frame = function (shape, colorCode, opts = {}) {
    const id = ++uid;
    const view = opts.view || "front";
    const title = opts.title ? `<title>${opts.title}</title>` : "";
    const cls = opts.cls ? ` class="${opts.cls}"` : "";
    if (view === "side") {
      const g = sideGroup(shape, colorCode, opts, id);
      return `<svg viewBox="0 0 320 130"${cls} role="img" aria-label="${opts.title || "Vue de profil"}" xmlns="http://www.w3.org/2000/svg">${title}<defs>${g.defs}</defs>${g.body}<ellipse cx="160" cy="124" rx="120" ry="3" fill="#000" opacity=".06"/></svg>`;
    }
    const f = frontGroup(shape, colorCode, opts, id);
    if (view === "worn") {
      return `<svg viewBox="0 -30 320 280"${cls} role="img" aria-label="${opts.title || "Vue portée"}" xmlns="http://www.w3.org/2000/svg">${title}<defs>${f.defs}</defs>${wornGroup(f)}</svg>`;
    }
    if (view === "angle") {
      return `<svg viewBox="0 0 320 140"${cls} role="img" aria-label="${opts.title || "Vue de trois quarts"}" xmlns="http://www.w3.org/2000/svg">${title}<defs>${f.defs}</defs>
        <g transform="translate(160 66) scale(.84 .96) skewY(-6) rotate(-3) translate(-160 -62)">${f.body}</g>
        <path d="M262,48 L312,62" stroke="${f.paint ? f.paint.fill : "#333"}" stroke-width="${f.sw ? Math.max(3, f.sw - 2) : 4}" stroke-linecap="round" opacity=".9"/>
        <ellipse cx="160" cy="132" rx="110" ry="4" fill="#000" opacity=".06"/></svg>`;
    }
    const shadow = opts.shadow === false ? "" : `<ellipse cx="160" cy="124" rx="118" ry="3.5" fill="#000" opacity=".07"/>`;
    return `<svg viewBox="0 0 320 130"${cls} role="img" aria-label="${opts.title || shape}" xmlns="http://www.w3.org/2000/svg">${title}<defs>${f.defs}</defs>${f.body}${shadow}</svg>`;
  };

  /* Rendu pour un produit */
  RC.productFrame = function (p, colorCode, opts = {}) {
    const lens = opts.lens || (p.cat === "solaire" ? "sun" : p.cat === "sport" && p.shape === "Masque" ? "mirror" : p.cat === "sport" ? "#3a3f4a" : "clear");
    return RC.frame(p.shape, colorCode || p.colors[0], Object.assign({ material: p.material, lens, title: `${p.name} – ${(RC.COLORS[colorCode || p.colors[0]] || {}).name || ""}` }, opts));
  };

  /* Pastille de couleur (CSS background) */
  RC.swatchBg = function (code) {
    const c = RC.COLORS[code]; if (!c) return "#ccc";
    if (c.type === "ecaille") return `radial-gradient(circle at 30% 30%, ${c.spot} 0 22%, transparent 24%), radial-gradient(circle at 70% 65%, ${c.spot} 0 18%, transparent 20%), ${c.hex}`;
    if (c.type === "metal") return `linear-gradient(135deg, ${mix(c.hex, "#fff", .5)}, ${c.hex} 50%, ${mix(c.hex, "#000", .25)})`;
    if (c.type === "clear") return `linear-gradient(135deg, ${mix(c.hex, "#fff", .5)}, ${c.hex})`;
    return c.hex;
  };
})();
