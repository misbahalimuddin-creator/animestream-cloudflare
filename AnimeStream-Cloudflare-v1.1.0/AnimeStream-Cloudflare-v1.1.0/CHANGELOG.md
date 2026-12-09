# Changelog

## v1.1.0

- Mengganti arsitektur PHP/MySQL dengan Cloudflare Workers dan D1.
- Menambahkan Cloudflare Static Assets untuk frontend HTML/CSS/JavaScript.
- Mengintegrasikan endpoint WordPress Sync R2 Cloud Drive v3.16 memakai POST + Bearer API Key.
- Menambahkan Cron Trigger 10 menit dan endpoint sinkronisasi manual.
- Menyimpan video dan batch berdasarkan ID R2 agar sinkronisasi bersifat upsert dan tidak menggandakan episode.
- Menambahkan parser episode dan normalisasi penanda season.
- Menambahkan antrean metadata MAL/Jikan dengan fallback AniList.
- Menambahkan Admin Dashboard yang dilindungi Worker Secret.
- Mengubah tampilan untuk mengikuti layout referensi AnimeStream.
