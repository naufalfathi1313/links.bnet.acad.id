/**
 * Penerima data form BNET Academy → Google Sheets.
 * Tiap form punya tab sendiri (sekolah-partner, kelas-industri, tutor-expert),
 * tab & judul kolom dibuat otomatis dari label isian.
 * Pasang: lihat CARA-PASANG.md
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const data = JSON.parse(e.postData.contents);
    if (data.website) return balas({ ok: true });          // jebakan spam terisi = bot, abaikan
    const namaTab = String(data._form || 'lainnya').slice(0, 50);
    delete data._form; delete data.website;

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(namaTab) || ss.insertSheet(namaTab);

    // Judul kolom: Waktu + semua label. Label baru otomatis jadi kolom baru di kanan.
    let judul = sheet.getLastRow() ? sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0] : ['Waktu'];
    Object.keys(data).forEach(k => { if (judul.indexOf(k) === -1) judul.push(k); });
    sheet.getRange(1, 1, 1, judul.length).setValues([judul]).setFontWeight('bold');
    sheet.setFrozenRows(1);

    const baris = judul.map(k => k === 'Waktu' ? new Date() : (data[k] !== undefined ? String(data[k]).slice(0, 5000) : ''));
    sheet.appendRow(baris);
    return balas({ ok: true });
  } catch (err) {
    return balas({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function balas(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
