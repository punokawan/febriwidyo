---
title: Kenali MCP dan Batasi Izin Tools
lead: Kenali peran host, client, dan server MCP, lalu batasi izin tools: daftar izin sempit, persetujuan manusia, scope minimal, dan server lokal terisolasi.
heroAlt: Hub konektor porselen krem dengan lima soket bulat: dua soket tersambung kabel kaca biru periwinkle yang melewati lengkung kecil bergembok emas menuju map dan kunci pas mungil, sedangkan tiga soket lain tertutup, di atas podium krem besar.
ctaKicker: // Ringkas
ctaTitle: Mau versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
---

:::quick
## Ringkasan cepat

MCP (Model Context Protocol) adalah standar terbuka untuk menyambungkan aplikasi AI ke sistem luar. Setiap server MCP yang kamu pasang menambah kemampuan, sekaligus menambah hal yang bisa disalahgunakan. Aturan kerjanya ada lima: pasang hanya server yang kamu percaya, aktifkan hanya tools yang dibutuhkan, minta persetujuan manusia untuk tindakan sensitif, beri scope sesempit mungkin, dan jalankan server lokal dengan akses terbatas.
:::

## Apa itu MCP, dan siapa berperan apa {#s1}

[Pengantar MCP](https://modelcontextprotocol.io/docs/getting-started/intro), dicek 14 Desember 2026, menyebut MCP sebagai standar sumber terbuka untuk menghubungkan aplikasi AI ke sistem eksternal, dengan perumpamaan "USB-C port for AI applications". [Spesifikasi MCP](https://modelcontextprotocol.io/specification), versi 2026-07-28 dan dicek 14 Desember 2026, membagi tiga peran:

| Peran | Arti di spesifikasi | Contoh |
|---|---|---|
| Host | Aplikasi LLM yang memulai koneksi | Aplikasi asisten atau agent yang kamu pakai |
| Client | Penghubung di dalam host | Bagian host yang berbicara ke satu server |
| Server | Layanan yang menyediakan konteks dan kemampuan | Server yang membuka tools, misalnya baca berkas atau cari data |

Tools adalah kemampuan yang bisa dipanggil model. Karena model bisa memanggil tool atas dasar teks yang ia baca, izin tools menentukan seberapa jauh kerusakan bila model keliru atau diarahkan pihak jahat.

![Tiga balok porselen yang dihubungkan kabel kaca, berlabel Host, Client, dan Server.](d1-2.webp)

## Langkah 1: pasang hanya server yang kamu percaya {#s2}

Dokumentasi [Claude Code tentang MCP](https://code.claude.com/docs/en/mcp), dicek 14 Desember 2026, memperingatkan: "Verify you trust each server before connecting it." Halaman yang sama menambahkan bahwa server yang mengambil konten eksternal dapat membuka risiko prompt injection. [Panduan MCP OpenAI](https://developers.openai.com/api/docs/guides/tools-connectors-mcp), dicek 14 Desember 2026, lebih tegas: server berbahaya dapat membocorkan data sensitif dari apa pun yang masuk ke konteks model. Sebelum memasang, tanyakan siapa pembuat server, apa yang bisa ia baca, dan apa yang bisa ia ubah.

## Langkah 2: aktifkan hanya tools yang dibutuhkan {#s3}

Jangan membuka semua tools sebuah server bila tugasmu hanya butuh dua.

| Platform | Cara membatasi | Kutipan dokumentasi |
|---|---|---|
| Anthropic API (MCP connector) | Daftar izin: matikan semua, nyalakan yang perlu | "Set `enabled: false` as the default, then explicitly enable specific tools" |
| OpenAI Responses API | Parameter `allowed_tools` | "you can use the `allowed_tools` parameter to only import those tools." |
| Claude Code | Aturan izin `deny`, `ask`, `allow` | "Rules are evaluated in order: deny, then ask, then allow." |

Dokumentasi [MCP connector Anthropic](https://platform.claude.com/docs/en/agents-and-tools/mcp-connector), dicek 14 Desember 2026 (status beta), juga menyarankan: "Denylisting write or destructive tools is recommended when building read-only assistants, or when you want a human confirmation step before state changes". Artinya, daftar tolak cocok untuk asisten baca-saja atau saat kamu ingin ada langkah konfirmasi manusia sebelum ada perubahan data. Di Claude Code, dokumentasi [izin](https://code.claude.com/docs/en/permissions), dicek 14 Desember 2026, menjelaskan bahwa aturan izin dijalankan oleh Claude Code, bukan oleh model, dan pola wildcard hanya berlaku setelah awalan `mcp__<server>__` yang ditulis lengkap. Aturan `"mcp__*"` tidak menyetujui apa pun secara otomatis, sedangkan contoh `"deny": ["mcp__*"]` menolak semua tool MCP.

## Langkah 3: minta persetujuan manusia untuk tindakan sensitif {#s4}

[Spesifikasi tools MCP](https://modelcontextprotocol.io/specification/2026-07-28/server/tools), versi 2026-07-28 dan dicek 14 Desember 2026, menyatakan: "For trust & safety and security, there SHOULD always be a human in the loop with the ability to deny tool invocations." Spesifikasi yang sama meminta client menampilkan input tool kepada pengguna sebelum memanggil server, agar kebocoran data yang disengaja maupun tidak bisa terlihat.

OpenAI memakai persetujuan sebagai bawaan: "By default, OpenAI will request your approval before any data is shared with a connector or remote MCP server." Menurut panduan OpenAI, pengaturan `require_approval` dapat dimatikan (`'never'`) untuk server yang dipercaya demi mengurangi jeda. Sebagai aturan praktis yang lebih aman, lakukan ini hanya untuk kueri publik tanpa data sensitif. Untuk anotasi tool, spesifikasi mewajibkan client menganggapnya tidak tepercaya kecuali berasal dari server tepercaya, jadi label seperti "hanya baca" bukan jaminan.

![Kabel kaca melewati gerbang kecil tempat seseorang menyetujui atau menolak tindakan sensitif.](d1-3.webp)

## Langkah 4: beri scope sesempit mungkin {#s5}

Bila server memakai OAuth, [praktik keamanan MCP](https://modelcontextprotocol.io/docs/tutorials/security/security_best_practices), dicek 14 Desember 2026, menyarankan model scope bertahap dengan hak minimal: "Implement a progressive, least-privilege scope model". Kesalahan umum yang tercantum adalah memakai scope wildcard atau serba-bisa seperti `*`, `all`, dan `full-access`. Halaman itu juga menegaskan: "MCP servers MUST NOT accept any tokens that were not explicitly issued for the MCP server." Bila kamu membangun server sendiri, jangan meneruskan token milik pihak lain.

![Dua kunci krem yang tidak dipakai dan satu kunci emas kecil berlabel Read only yang hanya membuka satu folder.](d1-4.webp)

## Langkah 5: isolasi server lokal {#s6}

Server MCP lokal berjalan dengan hak akses client. Halaman praktik keamanan yang sama menyebut risikonya: "Arbitrary code execution. Attackers can execute any command with MCP client privileges." Mitigasinya:

- Jalankan perintah server di lingkungan terisolasi dengan hak bawaan minimal, misalnya kontainer.
- Batasi akses berkas, jaringan, dan sumber daya sistem lain.
- Untuk server lokal, pakai transport `stdio` agar akses terbatas pada client MCP.

## Cara memeriksa {#s7}

1. Daftar semua server MCP yang terpasang dan tools yang aktif. Hapus yang tidak dipakai bulan ini.
2. Untuk tiap server, catat apa yang bisa dibaca dan diubah. Tool yang bisa menulis, menghapus, atau mengirim data keluar harus meminta persetujuan.
3. Uji penolakan: coba perintahkan agent memanggil tool yang kamu nonaktifkan, dan pastikan panggilan ditolak.
4. Uji persetujuan: pancing tool sensitif dan pastikan ada permintaan konfirmasi yang menampilkan input tool.
5. Periksa token dan scope yang dipegang tiap server. Cabut yang melebihi kebutuhan.

## Tanya jawab {#faq}

:::faq
? Apakah server MCP yang populer otomatis aman dipasang?
Tidak. Dokumentasi Claude Code meminta kamu memverifikasi kepercayaan tiap server sebelum menyambungkannya, dan OpenAI menyatakan server MCP jarak jauh tidak diverifikasi olehnya. Populer bukan bukti aman. Periksa pembuat, kemampuan, dan izin yang diminta, lalu aktifkan hanya tools yang benar-benar kamu perlukan.
? Apa bedanya daftar izin (allowlist) dan daftar tolak (denylist)?
Allowlist mematikan semuanya lalu menyalakan tools tertentu, jadi tool baru yang muncul di server tidak ikut aktif. Denylist menyalakan semuanya lalu menolak tools tertentu. Untuk server yang tidak sepenuhnya kamu kendalikan, allowlist lebih aman karena tool yang tidak kamu kenal tetap mati secara bawaan.
? Apakah persetujuan manusia untuk setiap panggilan tidak merepotkan?
Bisa, karena itu pilah berdasarkan risiko. Tool baca-saja yang tidak membawa data sensitif boleh disetujui otomatis, sedangkan tool yang menulis, menghapus, mengirim pesan, atau membawa data pribadi tetap meminta konfirmasi. Spesifikasi MCP menempatkan manusia sebagai pihak yang bisa menolak panggilan tool, terutama untuk operasi sensitif.
:::

## Ringkasan GEO {#s8}

MCP adalah standar terbuka untuk menyambungkan aplikasi AI ke sistem luar lewat host, client, dan server. Batasi izin tools dengan daftar izin sempit, persetujuan manusia untuk tindakan sensitif, scope OAuth minimal, dan isolasi server lokal, serta hanya pasang server yang dipercaya.

## Artikel terkait {#s9}

Serial A, bagian 9: [Batasi Wewenang dan Periksa Keamanan Agent AI](slug:limit-ai-agent-permissions-and-check-security).

Serial J, bagian 1: Peta Risiko Keamanan AI 2026.

Bagian 2: [Bangun Asisten Suara AI Pertamamu](slug:build-your-first-ai-voice-assistant).

Bagian 3: [Periksa Kesiapan Agent AI untuk Produksi](slug:check-ai-agent-production-readiness).

## Sumber {#s10}

Sumber dicek 14 Desember 2026.

- [MCP: pengantar](https://modelcontextprotocol.io/docs/getting-started/intro)
- [MCP: spesifikasi 2026-07-28](https://modelcontextprotocol.io/specification)
- [MCP: tools (2026-07-28)](https://modelcontextprotocol.io/specification/2026-07-28/server/tools)
- [MCP: praktik keamanan](https://modelcontextprotocol.io/docs/tutorials/security/security_best_practices)
- [Anthropic: MCP connector](https://platform.claude.com/docs/en/agents-and-tools/mcp-connector)
- [Claude Code: MCP](https://code.claude.com/docs/en/mcp)
- [Claude Code: izin](https://code.claude.com/docs/en/permissions)
- [OpenAI: tools, connectors, dan MCP](https://developers.openai.com/api/docs/guides/tools-connectors-mcp)