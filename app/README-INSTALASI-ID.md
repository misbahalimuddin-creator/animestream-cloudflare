# AnimeStream AutoSite v1.14.0

## Fitur background synchronization
- Sinkronisasi manual masuk ke antrean persisten di Cloudflare D1.
- Cloudflare Cron Trigger berjalan setiap menit dan mengambil pekerjaan antrean.
- Sinkronisasi otomatis tetap dibuat setiap 10 menit (UTC), jika diaktifkan di Pengaturan.
- Progres, tahap, jumlah item, heartbeat, dan log disimpan di D1. Menutup browser tidak menghentikan pekerjaan.
- Dashboard monitor: `/admin/background`.
- Pekerjaan dapat dibatalkan dan pekerjaan gagal/dibatalkan dapat diulang.
- Hanya satu pekerjaan sinkronisasi aktif pada satu waktu untuk mencegah benturan penulisan.
- Event log lama dibersihkan bertahap setelah 60 hari, maksimal 1.000 event per pemicu Cron; riwayat ringkas `sync_runs` tetap disimpan.

## Pembaruan pada repository permanen
ZIP berisi isi proyek tanpa folder pembungkus versi. Untuk repository permanen, unggah semua isi ZIP ke folder aplikasi `app/`. Root directory Cloudflare tetap `app`. Jangan membuat folder berdasarkan nomor versi.

## Workers Builds
| Pengaturan | Nilai |
|---|---|
| Branch | `main` |
| Root directory | `app` |
| Build command | `npm install` |
| Deploy command | `npm run deploy` |

## Cron Trigger
`wrangler.toml` menetapkan `* * * * *` agar antrean diperiksa setiap menit. Worker hanya membuat sinkronisasi otomatis pada menit UTC yang habis dibagi 10. Pekerjaan manual diproses pada pemicu berikutnya, biasanya dalam waktu sekitar satu menit setelah Cron Trigger aktif. Perubahan Cron dapat membutuhkan beberapa menit untuk tersebar di jaringan Cloudflare.

Cloudflare menjelaskan bahwa scheduled invocation memiliki batas wall time 15 menit. Pekerjaan yang tidak mengirim heartbeat lebih dari 20 menit akan ditandai gagal agar dapat diperiksa dan diulang. Untuk proses yang secara konsisten membutuhkan durasi lebih panjang dari batas scheduled invocation, gunakan Cloudflare Workflows sebagai tahap arsitektur berikutnya.

## Database
Migration baru: `0011_background_sync_jobs.sql`. Migration menambahkan kolom antrean/heartbeat pada `sync_runs` dan tabel `sync_job_events`. Tidak perlu membuat database D1 baru. `npm run deploy` menjalankan seluruh migration remote sebelum `wrangler deploy`.

## Secrets dan variabel
Pertahankan Secret yang sudah ada: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`, `R2_SYNC_API_KEY`, serta Secret provider metadata yang digunakan. Tidak ada Secret baru untuk antrean background.

## Penggunaan
1. Admin → Sinkronisasi → `Sinkronkan Sekarang` untuk membuat pekerjaan background.
2. Admin → Pekerjaan Background untuk melihat status, progres, log, membatalkan, atau mengulang pekerjaan.
3. Browser boleh ditutup setelah status job masuk antrean; pemrosesan berjalan melalui Cron Worker.

## Batasan
- Dashboard mengambil pembaruan status setiap 2,5 detik saat ada pekerjaan aktif.
- Cron Trigger berjalan berdasarkan waktu UTC.
- Satu job diproses pada satu waktu.
- Scheduled invocation memiliki batas maksimum 15 menit. Jika proses gagal atau dihentikan, status tersimpan dan tersedia untuk retry.
- Pastikan Worker telah selesai deploy dan Cron Trigger sudah aktif sebelum menguji antrean.
