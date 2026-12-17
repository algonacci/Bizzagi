---
title: Kapan Chatbot WhatsApp Harus Memanggil Admin?
description: Kapan bot boleh menjawab sendiri dan kapan admin perlu turun tangan? Uji dengan contoh chat toko bunga dan ringkasan permintaan pelanggan.
date: 2026-12-17
keyword: chatbot WhatsApp untuk bisnis
cover_query: customer support headset office
cover: https://images.unsplash.com/photo-1712159018726-4564d92f3ec2?crop=entropy
cover_alt: "Staf layanan pelanggan memakai headset di depan komputer"
cover_author: "Vagaro"
cover_author_url: https://unsplash.com/@vagaro?utm_source=bizzagi&utm_medium=referral
cover_source_url: https://unsplash.com/photos/a-man-wearing-a-headset-sitting-in-front-of-a-computer-5skDrjF5EMw?utm_source=bizzagi&utm_medium=referral
---

Chatbot WhatsApp untuk bisnis sebaiknya menghubungkan pelanggan ke admin saat jawaban membutuhkan keputusan manusia, informasi yang belum tersedia, atau pengecekan pesanan yang tidak bisa dilakukan bot. Jika pelanggan langsung meminta bicara dengan staf, sediakan jalur itu sejak awal. Sertakan ringkasan agar ia bisa melanjutkan percakapan tanpa mengetik ulang ceritanya.

Ambil contoh toko bunga. Menjelang acara wisuda, ada dua pertanyaan yang terlihat hampir sama.

> Bisa kirim buket ke gedung wisuda besok pagi?

> Buket saya untuk wisuda besok pagi. Bisa ganti alamat kirimnya?

Pada pertanyaan pertama, orang tersebut mungkin baru mencari toko yang melayani daerah tertentu. Pada pertanyaan kedua, pelanggan sudah punya pesanan dan ingin mengubah instruksi pengiriman. Kalau bot hanya mengenali kata “kirim” dan “besok pagi”, keduanya bisa mendapat jawaban yang sama tentang jam operasional. Pelanggan kedua masih belum tahu apakah kurir akan datang ke alamat yang benar.

## Pilah jawaban berdasarkan wewenang toko

Kumpulkan pertanyaan yang sering diterima admin. Tulis ulang sebagai contoh tanpa nama, nomor kontak, atau alamat pelanggan. Di samping setiap pertanyaan, catat sumber jawaban dan siapa yang berwenang mengambil keputusan.

Untuk toko bunga tadi, daftar awalnya bisa seperti ini.

- **Jam buka toko.** Bot dapat menjawab dari jadwal yang berlaku. Kalau ada jadwal khusus selama musim wisuda, tentukan tanggal mulai dan berakhirnya.
- **Pilihan warna pita.** Bot dapat menjelaskan warna yang tercantum di katalog. Persediaan hari ini perlu dikonfirmasi jika bot tidak terhubung ke catatan stok terkini.
- **Permintaan tiba sebelum acara dimulai.** Admin perlu memeriksa kesiapan perangkai bunga dan jadwal kurir sebelum menyanggupi jam tertentu.
- **Perubahan alamat pesanan.** Teruskan kepada staf yang bisa memeriksa pesanan, melakukan verifikasi sesuai prosedur toko, dan mengonfirmasi perubahan kepada kurir.

Daftar ini bisa dipakai saat menyiapkan [agen AI untuk layanan pelanggan WhatsApp](/services/ai-whatsapp-support-agent). Bawa contoh percakapan yang mirip tetapi perlu ditangani oleh orang berbeda. Pasangan pertanyaan semacam itu membantu tim menguji apakah bot memahami tindakan yang diminta.

## Kapan bot cukup bertanya sekali lagi?

Ada kalanya satu pertanyaan pendek bisa memperjelas maksud pelanggan. Misalnya, seseorang menulis “Mau ganti bunga jadi mawar putih.” Ia mungkin sedang mempertimbangkan contoh di katalog atau ingin mengubah pesanan yang sudah dibayar.

Bot bisa menanyakan hal berikut.

> Apakah Anda sedang memilih buket atau ingin mengubah pesanan yang sudah dibuat?

Jika pelanggan masih memilih, bot dapat menunjukkan koleksi yang memakai mawar putih. Bila ia sudah memesan, sambungkan ke admin. Hindari meminta pelanggan memilih ulang jenis buket, tanggal acara, dan cara pengiriman lewat rangkaian menu yang panjang.

Coba uji juga jawaban yang tidak mengikuti pilihan kata di menu. “Tadi sudah transfer” memberi petunjuk bahwa ada transaksi yang perlu ditinjau. Bila bot tetap ragu setelah pertanyaan pertama, arahkan percakapan ke staf dan beri tahu bagian mana yang masih belum jelas.

## Jangan membuat pelanggan mengira perubahan sudah selesai

Perbedaan kecil dalam kalimat bisa mengubah tindakan pelanggan. Perhatikan contoh balasan ini.

> Baik, alamat pengiriman sudah diganti. Terima kasih.

Kalau bot baru menerima permintaan, pelanggan mungkin menganggap ia aman meninggalkan alamat lama. Padahal kurir bisa saja sudah berangkat. Bot perlu menyebutkan status yang benar-benar dapat diketahui.

Setelah sistem berhasil memasukkan percakapan ke antrean admin, balasan berikut lebih tepat.

> Permintaan perubahan alamat sudah masuk ke antrean admin pengiriman. Alamat lama masih tercatat sampai admin mengonfirmasi perubahan di chat ini.

Kalau pengalihan gagal, jangan tampilkan pesan tersebut. Sediakan cara lain untuk menghubungi toko sesuai kanal yang memang dijaga staf. Uji jalur ini saat toko tutup. Pelanggan perlu tahu kapan admin kembali bertugas dan apakah ada pilihan yang bisa ia ambil sebelum acara dimulai.

## Buat ringkasan yang membantu admin mengambil tindakan

Bayangkan admin membuka antrean dan hanya menemukan label “Pengiriman”. Ia tetap harus membaca seluruh percakapan untuk memahami mengapa kasus tersebut perlu segera ditangani. Ringkasan yang baik dapat ditulis dalam beberapa kalimat.

> Pelanggan ingin mengubah lokasi kirim buket untuk wisuda besok pagi. Ia sudah membuat pesanan. Bot belum memeriksa status kurir dan belum menjanjikan perubahan. Admin perlu memverifikasi pesanan dan memastikan apakah alamat masih bisa diperbarui.

Pisahkan keterangan pelanggan dari informasi yang sudah diperiksa staf. Bila seseorang mengatakan sudah membayar, tulis bahwa pelanggan menyampaikan hal tersebut. Biarkan petugas yang punya akses memeriksa catatan pembayaran. Hindari menyalin rincian transaksi ke grup umum untuk meminta bantuan.

Tentukan juga kapan bot harus berhenti mengirim balasan. Setelah admin mulai menangani percakapan, coba kirim pesan “terima kasih” dari akun uji. Perhatikan apakah bot masuk lagi dengan salam pembuka saat staf masih membahas alamat. Bila itu terjadi, perbaiki aturan perpindahan percakapan sebelum memperluas penggunaan bot.

## Coba satu kasus dengan beberapa cara bicara

Gunakan satu pesanan rekaan. Minta anggota tim bergantian menjadi pelanggan dan admin. Ulangi percakapan dalam beberapa bentuk berikut.

1. Pelanggan langsung meminta admin tanpa menjelaskan masalah.
2. Pelanggan bertanya tentang jam kirim, lalu menyebutkan bahwa pesanan sudah dibuat.
3. Pelanggan mengoreksi pesan sebelumnya. Ia ingin mengganti nama penerima saja dan tetap memakai alamat lama.
4. Pelanggan kembali bertanya setelah toko tutup karena belum menerima konfirmasi.
5. Pelanggan mengirim dua pesan berurutan saat admin baru mengambil alih.

Untuk setiap percobaan, periksa siapa yang menerima chat, apa yang masuk ke ringkasan, dan kalimat terakhir yang dibaca pelanggan. Pada percobaan ketiga, pastikan permintaan yang sudah dibatalkan tidak ikut terbawa sebagai pekerjaan aktif. Admin perlu melihat koreksi terakhir secara jelas.

## Rawat jawaban setelah bot mulai digunakan

Pilih satu orang yang bertanggung jawab memperbarui informasi publik seperti jam buka, pilihan produk, dan wilayah layanan. Saat ada perubahan, uji kembali pertanyaan lama. Pastikan staf juga tahu di mana mencari aturan internal jika mereka harus memberi pengecualian.

Untuk tim yang menyimpan banyak prosedur, [asisten pencarian dokumen internal](/services/internal-ai-knowledge-base) dapat membantu staf menemukan rujukan yang berlaku. Pisahkan dokumen untuk staf dari materi yang boleh dijadikan jawaban pelanggan.

Periksa juga janji di luar WhatsApp. Jika unggahan media sosial mengajak orang meminta pengiriman mendadak, admin perlu tahu promosi mana yang masih aktif. Gunakan [panduan menyiapkan pengelolaan media sosial](/blog/jasa-social-media-management) untuk menyepakati siapa yang memberi tahu tim layanan saat promosi berubah. Dengan begitu, orang yang datang dari unggahan terbaru tetap mendapat jawaban yang sesuai dengan kemampuan toko hari itu.
