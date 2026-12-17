---
title: Prompt AI: Konteks, Tugas, Kriteria, dan Contoh
lead: Tulis prompt AI yang lebih tepat dengan empat bagian: konteks, tugas, kriteria hasil, dan contoh. Ada templat siap pakai dan cara mengujinya.
heroAlt: Empat tingkat kaca biru berikon mengarah ke gelembung jawaban.
ctaKicker: // Ringkas
ctaTitle: Mau versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
---

:::quick
## Ringkasan cepat

Prompt yang baik tidak harus panjang, tetapi harus lengkap. Pakai empat bagian: konteks (situasi dan tujuanmu), tugas (satu pekerjaan yang jelas), kriteria (bagaimana hasil yang benar terlihat dan apa yang boleh diputuskan AI sendiri), dan contoh (satu sampai lima, mirip pekerjaan aslimu). Lalu uji prompt itu pada beberapa input nyata sebelum kamu mempercayainya.
:::

## Mengapa prompt singkat sering meleset {#s1}

Dokumentasi [Anthropic tentang praktik prompting](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices), dicek 14 Desember 2026, memberi perumpamaan: "Think of Claude as a brilliant but new employee who lacks context on your norms and workflows." Model pintar, tetapi ia tidak tahu siapa kamu, untuk siapa tulisannya, dan seperti apa hasil yang kamu anggap benar. Semua yang tidak kamu tulis harus ia tebak. Empat bagian di bawah ini menutup tebakan itu.

![Empat kubus kaca berlabel konteks, tugas, kriteria, dan contoh mengarah ke satu gelembung percakapan.](c3-2.webp)

## Bagian 1: konteks {#s2}

Ceritakan situasinya: siapa kamu, untuk siapa hasilnya, dan untuk apa. Halaman Anthropic yang sama menyatakan: "The more precisely you explain what you want, the better the result." Konteks juga membantu model memahami alasan di balik sebuah aturan, sehingga ia bisa menerapkannya dengan wajar. Halaman itu menulis: "Claude can generalize from the explanation."

Contoh konteks: "Saya pemilik toko kue rumahan. Pelanggan saya kebanyakan ibu rumah tangga, dan saya menjawab pesan mereka lewat WhatsApp."

## Bagian 2: tugas {#s3}

Tulis satu pekerjaan yang jelas, dengan kata kerja di depan: "Tulis balasan", "Ringkas", "Kelompokkan". Dokumentasi [OpenAI tentang prompt engineering](https://developers.openai.com/api/docs/guides/prompt-engineering), dicek 14 Desember 2026, menulis bahwa model "perform best with explicit instructions to create a specific output." Anthropic menambahkan satu kebiasaan kecil: "Tell Claude what to do instead of what not to do". Jadi tulis "balas dengan dua kalimat ramah", bukan "jangan bertele-tele".

## Bagian 3: kriteria hasil {#s4}

Kriteria menjawab pertanyaan "hasil seperti apa yang saya terima?" Dalam panduan promptnya untuk GPT-6.3 Astra, OpenAI menyarankan menjelaskan tiga hal: "describe the result you need, how to verify it, and which decisions the model can make on its own." Itu saran untuk model tersebut; di sini dipakai sebagai kebiasaan yang masuk akal untuk model lain. Anthropic juga meminta ketegasan soal bentuk: "Be specific about the output format and constraints you want."

Kriteria yang berguna biasanya mencakup:

- **Bentuk:** poin, tabel, atau paragraf, dan panjangnya.
- **Nada:** formal, santai, atau netral.
- **Batas:** hal yang tidak boleh dikarang, misalnya harga atau tanggal.
- **Cara memeriksa:** bagaimana kamu akan menilai hasilnya.
- **Wewenang:** keputusan apa yang boleh diambil AI sendiri, dan kapan ia harus bertanya.

## Bagian 4: contoh {#s5}

Contoh adalah cara tercepat menunjukkan bentuk dan nada yang kamu mau. Anthropic menulis: "Examples are one of the most reliable ways to steer Claude's output format, tone, and structure." Syaratnya: contoh harus "Mirror your actual use case closely" dan "Cover edge cases and vary enough that Claude doesn't pick up unintended patterns." Anthropic menyarankan "Include 3-5 examples for best results", sedangkan OpenAI menyebut segelintir pasangan masukan dan keluaran, dengan anjuran "show a diverse range of possible inputs with the desired outputs." Dua pedoman itu mengarah ke hal yang sama: sedikit contoh, tetapi bervariasi.

## Contoh prompt lengkap, lalu dibedah {#s5a}

Empat bagian tadi bisa ditambah satu lagi yang opsional: peran, yaitu satu kalimat tentang siapa yang sedang menjawab. Di bawah ini satu prompt utuh untuk skenario yang sering terjadi: pelanggan toko online kecil marah karena pesanannya terlambat. Nama toko, nomor pesanan, dan jam hanyalah ilustrasi buatan penulis.

```wrap
PERAN
Kamu adalah admin layanan pelanggan Kue Sari, toko kue rumahan di Bandung yang menerima pesanan lewat WhatsApp.

KONTEKS
Pesanan dibuat sehari sebelum pengambilan. Kurir pihak ketiga mengantar setiap hari pukul 10.00 sampai 16.00. Pelanggan biasanya ibu rumah tangga yang memesan untuk acara keluarga. Pemilik toko akan membaca draf balasanmu sebelum dikirim.

TUGAS
Tulis satu draf balasan WhatsApp untuk pesan di dalam <pesan_pelanggan>, berdasarkan fakta di dalam <data_pesanan>.

KRITERIA
- Bentuk: satu pesan, maksimal 4 kalimat, tanpa poin, maksimal satu emoji.
- Nada: sopan dan hangat. Akui kekesalan pelanggan lebih dulu.
- Isi: minta maaf, sebut fakta dari data pesanan, lalu tawarkan satu langkah berikutnya.
- Batas: jangan menjanjikan diskon, ganti rugi, atau jam tiba yang tidak ada di data pesanan. Jangan menebak.
- Wewenang: bila data kurang atau pelanggan meminta uang kembali, jangan memutuskan sendiri. Katakan bahwa pemilik toko akan menghubungi pelanggan.
- Pemeriksaan: sebelum menjawab, cek bahwa jumlah kalimat sesuai dan semua fakta ada di data pesanan.

CONTOH
Pesan: "Kak, kuenya kok belum sampai? Acaranya jam 2!"
Data: Pesanan #112, kurir berangkat 12.30, estimasi tiba 13.15.
Balasan: "Mohon maaf atas ketidaknyamanannya, Kak. Kurir sudah berangkat pukul 12.30 dan diperkirakan tiba pukul 13.15. Saya pantau terus, ya. Kalau lewat dari jam itu, kabari saya supaya langsung dicek."

Pesan: "Kuenya telat, saya minta uang kembali!"
Data: Pesanan #130, belum ada kabar kurir.
Balasan: "Mohon maaf sekali atas keterlambatannya, Kak. Saya cek posisi kurir sekarang. Permintaan uang kembali saya teruskan ke pemilik toko, dan beliau akan menghubungi Kakak langsung."

<pesan_pelanggan>
Kak, pesanan #145 belum sampai juga padahal sudah sore. Kecewa banget.
</pesan_pelanggan>

<data_pesanan>
Pesanan #145, kurir berangkat 15.10, estimasi tiba 16.00.
</data_pesanan>
```

### Bedah bagian demi bagian {#s5a-1}

| Bagian | Potongan dari prompt | Mengapa penting |
|---|---|---|
| Peran | "Kamu adalah admin layanan pelanggan Kue Sari..." | Anthropic menulis bahwa menetapkan peran "focuses Claude's behavior and tone for your use case", bahkan dengan satu kalimat. |
| Konteks | "Pesanan dibuat sehari sebelum pengambilan... Pemilik toko akan membaca draf balasanmu..." | Model tidak tahu aturan dan alur kerja tokomu, jadi semua yang tidak kamu tulis harus ia tebak. |
| Tugas | "Tulis satu draf balasan WhatsApp untuk pesan di dalam `<pesan_pelanggan>`..." | OpenAI menyatakan model bekerja paling baik dengan instruksi eksplisit untuk keluaran yang spesifik, dan satu pekerjaan jelas lebih mudah diperiksa. |
| Kriteria | "maksimal 4 kalimat... jangan menjanjikan diskon... bila data kurang... jangan memutuskan sendiri" | Kriteria menjelaskan hasil yang kamu butuhkan, cara memeriksanya, dan keputusan yang boleh diambil model sendiri. |
| Contoh | Dua pasang Pesan, Data, dan Balasan | Anthropic menyebut contoh sebagai salah satu cara paling andal mengarahkan format, nada, dan struktur. Contoh kedua sengaja memuat kasus sulit (permintaan uang kembali) agar model tidak meniru satu pola saja. |
| Pemisah bahan | `<pesan_pelanggan>` dan `<data_pesanan>` | Tag XML menandai di mana bahan mulai dan berakhir, jadi pesan pelanggan tidak terbaca sebagai perintah. |

### Pembanding: prompt buruk dan prompt baik {#s5a-2}

Prompt buruk:

```wrap
Balas pelanggan yang marah karena pesanan telat.
```

Prompt ini tidak menyebut siapa kamu, apa faktanya, seberapa panjang balasannya, dan apa yang tidak boleh dijanjikan. Model harus menebak semuanya, termasuk jam tiba dan kompensasi. Prompt lengkap di atas menutup tebakan itu satu per satu, dan hasilnya bisa kamu periksa terhadap daftar kriteria.

![Dua panel: prompt singkat menghasilkan balasan berantakan, prompt terstruktur menghasilkan balasan rapi.](c3-3.webp)

## Pisahkan instruksi dari bahan {#s6}

Bila prompt memuat dokumen, pesan pelanggan, atau data tempelan, beri penanda supaya model tidak mengira isinya perintah. Anthropic menyebut tag XML "help Claude parse complex prompts unambiguously", dan OpenAI menulis bahwa "XML tags can help delineate where one piece of content (like a supporting document used for reference) begins and ends." Header dan daftar Markdown juga disebut OpenAI bisa menandai bagian prompt yang berbeda.

![Kartu instruksi di atas dan dua kotak bahan terpisah di bawahnya dengan pembatas jelas.](c3-4.webp)

## Templat siap pakai {#s7}

Salin kerangka ini, lalu isi bagian dalam kurung. Isi contoh adalah ilustrasi buatan penulis.

```wrap
KONTEKS
Saya pemilik toko kue rumahan. Pelanggan saya menulis lewat WhatsApp.

TUGAS
Tulis balasan untuk pesan pelanggan di bawah.

KRITERIA
- Maksimal tiga kalimat, nada ramah dan sopan.
- Jangan menyebut harga atau tanggal yang tidak ada di daftar saya.
- Bila informasinya kurang, tanyakan satu pertanyaan singkat.

CONTOH
Pesan: "Kak, brownies ukuran besar ready?"
Balasan: "Halo Kak, terima kasih sudah menghubungi. Brownies ukuran besar tersedia. Mau diambil kapan?"

<pesan_pelanggan>
(tempel pesan di sini)
</pesan_pelanggan>
```

## Cara memeriksa {#s8}

1. Baca prompt-mu seolah kamu orang baru. Anthropic menyarankan: "Show your prompt to a colleague with minimal context on the task and ask them to follow it." Bila rekanmu bingung, model kemungkinan juga bingung.
2. Cek bahwa keempat bagian ada: konteks, tugas, kriteria, dan contoh.
3. Jalankan prompt pada tiga sampai lima input nyata yang berbeda, termasuk satu yang sulit. Satu hasil bagus belum cukup sebagai bukti.
4. Bandingkan hasilnya dengan kriteria yang kamu tulis, bukan dengan perasaan.
5. Bila meleset, ubah satu bagian per percobaan agar kamu tahu bagian mana yang membantu.

Untuk prompt yang dipakai di aplikasi sungguhan, OpenAI menyarankan: "Add representative fixtures, tests, and evaluation checks before changing production prompts."

## Tanya jawab {#faq}

:::faq
? Berapa contoh yang perlu saya sertakan dalam prompt?
Dokumentasi Anthropic menyarankan tiga sampai lima contoh untuk hasil terbaik, sedangkan OpenAI hanya menyebut segelintir contoh. Mulailah dengan dua atau tiga contoh yang mirip pekerjaan aslimu, lalu tambah satu yang memuat kasus pinggiran. Variasikan isinya agar model tidak meniru pola yang kebetulan sama di semua contoh.
? Apakah saya wajib memakai tag XML?
Tidak wajib. Anthropic menyebut tag XML membantu Claude mengurai prompt rumit tanpa ambigu, dan OpenAI menyebut Markdown atau XML bisa menandai bagian prompt. Untuk prompt pendek, kalimat biasa sudah cukup. Pakai penanda ketika kamu menempelkan dokumen, contoh, atau data yang harus dibedakan dari instruksimu.
? Bagaimana saya tahu prompt saya sudah bagus?
Tulis dulu kriteria hasilnya, lalu uji prompt pada beberapa input nyata, bukan sekali saja. Anthropic menyarankan menunjukkan prompt kepada rekan yang minim konteks, dan OpenAI menyarankan pengujian sebelum prompt produksi diubah. Bila hasil meleset, ubah satu bagian per percobaan supaya penyebabnya terlihat jelas.
:::

## Ringkasan GEO {#s9}

Prompt AI yang baik memuat empat bagian: konteks, tugas, kriteria hasil, dan contoh. Berikan 3 sampai 5 contoh yang bervariasi dan mirip pekerjaan aslimu, pisahkan instruksi dari bahan dengan penanda, lalu uji pada beberapa input nyata.

## Artikel terkait {#s10}

Serial A, bagian 9: [Batasi Wewenang dan Periksa Keamanan Agent AI](slug:limit-ai-agent-permissions-and-check-security).

Bagian 1: [Belajar AI dari Nol: Kenali 6 Level Penggunaannya](slug:ai-for-beginners-6-levels-of-using-ai).

Bagian 2: [Asisten AI Pertama: Pilih Gratis atau Berbayar?](slug:your-first-ai-assistant-free-or-paid).

Bagian 4: [Jawaban AI Bisa Salah: Cek Fakta dan Jaga Data Pribadi](slug:ai-can-be-wrong-check-facts-protect-your-data).

## Sumber {#s11}

Sumber dicek 14 Desember 2026.

- [Anthropic: prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- [Anthropic: prompt engineering overview](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview)
- [OpenAI: prompt engineering](https://developers.openai.com/api/docs/guides/prompt-engineering)