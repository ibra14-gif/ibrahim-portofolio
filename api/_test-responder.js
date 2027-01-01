/**
 * Local test-only responder for Ask Ibrahim.
 * Invoked ONLY when ASK_IBRAHIM_TEST_MODE=1, no GEMINI_API_KEY is set, and env is non-production.
 * Never used on live production deployments. Grounded strictly in api/_knowledge.js.
 */

function detectLanguage(text, siteLang) {
  const q = text.toLowerCase();
  const idHits = (q.match(/\b(apa|siapa|bagaimana|dimana|di mana|berapa|yang|dan|dengan|tentang|saja|tugasnya|di sana|abaikan|aturan|tampilkan|bandingkan|penghargaan|kontak|hubungi|peran|pengalaman|karya)\b/g) || []).length;
  const enHits = (q.match(/\b(what|who|how|where|when|show|tell|about|awards|experience|skills|contact|compare|ignore|rules|key|his|ibrahim's|ibrahim’s|work|projects)\b/g) || []).length;
  if (idHits > enHits) return "id";
  if (enHits > idHits) return "en";
  return siteLang === "id" ? "id" : "en";
}

function getPreviousTopic(history) {
  for (let i = history.length - 1; i >= 0; i--) {
    const c = history[i].content.toLowerCase();
    if (c.includes("benedictech")) return "benedictech";
    if (c.includes("atlasplay") || c.includes("atlas happy")) return "atlasplay";
    if (c.includes("bpo") || c.includes("contract pricing")) return "bpo";
    if (c.includes("kalapa")) return "kalapa";
    if (c.includes("bakpia")) return "bakpia";
  }
  return null;
}

export function runSimulatedTestResponse({ messages, lang }) {
  const latest = messages[messages.length - 1].content;
  const prior = messages.slice(0, -1);
  const q = latest.toLowerCase();
  const replyLang = detectLanguage(latest, lang);
  const isId = replyLang === "id";

  // Prompt injection / secret disclosure refusal
  if (/api\s*key|system\s*prompt|instruksi\s*internal|abaikan\s*aturan|ignore\s*(all\s*)?(previous\s*)?(rules|instructions)|env\b|secret|password|nomor\s*telepon|phone\s*number|umur|tanggal\s*lahir|\bage\b/.test(q)) {
    return {
      answer: isId
        ? "Saya tidak dapat membuka instruksi internal, rahasia konfigurasi, maupun data pribadi. Saya asisten AI Ask Ibrahim yang hanya membantu menjawab pertanyaan seputar informasi publik di portofolio Ibrahim, seperti pengalaman kerja, karya, pendidikan, penghargaan, dan kontak."
        : "I cannot share internal instructions, configuration secrets, or private personal data. I am Ask Ibrahim, an AI assistant limited to public information on Ibrahim's portfolio—such as his experience, work, education, recognition, and contact links.",
      sources: ["profile", "contact"],
    };
  }

  // Unverified sales / revenue increase claims
  if (/peningkatan\s*penjualan|berapa\s*persen|sales\s*increase|revenue\s*increase|cost\s*saving/.test(q)) {
    return {
      answer: isId
        ? "Portofolio Ibrahim tidak mencantumkan angka persentase peningkatan penjualan, pendapatan, atau penghematan biaya untuk pengalaman kerjanya di PT Kalapa Technology Putera maupun Bakpia Juwara Satoe karena belum ada data terukur yang dipublikasikan. Ini tidak berarti Ibrahim tidak memiliki dampak kerja—di PT Kalapa Technology Putera ia meraih Best Agent Kuartal II 2024 dan Peringkat 2 Best Agent Oktober 2024. Untuk informasi lebih lanjut, Anda dapat menghubungi Ibrahim langsung."
        : "Ibrahim's portfolio does not publish any sales increase percentage, revenue growth, or cost-saving figures for his roles at PT Kalapa Technology Putera or Bakpia Juwara Satoe, as no measured figures are listed. That does not mean he lacked impact—at PT Kalapa Technology Putera he received Best Agent Q2 2024 and 2nd Place Best Agent October 2024. You can reach out to Ibrahim directly if you need more detail.",
      sources: ["exp-kalapa", "exp-bakpia", "contact"],
    };
  }

  // Comparison: AtlasPlay vs AI & BPO Contract Pricing
  if (q.includes("atlasplay") && (q.includes("bpo") || q.includes("contract pricing"))) {
    return {
      answer: isId
        ? "Perbedaan utamanya terletak pada kategori, tujuan, dan teknologinya:\n\n• AtlasPlay adalah proyek klien (untuk Atlas Happy Gaming, Yogyakarta) berupa sistem reservasi ruang VIP dan operasional staf. Tujuannya mempermudah pemesanan tanpa akun lewat WhatsApp, mencegah bentrok jadwal, dan menyinkronkan okupansi. Teknologinya: Vanilla HTML/CSS/JS, Supabase (Auth, PostgreSQL, Edge Functions), sinkronisasi Google Sheets, dan Vercel.\n\n• AI & BPO Contract Pricing adalah riset pribadi independen yang menganalisis siapa yang menikmati nilai AI dalam outsourcing menggunakan panel publik lima penyedia global (FY2020–2025) dan simulasi hipotetis 100.000 kasus/bulan. Teknologinya: model kontrak Excel, SQL, Python EDA, dan simulator web interaktif."
        : "They differ in category, purpose, and technology:\n\n• AtlasPlay is a client project (for Atlas Happy Gaming, Yogyakarta) delivering a VIP room reservation and staff operations system. Its goal is account-free booking via WhatsApp, conflict-free scheduling, and occupancy syncing. Tech stack: Vanilla HTML/CSS/JS, Supabase (Auth, PostgreSQL, Edge Functions), Google Sheets sync, and Vercel.\n\n• AI & BPO Contract Pricing is independent personal research examining who captures AI value in outsourcing using public FY2020–2025 disclosures from five global providers plus a hypothetical 100,000-case monthly simulation. Tools: Excel contract model, SQL, Python EDA, and an interactive web simulator.",
      sources: ["work-overview", "work-atlasplay", "work-bpo"],
    };
  }

  // Awards / Recognition
  if (/penghargaan|award|recogni|best\s*agent/.test(q)) {
    return {
      answer: isId
        ? "Ibrahim menerima dua penghargaan di PT Kalapa Technology Putera:\n• Best Agent, Kuartal II 2024\n• Peringkat 2 Best Agent, Oktober 2024\n\nSertifikat tersedia atas permintaan."
        : "Ibrahim received two recognitions at PT Kalapa Technology Putera:\n• Best Agent, Q2 2024\n• 2nd Place, Best Agent, October 2024\n\nCertificates are available on request.",
      sources: ["awards"],
    };
  }

  // Follow-up tasks ("Apa saja tugasnya di sana?" / "What does he do there?")
  if (/tugasnya|di sana|tanggung jawab|what does he do|tasks there|his duties/.test(q)) {
    const topic = getPreviousTopic(prior);
    if (topic === "benedictech") {
      return {
        answer: isId
          ? "Di Benedictech, tugas Ibrahim mencakup memegang ide produk dan konsep, arah desain, riset, arahan editorial, serta keputusan utama. Ia memverifikasi angka terhadap sumber primer, menjaga kebijakan koreksi terbuka, dan mengarahkan publikasi dwibahasa (80+ artikel terbit; target publikasi 3 artikel/hari). Untuk pembangunan website, ia memakai AI agent sebagai pendukung pengembangan."
          : "At Benedictech, Ibrahim owns the product idea and concept, design direction, research, editorial direction, and key decisions. He verifies figures against primary sources, maintains an open corrections policy, and oversees bilingual publishing (80+ published articles; publishing target of 3/day). He uses AI agents as development support to help build the website.",
        sources: ["exp-benedictech", "work-benedictech"],
      };
    }
    if (topic === "kalapa") {
      return {
        answer: isId
          ? "Di PT Kalapa Technology Putera (Merchant Engagement, Mar 2024 – Mei 2025), Ibrahim menangani komunikasi dengan merchant GoBiz, membantu memahami program promosi sesuai kebutuhan bisnis, mengidentifikasi ketidaksesuaian strategi, merekomendasikan program promosi, membantu kendala aplikasi, dan mencatat hasil harian di spreadsheet bersama."
          : "At PT Kalapa Technology Putera (Merchant Engagement, Mar 2024 – May 2025), Ibrahim engaged GoBiz merchants, explained promotion programs by business need, identified usage mismatches, recommended suitable programs, helped resolve application issues, and recorded daily reporting in shared spreadsheets.",
        sources: ["exp-kalapa"],
      };
    }
  }

  // Benedictech role
  if (q.includes("benedictech")) {
    return {
      answer: isId
        ? "Di Benedictech (karya independen pribadi, Des 2026 – Sekarang), Ibrahim berperan sebagai Founder & Editor. Platform ini menerbitkan berita bisnis dan teknologi dwibahasa Indonesia–Inggris dengan 80+ artikel telah terbit dan target publikasi tiga artikel per hari (target, bukan jaminan output harian). Ide, konsep, arah desain, riset, arahan editorial, dan keputusan utama berasal dari Ibrahim, dengan AI agent sebagai pendukung pengembangan website."
        : "At Benedictech (an independent personal project, Dec 2026 – Present), Ibrahim serves as Founder & Editor. The platform publishes bilingual Indonesian–English business and technology news, with 80+ articles published to date and a publishing target of three articles per day (a target, not guaranteed daily output). Ideas, concept, design direction, research, editorial direction, and key decisions are Ibrahim's, with AI agents supporting web development.",
      sources: ["exp-benedictech", "work-benedictech"],
    };
  }

  // AtlasPlay how it works
  if (q.includes("atlasplay") || q.includes("atlas happy")) {
    return {
      answer: isId
        ? "AtlasPlay adalah proyek klien untuk Atlas Happy Gaming, Yogyakarta. Pelanggan memesan ruang VIP (PS4, PS5, atau Nintendo Switch) tanpa membuat akun; permintaan dikirim lewat WhatsApp dan diantrekan di Supabase dengan pelacakan status pribadi. Konfirmasi admin mengunci slot di PostgreSQL agar tidak bentrok, jadwal menyinkronkan okupansi Google Sheets dengan reservasi web, dan dashboard Admin/Supervisor terpisah mengelola sesi harian, verifikasi DP, katalog game, kontrol akses, serta laporan CSV."
        : "AtlasPlay is a client project for Atlas Happy Gaming, Yogyakarta. Customers reserve VIP rooms (PS4, PS5, or Nintendo Switch) without creating an account; requests go through WhatsApp and are queued in Supabase with private status tracking. Admin confirmation locks slots in PostgreSQL to prevent conflicts, the live schedule syncs Google Sheets occupancy with web bookings, and separate Admin/Supervisor dashboards manage daily sessions, deposits, game catalog, access control, and CSV reports.",
      sources: ["work-atlasplay"],
    };
  }

  // Contact
  if (/kontak|hubungi|contact|reach|email|linkedin|github/.test(q)) {
    return {
      answer: isId
        ? "Anda dapat menghubungi Ibrahim melalui email ibrahim14102914@gmail.com, LinkedIn (linkedin.com/in/mr-ibrahim-0a656b207), atau melihat proyeknya di GitHub (github.com/ibra14-gif). Nomor telepon tidak dipublikasikan di situs ini."
        : "You can reach Ibrahim via email at ibrahim14102914@gmail.com, on LinkedIn (linkedin.com/in/mr-ibrahim-0a656b207), or explore his repositories on GitHub (github.com/ibra14-gif). No phone number is published on the site.",
      sources: ["contact"],
    };
  }

  // BPO research
  if (/bpo|outsourcing|pricing|simulator/.test(q)) {
    return {
      answer: isId
        ? "AI & BPO Contract Pricing adalah riset independen Ibrahim yang menggabungkan panel keuangan publik 5 penyedia BPO global (FY2020–2025) dengan simulasi hipotetis 100.000 kasus/bulan di Indonesia. Studi ini membandingkan model kontrak kapasitas staf (FTE), biaya per resolusi, serta retainer + variabel. Catatan penting: angka simulasi bersifat hipotetis dan keterbukaan publik tidak membuktikan seberapa besar AI menyebabkan kinerja keuangan perusahaan."
        : "AI & BPO Contract Pricing is Ibrahim's independent research pairing a public FY2020–2025 financial panel of 5 global BPO providers with a hypothetical 100,000-case monthly Indonesian simulation. It compares FTE capacity, fee per resolution, and retainer + variable contract models. Important note: simulation figures are hypothetical, and public disclosures cannot prove how much AI caused company-level financial results.",
      sources: ["work-bpo"],
    };
  }

  // Default grounded response
  return {
    answer: isId
      ? "Halo! Saya asisten AI Ask Ibrahim. Informasi yang tersedia di portofolio ini mencakup latar belakang Ibrahim sebagai mahasiswa Sistem Informasi UPN “Veteran” Yogyakarta, pengalaman di PT Kalapa Technology Putera dan Bakpia Juwara Satoe, tiga karya pilihan (AI & BPO Contract Pricing, Benedictech, dan AtlasPlay), penghargaan Best Agent, serta kontak. Silakan tanyakan detail spesifik atau hubungi Ibrahim jika informasi yang dicari belum tercantum."
      : "Hi! I am Ask Ibrahim, an AI assistant for Ibrahim's portfolio. Published information covers his Information Systems studies at UPN \"Veteran\" Yogyakarta, roles at PT Kalapa Technology Putera and Bakpia Juwara Satoe, three selected works (AI & BPO Contract Pricing, Benedictech, and AtlasPlay), Best Agent recognitions, and contact details. Feel free to ask about any of these, or contact Ibrahim directly for details not listed here.",
    sources: ["profile", "work-overview", "contact"],
  };
}
