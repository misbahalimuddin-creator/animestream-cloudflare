# Pembaruan AnimeStream v1.13.0

1. Ekstrak ZIP ini. File di dalamnya adalah isi proyek, tanpa folder pembungkus versi.
2. Buka repository GitHub yang sama.
3. Masuk ke folder permanen `app/` (atau nama folder yang sebelumnya sudah dijadikan Root directory).
4. Unggah seluruh isi ZIP ke folder itu dan ganti file yang memiliki path sama.
5. Commit ke branch `main`.
6. Workers Builds akan deploy otomatis.

Jangan membuat folder bernama `AnimeStream-Cloudflare-v1.13.0`. Jangan mengubah Root directory yang sudah bekerja.

Perubahan database memakai migration `0010_synopsis_translation.sql`. Jangan menghapus migration terdahulu.
