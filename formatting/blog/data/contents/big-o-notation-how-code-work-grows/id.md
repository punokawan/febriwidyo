---
title: Big O: Membaca Pertumbuhan Kerja Kode
lead: Pahami notasi Big O untuk membaca pertumbuhan kerja kode Python saat data membesar, lengkap contoh O(1) sampai O(n^2), uji timeit, dan referensi resmi.
heroAlt: Diorama keramik krem di atas podium bulat bertepi coral: deretan blok data yang makin tinggi, pengukur langkah coral, dan pipa kaca coral yang menanjak lewat tangga ke kubah kaca berisi kurva pertumbuhan.
ctaKicker: // Ringkas
ctaTitle: Mau versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
---

:::quick
## Ringkasan cepat

1. Big O mengukur seberapa cepat jumlah langkah kerja kode bertambah ketika ukuran data `n` membesar, bukan berapa detik kode berjalan di satu laptop.
2. Menurut definisi NIST DADS, `f(n) = O(g(n))` adalah batas atas asimtotik yang mengabaikan konstanta pengali dan suku kecil saat `n` sangat besar.
3. Enam kelas pertumbuhan yang paling sering ditemui builder Python: `O(1)`, `O(log n)`, `O(n)`, `O(n log n)`, `O(n^2)`, dan `O(2^n)`.
4. `x in my_list` berbiaya `O(n)`, sedangkan `x in my_set` rata-rata `O(1)` di CPython menurut dokumentasi resmi Python 3.
5. Pakai Big O untuk menyaring pola lambat sejak awal, lalu konfirmasi trennya pada data bertingkat dengan modul bawaan `timeit`.
:::

## 0. Mengapa kode yang cepat di laptop bisa melambat saat data membesar {#s1}

Bayangkan prototipemu berjalan mulus untuk 50 data uji. Lalu kamu mengirim 50.000 baris log atau dokumen RAG ke fungsi yang sama, dan prosesnya macet. Kodenya tidak berubah. Yang berubah adalah ukuran data, dan sebagian kode ternyata bekerja jauh lebih keras ketika data membesar.

Mengukur dengan detik saja menyesatkan, karena hasilnya bergantung pada prosesor, memori, beban sistem, dan versi Python. Dua algoritma bisa tampak sama cepat di laptopmu pada data kecil, padahal salah satunya tumbuh jauh lebih curam. Big O menjawab pertanyaan yang lebih stabil: **kalau datanya jadi 10 kali lebih banyak, pekerjaannya jadi berapa kali lebih banyak?**

Big O tidak menggantikan pengukuran nyata. Pakai Big O untuk menyaring pola yang berbahaya sebelum menulis kode, lalu pakai pengukuran untuk memastikan.

## 1. Apa itu notasi Big O dan mengapa konstanta diabaikan {#s2}

Versi awamnya: Big O menggambarkan **bentuk kurva** pertumbuhan jumlah langkah terhadap ukuran data `n`.

Versi resminya, dari NIST Dictionary of Algorithms and Data Structures (entri diubah 6 September 2019, dicek 17 Des 2026): `f(n) = O(g(n))` berarti ada konstanta positif `c` dan `k` sehingga `0 <= f(n) <= c * g(n)` untuk semua `n >= k`. Dengan kata lain, `g(n)` adalah **batas atas asimtotik**: untuk `n` yang cukup besar, `f(n)` tidak akan melewati kelipatan `g(n)`.

Dari definisi itu lahir dua aturan penyederhanaan:

1. **Buang konstanta pengali.** `3n` dan `100n` sama-sama `O(n)`.
2. **Buang suku yang lebih kecil.** Contoh dari NIST: `n^2 + 3n + 4` adalah `O(n^2)`, karena suku `n^2` mendominasi saat `n` besar.

Dua klarifikasi yang sering membingungkan pemula:

- **Big O bukan Big Theta.** Big O adalah batas atas. Big Theta (NIST DADS, entri diubah 24 Februari 2016) adalah batas yang ketat dari atas dan bawah.
- **Big O bukan sinonim otomatis untuk kasus terburuk.** Big O adalah batas atas sebuah fungsi. Kamu bisa memakainya untuk kasus terbaik, rata-rata, atau terburuk. Dalam praktik, orang paling sering menerapkannya pada kasus terburuk agar sistem tetap aman.

## 2. Enam kelas pertumbuhan yang paling sering ditemui {#s3}

Tabel ini menunjukkan jumlah langkah kasar untuk tiga ukuran data. Angkanya hasil hitungan matematika, bukan hasil pengukuran di mesin tertentu.

| Kelas | Contoh operasi Python | n = 10 | n = 1.000 | n = 100.000 |
| :--- | :--- | :--- | :--- | :--- |
| `O(1)` | `items[0]`, `len(items)`, `l.append(x)` | 1 | 1 | 1 |
| `O(log n)` | pencarian biner pada data terurut | sekitar 3 | sekitar 10 | sekitar 17 |
| `O(n)` | `x in my_list`, satu loop `for` | 10 | 1.000 | 100.000 |
| `O(n log n)` | `l.sort()` | sekitar 33 | sekitar 10.000 | sekitar 1,7 juta |
| `O(n^2)` | dua loop bersarang atas data yang sama | 100 | 1.000.000 | 10 miliar |
| `O(2^n)` | mencoba semua subset | 1.024 | sekitar 10^301 | tak terbayangkan |

Operasi `l[k]`, `len(l)`, `l.append(x)`, `x in l`, dan `l.sort()` di atas diambil dari dokumentasi resmi Python 3.15.3, halaman "Time complexity of operations on built-in types" (terakhir diperbarui 16 Des 2026, dicek 17 Des 2026). Pencarian biner dan subset adalah contoh umum, bukan klaim dari halaman itu.

Cara membacanya: `O(1)` sampai `O(n log n)` umumnya aman saat data membesar. `O(n^2)` mulai terasa pada puluhan ribu item. `O(2^n)` hanya masuk akal untuk `n` yang sangat kecil.

## 3. Contoh Python sehari-hari: `O(1)` vs `O(n)` vs `O(n^2)` {#s4}

**Contoh 1: akses langsung, `O(1)`.** Berapa pun panjang daftarnya, dua baris ini mengerjakan jumlah langkah yang tetap.

```python
first = items[0]
count = len(items)
```

**Contoh 2: mencari item, `O(n)` lawan `O(1)` rata-rata.** `list` memeriksa elemen satu per satu dari awal. `set` memakai tabel hash, sehingga rata-rata langsung menuju slot yang tepat.

```python
found_in_list = target in items_list   # O(n)
found_in_set = target in items_set     # rata-rata O(1)
```

Dokumentasi Python mencatat bahwa kasus terburuk `set` adalah `O(n)` bila terjadi kolisi hash total. Pada data biasa, yang kamu temui adalah rata-rata `O(1)`.

**Contoh 3: mendeteksi duplikat, `O(n^2)` lawan `O(n)`.**

```python
def find_duplicates_nested(items):
    duplicates = set()
    for i in range(len(items)):
        for j in range(i + 1, len(items)):
            if items[i] == items[j]:
                duplicates.add(items[i])
    return list(duplicates)

def find_duplicates_set(items):
    seen = set()
    duplicates = set()
    for item in items:
        if item in seen:
            duplicates.add(item)
        else:
            seen.add(item)
    return list(duplicates)
```

Versi pertama membandingkan hampir setiap pasangan item, jadi langkahnya tumbuh seperti `n^2`. Versi kedua melewati data sekali dan hanya bertanya ke `set`, jadi tumbuh seperti `n`. Harganya adalah memori tambahan untuk `seen`, yang dibahas di E3.

## 4. Amati tren pertumbuhan sendiri memakai `timeit` {#s5}

Modul `timeit` (dokumentasi Python 3.15.3, dicek 17 Des 2026) punya `timeit.repeat(stmt, setup, repeat=5, number=1000000)`. Kita ambil nilai terkecil dari beberapa kali ulang supaya gangguan sesaat dari sistem tidak ikut terbaca.

:::command title="Laptop lokal, Python 3, berkas .py atau notebook"
```python
import timeit

for n in (500, 1000, 2000):
    sample = list(range(n)) + [n - 1]
    t_nested = min(timeit.repeat(lambda: find_duplicates_nested(sample), repeat=3, number=1))
    t_set = min(timeit.repeat(lambda: find_duplicates_set(sample), repeat=3, number=1))
    print(f"n={n}: nested={t_nested:.5f}s | set={t_set:.5f}s")
```
:::

Angka detik di mesinmu akan berbeda dari mesin orang lain, dan itu wajar. Yang kamu cari adalah **rasionya**: ketika `n` naik dua kali lipat, versi `set` yang `O(n)` seharusnya naik sekitar dua kali, sedangkan versi `nested` yang `O(n^2)` seharusnya naik sekitar empat kali. Kalau data naik 10 kali, bandingannya sekitar 10 kali lawan 100 kali.

Tiga langkah membaca Big O pada kodemu sendiri atau kode buatan AI:

1. **Tentukan `n`.** Apa yang membesar: jumlah baris, dokumen, atau pengguna?
2. **Hitung loop dan operasi tersembunyi.** Loop bersarang mengalikan. Satu baris seperti `x in my_list` di dalam loop menyembunyikan loop lain.
3. **Buang konstanta dan suku kecil.** Sisakan suku yang tumbuh paling cepat.

## 5. Checklist pemahaman sebelum lanjut ke E2 {#s6}

:::success
Kalau kelima butir ini bisa kamu centang, kamu siap ke E2.
:::

:::checklist
- Saya bisa menjelaskan mengapa Big O membahas pertumbuhan langkah, bukan detik.
- Saya bisa menyederhanakan `n^2 + 3n + 4` menjadi `O(n^2)` dan tahu alasannya.
- Saya mengenali enam kelas: `O(1)`, `O(log n)`, `O(n)`, `O(n log n)`, `O(n^2)`, `O(2^n)`.
- Saya tahu beda `x in list` dan `x in set`.
- Saya sudah menjalankan uji tren `timeit` dan membaca rasionya.
:::

## Tanya jawab {#faq}

:::faq
? Apakah Big O mengukur berapa detik kode Python selesai berjalan?
Tidak. Big O tidak mengukur durasi dalam detik karena waktu nyata berubah tergantung prosesor, memori, beban sistem operasi, dan versi Python. Big O mengukur pola pertumbuhan jumlah langkah kerja saat jumlah item data bertambah. Dengan cara ini, kamu bisa membandingkan dua algoritma secara adil sebelum menjalankan pengujian di mesin produksi.
? Mengapa konstanta dan suku kecil dihapus dalam notasi Big O?
Konstanta pengali dan suku berderajat rendah dihapus karena pengaruhnya mengecil saat ukuran input menjadi sangat besar. Sebagai contoh dari definisi NIST DADS, fungsi `n^2 + 3n + 4` disederhanakan menjadi `O(n^2)` sebab suku `n^2` mendominasi pertumbuhan langkah. Fokus Big O adalah bentuk kurva pertumbuhan, bukan hitungan operasi presisi pada data kecil.
? Apakah Big O selalu sama dengan kasus terburuk (worst case)?
Tidak selalu. Big O secara matematis berarti batas atas asimtotik dari suatu fungsi, bukan sinonim otomatis untuk kasus terburuk. Kamu bisa memakai notasi Big O untuk menyatakan batas atas pada kasus terbaik, kasus rata-rata, maupun kasus terburuk. Dalam praktik rekayasa sehari-hari, banyak orang memang paling sering menerapkan Big O pada kasus terburuk agar sistem tetap aman.
? Mengapa `x in list` jauh lebih lambat dibanding `x in set` saat data besar?
Menurut dokumentasi resmi Python 3 tentang kompleksitas tipe bawaan, pencarian `x in list` memeriksa elemen satu per satu dari awal hingga akhir sehingga berbiaya `O(n)`. Sebaliknya, `set` memakai tabel hash sehingga pencarian `x in set` rata-rata berbiaya `O(1)`. Pada ratusan ribu item, perbedaan pertumbuhan ini terasa langsung sebagai jeda yang nyata.
:::

## Sumber {#s7}

- NIST DADS, [big-O notation](https://xlinux.nist.gov/dads/HTML/bigOnotation.html), diubah 6 September 2019, dicek 17 Des 2026.
- NIST DADS, [Theta](https://xlinux.nist.gov/dads/HTML/theta.html), diubah 24 Februari 2016, dan [complexity](https://xlinux.nist.gov/dads/HTML/complexity.html) (diubah 17 Desember 2004), dicek 17 Des 2026.
- Python 3.15.3, [Time complexity of operations on built-in types](https://docs.python.org/3/builtins/time-complexity.html), diperbarui 16 Des 2026, dicek 17 Des 2026.
- Python 3.15.3, [timeit](https://docs.python.org/3/library/timeit.html), diperbarui 16 Des 2026, dicek 17 Des 2026.
- MIT OpenCourseWare, [6.006 Introduction to Algorithms, Spring 2020](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/pages/lecture-notes/), dicek 17 Des 2026.

## Artikel terkait {#s8}

- Berikutnya di Serial E: **E2, Time Complexity: Hitung Langkah Kode Python**.
- [Peta Dasar System Design untuk Pemula AI dan Builder](slug:system-design-basics-for-ai-builders)
- Vibe Coding yang Aman dan Terkendali: Alur Kerja Spec, Git, Tes Otomatis, dan Anti Bocor Rahasia
