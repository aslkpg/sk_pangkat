let T = sessionStorage.t, me = JSON.parse(sessionStorage.me || 'null'), S, page = 'Dashboard', q = '', hal = 0, extra = [], imp = [];
const $ = s => document.querySelector(s), V = id => $('#'+id).value.trim();
const E = s => String(s ?? '').replace(/[&<>"']/g, c => '&#'+c.charCodeAt(0)+';');
const toast = (m, ikon = 'success') => Swal.fire({toast:true, position:'top-end', icon:ikon, title:m, showConfirmButton:false, timer:3500, timerProgressBar:true});
const galat = m => Swal.fire({icon:'error', title:'Gagal', text:m, confirmButtonColor:'#1B4332'});
const tanya = async teks => (await Swal.fire({icon:'warning', title:'Konfirmasi', text:teks, showCancelButton:true, confirmButtonText:'Ya, lanjutkan', cancelButtonText:'Batal', confirmButtonColor:'#1B4332'})).isConfirmed;
let sibuk = 0;
const tunggu = n => { sibuk += n; let el = $('#busy'); if (!el) { el = document.body.appendChild(document.createElement('div')); el.id = 'busy'; el.innerHTML = '<div><i></i>Memproses…</div>'; } el.style.display = sibuk ? 'grid' : 'none'; };
const tg = v => v ? v.split('-').reverse().join('-') : '';
async function api(a, d) {
  const diam = ['init','cari'].includes(a); if (!diam) tunggu(1);
  let r;
  try { r = await (await fetch(API_URL, {method:'POST', body:JSON.stringify({a, d, t:T})})).json(); }
  catch (e) { throw new Error('Tidak dapat terhubung ke server. Periksa koneksi internet.'); }
  finally { if (!diam) tunggu(-1); }
  if (!r.ok) { if (r.err === 'SESI') keluar(); throw new Error(r.err); }
  return r;
}
const run = f => f().catch(e => galat(e.message === 'SESI' ? 'Sesi berakhir, silakan login lagi.' : e.message));
const masuk = r => { T = sessionStorage.t = r.t; me = r.me; sessionStorage.me = JSON.stringify(me); muat(); };
function keluar() { sessionStorage.clear(); T = me = S = null; loginView(); }
const svg = isi => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4B5563" stroke-width="2" stroke-linecap="round">${isi}</svg>`;
const MATA = svg('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>');
const MATA_TUTUP = svg('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M3 3l18 18"/>');
function loginView() {
  const sso = new URLSearchParams(location.search).get('sso');
  $('#app').innerHTML = `<div id="login">
  <section class="kiri"><div class="merek"><i>${svg('<path d="M12 3l8 3v5c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>')}</i><span>PEMERINTAH PROVINSI NTT<br><b>BKD Provinsi NTT</b></span></div>
  <div><span class="lencana">● Portal Resmi Kepegawaian</span><h1>SIPANGKAT</h1><h2>Sistem Penomoran SK Kenaikan Pangkat</h2><p>Badan Kepegawaian Daerah (BKD) Provinsi NTT</p></div>
  <footer>© ${new Date().getFullYear()} BKD Provinsi Nusa Tenggara Timur<span>v2.4.0</span></footer></section>
  <section class="kanan"><div class="isi"><h2>Masuk ke Akun Anda</h2><p>Silakan masukkan NIP atau Username yang terdaftar untuk mengakses layanan.</p>
  <div id="manual"><label>NIP / Username<input id="nip" placeholder="Masukkan NIP atau Username" autocomplete="username"></label>
  <label>Password<span class="pw"><input id="pw" type="password" placeholder="Masukkan Password" autocomplete="current-password"><button type="button" id="eye" aria-label="Tampilkan password">${MATA}</button></span></label>
  <button class="p" id="in">Masuk</button></div>${sso ? '<div id="dari"><div class="atau">ATAU</div><button id="sso"></button><a href="#" id="lain">Masuk dengan akun lain</a></div>' : ''}</div></section></div>`;
  if (sso) {
    let nama = '';
    try { const bin = atob(sso.split('.')[0].replace(/-/g, '+').replace(/_/g, '/')), p = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0)))); nama = p.n || p.u; } catch (e) {}
    $('#sso').innerHTML = svg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="3"/><path d="M6.5 18.5c1-2.500 3-3.500 5.500-3.500s4.500 1 5.500 3.500"/>') + `<span>Login sebagai ${E(nama || 'pengguna SiPAT')}</span>`;
    $('#lain').onclick = e => { e.preventDefault(); history.replaceState(0, '', location.pathname); $('#dari').remove(); $('#nip').focus(); };
    sessionStorage.clear(); T = me = null;
  }
  $('#in').onclick = () => run(async () => masuk(await api('login', {nip:V('nip'), pass:$('#pw').value})));
  $('#eye').onclick = () => { const p = $('#pw'), buka = p.type === 'password'; p.type = buka ? 'text' : 'password'; $('#eye').innerHTML = buka ? MATA_TUTUP : MATA; $('#eye').setAttribute('aria-label', buka ? 'Sembunyikan password' : 'Tampilkan password'); };
  $('#nip').onkeydown = $('#pw').onkeydown = e => { if (e.key === 'Enter' && !sibuk) $('#in').click(); };
  if (sso) $('#sso').onclick = () => run(async () => { const r = await api('sso', sso); history.replaceState(0, '', location.pathname); masuk(r); });
}
async function muat() {
  if (!S) $('#app').innerHTML = `<div class="load"><div class="spin">SP</div><h3>SIPANGKAT</h3><p>Memuat data, mohon tunggu…</p><div class="sk"></div><div class="sk"></div><div class="sk"></div></div>`;
  await run(async () => {
    try { S = await api('init'); render(); }
    catch (e) { if (!S && T) { $('#app').innerHTML = '<div class="load"><button class="p" onclick="muat()">Coba lagi</button></div>'; } throw e; }
  });
}
const MENU = () => ['Dashboard','Buat SK','Upload SIASN','Data SK', ...(me.role === 'admin' ? ['Kode SK','Golongan','Perangkat Daerah','User','Migrasi'] : []), 'Ganti Password','Keluar'];
function render() {
  $('#app').innerHTML = `<nav><b>SIPANGKAT</b>${MENU().map(m => `${m === 'Kode SK' ? '<small>ADMINISTRASI</small>' : ''}<a class="${m === page ? 'on' : ''}">${m}</a>`).join('')}</nav>
  <main><header><button id="menu">☰</button><h2>${page}</h2>${E(me.nama)} <span class="tag">${me.role.toUpperCase()}</span></header><div id="c"></div></main>`;
  $('#menu').onclick = () => $('nav').classList.toggle('open');
  document.querySelectorAll('nav a').forEach(a => a.onclick = () => { if (a.textContent === 'Keluar') return keluar(); page = a.textContent; render(); });
  VIEW[page]($('#c'));
}
const opsiGol = () => S.golongan.map(g => `<option>${E(g[1])} / ${E(g[0])}</option>`).join('');
const opsiPd = () => S.perangkat.map(p => `<option>${E(p[0])}</option>`).join('');
const rank = g => { const m = String(g).match(/(IV|I{1,3})\/([a-e])/); return m ? ({I:1,II:2,III:3,IV:4})[m[1]]*10 + m[2].charCodeAt(0) - 96 : 0; };
let fg = '', fp = '', t1 = '', t2 = '';
const lolos = x => (!fg || x.gol === fg) && (!fp || x.pd === fp) && (!t1 || x.tmt >= t1) && (!t2 || x.tmt <= t2);
const saring = () => {
  const k = q.toLowerCase(), r = S.sk.filter(x => !k || (x.nip+' '+x.nama+' '+x.no).toLowerCase().includes(k));
  return r.concat(extra.filter(x => !r.some(y => y.nip === x.nip && y.tmt === x.tmt))).filter(lolos);
};
const urut = () => saring().slice().sort((a,b) => rank(b.gol)-rank(a.gol) || a.nama.localeCompare(b.nama));
const HEAD = ['No','Nama','NIP','Jabatan','Instansi','Pangkat/Gol/TMT','Pertek BKN','Jenis Kenaikan Pangkat','SK'];
const baris = () => urut().map((x,i) => [i+1, x.nama, x.nip, x.jab, x.pd, `${x.gol}\n${tg(x.tmt)}`, x.pertek ? `${x.pertek}\nTgl. ${tg(x.tglp)}` : '', x.jenis, `${x.no}\n${x.tgl ? 'Tgl. '+tg(x.tgl) : ''}`]);
const JUDUL = 'DAFTAR NAMA PEGAWAI NEGERI SIPIL PENERIMA KENAIKAN PANGKAT';
function excel() {
  const s = XLSX.utils.aoa_to_sheet([[JUDUL], [], HEAD, ...baris()]), b = XLSX.utils.book_new(), g = {style:'thin'};
  Object.keys(s).filter(k => k[0] !== '!').forEach(k => { const r = XLSX.utils.decode_cell(k).r; s[k].s = r < 2 ? {font:{bold:true, sz:13}, alignment:{horizontal:'center'}} : {alignment:{wrapText:true, vertical:'top'}, border:{top:g, bottom:g, left:g, right:g}, font:{bold:r === 2}}; });
  s['!cols'] = [5,28,21,28,22,26,22,20,26].map(wch => ({wch})); s['!merges'] = [{s:{r:0,c:0}, e:{r:0,c:8}}];
  XLSX.utils.book_append_sheet(b, s, 'Nominatif'); XLSX.writeFile(b, 'nominatif.xlsx');
}
function pdf() {
  const d = new jspdf.jsPDF({orientation:'landscape', format:'a4'});
  d.setFontSize(12); d.text(JUDUL, 148, 12, {align:'center'});
  d.autoTable({head:[HEAD], body:baris(), startY:18, margin:8, theme:'grid', rowPageBreak:'avoid', styles:{fontSize:7, textColor:0, lineWidth:0.1, lineColor:0}, headStyles:{fillColor:255, textColor:0, lineWidth:0.1, lineColor:0}, columnStyles:{0:{cellWidth:9}, 2:{cellWidth:33}}});
  d.save('nominatif.pdf');
}
function pratinjau() {
  const m = document.body.appendChild(document.createElement('div')), r = baris(); m.id = 'modal';
  m.innerHTML = `<div class="card"><h3>Export Nominatif (${r.length} data)</h3><p>${JUDUL}</p><table><tr>${HEAD.map(h => `<th>${h}</th>`).join('')}</tr>${r.slice(0,20).map(x => `<tr>${x.map(c => `<td>${E(c)}</td>`).join('')}</tr>`).join('')}</table><p>Pratinjau 20 baris pertama.</p><button id="mb">Batal</button><button id="mx">Unduh Excel</button><button class="p" id="mp">Unduh PDF</button></div>`;
  $('#mb').onclick = () => m.remove(); $('#mx').onclick = excel; $('#mp').onclick = pdf;
}
function tabel() {
  const d = saring(), n = d.slice(hal*25, hal*25+25);
  $('#t').innerHTML = `<table><tr><th>Nomor SK</th><th>NIP</th><th>Nama</th><th>Pangkat/Gol</th><th>Instansi</th><th>TMT</th><th></th></tr>${n.map((x,i) => `<tr><td>${E(x.no)} <button data-c="${i}" title="Salin nomor SK">⧉</button></td><td>${E(x.nip)}</td><td>${E(x.nama)}</td><td>${E(x.gol)}</td><td>${E(x.pd)}</td><td>${tg(x.tmt)}</td><td>${me.role === 'admin' ? `<button data-h="${i}">Hapus</button>` : ''}</td></tr>`).join('')}</table>
  <button id="prev" ${hal ? '' : 'disabled'}>‹</button> ${d.length} data <button id="next" ${(hal+1)*25 < d.length ? '' : 'disabled'}>›</button>`;
  $('#prev').onclick = () => { hal--; tabel(); }; $('#next').onclick = () => { hal++; tabel(); };
  document.querySelectorAll('[data-c]').forEach(b => b.onclick = () => navigator.clipboard.writeText(n[b.dataset.c].no).then(() => toast('Nomor SK disalin')));
  document.querySelectorAll('[data-h]').forEach(b => b.onclick = async () => { const x = n[b.dataset.h]; if (await tanya('Hapus '+x.no+' ('+x.nama+')?')) run(async () => { await api('hapus', x); extra = []; await muat(); }); });
}
function crud(c, head, data, fields, kirim) {
  c.innerHTML = `<div class="card">${fields}<button class="p" id="s">Simpan</button></div><div class="card"><table><tr>${head.map(h => `<th>${h}</th>`).join('')}<th></th></tr>${data.map((r,i) => `<tr>${head.map((_,j) => `<td>${E(r[j])}</td>`).join('')}<td><button data-e="${i}">Ubah</button><button data-x="${i}">Hapus</button></td></tr>`).join('')}</table></div>`;
  const ids = [...c.querySelectorAll('[id^=f]')]; let lama = '';
  $('#s').onclick = () => run(async () => { await kirim(ids.map(f => f.value.trim()), lama); toast('Tersimpan'); await muat(); });
  c.querySelectorAll('[data-e]').forEach(b => b.onclick = () => { const r = data[b.dataset.e]; lama = String(r[0]); ids.forEach(f => f.value = r[f.id.slice(1)] ?? ''); scrollTo(0,0); });
  c.querySelectorAll('[data-x]').forEach(b => b.onclick = async () => { if (await tanya('Hapus data ini?')) run(async () => { await kirim(null, String(data[b.dataset.x][0])); await muat(); }); });
}
const BLN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
function rekap(data) {
  const T2 = {};
  data.forEach(x => {
    const y = x.tmt.slice(0,4), m = x.tmt.slice(5,7), gl = Math.floor(rank(x.gol)/10);
    if (!+y || !+m) return;
    const b = (T2[y] = T2[y] || {})[m] = T2[y][m] || [0,0,0,0,0];
    if (gl) b[gl-1]++; b[4]++;
  });
  const th = Object.keys(T2).sort(), akhir = th[th.length-1];
  return `<div class="card"><h3>Rekapitulasi SK per TMT</h3>${th.map(y => {
    const bl = Object.keys(T2[y]).sort(), tot = bl.reduce((a,m) => a.map((v,i) => v + T2[y][m][i]), [0,0,0,0,0]);
    return `<details ${y === akhir ? 'open' : ''}><summary>Tahun ${y} (${tot[4]} SK)</summary><div class="wrap"><table class="rk"><tr><th>TMT</th><th>Gol. I</th><th>Gol. II</th><th>Gol. III</th><th>Gol. IV</th><th>Total</th></tr>${bl.map(m => `<tr><td><b>01 ${BLN[m-1]} ${y}</b></td>${T2[y][m].map(v => `<td>${v || '-'}</td>`).join('')}</tr>`).join('')}<tr class="jml"><td>TOTAL KESELURUHAN</td>${tot.map(v => `<td><span>${v}</span></td>`).join('')}</tr></table></div></details>`;
  }).join('')}</div>`;
}
const VIEW = {
  Dashboard(c) {
    const s = S.sk, kini = new Date().toISOString().slice(0,7);
    const grup = f => Object.entries(s.reduce((o,x) => (o[f(x)] = (o[f(x)]||0)+1, o), {})).sort((a,b) => b[1]-a[1]);
    const pd = grup(x => x.pd), gol = grup(x => ['Lain','I','II','III','IV'][Math.floor(rank(x.gol)/10)]), W = ['#1B4332','#2D6A4F','#52B788','#D4A017','#999'];
    let a = 0; const irisan = gol.map(([,n],i) => `${W[i]} ${a}% ${a += n/s.length*100}%`).join();
    c.innerHTML = `<div class="grid">${[['Total SK',s.length,'📄'],['SK Bulan Ini',s.filter(x => x.tgl.startsWith(kini)).length,'📅'],['Jumlah NIP',new Set(s.map(x => x.nip)).size,'🪪'],['Jumlah Instansi',pd.length,'🏛']].map(([j,n,i]) => `<div class="card"><span class="ico">${i}</span>${j}<div class="big">${n}</div></div>`).join('')}</div>
    <div class="two"><div class="card"><h3>Komposisi per Golongan</h3><div class="donut" style="background:conic-gradient(${irisan})"><b>${s.length}</b></div>${gol.map(([k,n],i) => `<p><span style="color:${W[i]}">●</span> Gol. ${k}: ${n}</p>`).join('')}</div>
    <div class="card"><h3>SK per Instansi</h3><div class="cols">${pd.slice(0,6).map(([k,n]) => `<div>${n}<i style="height:${n/pd[0][1]*120}px"></i>${E(String(k).replace('Kabupaten ','Kab. '))}</div>`).join('')}</div></div></div>
    ${rekap(s)}<div class="card"><h3>SK Terbaru</h3><table><tr><th>Nomor SK</th><th>Nama</th><th>Golongan</th><th>Instansi</th></tr>${s.slice(-5).reverse().map(x => `<tr><td>${E(x.no)}</td><td>${E(x.nama)}</td><td>${E(x.gol)}</td><td>${E(x.pd)}</td></tr>`).join('')}</table></div>`;
  },
  'Buat SK'(c) {
    const f = (l, el) => `<div class="f"><span>${l} <em>*</em></span>${el}</div>`;
    c.innerHTML = `<div class="card form"><h3>Data Pegawai</h3><div class="row">
    ${f('NIP', '<input id="nip" maxlength="18" inputmode="numeric" placeholder="18 digit angka"><small id="warn"></small>')}
    ${f('Nama Lengkap', '<input id="nm" placeholder="Nama pegawai">')}
    ${f('Pangkat / Golongan', `<select id="gl"><option value="">Pilih golongan</option>${opsiGol()}</select>`)}
    ${f('Jabatan', '<input id="jb" placeholder="Nama jabatan">')}
    <div class="f full"><span>Instansi <em>*</em></span><select id="pd"><option value="">Pilih instansi</option>${opsiPd()}</select></div></div>
    <h3>Data SK</h3><div class="row">${f('TMT (bulan dan tahun)', '<input type="month" id="tmt"><small id="info"></small>')}${f('Tanggal SK', '<input type="date" id="tgl">')}</div>
    <div class="note">Nomor SK dibuat otomatis dengan format <b>${E(S.tpl)}</b></div>
    <div class="foot"><button id="no">Batal</button><button class="p" id="ok">Generate Nomor SK</button></div></div>`;
    const cek = () => {
      const t = V('tmt');
      $('#info').textContent = t ? 'TMT: ' + tg(t + '-01') : '';
      $('#warn').textContent = t && S.sk.some(x => x.nip === V('nip') && x.tmt.slice(0,7) === t) ? 'NIP sudah punya SK pada TMT ini' : '';
    };
    $('#nip').oninput = $('#tmt').onchange = cek;
    $('#no').onclick = () => render();
    $('#ok').onclick = e => run(async () => {
      if (!/^\d{18}$/.test(V('nip')) || ['nm','gl','jb','pd','tmt','tgl'].some(i => !V(i))) throw new Error('Lengkapi semua isian bertanda * (NIP 18 digit).');
      e.target.disabled = true;
      try {
        const r = await api('simpan', {tgl:V('tgl'), list:[{nip:V('nip'), nama:V('nm'), jab:V('jb'), gol:V('gl'), pd:V('pd'), tmt:V('tmt') + '-01'}]});
        if (!r.masuk) throw new Error('NIP sudah punya SK pada TMT ini.');
        Swal.fire({icon:'success', title:'Nomor SK terbit', text:r.nomor[0], confirmButtonColor:'#1B4332'}); page = 'Data SK'; q = V('nip'); await muat();
      } finally { e.target.disabled = false; }
    });
  },
  'Upload SIASN'(c) {
    c.innerHTML = `<div class="card"><input type="file" id="fl" accept=".xlsx"><label>Tanggal SK<input type="date" id="tgl"></label><div id="info"></div><button class="p" id="ok" disabled>Impor & Generate Nomor SK</button></div>`;
    $('#fl').onchange = e => run(async () => {
      const wb = XLSX.read(await e.target.files[0].arrayBuffer());
      const R = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], {header:1, raw:false, defval:''});
      const h = R.findIndex(r => r.includes('nip') && r.includes('no_pertek'));
      const b = h > 0 ? R[h-1].indexOf('BARU') : -1; if (b < 0) throw new Error('Bukan format unduhan SIASN.');
      const col = (r,...n) => { const i = R[h].findIndex(k => n.includes(k)); return i < 0 ? '' : String(r[i]).trim(); };
      const semua = R.slice(h+1).filter(r => col(r,'nip')).map(r => {
        const kode = String(r[b]).trim(), g = S.golongan.find(x => x[0] === kode);
        const st = ['','<nil>'].includes(col(r,'no_pertek')) ? 'Tanpa Pertek' : /Tidak Memenuhi|Perbaikan|Batal/i.test(col(r,'status_usulan')) ? 'Ditolak/Perbaikan' : '';
        return {st, nip:col(r,'nip'), nama:col(r,'nama'), jab:String(r[R[h].indexOf('jabatan', b)] || '').trim(), pertek:col(r,'no_pertek'), tglp:col(r,'tgl_pertek','tanggal_pertek').slice(0,10), jenis:col(r,'jenis_kp','jenis_kenaikan_pangkat','jenis_kp_nama'), tmt:String(r[b+1]).slice(0,10), gol:kode ? `${g ? g[1] : r[b+2]} / ${kode}` : '', pd:col(r,'instansi_kerja').replace('Pemerintah Kab. ','Kabupaten ').replace('Pemerintah Kota ','Kota ')};
      });
      const lengkap = x => !x.st && x.gol && x.jab && x.tmt;
      const calon = semua.filter(lengkap), cek = await api('cek', {list:calon});
      imp = calon.filter((x,i) => cek.status[i] === 'Siap Impor');
      $('#info').innerHTML = `<p><b>${imp.length}</b> data siap diimpor. ${semua.length - imp.length} baris lain tidak ditampilkan (tanpa pertek, ditolak, belum lengkap, atau sudah ada).</p>
      <div class="card"><table><tr><th>No</th><th>NIP</th><th>Nama</th><th>Golongan Baru</th><th>Jabatan Baru</th><th>Instansi</th><th>TMT</th><th>No Pertek</th></tr>${imp.map((x,i) => `<tr><td>${i+1}</td><td>${E(x.nip)}</td><td>${E(x.nama)}</td><td>${E(x.gol)}</td><td>${E(x.jab)}</td><td>${E(x.pd)}</td><td>${tg(x.tmt)}</td><td>${E(x.pertek)}</td></tr>`).join('')}</table></div>`;
      $('#ok').disabled = !imp.length;
    });
    $('#ok').onclick = e => run(async () => {
      e.target.disabled = true;
      try { const r = await api('simpan', {list:imp, tgl:V('tgl')}); $('#info').textContent = `${r.masuk} SK dibuat, ${r.lewati} dilewati.`; Swal.fire({icon:'success', title:'Impor selesai', text:`${r.masuk} SK dibuat, ${r.lewati} dilewati.`, confirmButtonColor:'#1B4332'}); S = await api('init'); }
      catch (x) { e.target.disabled = false; throw x; }
    });
  },
  'Data SK'(c) {
    c.innerHTML = `<div class="card"><input id="q" placeholder="Cari NIP, Nama, Nomor SK" value="${E(q)}"><select id="fg"><option value="">Semua Golongan</option>${opsiGol()}</select><select id="fp"><option value="">Semua Instansi</option>${opsiPd()}</select> TMT <input type="date" id="t1"> - <input type="date" id="t2"><button class="p" id="xp">Export Nominatif</button><br><small>Pencarian NIP (min. 8 digit) menampilkan semua data.</small></div><div class="card" id="t"></div>`;
    let timer;
    $('#q').oninput = () => { q = V('q'); hal = 0; extra = []; tabel(); clearTimeout(timer); if (/^\d{8,18}$/.test(q)) { const k = q; timer = setTimeout(() => run(async () => { const r = await api('cari', k); if (k === q && $('#t')) { extra = r.sk; tabel(); } }), 400); } };
    fg = fp = t1 = t2 = ''; ['fg','fp','t1','t2'].forEach(i => $('#'+i).onchange = () => { fg = V('fg'); fp = V('fp'); t1 = V('t1'); t2 = V('t2'); hal = 0; tabel(); }); $('#xp').onclick = pratinjau; $('#q').oninput();
  },
  'Kode SK'(c) { c.innerHTML = `<div class="card"><label>Template<input id="tp" value="${E(S.tpl)}"></label><button class="p" id="ok">Simpan</button></div>`; $('#ok').onclick = () => run(async () => { await api('tpl', V('tp')); toast('Tersimpan'); await muat(); }); },
  Golongan(c) { crud(c, ['Kode','Nama'], S.golongan, '<input id="f0" placeholder="Kode"><input id="f1" placeholder="Nama">', (v,lama) => api('master', {jenis:'golongan', lama, nilai:v})); },
  'Perangkat Daerah'(c) { crud(c, ['Nama Instansi'], S.perangkat, '<input id="f0" placeholder="Nama instansi">', (v,lama) => api('master', {jenis:'perangkat', lama, nilai:v})); },
  User(c) { crud(c, ['NIP','Nama','Role','Wilayah','Username SiPAT'], S.users, '<input id="f0" placeholder="NIP"><input id="f1" placeholder="Nama"><select id="f2"><option>user</option><option>admin</option></select><select id="f3"><option>AUTO</option><option>*</option></select><input id="f4" placeholder="Username SiPAT"><input id="pw" type="password" placeholder="Password (kosong = tetap)">', (v,lama) => api('user', v ? {nip:v[0], nama:v[1], role:v[2], wil:v[3], sipat:v[4], pass:$('#pw').value} : {nip:lama, hapus:true})); },
  Migrasi(c) {
    c.innerHTML = `<div class="card"><p>Salin data dari spreadsheet lama. Sumber hanya dibaca.</p><label>ID spreadsheet lama<input id="sid"></label><button id="uji">Uji Coba</button><button class="p" id="go">Impor</button><p id="hs"></p></div>`;
    const jalan = tulis => run(async () => { const r = await api('migrasi', {id:V('sid'), tulis}); $('#hs').textContent = `${tulis ? 'Diimpor' : 'Akan diimpor'}: ${r.baru}. Sudah ada: ${r.sama}. Bentrok NIP+TMT (dilewati): ${r.bentrok}.`; if (tulis) S = await api('init'); });
    $('#uji').onclick = () => jalan(false); $('#go').onclick = async () => { if (await tanya('Impor sekarang?')) jalan(true); };
  },
  'Ganti Password'(c) { c.innerHTML = `<div class="card"><label>Password baru<input type="password" id="a"></label><label>Konfirmasi<input type="password" id="b"></label><button class="p" id="ok">Simpan</button></div>`; $('#ok').onclick = () => run(async () => { if ($('#a').value !== $('#b').value) throw new Error('Konfirmasi tidak sama.'); await api('sandi', $('#a').value); toast('Password diganti'); }); }
};
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
T && me && !new URLSearchParams(location.search).get('sso') ? muat() : loginView();
