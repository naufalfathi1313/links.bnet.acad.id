// Ambil postingan terbaru @bnet.academy lewat Instagram API, simpan ke feed.json + folder ig/.
// Dijalankan otomatis oleh GitHub Actions (.github/workflows/feed-ig.yml).
// Butuh env IG_TOKEN (token akses Instagram, akun Business/Creator).
import { writeFile, mkdir, readdir, unlink } from 'node:fs/promises';

// sharp = pengecil gambar (dipasang di workflow). Kalau tidak ada, gambar disimpan ukuran asli.
const sharp = await import('sharp').then(m => m.default).catch(() => null);

const TOKEN = process.env.IG_TOKEN;
const JUMLAH = 8;
if (!TOKEN) throw new Error('IG_TOKEN belum diisi di GitHub Secrets');

const fields = 'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp';
// Token "IGA..." (Instagram Login) pakai graph.instagram.com/me.
// Token "EAA..." (Facebook Login / system user, tidak kedaluwarsa) pakai graph.facebook.com + ID akun IG.
const IG_USER_ID = process.env.IG_USER_ID || '17841457934057344';   // ID @bnet.academy
const url = TOKEN.startsWith('EAA')
  ? `https://graph.facebook.com/v21.0/${IG_USER_ID}/media`
  : `https://graph.instagram.com/me/media`;
const res = await fetch(`${url}?fields=${fields}&limit=${JUMLAH}&access_token=${TOKEN}`);
const data = await res.json();
if (!res.ok) throw new Error('Instagram API error: ' + JSON.stringify(data.error || data));

await mkdir('ig', { recursive: true });
const items = [];
for (const p of data.data) {
  // Link gambar dari IG kedaluwarsa, jadi gambarnya diunduh dan disimpan sendiri.
  const src = p.media_type === 'VIDEO' ? p.thumbnail_url : p.media_url;
  if (!src) continue;
  const file = `ig/${p.id}.jpg`;
  const img = await fetch(src);
  if (!img.ok) continue;
  // Gambar dikecilkan (lebar 480px, JPG kualitas 72) supaya halaman ringan, ±30–50 KB per gambar.
  let buf = Buffer.from(await img.arrayBuffer());
  if (sharp) buf = await sharp(buf).resize({ width: 480, withoutEnlargement: true }).jpeg({ quality: 72, mozjpeg: true }).toBuffer();
  await writeFile(file, buf);
  items.push({
    id: p.id,
    type: p.media_type,
    caption: (p.caption || '').split('\n')[0].slice(0, 200),
    image: file,
    link: p.permalink,
    date: p.timestamp,
  });
}

// Hapus gambar lama yang sudah tidak tampil.
const dipakai = new Set(items.map(i => i.image.slice(3)));
for (const f of await readdir('ig')) if (!dipakai.has(f)) await unlink(`ig/${f}`);

await writeFile('feed.json', JSON.stringify({ updated: new Date().toISOString(), items }, null, 2) + '\n');
console.log(`feed.json diperbarui: ${items.length} postingan`);
