# Pembaruan AnimeStream v1.19

Upload seluruh isi ZIP ke folder permanen `app` pada repository GitHub yang sudah terhubung ke Cloudflare. Jangan membuat folder berdasarkan nomor versi.

Cloudflare tetap menggunakan Root directory `app`, Build command `npm install`, Deploy command `npm run deploy`, dan branch `main`. Pertahankan seluruh Secret serta konfigurasi sebelumnya. Tambahkan Secret Production `GOOGLE_TRANSLATE_API_KEY` jika Google Cloud Translation akan digunakan.

Migration baru: `0013_translation_provider_settings.sql`. Migration lama wajib tetap berada dalam folder `migrations`. Database D1 yang sama digunakan; jangan membuat database baru.
