/* Mesin form: membaca FORM dari tiap halaman, menampilkan isian, lalu mengirim ke Google Sheets.
   =====================================================================
   ✏️ Tempel URL Web App Apps Script di sini (lihat form/apps-script/CARA-PASANG.md)
   ===================================================================== */
const URL_APPS_SCRIPT = 'GANTI-URL-WEB-APP';

const F = window.FORM;
const $ = id => document.getElementById(id);
document.title = (F.judul + ' ' + F.judulMiring).replace(/[,!.]+$/, '') + ' | BNET Academy';
$('label').textContent = F.label || 'BNET Academy';
$('judul').textContent = F.judul;
$('judulMiring').textContent = F.judulMiring;
$('deskripsi').textContent = F.deskripsi;
if (!F.deskripsi) $('deskripsi').hidden = true;

// Penjelasan sebelum form (opsional): form disembunyikan sampai tombol diklik
if (F.pengantar) {
  const box = $('pengantar');
  F.pengantar.paragraf.forEach(t => { const el = document.createElement('p'); el.textContent = t; box.appendChild(el); });
  if (F.pengantar.poin) {
    const ul = document.createElement('ul');
    F.pengantar.poin.forEach(t => { const li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
    box.appendChild(ul);
  }
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'kirim'; btn.textContent = (F.pengantar.tombol || 'Isi Form') + ' ↓';
  btn.onclick = () => {
    btn.remove();
    $('form').hidden = false;
    $('form').classList.add('muncul');
    $('form').scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  box.appendChild(btn);
  box.hidden = false;
  $('form').hidden = true;
}

// Tampilkan isian
const form = $('form');
const tempat = $('isian');
F.isian.forEach((f, i) => {
  if (f.tipe === 'tetap') return;   // isian tetap: tidak tampil, nilainya ikut terkirim
  const id = 'f' + i;
  const box = document.createElement('div');
  box.className = 'isian';
  box.dataset.nama = f.nama;
  const tanda = f.wajib ? ' <span class="wajib" aria-hidden="true">*</span>' : '';
  const bantuan = f.bantuan ? `<p class="bantuan" id="${id}-b"></p>` : '';
  if (f.tipe === 'pilih-satu' || f.tipe === 'pilih-banyak') {
    const t = f.tipe === 'pilih-satu' ? 'radio' : 'checkbox';
    box.innerHTML = `<fieldset><legend class="judul"><span></span>${tanda}</legend>${bantuan}<div class="pilihan"></div></fieldset><p class="pesan-salah">Pilih minimal satu.</p>`;
    const wadah = box.querySelector('.pilihan');
    f.opsi.forEach(o => {
      const l = document.createElement('label');
      l.innerHTML = `<input type="${t}" name="${f.nama}"><span></span>`;
      l.querySelector('input').value = o;
      l.querySelector('span').textContent = o;
      wadah.appendChild(l);
    });
    box.querySelector('legend span').textContent = f.label;
  } else {
    box.innerHTML = `<label for="${id}"></label>${bantuan}<p class="pesan-salah">Wajib diisi dengan benar.</p>`;
    const el = f.tipe === 'paragraf' ? document.createElement('textarea')
             : f.tipe === 'dropdown' ? document.createElement('select')
             : document.createElement('input');
    if (el.tagName === 'INPUT') el.type = { email: 'email', wa: 'tel', angka: 'number', link: 'url' }[f.tipe] || 'text';
    if (f.tipe === 'wa') { el.inputMode = 'tel'; el.pattern = '[0-9+ \\-]{9,16}'; }
    if (f.tipe === 'dropdown') el.innerHTML = '<option value="">Pilih…</option>' + f.opsi.map(o => `<option></option>`).join('');
    if (f.tipe === 'dropdown') [...el.options].slice(1).forEach((op, k) => { op.value = op.textContent = f.opsi[k]; });
    el.id = id; el.name = f.nama; el.required = !!f.wajib;
    if (f.contoh) el.placeholder = f.contoh;
    box.querySelector('label').textContent = f.label;
    box.querySelector('label').insertAdjacentHTML('beforeend', tanda);
    box.insertBefore(el, box.querySelector('.pesan-salah'));
  }
  if (f.bantuan) box.querySelector('.bantuan').textContent = f.bantuan;
  tempat.appendChild(box);
});

// Cek isian wajib
function cek() {
  let ok = true;
  F.isian.forEach(f => {
    if (f.tipe === 'tetap') return;
    const box = tempat.querySelector(`[data-nama="${f.nama}"]`);
    let benar = true;
    if (f.tipe === 'pilih-satu' || f.tipe === 'pilih-banyak') {
      benar = !f.wajib || !!box.querySelector('input:checked');
    } else {
      benar = box.querySelector('input,select,textarea').checkValidity();
    }
    box.classList.toggle('salah', !benar);
    if (!benar && ok) { box.scrollIntoView({ behavior: 'smooth', block: 'center' }); ok = false; }
  });
  return ok;
}

form.addEventListener('submit', async e => {
  e.preventDefault();
  $('gagal').style.display = 'none';
  if (!cek()) return;
  const data = { _form: F.id };
  F.isian.forEach(f => {
    if (f.tipe === 'tetap') { data[f.label] = f.nilai; return; }
    data[f.label] = f.tipe === 'pilih-banyak'
      ? [...form.querySelectorAll(`[name="${f.nama}"]:checked`)].map(x => x.value).join(', ')
      : (form.querySelector(`[name="${f.nama}"]:checked`) || form.elements[f.nama]).value.trim();
  });
  data.website = form.elements.website.value;   // jebakan spam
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
    tombol.disabled = false; tombol.textContent = 'Kirim';
  }
});

// Hapus tanda merah saat diisi ulang
form.addEventListener('input', e => e.target.closest('.isian')?.classList.remove('salah'));
