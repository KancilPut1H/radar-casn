#!/usr/bin/env python3
"""Fetch all formasi of 'Seleksi CASN Nasional 2026' from the SSCASN public API and write the
same compact snapshot format that fetch.js produces in the browser.

Usage: python3 fetch_api.py OUT.json
"""
import json, sys, urllib.request, datetime

EVENT = '01a1f6d0-b9de-7098-8ffc-ea929f5ad285'
URL = 'https://api-rekrutmen.bkn.go.id/portal/api/spf/' + EVENT

req = urllib.request.Request(URL, headers={
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
    'Accept': 'application/json, text/plain, */*',
    'Origin': 'https://sscasn.bkn.go.id',
    'Referer': 'https://sscasn.bkn.go.id/',
})
with urllib.request.urlopen(req, timeout=180) as r:
    j = json.load(r)
d = j['data']
if not d:
    sys.exit('empty data from API')

lists, maps = {}, {}
def idx(k, v):
    m = maps.setdefault(k, {}); l = lists.setdefault(k, [])
    if v not in m:
        m[v] = len(l); l.append(v)
    return m[v]

rows = [[idx('ins', x['instansi']), idx('jab', x['nama_jabatan']), idx('grp', x['group_pendidikan']),
         idx('pend', x['nama_pendidikan']), idx('lok', x['lokasi_formasi']), idx('jf', x['jenis_formasi']),
         x['jumlah'], x['usia_min'], x['usia_max'], x['penghasilan_min'], x['penghasilan_max'],
         1 if x.get('is_disabilitas') == '1' else 0, idx('job', x.get('jobdesc') or ''), x['jabatan_kode'], x['id']]
        for x in d]
out = {'fetched_at': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.000Z'),
       'cols': ['ins', 'jab', 'grp', 'pend', 'lok', 'jf', 'jumlah', 'usia_min', 'usia_max', 'gaji_min', 'gaji_max', 'disab', 'job', 'kode', 'id'],
       'lists': lists, 'rows': rows}
json.dump(out, open(sys.argv[1], 'w'), ensure_ascii=False, separators=(',', ':'))
print(f"formasi {len(d)} kebutuhan {sum(x['jumlah'] or 0 for x in d)}")
