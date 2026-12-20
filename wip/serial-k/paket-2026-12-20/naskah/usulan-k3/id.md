---
title: Asisten FAQ Usaha Kecil di Telegram dengan Batas Biaya Ketat dan Jawaban Terikat FAQ
lead: Bot Telegram FAQ untuk usaha kecil yang menjawab hanya dari satu berkas FAQ, meneruskan ke admin bila tidak tahu, dan berhenti otomatis saat batas biaya tercapai.
heroAlt: Miniatur toko berkanopi koral, ponsel koral dengan gelembung percakapan, pesawat kertas, dan robot kecil memegang tanda tanya di dalam kubah kaca.
ctaKicker: // Ringkasan
ctaTitle: Ingin versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
nextTitle: Lanjut ke K4
nextText: Berikutnya: pemantau kesehatan VPS yang merangkum log error ke Telegram.
nextBtn: Baca K4
nextHref: slug:usulan-k4
---

:::quick
## Ringkasan cepat

1. Bot hanya boleh menjawab dari satu berkas FAQ. Bila jawabannya tidak ada di sana, ia meneruskan pertanyaan ke admin.
2. Pasang dua rem biaya: batas harian di kode (plus batas laju per pengguna) dan batas belanja di dasbor penyedia.
3. Uji dengan pertanyaan yang jawabannya tidak ada di FAQ, karena di situlah halusinasi muncul.
:::

Pelanggan menanyakan hal yang sama berulang: jam buka, ongkos kirim, cara pembayaran. Bot FAQ bisa menjawabnya, tetapi hanya aman bila ia tidak dibiarkan mengarang. Artikel ini membahas batasan jawaban dan batas biaya. Detail biaya dan nama model cepat berubah, jadi cek halaman resmi penyedia yang kamu pakai.

## Aturan jawaban: hanya dari FAQ {#s1}

Simpan semua jawaban resmi di satu berkas teks, sebaiknya diberi nomor butir (seperti FAQ-01, FAQ-02) agar mudah dilacak saat memeriksa jawaban bot. Tiap permintaan, kirim isi berkas itu bersama pertanyaan pelanggan dengan aturan tetap:

- Jawab hanya dari isi FAQ yang diberikan.
- Bila jawabannya tidak ada, balas persis: "Saya belum punya jawabannya, pertanyaanmu saya teruskan ke admin."
- Jangan menjanjikan harga, stok, atau jadwal yang tidak tertulis di FAQ.

![Alur chat pelanggan: kartu kaca Customer Chat lewat gerbang User Rate Limit dan Daily USD Cap menuju berkas Single FAQ File, dihubungkan pipa kaca koral.](resep3-2.webp)

## Meneruskan ke admin dan membatasi biaya {#s2}

Saat bot tidak tahu, kirim pesan ke admin lewat Telegram berisi pertanyaan dan nama pengirim, lalu balas pelanggan bahwa admin akan menjawab.

Untuk biaya, pakai dua rem:

1. **Batas di kode.** Hitung jumlah permintaan atau perkiraan biaya per hari, lalu hentikan pemanggilan model saat batas tercapai dan balas dengan pesan tetap. Batas harian ini bisa dinyatakan dalam USD, sesuai satuan tagihan penyedia.
   Tambahkan juga batas laju per pengguna (rate limit) di kode agar satu pengirim yang mengirim pesan bertubi-tubi tidak menghabiskan batas biaya harian milik seluruh toko.
2. **Batas di dasbor penyedia.** Pasang batas belanja bulanan di akun penyedia sebagai cadangan. Langkahnya dibahas di [G2](slug:track-ai-usage-and-set-spending-caps).

![Dua papan di podium krem: papan kaca FAQ-04 Match meloloskan kartu jawaban, sedangkan papan koral No Match -> Admin mengarahkan pertanyaan ke ikon manusia.](resep3-3.webp)

## Cara memeriksa botmu {#s3}

1. Tanyakan hal yang ada di FAQ dan pastikan jawabannya sesuai.
2. Tanyakan hal yang tidak ada di FAQ dan pastikan bot meneruskan ke admin, bukan menebak.
3. Turunkan batas harian jadi kecil, kirim beberapa pesan, lalu pastikan bot berhenti dan membalas pesan tetap.
4. Pastikan token Telegram tersimpan di variabel lingkungan.

## Catatan yang mengubah keputusan {#s4}

- Jangan masukkan data pribadi pelanggan ke berkas FAQ.
- Bila pertanyaan menyangkut pembayaran, keluhan serius, atau hal hukum, teruskan ke manusia.

## Tanya jawab {#faq}

:::faq
? Bagaimana mencegah bot mengarang jawaban?
Batasi jawaban pada isi satu berkas FAQ yang kamu kirim di setiap permintaan, dan beri aturan tegas untuk meneruskan ke admin bila jawabannya tidak ada. Lalu uji dengan pertanyaan di luar FAQ untuk memastikan bot tidak menebak.
? Apa yang terjadi saat batas biaya tercapai?
Bot berhenti memanggil model dan membalas pesan tetap, misalnya bahwa admin akan menjawab nanti. Pasang juga batas belanja di dasbor penyedia sebagai cadangan, supaya tagihan tetap terkendali bila kode batas gagal.
? Apakah semua pertanyaan harus dijawab bot?
Tidak. Pertanyaan tentang pembayaran, keluhan serius, atau hal hukum sebaiknya diteruskan ke manusia. Bot cocok untuk pertanyaan berulang yang jawabannya sudah tertulis jelas di FAQ.
? Seberapa besar berkas FAQ yang cocok?
Mulai dari berkas pendek berisi pertanyaan dan jawaban yang paling sering muncul. Berkas yang kecil lebih murah dikirim pada tiap permintaan dan lebih mudah dijaga. Tambah isi hanya bila ada pertanyaan baru yang sering datang.
:::
