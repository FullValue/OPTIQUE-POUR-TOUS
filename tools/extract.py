import json, re, html, glob, os, sys, collections, unicodedata
SRC = sys.argv[1]; OUT = sys.argv[2]
P = []
for f in ['products.json', 'products2.json', 'products3.json']:
    P += json.load(open(os.path.join(SRC, f)))['products']

TYPE = {'frames': 'optique', 'sunglasses': 'solaire', 'kids': 'enfants', 'sport-glasses': 'sport',
        'blue-light-filtering-glasses': 'blue', 'organic': 'optique'}

# ---------- infos des pages collection ----------
card_info = {}          # handle -> {codes:{code:name}, shape, genders}
order = collections.defaultdict(dict)   # coll -> handle -> rank
alt_re = re.compile(r'alt="([^"]+?) – Lunette (\S+) (.+?) pour ([^"]+)"')
for f in sorted(glob.glob(os.path.join(SRC, 'col', '*.html')), key=lambda x: (x.rsplit('-', 1)[0], int(x.rsplit('-', 1)[1].split('.')[0]))):
    coll = os.path.basename(f).rsplit('-', 1)[0]
    s = open(f, encoding='utf-8').read()
    for li in s.split('<li class="grid__item">')[1:]:
        m = re.search(r'/products/([a-z0-9-]+)', li)
        if not m: continue
        h = m.group(1)
        order[coll].setdefault(h, len(order[coll]))
        codes = re.findall(r'data-name="([^"]+)"', li)
        info = card_info.setdefault(h, {'codes': {}, 'shape': None, 'genders': set()})
        # nom de coloris associé au code via le fichier image (…/SKU-CODE-001.png)
        for tag in re.findall(r'<img[^>]*>', li, re.S):
            ms = re.search(r'src="[^"]*/[A-Z0-9]+-([A-Z0-9_]+)-\d{3}\.png"', tag)
            ma = alt_re.search(tag)
            if not (ms and ma): continue
            a = tuple(html.unescape(x) for x in ma.groups())
            info['codes'].setdefault(ms.group(1), a[2].strip().capitalize())
            info['shape'] = info['shape'] or a[1]
            for g in re.split(r',\s*', a[3]): info['genders'].add(g.strip())

def li(body, key):
    m = re.search(r'<li>\s*' + key + r'\s*:\s*(.*?)</li>', body or '', re.S | re.I)
    return html.unescape(re.sub('<[^>]+>', '', m.group(1))).strip() if m else ''

def norm(s): return ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if unicodedata.category(c) != 'Mn')

SHAPES = [('aviateur', 'Aviateur'), ('papillon', 'Papillon'), ('pantos', 'Rond'), ('rond', 'Rond'), ('ovale', 'Ovale'),
          ('hexagon', 'Hexagonal'), ('octogon', 'Hexagonal'), ('geometr', 'Hexagonal'), ('rectang', 'Rectangle'),
          ('carre', 'Carré'), ('masque', 'Masque'), ('ecran', 'Masque'), ('enveloppant', 'Rectangle')]
def shape_of(t):
    n = norm(t or '')
    for k, v in SHAPES:
        if k in n: return v
    return None

def material_of(t):
    n = norm(t)
    if not n: return 'Acétate'
    if 'acetate' in n and 'metal' in n: return 'Acétate & Métal'
    if 'titane' in n: return 'Titane'
    if 'metal' in n or 'acier' in n: return 'Métal'
    if 'acetate' in n: return 'Acétate'
    if 'tr90' in n or 'nylon' in n or 'souple' in n: return 'TR90'
    if 'bio' in n or 'biosource' in n: return 'Bio-acétate'
    if 'injecte' in n or 'plastique' in n or 'polycarbonate' in n or 'propionate' in n: return 'Plastique injecté'
    return 'Acétate'

def genders_of(t):
    n = norm(t); g = []
    if 'femme' in n: g.append('Femme')
    if 'homme' in n: g.append('Homme')
    if 'enfant' in n or 'junior' in n or 'ado' in n: g.append('Enfant')
    if 'mixte' in n or 'tous' in n: g += ['Femme', 'Homme']
    return sorted(set(g))

FAM = [('ecaill', 'Écaille'), ('corne', 'Écaille'), ('transparent', 'Transparent'), ('cristal', 'Transparent'), ('translu', 'Transparent'),
       ('noir', 'Noir'), ('or ', 'Or'), ('dore', 'Or'), ('champagne', 'Or'), ('argent', 'Argent'), ('silver', 'Argent'), ('gun', 'Gris'),
       ('gris', 'Gris'), ('blanc', 'Blanc'), ('ivoire', 'Blanc'), ('bleu', 'Bleu'), ('marine', 'Bleu'), ('vert', 'Vert'), ('kaki', 'Vert'),
       ('rose', 'Rose'), ('rouge', 'Rouge'), ('bordeaux', 'Rouge'), ('orange', 'Orange'), ('jaune', 'Jaune'), ('violet', 'Violet'),
       ('mauve', 'Violet'), ('lilas', 'Violet'), ('marron', 'Marron'), ('brun', 'Marron'), ('taupe', 'Marron'), ('beige', 'Marron'),
       ('bois', 'Marron'), ('cuivre', 'Or'), ('bronze', 'Or')]
def family_of(name):
    n = norm(name) + ' '
    if n.strip() == 'or' or n.startswith('or '): return 'Or'
    for k, v in FAM:
        if k in n: return v
    return 'Autre'

def img(src, w=900):
    src = src.split('?')[0]
    return src.replace('https://cdn.shopify.com/s/files/1/0606/0788/9653/files/', '')

ACC = {'ecaille': 'écaille', 'ecailles': 'écailles', 'foncee': 'foncée', 'foncees': 'foncées', 'doree': 'dorée', 'dore': 'doré', 'degrade': 'dégradé',
       'irise': 'irisé', 'metal': 'métal', 'metallise': 'métallisé', 'creme': 'crème', 'translu': 'translucide', 'brillant': 'brillant', 'mat': 'mat',
       'eclaire': 'éclairé', 'nacre': 'nacré', 'perle': 'perlé', 'texture': 'texturé', 'bleute': 'bleuté', 'rosee': 'rosée', 'cuivree': 'cuivrée',
       'argente': 'argenté', 'argentee': 'argentée', 'eme': 'ème', 'meraude': 'émeraude', 'emeraude': 'émeraude', 'strie': 'strié', 'striee': 'striée'}
def accent(name):
    w = [ACC.get(x.lower(), x.lower()) for x in name.split()]
    out = ' '.join(w)
    return out[:1].upper() + out[1:]
GLOBAL = {}
for h_, inf in card_info.items():
    for c_, n_ in inf['codes'].items(): GLOBAL.setdefault(c_, n_)
BASE = 'https://cdn.shopify.com/s/files/1/0606/0788/9653/files/'
out = []
for p in P:
    cat = TYPE.get(p['product_type'])
    if not cat or not p['variants'] or not p['images']: continue
    h = p['handle']; info = card_info.get(h, {'codes': {}, 'shape': None, 'genders': set()})
    body = p['body_html'] or ''
    codes = [v['option1'] for v in p['variants']]
    avail = {v['option1']: v['available'] for v in p['variants']}
    price = min(float(v['price']) for v in p['variants'])
    # images par coloris (nom de fichier SKU-CODE-NNN)
    by = collections.OrderedDict((c, []) for c in codes)
    loose = []
    for im in p['images']:
        fn = im['src'].split('/')[-1].split('?')[0]
        hit = None
        for c in sorted(codes, key=len, reverse=True):
            if re.search(r'[-_]' + re.escape(c) + r'[-_.]', fn, re.I): hit = c; break
        (by[hit] if hit else loose).append(img(im['src']))
    if loose:
        for c in codes:
            if not by[c]: by[c] = loose[:]
    colors = []
    coloris_txt = li(body, 'Coloris')
    for c in codes:
        name = info['codes'].get(c)
        if not name and len(codes) == 1 and coloris_txt: name = coloris_txt.capitalize()
        if not name and ' - ' in p['title']:
            name = p['title'].split(' - ', 1)[1].split('—')[0].strip().capitalize()
        if not name and len(p['title'].split()) > 1 and len(codes) == 1:
            name = ' '.join(p['title'].split('—')[0].split()[1:]).capitalize() or None
        name = name or GLOBAL.get(c) or c
        if not by[c]: continue
        if name != c: name = accent(name)
        by[c].sort(key=lambda u: (0 if u.lower().split('?')[0].endswith('.png') else 1))  # détourés d'abord, photos portées ensuite
        colors.append({'c': c, 'n': name, 'f': family_of(name), 'a': 1 if avail[c] else 0, 'i': by[c][:6]})
    if not colors: continue
    title = re.sub(r'\s+—\s+Anti-lumière bleue', '', p['title']).strip()
    shape = info['shape'] or shape_of(li(body, 'Forme')) or shape_of(p['title']) or shape_of(body) or 'Carré'
    shape = {'Carré': 'Carré', 'Rond': 'Rond'}.get(shape, shape)
    if shape not in ['Rond', 'Aviateur', 'Carré', 'Ovale', 'Papillon', 'Rectangle', 'Hexagonal', 'Masque']:
        shape = shape_of(shape) or 'Carré'
    genders = sorted(info['genders'] - {'Mixte'}) or genders_of(li(body, 'Pour qui')) or (['Enfant'] if cat == 'enfants' else ['Femme', 'Homme'])
    if 'Mixte' in info['genders']: genders = sorted(set(genders) | {'Femme', 'Homme'})
    if cat == 'enfants': genders = ['Enfant']
    paras = [html.unescape(re.sub('<[^>]+>', '', x)).strip() for x in re.findall(r'<p>(.*?)</p>', body, re.S)]
    paras = [x for x in paras if x and not x.lower().startswith('les dimensions')]
    desc = ' '.join(paras)[:600]
    feats = [html.unescape(re.sub('<[^>]+>', '', x)).strip() for x in re.findall(r'<li>(.*?)</li>', body, re.S)]
    coll_key = {'optique': 'optique', 'solaire': 'solaire', 'enfants': 'enfants', 'sport': 'sport', 'blue': 'anti-lumiere-bleue'}[cat]
    rank = order[coll_key].get(h, 9999)
    best = order['nos-meilleures-ventes'].get(h, 0)
    out.append({
        'id': h, 'name': title, 'cat': cat, 'shape': shape, 'material': material_of(li(body, 'Matière')),
        'genders': genders, 'price': price, 'colors': colors, 'desc': desc, 'feats': feats[:8],
        'lensInfo': li(body, 'Verres'), 'rank': rank, 'best': best + 1 if h in order['nos-meilleures-ventes'] else 0,
        'isNew': p['created_at'] >= '2026-09-01', 'ref': (p['tags'] or [''])[0], 'avail': any(avail.values())
    })

# regroupe les fiches anti-lumière bleue (une fiche par coloris) en un modèle
names = sorted({x['name'] for x in out if x['cat'] != 'blue'}, key=len, reverse=True)
grouped = collections.OrderedDict(); rest = []
for x in out:
    if x['cat'] != 'blue': rest.append(x); continue
    t = x['name']
    base = t.split(' - ')[0].strip() if ' - ' in t else next((n for n in names if t == n or t.startswith(n + ' ')), t.split()[0])
    g = grouped.get(base)
    if not g:
        g = dict(x); g['name'] = base; g['id'] = norm(base).replace(' ', '-') + '-anti-lumiere-bleue'; g['colors'] = []
        g['desc'] = re.sub(r'^' + re.escape(t), base, x['desc'])
        grouped[base] = g
    for c in x['colors']:
        c = dict(c); c['h'] = x['id']; g['colors'].append(c)
    g['price'] = min(g['price'], x['price']); g['rank'] = min(g['rank'], x['rank']); g['avail'] = g['avail'] or x['avail']
out = rest + list(grouped.values())
out.sort(key=lambda x: (x['rank'], x['name']))
js = '/* Catalogue Optique pour tous — généré depuis le catalogue Shopify (' + str(len(out)) + ' produits).\n   Régénérer : python3 tools/extract.py <dossier_source> assets/js/catalog.js */\nvar RC = window.RC = window.RC || {};\nRC.IMG_BASE = "https://cdn.shopify.com/s/files/1/0606/0788/9653/files/";\nRC.PRODUCTS = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'
open(OUT, 'w', encoding='utf-8').write(js)
c = collections.Counter(x['cat'] for x in out)
print(len(out), c, os.path.getsize(OUT) // 1024, 'KB')
print('shapes', collections.Counter(x['shape'] for x in out))
print('mat', collections.Counter(x['material'] for x in out))
print('fam', collections.Counter(cc['f'] for x in out for cc in x['colors']).most_common())
print('unnamed', [ (x['name'],cc['c']) for x in out for cc in x['colors'] if cc['n']==cc['c']][:20])
print('unnamed colors', sum(1 for x in out for cc in x['colors'] if cc['n'] == cc['c']), 'of', sum(len(x['colors']) for x in out))
print('genders', collections.Counter(tuple(x['genders']) for x in out))
print('best', sorted([(x['best'], x['name'], x['cat']) for x in out if x['best']])[:12])
