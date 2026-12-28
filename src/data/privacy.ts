import type { LocaleKey } from "@/lib/catalog";

type Section = { title: string; body: string[]; list?: string[] };

export type PrivacyCopy = {
  title: string;
  description: string;
  eyebrow: string;
  h1: string;
  lead: string;
  updatedLabel: string;
  sections: Section[];
};

export const PRIVACY_UPDATED = "2026-12-28";

type Meta = { legalEntity: string; email: string; whatsappDisplay: string; address: string };

const id = (m: Meta): PrivacyCopy => ({
  title: "Kebijakan Privasi | Bizzagi",
  description: `Data yang diproses saat Anda membuka bizzagi.com, layanan pihak ketiga yang dimuat, dan cara memakai hak Anda menurut UU PDP. Dikelola ${m.legalEntity}.`,
  eyebrow: `KEBIJAKAN PRIVASI &middot; ${m.legalEntity}`,
  h1: "Kebijakan privasi bizzagi.com",
  lead: "Halaman ini menjelaskan data apa yang diproses saat Anda membuka situs ini, siapa yang memprosesnya, dan apa yang bisa Anda minta dari kami.",
  updatedLabel: "Terakhir diperbarui",
  sections: [
    {
      title: "1. Pengelola situs",
      body: [
        `bizzagi.com dikelola oleh ${m.legalEntity} dengan merek Bizzagi, beralamat di ${m.address}. Untuk data pribadi yang Anda kirim langsung kepada kami, ${m.legalEntity} adalah pengendali datanya.`,
      ],
    },
    {
      title: "2. Data yang diproses saat Anda berkunjung",
      body: [
        "Situs ini berupa halaman statis. Kami tidak punya akun pengguna, tidak memakai alat perekam sesi, dan tidak memasang iklan. Selain cookie Google Analytics yang dijelaskan di bagian 3, kami tidak memasang cookie sendiri.",
        "Seperti situs lain, browser Anda tetap mengirim data teknis setiap kali memuat halaman, misalnya alamat IP, jenis browser dan perangkat, halaman yang dibuka, dan waktu akses. Data ini diterima oleh penyedia layanan di bagian 3.",
        "Di halaman katalog, pilihan mode terang atau gelap disimpan di penyimpanan lokal browser Anda (kunci bizzagi-theme). Nilai ini tidak dikirim ke mana pun dan bisa Anda hapus lewat pengaturan browser.",
      ],
    },
    {
      title: "3. Layanan pihak ketiga yang dimuat",
      body: ["Setiap layanan di bawah menerima permintaan langsung dari browser Anda dan memprosesnya menurut kebijakan privasinya sendiri."],
      list: [
        "<strong>Cloudflare</strong>: menyajikan seluruh situs dan melindunginya dari lalu lintas berbahaya. Cloudflare menerima data teknis setiap permintaan.",
        "<strong>Cloudflare Web Analytics</strong>: menghitung statistik kunjungan, misalnya jumlah tampilan halaman dan negara asal. Menurut Cloudflare, layanan ini tidak memakai cookie.",
        `<strong>Google Analytics, lewat Google Tag Manager</strong>: menghitung kunjungan, klik pada tombol kontak, dan form yang terkirim. Kami tidak mengirim isi formulir, pesan WhatsApp, atau input kalkulator ke Google Analytics. Layanan ini memasang cookie dengan nama berawalan <code>_ga</code>, dan data kejadiannya disimpan 14 bulan. Fitur iklannya kami matikan. Pengunjung dari Wilayah Ekonomi Eropa, Inggris Raya, dan Swiss diukur tanpa cookie analitik. Bila tidak ingin dihitung, pasang <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer">add-on penolakan dari Google</a> di browser Anda.`,
        "<strong>Google Fonts</strong>: menyediakan huruf yang dipakai situs. Saat huruf dimuat, Google menerima alamat IP dan jenis browser Anda.",
        "<strong>Google Maps</strong>: peta lokasi kantor di bagian Kontak beranda. Peta ini dimuat dari Google, yang menerima alamat IP Anda dan dapat memasang cookie miliknya.",
        "<strong>WhatsApp</strong>: hanya dibuka bila Anda menekan tombol atau tautan WhatsApp. Percakapan selanjutnya tunduk pada kebijakan WhatsApp.",
        "<strong>Unsplash</strong>: menyediakan sebagian foto di halaman blog. Foto dimuat langsung dari Unsplash, yang menerima alamat IP dan jenis browser Anda.",
      ],
    },
    {
      title: "4. Form kontak dan form pemesanan",
      body: [
        "Form di beranda dan di halaman layanan tidak dikirim ke server kami. Isian Anda disusun menjadi pesan oleh browser, lalu WhatsApp dibuka di perangkat Anda. Pesan baru sampai kepada kami setelah Anda sendiri menekan kirim di WhatsApp.",
        "Bila Anda menghubungi kami lewat WhatsApp atau email, kami menerima isi pesan, nama, nomor, atau alamat email yang Anda kirim. Data itu kami pakai untuk menjawab pertanyaan, menyusun penawaran, dan menjalankan pesanan Anda.",
        "Data itu kami simpan selama dibutuhkan untuk menjawab pesan dan menjalankan pesanan Anda. Anda bisa meminta penghapusannya kapan saja lewat kontak di bagian 6.",
      ],
    },
    {
      title: "5. Hak Anda menurut UU PDP",
      body: ["Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi memberi Anda hak untuk, antara lain:"],
      list: [
        "mendapat informasi tentang tujuan dan dasar pemrosesan data Anda;",
        "mengakses dan meminta salinan data pribadi Anda yang kami simpan;",
        "memperbaiki data yang keliru atau tidak lengkap;",
        "meminta penghapusan data atau penghentian pemrosesannya;",
        "menarik persetujuan yang pernah Anda berikan;",
        "menunda atau membatasi pemrosesan;",
        "mengajukan keberatan atau gugatan bila hak Anda dilanggar.",
      ],
    },
    {
      title: "6. Cara menghubungi kami",
      body: [
        `Untuk pertanyaan atau permintaan tentang data pribadi Anda, kirim email ke <a href="mailto:${m.email}">${m.email}</a> atau WhatsApp ke ${m.whatsappDisplay}. Sebutkan permintaan Anda dan cara kami bisa menghubungi Anda kembali.`,
        "Bila isi halaman ini berubah, tanggal di atas ikut diperbarui.",
      ],
    },
  ],
});

const en = (m: Meta): PrivacyCopy => ({
  title: "Privacy Policy | Bizzagi",
  description: `What bizzagi.com processes when you visit, which third-party services load, and your rights under Indonesia's PDP Law. Run by ${m.legalEntity}.`,
  eyebrow: `PRIVACY POLICY &middot; ${m.legalEntity}`,
  h1: "Privacy policy for bizzagi.com",
  lead: "This page explains what data is processed when you open this site, who processes it, and what you can ask of us.",
  updatedLabel: "Last updated",
  sections: [
    {
      title: "1. Who runs this site",
      body: [
        `bizzagi.com is run by ${m.legalEntity} under the Bizzagi brand, located at ${m.address}. For personal data you send us directly, ${m.legalEntity} is the data controller.`,
      ],
    },
    {
      title: "2. Data processed when you visit",
      body: [
        "This site is made of static pages. We have no user accounts, use no session recording tools, and run no ads. Apart from the Google Analytics cookies explained in section 3, we set no cookies of our own.",
        "As with any website, your browser still sends technical data each time it loads a page, such as your IP address, browser and device type, the page opened, and the time of access. This data reaches the providers listed in section 3.",
        "On the catalog pages, your light or dark mode choice is kept in your browser's local storage (key bizzagi-theme). It is not sent anywhere, and you can clear it in your browser settings.",
      ],
    },
    {
      title: "3. Third-party services this site loads",
      body: ["Each service below receives requests straight from your browser and handles them under its own privacy policy."],
      list: [
        "<strong>Cloudflare</strong>: serves the whole site and protects it from malicious traffic. Cloudflare receives the technical data of every request.",
        "<strong>Cloudflare Web Analytics</strong>: counts visit statistics such as page views and country of origin. According to Cloudflare, it does not use cookies.",
        `<strong>Google Analytics, through Google Tag Manager</strong>: counts visits, clicks on contact buttons, and sent forms. We do not send form contents, WhatsApp messages or calculator inputs to Google Analytics. It sets cookies whose names start with <code>_ga</code>, and event data is kept for 14 months. We keep its advertising features off. Visitors in the European Economic Area, the UK, and Switzerland are measured without analytics cookies. If you do not want to be counted, install <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer">Google's opt-out add-on</a> in your browser.`,
        "<strong>Google Fonts</strong>: supplies the typefaces the site uses. When they load, Google receives your IP address and browser type.",
        "<strong>Google Maps</strong>: the office map in the Contact section of the home page. It loads from Google, which receives your IP address and may set its own cookies.",
        "<strong>WhatsApp</strong>: opens only when you press a WhatsApp button or link. The conversation that follows falls under WhatsApp's policy.",
        "<strong>Unsplash</strong>: supplies some of the photos on blog pages. They load straight from Unsplash, which receives your IP address and browser type.",
      ],
    },
    {
      title: "4. Contact form and order form",
      body: [
        "The forms on the home page and on service pages are not sent to our servers. Your browser turns what you type into a message and opens WhatsApp on your device. The message only reaches us after you press send in WhatsApp yourself.",
        "When you contact us through WhatsApp or email, we receive the message, name, number, or email address you send. We use it to answer your questions, prepare a quote, and carry out your order.",
        "We keep it for as long as we need it to answer you and carry out your order. You can ask us to delete it at any time through the contacts in section 6.",
      ],
    },
    {
      title: "5. Your rights under the PDP Law",
      body: ["Indonesia's Law Number 27 of 2022 on Personal Data Protection gives you the right to, among others:"],
      list: [
        "be told the purpose and basis for processing your data;",
        "access and get a copy of the personal data we hold about you;",
        "correct data that is wrong or incomplete;",
        "ask us to delete your data or stop processing it;",
        "withdraw consent you have given;",
        "delay or restrict processing;",
        "object or file a claim if your rights are violated.",
      ],
    },
    {
      title: "6. How to reach us",
      body: [
        `For questions or requests about your personal data, email <a href="mailto:${m.email}">${m.email}</a> or WhatsApp ${m.whatsappDisplay}. Tell us what you need and how we can reach you back.`,
        "If this page changes, the date above changes with it.",
      ],
    },
  ],
});

export const privacyCopy = (locale: LocaleKey, meta: Meta) => (locale === "en" ? en(meta) : id(meta));
