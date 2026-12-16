---
title: Bedah Netflix: Open Connect CDN, Zuul, dan Chaos Monkey
lead: Pelajari cara Netflix mengirim video lewat Open Connect CDN, gateway Zuul, adaptive concurrency limits, dan Chaos Monkey, plus 3 diagram SVG berlapis.
heroAlt: Cahaya pagi dari jendela menyinari miniatur ruang tamu dengan TV bertombol putar, terhubung lewat kabel ke server di sebelah rumah. Gambar dibuat dengan AI.
heroNote: Gambar sampul dibuat dengan AI. Diagram digambar ulang oleh saya.
ctaKicker: // Praktik
ctaTitle: Mau coba di proyekmu?
ctaText: Lompat ke pesan agent siap pakai untuk mengaudit repositori.
ctaBtn: Buka bagian 6
ctaHref: #s10
---

Anda menekan Play. Di layar, film mulai berjalan. Di belakangnya, permintaan kecil untuk mengatur pemutaran dan aliran video yang jauh lebih besar menempuh jalur berbeda. Netflix memisahkan layanan cloud dari pengiriman video melalui Open Connect, jaringan yang bermitra dengan lebih dari seribu ISP. ^[1|S1]^[3|S3] (diperiksa 11 Desember 2026)

Pemisahan itu membantu kita memahami arsitektur Netflix tanpa harus menghafal semua layanannya. Mulailah dari pertanyaan sederhana: bagian mana yang mengambil keputusan, bagian mana yang mengirim data, dan apa yang dilakukan ketika kapasitas habis?

:::quick
## Ringkasan cepat

1. Layanan kontrol memakai AWS; video dikirim melalui Open Connect. ^[1|S1]^[3|S3]^[10|S10]
2. OCA menyimpan sebagian katalog dekat jaringan penonton dan mendapat isi ulang saat jam sepi. ^[2|S2]^[5|S5]
3. Zuul menyaring dan meneruskan permintaan dengan event loop non-blocking. ^[6|S6]
4. Batas konkurensi adaptif membaca perubahan latensi untuk menyesuaikan pekerjaan serentak. ^[7|S7]
5. Chaos Monkey menguji kegagalan; Outage Checker dapat menghentikannya saat insiden berlangsung. ^[8|S8]
:::

Seluruh rujukan bernomor diperiksa pada 11 Desember 2026. Tanggal terbit yang tersedia dicantumkan pada daftar sumber.

### Pilih pola sesuai masalah {#s2}

| Masalah aplikasi Anda | Pola yang layak dipertimbangkan |
|---|---|
| Media membebani server utama | Pisahkan pengiriman aset melalui CDN |
| Antrean API memanjang | Batas konkurensi dan timeout |
| Banyak layanan punya aturan masuk berbeda | Gateway dengan filter terpusat |
| Pemulihan belum jelas | Latihan kegagalan terbatas di staging |

Ini rekomendasi penerapan untuk aplikasi kecil, bukan kewajiban menyalin perangkat Netflix.

Istilah singkat: *control plane* mengambil keputusan; *data plane* mengirim data. *Peering* menghubungkan jaringan, sedangkan BGP bertukar informasi rute. *Load shedding* menolak pekerjaan berlebih. *Chaos engineering* menguji dugaan tentang ketahanan melalui gangguan terencana.

## 1. Peta Besar: Perjalanan Satu Klik "Play" dari AWS ke ISP Lokal {#s3}

Dokumentasi peering menyebut halaman `www.netflix.com` dilayani dari AWS di Amerika Serikat dan Irlandia. Jalur menuju situs tersebut tidak otomatis menggambarkan jalur video. Untuk video, Netflix memakai Open Connect, termasuk perangkat di jaringan ISP dan interkoneksi pada titik pertukaran internet atau IXP. ^[1|S1]^[3|S3]^[10|S10]

![Awan porselen krem di atas tiang mengalirkan pipa kaca biru ke gedung ISP kecil berisi server berlampu amber, lalu jalur pendek yang terang ke rumah mungil yang jendelanya menampilkan layar tombol putar, semuanya di atas podium krem.](netflix-n1.webp)

Bayangkan dua percakapan terpisah. Percakapan pertama mengatur tontonan dan pemutaran. Percakapan kedua membawa byte video. Control plane Open Connect memberi klien daftar sumber yang sesuai, umumnya tiga atau lebih OCA andal, sehingga aplikasi mempunyai beberapa pilihan sumber video. ^[4|S4]

:::dg id="isi1"
:::

Baca diagram dari perangkat penonton ke layanan kontrol, lalu kembali ke pilihan server video. Garis pengiriman video tidak harus mengikuti perjalanan permintaan halaman web. Pemisahan jalur inilah yang perlu diperhatikan sebelum terpaku pada nama teknologi.

Untuk proyek Anda, saya menyarankan menggambar alur autentikasi dan pengunduhan aset secara terpisah. Jika semua file besar masih keluar dari proses aplikasi yang juga menangani login, evaluasi pemindahan aset lebih dahulu. Tujuannya mengurangi pekerjaan yang harus dilayani komponen utama, bukan menambah layanan sebanyak mungkin.

## 2. Open Connect CDN: Server Gratis di ISP dan Push-Fill Jam Sepi {#s4}

Open Connect Appliances atau OCA adalah server khusus yang disediakan tanpa biaya perangkat kepada ISP mitra yang memenuhi syarat. Program ini bukan toko server untuk pembaca umum. Dokumentasi menyebut pemantauan oleh Netflix NOC, komponen redundan, serta penggunaan kesehatan dan beban perangkat dalam keputusan pengarahan konten. ^[2|S2]

![Kubus konten krem bertanda tombol putar amber berjalan di ban kaca biru menuju server di dalam gedung ISP krem, di bawah lampu kaca biru berbulan sabit sebagai tanda pengisian malam hari, dengan rumah penonton di dekatnya.](netflix-n2.webp)

Dua tipe perangkat menunjukkan kebutuhan yang berbeda. Storage Appliance memiliki throughput operasional sekitar 200 Gbps dan penyimpanan mentah hingga 120 TB. Global Appliance sekitar 80 Gbps dan hingga 60 TB. Keduanya berukuran 2U; angka tersebut menggambarkan spesifikasi perangkat, bukan kecepatan yang dijanjikan kepada setiap penonton. ^[2|S2]

Setiap OCA menyimpan sebagian katalog. Pengisian harian memakai jendela 12 jam, bawaan pukul 02.00 sampai 14.00 waktu setempat, dengan penyesuaian jadwal yang didokumentasikan. Batas pengisian Storage adalah 1,2 Gbps dan hingga 6,5 TB per jendela; Global 0,4 Gbps dan hingga 2,1 TB. Pisahkan angka pengisian ini dari kapasitas melayani video. ^[5|S5]

### 2.1 Cara Netflix Memilih Server Terdekat (BGP + MED) dan Failover {#s5}

"Terdekat" tidak hanya berarti jarak pada peta. Open Connect mengurutkan sumber berdasarkan rute paling spesifik ke klien, AS path terpendek, MED terendah, lalu kedekatan geografis. Kriteria berikutnya dipakai ketika pilihan masih setara. ^[4|S4]

Netflix menambahkan bobot MED +0 untuk embedded OCA, +50 untuk direct peering atau PNI, dan +100 untuk peering publik di IX. Karena MED berada setelah dua kriteria sebelumnya, jangan membacanya sebagai aturan bahwa embedded OCA selalu menang. ^[4|S4]

:::dg id="isi2"
:::

Dalam contoh arsitektur dua situs, kegagalan Site 1 dapat dialihkan ke Site 2. Jika keduanya gagal, tersedia jalur ke perangkat Netflix di IXP melalui peering. Pilihan cadangan itu bagian dari rancangan jaringan, bukan hasil berharap server utama segera pulih. ^[1|S1]

Pelajaran untuk proyek kecil: tentukan asal aset, jadwal pembaruan, dan sumber cadangan. Saya menyarankan mulai dari satu jenis file yang paling membebani bandwidth. Pemisahan media memberi batas tanggung jawab yang lebih jelas daripada langsung meniru perangkat dan kebijakan routing operator jaringan.

## 3. Zuul Edge Gateway dan Adaptive Concurrency Limits (Load Shedding) {#s6}

Zuul adalah gateway aplikasi lapisan 7 untuk routing, pemantauan, ketahanan, dan keamanan. Dokumentasi Zuul 4.0 menjelaskan server Netty dengan filter Inbound, Endpoint, lalu Outbound. Endpoint bisa menjawab langsung atau meneruskan melalui `ProxyEndpoint`. ^[6|S6]

![Gerbang lengkung porselen krem dengan katup kaca biru yang menyempit berdiri di depan deretan kubus layanan krem, sementara antrean pendek bola permintaan putih menunggu rapi di jalur kaca untuk lewat.](netflix-n3.webp)

Event loop memungkinkan pekerjaan jaringan berjalan tanpa menunggu setiap operasi selesai secara memblokir. Namun, filter sinkron yang melakukan pekerjaan blocking tetap dapat menghambatnya. Dokumentasi meminta pekerjaan semacam itu dipindahkan ke filter asinkron pada threadpool terpisah; Zuul 4.0 menggunakan `CompletableFuture`. ^[6|S6]

Zuul juga memakai connection pool per host per event loop. `ZoneAwareLoadBalancer` memperhitungkan kesehatan zona untuk memilih tujuan. Ini menunjukkan bahwa pintu masuk aplikasi mengatur penggunaan koneksi dan pilihan layanan, selain sekadar meneruskan alamat. ^[6|S6]

Untuk VPS Anda, saya menyarankan memeriksa middleware yang sudah ada sebelum memasang gateway baru. Cari operasi sinkron, lalu periksa connection timeout dan read timeout. Panduan [domain dan HTTPS di VPS](slug:connect-domain-and-https-on-vps) dapat membantu menata pintu masuknya.

### 3.1 Mengapa Batas Konkurensi Adaptif Mengalahkan Batas RPS Statis {#s7}

RPS menghitung permintaan per detik. Konkurensi menghitung permintaan yang sedang dikerjakan bersamaan. Dokumentasi `concurrency-limits` memakai Hukum Little: rata-rata permintaan serentak berkaitan dengan rata-rata RPS dikalikan rata-rata latensi. Layanan yang melambat dapat menahan lebih banyak pekerjaan walaupun jumlah kedatangan tidak berubah. ^[7|S7]

Vegas memperkirakan antrean dengan `L * (1 - minRTT / sampleRtt)`. Batas bertambah atau berkurang mengikuti ambang antrean. Gradient2 memakai perbedaan rata-rata latensi jangka pendek dan panjang untuk mengenali pertumbuhan antrean. ^[7|S7]

Contoh pembagian resmi memberi trafik `live` 90% dan `batch` 10%. Itu contoh kebijakan, bukan persentase universal Netflix. Penolakan dapat berupa HTTP 429 pada integrasi servlet atau `UNAVAILABLE` pada gRPC. ^[7|S7]

:::dg id="isi3"
:::

Saya menyarankan memisahkan pekerjaan yang ditunggu pengguna dari ekspor atau analitik latar belakang. Pilih batas berdasarkan pengukuran aplikasi sendiri. Status penolakan, alasan prioritas, dan timeout perlu dirancang bersama agar keputusan mengurangi beban dapat dipahami pemanggil.

## 4. Chaos Engineering dan Chaos Monkey: Melatih Kegagalan Secara Terukur {#s8}

Principles of Chaos Engineering menetapkan urutan eksperimen: definisikan keadaan normal yang terukur, buat hipotesis bahwa keadaan itu bertahan, masukkan gangguan dunia nyata, lalu cari penyimpangan. Keadaan normal atau *steady state* dapat dinyatakan melalui throughput, error rate, dan persentil latensi. ^[9|S9] (pembaruan Maret 2019)

![Monyet porselen kecil menarik kabel biru dari rak server krem, sementara pipa kaca biru cadangan menjaga server cadangan kecil tetap menyala.](netflix-n4.webp)

Chaos Monkey menggunakan integrasi Spinnaker untuk menghentikan instans secara acak. Dokumentasi mengatur frekuensi melalui rata-rata jarak penghentian dalam hari kerja, `mu`, dan jeda minimum, `epsilon`. Outage Checker menyediakan cara menonaktifkan eksperimen saat gangguan aktif. Pengaman ini perlu dikonfigurasi; nama alat saja tidak membuat eksperimen aman. ^[8|S8]

Untuk aplikasi kecil, saya menyarankan mulai di staging dengan satu kegagalan yang terbatas. Tentukan layanan yang boleh dihentikan, siapa yang mengawasi, metrik penghentian eksperimen, dan cara kembali ke kondisi semula. Jangan menjalankan penghentian acak pada satu-satunya server pelanggan.

Sebelum latihan, gunakan [panduan pemantauan aplikasi VPS](slug:monitor-vps-apps-and-security-updates) untuk menata pengamatan. Lengkapi dengan [backup dan uji restore](slug:backup-vps-app-and-test-restore). Pilih eksperimen setelah jalur pemulihannya jelas, bukan sebaliknya.

## 5. Contoh Kode Kecil: Pembatas Konkurensi Vegas + Load Shedding 90/10 {#s9}

Contoh JavaScript berikut menyederhanakan rumus Vegas dan pembagian kelas trafik dari dokumentasi concurrency-limits Netflix ^[7|S7]. Ini bukan implementasi pustaka Netflix: kuotanya keras per kelompok, kapasitas menganggur tidak dipinjamkan, dan penurunan 20% saat drop adalah pilihan contoh.

```
// Inspired by Vegas and Percentage Enforcement in Netflix/concurrency-limits
export class VegasPartitionLimiter {
  constructor({ initialLimit = 20, minLimit = 4, maxLimit = 200, alpha = 3, beta = 6, liveRatio = 0.9 } = {}) {
    this.limit = initialLimit;
    this.minLimit = minLimit;
    this.maxLimit = maxLimit;
    this.alpha = alpha;
    this.beta = beta;
    this.liveRatio = liveRatio;
    this.minRttMs = Infinity;
    this.inflight = { live: 0, batch: 0 };
  }

  tryAcquire(group) {
    const total = this.inflight.live + this.inflight.batch;
    const liveCap = Math.max(1, Math.round(this.limit * this.liveRatio));
    const cap = group === "live" ? liveCap : Math.max(1, this.limit - liveCap);
    if (total >= this.limit || this.inflight[group] >= cap) return false; // Return HTTP 429
    this.inflight[group]++;
    return true;
  }

  release(group, sampleRttMs, dropped = false) {
    this.inflight[group] = Math.max(0, this.inflight[group] - 1);
    if (dropped) {
      this.limit = Math.max(this.minLimit, Math.floor(this.limit * 0.8));
      return;
    }
    this.minRttMs = Math.min(this.minRttMs, sampleRttMs);
    const estQueue = this.limit * (1 - this.minRttMs / sampleRttMs);
    if (estQueue < this.alpha) this.limit = Math.min(this.maxLimit, this.limit + 1);
    else if (estQueue > this.beta) this.limit = Math.max(this.minLimit, this.limit - 1);
  }
}
```

Di handler HTTP, panggil `tryAcquire` sebelum bekerja. Jika ditolak, kembalikan 429; jika diterima, panggil `release` tepat sekali setelah selesai dengan latensi positif dalam milidetik. Validasi kelompok menjadi `live` atau `batch`. Pengecualian dan pembatalan juga harus melepas slot. Jangan menyalin kelas ini tanpa menyesuaikan integrasi tersebut.

## 6. Apa yang Bisa Dipakai Builder VPS Hari Ini (dan Batasnya) {#s10}

Urutan yang saya sarankan: petakan pengiriman aset, audit gateway dan timeout, tentukan prioritas beban, lalu rancang failover. Ambil satu perubahan yang punya metrik sebelum dan sesudah. Menambah seluruh komponen sekaligus akan menyulitkan penilaian manfaatnya.

### Terapkan lewat agent-mu {#s11}

Gunakan agent pada repositori aplikasi Anda sendiri. Salin pesan siap pakai, lalu lengkapi konteks di bawahnya. Mulai dari audit baca saja; jangan berikan rahasia.

**Siap pakai**

```
Audit repositori aplikasi saya berdasarkan pola ketahanan Netflix.
Mulai dengan membaca saja. Jangan mencetak atau menyimpan rahasia.
1. Petakan media besar yang masih dilayani server aplikasi utama.
   Sarankan pemisahan ke CDN/object storage jika relevan.
2. Periksa middleware gateway/proxy dan operasi sinkron blocking.
   Periksa connection timeout dan read timeout yang sudah ada.
3. Audit batas konkurensi serta prioritas live dan batch.
   Evaluasi penolakan cepat HTTP 429 sesuai kebutuhan aplikasi.
4. Rancang latihan failover di staging, bukan produksi.
   Tetapkan steady state, pemulihan, dan syarat berhenti otomatis.
Tunjukkan lokasi berkas dan bukti sebelum menyarankan perubahan.
Jangan ubah konfigurasi atau hentikan layanan tanpa persetujuan.
Kerjakan bertahap, lalu tunggu saya menulis "lanjut".
Jika konteks kurang, berhenti dan bertanya. Jangan janjikan hasil.
```

**Isi sendiri**

```
Stack aplikasi dan reverse proxy: [isi stack proyek Anda]
Endpoint live yang ditunggu pengguna: [isi endpoint proyek Anda]
Endpoint batch atau telemetry: [isi endpoint proyek Anda]
Metrik steady state: [isi p95, error rate, dan throughput Anda]
```

Hasil yang dicari: peta alur aplikasi Anda, lokasi berkas yang relevan, satu perubahan prioritas, dan rencana staging yang dapat dihentikan. Jika agent belum menemukan datanya, minta pertanyaan lanjutan alih-alih menerima dugaan sebagai diagnosis.

## 7. Pertanyaan yang Sering Diajukan (FAQ) {#s12}

:::faq
? Bagaimana Netflix memisahkan tugas cloud AWS dan Open Connect saat tombol Play ditekan?
Netflix memisahkan layanan cloud dari pengiriman video. Halaman situs dilayani dari AWS, sedangkan control plane Open Connect memberi aplikasi daftar sumber video yang sesuai. Byte video kemudian berasal dari Open Connect Appliances di jaringan ISP atau lokasi interkoneksi. Jalur menuju situs web tidak otomatis menggambarkan jalur streaming video. ^[1|S1]^[3|S3]^[4|S4]^[10|S10]
? Apa itu Open Connect Appliances dan bagaimana cara kerjanya di jaringan ISP?
Open Connect Appliances adalah server khusus yang disediakan tanpa biaya perangkat kepada ISP mitra yang memenuhi syarat. Perangkat menyimpan sebagian katalog dan menerima isi ulang harian pada jendela jam sepi, bawaan pukul 02.00 hingga 14.00 waktu setempat. Rancangan Open Connect juga menyediakan pilihan sumber lain ketika suatu lokasi mengalami gangguan. ^[1|S1]^[2|S2]^[4|S4]^[5|S5]
? Mengapa memakai batas konkurensi adaptif dibanding batas RPS statis untuk load shedding?
Batas RPS menghitung kedatangan permintaan, sedangkan konkurensi menghitung pekerjaan yang masih berlangsung. Ketika latensi naik, pekerjaan serentak dapat menumpuk tanpa kenaikan RPS. Pustaka concurrency-limits memakai Hukum Little serta algoritma Vegas dan Gradient2 untuk menyesuaikan batas dari sinyal latensi. Contoh integrasinya menolak kelebihan beban dengan HTTP 429 atau gRPC UNAVAILABLE. ^[7|S7]
? Apakah aplikasi kecil di satu VPS perlu memasang Chaos Monkey di produksi?
Saya menyarankan tidak memulai dengan penghentian acak di produksi. Petakan pengiriman aset, periksa timeout dan batas beban, lalu siapkan pemantauan serta pemulihan. Latihan kegagalan terbatas di staging lebih cocok sebagai langkah awal. Tentukan metrik normal, ruang lingkup gangguan, dan syarat berhenti sebelum memilih alat yang akan menjalankan eksperimen. ^[9|S9]
:::

## Sumber dan tanggal tinjauan {#s13}

{.src-list}
- S1. Welcome to Open Connect (Overview, Engagement, Sample Architectures): [openconnect.netflix.com](https://openconnect.netflix.com/en/). Hak cipta 2026; Diperiksa 11 Desember 2026. {#S1}
- S2. Open Connect Appliances (Overview & Hardware Specifications): [openconnect.netflix.com](https://openconnect.netflix.com/en/appliances/). Hak cipta 2026; Diperiksa 11 Desember 2026. {#S2}
- S3. Peering With Open Connect (Guidelines, AS2906, Locations): [openconnect.netflix.com](https://openconnect.netflix.com/en/peering/). Hak cipta 2026; Diperiksa 11 Desember 2026. {#S3}
- S4. Network Configuration: Routing and Content Steering via BGP: [openconnect.zendesk.com](https://openconnect.zendesk.com/hc/en-us/articles/360035533071). Hak cipta 2026; Diperiksa 11 Desember 2026. {#S4}
- S5. Fill Patterns (Push-Fill Windows & Bandwidth/Traffic Limits): [openconnect.zendesk.com](https://openconnect.zendesk.com/hc/en-us/articles/360035618071-Fill-patterns). Hak cipta 2026; Diperiksa 11 Desember 2026. {#S5}
- S6. Netflix Zuul (README & Official Wiki: How It Works 4.0, Core Features, How We Use Zuul At Netflix): [github.com](https://github.com/Netflix/zuul), [github.com](https://github.com/Netflix/zuul/wiki/How-It-Works-4.0), [github.com](https://github.com/Netflix/zuul/wiki/Core-Features), [github.com](https://github.com/Netflix/zuul/wiki/How-We-Use-Zuul-At-Netflix). Diperiksa 11 Desember 2026. {#S6}
- S7. Netflix Concurrency Limits (README: Little's Law, Vegas, Gradient2, Percentage Partitioning): [github.com](https://github.com/Netflix/concurrency-limits). Diperiksa 11 Desember 2026. {#S7}
- S8. Netflix Chaos Monkey (README, Termination behavior, Outage checker): [github.com](https://github.com/Netflix/chaosmonkey), [netflix.github.io](https://netflix.github.io/chaosmonkey/Termination-behavior/), [netflix.github.io](https://netflix.github.io/chaosmonkey/Outage-checker/). Diperiksa 11 Desember 2026. {#S8}
- S9. Principles of Chaos Engineering: [principlesofchaos.org](https://principlesofchaos.org/). Pembaruan Maret 2019; Diperiksa 11 Desember 2026. {#S9}
- S10. Netflix Case Study (Netflix innovation with AWS): [aws.amazon.com](https://aws.amazon.com/solutions/case-studies/netflix-case-study/). Diperiksa 11 Desember 2026. {#S10}