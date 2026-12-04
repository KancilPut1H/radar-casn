#!/usr/bin/env python3
"""Radar CASN 2026 — data builder.

Usage:
  python3 build.py formasi RAW_JSON HARIAN_JSON OUTDIR
      RAW_JSON  : compact snapshot downloaded from the SSCASN API via the browser
                  ({fetched_at, cols, lists, rows}); see README.md
      HARIAN_JSON: canonical daily history (updated in place)
      OUTDIR    : site folder; writes OUTDIR/data/formasi.json and OUTDIR/data/harian.json

  python3 build.py pelamar HARIAN_JSON --ts 2026-12-01T09:49:00+07:00 --src "BKN via detik.com" \
          --url https://... --total 297061 --submit 65389 [--rows rows.csv]
      rows.csv: instansi,pelamar,submit  (no header). Replaces a snapshot with the same ts.
"""
import json, sys, os, csv, argparse, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from geo import locate

PROV_ORDER = ['ACEH', 'SUMATERA UTARA', 'SUMATERA BARAT', 'RIAU', 'JAMBI', 'SUMATERA SELATAN', 'BENGKULU', 'LAMPUNG',
              'KEPULAUAN BANGKA BELITUNG', 'KEPULAUAN RIAU', 'DKI JAKARTA', 'JAWA BARAT', 'JAWA TENGAH', 'DI YOGYAKARTA',
              'JAWA TIMUR', 'BANTEN', 'BALI', 'NUSA TENGGARA BARAT', 'NUSA TENGGARA TIMUR', 'KALIMANTAN BARAT',
              'KALIMANTAN TENGAH', 'KALIMANTAN SELATAN', 'KALIMANTAN TIMUR', 'KALIMANTAN UTARA', 'SULAWESI UTARA',
              'SULAWESI TENGAH', 'SULAWESI SELATAN', 'SULAWESI TENGGARA', 'GORONTALO', 'SULAWESI BARAT', 'MALUKU',
              'MALUKU UTARA', 'PAPUA BARAT', 'PAPUA BARAT DAYA', 'PAPUA', 'PAPUA SELATAN', 'PAPUA TENGAH', 'PAPUA PEGUNUNGAN']

def tcase(s):
    return ' '.join(w if w in ('DKI', 'DI') else w.capitalize() for w in s.split())

def load(p, default):
    try:
        return json.load(open(p))
    except FileNotFoundError:
        return default

def cmd_formasi(raw_p, harian_p, outdir):
    D = json.load(open(raw_p))
    L, R = D['lists'], D['rows']
    ci = {c: i for i, c in enumerate(D['cols'])}
    provs = [tcase(p) for p in PROV_ORDER] + ['Pusat / lokasi tidak spesifik']
    pidx = {p: i for i, p in enumerate(PROV_ORDER)}
    kabs, kidx = [], {}
    lokgeo = []
    for lok in L['lok']:
        p, k, how = locate(lok)
        pi = pidx.get(p, len(PROV_ORDER))
        if k is None and p is not None:
            k = 'Tingkat provinsi'
        if k is None:
            k = '-'
        key = (pi, k)
        if key not in kidx:
            kidx[key] = len(kabs); kabs.append(k)
        lokgeo.append([pi, kidx[key]])
    out_rows = []
    for r in R:
        out_rows.append([r[ci['ins']], r[ci['jab']], r[ci['grp']], r[ci['pend']], r[ci['lok']], r[ci['jf']],
                         r[ci['jumlah']], r[ci['usia_max']], r[ci['gaji_min']], r[ci['gaji_max']], r[ci['disab']], r[ci['job']]])
    lists = dict(L)
    lists['grp'] = [g or 'Tidak disebut' for g in L['grp']]
    lists['prov'] = provs
    lists['kab'] = kabs
    lists['lokgeo'] = lokgeo
    formasi = {'fetched_at': D['fetched_at'], 'source': 'https://api-rekrutmen.bkn.go.id/portal/api/spf (event Seleksi CASN Nasional 2026)',
               'cols': ['ins', 'jab', 'grp', 'pend', 'lok', 'jf', 'jumlah', 'usia_max', 'gaji_min', 'gaji_max', 'disab', 'job'],
               'lists': lists, 'rows': out_rows}
    # daily summary
    KS = pidx['KALIMANTAN SELATAN']
    ins = collections.defaultdict(lambda: [0, 0])
    tot_f = tot_k = ks_f = ks_k = 0
    for r in R:
        n = L['ins'][r[ci['ins']]]
        ins[n][0] += 1; ins[n][1] += r[ci['jumlah']] or 0
        tot_f += 1; tot_k += r[ci['jumlah']] or 0
        if lokgeo[r[ci['lok']]][0] == KS:
            ks_f += 1; ks_k += r[ci['jumlah']] or 0
    import datetime as _dt
    _t = _dt.datetime.fromisoformat(D['fetched_at'].replace('Z', '+00:00'))
    date = (_t + _dt.timedelta(hours=7)).strftime('%Y-%m-%d')  # WIB date
    H = load(harian_p, {'pelamar': [], 'formasi': []})
    H['formasi'] = [x for x in H['formasi'] if x['date'] != date]
    H['formasi'].append({'date': date, 'fetched_at': D['fetched_at'], 'formasi': tot_f, 'kebutuhan': tot_k,
                         'kalsel_formasi': ks_f, 'kalsel_kebutuhan': ks_k, 'ins': dict(ins)})
    H['formasi'].sort(key=lambda x: x['date'])
    json.dump(H, open(harian_p, 'w'), ensure_ascii=False, indent=1)
    os.makedirs(os.path.join(outdir, 'data'), exist_ok=True)
    json.dump(formasi, open(os.path.join(outdir, 'data', 'formasi.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    json.dump(H, open(os.path.join(outdir, 'data', 'harian.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    print(f'formasi {tot_f}  kebutuhan {tot_k}  kalsel {ks_f}/{ks_k}  fetched {D["fetched_at"]}')

def cmd_pelamar(a):
    H = load(a.harian, {'pelamar': [], 'formasi': []})
    rows = None
    if a.rows:
        rows = [[r[0].strip(), int(r[1]), int(r[2])] for r in csv.reader(open(a.rows)) if r and r[0].strip()]
    snap = {'ts': a.ts, 'total': a.total, 'submit': a.submit, 'rows': rows, 'src': a.src, 'url': a.url}
    if rows:
        st = sum(r[1] for r in rows); ss = sum(r[2] for r in rows)
        if a.total and st != a.total: print(f'WARNING: rows sum {st} != total {a.total}')
        if a.submit and ss != a.submit: print(f'WARNING: rows submit sum {ss} != submit {a.submit}')
    H['pelamar'] = [x for x in H['pelamar'] if x['ts'] != a.ts] + [snap]
    H['pelamar'].sort(key=lambda x: x['ts'])
    json.dump(H, open(a.harian, 'w'), ensure_ascii=False, indent=1)
    print('pelamar snapshots:', [(x['ts'], x['total']) for x in H['pelamar']])

if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == 'formasi':
        cmd_formasi(*sys.argv[2:5])
    elif len(sys.argv) > 1 and sys.argv[1] == 'pelamar':
        ap = argparse.ArgumentParser()
        ap.add_argument('cmd'); ap.add_argument('harian')
        ap.add_argument('--ts', required=True); ap.add_argument('--src', required=True); ap.add_argument('--url', default='')
        ap.add_argument('--total', type=int, required=True); ap.add_argument('--submit', type=int)
        ap.add_argument('--rows')
        cmd_pelamar(ap.parse_args())
    else:
        print(__doc__)
