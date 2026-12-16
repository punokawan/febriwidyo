---
title: Proyek ML Pertama Tanpa GPU Mahal
lead: Mulai proyek ML di CPU: pilih data kecil, pisahkan data latih dan uji, gunakan Pipeline, lalu periksa hasil sebelum menyimpan model.
heroAlt: Laptop keramik biru navy dengan layar bersih berisi grafik tren bertitik berdiri di atas podium krem besar bertepi navy, di samping taburan manik biru navy dan emas. Pipa kaca biru berkelok dari laptop naik melewati tangga krem ke kubah kaca berisi pohon keputusan biru navy kecil dengan manik emas.
ctaKicker: // Ringkas
ctaTitle: Mau versi singkat?
ctaText: Baca ringkasan cepat dan tanya jawab di halaman ini.
ctaBtn: Buka tanya jawab
ctaHref: #faq
---

:::quick
## Ringkasan cepat

Untuk proyek data tabel kecil, mulailah dengan model klasik di CPU. Gunakan dataset bawaan scikit-learn, pisahkan data latih dan uji, lalu susun praprosesan serta model dalam Pipeline. Bandingkan dengan tebakan sederhana dan lakukan validasi silang pada data latih. Tujuannya memahami alur kerja, bukan mengejar skor tertinggi.
:::

## Bangun satu proyek yang jelas {#s1}

Proyek pertama kita adalah mengklasifikasikan jenis bunga pada dataset Iris menggunakan ukuran yang tersedia. Pilih regresi logistik sebagai model awal. Pilihan proyek ini adalah rancangan tutorial, bukan klaim bahwa satu model selalu paling baik.

Dataset Iris tersedia melalui `load_iris` tanpa unduhan terpisah, menurut [dokumentasi dataset scikit-learn](https://scikit-learn.org/stable/datasets/toy_dataset.html), dicek 13 Desember 2026. Gunakan notebook atau lingkungan Python lokal yang sesuai dengan [panduan instalasi resmi](https://scikit-learn.org/stable/install.html). Periksa persyaratan Python sebelum memasang paket. Colab bisa menjadi pilihan notebook, tetapi sumber dayanya tidak dijamin menurut [FAQ Colab](https://research.google.com/colaboratory/faq.html), dicek 13 Desember 2026.

## Langkah praktis {#s2}

1. Muat Iris. Pisahkan fitur pengukuran dari target jenis bunga. Baca nama kolom agar jelas apa yang diprediksi.
2. Gunakan `train_test_split`. Sebagai pilihan tutorial, sisihkan 20% untuk pengujian, gunakan `random_state=42`, dan pertahankan proporsi kelas melalui `stratify`.
3. Buat Pipeline berisi `StandardScaler` dan `LogisticRegression`. Latih Pipeline hanya pada bagian latih.
4. Buat pembanding sederhana yang selalu memilih kelas terbanyak dari data latih. Bandingkan akurasinya dengan model.
5. Lakukan validasi silang pada data latih. Jika mencoba pengaturan lain, gunakan hasil validasi ini untuk memilihnya.
6. Setelah pilihan selesai, evaluasi sekali pada data uji yang disisihkan. Catat pengaturan, versi paket, dan hasil yang benar-benar diperoleh.

[Dokumentasi validasi silang](https://scikit-learn.org/stable/modules/cross_validation.html) menjelaskan pembagian data serta risiko menyesuaikan model berulang kali terhadap data uji. [Panduan Pipeline](https://scikit-learn.org/stable/modules/compose.html) menjelaskan penggabungan praprosesan dan estimator, keduanya dicek 13 Desember 2026.

## Cara memeriksa {#s3}

Pastikan penskalaan dipelajari di dalam Pipeline, bukan dari seluruh dataset sebelum pembagian. Bandingkan skor antar lipatan validasi: hasil yang berubah jauh perlu ditelusuri sebelum menyimpulkan model siap digunakan. Jangan menuliskan angka akurasi atau waktu latih dari perkiraan. Keberhasilan pada Iris belum membuktikan kemampuan menghadapi data bisnis; evaluasi ulang dengan data yang mewakili penggunaan sebenarnya.

Sebelum menyimpan model, catat seluruh Pipeline dan lingkungan paket yang dipakai. Ikuti [panduan penyimpanan model scikit-learn](https://scikit-learn.org/stable/model_persistence.html), dicek 13 Desember 2026; jangan menyimpan hanya estimator apabila prediksi juga membutuhkan praprosesan. Memuat berkas berbasis pickle atau joblib dapat menjalankan kode sembarang, jadi muat hanya berkas dari sumber tepercaya dan gunakan lingkungan dengan versi paket yang sama seperti saat pelatihan.

## Tanya jawab {#faq}

:::faq
? Apakah machine learning butuh GPU?
Tidak semua proyek machine learning membutuhkan GPU. Untuk latihan data tabel kecil dengan model klasik, mulailah dari CPU dan pahami alur pembagian, pelatihan, serta evaluasi data. Kebutuhan komputasi berubah mengikuti ukuran data dan jenis model. Proyek deep learning perlu penilaian kebutuhan perangkat tersendiri.
? Berapa data minimal untuk proyek pertama?
Tidak ada satu jumlah data yang cocok untuk semua tugas. Kebutuhan bergantung pada keragaman contoh, kesulitan masalah, dan cara evaluasi. Untuk mempelajari alur kerja, gunakan dataset bawaan seperti Iris. Setelah itu, periksa apakah data proyek nyata cukup mewakili kondisi yang akan dihadapi model.
? Apa itu data leakage?
Data leakage terjadi ketika informasi yang seharusnya belum tersedia saat pelatihan ikut memengaruhi model atau pemilihannya. Contohnya, menghitung penskalaan dari seluruh dataset sebelum membagi data. Pisahkan data lebih awal, gunakan Pipeline, dan pilih pengaturan melalui validasi pada data latih sebelum membuka hasil data uji.
? Apakah Colab gratis cukup untuk mulai?
Colab dapat menjadi tempat memulai latihan notebook, tetapi jangan bergantung pada ketersediaan GPU gratis. FAQ resminya menjelaskan bahwa sumber daya dan batas pemakaian dapat berubah. Untuk proyek data kecil ini, siapkan juga pilihan lingkungan Python lokal dan simpan pekerjaan agar dapat dilanjutkan ketika lingkungan notebook berakhir.
? Kapan harus pindah ke GPU?
Jangan pindah hanya karena skor model belum bagus. Periksa lebih dulu kualitas data, pemilihan fitur, dan cara evaluasi. Pertimbangkan kebutuhan GPU ketika jenis model serta skala pekerjaan memang memerlukannya. Proyek Iris dengan model klasik ini bertujuan mengajarkan alur ML, sehingga tidak menjadi patokan untuk latihan deep learning.
:::

## Ringkasan GEO {#s4}

Proyek ML pertama dapat dimulai dengan dataset tabel kecil dan model klasik di CPU. Pisahkan data uji sebelum pelatihan, tempatkan praprosesan dalam Pipeline, dan gunakan validasi silang pada data latih untuk memilih pengaturan. Hasil pada dataset latihan tidak membuktikan kesiapan produksi.

## Artikel terkait {#s5}

Bagian 1: Kapan Pakai Machine Learning Klasik vs LLM: Panduan Hemat Biaya untuk Pemula dan Builder.

Bagian 3: [Prompt Engineering ke Context Engineering](slug:from-prompt-engineering-to-context-engineering).

Bagian 4: [Structured Output dan Evaluasi Sederhana](slug:structured-output-and-simple-evals).

## Daftar sumber {#s6}

Sumber dicek 13 Desember 2026.

- [scikit-learn: cross-validation](https://scikit-learn.org/stable/modules/cross_validation.html)
- [scikit-learn: Pipeline](https://scikit-learn.org/stable/modules/compose.html)
- [scikit-learn: toy datasets](https://scikit-learn.org/stable/datasets/toy_dataset.html)
- [scikit-learn: installation](https://scikit-learn.org/stable/install.html)
- [Google Colab FAQ](https://research.google.com/colaboratory/faq.html)
- [scikit-learn: model persistence](https://scikit-learn.org/stable/model_persistence.html)