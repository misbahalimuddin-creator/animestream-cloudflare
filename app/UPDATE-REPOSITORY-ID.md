# Pembaruan AnimeStream v1.15.0

Unggah seluruh isi ZIP ke direktori proyek permanen di repository yang sama. Jika Root directory Cloudflare ditetapkan ke `app`, letakkan `package.json`, `wrangler.toml`, folder `worker`, `public`, dan `migrations` langsung di dalam `app`. Jangan menambahkan folder berdasarkan nomor versi.

Setelah commit ke branch `main`, Cloudflare Workers Builds akan menjalankan `npm install` dan `npm run deploy`. Pertahankan Database ID, Worker name, dan Secrets yang telah dipasang.
