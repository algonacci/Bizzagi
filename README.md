# Bizzagi

Source code situs [bizzagi.com](https://bizzagi.com), dibangun dengan Astro 7 (static) dan Tailwind 4.

## Menjalankan

Butuh Node.js 22.23.4 atau lebih baru.

```sh
npm ci
npm run dev      # server lokal di http://localhost:4321
npm run check    # astro check (TypeScript strict)
npm run build    # hasil ke dist/
npm run preview  # menyajikan dist/
```

HTML hasil build tidak di-commit.

## Hosting

bizzagi.com disajikan Cloudflare Workers Static Assets (Worker `bizzagi`, lihat `wrangler.jsonc`). Merge ke `main` belum memicu deploy; situs berubah setelah perintah ini dijalankan.

```sh
npm run deploy   # astro build, lalu wrangler deploy
```

Tidak ada skrip Worker, cron, D1, KV, atau R2: permintaan ke aset statis gratis dan tidak dihitung ke batas 100.000 permintaan per hari. Alamat `workers.dev` diberi `X-Robots-Tag: noindex` lewat `public/_headers`.

## Struktur

- `src/pages/` halaman: beranda ID/EN, katalog `services`, `terms`, blog, `sitemap.xml`.
- `data/services.json` (ID) dan `data/services.en.json` (EN) sumber katalog layanan.
- `blog-src/*.md` sumber artikel blog.
- `public/` file yang disajikan apa adanya (`/assets/img/...`, `robots.txt`, `llms.txt`, file verifikasi Google, `forms/`).

## Menambah layanan

1. Tambah satu objek di array `services` pada `data/services.json` dan objek dengan `sku` dan `slug` yang sama, di posisi yang sama, di `data/services.en.json` (harga `priceIdr` di ID, `priceUsd` di EN).
2. `category` harus salah satu `id` di `categories`.
3. `npm run build`. Build gagal bila field wajib kosong, kategori tidak dikenal, SKU/slug ganda, atau urutan SKU/slug kedua katalog berbeda (`validateCatalogs` di `src/lib/catalog.ts`).

Halaman `/services/<slug>`, `/en/services/<slug>`, `/terms/<slug>`, `/en/terms/<slug>` dan entri sitemap dibuat otomatis.

## Menambah artikel

Buat `blog-src/<slug>.md`:

```md
---
title: Judul Artikel
description: Ringkasan maksimal 155 karakter.
date: 2026-12-20
keyword: kata kunci utama
---
Isi artikel dalam Markdown. Jangan pakai `# H1`; judul diambil dari `title`.
```

Field opsional: `updated`, `cover`, `cover_alt`, `cover_author`, `cover_author_url`, `cover_source_url`, `cover_query`. `node scripts/blog-cover.mjs` mengisi field cover dari Unsplash untuk artikel yang punya `cover_query`.

Saat build, artikel otomatis jadi halaman `/blog/<slug>`, muncul di `/blog`, dan masuk `sitemap.xml`. Build gagal bila frontmatter tidak valid (misalnya `title` + " | Bizzagi" lebih dari 60 karakter).
