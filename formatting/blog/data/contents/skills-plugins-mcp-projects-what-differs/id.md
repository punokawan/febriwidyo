---
title: Skill, Plugin, MCP, dan Project: Apa Bedanya dan Kapan Dipakai
lead: Empat istilah ini sering tertukar. Satu pertanyaan cukup untuk membedakannya: apa yang ingin kamu tambahkan ke AI?
heroAlt: Kotak alat, colokan, konektor, dan folder tersusun pada tingkat kaca biru.
ctaKicker: // Ringkasan
ctaTitle: Ingin versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
nextTitle: Lanjut ke C8
nextText: Setelah selesai, lanjut ke C8: Workflow, loop, dan agent AI: kapan dipakai dan sejauh apa.
nextBtn: Kembali ke langkah pertama
nextHref: #s1
---

:::quick
## Ringkasan cepat

1. **Project** adalah ruang kerja: tempat instruksi, berkas, dan riwayat obrolan yang dipakai berulang.
2. **Skill** adalah paket instruksi untuk satu jenis tugas, seperti resep atau SOP.
3. **MCP** adalah standar terbuka untuk menyambungkan aplikasi AI ke alat dan data di luar, seperti colokan universal.
4. **Plugin** membungkus beberapa komponen (skill, sambungan alat, dan lainnya) agar dipasang sekaligus.
5. Istilah ini cepat berubah dan artinya bisa berbeda antarproduk. Cek dokumentasi resmi produk yang kamu pakai (dicek 15 Des 2026).
:::

Kamu sudah bisa menulis prompt yang jelas (C3) dan memeriksa jawaban AI (C4). Sekarang AI mulai punya "tambahan": ruang kerja, skill, sambungan alat, dan paket. Artikel ini membantu kamu memilih satu tambahan yang cocok dengan kebutuhanmu, bukan memasang semuanya.

## Mengapa istilah ini membingungkan {#s1}

Penyedia AI memakai kata yang mirip untuk hal yang berlainan, dan satu kata bisa berarti lain di produk lain. Contohnya, dokumentasi Claude Code mendefinisikan plugin sebagai paket yang berisi skill, agent, hook, atau server MCP; produk lain bisa memakai kata "plugin" untuk hal yang berbeda. Cara paling aman memahaminya adalah lewat satu pertanyaan: **apa yang ingin saya tambahkan ke AI?** Konteks kerja, cara mengerjakan tugas, akses ke alat, atau paket siap pasang?

## Empat istilah, dari yang paling mudah {#s2}

### Project: ruang kerja

Bayangkan map klien. Di dalamnya ada panduan merek, contoh tulisan, dan catatan rapat. Menurut [Claude Help Center](https://support.claude.com/en/articles/9517075-what-are-projects), project adalah ruang kerja mandiri (pada versi klasik; ada versi beta baru, lihat bagian Kesalahan umum) dengan riwayat obrolan dan basis pengetahuan sendiri; kamu bisa mengunggah dokumen, memberi konteks, dan menulis instruksi project. [OpenAI](https://help.openai.com/en/articles/10169521-projects-in-chatgpt) menjelaskan hal serupa untuk ChatGPT: project menyatukan obrolan, berkas, dan instruksi yang berkaitan. **Gunanya:** tidak perlu menempel ulang informasi yang sama di setiap obrolan baru.

### Skill: resep untuk satu jenis tugas

Skill adalah instruksi tertulis yang dikemas untuk tugas tertentu, misalnya "cara menulis laporan mingguan sesuai format kantor". Menurut [dokumentasi Agent Skills](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview), satu skill mengemas instruksi, metadata, dan sumber daya opsional (skrip, templat), dan Claude memakainya otomatis saat relevan. Berbeda dari prompt biasa yang berlaku untuk satu obrolan, skill dimuat sesuai kebutuhan: sebelum terpicu, hanya nama dan deskripsinya yang memakan konteks. **Gunanya:** hasil konsisten yang tidak bergantung pada ingatanmu.

### MCP: colokan ke alat dan data

[Dokumentasi MCP](https://modelcontextprotocol.io/docs/getting-started/intro) menyebutnya standar sumber terbuka untuk menyambungkan aplikasi AI ke sistem eksternal: sumber data (misalnya berkas lokal dan basis data), alat (misalnya mesin pencari dan kalkulator), dan alur kerja (misalnya prompt khusus). Perumpamaannya port USB-C untuk aplikasi AI. Claude, ChatGPT, dan Visual Studio Code termasuk yang mendukungnya. **Gunanya:** AI tidak hanya bicara; ia bisa membaca dan, bila diizinkan, mengubah isi sistem lain.

### Plugin: paket tambahan

Di Claude Code, [plugin](https://code.claude.com/docs/en/plugins/overview) adalah direktori berisi skill, agent, hook, server MCP, atau komponen lain yang dipasang dan dimuat sebagai satu unit. Skill dan server MCP tetap bisa dipakai tanpa plugin; plugin berguna bila kamu ingin beberapa komponen dibungkus jadi satu paket yang bisa dipasang dengan satu perintah. **Gunanya:** memasang satu paket alih-alih merakit satu per satu.

![Empat objek: map berkas, kartu resep, colokan, dan kotak paket untuk project, skill, MCP, dan plugin.](c7-2.webp)

## Tabel ringkas {#s3}

| Ingin menambah | Pakai | Isinya | Contoh |
|---|---|---|---|
| Konteks yang berulang | Project | Instruksi, berkas, riwayat obrolan | Panduan merek klien |
| Cara mengerjakan satu jenis tugas | Skill | Instruksi, metadata, skrip atau templat opsional | Format laporan mingguan |
| Akses ke alat atau data | MCP | Sambungan standar ke sistem lain | Membaca kalender atau basis data |
| Paket siap pasang | Plugin | Beberapa komponen dalam satu unit (di Claude Code) | Satu skill plus satu sambungan alat |

## Tiga contoh nyata {#s4}

Ketiganya contoh ilustrasi, bukan kasus dari pengguna tertentu.

**Contoh 1: balasan komplain yang konsisten.** Toko online punya SOP: minta maaf, tawarkan nomor resi, jangan janji ganti rugi. SOP itu dijadikan skill, jadi semua admin mendapat gaya balasan yang sama.

**Contoh 2: jadwal dari kalender.** Seorang konsultan ingin AI mengusulkan jadwal rapat tanpa bentrok. Ia menyambungkan kalender lewat MCP dan hanya memberi izin baca. AI bisa melihat slot kosong, tetapi tidak bisa menghapus agenda.

**Contoh 3: satu project per klien.** Agensi kecil membuat satu project untuk tiap klien dengan panduan merek dan contoh tulisan. Anggota tim baru langsung bisa menghasilkan draf dengan gaya yang benar.

## Keamanan: bagian yang tidak boleh dilewati {#s5}

Menyambungkan AI ke alat berarti memberi akses. Pegang tiga aturan:

- **Pasang hanya dari sumber yang kamu percaya.** Dokumentasi Agent Skills menyarankan memakai skill hanya dari sumber tepercaya (buatanmu sendiri atau dari Anthropic), karena skill yang jahat bisa mengarahkan Claude memanggil alat atau menjalankan kode di luar tujuan yang tertulis. Untuk plugin, dokumentasi Claude Code menyatakan plugin yang kamu pasang bisa menjalankan kode dengan hak penggunamu, apa pun tingkat marketplace-nya.
- **Beri izin sekecil mungkin.** Mulai dari izin baca saja bila itu cukup.
- **Tinjau sebelum menyetujui tindakan yang mengubah data.** Untuk MCP, panduan lengkapnya ada di [D1: Kenali MCP dan Batasi Izin Tools](slug:understand-mcp-and-limit-tool-permissions).

![Sebuah soket dengan tiga gerbang berurutan: sumber tepercaya, izin minimal, dan tinjauan.](c7-3.webp)

## Latihan 30 menit {#s6}

1. Ambil satu tugas berulang milikmu, misalnya membalas email pelanggan.
2. Tulis konteks yang selalu sama: siapa kamu, gaya bahasa, dan hal yang dilarang. Itu isi **project**.
3. Tulis langkah kerja tetap, misalnya "baca keluhan, minta maaf, tawarkan solusi". Itu isi **skill**.
4. Tanyakan: apakah AI perlu akses ke sistem lain? Bila tidak, jangan pasang MCP. Bila ya, catat izin minimum yang diperlukan, misalnya baca saja.
5. Uji dengan 3 kasus rekaan, lalu bandingkan hasilnya dengan bekerja tanpa project atau skill.
6. Bila hasilnya tidak lebih baik, kembali ke prompt biasa.

## Kesalahan umum {#s7}

- **Memasang semuanya sekaligus.** Menurut dokumentasi Claude Code, plugin yang aktif menjadi bagian dari setiap sesi, dan nama serta deskripsi skill di dalamnya ikut masuk konteks di tiap giliran, meski plugin itu tidak dipakai. Tiap tambahan menambah biaya dan perawatan.
- **Memberi izin tulis padahal baca cukup.**
- **Mengira plugin atau server aman karena populer.**
- **Menempel konteks yang sama berulang-ulang** padahal bisa disimpan di project.
- **Menganggap istilah sama di semua produk.** Bahkan project di Claude sedang berubah: ada versi beta baru yang memperlakukan project sebagai satu percakapan (dicek 15 Des 2026).

## Kapan tidak perlu memasang apa pun {#s8}

Sering kali prompt yang baik sudah cukup. Bila tugas ini hanya kamu jalankan sekali sebulan, menempel instruksi secara manual lebih sederhana daripada membuat skill. Tambahkan sesuatu hanya bila tugasnya berulang, konteksnya sama, atau kamu butuh akses ke data yang tidak bisa ditempel. Aturan praktis dari penulis: bila kamu menempel hal yang sama lebih dari tiga kali, simpan sebagai project atau skill.

## Cara memeriksa {#s9}

- Setelah memasang sesuatu, buka daftar izinnya dan pastikan kamu paham setiap izin.
- Jalankan satu tugas uji dan lihat apakah AI memakai tambahan itu seperti yang kamu harapkan.
- Catat tanggal pemasangan dan sumbernya.
- Tinjau tiap bulan: bila sudah tidak dipakai, matikan atau hapus.

## Poin utama {#s10}

- Project untuk konteks, skill untuk cara kerja, MCP untuk akses, plugin untuk paket.
- Mulai dari kebutuhan, bukan dari istilah.
- Beri izin sekecil mungkin dan pasang dari sumber tepercaya.
- Rujuk dokumentasi resmi produkmu karena istilahnya berubah.

## Tanya jawab {#faq}

:::faq
? Mana yang sebaiknya saya pelajari lebih dulu?
Mulai dari project, karena paling mudah dan manfaatnya langsung terasa: instruksi dan berkas cukup disimpan sekali, tidak perlu ditempel di setiap obrolan. Setelah itu coba skill untuk tugas yang berulang. MCP dan plugin sebaiknya menyusul, setelah kamu paham izin dan risikonya.
? Apa beda skill dengan prompt biasa?
Prompt berlaku untuk satu obrolan, jadi harus ditempel ulang setiap kali. Skill dikemas sekali dan dimuat sesuai kebutuhan: sebelum terpicu, hanya nama dan deskripsinya yang masuk konteks, menurut dokumentasi Agent Skills. Hasilnya konsisten tanpa memenuhi jendela konteks dengan instruksi yang sedang tidak dipakai.
? Apakah MCP aman?
Itu bergantung pada server yang dipasang dan izin yang diberikan. Pakai server dari sumber tepercaya, mulai dengan izin baca, dan tinjau tindakan yang mengubah data sebelum menyetujuinya. Anggap setiap sambungan baru sebagai akses yang kamu serahkan, dan hapus server yang tidak lagi dipakai.
? Apakah saya perlu plugin kalau sudah punya skill dan MCP?
Tidak. Menurut dokumentasi Claude Code, skill dan server MCP bisa dipakai sendiri tanpa plugin. Plugin berguna untuk membungkus beberapa komponen menjadi satu paket yang mudah dipasang atau dibagikan. Bila kamu tidak butuh itu, memasang skill dan server MCP secara terpisah sudah lebih sederhana.
:::

## Artikel terkait {#rel}

- [C6: Otomasi tanpa coding: mulai dari satu tugas](slug:no-code-automation-start-with-one-task)
- [C8: Workflow, loop, dan agent AI: kapan dipakai dan sejauh apa](slug:workflows-loops-ai-agents-when-and-how-far)
- [D1: Kenali MCP dan Batasi Izin Tools](slug:understand-mcp-and-limit-tool-permissions)
- [A9: Batasi Wewenang dan Periksa Keamanan Agent AI](slug:limit-ai-agent-permissions-and-check-security)

## Sumber {#src}

Semua sumber resmi, dibaca 15 Des 2026.

- [modelcontextprotocol.io: What is the Model Context Protocol (MCP)?](https://modelcontextprotocol.io/docs/getting-started/intro)
- [Claude Platform Docs: Agent Skills](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)
- [Claude Help Center: What are projects?](https://support.claude.com/en/articles/9517075-what-are-projects)
- [Claude Code Docs: Plugins overview](https://code.claude.com/docs/en/plugins/overview)
- [OpenAI Help Center: Projects in ChatGPT](https://help.openai.com/en/articles/10169521-projects-in-chatgpt)