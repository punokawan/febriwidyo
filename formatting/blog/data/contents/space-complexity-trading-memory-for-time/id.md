---
title: Space Complexity: Menukar Memori dengan Waktu
lead: Pahami space complexity di Python: bedakan memori input dan tambahan, ukur puncak RAM dengan tracemalloc, serta atur batas cache lru_cache secara aman.
heroAlt: Timbangan keramik krem di atas podium bertepi coral: jam pasir (waktu) di satu sisi, tumpukan modul memori RAM di sisi lain, dengan pipa kaca coral pembawa satu butir dan kubah berisi chip memori.
ctaKicker: // Ringkas
ctaTitle: Mau versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
---

:::quick
## Ringkasan cepat

1. Space complexity mengukur pertumbuhan penggunaan memori saat data membesar. Pisahkan memori input dari memori tambahan (auxiliary space) yang dibuat kodemu.
2. Menyimpan hasil atau indeks tambahan di `dict` atau `set` sering memangkas waktu dari `O(n^2)` menjadi `O(n)`, dengan harga memori tambahan `O(n)`.
3. Mengalirkan data dengan generator expression menjaga memori tambahan tetap `O(1)`, jauh lebih hemat daripada membangun `list` penuh `O(n)` di RAM.
4. Pakai `tracemalloc.get_traced_memory()` untuk melihat puncak memori nyata. `sys.getsizeof()` saja hanya menghitung ukuran dangkal kontainer.
5. Untuk cache fungsi, pilih `@functools.lru_cache(maxsize=...)` dengan batas jelas. `@functools.cache` tanpa batas bisa membuat RAM terus membesar.
:::

## 0. Mengapa memori ikut menentukan nasib aplikasi di VPS kecil {#s1}

Skenario yang umum bagi builder AI: skripmu memproses dokumen dan terasa cepat pada data kecil. Di VPS dengan RAM 2 sampai 4 GB, kamu menjalankannya pada data penuh. Skrip membangun salinan daftar besar, atau cache yang tak pernah dibersihkan, lalu proses dimatikan sistem karena kehabisan memori (OOM). Waktu eksekusi tidak pernah jadi masalah. Memorinya yang habis.

Space complexity menjawab pertanyaan serupa dengan time complexity, tetapi untuk RAM: **kalau datanya 10 kali lebih banyak, memorinya jadi berapa kali lebih banyak?**

Ada satu pembedaan yang membantu:

- **Memori input**: ruang untuk data asli yang diberikan kepada fungsi.
- **Memori tambahan (auxiliary space)**: ruang ekstra yang dialokasikan kodemu saat berjalan, seperti `set`, salinan daftar, atau tumpukan pemanggilan fungsi.

Kode yang bekerja langsung pada input dengan memori tambahan kecil disebut bekerja **in-place** (NIST DADS, entri in-place sort, diubah 15 Maret 2004, dicek 17 Des 2026). NIST juga mencatat bahwa kompleksitas mencakup sumber daya memori, tidak hanya waktu (NIST DADS, entri complexity, diubah 17 Desember 2004, dicek 17 Des 2026).

## 1. Sumber penggunaan memori yang sering luput saat membaca kode {#s2}

Tiga sumber yang paling sering terlewat:

1. **Struktur data baru**: `list`, `dict`, atau `set` yang kamu isi di dalam fungsi.
2. **Salinan tersembunyi**: `items[:]`, `list(range(n))`, atau slice yang membuat daftar baru.
3. **Kedalaman call stack**: fungsi rekursif yang memanggil dirinya sedalam `n` tingkat memakai ruang sebanding `n`.

| Memori tambahan | Contoh Python |
| :--- | :--- |
| `O(1)` | beberapa variabel penghitung, `sum(x for x in items)` |
| `O(n)` | `copy = items[:]`, `seen = set(items)`, `[x * x for x in items]` |
| `O(n^2)` | `grid = [[0] * n for _ in range(n)]` |

Perbandingan paling jelas ada pada dua cara menjumlahkan kuadrat: `sum([x * x for x in range(n)])` membangun `list` penuh lebih dulu (`O(n)`), sedangkan `sum(x * x for x in range(n))` menghasilkan satu nilai per giliran (`O(1)` memori tambahan). Glosarium resmi Python 3.15.3 (diperbarui 16 Des 2026, dicek 17 Des 2026) menjelaskan bahwa generator menangguhkan statusnya di setiap `yield` dan menghasilkan elemen satu per satu, tanpa memuat seluruh koleksi sekaligus.

## 2. Time-space tradeoff: kapan pantas menukar RAM demi kecepatan {#s3}

Studi kasus: mengecek apakah sebuah daftar mengandung duplikat.

```python
def has_duplicate_nested(items):
    for i in range(len(items)):
        for j in range(i + 1, len(items)):
            if items[i] == items[j]:
                return True
    return False

def has_duplicate_set(items):
    seen = set()
    for item in items:
        if item in seen:
            return True
        seen.add(item)
    return False
```

| Pendekatan | Waktu | Memori tambahan |
| :--- | :--- | :--- |
| Dua loop bersarang | `O(n^2)` | `O(1)` |
| `set` | `O(n)` rata-rata | `O(n)` |

Versi `set` menukar memori dengan kecepatan. Pertukaran ini **masuk akal** ketika data dicari berulang kali dan RAM masih longgar. Pertukaran ini **berbahaya** ketika data mengalir sangat besar di VPS kecil, karena `seen` bisa tumbuh sebesar datanya sendiri. Di kasus itu, pertimbangkan memproses per potongan, atau terima waktu yang lebih lama.

## 3. Ukur puncak RAM nyata dengan `tracemalloc`, bukan cuma `sys.getsizeof()` {#s4}

Dokumentasi resmi Python 3.15.3 untuk `sys.getsizeof` (dicek 17 Des 2026) menyatakan bahwa fungsi ini hanya menghitung memori yang langsung melekat pada objek, tidak termasuk objek yang dirujuknya. Sebuah `list` berisi ribuan string panjang akan tampak kecil. Untuk melihat lonjakan nyata selama eksekusi, pakai `tracemalloc` (diperbarui 16 Des 2026, dicek 17 Des 2026): `get_traced_memory()` mengembalikan `(current, peak)` dalam byte, dan `reset_peak()` mengatur ulang puncak sebelum pengukuran berikutnya.

:::command title="Laptop lokal, Python 3, berkas .py atau notebook"
```python
import tracemalloc

tracemalloc.start()

total_list = sum([x * x for x in range(100_000)])
cur_list, peak_list = tracemalloc.get_traced_memory()
tracemalloc.reset_peak()

total_gen = sum(x * x for x in range(100_000))
cur_gen, peak_gen = tracemalloc.get_traced_memory()
tracemalloc.stop()

print(f"List comprehension: total={total_list}, peak={peak_list} bytes")
print(f"Generator expr    : total={total_gen}, peak={peak_gen} bytes")
```
:::

Cara memeriksa: kedua `total` harus sama, karena hasilnya identik. Yang berbeda adalah `peak`. Angka puncak versi `list` seharusnya jauh lebih besar daripada versi generator, dan selisihnya ikut naik bila `100_000` kamu ganti dengan angka lebih besar. Jumlah byte persisnya bergantung pada versi Python dan mesinmu, jadi jangan menyalin angka dari orang lain.

## 4. Memakai cache aman di Python: `lru_cache(maxsize=...)` vs `cache` {#s5}

Cache adalah time-space tradeoff yang paling sering dipakai: simpan hasil fungsi agar panggilan berikutnya dengan argumen sama tidak menghitung ulang. Dokumentasi `functools` (Python 3.15.3, diperbarui 16 Des 2026, dicek 17 Des 2026) membedakan dua dekorator:

| Dekorator | Batas | Perilaku |
| :--- | :--- | :--- |
| `@functools.lru_cache(maxsize=128)` | menyimpan hingga `maxsize` panggilan terbaru | membuang entri yang paling lama tidak dipakai |
| `@functools.cache` | tanpa batas, setara `lru_cache(maxsize=None)` | tidak pernah membuang entri lama |

Argumen fungsi harus *hashable*. `@functools.cache` hanya cocok bila ruang inputnya kecil dan terbatas. Kalau fungsimu dipanggil dengan ID pengguna atau teks prompt yang selalu berubah, kamus cache akan tumbuh tanpa henti sampai RAM penuh.

:::command title="Laptop lokal, Python 3, berkas .py atau notebook"
```python
from functools import lru_cache

@lru_cache(maxsize=128)
def normalize_tag(raw_tag):
    return raw_tag.strip().lower()

print(normalize_tag("  Python "))
print(normalize_tag.cache_info())
```
:::

Pada panggilan pertama dengan cache kosong, keluarannya `python` lalu `CacheInfo(hits=0, misses=1, maxsize=128, currsize=1)`. Pakai `cache_info()` untuk memantau isi cache, dan `cache_clear()` untuk mengosongkannya. Untuk praktik caching di aplikasi AI, lihat artikel Serial B tentang caching dan rate limiting.

Aturan pilih cepat:

1. Data hanya dibaca sekali dari awal sampai akhir: **generator**, memori tambahan `O(1)`.
2. Data dicari berulang kali: **`set` atau `dict`**, memori tambahan `O(n)`.
3. Hasil yang mahal dihitung berulang dengan argumen yang sama: **`lru_cache(maxsize=...)`** dengan batas jelas.

## 5. Checklist manajemen memori sebelum lanjut ke E4 {#s6}

:::success
Kalau kelima butir ini bisa kamu centang, kamu siap ke E4.
:::

:::checklist
- Saya bisa membedakan memori input dari memori tambahan (auxiliary space).
- Saya tahu `set` atau `dict` menukar memori `O(n)` demi waktu yang lebih cepat.
- Saya memakai generator saat data cukup dibaca sekali.
- Saya mengukur puncak RAM dengan `tracemalloc`, tidak hanya `sys.getsizeof()`.
- Saya memasang `maxsize` pada cache fungsi yang inputnya bisa terus berubah.
:::

## Tanya jawab {#faq}

:::faq
? Apa perbedaan space complexity dan auxiliary space?
Space complexity menghitung total memori yang dipakai algoritma termasuk ruang untuk menyimpan input asli maupun ruang kerja tambahan. Sebaliknya, auxiliary space hanya menghitung memori ekstra yang dialokasikan kode selama berjalan, seperti tabel hash, salinan daftar, atau tumpukan panggilan fungsi. Memisahkan keduanya membantu menilai apakah sebuah fungsi benar-benar hemat memori atau hanya bekerja in-place.
? Mengapa `sys.getsizeof()` sering memberi angka memori yang menyesatkan untuk `list` atau `dict`?
Menurut dokumentasi resmi Python 3, `sys.getsizeof()` hanya menghitung memori yang langsung melekat pada objek tersebut, tidak termasuk memori dari elemen lain yang dirujuk di dalamnya. Akibatnya, `list` berisi ribuan string panjang terlihat kecil jika dicek langsung dengan `getsizeof()`. Untuk mengukur lonjakan RAM nyata selama eksekusi, gunakan modul bawaan `tracemalloc`.
? Kapan sebaiknya memakai generator daripada `list` di Python?
Gunakan generator ketika kamu hanya perlu memproses data satu kali secara berurutan, misalnya menjumlahkan angka, memfilter baris log, atau memproses potongan teks panjang. Menurut glosarium resmi Python 3, generator menghasilkan nilai satu per satu sehingga ruang tambahannya tetap `O(1)`. Pilih `list` jika kamu memang butuh indeks acak atau iterasi berulang.
? Apa risiko memakai `@functools.cache` tanpa batas pada server VPS kecil?
Dokumentasi resmi Python 3 menyatakan `@functools.cache` setara dengan `lru_cache(maxsize=None)` yang tidak pernah membuang entri lama. Jika fungsi dipanggil dengan argumen unik terus-menerus, misalnya ID pengguna atau teks prompt yang selalu berubah, kamus cache akan membesar tanpa henti hingga memenuhi RAM VPS. Gunakan `@functools.lru_cache(maxsize=128)` atau batas terukur lainnya.
:::

## Sumber {#s7}

- Python 3.15.3, [tracemalloc](https://docs.python.org/3/library/tracemalloc.html), diperbarui 16 Des 2026, dicek 17 Des 2026.
- Python 3.15.3, [functools.lru_cache dan functools.cache](https://docs.python.org/3/library/functools.html), diperbarui 16 Des 2026, dicek 17 Des 2026.
- Python 3.15.3, [sys.getsizeof](https://docs.python.org/3/library/sys.html), diperbarui 16 Des 2026, dicek 17 Des 2026.
- Python 3.15.3, [Glossary: generator iterator, generator expression](https://docs.python.org/3/glossary.html), diperbarui 16 Des 2026, dicek 17 Des 2026.
- NIST DADS, [complexity](https://xlinux.nist.gov/dads/HTML/complexity.html) (diubah 17 Desember 2004) dan [in-place sort](https://xlinux.nist.gov/dads/HTML/inplacesort.html) (diubah 15 Maret 2004), dicek 17 Des 2026.

## Artikel terkait {#s8}

- Sebelumnya: **E2, Time Complexity: Hitung Langkah Kode Python**.
- Berikutnya: **E4, List, Dict, Set, Stack, Queue: Pilih yang Tepat**.
- [Caching dan Rate Limiting untuk Aplikasi dan Agent AI](slug:caching-and-rate-limiting-for-ai-apps)
