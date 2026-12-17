---
title: VPS Kecil untuk Bot Telegram: Spesifikasi Minimum
lead: Spesifikasi minimum VPS untuk bot Telegram AI yang stabil 24/7: cek syarat RAM Ubuntu 24.04, bedakan polling vs webhook, aturan port HTTPS, dan swap aman.
heroAlt: Ilustrasi porselen server mini dengan pesawat kertas kaca di atasnya, dua kartu RAM, dan perisai bergembok di depan gerbang port.
ctaKicker: // Ringkasan
ctaTitle: Ingin versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
nextTitle: Lanjut ke F7
nextText: Setelah bot punya rumah, lanjut ke F7: Model Terbaru dan Kapan Layak Pindah.
nextBtn: Baca F7
nextHref: slug:latest-models-and-when-to-switch
---

:::quick
## Ringkasan cepat

1. Ubuntu Server 24.04 menyebut RAM minimum 1 GB untuk cloud image. Paket 512 MB sering kehabisan memori saat `apt upgrade` atau `npm install`.
2. Mulai dengan long polling (`getUpdates`) bila belum punya domain. Webhook butuh HTTPS dan hanya boleh di port 443, 80, 88, atau 8443.
3. Batas praktis yang sehat untuk satu bot: 1 vCPU, 1 GB RAM, 20 sampai 25 GB SSD, plus swap 1 GB. Untuk 2 sampai 3 bot, pilih 2 GB RAM.
:::

Panduan ini menghitung spesifikasi minimum VPS untuk bot Telegram pemanggil API AI yang jalan 24/7. Pilihan penyedia dan harga ada di [F3](slug:vps-picks-for-ai-builders), dan cara menjalankan bot sebagai layanan ada di [panduan systemd](slug:deploy-app-on-vps-with-systemd). Harga dicek pada 17 Des 2026 dan cepat berubah. Syarat port dan batas pesan Telegram jarang berubah, tetapi tetap cek dokumentasi resminya.

## Mengapa 512 MB sering cukup di kertas tapi rawan macet saat update {#s1}

Dokumentasi resmi Ubuntu Server 24.04 LTS (`amd64`) menyebut RAM minimum 1 GB dan disk 4 GB untuk cloud image. Untuk ISO, angkanya 1,5 GB RAM dan 5 GB disk. Pada 512 MB, proses seperti `apt upgrade` atau `npm install` mudah memicu OOM killer, yaitu sistem mematikan proses karena memori habis.

Perkiraan pemakaian memori (bukan angka resmi):

| Komponen | Perkiraan |
|---|---|
| Ubuntu dan systemd | 200 sampai 350 MB |
| Bot Python atau Node.js pemanggil API AI | 60 sampai 180 MB |
| Caddy untuk HTTPS | 40 sampai 80 MB |

Jadi 1 GB RAM adalah batas bawah yang sehat, dan 2 GB memberi ruang lega untuk beberapa bot, SQLite, serta pembaruan rutin.

![Bagan alokasi memori VPS 1 GB: Ubuntu sekitar 300 MB, bot sekitar 120 MB, Caddy sekitar 60 MB, ruang aman untuk pembaruan, plus swap 1 GB.](t6-2.webp)

## Polling (`getUpdates`) vs Webhook (`setWebhook`) dan syarat port Telegram {#s2}

Menurut dokumentasi Telegram Bot API:

- `getUpdates` (long polling) tidak butuh domain maupun port masuk terbuka. Cocok untuk bot pribadi di VPS kecil.
- `setWebhook` wajib HTTPS dan di server API resmi Telegram hanya mengizinkan port `443`, `80`, `88`, atau `8443`. Gunakan `secret_token` (header `X-Telegram-Bot-Api-Secret-Token`) untuk memvalidasi permintaan.
- Polling dan webhook tidak bisa jalan bersamaan. Panggil `deleteWebhook` sebelum kembali ke `getUpdates`.
- Update yang tidak diterima dibuang setelah 24 jam.
- Batas laju pesan: sekitar 1 pesan per detik per chat pribadi, maksimal 20 pesan per menit di grup yang sama, dan sekitar 30 pesan per detik secara global.

Opini: mulai dengan polling di VPS 1 GB jika belum punya domain. Pindah ke webhook di port 443 lewat Caddy bila trafik mulai tinggi atau butuh respons seketika. Jika aplikasimu mendengarkan di port lokal seperti 3000, pasang reverse proxy di port 443.

![Diagram perbandingan Polling, VPS menarik pesan keluar tanpa membuka port, dan Webhook, Telegram mendorong ke port 443 HTTPS dengan secret_token.](t6-3.webp)

## Spesifikasi minimum vs nyaman untuk 3 skenario bot {#s3}

| Skenario | Minimum | Nyaman |
|---|---|---|
| Satu bot pribadi, polling | 1 vCPU, 1 GB RAM, 20 sampai 25 GB SSD, swap 1 GB | 2 GB RAM |
| Bot dengan webhook dan Caddy | 1 GB RAM plus swap | 2 GB RAM |
| 2 sampai 3 bot dan SQLite | 2 GB RAM | 2 sampai 4 GB RAM |

Paket 512 MB tidak disarankan. Perkiraan harga di Singapura: sekitar $5 sampai $6 per bulan untuk 1 GB dan $10 sampai $12 untuk 2 GB (dicek 17 Des 2026, bisa berubah).

![Tabel rekomendasi tiga ukuran VPS: 512 MB tidak disarankan, 1 GB minimum sehat, dan 2 GB titik nyaman multi-bot.](t6-4.webp)

## Trik menjaga VPS 1 GB tetap awet (swap 1 GB, batas log, limit RAM systemd) {#s4}

**Tempat dan akun: terminal SSH di VPS, pengguna biasa dengan `sudo`.** Perintah berikut mengubah sistem. Jalankan di server baru milikmu dan baca setiap baris dulu.

Tambah swap 1 GB. Metode `dd` dipilih karena paling portabel: `swapon` bisa menolak file hasil `fallocate` pada sebagian filesystem, dan baris `grep -q` mencegah entri ganda di `/etc/fstab` bila perintah dijalankan dua kali.

```bash
sudo dd if=/dev/zero of=/swapfile bs=1M count=1024 status=progress
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
grep -q '^/swapfile ' /etc/fstab || echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

Batasi memori bot lewat systemd agar bot yang bocor memori tidak menjatuhkan server:

```ini
# /etc/systemd/system/telegram-bot.service
[Service]
ExecStart=/usr/bin/node /srv/bot/index.js
Restart=on-failure
RestartSec=5
MemoryMax=350M
```

Batasi ukuran log systemd agar disk kecil tidak penuh: jalankan `sudo journalctl --vacuum-size=200M` untuk membersihkan log lama, atau atur `SystemMaxUse=200M` di `/etc/systemd/journald.conf` lalu jalankan `sudo systemctl restart systemd-journald`.

Cara memeriksa: jalankan `free -h` dan pastikan baris `Swap` menunjukkan sekitar 1 GB. Setelah `sudo systemctl daemon-reload` dan `sudo systemctl restart telegram-bot`, jalankan `systemctl status telegram-bot` untuk melihat statusnya.

## Catatan yang mengubah keputusan {#s5}

- Error HTTP 429 pada bot biasanya datang dari batas laju Telegram, bukan dari kekurangan CPU VPS. Antrekan pengiriman pesan.
- Harga paket 1 GB dan 2 GB bisa bergeser. Cek halaman harga penyedia sebelum membayar.

## Sumber dan atribusi {#s6}

Dokumentasi resmi (dicek 17 Des 2026).

- [ubuntu.com: Ubuntu Server system requirements](https://ubuntu.com/server/docs/reference/installation/system-requirements/)
- [core.telegram.org: Bot API](https://core.telegram.org/bots/api)
- [core.telegram.org: Bots FAQ](https://core.telegram.org/bots/faq)
- [man7.org: swapon(8)](https://man7.org/linux/man-pages/man8/swapon.8.html)
- [man7.org: mkswap(8)](https://man7.org/linux/man-pages/man8/mkswap.8.html)
- [man7.org: free(1)](https://man7.org/linux/man-pages/man1/free.1.html)
- [freedesktop.org: systemd.resource-control](https://www.freedesktop.org/software/systemd/man/latest/systemd.resource-control.html)
- [freedesktop.org: journald.conf](https://www.freedesktop.org/software/systemd/man/latest/journald.conf.html)
- [freedesktop.org: journalctl](https://www.freedesktop.org/software/systemd/man/latest/journalctl.html)

## Tanya jawab {#faq}

:::faq
? Apakah VPS 512 MB RAM cukup untuk menjalankan bot Telegram AI di Ubuntu 24.04?
Untuk bot sangat sederhana mungkin bisa menyala, tetapi tidak disarankan. Dokumentasi resmi Ubuntu Server 24.04 menetapkan 1 GB sebagai RAM minimum cloud image. Pada 512 MB, sistem mudah terkena OOM killer saat menjalankan pembaruan apt atau instalasi dependensi. Memilih minimal 1 GB RAM ditambah swap 1 GB jauh lebih stabil.
? Lebih baik memakai polling (getUpdates) atau webhook (setWebhook) di VPS kecil?
Jika kamu baru memulai, belum memiliki domain, dan trafik bot masih kecil, long polling memakai getUpdates paling praktis karena tidak perlu membuka port masuk atau memasang sertifikat HTTPS. Pindahlah ke webhook pada port 443 dengan Caddy dan secret_token saat bot mulai melayani banyak pengguna secara bersamaan.
? Port apa saja yang diizinkan Telegram untuk menerima webhook?
Server Bot API resmi milik Telegram hanya mengizinkan empat port untuk endpoint webhook HTTPS, yaitu port 443, 80, 88, dan 8443. Jika aplikasimu berjalan di port lokal seperti 3000 atau 8000, pasang reverse proxy seperti Caddy atau Nginx di port 443 untuk meneruskan trafik secara aman ke aplikasi botmu.
? Mengapa bot Telegram saya mendapat error 429 meski VPS masih sangat longgar?
Error HTTP 429 pada bot Telegram umumnya datang dari batas laju Telegram, bukan dari kekurangan CPU VPS. Dokumentasi Telegram menyarankan maksimal sekitar satu pesan per detik pada satu obrolan pribadi, 20 pesan per menit di grup yang sama, dan sekitar 30 pesan per detik lintas obrolan berbeda.
:::
