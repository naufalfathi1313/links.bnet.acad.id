/* Mesin form: membaca FORM dari tiap halaman, menampilkan isian, lalu mengirim ke Google Sheets.
   =====================================================================
   ✏️ Tempel URL Web App Apps Script di sini (lihat form/apps-script/CARA-PASANG.md)
   ===================================================================== */
const URL_APPS_SCRIPT = 'https://script.google.com/macros/s/AKfycbzztD4_GxKj7bAi3qzo0E4MfgsKhX3zKuZuHch8SAuOy_aoWneg2sNj5l6nUdYvAgM/exec';

/* Tipe isian yang dikenali:
   bagian (judul section), teks, email, wa, angka, link, paragraf, dropdown, pilih-satu, pilih-banyak,
   setuju (centang wajib), provinsi, kabkota (ikut provinsi), angka-per-pilihan (angka untuk tiap opsi
   yang dicentang di isian lain), tetap (tidak tampil, kirim "nilai").
   Opsi tambahan: wajib, contoh, bantuan, lainnya: true (tambah "Lainnya" + kotak isian),
   jika: { nama, nilai } (tampil hanya kalau isian lain bernilai tsb), dari (untuk kabkota / angka-per-pilihan). */

const F = window.FORM;
const $ = id => document.getElementById(id);
const el = (tag, cls, teks) => { const e = document.createElement(tag); if (cls) e.className = cls; if (teks != null) e.textContent = teks; return e; };

document.title = (F.judul + ' ' + F.judulMiring).replace(/[,!.]+$/, '') + ' | BNET Academy';
$('label').textContent = F.label || 'BNET Academy';
$('judul').textContent = F.judul;
$('judulMiring').textContent = F.judulMiring;
$('deskripsi').textContent = F.deskripsi || '';
if (!F.deskripsi) $('deskripsi').hidden = true;

const form = $('form');
const tempat = $('isian');

// Penjelasan sebelum form (opsional): form disembunyikan sampai tombol diklik
if (F.pengantar) {
  const box = $('pengantar');
  (F.pengantar.paragraf || []).forEach(t => box.appendChild(el('p', null, t)));
  if (F.pengantar.poin) {
    const ul = el('ul');
    F.pengantar.poin.forEach(t => ul.appendChild(el('li', null, t)));
    box.appendChild(ul);
  }
  const btn = el('button', 'kirim', (F.pengantar.tombol || 'Isi Form') + ' ↓');
  btn.type = 'button';
  btn.onclick = () => {
    btn.remove();
    form.hidden = false;
    form.classList.add('muncul');
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  box.appendChild(btn);
  box.hidden = false;
  form.hidden = true;
}

// Judul & teks di atas form, catatan di atas tombol kirim, teks tombol
if (F.formJudul) {
  const k = el('div', 'form-kepala');
  if (F.formLabel) k.appendChild(el('p', 'form-label', F.formLabel));
  k.appendChild(el('h2', null, F.formJudul));
  if (F.formSubjudul) k.appendChild(el('p', 'form-sub', F.formSubjudul));
  if (F.formDeskripsi) k.appendChild(el('p', null, F.formDeskripsi));
  form.prepend(k);
}
if (F.catatanAkhir) $('kirim').before(el('p', 'catatan-akhir', F.catatanAkhir));
$('kirim').textContent = F.tombolKirim || 'Kirim';
const TOMBOL = $('kirim').textContent;

// Pesan sukses
document.querySelector('.terkirim h2').textContent = F.suksesJudul || 'Terkirim!';
$('terimaKasih').textContent = F.terimaKasih || '';
if (F.suksesPenutup) $('terimaKasih').after(el('p', 'sukses-penutup', F.suksesPenutup));

// Data wilayah (provinsi → kabupaten/kota), dimuat kalau dipakai
let WILAYAH = null;
const butuhWilayah = F.isian.some(f => f.tipe === 'provinsi');
const siapWilayah = butuhWilayah ? fetch(new URL('wilayah.json', document.currentScript.src)).then(r => r.json()).then(d => { WILAYAH = d; }) : Promise.resolve();

function opsiSelect(sel, daftar, kosong) {
  sel.innerHTML = '';
  sel.appendChild(new Option(kosong || 'Pilih…', ''));
  daftar.forEach(o => sel.appendChild(new Option(o, o)));
}

// Tampilkan isian
const pilihAwal = F.pilihAwal || {};
F.isian.forEach((f, i) => {
  if (f.tipe === 'tetap') return;
  const id = 'f' + i;
  if (f.tipe === 'bagian') {
    const h = el('div', 'bagian');
    if (f.no) h.appendChild(el('span', 'bagian-no', f.no));
    h.appendChild(el('h3', null, f.judul));
    h.dataset.nama = f.nama || id;
    if (f.jika) h.dataset.jika = JSON.stringify(f.jika);
    tempat.appendChild(h);
    return;
  }
  const box = el('div', 'isian');
  box.dataset.nama = f.nama;
  if (f.jika) box.dataset.jika = JSON.stringify(f.jika);
  const tanda = f.wajib ? ' <span class="wajib" aria-hidden="true">*</span>' : '';

  if (f.tipe === 'pilih-satu' || f.tipe === 'pilih-banyak' || f.tipe === 'setuju') {
    const t = f.tipe === 'pilih-satu' ? 'radio' : 'checkbox';
    const fs = el('fieldset');
    const lg = el('legend', 'judul');
    if (f.tipe !== 'setuju') { lg.appendChild(el('span', null, f.label)); lg.insertAdjacentHTML('beforeend', tanda); fs.appendChild(lg); }
    if (f.bantuan) fs.appendChild(el('p', 'bantuan', f.bantuan));
    const wadah = el('div', 'pilihan');
    const opsi = f.tipe === 'setuju' ? [f.label] : [...f.opsi, ...(f.lainnya ? ['Lainnya'] : [])];
    opsi.forEach(o => {
      const l = el('label');
      const inp = el('input'); inp.type = t; inp.name = f.nama; inp.value = o;
      if ((pilihAwal[f.nama] || []).includes(o)) inp.checked = true;
      l.append(inp, el('span', null, o));
      if (f.tipe === 'setuju') l.querySelector('span').insertAdjacentHTML('beforeend', tanda);
      wadah.appendChild(l);
    });
    fs.appendChild(wadah);
    box.appendChild(fs);
    if (f.lainnya) {
      const lain = el('input', 'isi-lainnya'); lain.type = 'text'; lain.name = f.nama + '__lainnya'; lain.placeholder = 'Tulis lainnya…'; lain.hidden = true;
      box.appendChild(lain);
    }
    box.appendChild(el('p', 'pesan-salah', f.tipe === 'setuju' ? 'Wajib dicentang.' : 'Pilih minimal satu.'));
  } else if (f.tipe === 'angka-per-pilihan') {
    box.appendChild(el('p', 'judul', f.label)).insertAdjacentHTML('beforeend', tanda);
    if (f.bantuan) box.appendChild(el('p', 'bantuan', f.bantuan));
    box.appendChild(el('div', 'per-pilihan'));
    box.appendChild(el('p', 'pesan-salah', 'Isi angka untuk tiap jurusan.'));
  } else {
    const lab = el('label', null, f.label); lab.htmlFor = id; lab.insertAdjacentHTML('beforeend', tanda);
    box.appendChild(lab);
    if (f.bantuan) box.appendChild(el('p', 'bantuan', f.bantuan));
    const pilih = f.tipe === 'dropdown' || f.tipe === 'provinsi' || f.tipe === 'kabkota';
    const inp = f.tipe === 'paragraf' ? el('textarea') : pilih ? el('select') : el('input');
    if (inp.tagName === 'INPUT') inp.type = { email: 'email', wa: 'tel', angka: 'number', link: 'url' }[f.tipe] || 'text';
    if (f.tipe === 'angka') inp.min = 0;
    if (f.tipe === 'wa') { inp.inputMode = 'tel'; inp.pattern = '[0-9+ \\-]{9,16}'; }
    if (f.tipe === 'dropdown') opsiSelect(inp, [...f.opsi, ...(f.lainnya ? ['Lainnya'] : [])]);
    if (f.tipe === 'provinsi') { opsiSelect(inp, [], 'Memuat…'); siapWilayah.then(() => opsiSelect(inp, Object.keys(WILAYAH), 'Pilih provinsi…')); }
    if (f.tipe === 'kabkota') { opsiSelect(inp, [], 'Pilih provinsi dulu'); inp.disabled = true; }
    inp.id = id; inp.name = f.nama; inp.required = !!f.wajib;
    if (f.contoh) inp.placeholder = f.contoh;
    box.appendChild(inp);
    if (f.lainnya) {
      const lain = el('input', 'isi-lainnya'); lain.type = 'text'; lain.name = f.nama + '__lainnya'; lain.placeholder = 'Tulis lainnya…'; lain.hidden = true;
      box.appendChild(lain);
    }
    box.appendChild(el('p', 'pesan-salah', 'Wajib diisi dengan benar.'));
  }
  tempat.appendChild(box);
});

// Nilai sebuah isian (untuk syarat tampil & pengiriman)
function nilai(nama) {
  const els = form.querySelectorAll(`[name="${nama}"]`);
  if (!els.length) return '';
  if (els[0].type === 'radio' || els[0].type === 'checkbox') return [...els].filter(x => x.checked).map(x => x.value);
  return els[0].value.trim();
}
const cocok = (v, target) => Array.isArray(v) ? v.includes(target) : v === target;

// Perbarui bagian yang bergantung pada isian lain
function segarkan() {
  F.isian.forEach(f => {
    const box = tempat.querySelector(`[data-nama="${f.nama}"]`);
    if (!box) return;
    // Kotak "Lainnya"
    const lain = box.querySelector('.isi-lainnya');
    if (lain) { const on = cocok(nilai(f.nama), 'Lainnya'); lain.hidden = !on; lain.required = on && !!f.wajib; }
    // Kabupaten/kota mengikuti provinsi
    if (f.tipe === 'kabkota' && WILAYAH) {
      const sel = box.querySelector('select'); const prov = nilai(f.dari);
      if (sel.dataset.prov !== prov) {
        sel.dataset.prov = prov;
        opsiSelect(sel, WILAYAH[prov] || [], prov ? 'Pilih kabupaten/kota…' : 'Pilih provinsi dulu');
        sel.disabled = !prov;
      }
    }
    // Angka untuk tiap pilihan (mis. jumlah siswa per jurusan)
    if (f.tipe === 'angka-per-pilihan') {
      const wadah = box.querySelector('.per-pilihan');
      const pilihan = nilai(f.dari).map(v => v === 'Lainnya' ? (nilai(f.dari + '__lainnya') || 'Lainnya') : v);
      const lama = {}; wadah.querySelectorAll('input').forEach(x => { lama[x.dataset.opsi] = x.value; });
      if (wadah.dataset.daftar !== JSON.stringify(pilihan)) {
        wadah.dataset.daftar = JSON.stringify(pilihan);
        wadah.innerHTML = '';
        pilihan.forEach(p => {
          const l = el('label', 'baris-angka'); l.appendChild(el('span', null, p));
          const inp = el('input'); inp.type = 'number'; inp.min = 0; inp.dataset.opsi = p; inp.required = !!f.wajib; inp.value = lama[p] || '';
          l.appendChild(inp); wadah.appendChild(l);
        });
        if (!pilihan.length) wadah.appendChild(el('p', 'bantuan', 'Centang jurusan di atas dulu.'));
      }
    }
    // Syarat tampil
    if (f.jika) box.hidden = !cocok(nilai(f.jika.nama), f.jika.nilai);
  });
  // Judul section ikut tersembunyi kalau punya syarat
  tempat.querySelectorAll('.bagian[data-jika]').forEach(h => { const j = JSON.parse(h.dataset.jika); h.hidden = !cocok(nilai(j.nama), j.nilai); });
}
form.addEventListener('input', e => { e.target.closest('.isian')?.classList.remove('salah'); segarkan(); });
form.addEventListener('change', segarkan);
siapWilayah.then(segarkan);
segarkan();

// Cek isian wajib (yang sedang tampil saja)
function cek() {
  let ok = true;
  F.isian.forEach(f => {
    const box = tempat.querySelector(`.isian[data-nama="${f.nama}"]`);
    if (!box || box.hidden) return;
    let benar;
    if (['pilih-satu', 'pilih-banyak', 'setuju'].includes(f.tipe)) {
      benar = !f.wajib || nilai(f.nama).length > 0;
      const lain = box.querySelector('.isi-lainnya');
      if (benar && lain && !lain.hidden && f.wajib) benar = lain.value.trim() !== '';
    } else {
      benar = [...box.querySelectorAll('input:not([hidden]),select,textarea')].every(x => x.checkValidity());
    }
    box.classList.toggle('salah', !benar);
    if (!benar && ok) { box.scrollIntoView({ behavior: 'smooth', block: 'center' }); ok = false; }
  });
  return ok;
}

// Kumpulkan data: judul kolom di Sheet = label
function kumpulkan() {
  const data = { _form: F.id };
  const ref = new URLSearchParams(location.search).get('ref');   // referral dari link unik, mis. ?ref=CP-001
  if (F.kolomReferral) data[F.kolomReferral] = ref || '';
  F.isian.forEach(f => {
    if (f.tipe === 'bagian') return;
    if (f.tipe === 'tetap') { data[f.label] = f.nilai; return; }
    const box = tempat.querySelector(`[data-nama="${f.nama}"]`);
    if (box && box.hidden) { data[f.label] = ''; return; }
    if (f.tipe === 'angka-per-pilihan') {
      data[f.label] = [...box.querySelectorAll('.per-pilihan input')].map(x => `${x.dataset.opsi}: ${x.value}`).join('; ');
      return;
    }
    let v = nilai(f.nama);
    if (Array.isArray(v)) {
      v = v.map(x => x === 'Lainnya' && nilai(f.nama + '__lainnya') ? 'Lainnya: ' + nilai(f.nama + '__lainnya') : x);
      v = f.tipe === 'setuju' ? (v.length ? 'Ya' : '') : v.join(', ');
    } else if (v === 'Lainnya' && nilai(f.nama + '__lainnya')) {
      v = 'Lainnya: ' + nilai(f.nama + '__lainnya');
    }
    data[f.label] = v;
  });
  data.website = form.elements.website.value;   // jebakan spam
  return data;
}

form.addEventListener('submit', async e => {
  e.preventDefault();
  $('gagal').style.display = 'none';
  if (!cek()) return;
  const data = kumpulkan();
  const tombol = $('kirim');
  tombol.disabled = true; tombol.textContent = 'Mengirim…';
  try {
    if (URL_APPS_SCRIPT.startsWith('GANTI')) {
      console.warn('Mode contoh: URL Apps Script belum diisi, data tidak dikirim.', data);
      await new Promise(r => setTimeout(r, 600));
    } else {
      // text/plain supaya tidak kena blokir CORS Apps Script
      const r = await fetch(URL_APPS_SCRIPT, { method: 'POST', body: JSON.stringify(data) });
      const hasil = await r.json();
      if (!hasil.ok) throw new Error(hasil.error);
    }
    document.body.classList.add('sukses');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch (err) {
    $('gagal').style.display = 'block';
    tombol.disabled = false; tombol.textContent = TOMBOL;
  }
});
