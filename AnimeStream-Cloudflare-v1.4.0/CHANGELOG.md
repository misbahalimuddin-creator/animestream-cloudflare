# Changelog AnimeStream AutoSite

## v1.4.0
- Mengubah dashboard admin menjadi login username/password melalui Worker Secrets, dengan cookie sesi HttpOnly, Secure, SameSite=Strict, masa berlaku 12 jam, dan tombol logout. Bearer ADMIN_TOKEN tetap didukung untuk kompatibilitas lama.
- Menambahkan pengaturan teks logo header/footer dan URL logo gambar dari dashboard admin.
- Menambahkan progres sinkronisasi realtime melalui response streaming/SSE untuk tahap fetch R2, normalisasi, penyimpanan series/season/episode/batch, metadata, dan hasil akhir. Progres juga disimpan di sync_runs.
- Menambahkan heartbeat streaming agar koneksi tetap hidup saat API eksternal sedang diproses.
- Memperbaiki pencarian artwork: menghapus header User-Agent buatan pada request Jikan, mengikuti Retry-After API, memperluas fallback field URL poster, dan sedikit melonggarkan ambang pencocokan judul.
- Mengutamakan proxy Worker untuk CDN MAL/AniList, mencoba URL langsung jika proxy gagal, menambahkan Referer yang sesuai, dan memvalidasi host akhir setelah redirect.
- Menambahkan pemeriksaan akses CDN pada fitur Tes Metadata sehingga admin dapat membedakan metadata tidak ditemukan, URL poster tidak ada, dan CDN tidak dapat diakses.
- Menampilkan hasil tes metadata per provider, URL proxy, status HTTP CDN, dan error provider.
- Migration 0004 menambah kolom progres sync, pengaturan branding, serta mengantre ulang series lama yang belum memiliki poster.

## v1.3.0
- Menggabungkan anime lintas season menjadi satu halaman series. Episode disimpan dengan label season di dalam series yang sama.
- Mengonsolidasikan record lama yang terpisah karena judul Season 2/S2/2nd Season jika ada seri kanonis yang cocok.
- MAL/Jikan dan AniList dicari keduanya dan digabungkan per bidang.
- Admin dashboard dengan menu Dashboard, Sinkronisasi, Kelola Series, Metadata & Media, Pengaturan, dan Riwayat Aktivitas.

## v1.2.0
- Perbaikan batas SQL parameters dan batch D1.

## v1.1.0
- Versi awal Cloudflare Workers + D1 + R2 WordPress Sync.
