// Fictional figures and scripted replies for the public landing page demo.
export const demoScenarios = [
  {
    key: 'stock',
    en: {
      title: 'Low stock',
      business: 'Bakery',
      question: 'I have 5.2 kg of flour. Is that enough for tomorrow?',
      answer:
        'Tomorrow’s planned batch needs 4 kg. That would leave 1.2 kg, below the 1.5 kg minimum you set. I’d top up before the next batch.',
      followUps: [
        [
          'How much should I buy?',
          'At least 0.3 kg to keep 1.5 kg on hand after the batch. Round up to the supplier’s pack size and check upcoming orders before buying more.',
        ],
        [
          'What if the delivery is late?',
          'At the current stock level, you can use 3.7 kg while keeping your 1.5 kg reserve. Plan a smaller batch or confirm when your supplier can deliver.',
        ],
      ],
    },
    id: {
      title: 'Stok menipis',
      business: 'Toko roti',
      question: 'Stok tepungku 5,2 kg. Cukup untuk produksi besok?',
      answer:
        'Produksi besok butuh 4 kg. Sisanya 1,2 kg, di bawah batas minimum 1,5 kg yang kamu tetapkan. Sebaiknya tambah stok sebelum produksi berikutnya.',
      followUps: [
        [
          'Perlu beli berapa?',
          'Minimal 0,3 kg agar stok setelah produksi tetap 1,5 kg. Bulatkan sesuai ukuran kemasan dan cek pesanan berikutnya sebelum membeli lebih banyak.',
        ],
        [
          'Kalau kirimannya terlambat?',
          'Kamu bisa memakai 3,7 kg sambil mempertahankan cadangan 1,5 kg. Pertimbangkan produksi lebih sedikit atau pastikan kapan pemasok bisa mengirim.',
        ],
      ],
    },
  },
  {
    key: 'margin',
    en: {
      title: 'Margin pressure',
      business: 'Home food business',
      question:
        'My product still sells for Rp20,000. What happened to my margin?',
      answer:
        'Your estimated unit cost went from Rp13,000 to Rp14,500. At the same selling price, gross margin dropped from 35% to 27.5%, before operating expenses.',
      followUps: [
        [
          'What price restores a 35% margin?',
          'The calculation gives about Rp22,308. At a rounded price of Rp22,500, gross margin is about 35.6%. Check whether customers will accept that change.',
        ],
        [
          'Can I keep the selling price?',
          'At Rp20,000, the unit cost would need to return to Rp13,000 to restore a 35% margin. Start by comparing ingredient and packaging costs in the recipe.',
        ],
      ],
    },
    id: {
      title: 'Margin turun',
      business: 'Usaha makanan rumahan',
      question: 'Harga jualku tetap Rp20.000. Kenapa marginnya turun?',
      answer:
        'Estimasi HPP naik dari Rp13.000 menjadi Rp14.500 per produk. Dengan harga jual yang sama, margin kotor turun dari 35% ke 27,5%, sebelum biaya operasional.',
      followUps: [
        [
          'Berapa harga untuk margin 35%?',
          'Hasil hitungnya sekitar Rp22.308. Kalau dibulatkan ke Rp22.500, margin kotornya sekitar 35,6%. Pertimbangkan apakah pelanggan bisa menerima kenaikan itu.',
        ],
        [
          'Bisa tetap pakai harga sekarang?',
          'Di harga Rp20.000, HPP perlu kembali ke Rp13.000 agar margin mencapai 35%. Mulai dengan membandingkan biaya bahan dan kemasan di resep.',
        ],
      ],
    },
  },
  {
    key: 'cash',
    en: {
      title: 'Cash planning',
      business: 'Catering',
      question: 'Can I spend Rp600,000 on supplies today?',
      answer:
        'You started with Rp900,000 and received Rp400,000. After setting aside the Rp850,000 payment due today, you have Rp450,000 available. The purchase would leave you Rp150,000 short.',
      followUps: [
        [
          'What should I pay first?',
          'Set aside today’s Rp850,000 obligation first. Then cover supplies you need for confirmed orders within the Rp450,000 available.',
        ],
        [
          'What if I split the purchase?',
          'With Rp450,000 available, you can buy that much today and defer the remaining Rp150,000 until cash comes in. Keep a reserve if other payments are due.',
        ],
      ],
    },
    id: {
      title: 'Rencana kas',
      business: 'Katering',
      question: 'Bisakah aku belanja Rp600.000 hari ini?',
      answer:
        'Saldo awal Rp900.000 dan kas masuk Rp400.000. Setelah menyisihkan pembayaran Rp850.000 yang jatuh tempo hari ini, sisa kasnya Rp450.000. Kamu masih kurang Rp150.000 untuk belanja itu.',
      followUps: [
        [
          'Mana yang dibayar dulu?',
          'Sisihkan pembayaran Rp850.000 yang jatuh tempo hari ini. Setelah itu, prioritaskan bahan untuk pesanan yang sudah pasti dengan kas Rp450.000 yang tersisa.',
        ],
        [
          'Bagaimana kalau belanjanya dibagi?',
          'Dengan kas Rp450.000, kamu bisa belanja sampai jumlah itu hari ini dan menunda sisa Rp150.000 sampai ada kas masuk. Sisakan cadangan jika masih ada tagihan lain.',
        ],
      ],
    },
  },
  {
    key: 'market',
    en: {
      title: 'Compare prices',
      business: 'Food stall',
      question:
        'Rice costs Rp14,800/kg from my supplier. Is the other offer cheaper?',
      answer:
        'The other quote is Rp14,000/kg plus Rp12,000 delivery. For 10 kg, that’s Rp152,000 total. Your current supplier charges Rp148,000 for the same amount with pickup, so the new offer costs Rp4,000 more.',
      followUps: [
        [
          'When does the other offer break even?',
          'At 15 kg, both options cost Rp222,000 using those terms. Above 15 kg, the delivery option gets cheaper per kilogram if the prices and fee stay the same.',
        ],
        [
          'What else should I compare?',
          'Check the rice grade, delivery timing, and how much you can store. Use the market price as a reference and compare it with the actual landed cost you’ll pay.',
        ],
      ],
    },
    id: {
      title: 'Bandingkan harga',
      business: 'Warung makan',
      question: 'Beras di pemasokku Rp14.800/kg. Penawaran lain lebih murah?',
      answer:
        'Penawaran lain Rp14.000/kg dengan ongkir Rp12.000. Untuk 10 kg totalnya Rp152.000. Pemasok sekarang Rp148.000 jika diambil sendiri, jadi penawaran baru lebih mahal Rp4.000.',
      followUps: [
        [
          'Kapan harganya sama?',
          'Pada 15 kg, kedua pilihan sama-sama Rp222.000. Di atas 15 kg, pilihan dengan ongkir lebih murah per kilogram jika harga dan ongkir tetap.',
        ],
        [
          'Apa lagi yang perlu dibandingkan?',
          'Cek kualitas beras, waktu pengiriman, dan kapasitas penyimpanan. Gunakan harga pasar sebagai referensi dan bandingkan dengan total biaya yang benar-benar kamu bayar.',
        ],
      ],
    },
  },
  {
    key: 'sales',
    en: {
      title: 'Read sales',
      business: 'Coffee shop',
      question: 'Sales are down today. Where should I start looking?',
      answer:
        'Orders fell from 50 to 40, while average order value stayed at Rp24,000. Sales fell from Rp1.2 million to Rp960,000. The first thing to check is why there were fewer orders.',
      followUps: [
        [
          'What should I compare first?',
          'Compare order counts for the same hours on similar days. Look for changes in opening hours, product availability, and when the decline began.',
        ],
        [
          'Would a discount solve it?',
          'Start with the cause. If a popular item was unavailable, restocking could address the problem more directly. A discount would also reduce what you earn per order.',
        ],
      ],
    },
    id: {
      title: 'Baca penjualan',
      business: 'Kedai kopi',
      question: 'Penjualan hari ini turun. Mulai cek dari mana?',
      answer:
        'Pesanan turun dari 50 ke 40, sementara rata-rata belanja tetap Rp24.000. Penjualan turun dari Rp1,2 juta ke Rp960.000. Mulai dengan mencari tahu kenapa pesanannya berkurang.',
      followUps: [
        [
          'Apa yang dibandingkan dulu?',
          'Bandingkan jumlah pesanan di jam yang sama pada hari sejenis. Cek perubahan jam buka, ketersediaan produk, dan kapan penurunan mulai terlihat.',
        ],
        [
          'Apakah diskon bisa membantu?',
          'Cari penyebabnya dulu. Kalau produk favorit habis, mengisi stok bisa lebih tepat sasaran. Diskon juga mengurangi pendapatan per pesanan.',
        ],
      ],
    },
  },
  {
    key: 'supplies',
    en: {
      title: 'Plan a restock',
      business: 'Laundry service',
      question: 'Detergent is running low. Can I wait until Friday to restock?',
      answer:
        'At 0.8 L per day, the 2 L you have will last about two and a half days. If Friday is three days away, arrange an earlier delivery or buy a small pack today.',
      followUps: [
        [
          'What is the minimum top-up?',
          'Three days use 2.4 L, so you’re short 0.4 L. Buy enough to cover that plus a reserve if order volume tends to vary.',
        ],
        [
          'How should I set a stock alert?',
          'Start with average use multiplied by supplier lead time. With a two-day lead time, that’s 1.6 L. Add a buffer for busy days.',
        ],
      ],
    },
    id: {
      title: 'Rencana restok',
      business: 'Jasa laundry',
      question: 'Deterjen hampir habis. Bisa tunggu sampai Jumat?',
      answer:
        'Dengan pemakaian 0,8 L per hari, stok 2 L bertahan sekitar dua setengah hari. Kalau Jumat masih tiga hari lagi, minta pengiriman lebih cepat atau beli kemasan kecil hari ini.',
      followUps: [
        [
          'Minimal perlu tambah berapa?',
          'Tiga hari menghabiskan 2,4 L, jadi kamu kurang 0,4 L. Tambahkan cadangan jika jumlah pesanan sering berubah.',
        ],
        [
          'Bagaimana cara atur batas stok?',
          'Kalikan pemakaian rata-rata dengan waktu tunggu pemasok. Kalau kiriman butuh dua hari, hasilnya 1,6 L. Tambahkan cadangan untuk hari ramai.',
        ],
      ],
    },
  },
  {
    key: 'assortment',
    en: {
      title: 'Prioritize inventory',
      business: 'Stationery shop',
      question: 'Should I reorder notebooks or folders first?',
      answer:
        'You have 8 notebooks left and sell about 5 a day. Folders have 20 left and sell about 2 a day. Notebooks are likely to run out sooner, so I’d reorder those first.',
      followUps: [
        [
          'How many notebooks for the next three days?',
          'At 5 per day, you need about 15. You already have 8, so order at least 7 more before accounting for pack sizes and a reserve.',
        ],
        [
          'What if I have a limited budget?',
          'Allocate enough for fast-moving items to cover confirmed demand and lead time. Delay restocking folders while there’s enough stock for roughly 10 days.',
        ],
      ],
    },
    id: {
      title: 'Prioritas belanja',
      business: 'Toko alat tulis',
      question: 'Sebaiknya restok buku tulis atau map dulu?',
      answer:
        'Stok buku tulis 8 dan penjualan rata-rata 5 per hari. Stok map 20 dan penjualan rata-rata 2 per hari. Buku tulis akan habis lebih cepat, jadi restok itu dulu.',
      followUps: [
        [
          'Butuh berapa buku untuk tiga hari?',
          'Dengan penjualan 5 per hari, kamu butuh sekitar 15. Stok sekarang 8, jadi beli minimal 7 lagi sebelum menyesuaikan ukuran paket dan cadangan.',
        ],
        [
          'Kalau anggaran terbatas?',
          'Sisihkan anggaran untuk barang yang cepat laku dan butuh segera. Restok map bisa ditunda selama stoknya cukup untuk kira-kira 10 hari.',
        ],
      ],
    },
  },
  {
    key: 'production',
    en: {
      title: 'Cost a batch',
      business: 'Craft business',
      question:
        'It costs Rp180,000 to make 12 items. Is Rp20,000 per item enough?',
      answer:
        'Estimated production cost is Rp15,000 per item. At Rp20,000, you keep Rp5,000 per item before other expenses, a gross margin of 25%.',
      followUps: [
        [
          'What price gives me a 30% gross margin?',
          'Divide Rp15,000 by 0.70. That gives about Rp21,429 per item. Check delivery, selling fees, and what customers are willing to pay before setting the final price.',
        ],
        [
          'How much do I earn if I sell the batch?',
          'If all 12 sell at Rp20,000, revenue is Rp240,000 and estimated gross profit is Rp60,000 before other expenses.',
        ],
      ],
    },
    id: {
      title: 'Hitung HPP',
      business: 'Usaha kerajinan',
      question:
        'Biaya produksi 12 barang Rp180.000. Cukup kalau dijual Rp20.000 per barang?',
      answer:
        'Estimasi HPP-nya Rp15.000 per barang. Di harga Rp20.000, laba kotornya Rp5.000 per barang sebelum biaya lain, dengan margin kotor 25%.',
      followUps: [
        [
          'Berapa harga untuk margin kotor 30%?',
          'Bagi Rp15.000 dengan 0,70. Hasilnya sekitar Rp21.429 per barang. Cek ongkir, biaya penjualan, dan harga yang bisa diterima pelanggan sebelum menetapkan harga akhir.',
        ],
        [
          'Berapa hasil kalau terjual semua?',
          'Kalau 12 barang terjual dengan harga Rp20.000, omzetnya Rp240.000 dan estimasi laba kotornya Rp60.000 sebelum biaya lain.',
        ],
      ],
    },
  },
];
