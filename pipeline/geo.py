"""Map SSCASN lokasi_formasi strings to (provinsi, kab/kota)."""
import csv, re, os

HERE = os.path.dirname(os.path.abspath(__file__))

PAPUA_SPLIT = {
    'PAPUA SELATAN': ['MERAUKE', 'BOVEN DIGOEL', 'MAPPI', 'ASMAT'],
    'PAPUA TENGAH': ['NABIRE', 'PUNCAK JAYA', 'PANIAI', 'MIMIKA', 'PUNCAK', 'DOGIYAI', 'INTAN JAYA', 'DEIYAI'],
    'PAPUA PEGUNUNGAN': ['JAYAWIJAYA', 'PEGUNUNGAN BINTANG', 'YAHUKIMO', 'TOLIKARA', 'MAMBERAMO TENGAH', 'YALIMO', 'LANNY JAYA', 'NDUGA'],
    'PAPUA BARAT DAYA': ['SORONG', 'SORONG SELATAN', 'RAJA AMPAT', 'TAMBRAUW', 'MAYBRAT'],
}

def norm(s):
    s = (s or '').upper().replace('\t', ' ')
    s = re.sub(r'[^A-Z0-9]+', ' ', s)
    return ' ' + re.sub(r'\s+', ' ', s).strip() + ' '

def title(s):
    small = {'DAN'}
    return ' '.join(w.capitalize() if w not in small else w.lower() for w in s.split())

prov = {}
for pid, name in csv.reader(open(os.path.join(HERE, 'p.csv'))):
    prov[pid] = name
REG = []  # (kind, bare, provname)
for rid, pid, name in csv.reader(open(os.path.join(HERE, 'r.csv'))):
    kind = 'KOTA' if name.startswith('KOTA ') else 'KAB'
    bare = re.sub(r'^(KABUPATEN|KOTA) ', '', name)
    if kind == 'KOTA' and bare.startswith('ADM'):
        bare = re.sub(r'^ADM\S* ', '', bare)
    pn = prov[pid]
    for np_, lst in PAPUA_SPLIT.items():
        if bare in lst and pn in ('PAPUA', 'PAPUA BARAT'):
            pn = np_
    REG.append((kind, bare, pn))

ALIASES = {  # extra spellings -> (kind, bare)
    'FAK FAK': ('KAB', 'FAKFAK'), 'TOLI TOLI': ('KAB', 'TOLI-TOLI'), 'TOLITOLI': ('KAB', 'TOLI-TOLI'),
    'PANGKEP': ('KAB', 'PANGKAJENE DAN KEPULAUAN'), 'PANGKAJENE KEPULAUAN': ('KAB', 'PANGKAJENE DAN KEPULAUAN'),
    'BATANG HARI': ('KAB', 'BATANG HARI'), 'BATANGHARI': ('KAB', 'BATANG HARI'),
    'MAMUJU TENGAH': ('KAB', 'MAMUJU TENGAH'), 'SIAU TAGULANDANG BIARO': ('KAB', 'SIAU TAGULANDANG BIARO'),
    'LABUHANBATU': ('KAB', 'LABUHAN BATU'), 'LABUHANBATU UTARA': ('KAB', 'LABUHAN BATU UTARA'), 'LABUHANBATU SELATAN': ('KAB', 'LABUHAN BATU SELATAN'),
    'TANJUNGBALAI': ('KOTA', 'TANJUNG BALAI'), 'PEMATANGSIANTAR': ('KOTA', 'PEMATANG SIANTAR'),
    'TEBINGTINGGI': ('KOTA', 'TEBING TINGGI'), 'GUNUNGSITOLI': ('KOTA', 'GUNUNGSITOLI'),
    'PANGKALPINANG': ('KOTA', 'PANGKAL PINANG'), 'TANJUNGPINANG': ('KOTA', 'TANJUNG PINANG'),
    'BAUBAU': ('KOTA', 'BAUBAU'), 'BAU BAU': ('KOTA', 'BAUBAU'), 'PAREPARE': ('KOTA', 'PAREPARE'), 'PARE PARE': ('KOTA', 'PAREPARE'),
    'KUTAI KERTANEGARA': ('KAB', 'KUTAI KARTANEGARA'), 'KOTAWARINGIN BARAT': ('KAB', 'KOTAWARINGIN BARAT'),
    'MUKO MUKO': ('KAB', 'MUKO MUKO'), 'MUKOMUKO': ('KAB', 'MUKO MUKO'),
    'TULANG BAWANG': ('KAB', 'TULANGBAWANG'), 'TULANG BAWANG BARAT': ('KAB', 'TULANGBAWANG BARAT'),
    'PENUKAL ABAB LEMATANG ILIR': ('KAB', 'PENUKAL ABAB LEMATANG ILIR'), 'PALI': ('KAB', 'PENUKAL ABAB LEMATANG ILIR'),
    'KEPULAUAN SIAU TAGULANDANG BIARO': ('KAB', 'SIAU TAGULANDANG BIARO'),
    'PAHUWATO': ('KAB', 'POHUWATO'), 'KOTA BARU': ('KAB', 'KOTA BARU'),
    'MAHAKAM ULU': ('KAB', 'MAHAKAM ULU'), 'PENAJAM PASER UTARA': ('KAB', 'PENAJAM PASER UTARA'), 'PASER': ('KAB', 'PASER'),
    'BOLAANG MONGONDOW': ('KAB', 'BOLAANG MONGONDOW'), 'SUMBAWA BARAT': ('KAB', 'SUMBAWA BARAT'),
}

# cities/places not named like a kab/kota, mapped to (provinsi, kabkota)
PLACES = [
    ('JAKARTA', 'DKI JAKARTA', 'Jakarta'), ('DKI', 'DKI JAKARTA', 'Jakarta'),
    ('YOGYAKARTA', 'DI YOGYAKARTA', 'Kota Yogyakarta'), ('JOGJA', 'DI YOGYAKARTA', 'Kota Yogyakarta'),
    ('MARTAPURA', None, None), ('PELAIHARI', 'KALIMANTAN SELATAN', 'Kab. Tanah Laut'),
    ('BATULICIN', 'KALIMANTAN SELATAN', 'Kab. Tanah Bumbu'), ('BARABAI', 'KALIMANTAN SELATAN', 'Kab. Hulu Sungai Tengah'),
    ('KANDANGAN', 'KALIMANTAN SELATAN', 'Kab. Hulu Sungai Selatan'), ('AMUNTAI', 'KALIMANTAN SELATAN', 'Kab. Hulu Sungai Utara'),
    ('MARABAHAN', 'KALIMANTAN SELATAN', 'Kab. Barito Kuala'), ('PARINGIN', 'KALIMANTAN SELATAN', 'Kab. Balangan'),
    ('RANTAU', None, None),
    ('SAMARINDA', 'KALIMANTAN TIMUR', 'Kota Samarinda'), ('PALANGKARAYA', 'KALIMANTAN TENGAH', 'Kota Palangka Raya'),
    ('MAKASSAR', 'SULAWESI SELATAN', 'Kota Makassar'), ('UJUNG PANDANG', 'SULAWESI SELATAN', 'Kota Makassar'),
    ('BANDUNG', 'JAWA BARAT', 'Kota Bandung'), ('SURABAYA', 'JAWA TIMUR', 'Kota Surabaya'), ('SEMARANG', 'JAWA TENGAH', 'Kota Semarang'),
    ('MEDAN', 'SUMATERA UTARA', 'Kota Medan'), ('PADANG', 'SUMATERA BARAT', 'Kota Padang'), ('PALEMBANG', 'SUMATERA SELATAN', 'Kota Palembang'),
    ('PEKANBARU', 'RIAU', 'Kota Pekanbaru'), ('BATAM', 'KEPULAUAN RIAU', 'Kota Batam'), ('DENPASAR', 'BALI', 'Kota Denpasar'),
    ('KUPANG', 'NUSA TENGGARA TIMUR', 'Kota Kupang'), ('MATARAM', 'NUSA TENGGARA BARAT', 'Kota Mataram'),
    ('MANADO', 'SULAWESI UTARA', 'Kota Manado'), ('PALU', 'SULAWESI TENGAH', 'Kota Palu'), ('KENDARI', 'SULAWESI TENGGARA', 'Kota Kendari'),
    ('AMBON', 'MALUKU', 'Kota Ambon'), ('TERNATE', 'MALUKU UTARA', 'Kota Ternate'), ('SOFIFI', 'MALUKU UTARA', 'Kota Tidore Kepulauan'),
    ('JAYAPURA', 'PAPUA', 'Kota Jayapura'), ('MANOKWARI', 'PAPUA BARAT', 'Kab. Manokwari'), ('PONTIANAK', 'KALIMANTAN BARAT', 'Kota Pontianak'),
    ('BENGKULU', 'BENGKULU', 'Kota Bengkulu'), ('JAMBI', 'JAMBI', 'Kota Jambi'), ('BANDA ACEH', 'ACEH', 'Kota Banda Aceh'),
    ('BANDAR LAMPUNG', 'LAMPUNG', 'Kota Bandar Lampung'), ('SERANG', 'BANTEN', 'Kota Serang'), ('MALANG', 'JAWA TIMUR', 'Kota Malang'),
    ('BOGOR', 'JAWA BARAT', 'Kota Bogor'), ('TANGERANG', 'BANTEN', 'Kab. Tangerang'), ('BEKASI', 'JAWA BARAT', 'Kota Bekasi'),
    ('DEPOK', 'JAWA BARAT', 'Kota Depok'), ('SOLO', 'JAWA TENGAH', 'Kota Surakarta'), ('PURWOKERTO', 'JAWA TENGAH', 'Kab. Banyumas'),
    ('JEMBER', 'JAWA TIMUR', 'Kab. Jember'), ('GORONTALO', 'GORONTALO', 'Kota Gorontalo'), ('MAMUJU', 'SULAWESI BARAT', 'Kab. Mamuju'),
    ('TANJUNG SELOR', 'KALIMANTAN UTARA', 'Kab. Bulungan'), ('TARAKAN', 'KALIMANTAN UTARA', 'Kota Tarakan'),
    ('BALIKPAPAN', 'KALIMANTAN TIMUR', 'Kota Balikpapan'), ('MERAUKE', 'PAPUA SELATAN', 'Kab. Merauke'), ('NABIRE', 'PAPUA TENGAH', 'Kab. Nabire'),
    ('WAMENA', 'PAPUA PEGUNUNGAN', 'Kab. Jayawijaya'), ('SORONG', 'PAPUA BARAT DAYA', 'Kota Sorong'), ('CIREBON', 'JAWA BARAT', 'Kota Cirebon'),
    ('TASIKMALAYA', 'JAWA BARAT', 'Kota Tasikmalaya'), ('KEDIRI', 'JAWA TIMUR', 'Kota Kediri'), ('MADIUN', 'JAWA TIMUR', 'Kota Madiun'),
    ('PEKALONGAN', 'JAWA TENGAH', 'Kota Pekalongan'), ('MAGELANG', 'JAWA TENGAH', 'Kota Magelang'), ('PADANGSIDIMPUAN', 'SUMATERA UTARA', 'Kota Padangsidimpuan'),
    ('BUKITTINGGI', 'SUMATERA BARAT', 'Kota Bukittinggi'), ('LHOKSEUMAWE', 'ACEH', 'Kota Lhokseumawe'), ('PALOPO', 'SULAWESI SELATAN', 'Kota Palopo'),
    ('BITUNG', 'SULAWESI UTARA', 'Kota Bitung'), ('TUAL', 'MALUKU', 'Kota Tual'), ('SAMPIT', 'KALIMANTAN TENGAH', 'Kab. Kotawaringin Timur'),
    ('PANGKALAN BUN', 'KALIMANTAN TENGAH', 'Kab. Kotawaringin Barat'), ('SINGKAWANG', 'KALIMANTAN BARAT', 'Kota Singkawang'),
    ('MADURA', 'JAWA TIMUR', 'Kab. Pamekasan'), ('TARUTUNG', 'SUMATERA UTARA', 'Kab. Tapanuli Utara'), ('MEULABOH', 'ACEH', 'Kab. Aceh Barat'),
    ('TAKENGON', 'ACEH', 'Kab. Aceh Tengah'), ('TORAJA', 'SULAWESI SELATAN', 'Kab. Tana Toraja'), ('AMBARAWA', 'JAWA TENGAH', 'Kab. Semarang'),
    ('LOMBOK', 'NUSA TENGGARA BARAT', None), ('LAWANG', 'JAWA TIMUR', 'Kab. Malang'), ('TATELU', 'SULAWESI UTARA', 'Kab. Minahasa Utara'),
    ('ANTASARI', 'KALIMANTAN SELATAN', 'Kota Banjarmasin'), ('LAMBUNG MANGKURAT', 'KALIMANTAN SELATAN', 'Kota Banjarmasin'),
    ('METRO JAYA', 'DKI JAKARTA', 'Jakarta'), ('CILACAP', 'JAWA TENGAH', 'Kab. Cilacap'), ('BALI', 'BALI', None),
    ('SULAWESI', None, None), ('KALIMANTAN', None, None), ('SUMATERA', None, None), ('PAPUA', 'PAPUA', None), ('MALUKU', 'MALUKU', None),
]

PROVS = sorted(set(prov.values()) | set(PAPUA_SPLIT), key=len, reverse=True)
PROV_ALIASES = {'DI YOGYAKARTA': ['DAERAH ISTIMEWA YOGYAKARTA', 'D I YOGYAKARTA', 'DIY'], 'NUSA TENGGARA BARAT': ['NTB'], 'NUSA TENGGARA TIMUR': ['NTT'],
                'KEPULAUAN BANGKA BELITUNG': ['BANGKA BELITUNG', 'BABEL'], 'DKI JAKARTA': ['DKI JAKARTA', 'DAERAH KHUSUS IBUKOTA JAKARTA'],
                'SUMATERA UTARA': ['SUMUT'], 'SUMATERA BARAT': ['SUMBAR'], 'SUMATERA SELATAN': ['SUMSEL'], 'SULAWESI SELATAN': ['SULSEL'],
                'KALIMANTAN SELATAN': ['KALSEL'], 'JAWA BARAT': ['JABAR'], 'JAWA TENGAH': ['JATENG'], 'JAWA TIMUR': ['JATIM'],
                'SULAWESI TENGGARA': ['SULTRA'], 'KEPULAUAN RIAU': ['KEPRI'], 'MALUKU UTARA': ['MALUT'], 'KALIMANTAN TENGAH': ['KALTENG'],
                'KALIMANTAN TIMUR': ['KALTIM'], 'KALIMANTAN BARAT': ['KALBAR'], 'KALIMANTAN UTARA': ['KALTARA'], 'SULAWESI TENGAH': ['SULTENG'],
                'SULAWESI UTARA': ['SULUT'], 'SULAWESI BARAT': ['SULBAR'], 'PAPUA BARAT': ['PABAR']}

def _pat(name):
    toks = re.sub(r'[^A-Z0-9]+', ' ', name).split()
    return r'\s?'.join(toks)

# bare-name patterns; ambiguous bare names are only matched with an explicit KAB/KOTA prefix
from collections import defaultdict
_bare = defaultdict(list)
for kind, bare, pn in REG:
    _bare[re.sub(r'[^A-Z0-9]', '', bare)].append((kind, bare, pn))
AMBIG_BARE = {'BANJAR', 'BATU', 'BARAT', 'PUNCAK', 'AGAM', 'SIAK', 'PASER', 'SERANG', 'BOGOR', 'MALANG', 'KUPANG', 'BEKASI', 'TANGERANG'}

def label(kind, bare):
    return ('Kota ' if kind == 'KOTA' else 'Kab. ') + title(bare)

PREFIXED = []  # (regex, kind, bare, pn)
BARE = []
for kind, bare, pn in sorted(REG, key=lambda x: -len(x[1])):
    p = _pat(bare)
    pre = r'(?:KOTA|KOTAMADYA|KOTA ADMINISTRASI)' if kind == 'KOTA' else r'(?:KAB|KABUPATEN)'
    PREFIXED.append((re.compile(r' ' + pre + r' ' + p + r' '), kind, bare, pn))
    key = re.sub(r'[^A-Z0-9]', '', bare)
    if key not in AMBIG_BARE and len(_bare[key]) == 1 and len(key) >= 4:
        BARE.append((re.compile(r' ' + p + r' '), kind, bare, pn))
for alias, (kind, bare) in ALIASES.items():
    hits = [r for r in REG if r[0] == kind and r[1] == bare]
    if hits:
        BARE.append((re.compile(r' ' + _pat(alias) + r' '), kind, bare, hits[0][2]))
BARE.sort(key=lambda x: -len(x[0].pattern))
PLACE_RX = [(re.compile(r' ' + _pat(k) + r' '), p, kk) for k, p, kk in sorted(PLACES, key=lambda x: -len(x[0]))]
PROV_RX = []
for p in PROVS:
    for a in [p] + PROV_ALIASES.get(p, []):
        PROV_RX.append((re.compile(r' ' + _pat(a) + r' '), p))
PROV_RX.sort(key=lambda x: -len(x[0].pattern))

def _last_hit(rx_list, s):
    """among regex hits, prefer the one whose match ends latest (most specific segment)."""
    best = None
    for item in rx_list:
        m = item[0].search(s)
        if m:
            # take the last occurrence
            end = max(mm.end() for mm in item[0].finditer(s))
            if best is None or end > best[0]:
                best = (end, item)
    return best[1] if best else None

def locate(lok):
    """Return (provinsi, kabkota or None, method)."""
    segs = (lok or '').split('|')
    # search from the most specific (last) segment backwards, skipping the instansi name
    for i in range(len(segs) - 1, 0 if len(segs) > 1 else -1, -1):
        s = norm(segs[i])
        h = _last_hit(PREFIXED, s)
        if h: return h[3], label(h[1], h[2]), 'kabkota'
        h = _last_hit(BARE, s)
        if h: return h[3], label(h[1], h[2]), 'kabkota'
        h = _last_hit(PROV_RX, s)
        if h: return h[1], None, 'provinsi'
        h = _last_hit(PLACE_RX, s)
        if h and h[1]: return h[1], h[2], 'kota'
    return None, None, 'pusat'
