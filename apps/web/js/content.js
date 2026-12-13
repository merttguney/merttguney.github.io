/**
 * Sitenin tüm içeriği burada. Çevrilebilir her alan { tr, en } biçimindedir.
 * All site content lives here. Every translatable field is { tr, en }.
 */

export const profile = {
  name: "Mert Güney",
  initials: "mg",
  email: "k.mertguney@gmail.com",
  linkedin: "https://www.linkedin.com/in/merttguney/",
  github: "https://github.com/merttguney",
  cvUrl: "assets/Mert-Guney-CV.pdf",
  status: { tr: "AI Engineer · İstanbul", en: "AI Engineer · Istanbul" },
  // Başlık üç parçadır: önce, vurgulanan kelime (gradyanlı italik), sonra.
  headline: {
    tr: ["Modelleri sıfırdan yazıp, güvenle", "üretime", "taşıyorum."],
    en: ["I write models from scratch and ship them", "safely", "to production."]
  },
  lead: {
    tr: "Ben <strong>Mert Güney</strong>. Kurumsal ekiplerin gerçekten kullandığı yapay zekâ sistemleri geliştiriyorum: Text-to-SQL, RAG ve agentic iş akışları. Temelini de NumPy ile sıfırdan yazdığım sinir ağlarından alıyorum.",
    en: "I'm <strong>Mert Güney</strong>. I build AI systems enterprise teams actually use: Text-to-SQL, RAG and agentic workflows, grounded in neural networks I've written from scratch in NumPy."
  },
  specs: [
    { k: { tr: "Odak", en: "Focus" }, v: { tr: "Text-to-SQL · RAG", en: "Text-to-SQL · RAG" } },
    { k: { tr: "Yığın", en: "Stack" }, v: { tr: "Python · TypeScript · .NET", en: "Python · TypeScript · .NET" } },
    { k: { tr: "Altyapı", en: "Data" }, v: { tr: "PostgreSQL · pgvector", en: "PostgreSQL · pgvector" } },
    { k: { tr: "Eğitim", en: "Study" }, v: { tr: "Bilgisayar Müh. · Atlas Üni.", en: "Computer Eng. · Atlas Univ." } }
  ]
};

export const ticker = [
  { tr: "Text-to-SQL", en: "Text-to-SQL" },
  { tr: "Hibrit RAG", en: "Hybrid RAG" },
  { tr: "Agentic planlama", en: "Agentic planning" },
  { tr: "Bilgisayarlı görü", en: "Computer vision" },
  { tr: "Transformer'lar", en: "Transformers" },
  { tr: "Cihaz üstü yapay zekâ", en: "On-device AI" },
  { tr: "Fullstack", en: "Fullstack" },
  { tr: "Değerlendirme", en: "Evaluation" }
];

export const about = {
  heading: {
    tr: "Matematiği anlamadan modeli kullanmamayı seçen bir mühendisim. Bugün bu temelle kurumsal yapay zekâ sistemleri kuruyorum.",
    en: "I'm an engineer who'd rather understand the math before using the model. Today I use that foundation to build enterprise AI systems."
  },
  body: [
    {
      tr: "İstanbul Atlas Üniversitesi'nde Bilgisayar Mühendisliği okuyorum. Regresyondan CNN'e, oradan küçük bir GPT Transformer'a kadar modelleri hazır framework kullanmadan, saf NumPy ile yazarak öğrendim.",
      en: "I study Computer Engineering at Istanbul Atlas University. I learned models by writing them in pure NumPy, without high-level frameworks: from regression to CNNs to a small GPT Transformer."
    },
    {
      tr: "Bugün aynı titizliği üretim sistemlerine taşıyorum: LLM'in ürettiği her SQL'i bağımsız bir doğrulayıcıdan geçiren Text-to-SQL platformları, kaynağını gösteremediği cevabı vermeyen RAG asistanları. Benim için LLM'li bir sistem de sıradan bir yazılımdır: testi, ölçümü ve sınırlı yetkisi olmalı.",
      en: "Today I bring the same rigour to production: Text-to-SQL platforms where every model-written query passes an independent validator, and RAG assistants that won't answer without a source. To me a system with an LLM in it is still software: it needs tests, measurement and limited permissions."
    }
  ],
  facts: [
    { n: "14+", l: { tr: "GitHub projesi", en: "GitHub projects" } },
    { n: "13", l: { tr: "kişilik ekip yönetimi · HSD", en: "person team led · HSD" } },
    { n: "4", l: { tr: "sıfırdan yazılmış model ailesi", en: "model families from scratch" } }
  ],
  portrait: {
    caption: { tr: "Bilgisayar Müh. · TR / EN", en: "Computer Eng. · TR / EN" }
  }
};

export const approach = {
  intro: {
    tr: "Model seçimi genelde en son konuşulan şeydir. Önce problemi, verinin nereden geldiğini ve başarının nasıl ölçüleceğini netleştiririm.",
    en: "Choosing the model is usually the last conversation. First I pin down the problem, where the data comes from and how success will be measured."
  },
  steps: [
    {
      t: { tr: "Problemi tanımla", en: "Define" },
      d: { tr: "İş ekibiyle birlikte soruyu, en pahalı hata türünü ve başarı ölçütünü yazıya dök.", en: "Write down the question, the costliest failure mode and the success metric with the business team." }
    },
    {
      t: { tr: "Veriyi anla", en: "Understand data" },
      d: { tr: "Şemayı, yetkileri ve doğru cevabın neye dayanması gerektiğini çıkar.", en: "Map the schema, the permissions and what a correct answer must be grounded in." }
    },
    {
      t: { tr: "Kodla sınırla", en: "Constrain in code" },
      d: { tr: "Kurallar ve güvenlik kodda yaşar; model yalnızca değer kattığı yerde çalışır.", en: "Rules and security live in code; the model only works where it adds value." }
    },
    {
      t: { tr: "Ölç", en: "Measure" },
      d: { tr: "Golden set ve regresyon testleri, bir şey yayına çıkmadan önce hazırdır.", en: "Golden sets and regression tests exist before anything ships." }
    },
    {
      t: { tr: "Teslim et", en: "Ship" },
      d: { tr: "Salt-okunur bağlantı, audit log, izleme ve anlaşılır dokümantasyonla teslim.", en: "Delivered with read-only access, audit logs, monitoring and clear docs." }
    }
  ],
  principles: [
    {
      icon: "lock",
      t: { tr: "Yetki prompt'ta değil, veri katmanında", en: "Permissions in the data layer, not the prompt" },
      d: { tr: "Erişim kontrolü SQL katmanında ve arama filtrelerinde uygulanır; şüphede her zaman kapalı kalır.", en: "Access control is enforced in the SQL layer and search filters, and fails closed." }
    },
    {
      icon: "check",
      t: { tr: "Üretici ile doğrulayıcı ayrı", en: "Generator and validator apart" },
      d: { tr: "LLM ne üretirse üretsin bağımsız bir AST doğrulayıcısından geçmek zorunda.", en: "Whatever the LLM writes still has to pass an independent AST validator." }
    },
    {
      icon: "quote",
      t: { tr: "Kaynak yoksa cevap yok", en: "No source, no answer" },
      d: { tr: "Bağlam soruyu cevaplamıyorsa sistem 'bilmiyorum' der; atıflar programatik seçilir.", en: "If the context doesn't answer the question the system says so; citations are chosen programmatically." }
    },
    {
      icon: "chart",
      t: { tr: "Ölçmeden iyileştirme yok", en: "No improvement without measurement" },
      d: { tr: "Her değişiklik öncesi/sonrası değerlendirme ile ölçülür, kararlar gerekçesiyle yazılır.", en: "Every change is measured before and after; decisions are written down with their reasons." }
    },
    {
      icon: "layers",
      t: { tr: "Koddan ayrılmış alan bilgisi", en: "Domain knowledge out of the code" },
      d: { tr: "Müşteriye özgü kurallar konfigürasyonda durur; motor hiçbir tablo adı bilmez.", en: "Customer-specific rules live in configuration; the engine knows no table names." }
    },
    {
      icon: "cpu",
      t: { tr: "Önce temeli anla", en: "Understand the foundations first" },
      d: { tr: "Geri yayılımı elle yazmış olmak, üretimdeki bir hatayı çok daha hızlı bulmamı sağlıyor.", en: "Having written backprop by hand makes production bugs much faster to find." }
    }
  ]
};

export const featured = [
  {
    tag: { tr: "Kurumsal · Text-to-SQL", en: "Enterprise · Text-to-SQL" },
    title: { tr: "Kurumsal Analitik Copilot", en: "Enterprise Analytics Copilot" },
    desc: {
      tr: "İş kullanıcılarının operasyonel veritabanlarını Türkçe doğal dille, yalnızca rollerinin izin verdiği kapsamda sorgulayabildiği güvenli bir Text-to-SQL platformu.",
      en: "A secure Text-to-SQL platform that lets business users query operational databases in Turkish natural language, strictly within what their role allows."
    },
    bullets: [
      { tr: "Rol bazlı yetki, <b>fail-closed</b> politika ve satır filtresi enjeksiyonu (RLS)", en: "Role-based policy, <b>fail-closed</b>, with row-filter injection (RLS)" },
      { tr: "Bağımsız üretici ve doğrulayıcı; her red gerekçesiyle <b>repair loop</b>'a döner", en: "Independent generator and validator; every rejection feeds a <b>repair loop</b>" },
      { tr: "Koddan ayrık <b>domain pack</b> sistemi ve uçtan uca audit log", en: "<b>Domain packs</b> kept out of the code, with an end-to-end audit log" }
    ],
    stack: ["FastAPI", "sqlglot", "ASP.NET Core", "React", "PostgreSQL"],
    pipeline: [
      { s: { tr: "Guardrail", en: "Guardrail" }, m: "injection · length" },
      { s: { tr: "Rol politikası", en: "Role policy" }, m: "fail-closed" },
      { s: { tr: "Şema RAG", en: "Schema RAG" }, m: "embed · keyword" },
      { s: { tr: "SQL üretimi", en: "SQL generation" }, m: "LLM" },
      { s: { tr: "AST doğrulama + lint", en: "AST validation + lint" }, m: "SELECT only", warn: true },
      { s: { tr: "EXPLAIN + salt-okunur", en: "EXPLAIN + read-only" }, m: "audit" }
    ]
  },
  {
    tag: { tr: "Ürün · Text-to-SQL", en: "Product · Text-to-SQL" },
    title: { tr: "Veritabanınla Türkçe konuş", en: "Talk to your database in Turkish" },
    desc: {
      tr: "Herhangi bir sektörden müşterinin veritabanına bağlanan, API ile her platforma gömülebilen veri asistanı. Veri ağdan çıkmaz, yetkiler role göre uygulanır.",
      en: "A data assistant that connects to any customer's database and embeds into any platform through an API. Data never leaves the network; permissions follow the user's role."
    },
    bullets: [
      { tr: "Saf çekirdek + port/adapter mimarisi, <b>6 katman sözleşmesi</b> ile denetlenir", en: "Pure core with ports and adapters, enforced by <b>6 layering contracts</b>" },
      { tr: "Satır/kolon kapsamlı erişim politikası ve atlatma korpusu ile test", en: "Row- and column-scoped access policy, tested against a bypass corpus" },
      { tr: "PostgreSQL 16/17/18 matrisi, mypy strict, hermetik test paketi", en: "PostgreSQL 16/17/18 matrix, mypy strict, hermetic test suite" }
    ],
    stack: ["Python 3.12", "sqlglot", "Alembic", "Docker", "uv"],
    pipeline: [
      { s: { tr: "Semantik model", en: "Semantic model" }, m: "introspection" },
      { s: { tr: "Erişim politikası", en: "Access policy" }, m: "row · column" },
      { s: { tr: "SQL doğrulayıcı", en: "SQL validator" }, m: "AST", warn: true },
      { s: { tr: "Satır güvenliği ikamesi", en: "Row-security rewrite" }, m: "RLS" },
      { s: { tr: "Salt-okunur yürütme", en: "Read-only execution" }, m: "connector" }
    ]
  },
  {
    tag: { tr: "Cihaz üstü · RAG", en: "On-device · RAG" },
    title: { tr: "Foundry Local RAG asistanı", en: "Foundry Local RAG assistant" },
    desc: {
      tr: "Ses kayıtlarını, PDF'leri ve notları indeksleyip soru sorulabilen kişisel bilgi asistanı. Transkripsiyon, embedding ve cevap üretimi tamamen cihazda çalışıyor.",
      en: "A personal knowledge assistant over voice notes, PDFs and notes. Transcription, embeddings and generation all run on-device."
    },
    bullets: [
      { tr: "pgvector + tsvector sonuçları <b>RRF</b> ile birleşir, cross-encoder ile yeniden sıralanır", en: "pgvector + tsvector fused with <b>RRF</b>, then cross-encoder reranked" },
      { tr: "Uydurmaya karşı iki katman: alaka kapısı ve bağlam denetimi", en: "Two layers against hallucination: a relevance gate and a context check" },
      { tr: "Microsoft AI Innovators yaz programında geliştirildi", en: "Built during the Microsoft AI Innovators summer program" }
    ],
    stack: ["Foundry Local", "whisper-small", "qwen2.5", "pgvector", "Python"],
    link: "https://github.com/merttguney/MicrosoftFoundryLocalRag",
    pipeline: [
      { s: { tr: "Ses / PDF alımı", en: "Audio / PDF ingest" }, m: "whisper" },
      { s: { tr: "Parçala + embed", en: "Chunk + embed" }, m: "1024d" },
      { s: { tr: "Hibrit arama", en: "Hybrid search" }, m: "RRF" },
      { s: { tr: "Rerank + bağlam denetimi", en: "Rerank + context check" }, m: "cross-encoder", warn: true },
      { s: { tr: "Atıflı cevap", en: "Cited answer" }, m: "inspector" }
    ]
  },
  {
    tag: { tr: "Canlıda · E-ticaret", en: "Live · E-commerce" },
    title: { tr: "Satış ve destek asistanı", en: "Sales & support assistant" },
    desc: {
      tr: "Bir aydınlatma e-ticaret sitesi için canlıda çalışan RAG asistanı. Ürünü bulur, sorulara katalogdan cevap verir ve seçilen avizeyi kullanıcının kendi odasında gösterir.",
      en: "A RAG assistant running live on a lighting e-commerce store. It finds products, answers from the catalogue and renders the chosen chandelier in the shopper's own room."
    },
    bullets: [
      { tr: "Hibrit RAG + URL/SKU ile birebir ürün açma ve ürün carousel'i", en: "Hybrid RAG + exact URL/SKU open with a product carousel" },
      { tr: "<b>“Mekanında Gör”</b>: görsel üretimle ürünü odaya yerleştirme", en: "<b>“See it in your room”</b>: image generation places the product in the room" },
      { tr: "Tek satır <code>embed.js</code> ile mağazaya entegrasyon, golden RAG değerlendirmesi", en: "One-line <code>embed.js</code> integration and a golden RAG eval" }
    ],
    stack: ["Next.js", "TypeScript", "Supabase pgvector", "Vercel AI SDK", "Playwright"],
    pipeline: [
      { s: { tr: "Katalog scrape + sync", en: "Catalogue scrape + sync" }, m: "Playwright" },
      { s: { tr: "Embed + upsert", en: "Embed + upsert" }, m: "pgvector" },
      { s: { tr: "Hibrit getirme", en: "Hybrid retrieval" }, m: "SKU · URL" },
      { s: { tr: "Cevap + ürün kartları", en: "Answer + product cards" }, m: "stream" },
      { s: { tr: "Mekanında Gör", en: "See it in your room" }, m: "image", warn: true }
    ]
  }
];

export const moreProjects = [
  {
    title: { tr: "Dermaison · çok dilli eczane e-ticareti", en: "Dermaison · multilingual pharmacy store" },
    d: { tr: "Next.js 16 + Supabase, TR/EN/RU/AR (RTL), Iyzico ödeme ve RAG sohbet asistanı.", en: "Next.js 16 + Supabase, TR/EN/RU/AR (RTL), Iyzico checkout and a RAG chat assistant." }
  },
  {
    title: { tr: "Mini GPT Transformer", en: "Mini GPT Transformer" },
    d: { tr: "Türkçe metin tamamlama için attention ve tokenizasyon sıfırdan, NumPy ile.", en: "Attention and tokenisation from scratch in NumPy, for Turkish text completion." },
    link: "https://github.com/merttguney/Deepp_Transformers"
  },
  {
    title: { tr: "Sıfırdan CNN · melanom sınıflandırıcı", en: "CNN from scratch · melanoma classifier" },
    d: { tr: "Dermoskopi görüntülerinde melanom/nevüs ayrımı; konvolüsyon ve geri yayılım elle yazıldı.", en: "Melanoma vs nevus on dermoscopy images; convolution and backprop written by hand." },
    link: "https://github.com/merttguney/convolutional-neural-network-from-scratch-deepp"
  },
  {
    title: { tr: "Sıfırdan YSA · XOR", en: "ANN from scratch · XOR" },
    d: { tr: "Yapay sinir ağı ile XOR problemi, saf NumPy.", en: "An artificial neural network solving XOR in pure NumPy." },
    link: "https://github.com/merttguney/artificial-neural-network-from-scratch-deepp"
  },
  {
    title: { tr: "Sıfırdan regresyon", en: "Regression from scratch" },
    d: { tr: "Lineer ve lojistik regresyon; OOP ve tek sorumluluk ilkesiyle.", en: "Linear and logistic regression, built with OOP and single responsibility." },
    link: "https://github.com/merttguney/regression-deepp"
  },
  {
    title: { tr: "ML ile oltalama URL tespiti", en: "ML phishing URL detector" },
    d: { tr: "LR, karar ağacı ve random forest karşılaştırması; MEF Üniversitesi Avrupa AI-Siber Güvenlik Çalıştayı'nda sunuldu.", en: "LR vs decision tree vs random forest; presented at the European AI-Cybersecurity Workshop, MEF University." }
  },
  {
    title: { tr: "AI SEO & çeviri aracı", en: "AI SEO & translation tool" },
    d: { tr: "OpenAI ve Gemini ile çok dilli, SEO uyumlu ürün metadata'sı üretimi.", en: "Multilingual, SEO-friendly product metadata with OpenAI and Gemini." }
  },
  {
    title: { tr: "RabbitMQ e-posta servisi", en: "RabbitMQ email service" },
    d: { tr: "Asenkron bildirimler için kuyruk tabanlı TypeScript servisi.", en: "A queue-based TypeScript service for async notifications." },
    link: "https://github.com/merttguney/rabbitmq-email-ts"
  }
];

export const experience = [
  {
    period: { tr: "2026 — Günümüz", en: "2026 — Present" },
    current: true,
    title: { tr: "AI Engineer", en: "AI Engineer" },
    org: "IC Holding",
    d: {
      tr: "Kurumsal Text-to-SQL platformunun geliştirilmesinde yer alıyorum: rol bazlı yetki, şema RAG'ı, SQL doğrulama ve değerlendirme katmanları.",
      en: "I work on the enterprise Text-to-SQL platform: role-based policy, schema RAG, SQL validation and evaluation layers."
    },
    bullets: [
      { tr: "Agentic sorgu planlama ve repair loop ile üretim hattı", en: "Generation pipeline with agentic query planning and a repair loop" },
      { tr: "Domain pack sistemi: müşteriye özgü her şey konfigürasyonda", en: "Domain pack system: everything customer-specific lives in config" }
    ]
  },
  {
    period: { tr: "Oca 2026 — Günümüz", en: "Jan 2026 — Present" },
    title: { tr: "AI Developer Intern", en: "AI Developer Intern" },
    org: "Deepp AI Technologies",
    d: {
      tr: "Makine öğrenmesinin matematiksel temellerine odaklanarak regresyon, YSA, CNN ve Transformer'ı yalnızca NumPy ve Pandas ile sıfırdan yazdım.",
      en: "Focused on the mathematical foundations of ML: regression, ANN, CNN and a Transformer written from scratch with only NumPy and Pandas."
    }
  },
  {
    period: { tr: "Yaz 2026", en: "Summer 2026" },
    title: { tr: "Microsoft AI Innovators", en: "Microsoft AI Innovators" },
    org: { tr: "Yaz programı", en: "Summer program" },
    d: {
      tr: "Programda Foundry Local üzerinde tamamen cihazda çalışan, atıflı cevap veren bir RAG asistanı geliştirdim.",
      en: "During the program I built a fully on-device RAG assistant with cited answers on Foundry Local."
    }
  },
  {
    period: { tr: "Eki 2025 — Günümüz", en: "Oct 2025 — Present" },
    title: { tr: "Teknik Gelişim & Eğitim Komite Lideri", en: "Tech Dev & Education Committee Lead" },
    org: "Huawei Student Developers · Atlas",
    d: {
      tr: "13 kişilik ekibi yönetiyorum. YABUTEK Atlas ile ML 101 çalıştayını düzenledim ve lineer/lojistik regresyonu uygulamalı anlattım.",
      en: "I lead a team of 13. Organised an ML 101 workshop with YABUTEK Atlas and taught linear/logistic regression hands-on."
    }
  },
  {
    period: { tr: "Haz 2025 — Eyl 2025", en: "Jun 2025 — Sep 2025" },
    title: { tr: "Backend & AI Developer Intern", en: "Backend & AI Developer Intern" },
    org: "Pi Mask / IB Group",
    d: {
      tr: "E-ticaret için RAG chatbot prototipi, RabbitMQ ile e-posta servisi, ElasticSearch ürün indeksleme ve OpenAI/Gemini ile SEO-çeviri aracı geliştirdim.",
      en: "Built an e-commerce RAG chatbot prototype, a RabbitMQ email service, ElasticSearch product indexing and an OpenAI/Gemini SEO-translation tool."
    }
  }
];

export const education = [
  {
    period: "2023 —",
    t: { tr: "Bilgisayar Mühendisliği (İngilizce)", en: "Computer Engineering (English)" },
    o: { tr: "İstanbul Atlas Üniversitesi", en: "Istanbul Atlas University" }
  },
  {
    period: "2025",
    t: { tr: "Yapay Zekâ ve Veri Bilimi Uzmanlık Eğitimi", en: "AI & Data Science Expertise Training" },
    o: { tr: "Siliconmade Academy", en: "Siliconmade Academy" }
  },
  {
    period: "2024",
    t: { tr: "Backend Yazılım Uzmanlık Eğitimi", en: "Backend Software Expertise Training" },
    o: { tr: "Siliconmade Academy", en: "Siliconmade Academy" }
  }
];

export const highlight = {
  tag: { tr: "Sunum · 2025", en: "Talk · 2025" },
  t: { tr: "ML ile oltalama URL tespiti", en: "Phishing URL detection with ML" },
  o: { tr: "Avrupa AI-Siber Güvenlik Çalıştayı, MEF Üniversitesi", en: "European AI-Cybersecurity Workshop, MEF University" }
};

export const skills = [
  { g: { tr: "Diller", en: "Languages" }, items: ["Python", "TypeScript", "C#", "Java", "SQL"] },
  { g: { tr: "AI / ML", en: "AI / ML" }, items: ["NumPy", "Pandas", "scikit-learn", "TensorFlow", "Keras", "Transformers"] },
  { g: { tr: "LLM sistemleri", en: "LLM systems" }, items: ["RAG", "Text-to-SQL", "sqlglot", "Agentic planning", "Evals"] },
  { g: { tr: "Backend", en: "Backend" }, items: ["FastAPI", "ASP.NET Core", "Node.js", "RabbitMQ", "ElasticSearch"] },
  { g: { tr: "Veri", en: "Data" }, items: ["PostgreSQL", "pgvector", "Supabase", "SQL Server", "MongoDB"] },
  { g: { tr: "Frontend & araçlar", en: "Frontend & tools" }, items: ["Next.js", "React", "Docker", "Vercel", "Git"] }
];

export const ui = {
  nav: {
    about: { tr: "Hakkımda", en: "About" },
    approach: { tr: "Yaklaşım", en: "Approach" },
    work: { tr: "Projeler", en: "Work" },
    lab: { tr: "Lab", en: "Lab" },
    experience: { tr: "Deneyim", en: "Experience" },
    contact: { tr: "İletişim", en: "Contact" }
  },
  ctaWork: { tr: "Projeleri gör", en: "Selected work" },
  ctaCv: { tr: "CV'yi indir", en: "Download CV" },
  scroll: { tr: "Kaydır", en: "Scroll" },
  sec: {
    about: { tr: "Hakkımda", en: "About" },
    approach: { tr: "Yaklaşım", en: "Approach" },
    work: { tr: "Seçili işler", en: "Selected work" },
    lab: { tr: "Lab", en: "Lab" },
    experience: { tr: "Deneyim", en: "Experience" },
    skills: { tr: "Beceriler & eğitim", en: "Skills & education" },
    contact: { tr: "İletişim", en: "Contact" }
  },
  h: {
    approach: { tr: ["Nasıl", "çalışıyorum"], en: ["How I", "work"] },
    work: { tr: ["Seçili", "projeler"], en: ["Selected", "projects"] },
    lab: { tr: ["İki küçük", "deney"], en: ["Two small", "experiments"] },
    experience: { tr: ["Sıfırdan yazılan modellerden", "üretime."], en: ["From models written by hand", "to production."] },
    skills: { tr: ["Araç", "kutusu"], en: ["The", "toolbox"] },
    contact: { tr: ["Birlikte bir şey", "kuralım."], en: ["Let's build", "something."] }
  },
  workIntro: {
    tr: "Uçtan uca tasarlayıp geliştirdiğim sistemlerden bir seçki. Kurumsal projelerde müşteri ve tablo adları gizlilik nedeniyle yer almıyor.",
    en: "A selection of systems I designed and built end to end. Client and table names in enterprise work are left out for confidentiality."
  },
  moreWork: { tr: "Diğer projeler", en: "More projects" },
  labIntro: {
    tr: "Projelerimde kullandığım iki fikrin tarayıcıda çalışan küçük sürümleri. Girdiyi değiştir, sonucu anında gör. Hiçbir veri bir yere gönderilmiyor.",
    en: "In-browser versions of two ideas I use in my projects. Change the input and watch the result. Nothing is sent anywhere."
  },
  flow: { tr: "Akış", en: "Pipeline" },
  repo: { tr: "Kaynak kod", en: "Source" },
  current: { tr: "Şu an", en: "Current" },
  educationT: { tr: "Eğitim", en: "Education" },
  contactLead: {
    tr: "Staj, araştırma iş birliği ya da üretime çıkması gereken bir yapay zekâ fikri. Kısa bir mesaj yeterli.",
    en: "An internship, a research collaboration or an AI idea that needs to reach production. A short note is enough."
  },
  copy: { tr: "Kopyala", en: "Copy" },
  copied: { tr: "Kopyalandı", en: "Copied" },
  footer: { tr: "NumPy, merak ve bolca kahveyle yapıldı.", en: "Built with NumPy, curiosity and a lot of coffee." },
  lab: {
    convT: { tr: "Konvolüsyon oyun alanı", en: "Convolution playground" },
    convS: { tr: "CNN'in ilk katmanı, elle", en: "A CNN's first layer, by hand" },
    convHelp: {
      tr: "Sol ızgaraya çiz, bir çekirdek seç. Özellik haritasındaki bir hücrenin üzerine gel: girdide hangi 3×3 bölgeden hesaplandığını görürsün.",
      en: "Draw on the left grid and pick a kernel. Hover a feature-map cell to see which 3×3 window of the input produced it."
    },
    input: { tr: "Girdi · 12×12", en: "Input · 12×12" },
    kernel: { tr: "Çekirdek", en: "Kernel" },
    output: { tr: "Özellik haritası · 10×10", en: "Feature map · 10×10" },
    relu: { tr: "ReLU uygula", en: "Apply ReLU" },
    clear: { tr: "Temizle", en: "Clear" },
    sample: { tr: "Örnek", en: "Sample" },
    kernels: {
      vedge: { tr: "Dikey kenar", en: "Vertical edge" },
      hedge: { tr: "Yatay kenar", en: "Horizontal edge" },
      blur: { tr: "Bulanıklaştır", en: "Blur" },
      sharpen: { tr: "Keskinleştir", en: "Sharpen" },
      laplace: { tr: "Laplace", en: "Laplacian" }
    },
    rrfT: { tr: "Hibrit arama · RRF", en: "Hybrid search · RRF" },
    rrfS: { tr: "İki sıralamayı tek listede birleştir", en: "Fuse two rankings into one" },
    rrfHelp: {
      tr: "Anlamsal ve kelime araması farklı sıralamalar döner. Reciprocal Rank Fusion her belgeye 1/(k+sıra) puanı verip toplar. Sıralamaları sürükleyerek değiştir, k'yı oynat.",
      en: "Semantic and keyword search return different rankings. Reciprocal Rank Fusion gives each document 1/(k+rank) and sums. Drag to reorder, tweak k."
    },
    semantic: { tr: "Anlamsal (pgvector)", en: "Semantic (pgvector)" },
    lexical: { tr: "Kelime (tsvector)", en: "Lexical (tsvector)" },
    fused: { tr: "Birleşik sonuç", en: "Fused result" },
    query: { tr: "Soru", en: "Query" },
    queryText: { tr: "“Stajda toplantılar saat kaçtaydı?”", en: "“What time were the internship meetings?”" }
  }
};

export const rrfDocs = {
  a: { tr: "Staj.pdf · s.26 · günlük toplantı", en: "Internship.pdf · p.26 · daily meeting" },
  b: { tr: "Takvim notu · “11:00 stand-up”", en: "Calendar note · “11:00 stand-up”" },
  c: { tr: "Ses kaydı · ekip tanışması", en: "Voice memo · team intro" },
  d: { tr: "Staj.pdf · s.3 · çalışma saatleri", en: "Internship.pdf · p.3 · working hours" },
  e: { tr: "Not · toplantı odası rezervasyonu", en: "Note · meeting room booking" },
  f: { tr: "Ses kaydı · sprint planlama", en: "Voice memo · sprint planning" }
};
