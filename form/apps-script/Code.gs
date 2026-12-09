/**
 * Penerima data form BNET Academy → Google Sheets + API halaman admin (/admin).
 * Tiap form punya tab sendiri, tab & judul kolom dibuat otomatis dari label isian.
 * Password admin TIDAK ditulis di sini: simpan di Setelan project → Properti skrip → ADMIN_PASSWORD.
 * Pasang: lihat CARA-PASANG.md
 */
const KOLOM_STATUS = 'Status';
const KOLOM_CATATAN = 'Catatan Admin';
const DAFTAR_STATUS = ['Baru', 'Dihubungi', 'Follow-up', 'Deal', 'Tidak lanjut'];
const EMAIL_NOTIF = 'fatir.acad@bnet.id, zulfah@bnet.id';   // penerima notifikasi tiap ada pendaftar baru (pisahkan dengan koma)

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const data = JSON.parse(e.postData.contents);
    if (data._aksi) return balas(admin(data));               // permintaan dari halaman admin
    if (data.website) return balas({ ok: true });          // jebakan spam terisi = bot, abaikan
    const namaTab = String(data._form || 'lainnya').slice(0, 50);
    delete data._form; delete data.website;

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(namaTab) || ss.insertSheet(namaTab);

    // Judul kolom: Waktu, Status, Catatan Admin + semua label. Label baru otomatis jadi kolom baru di kanan.
    let judul = sheet.getLastRow() ? sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0] : ['Waktu', KOLOM_STATUS, KOLOM_CATATAN];
    [KOLOM_STATUS, KOLOM_CATATAN].concat(Object.keys(data)).forEach(k => { if (judul.indexOf(k) === -1) judul.push(k); });
    sheet.getRange(1, 1, 1, judul.length).setValues([judul]).setFontWeight('bold');
    sheet.setFrozenRows(1);

    const baris = judul.map(k => k === 'Waktu' ? new Date() : k === KOLOM_STATUS ? 'Baru' : (data[k] !== undefined ? String(data[k]).slice(0, 5000) : ''));
    sheet.appendRow(baris);
    kirimNotif(namaTab, data, ss.getUrl());
    return balas({ ok: true });
  } catch (err) {
    return balas({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/* ---------- Notifikasi email ---------- */
function kirimNotif(namaTab, data, urlSheet) {
  try {   // gagal kirim email tidak boleh menggagalkan simpan data
    const isi = Object.keys(data).map(k => k + ': ' + data[k]).join('\n');
    MailApp.sendEmail(EMAIL_NOTIF, 'Pendaftar baru: ' + namaTab, isi + '\n\nLihat semua data: ' + urlSheet);
  } catch (err) { console.error('Notif gagal: ' + err); }
}

/* ---------- Halaman admin ---------- */
function admin(d) {
  const pw = PropertiesService.getScriptProperties().getProperty('ADMIN_PASSWORD');
  if (!pw) return { ok: false, error: 'ADMIN_PASSWORD belum diatur di Properti skrip.' };
  if (String(d.password || '') !== pw) { Utilities.sleep(800); return { ok: false, error: 'Password salah.' }; }

  const ss = SpreadsheetApp.getActiveSpreadsheet();

  if (d._aksi === 'daftar') {
    const tabs = ss.getSheets().filter(s => s.getLastRow() >= 1 && s.getRange(1, 1).getValue() === 'Waktu').map(s => {
      const nilai = s.getDataRange().getValues();
      const judul = nilai.shift().map(String);
      const baris = nilai.map((r, i) => ({
        baris: i + 2,
        data: r.map(v => v instanceof Date ? v.toISOString() : String(v)),
      })).filter(r => r.data.some(v => v !== ''));
      return { nama: s.getName(), judul: judul, baris: baris };
    });
    return { ok: true, tabs: tabs, status: DAFTAR_STATUS, url: ss.getUrl() };
  }

  const sheet = ss.getSheetByName(String(d.tab || ''));
  if (!sheet) return { ok: false, error: 'Tab tidak ditemukan.' };
  const n = Number(d.baris);
  if (!(n >= 2 && n <= sheet.getLastRow())) return { ok: false, error: 'Baris tidak ditemukan.' };
  // Cek kolom Waktu masih sama, supaya tidak salah baris kalau Sheet diubah orang lain
  const waktu = sheet.getRange(n, 1).getValue();
  if (!(waktu instanceof Date) || waktu.toISOString() !== d.waktu) return { ok: false, error: 'Data sudah berubah, muat ulang dulu.' };

  if (d._aksi === 'ubah') {
    let judul = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    [KOLOM_STATUS, KOLOM_CATATAN].forEach(k => { if (judul.indexOf(k) === -1) { judul.push(k); sheet.getRange(1, judul.length).setValue(k).setFontWeight('bold'); } });
    if (d.status !== undefined) sheet.getRange(n, judul.indexOf(KOLOM_STATUS) + 1).setValue(String(d.status).slice(0, 50));
    if (d.catatan !== undefined) sheet.getRange(n, judul.indexOf(KOLOM_CATATAN) + 1).setValue(String(d.catatan).slice(0, 5000));
    return { ok: true };
  }
  if (d._aksi === 'hapus') {
    sheet.deleteRow(n);
    return { ok: true };
  }
  return { ok: false, error: 'Aksi tidak dikenal.' };
}

function balas(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
