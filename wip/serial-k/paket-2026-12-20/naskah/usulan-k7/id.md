---
title: Peninjau Pull Request dan Pencegah Bocor Rahasia Otomatis di GitHub Actions
lead: Pasang peninjau pull request di GitHub Actions yang menjalankan filter statis lebih dulu, memakai izin minimal, dan meminta AI hanya meninjau diff kecil serta kebocoran rahasia.
heroAlt: Laptop koral menampilkan dua kolom blok kode, robot kecil dengan kaca pembesar memeriksa kumbang koral di kartu kode, dan kunci koral aman di dalam kubah kaca.
ctaKicker: // Ringkasan
ctaTitle: Ingin versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
nextTitle: Lanjut ke K8
nextText: Berikutnya: triase ulasan pelanggan dengan Batch API.
nextBtn: Baca K8
nextHref: slug:usulan-k8
---

:::quick
## Ringkasan cepat

1. Jalankan pemindai rahasia (gitleaks) dan filter statis lebih dulu. Panggil AI hanya untuk diff kecil.
2. Beri workflow izin minimal, dan jangan memakai pull_request_target untuk meninjau kode dari fork.
3. Pakai perintah gitleaks git (bukan detect atau protect), dan fetch-depth 0 agar riwayat ikut dipindai.
:::

Pull request sering membawa dua masalah: bug kecil dan rahasia yang tak sengaja ikut ter-commit. Peninjau otomatis bisa menangkap keduanya sebelum digabung. Semua versi dan opsi di bawah dicek pada 20 Des 2026 dan cepat berubah, jadi cek README tiap aksi sebelum memasang.

## Urutan: filter statis, lalu pemindai rahasia, lalu AI {#s1}

1. **Filter statis** (linter, uji) berjalan lebih dulu karena gratis dan deterministik.
2. **Pemindai rahasia** memeriksa riwayat commit.
3. **AI** hanya meninjau diff yang kecil, bukan seluruh repositori.

Untuk gitleaks, perintah CLI sekarang gitleaks git dan gitleaks dir. Perintah detect dan protect sudah deprecated sejak v8.19.0 (rilis terbaru yang dicek: v8.30.1, 21 Mar 2026).

![Tiga stasiun di jalur kaca: komputer kode berlabel Static checks, kubah kaca berisi kunci koral berlabel Secret scan, dan robot kecil dengan kaca pembesar berlabel AI review, dengan panah emas ke kanan.](resep7-2.webp)

## Contoh workflow dan opsinya {#s2}

Contoh di bawah mengikuti README gitleaks-action (dicek 20 Des 2026). README memakai actions/checkout@v6 dan gitleaks/gitleaks-action@v3 (rilis v3.0.0, 30 Mei 2026, Node 24). Versi checkout terbaru yang dicek adalah v7.0.1 (20 Jul 2026), jadi pakai @v7 kecuali kamu mengikuti contoh README.

```yaml
name: secret-scan
on: [pull_request]
permissions:
  contents: read
jobs:
  gitleaks:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
        with:
          fetch-depth: 0
      - uses: gitleaks/gitleaks-action@v3
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          GITLEAKS_ENABLE_COMMENTS: false
          GITLEAKS_LICENSE: ${{ secrets.GITLEAKS_LICENSE }}
```

- **fetch-depth: 0:** fetch bawaan checkout hanya 1 commit, jadi riwayat tidak terpindai tanpa opsi ini.
- **GITLEAKS_LICENSE:** wajib untuk akun organisasi, tidak untuk akun pribadi.
- **permissions:** mulai dari contents: read agar token tetap hanya-baca. Ini saran penulis, bukan dari README gitleaks-action. Karena gitleaks-action secara bawaan memakai GITHUB_TOKEN untuk menulis komentar PR (GITLEAKS_ENABLE_COMMENTS bawaannya true), contoh ini menyetelnya ke false agar tetap hanya-baca; temuan dibaca lewat log job. Bila kamu ingin komentar otomatis di PR, aktifkan kembali dan tambahkan pull-requests: write.

![Kartu berkas berlabel Workflow file berisi baris kode, dan satu kunci emas kecil di dalam kubah kaca, dengan papan berlabel Read-only token.](resep7-3.webp)

## Hati-hati dengan pull request dari fork {#s3}

Checkout v7.0.1 menolak checkout kode PR dari fork secara bawaan pada pemicu pull_request_target dan workflow_run, kecuali kamu menyetel allow-unsafe-pr-checkout: true. Jangan menyalakannya untuk meninjau kode fork. Jangan memakai pull_request_target untuk meninjau kode dari fork, karena kode asing bisa mengakses rahasia repositorimu.

## Cara memeriksa peninjaumu {#s4}

1. Buka pull request uji berisi kunci palsu dan pastikan pemindai gagal.
2. Pastikan job berjalan dengan izin minimal di tab Actions.
3. Cek bahwa riwayat ikut terpindai (fetch-depth: 0).
4. Pastikan AI hanya menerima diff, bukan berkas rahasia.

![Kartu berlabel Test PR dengan lencana hijau kecil, gerbang kaca dengan kunci koral dan tanda silang, serta papan berlabel Fake key blocked dan Checks pass.](resep7-4.webp)

## Catatan yang mengubah keputusan {#s5}

- Versi aksi berubah cepat. Cek README gitleaks-action dan actions/checkout sebelum memasang.
- Rahasia yang sudah bocor harus diputar (rotate), bukan hanya dihapus dari kode.

## Sumber dan atribusi {#s6}

Dokumentasi resmi (dicek 20 Des 2026).

- [github.com/gitleaks/gitleaks-action: README](https://github.com/gitleaks/gitleaks-action)
- [github.com/actions/checkout](https://github.com/actions/checkout)
- [github.com/gitleaks/gitleaks](https://github.com/gitleaks/gitleaks)
- [GitHub Actions: Workflow syntax (permissions)](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax)

## Tanya jawab {#faq}

:::faq
? Perintah gitleaks mana yang dipakai sekarang?
Pakai gitleaks git untuk memindai riwayat dan gitleaks dir untuk direktori. Perintah detect dan protect sudah deprecated sejak v8.19.0. Cek halaman rilis gitleaks untuk versi terbaru sebelum memasang di workflow.
? Mengapa fetch-depth perlu 0?
Checkout bawaan hanya mengambil 1 commit. Dengan fetch-depth 0, seluruh riwayat diambil sehingga gitleaks bisa memindai rahasia yang pernah ter-commit, bukan hanya versi terakhir.
? Apakah GITLEAKS_LICENSE wajib?
Wajib untuk akun organisasi, dan tidak diperlukan untuk akun pribadi, menurut README gitleaks-action (dicek 20 Des 2026). Simpan sebagai secret repositori, jangan ditulis langsung di berkas workflow.
? Apakah aman meninjau PR dari fork dengan pull_request_target?
Sebaiknya tidak. Pemicu itu berjalan dengan akses ke rahasia repositori, sehingga kode asing bisa menyalahgunakannya. Checkout v7.0.1 sudah menolak checkout kode PR fork secara bawaan pada pemicu itu.
:::
