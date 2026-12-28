/* Radar CASN by KancilHit4m — semua logika halaman */
{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>n==null||!isFinite(n)?'–':Number(n).toLocaleString('id-ID');
const f1=n=>n==null||!isFinite(n)?'–':n.toLocaleString('id-ID',{maximumFractionDigits:n<10?1:0});
const rp=n=>n?'Rp'+(n/1e6).toLocaleString('id-ID',{maximumFractionDigits:1})+' jt':'–';
const MON=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
const wib=ts=>new Date(new Date(ts).getTime()+7*36e5);
const when=ts=>{const w=wib(ts);return `${w.getUTCDate()} ${MON[w.getUTCMonth()]} ${w.getUTCFullYear()}, ${String(w.getUTCHours()).padStart(2,'0')}.${String(w.getUTCMinutes()).padStart(2,'0')} WIB`};
const day=ts=>{const w=wib(ts);return `${w.getUTCDate()} ${MON[w.getUTCMonth()]}`};
const short=n=>String(n).replace(/^Kementerian Kependudukan Dan Pembangunan Keluarga\/.*$/i,'Kemendukbangga/BKKBN').replace(/^Kementerian /,'Kemen. ').replace(/^Kejaksaan Republik Indonesia$/,'Kejaksaan RI').replace(/^Kepolisian Negara.*$/i,'Polri');
const ABBR={'badan gizi nasional':'BGN','badan intelijen negara':'BIN','badan pemeriksa keuangan':'BPK','badan pengawasan keuangan dan pembangunan':'BPKP','badan pusat statistik':'BPS','badan siber dan sandi negara':'BSSN','kejaksaan republik indonesia':'Kejaksaan','kementerian agama':'Kemenag','kementerian hak asasi manusia':'KemenHAM','kementerian hukum':'Kemenkum','kementerian imigrasi dan pemasyarakatan':'Imipas','kementerian kehutanan':'Kemenhut','kementerian kelautan dan perikanan':'KKP','kementerian kesehatan':'Kemenkes','kementerian keuangan':'Kemenkeu','kementerian koperasi':'Kemenkop','kementerian luar negeri':'Kemlu','kementerian pendidikan dasar dan menengah':'Dikdasmen','kementerian pendidikan tinggi, sains, dan teknologi':'Diktisaintek','kementerian pertanian':'Kementan','kepolisian negara':'Polri','mahkamah agung ri':'MA'};
const abbr=n=>{const k=String(n).toLowerCase();return ABBR[k]||(k.startsWith('kementerian kependudukan')?'BKKBN':short(n))};
const rcls=r=>r==null?'':r<1?'r0':r<10?'r1':'r2';
const rchip=r=>r==null?'<span class="note">–</span>':`<span class="rt ${rcls(r)}">${esc(f1(r))}</span>`;
const CLOSE=new Date('2026-12-27T23:59:59+07:00'); /* diperpanjang BKN dari 21 Des (bkn.go.id, 21/12/2026) */
const SCHED=[['d','27 Nov – 27 Des','Pendaftaran','2026-11-27','2026-12-27'],['a','5 – 8 Jan','Pengumuman hasil seleksi administrasi','2027-01-05','2027-01-08'],['a','9 – 11 Jan','Masa sanggah administrasi','2027-01-09','2027-01-11'],['a','14 – 16 Jan','Pengumuman pasca sanggah','2027-01-14','2027-01-16'],['s','27 Jan – 1 Feb','Pengumuman jadwal SKD','2027-01-27','2027-02-01'],['s','2 – 21 Feb','Pelaksanaan SKD','2027-02-02','2027-02-21'],['s','1 – 7 Mar','Pengumuman hasil SKD','2027-03-01','2027-03-07'],['b','24 – 29 Mar','Pengumuman jadwal SKB','2027-03-24','2027-03-29'],['b','30 Mar – 6 Apr','SKB metode CAT','2027-03-30','2027-04-06'],['b','3 – 12 Apr','SKB tambahan / non-CAT','2027-04-03','2027-04-12'],['z','15 – 20 Apr','Pra sanggah hasil integrasi akhir','2027-04-15','2027-04-20'],['z','21 – 23 Apr','Masa sanggah hasil akhir','2027-04-21','2027-04-23'],['z','29 Apr – 2 Mei','Pengumuman pasca sanggah akhir','2027-04-29','2027-05-02'],['z','3 – 17 Mei','Pengisian DRH','2027-05-03','2027-05-17']];
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let H,F,I={},ratio={},sortMode='p',idx=[],PU=-1,W=LS.get('radarcasn_w',null),JUR=null,JORDER=[];
const info=n=>I[String(n).toLowerCase()]||{};
const col=n=>{const c=info(n).color;return /^#[0-9a-f]{6}$/i.test(c||'')?c:'#64748b'};
const logo=n=>{const l=info(n).logo;return `<span class="lg">${l&&/^logo\/[a-z0-9_-]+\.webp$/.test(l)?`<img src="${l}" alt="" loading="lazy" width="28" height="28">`:''}</span>`};

/* ---------- jenjang ---------- */
const JEN=[['SMA/SMK',['SLTA','SLTA Kejuruan','SLTA Keguruan']],['D-I s.d. D-III',['Diploma I','Diploma II','Diploma III/Sarjana Muda']],['D-IV',['Diploma IV']],['S-1',['S-1/Sarjana']],['S-2/S-3',['S-2','S-3/Doktor']],['Profesi & Spesialis',['Profesi','Spesialis','Subspesialis']],['Tidak disebut',['Tidak disebut']]];
const JMAP={};JEN.forEach(([b,ls])=>ls.forEach(l=>JMAP[l]=b));
const jbuckets=g=>[...new Set(String(g||'Tidak disebut').split(' | ').map(x=>JMAP[x.trim()]||'Tidak disebut'))];

/* ---------- identitas formasi (untuk simpan & banding) ---------- */
const keyOf=r=>{const L=F.lists,s=L.ins[r[0]]+'|'+L.jab[r[1]]+'|'+L.lok[r[4]]+'|'+L.jf[r[5]];let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return (h>>>0).toString(36)};
let FAV=LS.get('radarcasn_fav',[]),CMP=LS.get('radarcasn_cmp',[]),BYKEY=new Map();
const saveSets=()=>{LS.set('radarcasn_fav',FAV);LS.set('radarcasn_cmp',CMP);badges()};
function badges(){
  $('#nfav').textContent=FAV.length;
  const n=$('#ncmp');n.textContent=CMP.length;n.hidden=!CMP.length;
  const b=$('#cmpbar');b.textContent=`Bandingkan (${CMP.length})`;b.hidden=!CMP.length||view==='banding';
}

/* ================= ROUTER ================= */
const VT={statistik:['Statistik pendaftar CPNS 2026','Perkembangan pelamar per instansi dari setiap rilis BKN.'],cari:['Cari formasi','Saring menurut jurusan, instansi, lokasi, jenjang, dan jalur. Simpan formasi atau bandingkan sampai tiga.'],jurusan:['Formasi per jurusan','Pilih jurusan di ijazah Anda untuk melihat kursi dan instansi yang menerimanya.'],jenjang:['Formasi per jenjang','Kursi menurut jenjang pendidikan, lalu rinciannya per instansi.'],penghasilan:['Penghasilan per instansi','Rentang penghasilan yang dicantumkan SSCASN pada setiap formasi.'],banding:['Bandingkan formasi','Sampai tiga formasi berdampingan.'],nilai:['Cek nilai SKD','Bandingkan nilai tryout atau nilai SKD 2024 Anda dengan ambang batas SKD CPNS 2026.'],metode:['Catatan tentang data','Dari mana angka-angka di situs ini berasal.']};
const VIEWS=['beranda',...Object.keys(VT)];
const ALIAS={instansi:'beranda',wilayah:'beranda',provinsi:'beranda',jadwal:'beranda',atas:'beranda'};
let view='beranda';
function route(){
  const h=decodeURIComponent(location.hash.slice(1));
  const v=VIEWS.includes(h)?h:(ALIAS[h]||'beranda');
  const changed=v!==view;view=v;
  $$('[data-view]').forEach(s=>s.hidden=s.dataset.view!==v);
  $$('.tabs a').forEach(a=>a.setAttribute('aria-current',a.getAttribute('href')==='#'+v?'page':'false'));
  $('#hero').hidden=v!=='beranda';$('#vhead').hidden=v==='beranda';
  if(VT[v]){$('#vtitle').textContent=VT[v][0];$('#vsub').textContent=VT[v][1]}
  document.title=v==='beranda'?'Radar CASN by KancilHit4m':`${VT[v][0]} · Radar CASN by KancilHit4m`;
  if(ALIAS[h]){const el=document.getElementById(h);if(el)requestAnimationFrame(()=>el.scrollIntoView())}else if(changed)window.scrollTo(0,0);
  const cur=$('.tabs a[aria-current=page]');if(cur)cur.scrollIntoView({block:'nearest',inline:'nearest'});
  badges();render();
}
function render(){
  if(view==='nilai')skd();
  if(!H)return;
  if(view==='statistik')stats();
  if(!F)return;
  if(view==='cari')search();
  if(view==='jurusan')jurView();
  if(view==='jenjang')jenView();
  if(view==='penghasilan')payView();
  if(view==='banding')cmpView();
}
window.addEventListener('hashchange',route);

/* ================= BERANDA ================= */
function headline(){
  const P=H.pelamar,last=[...P].reverse().find(x=>x.rows)||P[P.length-1],latest=P[P.length-1],prev=P[P.length-2];
  const FD=H.formasi[H.formasi.length-1];
  const insK={};for(const[k,v]of Object.entries(FD.ins))insK[k.toLowerCase()]=v;
  const rows=(last.rows||[]).map(([n,p,s])=>{const k=insK[n.toLowerCase()]||[0,0];return{n,p,s,f:k[0],k:k[1],r:k[1]?p/k[1]:null}});
  for(const r of rows)ratio[r.n.toLowerCase()]=r.r;
  const pct=latest.submit!=null?latest.submit/latest.total*100:null;
  const days=Math.max(0,Math.ceil((CLOSE-Date.now())/864e5));
  const nxt=SCHED.find(([,,,,b])=>Date.now()<=new Date(b+'T23:59:59+07:00').getTime());
  $('#judul').textContent=`${fmt(latest.total)} orang sudah melamar CPNS 2026${pct!=null?`, ${days?'baru ':''}${f1(pct)}% yang submit`:''}`;
  $('#sub').textContent=`Data pelamar BKN per ${when(latest.ts)}. Formasi SSCASN diambil ${when(FD.fetched_at)}. ${days?`Pendaftaran ditutup 27 Desember 2026 pukul 23.59 WIB, ${days} hari lagi.`:`Pendaftaran sudah ditutup 27 Desember 2026.${nxt?` Tahap berikutnya: ${nxt[2].toLowerCase()}, ${nxt[1]} ${nxt[4].slice(0,4)}.`:''}`}`;
  const dP=prev?latest.total-prev.total:null;
  const figs=[[fmt(latest.total),'pelamar',dP!=null?`+${fmt(dP)} sejak ${day(prev.ts)}`:''],[fmt(latest.submit),'sudah submit',pct!=null?`${f1(pct)}% dari pelamar`:''],[fmt(FD.formasi),'formasi',`${fmt(Object.keys(FD.ins).length)} instansi pusat`],[fmt(FD.kebutuhan),'kursi (kebutuhan)',`${f1(latest.total/FD.kebutuhan)} pelamar per kursi`],['…','kursi di wilayah pilihan','memuat formasi…']];
  $('#figs').innerHTML=figs.map(([n,l,d],i)=>`<div class="fig1"${i===4?' id="wfig"':''}><div class="n">${esc(n)}</div><div class="l">${esc(l)}</div><div class="d">${esc(d)}</div></div>`).join('');
  const draw=()=>{
    const s=[...rows].sort(sortMode==='p'?(a,b)=>b.p-a.p:sortMode==='r'?(a,b)=>(b.r??-1)-(a.r??-1):(a,b)=>(a.r??1e9)-(b.r??1e9));
    const mx=Math.max(...rows.map(r=>r.p));
    $('#led').innerHTML=`<div class="row h"><span></span><span>Instansi</span><span>Pelamar</span><span class="num">Pelamar (submit)</span><span class="num">Kursi</span><span class="num">Rasio</span></div>`+s.map(r=>`<div class="row" style="--c:${col(r.n)}">${logo(r.n)}<span class="nm" title="${esc(r.n)}">${esc(short(r.n))}</span><div class="bar" aria-hidden="true"><i style="width:${r.p/mx*100}%"></i><i style="width:${r.s/mx*100}%"></i></div><span class="num vl">${esc(fmt(r.p))} <small>(${esc(fmt(r.s))})</small></span><span class="num ku">${esc(fmt(r.k))}</span><span class="num ra">${rchip(r.r)}</span></div>`).join('');
  };
  $$('#instansi .seg button').forEach(b=>b.onclick=()=>{sortMode=b.dataset.s;$$('#instansi .seg button').forEach(x=>x.setAttribute('aria-pressed',x===b));draw()});
  draw();
  $('#ledsrc').innerHTML=`Sumber pelamar: ${esc(last.src)}, per ${esc(when(last.ts))}${last.url?` (<a href="${esc(last.url)}">artikel</a>)`:''}. Kursi: jumlah kebutuhan di SSCASN.`;
  const top=[...rows].filter(r=>r.r!=null).sort((a,b)=>b.r-a.r),lo=top[top.length-1];
  if(top.length)$('#trtext').textContent=`Persaingan sangat timpang antarinstansi: ${short(top[0].n)} sudah ${f1(top[0].r)} pelamar per kursi, sementara ${short(lo.n)} baru ${f1(lo.r)}. Instansi dengan rasio di bawah 1 masih punya lebih banyak kursi daripada pelamar.`;
  trend();
}
function trend(){
  const s=$('#trend svg'),P=H.pelamar;
  const draw=()=>{
    const W=s.clientWidth,Hh=s.clientHeight,m={l:12,r:16,t:26,b:48};
    if(!W)return;
    const t0=new Date('2026-11-27T00:00:00+07:00').getTime(),t1=CLOSE.getTime();
    const mx=Math.max(...P.map(p=>p.total))*1.15;
    const x=t=>m.l+(t-t0)/(t1-t0)*(W-m.l-m.r),y=v=>Hh-m.b-(v/mx)*(Hh-m.t-m.b);
    let g=`<rect x="${m.l}" y="${m.t}" width="${W-m.l-m.r}" height="${Hh-m.t-m.b}" fill="var(--t-sky)" rx="6"/><line x1="${m.l}" x2="${W-m.r}" y1="${Hh-m.b}" y2="${Hh-m.b}" stroke="var(--line)"/>`;
    const ticks=[['2026-11-27','27 Nov'],['2026-12-07','7 Des'],['2026-12-14','14 Des'],['2026-12-21','21 Des'],['2026-12-27','27 Des']];
    ticks.forEach(([d,l],i)=>{if(W<420&&i%2)return;const xx=x(new Date(d+'T00:00:00+07:00').getTime());g+=`<line x1="${xx}" x2="${xx}" y1="${Hh-m.b}" y2="${Hh-m.b+5}" stroke="var(--mute)"/><text x="${xx}" y="${Hh-m.b+20}" text-anchor="${i===ticks.length-1?'end':i?'middle':'start'}">${l}</text>`});
    const nx=x(Date.now());if(Date.now()<t1)g+=`<line x1="${nx}" x2="${nx}" y1="${m.t}" y2="${Hh-m.b}" stroke="var(--orange)" stroke-dasharray="3 4"/><text x="${nx}" y="${Hh-m.b+37}" text-anchor="middle" fill="var(--orange)">hari ini</text>`;
    const pts=P.map(p=>[x(new Date(p.ts).getTime()),y(p.total),p]);
    g+=`<polygon fill="color-mix(in srgb,var(--blue) 18%,transparent)" points="${pts[0][0]},${Hh-m.b} ${pts.map(p=>p[0]+','+p[1]).join(' ')} ${pts[pts.length-1][0]},${Hh-m.b}"/>`;
    g+=`<polyline fill="none" stroke="var(--blue)" stroke-width="3" points="${pts.map(p=>p[0]+','+p[1]).join(' ')}"/>`;
    const SP=P.filter(p=>p.submit!=null),sp=SP.map(p=>[x(new Date(p.ts).getTime()),y(p.submit)]);
    if(sp.length>1)g+=`<polyline fill="none" stroke="var(--good)" stroke-width="2.5" points="${sp.map(p=>p.join(',')).join(' ')}"/>`;
    sp.forEach(p=>g+=`<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="var(--good)"/>`);
    pts.forEach(([a,b,p],i)=>{g+=`<circle cx="${a}" cy="${b}" r="5.5" fill="var(--blue)"/>`;if(i===pts.length-1)g+=`<text x="${a-9}" y="${b-10}" text-anchor="end" fill="var(--blue)">${fmt(p.total)} pelamar</text>`});
    const ls=sp[sp.length-1];if(ls)g+=`<text x="${ls[0]+9}" y="${ls[1]+16}" fill="var(--good)">${fmt(SP[SP.length-1].submit)} submit</text>`;
    s.innerHTML=g;
  };
  const ro=new ResizeObserver(draw);ro.observe(s);
}
const ISL=[['Sumatera','#e11d48',0,9],['Jawa','#2563eb',10,15],['Bali & Nusa Tenggara','#f59e0b',16,18],['Kalimantan','#16a34a',19,23],['Sulawesi','#7c3aed',24,29],['Maluku & Papua','#0891b2',30,37],['Pusat / tidak spesifik','#94a3b8',38,38]];
const islOf=i=>ISL.find(z=>i>=z[2]&&i<=z[3])||ISL[6];
const wname=i=>i===PU?'unit pusat':F.lists.prov[i];
function region(){
  const L=F.lists,sel=idx.filter(x=>x.p===W),grp={},ins={},nm=wname(W),isP=W===PU;
  for(const x of sel){const seg=L.lok[x.r[4]].split('|').map(t=>t.trim());const g=isP?(seg[1]||seg[0]):L.kab[x.k];grp[g]=(grp[g]||0)+x.r[6];const n=L.ins[x.r[0]];(ins[n]=ins[n]||[0,0])[0]++;ins[n][1]+=x.r[6]}
  let gg=Object.entries(grp).sort((a,b)=>b[1]-a[1]);
  if(gg.length>15){const rest=gg.slice(14);gg=gg.slice(0,14).concat([[`Lainnya (${rest.length} unit)`,rest.reduce((a,v)=>a+v[1],0)]])}
  const mx=Math.max(1,...gg.map(g=>g[1])),totK=sel.reduce((a,x)=>a+x.r[6],0),natK=F.rows.reduce((a,r)=>a+r[6],0);
  const topI=Object.entries(ins).sort((a,b)=>b[1][1]-a[1][1]);
  const Nm=nm.charAt(0).toUpperCase()+nm.slice(1);
  $('#kh').innerHTML=`${esc(Nm)}: <em>${esc(fmt(totK))} kursi</em> di ${esc(fmt(sel.length))} formasi`;
  $('#ktext').textContent=topI.length?`${topI.length} instansi membuka formasi di ${nm}. Terbanyak ${short(topI[0][0])} (${fmt(topI[0][1][1])} kursi)${topI[1]?`, lalu ${short(topI[1][0])} (${fmt(topI[1][1][1])})`:''}. Wilayah ini menampung ${f1(totK/natK*100)}% kursi nasional.`:`Belum ada formasi yang terbaca di ${nm}.`;
  $('#kkabh').textContent=isP?'Kursi per unit penempatan':'Kursi per kabupaten/kota';
  $('#kkabn').textContent=isP?'Unit pusat termasuk balai dan UPT lintas wilayah yang lokasinya tidak tegas di data SSCASN.':'Kantor tingkat provinsi (Kanwil, Polda, Balai, Perwakilan) dihitung terpisah sebagai "Tingkat provinsi".';
  $('#kinsh').textContent=`Instansi yang membuka formasi di ${nm}`;
  const warm=['#ea580c','#f59e0b','#e11d48','#d97706','#c2410c'];
  $('#kkab').className='';
  $('#kkab').innerHTML=gg.map(([n,v],i)=>`<div class="hb" style="--c:${warm[i%warm.length]}"><span title="${esc(n)}">${esc(n)}</span><div class="bar"><i style="width:${v/mx*100}%;background:var(--c)"></i></div><span class="num">${esc(fmt(v))}</span></div>`).join('')||'<p class="note">Tidak ada data.</p>';
  $('#kins').innerHTML=`<table><thead><tr><th>Instansi</th><th class="num">Formasi</th><th class="num">Kursi</th><th class="num">Rasio</th></tr></thead><tbody>${topI.map(([n,[f,k]])=>`<tr><td><span class="in">${logo(n)}${esc(short(n))}</span></td><td class="num">${esc(fmt(f))}</td><td class="num">${esc(fmt(k))}</td><td class="num">${rchip(ratio[n.toLowerCase()])}</td></tr>`).join('')}</tbody></table>`;
  const wf=$('#wfig');if(wf)wf.innerHTML=`<div class="n">${esc(fmt(totK))}</div><div class="l">kursi di ${esc(nm)}</div><div class="d">${esc(fmt(sel.length))} formasi · ganti di "Per wilayah"</div>`;
  $('#kgo').textContent=`Lihat semua formasi di ${nm}`;
}
function provinces(){
  const L=F.lists,a=L.prov.map(()=>[0,0]);
  for(const x of idx){a[x.p][0]++;a[x.p][1]+=x.r[6]}
  const rows=a.map((v,i)=>[i,...v]).filter(r=>r[0]!==PU).sort((p,q)=>q[2]-p[2]),mx=rows[0][2];
  $('#isl').innerHTML=ISL.slice(0,6).map(([n,c])=>`<span><i style="background:${c}"></i>${esc(n)}</span>`).join('')+`<span><i style="background:var(--orange)"></i>Wilayah dipilih</span>`;
  $('#prov').className='';
  $('#prov').innerHTML=`<p class="note" style="margin:0 0 10px">Tidak termasuk ${esc(fmt(a[PU][1]))} kursi di unit pusat atau balai lintas wilayah tanpa lokasi tegas (${esc(fmt(a[PU][0]))} formasi).</p>`+rows.map(([i,f,k])=>{const c=i===W?'var(--orange)':islOf(i)[1];return `<div class="hb${i===W?' ks':''}" style="--c:${c}"><span>${esc(L.prov[i])}</span><div class="bar"><i style="width:${k/mx*100}%;background:var(--c)"></i></div><span class="num">${esc(fmt(k))}</span></div>`}).join('');
}
function schedule(){
  const PH={d:['Pendaftaran','#2563eb'],a:['Administrasi','#f59e0b'],s:['SKD','#e11d48'],b:['SKB','#7c3aed'],z:['Hasil akhir','#16a34a']};
  const S=SCHED;
  const now=Date.now();
  $('#phl').innerHTML=Object.values(PH).map(([n,c])=>`<span><i style="background:${c}"></i>${esc(n)}</span>`).join('');
  $('#sched').innerHTML=S.map(([p,d,l,a,b])=>{const on=now>=new Date(a+'T00:00:00+07:00')&&now<=new Date(b+'T23:59:59+07:00');return `<div class="sch${on?' now':''}" style="--c:${PH[p][1]}"><i></i><b>${esc(d)}</b><span>${esc(l)}</span></div>`}).join('');
}

/* ================= STATISTIK ================= */
let sMet='k',sView='g',sFocus=null;
function snaps(){
  const FD=H.formasi[H.formasi.length-1],K={};for(const[k,v]of Object.entries(FD.ins))K[k.toLowerCase()]=v[1];
  const S=H.pelamar.filter(p=>p.rows);
  return S.map((p,i)=>{const prev=S[i-1],pm={};if(prev)for(const[n,v]of prev.rows)pm[n.toLowerCase()]=v;
    const vals={};for(const[n,pl,sb]of p.rows){const k=n.toLowerCase();vals[k]={n,p:pl,s:sb,k:K[k]?pl/K[k]:null,g:pm[k]?(pl-pm[k])/pm[k]*100:null}}
    return{ts:p.ts,vals,src:p.src,url:p.url}});
}
function stats(){
  const P=H.pelamar,last=P[P.length-1],prev=P[P.length-2],FD=H.formasi[H.formasi.length-1];
  const dP=prev?last.total-prev.total:null,bel=last.submit!=null?last.total-last.submit:null;
  $('#skpi').innerHTML=[[fmt(last.total),'Total pelamar',dP!=null?`+${fmt(dP)} sejak ${day(prev.ts)}`:''],[fmt(last.submit),'Sudah submit',bel!=null?`${fmt(bel)} belum submit`:''],[fmt(FD.kebutuhan),'Kursi (kebutuhan)',`${fmt(FD.formasi)} formasi`],[f1(last.total/FD.kebutuhan)+'×','Pelamar per kursi','rata-rata nasional']].map(([n,l,d])=>`<div class="kpi"><div class="n">${esc(n)}</div><div class="l">${esc(l)}</div><div class="d">${esc(d)}</div></div>`).join('');
  const S=snaps();
  const MET={p:['Pelamar','jumlah pelamar'],s:['Submit','jumlah submit'],k:['Keketatan','pelamar per kursi'],g:['Pertumbuhan','kenaikan pelamar sejak rilis sebelumnya']};
  $('#snote').textContent=`Peringkat 1 = ${MET[sMet][1]} tertinggi. ${S.length} rilis BKN, ${day(S[0].ts)} sampai ${day(S[S.length-1].ts)}. Klik nama instansi untuk menyorot garisnya.`;
  const ls=S[S.length-1];$('#ssrc').innerHTML=`Rilis terakhir: ${esc(ls.src||'')}, per ${esc(when(ls.ts))}${ls.url?` (<a href="${esc(ls.url)}">artikel</a>)`:''}. Keketatan memakai jumlah kursi SSCASN terbaru untuk semua tanggal.`;
  const cols=S.map(s=>s.ts),keys=[...new Set(S.flatMap(s=>Object.keys(s.vals)))];
  const rank={};S.forEach((s,ci)=>{const arr=keys.filter(k=>s.vals[k]&&s.vals[k][sMet]!=null).sort((a,b)=>s.vals[b][sMet]-s.vals[a][sMet]);arr.forEach((k,ri)=>{(rank[k]=rank[k]||[])[ci]=ri+1})});
  const N=keys.length,lastC=S.length-1;
  $('#bump').hidden=sView!=='g';$('#stab').hidden=sView!=='t';
  if(sView==='g'){
    const box=$('#bump');
    const draw=()=>{
      const Wd=box.clientWidth;if(!Wd)return;const narrow=Wd<560;
      const m={l:narrow?14:104,r:narrow?110:130,t:30,b:10},rh=narrow?24:26,Hh=m.t+m.b+rh*(N-1)+10;
      const first=S.findIndex(s=>Object.values(s.vals).some(v=>v[sMet]!=null));
      const xs=i=>m.l+(cols.length-1-first?((i-first)/(cols.length-1-first)):0.5)*(Wd-m.l-m.r),ys=r=>m.t+(r-1)*rh;
      let g='';
      let lastLx=-1e9;for(let i=first;i<cols.length;i++){const x=xs(i);g+=`<line x1="${x}" x2="${x}" y1="${m.t-8}" y2="${Hh-m.b}" stroke="var(--line)"/>`;const lab=narrow?String(wib(cols[i]).getUTCDate()):day(cols[i]);const end=i===cols.length-1;if(x-lastLx>=(narrow?26:52)||end){g+=`<text x="${x}" y="${m.t-14}" text-anchor="${narrow&&i===first?'start':'middle'}" fill="var(--mute)">${esc(lab+(narrow&&end?' Des':''))}</text>`;lastLx=x}}
      for(const k of keys){const rk=rank[k]||[],nm=S[lastC].vals[k]?.n||S.find(s=>s.vals[k]).vals[k].n,c=col(nm);
        const pts=[];for(let i=first;i<cols.length;i++)if(rk[i])pts.push([xs(i),ys(rk[i])]);
        if(!pts.length)continue;
        const on=sFocus===k?' on':'';
        g+=`<polyline class="ln${on}" data-k="${esc(k)}" stroke="${c}" points="${pts.map(p=>p.join(',')).join(' ')}"/>`+pts.map(p=>`<circle class="ln${on}" cx="${p[0]}" cy="${p[1]}" r="4" fill="${c}" stroke="none"/>`).join('');
        const fi=rk.findIndex(v=>v),fr=rk[fi];
        if(fr&&fi===first&&!narrow)g+=`<text class="lb${on}" data-k="${esc(k)}" x="${xs(first)-10}" y="${ys(fr)+4}" text-anchor="end">${esc(abbr(nm))}</text>`;
        if(rk[lastC])g+=`<text class="lb${on}" data-k="${esc(k)}" x="${xs(lastC)+10}" y="${ys(rk[lastC])+4}">${rk[lastC]}. ${esc(abbr(nm))}</text>`;
      }
      box.innerHTML=`<svg viewBox="0 0 ${Wd} ${Hh}" height="${Hh}" role="img" aria-label="Grafik perubahan peringkat instansi menurut ${esc(MET[sMet][0])}">${g}</svg>`;
      box.classList.toggle('focus',!!sFocus);
    };
    if(!box._ro){box._ro=new ResizeObserver(()=>box._draw&&box._draw());box._ro.observe(box)}
    box._draw=draw;draw();
    box.onclick=e=>{const t=e.target.closest('[data-k]');sFocus=t&&sFocus!==t.dataset.k?t.dataset.k:null;draw()};
  }else{
    const cur=S[lastC],pv=S[lastC-1];
    const fmtv=v=>v==null?'–':sMet==='k'?f1(v)+'×':sMet==='g'?'+'+f1(v)+'%':fmt(v);
    const rows=keys.filter(k=>cur.vals[k]).map(k=>{const v=cur.vals[k];return{k,n:v.n,v:v[sMet],p:v.p,s:v.s,kk:v.k,r:rank[k]?.[lastC],pr:rank[k]?.[lastC-1],dv:pv&&pv.vals[k]?v.p-pv.vals[k].p:null}}).sort((a,b)=>(a.r||99)-(b.r||99));
    $('#stab').innerHTML=`<table><thead><tr><th class="num">#</th><th>Instansi</th><th class="num">${esc(MET[sMet][0])}</th><th class="num">Pelamar</th><th class="num">Submit</th><th class="num">Tambah pelamar</th><th class="num">Peringkat</th></tr></thead><tbody>${rows.map(r=>{const d=r.pr&&r.r?r.pr-r.r:0;return `<tr><td class="num">${r.r||'–'}</td><td><span class="in">${logo(r.n)}${esc(short(r.n))}</span></td><td class="num"><b>${esc(fmtv(r.v))}</b></td><td class="num">${esc(fmt(r.p))}</td><td class="num">${esc(fmt(r.s))}</td><td class="num">${r.dv!=null?'+'+esc(fmt(r.dv)):'–'}</td><td class="num">${d>0?`<span class="up">▲ ${d}</span>`:d<0?`<span class="dn">▼ ${-d}</span>`:'<span class="note">tetap</span>'}</td></tr>`}).join('')}</tbody></table>`;
  }
  $$('#smet button').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.m===sMet);b.onclick=()=>{sMet=b.dataset.m;stats()}});
  $$('#sview button').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.v===sView);b.onclick=()=>{sView=b.dataset.v;stats()}});
}

/* ================= CARI FORMASI ================= */
const st={q:'',ju:'',i:'',p:'',k:'',g:'',j:'',s:'k',fav:false,n:40};
Object.assign(st,LS.get('radarcasn',{}),{n:40,fav:false});
function prepF(){
  const L=F.lists;PU=L.prov.length-1;if(W==null||!(W>=0&&W<=PU))W=PU;
  L.pend=L.pend.map(p=>p||'');
  idx=F.rows.map((r,i)=>{const g=L.lokgeo[r[4]];return{i,r,p:g[0],k:g[1],jb:jbuckets(L.grp[r[2]]),txt:(L.jab[r[1]]+' '+L.pend[r[3]]+' '+L.lok[r[4]]+' '+L.kab[g[1]]+' '+L.prov[g[0]]).toLowerCase(),ra:ratio[L.ins[r[0]].toLowerCase()]}});
  BYKEY=new Map(idx.map(x=>[keyOf(x.r),x]));
  // indeks jurusan
  const pj=L.pend.map(p=>[...new Set(p.split(' | ').map(t=>t.trim()).filter(Boolean))]);
  JUR=new Map();
  for(const x of idx){for(const j of pj[x.r[3]]){let o=JUR.get(j);if(!o)JUR.set(j,o={k:0,f:0,xs:[]});o.k+=x.r[6];o.f++;o.xs.push(x)}}
  JORDER=[...JUR.entries()].sort((a,b)=>b[1].k-a[1].k).map(e=>e[0]);
  idx.forEach(x=>x.jur=pj[x.r[3]]);
  const opt=(el,arr,all,sel)=>{el.innerHTML=`<option value="">${all}</option>`+arr.map(([v,l])=>`<option value="${esc(v)}">${esc(l)}</option>`).join('');el.value=sel};
  opt($('#fi'),L.ins.map((n,i)=>[i,short(n)]).sort((a,b)=>a[1].localeCompare(b[1])),'Semua instansi',st.i);
  const provAlpha=L.prov.map((n,i)=>[i,n]).filter(([i])=>i!==PU).sort((a,b)=>a[1].localeCompare(b[1]));
  opt($('#fp'),[[PU,'Unit pusat / lokasi tidak spesifik'],...provAlpha],'Semua (pusat & provinsi)',st.p);
  opt($('#wsel'),[[PU,'Unit pusat (lintas wilayah)'],...provAlpha],'',String(W));$('#wsel').querySelector('option[value=""]').remove();$('#wsel').value=String(W);
  opt($('#fg'),JEN.map(([b])=>[b,b]),'Semua jenjang',st.g);
  opt($('#fj'),L.jf.map((n,i)=>[i,n.charAt(0)+n.slice(1).toLowerCase()]),'Semua jalur',st.j);
  $('#fs').value=st.s;$('#q').value=st.q;$('#fju').value=st.ju;
  $('#jlist').innerHTML=JORDER.map(j=>`<option value="${esc(j)}"></option>`).join('');
  kabOpts();
  $('#csrc').textContent=`${fmt(F.rows.length)} formasi dari SSCASN BKN, diambil ${when(F.fetched_at)}.`;
  FAV=FAV.filter(k=>BYKEY.has(k));CMP=CMP.filter(k=>BYKEY.has(k)).slice(0,3);saveSets();
}
function kabOpts(){
  const L=F.lists,el=$('#fk');
  if(st.p===''||+st.p===PU){el.innerHTML=`<option value="">${st.p===''?'Pilih provinsi dulu':'Tidak berlaku untuk unit pusat'}</option>`;el.disabled=true;st.k='';return}
  el.disabled=false;const set=new Set(idx.filter(x=>x.p==st.p).map(x=>x.k));
  el.innerHTML='<option value="">Semua kab/kota</option>'+[...set].map(k=>[k,L.kab[k]]).sort((a,b)=>a[1].localeCompare(b[1])).map(([v,l])=>`<option value="${v}">${esc(l)}</option>`).join('');
  el.value=set.has(+st.k)?st.k:'';st.k=el.value;
}
function filtered(){
  const q=st.q.trim().toLowerCase().split(/\s+/).filter(Boolean),L=F.lists,ju=st.ju.trim().toUpperCase(),fav=st.fav?new Set(FAV):null;
  const a=idx.filter(x=>(!fav||fav.has(keyOf(x.r)))&&(st.i===''||x.r[0]==st.i)&&(st.p===''||x.p==st.p)&&(st.k===''||x.k==st.k)&&(st.j===''||x.r[5]==st.j)&&(st.g===''||x.jb.includes(st.g))&&(!ju||x.jur.some(j=>j.toUpperCase()===ju))&&q.every(w=>x.txt.includes(w)));
  const by={k:(p,r)=>r.r[6]-p.r[6],m:(p,r)=>p.r[6]-r.r[6],r:(p,r)=>(p.ra??1e9)-(r.ra??1e9)||r.r[6]-p.r[6],g:(p,r)=>(r.r[9]||0)-(p.r[9]||0),a:(p,r)=>L.jab[p.r[1]].localeCompare(L.jab[r.r[1]])}[st.s]||((p,r)=>r.r[6]-p.r[6]);
  return a.sort(by);
}
function card(x){
  const L=F.lists,r=x.r,n=L.ins[r[0]],seg=L.lok[r[4]].split('|').map(s=>s.trim()),k=keyOf(r);
  const tag=(FAV.includes(k)?' · ★ tersimpan':'')+(CMP.includes(k)?' · dibandingkan':'');
  return `<div class="it"><button aria-expanded="false" data-i="${x.i}">${logo(n)}<span class="j">${esc(L.jab[r[1]])}</span><span class="k"><b>${esc(fmt(r[6]))}</b><small>kursi</small></span><span class="s"><span class="pill" style="--c:${col(n)}">${esc(short(n))}</span>${esc(seg[seg.length-1])}<br>${esc(L.kab[x.k]!=='-'?L.kab[x.k]+', ':'')}${esc(L.prov[x.p])} · ${esc(x.jb.join(', '))} · ${esc(rp(r[8]))}–${esc(rp(r[9]))} · rasio instansi ${rchip(x.ra)}${esc(tag)}</span></button></div>`;
}
function search(){
  LS.set('radarcasn',{...st,fav:false});
  const a=filtered(),kur=a.reduce((s,x)=>s+x.r[6],0);
  $('#count').className='note';
  $('#count').textContent=a.length?`${fmt(a.length)} formasi, ${fmt(kur)} kursi. Klik formasi untuk melihat jurusan, menyimpan, atau membandingkan.`:(st.fav?'Belum ada formasi tersimpan yang cocok. Buka sebuah formasi lalu tekan "Simpan".':'Tidak ada formasi yang cocok. Coba kata kunci lain atau kosongkan filter.');
  $('#res').innerHTML=a.slice(0,st.n).map(card).join('');
  $('#more').hidden=a.length<=st.n;
  const on={fav:st.fav,pu:st.p!==''&&+st.p===PU,slta:st.g==='SMA/SMK',s1:st.g==='S-1',reset:false};
  $$('.chip').forEach(c=>c.setAttribute('aria-pressed',on[c.dataset.c]));
}
function detailHTML(r){
  const L=F.lists,k=keyOf(r),jur=(L.pend[r[3]]||'').split(' | ').filter(Boolean);
  return `<dl><dt>Jurusan (${jur.length})</dt><dd>${esc(jur.join(' · ')||'–')}</dd><dt>Penghasilan</dt><dd>${esc(rp(r[8]))} – ${esc(rp(r[9]))} per bulan</dd><dt>Usia maksimal</dt><dd>${esc(r[7]??'–')} tahun</dd><dt>Jalur formasi</dt><dd>${esc(L.jf[r[5]])}${r[10]?' · ditandai disabilitas di SSCASN':''}</dd><dt>Unit penempatan</dt><dd>${esc(L.lok[r[4]])}</dd><dt>Uraian tugas</dt><dd>${esc(L.job[r[11]]||'–')}</dd></dl><div class="acts"><button class="act" data-fav="${k}" aria-pressed="${FAV.includes(k)}">${FAV.includes(k)?'★ Tersimpan':'☆ Simpan'}</button><button class="act" data-cmp="${k}" aria-pressed="${CMP.includes(k)}">${CMP.includes(k)?'✓ Dibandingkan':'+ Bandingkan'}</button></div>`;
}
function toggleFav(k){FAV=FAV.includes(k)?FAV.filter(x=>x!==k):[...FAV,k];saveSets()}
function toggleCmp(k){if(CMP.includes(k))CMP=CMP.filter(x=>x!==k);else{if(CMP.length>=3){alertBox('Maksimal tiga formasi. Hapus salah satu di menu Banding dulu.');return false}CMP=[...CMP,k]}saveSets();return true}
function alertBox(t){const c=$('#count');c.textContent=t;c.className='note dn'}
function detail(btn){
  const it=btn.parentElement,open=btn.getAttribute('aria-expanded')==='true';
  btn.setAttribute('aria-expanded',!open);
  const d=it.querySelector('.det');if(d)d.remove();
  if(open)return;
  const el=document.createElement('div');el.className='det';el.innerHTML=detailHTML(F.rows[+btn.dataset.i]);it.appendChild(el);
}
function onActs(e){
  const f=e.target.closest('[data-fav]'),c=e.target.closest('[data-cmp]');
  if(f){toggleFav(f.dataset.fav);f.setAttribute('aria-pressed',FAV.includes(f.dataset.fav));f.textContent=FAV.includes(f.dataset.fav)?'★ Tersimpan':'☆ Simpan';return true}
  if(c){toggleCmp(c.dataset.cmp);c.setAttribute('aria-pressed',CMP.includes(c.dataset.cmp));c.textContent=CMP.includes(c.dataset.cmp)?'✓ Dibandingkan':'+ Bandingkan';return true}
  return false;
}
function bindF(){
  let t;$('#q').oninput=e=>{clearTimeout(t);t=setTimeout(()=>{st.q=e.target.value;st.n=40;search()},160)};
  const ju=()=>{const v=$('#fju').value.trim();if(!v||JUR.has(v.toUpperCase())||[...JUR.keys()].some(k=>k.toUpperCase()===v.toUpperCase())){st.ju=v;st.n=40;search()}};
  $('#fju').oninput=ju;$('#fju').onchange=()=>{st.ju=$('#fju').value.trim();st.n=40;search()};
  const bind=(id,key,cb)=>$(id).onchange=e=>{st[key]=e.target.value;st.n=40;cb&&cb();search()};
  bind('#fi','i');bind('#fp','p',kabOpts);bind('#fk','k');bind('#fg','g');bind('#fj','j');bind('#fs','s');
  $('#more').onclick=()=>{st.n+=40;search()};
  $('#res').onclick=e=>{if(onActs(e)){const it=e.target.closest('.it');if(it){const b=it.querySelector('button[data-i]');const x=idx[+b.dataset.i];const s=b.querySelector('.s');if(s){const tmp=document.createElement('div');tmp.innerHTML=card(x);b.querySelector('.s').innerHTML=tmp.querySelector('.s').innerHTML}}return}const b=e.target.closest('button[data-i]');if(b)detail(b)};
  const sync=()=>{$('#fi').value=st.i;$('#fp').value=st.p;kabOpts();$('#fg').value=st.g;$('#fj').value=st.j;$('#q').value=st.q;$('#fju').value=st.ju;st.n=40;search()};
  $$('.chip').forEach(c=>c.onclick=()=>{
    const k=c.dataset.c;
    if(k==='reset')Object.assign(st,{q:'',ju:'',i:'',p:'',k:'',g:'',j:'',fav:false});
    if(k==='fav')st.fav=!st.fav;
    if(k==='pu')st.p=st.p!==''&&+st.p===PU?'':String(PU);
    if(k==='slta')st.g=st.g==='SMA/SMK'?'':'SMA/SMK';
    if(k==='s1')st.g=st.g==='S-1'?'':'S-1';
    sync();
  });
  $('#wsel').onchange=e=>{W=+e.target.value;LS.set('radarcasn_w',W);region();provinces()};
  $('#kgo').onclick=()=>{Object.assign(st,{p:String(W),k:'',i:'',q:'',ju:'',g:'',j:'',fav:false});goCari()};
  window.radarGo=goCari;
  function goCari(){$('#fi').value=st.i;$('#fp').value=st.p;kabOpts();$('#fg').value=st.g;$('#fj').value=st.j;$('#q').value=st.q;$('#fju').value=st.ju;st.n=40;if(location.hash==='#cari')search();else location.hash='cari'}
  // jurusan picker
  const jq=$('#jq'),sug=$('#jsug');
  jq.oninput=()=>{const v=jq.value.trim().toUpperCase();if(v.length<2){sug.hidden=true;return}const words=v.split(/\s+/);const m=JORDER.filter(j=>words.every(w=>j.includes(w))).slice(0,30);sug.innerHTML=m.length?m.map(j=>`<button type="button" data-j="${esc(j)}"><span>${esc(j)}</span><span class="note">${esc(fmt(JUR.get(j).k))} kursi</span></button>`).join(''):'<p class="note" style="padding:10px 12px;margin:0">Tidak ada jurusan yang cocok.</p>';sug.hidden=false};
  jq.onkeydown=e=>{if(e.key==='Enter'){const b=sug.querySelector('button');if(b){b.click();e.preventDefault()}}if(e.key==='Escape')sug.hidden=true};
  sug.onclick=e=>{const b=e.target.closest('[data-j]');if(b){jSel=b.dataset.j;jq.value=jSel;sug.hidden=true;jurView();$('#jdet').scrollIntoView({behavior:'smooth',block:'start'})}};
  document.addEventListener('click',e=>{if(!e.target.closest('.picker'))sug.hidden=true});
  $('#jtop').onclick=e=>{const b=e.target.closest('[data-j]');if(b){jSel=b.dataset.j;jq.value=jSel;jurView();$('#jdet').scrollIntoView({behavior:'smooth',block:'start'})}};
  $('#jdet').onclick=e=>{const b=e.target.closest('[data-go]');if(b){Object.assign(st,{ju:jSel,q:'',i:b.dataset.ins||'',p:'',k:'',g:'',j:'',fav:false});goCari()}};
  $('#jjc').onclick=e=>{const b=e.target.closest('[data-b]');if(b){jenSel=b.dataset.b;jenView()}};
  $('#jjd').onclick=e=>{const b=e.target.closest('[data-go]');if(b){Object.assign(st,{g:jenSel,ju:'',q:'',i:b.dataset.ins||'',p:'',k:'',j:'',fav:false});goCari()}};
  $('#payj').onchange=()=>payView();
  $('#cmp').onclick=e=>{const x=e.target.closest('[data-rm]');if(x){CMP=CMP.filter(k=>k!==x.dataset.rm);saveSets();cmpView()}};
  $('#favlist').onclick=e=>{if(onActs(e)){cmpView();return}const b=e.target.closest('button[data-i]');if(b)detail(b)};
}

/* ================= PER JURUSAN ================= */
let jSel=LS.get('radarcasn_j','');
function jurView(){
  $('#jtop').innerHTML=JORDER.slice(0,24).map(j=>`<button class="tile" data-j="${esc(j)}" aria-pressed="${j===jSel}"><b>${esc(j)}</b><span>${esc(fmt(JUR.get(j).k))}</span></button>`).join('');
  const o=jSel&&JUR.get(jSel);
  if(!o){$('#jdet').innerHTML='';return}
  LS.set('radarcasn_j',jSel);
  const L=F.lists,ins={},jab={};
  for(const x of o.xs){const n=L.ins[x.r[0]];(ins[n]=ins[n]||[0,0,x.r[0]])[0]++;ins[n][1]+=x.r[6];const jb=L.jab[x.r[1]];jab[jb]=(jab[jb]||0)+x.r[6]}
  const I2=Object.entries(ins).sort((a,b)=>b[1][1]-a[1][1]),J2=Object.entries(jab).sort((a,b)=>b[1]-a[1]).slice(0,10);
  const rank=JORDER.indexOf(jSel)+1;
  $('#jdet').innerHTML=`<div class="dethead"><div><p class="note" style="margin:0">Jurusan dipilih · peringkat ${fmt(rank)} dari ${fmt(JORDER.length)} jurusan</p><p class="big" style="margin:2px 0 0">${esc(jSel)}</p></div><button class="more" data-go="1" style="margin:0">Lihat ${esc(fmt(o.f))} formasinya</button></div>
  <div class="kpis"><div class="kpi"><div class="n">${esc(fmt(o.k))}</div><div class="l">kursi</div></div><div class="kpi"><div class="n">${esc(fmt(o.f))}</div><div class="l">formasi</div></div><div class="kpi"><div class="n">${esc(fmt(I2.length))}</div><div class="l">instansi</div></div></div>
  <div class="grid2"><div class="panel"><h3>Instansi yang menerima</h3><div class="scroll"><table><thead><tr><th>Instansi</th><th class="num">Formasi</th><th class="num">Kursi</th><th class="num">Rasio</th></tr></thead><tbody>${I2.map(([n,[f,k,ii]])=>`<tr><td><button class="xbtn" style="all:unset;cursor:pointer" data-go="1" data-ins="${ii}"><span class="in">${logo(n)}${esc(short(n))}</span></button></td><td class="num">${esc(fmt(f))}</td><td class="num">${esc(fmt(k))}</td><td class="num">${rchip(ratio[n.toLowerCase()])}</td></tr>`).join('')}</tbody></table></div><p class="note">Klik nama instansi untuk melihat formasinya.</p></div>
  <div class="panel"><h3>Jabatan dengan kursi terbanyak</h3><ol class="toplist">${J2.map(([j,k])=>`<li>${esc(j)} <span class="note">· ${esc(fmt(k))} kursi</span></li>`).join('')}</ol></div></div>`;
}

/* ================= PER JENJANG ================= */
let jenSel=LS.get('radarcasn_jen','S-1');
function jenView(){
  const L=F.lists,agg={};JEN.forEach(([b])=>agg[b]={k:0,f:0,xs:[]});
  for(const x of idx)for(const b of x.jb){agg[b].k+=x.r[6];agg[b].f++;agg[b].xs.push(x)}
  $('#jjc').innerHTML=JEN.filter(([b])=>agg[b].f).map(([b])=>`<button class="jcard" data-b="${esc(b)}" aria-pressed="${b===jenSel}"><b>${esc(b)}</b><span>${esc(fmt(agg[b].k))}</span><small>kursi · ${esc(fmt(agg[b].f))} formasi</small></button>`).join('');
  const o=agg[jenSel];if(!o||!o.f){$('#jjd').innerHTML='';return}
  LS.set('radarcasn_jen',jenSel);
  const ins={},jab={},pay=[];
  for(const x of o.xs){const n=L.ins[x.r[0]];(ins[n]=ins[n]||[0,0,x.r[0]])[0]++;ins[n][1]+=x.r[6];const jb=L.jab[x.r[1]];jab[jb]=(jab[jb]||0)+x.r[6];if(x.r[8])pay.push(x.r[8])}
  const I2=Object.entries(ins).sort((a,b)=>b[1][1]-a[1][1]),J2=Object.entries(jab).sort((a,b)=>b[1]-a[1]).slice(0,10),mx=I2[0][1][1];
  $('#jjd').innerHTML=`<div class="dethead"><p class="big" style="margin:0">${esc(jenSel)}: ${esc(fmt(o.k))} kursi di ${esc(fmt(I2.length))} instansi</p><button class="more" data-go="1" style="margin:0">Lihat formasinya</button></div>
  <div class="grid2"><div class="panel"><h3>Kursi per instansi</h3>${I2.map(([n,[f,k,ii]])=>`<div class="hb" style="--c:${col(n)};grid-template-columns:minmax(0,12em) minmax(0,1fr) 4em"><span class="in" style="display:flex;gap:8px;align-items:center">${esc(short(n))}</span><div class="bar"><i style="width:${k/mx*100}%;background:var(--c)"></i></div><span class="num">${esc(fmt(k))}</span></div>`).join('')}</div>
  <div class="panel"><h3>Jabatan dengan kursi terbanyak</h3><ol class="toplist">${J2.map(([j,k])=>`<li>${esc(j)} <span class="note">· ${esc(fmt(k))} kursi</span></li>`).join('')}</ol></div></div>`;
}

/* ================= PENGHASILAN ================= */
function payView(){
  const L=F.lists,sel=$('#payj');
  if(!sel.options.length)sel.innerHTML='<option value="">Semua jenjang</option>'+JEN.map(([b])=>`<option value="${esc(b)}">${esc(b)}</option>`).join('');
  const jb=sel.value,by={};
  for(const x of idx){if(jb&&!x.jb.includes(jb))continue;if(!x.r[8]||!x.r[9])continue;const n=L.ins[x.r[0]];const o=by[n]=by[n]||{mn:Infinity,mx:0,mids:[],k:0};o.mn=Math.min(o.mn,x.r[8]);o.mx=Math.max(o.mx,x.r[9]);for(let c=0;c<Math.min(x.r[6],50);c++)o.mids.push((x.r[8]+x.r[9])/2);o.k+=x.r[6]}
  const rows=Object.entries(by).map(([n,o])=>{o.mids.sort((a,b)=>a-b);return{n,mn:o.mn,mx:o.mx,md:o.mids[Math.floor(o.mids.length/2)],k:o.k}}).sort((a,b)=>b.md-a.md);
  if(!rows.length){$('#pay').innerHTML='<p class="note">Tidak ada data penghasilan.</p>';return}
  const lo=Math.floor(Math.min(...rows.map(r=>r.mn))/1e6),hi=Math.ceil(Math.max(...rows.map(r=>r.mx))/1e6),pc=v=>(v/1e6-lo)/(hi-lo)*100;
  const ticks=[];for(let t=Math.ceil(lo/2)*2;t<=hi;t+=2)ticks.push(t);
  $('#payh').textContent=`Rentang penghasilan per instansi${jb?` · ${jb}`:''}`;
  $('#payn').textContent=`Batang = rentang terendah sampai tertinggi yang dicantumkan SSCASN; garis tebal = nilai tengah formasi (ditimbang jumlah kursi). Diurutkan dari nilai tengah tertinggi.`;
  $('#pay').className='';
  $('#pay').innerHTML=`<div class="pay ax" style="border:0;padding-bottom:0"><span></span><span></span><div class="axis">${ticks.map(t=>`<span style="left:${pc(t*1e6)}%">${t} jt</span>`).join('')}</div><span></span></div>`+rows.map(r=>`<div class="pay" style="--c:${col(r.n)}">${logo(r.n)}<span>${esc(short(r.n))}</span><div class="trk" aria-label="${esc(rp(r.mn))} sampai ${esc(rp(r.mx))}"><i style="left:${pc(r.mn)}%;width:${pc(r.mx)-pc(r.mn)}%"></i><b style="left:${pc(r.md)}%"></b></div><span class="num">${esc(rp(r.mn))} – ${esc(rp(r.mx))}</span></div>`).join('');
  const gm=new Map();
  for(const x of idx){if(jb&&!x.jb.includes(jb))continue;if(!x.r[9])continue;const key=x.r[0]+'|'+x.r[1]+'|'+x.r[8]+'|'+x.r[9];let o=gm.get(key);if(!o)gm.set(key,o={x,k:0,f:0,jb:new Set()});o.k+=x.r[6];o.f++;x.jb.forEach(v=>o.jb.add(v))}
  const top=[...gm.values()].sort((a,b)=>b.x.r[9]-a.x.r[9]||b.x.r[8]-a.x.r[8]||b.k-a.k).slice(0,12);
  $('#paytop').innerHTML=`<table><thead><tr><th>Jabatan</th><th>Instansi</th><th class="num">Penghasilan</th><th class="num">Formasi</th><th class="num">Kursi</th></tr></thead><tbody>${top.map(o=>{const x=o.x;return `<tr><td>${esc(L.jab[x.r[1]])}<br><span class="note">${esc([...o.jb].join(', '))}</span></td><td><span class="in">${logo(L.ins[x.r[0]])}${esc(short(L.ins[x.r[0]]))}</span></td><td class="num">${esc(rp(x.r[8]))} – ${esc(rp(x.r[9]))}</td><td class="num">${esc(fmt(o.f))}</td><td class="num">${esc(fmt(o.k))}</td></tr>`}).join('')}</tbody></table>`;
}

/* ================= BANDING ================= */
function cmpView(){
  const L=F.lists,xs=CMP.map(k=>BYKEY.get(k)).filter(Boolean);
  if(!xs.length)$('#cmp').innerHTML=`<div class="empty"><h3>Belum ada formasi dipilih</h3><p>Buka menu <a href="#cari">Cari formasi</a>, klik sebuah formasi, lalu tekan "+ Bandingkan". Maksimal tiga.</p></div>`;
  else{
    const rowsDef=[['Instansi',x=>`<span class="in">${logo(L.ins[x.r[0]])}${esc(short(L.ins[x.r[0]]))}</span>`],['Lokasi',x=>esc(L.lok[x.r[4]].split('|').slice(1).join(' · ').trim()||L.lok[x.r[4]])],['Wilayah',x=>esc((L.kab[x.k]!=='-'?L.kab[x.k]+', ':'')+L.prov[x.p])],['Kursi',x=>`<b>${esc(fmt(x.r[6]))}</b>`],['Rasio instansi',x=>rchip(x.ra)],['Penghasilan',x=>`${esc(rp(x.r[8]))} – ${esc(rp(x.r[9]))}`],['Jenjang',x=>esc(x.jb.join(', '))],['Jurusan',x=>`${esc(fmt(x.jur.length))} jurusan<br><span class="note">${esc(x.jur.slice(0,12).join(' · '))}${x.jur.length>12?' …':''}</span>`],['Usia maksimal',x=>esc((x.r[7]??'–')+' tahun')],['Jalur',x=>esc(L.jf[x.r[5]])],['Uraian tugas',x=>`<span class="note">${esc(L.job[x.r[11]]||'–')}</span>`]];
    const best=Math.max(...xs.map(x=>x.r[6]));
    $('#cmp').innerHTML=`<div class="panel scroll"><table class="cmp"><thead><tr><th></th>${xs.map(x=>`<td><span style="font:700 17px 'Space Grotesk',Inter,sans-serif">${esc(L.jab[x.r[1]])}</span><br><button class="xbtn" data-rm="${keyOf(x.r)}">Hapus dari banding</button></td>`).join('')}</tr></thead><tbody>${rowsDef.map(([l,f])=>`<tr><th>${esc(l)}</th>${xs.map(x=>`<td${l==='Kursi'&&x.r[6]===best&&xs.length>1?' style="background:var(--mint)"':''}>${f(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  const fv=FAV.map(k=>BYKEY.get(k)).filter(Boolean);
  $('#favlist').innerHTML=fv.length?`<div class="res">${fv.map(card).join('')}</div>`:'<p class="note">Belum ada. Di menu Cari formasi, buka sebuah formasi lalu tekan "☆ Simpan".</p>';
}

/* ================= CEK NILAI SKD ================= */
function skd(){
  const k=$('#sk').value,v=['#s1','#s2','#s3'].map(s=>Math.max(0,+$(s).value||0)),mx=[150,175,225],nm=['TWK','TIU','TKP'],tot=v[0]+v[1]+v[2];
  let ok,exp,th;
  if(k==='u'){th=[65,80,166];const fail=v.map((x,i)=>x<th[i]?i:-1).filter(i=>i>=0);ok=!fail.length;exp=ok?`Ketiga subtes memenuhi ambang batas formasi umum. Total ${fmt(tot)} dari 550.`:`${fail.map(i=>`${nm[i]} kurang ${th[i]-v[i]} poin`).join(', ')}. Formasi umum wajib memenuhi ketiga nilai sekaligus.`}
  else{const T=k==='c'?311:286,TI=k==='c'?85:60;th=[null,TI,null];ok=tot>=T&&v[1]>=TI;const s=[];if(tot<T)s.push(`total kurang ${T-tot} poin (minimal ${T})`);if(v[1]<TI)s.push(`TIU kurang ${TI-v[1]} poin (minimal ${TI})`);exp=ok?`Total ${fmt(tot)} (minimal ${T}) dan TIU ${v[1]} (minimal ${TI}) memenuhi ambang batas kategori ini.`:s.join(', ').replace(/^./,c=>c.toUpperCase())+'.'}
  const bad=v.some((x,i)=>x>mx[i]);
  $('#sv').className='verdict '+(bad?'no':ok?'ok':'no');
  $('#sv').textContent=bad?'Periksa angkanya':ok?'Memenuhi ambang batas':'Belum memenuhi ambang batas';
  $('#sexp').textContent=bad?`Nilai maksimal: TWK 150, TIU 175, TKP 225.`:exp;
  const meter=(l,x,m,t)=>{const p=Math.min(100,x/m*100),good=t==null?null:x>=t;return `<div class="meter"><div class="t"><span>${esc(l)}</span><span class="num"><b>${esc(fmt(x))}</b> / ${m}${t!=null?` · ambang ${t}`:''}</span></div><div class="trk"><i style="width:${p}%;background:${good==null?'var(--blue)':good?'var(--good)':'var(--bad)'}"></i>${t!=null?`<b style="left:${t/m*100}%"></b>`:''}</div></div>`};
  const T2=k==='u'?null:k==='c'?311:286;
  $('#smeters').innerHTML=v.map((x,i)=>meter(nm[i],x,mx[i],th[i])).join('')+meter('Total',tot,550,T2)+(k==='u'?`<p class="note">Setara minimal ${Math.ceil(65/5)} dari 30 soal TWK dan ${Math.ceil(80/5)} dari 35 soal TIU dijawab benar. TKP dinilai 1–5 per soal.</p>`:'');
}
['#sk','#s1','#s2','#s3'].forEach(s=>$(s).addEventListener('input',skd));

/* ================= MUAT DATA ================= */
async function getJSON(url,onp){
  const r=await fetch(url);if(!r.ok)throw new Error(url+' '+r.status);
  if(!r.body||!onp)return r.json();
  const rd=r.body.getReader(),ch=[];let n=0;
  for(;;){const{done,value}=await rd.read();if(done)break;ch.push(value);n+=value.length;onp(n)}
  const b=new Uint8Array(n);let o=0;for(const c of ch){b.set(c,o);o+=c.length}
  return JSON.parse(new TextDecoder().decode(b));
}
schedule();route();
Promise.all([getJSON('data/harian.json'),getJSON('data/instansi.json').catch(()=>({}))]).then(([h,ins])=>{
  H=h;for(const[k,v]of Object.entries(ins))I[k.toLowerCase()]=v;headline();render();
  $('#foot').textContent=`Radar CASN by KancilHit4m · data pelamar ${when(H.pelamar[H.pelamar.length-1].ts)} · formasi ${when(H.formasi[H.formasi.length-1].fetched_at)} · situs tidak resmi, bukan milik BKN.`;
  return getJSON('data/formasi.json',n=>{const t=`Memuat formasi… ${(n/1e6).toLocaleString('id-ID',{maximumFractionDigits:1})} MB diterima`;['#count','#kkab','#prov','#pay'].forEach(s=>{const e=$(s);if(e)e.textContent=t})});
}).then(f=>{F=f;prepF();region();provinces();bindF();render();}).catch(e=>{$('#count').textContent='Data gagal dimuat. Muat ulang halaman.';console.error(e)});
}
