/* =====================================================================
   FORM PENDAFTARAN SEKOLAH ✏️
   Dipakai bersama oleh halaman Sekolah Partner & Kelas Industri.
   Ubah pertanyaan di sini sekali, dua halaman ikut berubah.
   Sumber: dokumen "BNET Academy School Partnership Registration" (22 field, 6 section).
   ===================================================================== */
window.FORM_SEKOLAH = {
  id: "pendaftaran-sekolah",          // cadangan; nama tab asli diatur di tiap halaman (sekolah-partner.html / kelas-industri.html)
  kolomReferral: "Referral ID",       // diisi otomatis dari link unik, mis. .../form/sekolah-partner?ref=CP-001

  formLabel: "BNET Academy",
  formJudul: "School Partnership Registration",
  formSubjudul: "Become Our Industry Learning Partner",
  formDeskripsi: "BNET Academy mengajak Sekolah Menengah Kejuruan (SMK) di seluruh Indonesia untuk berkolaborasi dalam meningkatkan kualitas pendidikan vokasi melalui pembelajaran berbasis industri, pengembangan kompetensi guru dan siswa, serta penyiapan talenta yang siap menghadapi dunia kerja. Lengkapi formulir berikut untuk memulai proses penjajakan kerja sama.",
  catatanAkhir: "Pengisian formulir ini tidak menimbulkan kewajiban finansial maupun merupakan perjanjian kerja sama yang mengikat.",
  tombolKirim: "Submit Registration",

  suksesJudul: "Thank You for Your Interest in BNET Academy!",
  terimaKasih: "Terima kasih telah mendaftarkan sekolah Anda sebagai calon mitra BNET Academy. Tim kami akan menghubungi Anda untuk mendiskusikan kebutuhan sekolah dan peluang kerja sama yang sesuai.",
  suksesPenutup: "Together, let's build the future of vocational education.",

  isian: [
    { tipe: "bagian", no: "01", judul: "School Profile" },
    { nama: "sekolah", label: "Nama sekolah", tipe: "teks", wajib: true, contoh: "SMKN 1 Karawang" },
    { nama: "npsn", label: "NPSN", tipe: "teks", wajib: true, contoh: "8 digit" },
    { nama: "status", label: "Status sekolah", tipe: "pilih-satu", wajib: true, opsi: ["Negeri", "Swasta"] },
    { nama: "provinsi", label: "Provinsi", tipe: "provinsi", wajib: true },
    { nama: "kabkota", label: "Kabupaten/Kota", tipe: "kabkota", dari: "provinsi", wajib: true },
    { nama: "siswa_total", label: "Jumlah total siswa aktif di sekolah", tipe: "angka", wajib: true, contoh: "900" },
    { nama: "konsentrasi", label: "Program/konsentrasi keahlian yang tersedia", tipe: "pilih-banyak", wajib: true,
      opsi: ["TJKT / TKJ / TKJT", "PPLG / RPL"], lainnya: true },

    { tipe: "bagian", no: "02", judul: "Contact Person" },
    { nama: "pic", label: "Nama lengkap PIC", tipe: "teks", wajib: true },
    { nama: "jabatan", label: "Jabatan PIC", tipe: "dropdown", wajib: true, lainnya: true,
      opsi: ["Kepala Sekolah", "Wakil Kepala Sekolah", "Hubungan Industri (Hubin)", "Kepala Program Keahlian", "Guru Produktif", "Pengurus Yayasan"] },
    { nama: "wa", label: "Nomor WhatsApp", tipe: "wa", wajib: true, contoh: "08xxxxxxxxxx" },
    { nama: "email", label: "Email", tipe: "email", wajib: true, contoh: "nama@sekolah.sch.id" },

    { tipe: "bagian", no: "03", judul: "Partnership Interest & Academic Profile" },
    { nama: "program", label: "Program kerja sama yang diminati", tipe: "pilih-banyak", wajib: true,
      opsi: ["BNET Academy School Partner", "Kelas Industri Program", "Belum menentukan, membutuhkan konsultasi"] },
    { nama: "jurusan", label: "Program/konsentrasi keahlian yang akan dikerjasamakan", tipe: "pilih-banyak", wajib: true,
      opsi: ["TJKT / TKJ / TKJT", "PPLG / RPL"], lainnya: true },
    { nama: "siswa_jurusan", label: "Jumlah total siswa aktif pada jurusan yang akan dikerjasamakan", tipe: "angka-per-pilihan", dari: "jurusan" },
    { nama: "guru_jurusan", label: "Jumlah guru produktif pada jurusan yang akan dikerjasamakan", tipe: "angka-per-pilihan", dari: "jurusan" },

    { tipe: "bagian", no: "04", judul: "Existing Industry Partnership" },
    { nama: "punya_mitra", label: "Apakah sekolah sudah memiliki mitra industri?", tipe: "pilih-satu", opsi: ["Ya", "Tidak"] },
    // 17 & 18 selalu tampil (permintaan Bu Zulfah), tidak wajib diisi kalau jawaban 16 "Tidak"
    { nama: "mitra", label: "Nama mitra industri saat ini", tipe: "teks", bantuan: "Isi kalau jawaban di atas Ya." },
    { nama: "program_mitra", label: "Program yang sudah berjalan bersama mitra industri saat ini", tipe: "paragraf", bantuan: "Isi kalau jawaban di atas Ya." },

    { tipe: "bagian", no: "05", judul: "School Development Needs" },
    { nama: "kebutuhan", label: "Apa saja kebutuhan pengembangan sekolah Anda saat ini?", tipe: "pilih-banyak", lainnya: true,
      opsi: ["Pengembangan kompetensi guru", "Pengembangan kompetensi siswa", "Penyelarasan kurikulum dengan industri", "Sertifikasi kompetensi",
             "Pengembangan fasilitas pembelajaran", "Pengembangan Teaching Factory dan unit produksi", "Pengembangan program PKL dan penempatan lulusan"] },

    { tipe: "bagian", no: "06", judul: "Partnership Plan & Referral" },
    { nama: "mulai", label: "Kapan sekolah berencana memulai kerja sama dengan BNET Academy?", tipe: "pilih-satu",
      opsi: ["Semester Genap TA 2026/2027", "Semester Ganjil TA 2027/2028", "Semester Genap TA 2027/2028", "Belum menentukan"] },
    { nama: "sumber", label: "Dari mana Anda mengetahui BNET Academy?", tipe: "pilih-satu", lainnya: true,
      opsi: ["Tim BNET Academy", "Commercial Partner", "Rekomendasi sekolah lain", "Media sosial / Website", "Event / Webinar"] },
    { nama: "setuju", label: "Saya menyatakan bahwa informasi yang diberikan adalah benar dan bersedia dihubungi oleh tim BNET Academy untuk keperluan konsultasi dan tindak lanjut rencana kerja sama.", tipe: "setuju", wajib: true },
  ],
};
