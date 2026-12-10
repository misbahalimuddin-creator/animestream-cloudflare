# Changelog

## 1.7.0
- Menambahkan Anime News Network (ANN) Encyclopedia XML sebagai sumber metadata ketujuh.
- Menambahkan parser XML ANN untuk poster, sinopsis, genre, rating, tahun, dan ID ensiklopedia; nama utama dapat diambil dari atribut atau info Main title, dan URL poster relatif dinormalisasi ke CDN ANN.
- Menambahkan cache respons ANN di D1 agar pencarian tidak diulang terus-menerus.
- Menambahkan kolom ann_id dan tautan balik ke entri ANN pada detail series.
- Menambahkan CDN ANN ke image proxy dan riwayat pengujian provider.
- Memperbaiki helper metadataSearchVariants yang sebelumnya belum didefinisikan dan dapat menghentikan pencarian metadata.
- Menambahkan toggle, prioritas, tes tujuh provider, validasi gambar, dan riwayat kestabilan.

## 1.6.0
- Menambahkan Tenrai sebagai sumber metadata MAL-kompatibel yang terpisah dari Jikan.
- Mengganti provider `mal` menjadi MyAnimeList Official API menggunakan Secret `MAL_CLIENT_ID`.
- Menyediakan Jikan self-hosted opsional melalui variable `JIKAN_API_BASE_URL`; Jikan public tidak lagi dipakai karena telah dihentikan pada 1 Oktober 2026.
- Dashboard kini dapat menguji enam sumber: Kitsu, Tenrai, TMDB, MyAnimeList Official, AniList, dan Jikan self-hosted.
- Menambahkan toggle aktif/nonaktif dan prioritas enam sumber.
- Menampilkan kebutuhan kredensial dan URL khusus setiap provider.
- Menghormati `Retry-After` dengan fallback aman serta memperbaiki pengukuran total latensi pencarian.
- Memisahkan riwayat pengujian Jikan public lama dari hasil MyAnimeList Official.

## 1.5.0
- Menambahkan provider metadata Kitsu dan TMDB.
- Mempertahankan MAL/Jikan dan AniList sebagai dua provider tambahan.
- Menambahkan pengurutan prioritas dan toggle aktif/nonaktif untuk masing-masing dari empat provider.
- Menambahkan pengujian empat provider secara terpisah dari dashboard admin.
- Pengujian menampilkan HTTP status, latensi API, data poster, dan validitas CDN gambar.
- Menambahkan riwayat 20 uji terakhir per provider serta rasio stabil berdasarkan poster yang berhasil diakses.
- Memperluas image proxy secara terbatas untuk CDN Kitsu dan TMDB.
- Menambahkan `kitsu_id`, `tmdb_id`, dan migration D1 0005.
- Menambahkan atribut sumber TMDB pada footer dan dokumentasi batas penggunaan komersial.

## 1.4.0
- Login admin username/password dengan cookie sesi HttpOnly.
- Pengaturan logo dan nama website.
- Diagnostik metadata dan proxy gambar.
- Progres sinkronisasi realtime.
