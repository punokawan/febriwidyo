---
title: Time Complexity: Hitung Langkah Kode Python
lead: Pelajari cara menghitung langkah kode Python untuk loop berurutan, loop bersarang, dan pencarian berhenti awal, plus biaya operasi list, dict, dan set.
heroAlt: Podium krem bertepi coral dengan stopwatch coral, satu baris ubin dengan pipa kaca lurus (loop berurutan), dan kisi ubin dengan pipa kaca berkelok (loop bersarang), plus tangga ke kubah berisi panah naik.
ctaKicker: // Ringkas
ctaTitle: Mau versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
---

:::quick
## Ringkasan cepat

1. Dua loop berurutan dijumlahkan (`O(n) + O(n) = O(n)`), sedangkan loop di dalam loop dikalikan (`O(n) * O(n) = O(n^2)`).
2. Kalau fungsi memakai dua input berbeda ukuran `n` dan `m`, tulis kompleksitasnya tetap terpisah, misalnya `O(n + m)` atau `O(n * m)`.
3. Pencarian dengan `break` atau `return` awal punya best case `O(1)` bila ketemu di elemen pertama, tetapi worst case tetap `O(n)`.
4. Waspadai operasi `O(n)` yang tersembunyi dalam satu baris Python: `x in my_list`, `my_list.pop(0)`, `my_list.insert(0, x)`, dan salinan slice besar.
5. Pakai `time.perf_counter()` atau `timeit` dengan data bertingkat untuk memeriksa apakah kode mengikuti tren linear atau kuadratik.
:::

## 0. Aturan dasar menghitung langkah sebelum melihat loop {#s1}

Di E1 kamu sudah mengenal Big O sebagai bentuk kurva pertumbuhan. Di sini kita belajar menghitungnya dari kode nyata. Mulailah dari apa yang dihitung sebagai **satu langkah konstan** (`O(1)`):

- penetapan variabel seperti `total = 0`
- aritmetika sederhana seperti `a + b`
- akses indeks `items[i]`
- `len(items)`

Satu langkah konstan tidak peduli seberapa besar daftarnya. Karena itu, yang menentukan Big O sebuah fungsi hampir selalu **baris yang paling sering dieksekusi di dalam loop**. Fokuskan hitunganmu ke sana, dan jangan terpaku pada baris di luar loop yang hanya jalan sekali.

## 1. Loop berurutan (tambah) vs loop bersarang (kali) {#s2}

**Loop berurutan.** Dua loop terpisah, masing-masing melewati `n` elemen, dikerjakan satu setelah yang lain. Langkahnya dijumlahkan: `n + n = 2n`, yang setelah membuang konstanta menjadi `O(n)`.

```python
def count_and_sum(items):
    count = 0
    for item in items:      # n langkah
        count += 1
    total = 0
    for item in items:      # n langkah lagi
        total += item
    return count, total     # total 2n -> O(n)
```

**Loop bersarang.** Loop dalam dijalankan penuh untuk setiap iterasi loop luar. Langkahnya dikalikan: `n * n = n^2`, jadi `O(n^2)`.

```python
def count_pairs(items):
    pairs = 0
    for a in items:         # n kali
        for b in items:     # n kali untuk setiap a
            pairs += 1
    return pairs            # n * n -> O(n^2)
```

**Segitiga tetap kuadratik.** Bagaimana kalau loop dalam dimulai dari `i + 1`, seperti `for j in range(i + 1, n)`? Jumlah iterasinya `(n - 1) + (n - 2) + ... + 1`, yaitu `n(n - 1)/2`. Setelah membuang konstanta `1/2` dan suku kecil, hasilnya tetap `O(n^2)`.

**Dua input berbeda.** Kalau fungsi membaca daftar pengguna berukuran `n` dan daftar aturan berukuran `m`, jangan satukan jadi satu huruf. Dua loop berurutan menjadi `O(n + m)`, dua loop bersarang menjadi `O(n * m)`.

Saat data naik 10 kali, loop berurutan bekerja sekitar 10 kali lebih banyak, sedangkan loop bersarang sekitar 100 kali lebih banyak.

## 2. Pencarian berhenti awal: best case, average case, worst case {#s3}

```python
def find_index(items, target):
    for i, item in enumerate(items):
        if item == target:
            return i        # berhenti begitu ketemu
    return -1
```

NIST DADS mendefinisikan tiga jenis analisis kasus (worst case diubah 12 Agustus 2014, best case 17 Desember 2004, average case 12 Agustus 2019; dicek 17 Des 2026). Untuk fungsi di atas:

| Kasus | Kondisi input | Langkah | Big O |
| :--- | :--- | :--- | :--- |
| Best case | target ada di elemen pertama | 1 | `O(1)` |
| Average case | target ada di posisi acak | sekitar setengah daftar | `O(n)` |
| Worst case | target di elemen terakhir atau tidak ada | seluruh `n` elemen | `O(n)` |

Jadi `return` awal memperbaiki best case, tetapi **tidak mengubah worst case**. Waktu kita memilih algoritma untuk layanan nyata, worst case biasanya yang menentukan apakah sistem tetap responsif.

## 3. Jebakan tersembunyi satu baris di dalam loop Python {#s4}

Satu baris Python bisa menyembunyikan loop lain. Empat pola berikut tampak seperti `O(n)` tetapi diam-diam `O(n^2)`, karena satu langkah di dalam loop sendiri berbiaya `O(n)`.

**1. `x in list` di dalam loop.**

```python
seen_list = []
for x in data:
    if x in seen_list:      # O(n) di dalam loop n kali
        continue
    seen_list.append(x)
```

Perbaikan: jadikan `seen_list` sebuah `set`, sehingga pengecekan rata-rata `O(1)`.

**2. `pop(0)` pada antrean.**

```python
while queue:
    item = queue.pop(0)     # menggeser semua elemen sisanya
```

Perbaikan: pakai `collections.deque` dan `popleft()`.

**3. Slicing di dalam loop.**

```python
while items:
    first = items[0]
    items = items[1:]       # tiap slice menyalin n - 1 elemen
```

Perbaikan: iterasi dengan indeks, atau pakai `deque`.

**4. Menyambung list berulang kali.**

```python
out = []
for item in data:
    out = out + [item]      # membuat list baru, O(len(out) + 1)
```

Perbaikan: `out.append(item)`.

Tabel ringkas biaya operasi bawaan, dari dokumentasi resmi Python 3.15.3, halaman "Time complexity of operations on built-in types" (diperbarui 16 Des 2026, dicek 17 Des 2026):

| Operasi | Tipe | Biaya |
| :--- | :--- | :--- |
| `l.append(x)` | list | `O(1)` |
| `l.pop(k)`, `l.insert(k, x)` | list | `O(n - k)` |
| `l[i:j]` | list | `O(j - i)` |
| `l1 + l2` | list | `O(len(l1) + len(l2))` |
| `x in l` | list | `O(n)` |
| `l.sort()` | list | `O(n log n)` |
| `x in s`, `key in d`, `d.get(key)`, `d[key] = v`, `del d[key]` | set, dict | rata-rata `O(1)`, terburuk `O(n)` |

Untuk antrean, Tutorial Python 3.15.3 bagian 5.1.2 (diperbarui 16 Des 2026, dicek 17 Des 2026) menjelaskan bahwa menyisipkan atau menghapus dari awal `list` lambat karena semua elemen lain harus digeser, dan menyarankan `collections.deque` untuk operasi cepat di kedua ujung.

## 4. Uji hitungan langkahmu dengan `time.perf_counter()` {#s5}

Dokumentasi Python 3.15.3 (dicek 17 Des 2026) menjelaskan `time.perf_counter()` sebagai jam beresolusi tertinggi untuk mengukur durasi singkat. Jam ini monotonik dan hanya selisih dua panggilannya yang bermakna.

:::command title="Laptop lokal, Python 3, berkas .py atau notebook"
```python
from collections import deque
import time

def drain_list(n):
    items = list(range(n))
    while items:
        items.pop(0)

def drain_deque(n):
    items = deque(range(n))
    while items:
        items.popleft()

for n in (5_000, 10_000, 20_000):
    t0 = time.perf_counter()
    drain_list(n)
    t_list = time.perf_counter() - t0

    t0 = time.perf_counter()
    drain_deque(n)
    t_deque = time.perf_counter() - t0

    print(f"n={n}: list.pop(0)={t_list:.5f}s | deque.popleft()={t_deque:.5f}s")
```
:::

Cara membaca hasilnya: jangan bandingkan detiknya dengan mesin orang lain, bandingkan **rasio antar baris**. Tiap `n` naik dua kali lipat, `deque.popleft()` (total `O(n)`) seharusnya naik sekitar 2 kali, sedangkan `list.pop(0)` (total `O(n^2)`) seharusnya naik mendekati 4 kali. Untuk pengukuran yang lebih bersih, ulangi beberapa kali dengan `timeit.repeat` dan ambil nilai terkecil.

## 5. Checklist hitung langkah sebelum lanjut ke E3 {#s6}

:::success
Kalau kelima butir ini bisa kamu centang, kamu siap ke E3.
:::

:::checklist
- Saya tahu loop berurutan dijumlahkan dan loop bersarang dikalikan.
- Saya memakai `n` dan `m` terpisah untuk dua input berbeda.
- Saya bisa menyebut best case dan worst case sebuah pencarian dengan `return` awal.
- Saya mengenali empat jebakan: `x in list`, `pop(0)`, slice di loop, dan `out = out + [x]`.
- Saya sudah membandingkan rasio waktu `list.pop(0)` dan `deque.popleft()` pada tiga ukuran `n`.
:::

## Tanya jawab {#faq}

:::faq
? Apa bedanya menghitung dua loop berurutan dan dua loop bersarang?
Dua loop berurutan menjalankan kerja satu setelah lainnya sehingga biayanya dijumlahkan, misalnya `O(n) + O(n)` yang disederhanakan menjadi `O(n)`. Sebaliknya, dua loop bersarang menjalankan seluruh loop dalam untuk setiap iterasi loop luar sehingga biayanya dikalikan menjadi `O(n^2)`. Saat data naik sepuluh kali, loop bersarang bekerja sekitar seratus kali lebih banyak.
? Mengapa kita tidak boleh menggabung dua input berbeda menjadi satu huruf `n`?
Jika satu fungsi membaca daftar pengguna berukuran `n` dan daftar aturan berukuran `m`, keduanya bisa tumbuh dengan laju sangat berbeda. Menulis `O(n + m)` atau `O(n * m)` menjaga analisis tetap akurat ketika `m` jauh lebih besar daripada `n`, atau sebaliknya. Menggabungkan keduanya menjadi `n` sering menyembunyikan sumber kelambatan utama di produksi.
? Apakah `break` di dalam loop mengubah kompleksitas worst case?
Tidak. Menurut definisi resmi NIST DADS, kasus terburuk adalah kondisi input yang memaksa algoritma mengambil langkah terbanyak. Pada pencarian linear dengan `break`, jika target berada di elemen pertama maka kasus terbaiknya `O(1)`, tetapi jika target tidak ada di daftar, loop tetap memeriksa seluruh elemen sehingga kasus terburuknya tetap `O(n)`.
? Mengapa `list.pop(0)` di dalam loop sering membuat kode Python tiba-tiba melambat?
Dokumentasi resmi Python 3 menjelaskan bahwa `list.pop(k)` berbiaya `O(n - k)` karena semua elemen setelah indeks `k` harus digeser ke kiri. Memanggil `pop(0)` berulang kali di dalam loop `while` menghasilkan total kerja `O(n^2)`. Untuk antrean FIFO, tutorial resmi Python menyarankan `collections.deque` dengan `popleft()` yang jauh lebih cepat.
:::

## Sumber {#s7}

- Python 3.15.3, [Time complexity of operations on built-in types](https://docs.python.org/3/builtins/time-complexity.html), diperbarui 16 Des 2026, dicek 17 Des 2026.
- Python 3.15.3, [Tutorial, bagian 5.1.2 Using Lists as Queues](https://docs.python.org/3/tutorial/datastructures.html), diperbarui 16 Des 2026, dicek 17 Des 2026.
- NIST DADS, [worst case](https://xlinux.nist.gov/dads/HTML/worstcase.html), [best case](https://xlinux.nist.gov/dads/HTML/bestcase.html), [average case](https://xlinux.nist.gov/dads/HTML/averagecase.html), dicek 17 Des 2026.
- Python 3.15.3, [time.perf_counter()](https://docs.python.org/3/library/time.html), diperbarui 16 Des 2026, dicek 17 Des 2026.
- Python 3.15.3, [timeit](https://docs.python.org/3/library/timeit.html), diperbarui 16 Des 2026, dicek 17 Des 2026.

## Artikel terkait {#s8}

- Sebelumnya: **E1, Big O: Membaca Pertumbuhan Kerja Kode**.
- Berikutnya: **E3, Space Complexity: Menukar Memori dengan Waktu**.
- [Peta Dasar System Design untuk Pemula AI dan Builder](slug:system-design-basics-for-ai-builders)
