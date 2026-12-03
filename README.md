# links.bnet.acad.id

Link-in-bio BNET Academy

Alternatif Linktree, 1 halaman statis di Vercel. Semua data di **contoh/dummy**, tanda `[ISI]` wajib diganti.

## Cara revisi (90% revisi cukup di sini)
Buka `index.html`, cari blok **`BAGIAN YANG BOLEH DIUBAH`** di atas:
- `judul`, `tagline`: teks di bawah logo
- `video`: ganti file `video.mp4` + `video-poster.jpg` (MP4 H.264, kompres ±2–3 MB)
- `links`: tambah/hapus/urutkan tombol. Ikon tersedia: `wa`, `web`, `ig`, `linkedin`, `komunitas`, `sekolah`, `kelas`, `tutor`
- `utama: true`: tombol jadi oranye (tombol utama)
- Rasio video: ganti `--rasio-video` di CSS (`4 / 5`, `9 / 16`, atau `16 / 9`)

Gaya (warna, font Plus Jakarta Sans + Fraunces, tombol pill) disamakan dengan website BNET Academy yang sedang dikembangkan. Warna ada di `:root`. Gambar pratinjau share: `og-image.jpg` (1200x630).

## Feed Instagram otomatis
`feed.json` + folder `ig/` sekarang isinya contoh. Setelah diatur, GitHub Actions mengisinya sendiri tiap 3 jam.

Setup sekali:
1. Akun IG @bnet.academy harus **Business/Creator** (Pengaturan IG → Jenis akun).
2. Buat app di developers.facebook.com → produk **Instagram** → "API setup with Instagram login" → tambahkan akun @bnet.academy → **Generate token**.
3. Di repo GitHub → Settings → Secrets and variables → Actions, tambah:
   - `IG_TOKEN` = token dari langkah 2
   - `GH_PAT` = Personal Access Token GitHub (fine-grained, repo ini, izin **Secrets: Read and write**), dipakai untuk menyimpan token yang diperpanjang tiap Senin
   (Kalau token diawali `EAA` = token system-user yang tidak kedaluwarsa, `GH_PAT` tidak wajib.)
4. Tab **Actions** → "Update feed Instagram" → **Run workflow** untuk tes pertama.

Kalau feed gagal dimuat, bagian feed otomatis disembunyikan (tombol link tetap jalan).

## Form pendaftaran (simpan ke Google Sheets)
Halaman: `form/sekolah-partner`, `form/kelas-industri`, `form/tutor-expert`. Pertanyaan form sekolah (dipakai Sekolah Partner & Kelas Industri) ada di `form/form-sekolah.js`; pertanyaan Tutor di `form/tutor-expert.html`. Link referral: tambahkan `?ref=KODE` di belakang link form, kodenya masuk kolom Referral ID. Pasang penyimpan Sheets (nama file Sheet: **Leads Links BNET Academy**): `form/apps-script/CARA-PASANG.md`.

Halaman admin leads: `/admin` (password diatur di Properti skrip Apps Script, lihat CARA-PASANG.md).

## Hitung klik
Daftar gratis di umami.is, lalu buka komentar script Umami di `<head>` dan isi ID-nya. Setiap tombol sudah diberi nama event.

## Deploy
Push ke GitHub → Import di Vercel (Framework: Other, tanpa build). Ganti `GANTI-DOMAIN` di meta `og:` dengan domain final.
