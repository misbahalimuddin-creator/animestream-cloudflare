# Pembaruan AnimeStream v1.14.0

1. Ekstrak ZIP; file proyek ada langsung di root ZIP.
2. Buka repository GitHub yang sama.
3. Masuk ke folder permanen `app/` yang telah dijadikan Root directory Cloudflare.
4. Unggah seluruh isi ZIP ke dalam `app/` dan timpa file dengan path yang sama.
5. Pastikan folder `migrations/` ikut terunggah, terutama `0011_background_sync_jobs.sql`. Jangan menghapus migration sebelumnya.
6. Commit ke branch `main`. Workers Builds akan deploy otomatis.

Pertahankan Cloudflare Root directory `app`, Build command `npm install`, Deploy command `npm run deploy`, Worker yang sama, D1 yang sama, dan semua Secret Production. Tidak perlu membuat repository, Worker, atau database baru.
