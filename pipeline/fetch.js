// Run in the built-in browser on a page at https://sscasn.bkn.go.id (CORS only allows that origin).
// Fetches all formasi of "Seleksi CASN Nasional 2026", compacts them, and downloads
// sscasn_formasi_<YYYY-MM-DD_HHMM>.json into the Downloads folder. Returns a short summary.
const EVENT = '01a1f6d0-b9de-7098-8ffc-ea929f5ad285';
const r = await fetch('https://api-rekrutmen.bkn.go.id/portal/api/spf/' + EVENT);
const j = await r.json();
const d = j.data;
const dict = {}, lists = {};
const idx = (k, v) => { if (!dict[k]) { dict[k] = new Map(); lists[k] = []; } const m = dict[k]; if (!m.has(v)) { m.set(v, lists[k].length); lists[k].push(v); } return m.get(v); };
const rows = d.map(x => [idx('ins', x.instansi), idx('jab', x.nama_jabatan), idx('grp', x.group_pendidikan), idx('pend', x.nama_pendidikan), idx('lok', x.lokasi_formasi), idx('jf', x.jenis_formasi), x.jumlah, x.usia_min, x.usia_max, x.penghasilan_min, x.penghasilan_max, x.is_disabilitas === '1' ? 1 : 0, idx('job', x.jobdesc || ''), x.jabatan_kode, x.id]);
const now = new Date();
const out = { fetched_at: now.toISOString(), cols: ['ins','jab','grp','pend','lok','jf','jumlah','usia_min','usia_max','gaji_min','gaji_max','disab','job','kode','id'], lists, rows };
const wib = new Date(now.getTime() + 7 * 36e5).toISOString();
const name = 'sscasn_formasi_' + wib.slice(0, 10) + '_' + wib.slice(11, 13) + wib.slice(14, 16) + '.json';
const a = document.createElement('a');
a.href = URL.createObjectURL(new Blob([JSON.stringify(out)], { type: 'application/json' }));
a.download = name; document.body.appendChild(a); a.click();
({ status: r.status, formasi: d.length, kebutuhan: d.reduce((s, x) => s + (x.jumlah || 0), 0), file: name });
