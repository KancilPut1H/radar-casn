#!/usr/bin/env python3
"""Ambil logo instansi yang belum ada dari portal SSCASN, simpan ke logo/<nama>.webp,
dan catat warna dominannya di data/instansi.json. Dijalankan oleh GitHub Actions.

Usage: python3 pipeline/fetch_logos.py   (dari root repo)
"""
import json, re, io, sys, colorsys, urllib.request

BASE = 'https://sscasn.bkn.go.id'
HDR = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
       'Referer': BASE + '/'}

def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=HDR), timeout=60) as r:
        return r.read()

def main():
    F = json.load(open('data/formasi.json'))
    I = json.load(open('data/instansi.json'))
    have = {k.lower() for k in I}
    missing = [n for n in F['lists']['ins'] if n.lower() not in have]
    if not missing:
        print('semua logo sudah ada'); return
    html = get(BASE + '/daftar-formasi/').decode('utf-8', 'replace')
    js_paths = set(re.findall(r'/_astro/[A-Za-z0-9_.-]+\.js', html))
    pairs = []
    seen = set()
    queue = sorted(js_paths, key=lambda p: 'logo' in p.lower())
    while queue and not pairs:
        p = queue.pop()
        if p in seen: continue
        seen.add(p)
        try:
            t = get(BASE + p).decode('utf-8', 'replace')
        except Exception:
            continue
        found = re.findall(r'match:`([^`]+)`,file:`([^`]+\.webp)`', t)
        if found and 'casn_phtc_2026' in t:
            pairs = found; break
        for x in re.findall(r'/_astro/[A-Za-z0-9_.-]+\.js|\./[A-Za-z0-9_.-]+\.js', t):
            x = '/_astro/' + x[2:] if x.startswith('./') else x
            if x not in seen:
                # utamakan berkas yang namanya mengandung "logo"
                (queue.append if 'logo' in x.lower() else lambda v: queue.insert(0, v))(x)
    if not pairs:
        print('peta logo tidak ditemukan'); return
    from PIL import Image
    changed = False
    for n in missing:
        cands = sorted({f: m for m, f in pairs if m.lower() in n.lower() or n.lower() in m.lower()}.items(), key=lambda fm: -len(fm[1]))
        raw = hit = None
        for f, _m in cands:
            for d in ('/assets/logo/casn_phtc_2026/', '/assets/logo/'):
                try:
                    raw = get(BASE + d + f); hit = f; break
                except Exception as e:
                    print('gagal unduh', d + f, e)
            if raw: break
        if not raw:
            print('tidak ada logo untuk', n); continue
        im = Image.open(io.BytesIO(raw)).convert('RGBA')
        im.thumbnail((96, 96))
        short = re.sub(r'[^a-z0-9_-]', '', hit.replace('.webp', '').split('_')[-1].lower()) or 'logo'
        im.save(f'logo/{short}.webp', quality=88, method=6)
        buckets = {}
        for r, g, b, a in im.resize((48, 48)).getdata():
            if a < 200: continue
            h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
            if s < .35 or l < .15 or l > .85: continue
            buckets.setdefault(round(h * 24) % 24, []).append((r, g, b))
        color = None
        if buckets:
            c = max(buckets.values(), key=len)
            color = '#%02x%02x%02x' % tuple(sum(x[i] for x in c) // len(c) for i in range(3))
        I[n] = {'logo': f'logo/{short}.webp', 'color': color, 'w': im.width, 'h': im.height}
        changed = True
        print('logo baru:', n, short, color)
    if changed:
        json.dump(I, open('data/instansi.json', 'w'), ensure_ascii=False, indent=0)

if __name__ == '__main__':
    try:
        main()
    except Exception as e:  # logo tidak boleh menggagalkan update data
        print('fetch_logos gagal:', e); sys.exit(0)
