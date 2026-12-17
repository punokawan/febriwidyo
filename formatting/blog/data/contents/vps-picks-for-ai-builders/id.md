---
title: Rekomendasi VPS untuk Builder AI
lead: Rekomendasi VPS untuk builder AI di Indonesia dan global (cek Des 2026): bandingkan DigitalOcean, Vultr, dan Hetzner di Singapura setelah kenaikan harga 2026.
heroAlt: Ilustrasi porselen rak server, empat kartu memori yang makin besar, pin peta kaca, dan koin harga.
ctaKicker: // Ringkasan
ctaTitle: Ingin versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
nextTitle: Lanjut ke F5
nextText: Setelah server siap, lanjut ke F5: Kuota Paket Gratis API: Apa yang Boleh dan Tidak.
nextBtn: Baca F5
nextHref: slug:free-api-tiers-what-you-can-and-cannot-do
---

:::quick
## Ringkasan cepat

1. Builder AI yang memanggil API cloud jarang butuh GPU. VPS CPU dengan 1 sampai 4 GB RAM sudah cukup untuk bot, webhook, cron, dan SQLite.
2. Untuk pengguna di Indonesia dan Asia Tenggara, lokasi Singapura paling dekat. Setelah kenaikan harga Hetzner pada 2026, DigitalOcean dan Vultr sering lebih masuk akal di sana.
3. Mematikan server tidak menghentikan tagihan. Hapus (destroy) instance yang tidak dipakai.
:::

Panduan ini membantu memilih penyedia VPS Linux ringan tanpa GPU. Spesifikasi minimum khusus bot Telegram ada di [F6](slug:small-vps-for-telegram-bot-minimum-specs), dan pengamanan awal server ada di [panduan mengamankan VPS baru](slug:secure-new-vps-10-minutes-ssh-firewall-updates). Harga dicek pada 17 Des 2026 dan sangat cepat berubah, termasuk pajak, kurs EUR ke USD, dan kuota bandwidth. Cek halaman resmi sebelum menekan tombol Create.

## Mengapa builder AI jarang butuh VPS GPU di awal {#s1}

Sebagian besar aplikasi builder (bot Telegram, webhook, agen terjadwal, RAG kecil dengan SQLite FTS5) menjalankan inferensi di API cloud, bukan di CPU server milikmu. Beban berat ada di server penyedia model. Karena itu 1 sampai 2 vCPU dan 1 sampai 4 GB RAM sudah memadai.

Perkiraan: untuk pemula di Indonesia yang menjalankan 1 sampai 3 bot API plus SQLite, paket 2 GB RAM ($10 sampai $12 per bulan di Singapura) memberi ruang lega untuk Ubuntu 24.04, Caddy untuk HTTPS, dan lonjakan memori saat pembaruan paket.

## Perubahan besar harga VPS 2026 di Singapura {#s2}

Angka di bawah adalah harga daftar per 17 Des 2026 dan belum termasuk pajak.

### DigitalOcean SGP1

| Paket | Harga per bulan | Transfer |
|---|---|---|
| 1 vCPU, 512 MiB RAM, 10 GiB SSD | $4 | 500 GiB |
| 1 vCPU, 1 GiB RAM, 25 GiB SSD | $6 | 1 TB |
| 1 vCPU, 2 GiB RAM, 50 GiB SSD | $12 | 2 TB |
| 2 vCPU, 4 GiB RAM, 80 GiB SSD | $24 | 4 TB |

Tarif sama secara global. Backup otomatis menambah 20% (mingguan) atau 30% (harian). Penagihan per detik sejak Jan 2026, dan Droplet yang dimatikan tetap ditagih sampai dihapus (destroy).

### Vultr Singapore

Cloud Compute reguler: $5 per bulan (1 vCPU, 1 GB RAM, 25 GB SSD, 1 TB), $10 (1 vCPU, 2 GB RAM, 55 GB SSD, 2 TB), dan $20 (2 vCPU, 4 GB RAM, 80 GB SSD, 3 TB). High Performance NVMe 2 GB (50 GB NVMe, 3 TB) sekitar $12 per bulan.

**Belum terverifikasi penuh:** saat dicek pada 17 Des 2026, halaman harga resmi Vultr menolak akses otomatis (HTTP 403), jadi angka Vultr di atas bersumber dari ringkasan pencarian dan harus dicocokkan dengan panel Vultr saat kamu mendaftar.

### Hetzner Singapore dibanding Eropa

Hetzner menaikkan harga dua kali pada April dan Juni 2026. Di Singapura hanya tersedia lini `CPX` dan `CCX` (bukan `CX` atau `CAX`), dengan trafik keluar lebih kecil dan kelebihan €7,40 per TB. Harga berikut belum termasuk PPN dan sudah termasuk IPv4 €0,50 per bulan.

| Paket Singapura | Spesifikasi | Harga per bulan |
|---|---|---|
| `CPX02` | 1 vCPU, 1 GB RAM, 20 GB NVMe, 0,5 TB | €7,99 |
| `CPX12` | 1 vCPU, 2 GB RAM, 40 GB NVMe, 0,5 TB | €15,99 |
| `CPX22` | 2 vCPU, 4 GB RAM, 80 GB NVMe, 1 TB | €26,99 |

Hetzner tetap unggul nilai di lokasi Eropa bila latensi ke Indonesia bukan prioritas. Opini: jika penggunamu di Indonesia atau Asia Tenggara dan butuh Singapura, DigitalOcean atau Vultr kini sering lebih masuk akal. Pilih Hetzner bila proyekmu berfokus ke Eropa atau global.

![Tabel visual perbandingan spesifikasi dan harga paket Singapura DigitalOcean SGP1, Vultr Singapore, dan Hetzner SIN, dicek 17 Des 2026.](t3-2.webp)

## Lima hal wajib dicek sebelum menekan tombol Create {#s3}

1. **Lokasi data center.** Singapura untuk pengguna Indonesia.
2. **Kuota bandwidth keluar dan tarif kelebihan.** Sekitar $10 per TB di DigitalOcean dan Vultr, €7,40 per TB di Hetzner Singapura.
3. **Biaya backup otomatis.** Tambahan 20% di DigitalOcean.
4. **Aturan penagihan server mati.** Hapus instance yang tidak dipakai, setelah membuat snapshot bila perlu.
5. **Dukungan IPv4 atau hanya IPv6.** Beberapa layanan masih butuh IPv4.

![Ilustrasi perbedaan status VPS, Power Off dengan ikon argo masih menyala, dan Snapshot lalu Destroy dengan tagihan berhenti.](t3-3.webp)

Cara memeriksa setelah server aktif: jalankan perintah berikut untuk melihat latensi dari VPS ke API yang akan kamu panggil.

**Tempat dan akun: terminal SSH di VPS barumu, pengguna biasa.** Perintah ini hanya membaca, tidak mengubah apa pun.

```bash
for host in api.openai.com api.anthropic.com generativelanguage.googleapis.com api.telegram.org; do
  printf "%-38s " "$host"
  curl -o /dev/null -s -w "connect=%{time_connect}s tls=%{time_appconnect}s\n" "https://$host"
done
```

## Rekomendasi paket sesuai tahap proyek {#s4}

| Tahap | RAM | Isi |
|---|---|---|
| Eksperimen | 1 GB | Satu bot atau skrip cron, SQLite |
| Bot dan webhook | 2 GB | Beberapa bot, Caddy HTTPS, ruang untuk pembaruan |
| Multi-layanan atau RAG ringan | 4 GB | Beberapa layanan sekaligus dan indeks pencarian lokal |

![Tangga rekomendasi spesifikasi VPS untuk tiga tahap: Eksperimen 1 GB, Bot dan Webhook 2 GB, serta Multi-Layanan atau RAG Ringan 4 GB.](t3-4.webp)

## Catatan yang mengubah keputusan {#s5}

- Harga VPS, pajak, kurs EUR ke USD, dan kuota bandwidth bisa berubah sewaktu-waktu, seperti kenaikan Hetzner 2026. Cek halaman harga resmi sebelum membayar.
- Jika bot hanya menjalankan tugas latar ke API di Amerika Serikat dan tidak melayani web interaktif, lokasi yang lebih jauh tetap layak dipertimbangkan.

## Sumber dan atribusi {#s6}

Dokumentasi resmi (dicek 17 Des 2026). Halaman harga Vultr tidak bisa dibuka otomatis pada tanggal itu.

- [digitalocean.com: Droplet pricing](https://www.digitalocean.com/pricing/droplets)
- [hetzner.com: Cloud](https://www.hetzner.com/cloud/)
- [docs.vultr.com: dokumentasi](https://docs.vultr.com/)
- [curl.se: curl manpage](https://curl.se/docs/manpage.html)

## Tanya jawab {#faq}

:::faq
? Apakah builder AI pemula perlu menyewa VPS dengan GPU?
Tidak perlu di tahap awal. Selama aplikasimu memanggil API cloud seperti OpenAI, Claude, atau Gemini, seluruh beban berat pemrosesan model berjalan di server penyedia. VPS CPU kecil berkapasitas 1 sampai 2 GB RAM sudah sangat cukup untuk menjalankan bot, webhook, jadwal cron, reverse proxy HTTPS, dan basis data SQLite.
? Mengapa Hetzner Singapura tidak lagi jadi pilihan termurah pada akhir 2026?
Setelah dua kali penyesuaian harga Hetzner pada April dan Juni 2026, paket CPX di lokasi Singapura naik cukup tinggi sementara kuota trafik keluarnya hanya 0,5 TB hingga 1 TB untuk kelas kecil. Di lokasi Singapura, paket setara dari DigitalOcean dan Vultr kini sering lebih murah sekaligus membawa kuota bandwidth lebih besar.
? Apakah mematikan (power off) VPS menghentikan tagihan bulanan?
Pada mayoritas penyedia seperti DigitalOcean, Vultr, dan Hetzner, mematikan sistem operasi tidak menghentikan tagihan karena kapasitas CPU, RAM, disk, dan alamat IP masih dipesan khusus untukmu. Untuk benar-benar menghentikan biaya, kamu harus membuat snapshot jika perlu lalu menghapus instance tersebut secara permanen lewat tombol destroy atau delete.
? Mengapa memilih lokasi server Singapura penting bagi builder di Indonesia?
Jarak jaringan antara Indonesia dan Singapura sangat dekat sehingga latensi respons aplikasi web, webhook, dan sesi SSH terasa jauh lebih cepat dibanding server Eropa atau Amerika. Namun jika bot milikmu tidak melayani web interaktif dan hanya menjalankan tugas latar ke API Amerika Serikat, lokasi server yang lebih jauh tetap layak dipertimbangkan.
:::
