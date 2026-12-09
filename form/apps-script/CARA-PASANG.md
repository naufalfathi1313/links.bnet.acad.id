# Cara pasang penyimpan form ke Google Sheets (±10 menit, sekali saja)

1. Buat Google Sheet baru dengan nama **"Leads Links BNET Academy"**.
2. Di Sheet: **Extensions → Apps Script**. Hapus isi `Code.gs`, tempel isi file `Code.gs` dari folder ini, **Save**.
3. Klik **Deploy → New deployment** → ikon gear → **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Klik **Deploy**, izinkan akses (Advanced → Go to ... → Allow).
4. Copy **Web app URL** (berakhiran `/exec`).
5. Buka `form/form.js`, ganti `GANTI-URL-WEB-APP` dengan URL tadi, commit & push.
6. Tes: isi salah satu form di web. Tab baru muncul sendiri di Sheet: `Daftar Jadi Sekolah Partner`, `Buka Kelas Industri di Sekolah`, dan `Daftar Jadi Tutor Expert`.

## Halaman admin (/admin) untuk kelola leads
1. Apps Script → ikon gear **Setelan project** → bawah: **Properti skrip** → **Tambahkan properti skrip**.
   - Properti: `ADMIN_PASSWORD`
   - Nilai: password admin pilihan kamu → **Simpan**.
   (Password cuma disimpan di sini, jangan ditulis di file GitHub.)
2. Tempel isi `Code.gs` terbaru, **Save**, lalu **Terapkan → Kelola deployment → pensil → Versi: Versi baru → Terapkan**.
3. Buka `https://DOMAIN/admin`, masukkan password. Bisa: lihat leads per tab, cari, filter status, ubah status & catatan, chat WA, hapus, unduh CSV.

Catatan:
- Kalau `Code.gs` diubah, deploy ulang lewat **Deploy → Manage deployments → Edit → Version: New version** supaya URL tetap sama.
- Mengubah pertanyaan cukup di bagian `window.FORM` tiap halaman `form/*.html`. Label baru otomatis jadi kolom baru.
- Notifikasi email: penerima diatur di baris `EMAIL_NOTIF` paling atas `Code.gs`. Setelah tempel & deploy versi baru, Google minta izin **"Send email as you"**, klik Izinkan. Email dikirim dari akun Google pemilik script (batas akun Gmail biasa ±100 email/hari).
