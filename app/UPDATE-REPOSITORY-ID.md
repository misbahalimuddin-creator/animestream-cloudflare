# Panduan Singkat Repository Permanen AnimeStream

## Sekali saja: pindahkan proyek ke root repository
- Gunakan repository yang sama: `misbahalimuddin-creator/animestream-cloudflare`.
- Unggah isi ZIP v1.12.0 langsung ke root repository, bukan folder pembungkus versi.
- Pastikan `package.json` dan `wrangler.toml` langsung terlihat di halaman depan repository.
- Commit ke branch `main`.
- Ubah Cloudflare Workers Builds → Root directory menjadi kosong.
- Build command: `npm install`.
- Deploy command: `npm run deploy`.
- Pertahankan Worker `animestream-cloudflare`, D1 lama, dan seluruh Secret Production.

## Setiap pembaruan berikutnya
- Unduh ZIP versi baru.
- Unggah semua isi ZIP ke root repository yang sama.
- Commit ke `main`.
- Cloudflare otomatis deploy.
- Tidak membuat repository, Worker, database, atau koneksi GitHub baru.

## Jangan dilakukan
- Jangan menaruh file baru di folder `AnimeStream-Cloudflare-vX.Y.Z`.
- Jangan mengubah Root directory setelah migrasi root berhasil.
- Jangan menjalankan `npm run db:create` saat update rutin.
- Jangan menghapus Secret di Cloudflare.
- Jangan menghapus file migration lama yang sudah diterapkan.
