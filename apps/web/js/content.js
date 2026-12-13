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
  status: { tr: "AI Engineer Intern · İstanbul", en: "AI Engineer Intern · Istanbul" },
  // Başlık üç parçadır: önce, vurgulanan kelime (gradyanlı italik), sonra.
  headline: {
    tr: ["Firmaların yapay zekâ ihtiyaçlarını analiz edip", "çözüme", "kavuşturuyorum."],
    en: ["I analyse companies' AI needs and turn them into", "working", "solutions."]
  },
  lead: {
    tr: "Ben <strong>Mert Güney</strong>. Kurumsal ekiplerin gerçekten kullandığı yapay zekâ sistemleri geliştiriyorum: Text-to-SQL, RAG ve agentic iş akışları. Temelini de NumPy ile sıfırdan yazdığım sinir ağlarından alıyorum.",
    en: "I'm <strong>Mert Güney</strong>. I build AI systems enterprise teams actually use: Text-to-SQL, RAG and agentic workflows, grounded in neural networks I've written from scratch in NumPy."
  },
  specs: [
    { k: { tr: "Odak", en: "Focus" }, v: { tr: "Text-to-SQL · RAG", en: "Text-to-SQL · RAG" } },
    { k: { tr: "Yığın", en: "Stack" }, v: { tr: "Python · TypeScript · .NET", en: "Python · TypeScript · .NET" } },
    { k: { tr: "Altyapı", en: "Data" }, v: { tr: "PostgreSQL · pgvector", en: "PostgreSQL · pgvector" } },
    { k: { tr: "Eğitim", en: "Study" }, v: { tr: "Bilgisayar Müh. · Atlas Üni. · 2028", en: "Computer Eng. · Atlas Univ. · 2028" } }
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
  { tr: "Agent'lar · MCP", en: "Agents · MCP" },
  { tr: "Değerlendirme", en: "Evaluation" }
];

export const about = {
  heading: {
    tr: "Matematiği anlamadan modeli kullanmamayı seçen bir mühendisim. Bugün bu temelle kurumsal yapay zekâ sistemleri kuruyorum.",
    en: "I'm an engineer who'd rather understand the math before using the model. Today I use that foundation to build enterprise AI systems."
  },
  body: [
    {
      tr: "İstanbul Atlas Üniversitesi'nde Bilgisayar Mühendisliği (İngilizce) 3. sınıf öğrencisiyim, 2028'de mezun olacağım. Regresyondan CNN'e, oradan küçük bir GPT Transformer'a kadar modelleri hazır framework kullanmadan, saf NumPy ile yazarak öğrendim.",
      en: "I'm a third-year Computer Engineering (English) student at Istanbul Atlas University, graduating in 2028. I learned models by writing them in pure NumPy, without high-level frameworks: from regression to CNNs to a small GPT Transformer."
    },
    {
      tr: "Bugün aynı titizliği üretim sistemlerine taşıyorum: LLM'in ürettiği her SQL'i bağımsız bir doğrulayıcıdan geçiren Text-to-SQL platformları, kaynağını gösteremediği cevabı vermeyen RAG asistanları. Benim için LLM'li bir sistem de sıradan bir yazılımdır: testi, ölçümü ve sınırlı yetkisi olmalı.",
      en: "Today I bring the same rigour to production: Text-to-SQL platforms where every model-written query passes an independent validator, and RAG assistants that won't answer without a source. To me a system with an LLM in it is still software: it needs tests, measurement and limited permissions."
    },
    {
      tr: "Bugünlerde en çok Claude Code ile yapay zekâ destekli geliştirme, agent'lar, subagent'lar, plugin'ler ve MCP üzerine kafa yoruyorum.",
      en: "These days I'm most interested in AI-assisted development with Claude Code: agents, subagents, plugins and MCP."
    }
  ],
  facts: [
    { n: "4", l: { tr: "staj · IC Holding, Microsoft, Deepp AI, Pi Mask", en: "internships · IC Holding, Microsoft, Deepp AI, Pi Mask" } },
    { n: "2", l: { tr: "canlıda kullanılan müşteri projesi", en: "client products live in use" } },
    { n: "13", l: { tr: "kişilik ekip yönetimi · HSD", en: "person team led · HSD" } }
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
    tag: { tr: "IC Holding · Text-to-SQL", en: "IC Holding · Text-to-SQL" },
    title: { tr: "Kurumsal Text2SQL asistanı", en: "Enterprise Text2SQL assistant" },
    desc: {
      tr: "Yetkili çalışanların şirket verisini sade Türkçe ile, yalnızca rollerinin izin verdiği kapsamda sorgulayabildiği asistan. Önerdim, PoC'yi tek başıma geliştirdim; test ortamında gerçek kullanıcılar gerçek veriyi sorguladı.",
      en: "An assistant that lets authorised employees query company data in plain Turkish, strictly within their role. I proposed it and built the proof of concept on my own; test users queried real data in the test environment."
    },
    bullets: [
      { tr: "Şema RAG'ı, Azure OpenAI ile SQL üretimi ve <b>AST tabanlı SQL doğrulama</b>", en: "Schema RAG, SQL generation with Azure OpenAI and <b>AST-based SQL validation</b>" },
      { tr: "Satır düzeyi erişim politikaları LLM'de değil, <b>kodda</b> uygulanır", en: "Row-level access policies enforced <b>in code</b>, not by the LLM" },
      { tr: "VNet entegrasyonlu <b>Azure Function App</b> ve özel DB ağına site-to-site VPN; mimari raporla AI ekibine devredildi", en: "<b>Azure Function App</b> with VNet integration and a site-to-site VPN to the private DB network; handed to the AI team with an architecture report" }
    ],
    stack: ["FastAPI", "Azure OpenAI", "Azure Functions", "ASP.NET Core", "React"],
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
      { tr: "Cevap kalitesi küçük bir değerlendirme setiyle ölçüldü; Microsoft AI Innovators stajının bitirme projesi", en: "Answer quality measured on a small eval set; final project of the Microsoft AI Innovators internship" }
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
    tag: { tr: "Freelance · Canlıda", en: "Freelance · Live" },
    title: { tr: "Avize Çarşısı satış asistanı", en: "Avize Çarşısı sales assistant" },
    desc: {
      tr: "Avize Çarşısı'nın Ticimax e-ticaret sitesinde canlıda çalışan yapay zekâ satış asistanı. 1.000'den fazla ürünlük katalogdan soruları cevaplar, ürün önerir ve seçilen avizeyi kullanıcının kendi odasında gösterir.",
      en: "An AI sales assistant live on Avize Çarşısı's Ticimax e-commerce site. It answers questions and recommends products from a 1,000+ item catalogue, and renders the chosen chandelier in the shopper's own room."
    },
    bullets: [
      { tr: "Hibrit RAG, <b>konuşma hafızası</b> ve URL/SKU ile birebir ürün açma", en: "Hybrid RAG, <b>conversational memory</b> and exact URL/SKU product lookup" },
      { tr: "<b>“Mekanında Gör”</b>: görsel üretimle ürünü odaya yerleştirme", en: "<b>“See it in your room”</b>: image generation places the product in the room" },
      { tr: "Tek satır <code>embed.js</code> ile Ticimax mağazasına entegrasyon, golden RAG değerlendirmesi", en: "One-line <code>embed.js</code> integration into the Ticimax store, plus a golden RAG eval" }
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
    title: { tr: "Newtech Teknoloji · sipariş kârlılık aracı", en: "Newtech Teknoloji · order profitability tool" },
    d: { tr: "BT distribütörü için: sipariş Excel'lerini içe aktarır, satırları ürünlerle eşleştirir, her siparişin kârlılığını raporlar. Canlıda, şirket kullanıyor. Next.js, Prisma, PostgreSQL.", en: "For an IT distributor: imports order Excel files, matches lines to products and reports each order's profitability. Live and in use. Next.js, Prisma, PostgreSQL." }
  },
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
    title: { tr: "Açıklanabilir YZ ile zayıf parola tespiti", en: "Explainable-AI weak password detection" },
    d: { tr: "Yükseköğretim ortamlarında zayıf parola tespiti için ML modelinin geliştirilmesi ve değerlendirilmesine katkı; MEF Üniversitesi Avrupa AI-Siber Güvenlik Çalıştayı'nda sunuldu.", en: "Contributed to building and evaluating an ML model for weak password detection in higher education; presented at the European AI-Cybersecurity Workshop, MEF University." }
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
    period: { tr: "Eyl 2026 — Günümüz", en: "Sep 2026 — Present" },
    current: true,
    title: { tr: "Kampüs Elçisi", en: "Campus Ambassador" },
    org: "Huawei Student Developers (HSD) · Atlas",
    d: {
      tr: "Ekim 2025 – Eylül 2026 arasında Teknik Gelişim & Eğitim Komitesi Lideri olarak 13 kişilik ekibi yönettim: eğitim programları planladım, ekip üyelerine mentorluk yaptım, partner topluluklarla çalıştaylar düzenledim.",
      en: "From Oct 2025 to Sep 2026 I led the 13-person Tech Development & Education Committee: planned training programs, mentored members and organised workshops with partner student communities."
    },
    bullets: [
      { tr: "Machine Learning 101: yapay zekâ temelleri, denetimli öğrenme, lineer/lojistik regresyon ve Scikit-learn ile uygulama", en: "Machine Learning 101 sessions: AI fundamentals, supervised learning, linear/logistic regression and hands-on Scikit-learn" }
    ]
  },
  {
    period: { tr: "Tem 2026 — Eyl 2026", en: "Jul 2026 — Sep 2026" },
    title: { tr: "AI Engineer Stajyeri", en: "AI Engineer Intern" },
    org: "IC Holding",
    d: {
      tr: "Kurumsal bir Text2SQL asistanını önerip PoC'sini tek başıma geliştirdim: yetkili çalışanlar şirket verisini sade Türkçe ile, rol bazlı erişim sınırları içinde sorgulayabiliyor. Kıdemli mühendislerin geri bildirimleriyle olgunlaştırdım.",
      en: "Proposed and single-handedly built a proof of concept for an enterprise Text2SQL assistant that lets authorised employees query company data in plain Turkish within their role-based limits, refined through senior engineers' feedback."
    },
    bullets: [
      { tr: "Python/FastAPI hattı: şema RAG'ı, Azure OpenAI ile SQL üretimi, AST tabanlı doğrulama, kodda uygulanan satır düzeyi politikalar; React/ASP.NET Core arayüzü ve testler", en: "Python/FastAPI pipeline: schema RAG, SQL generation with Azure OpenAI, AST-based validation, row-level policies enforced in code; React/ASP.NET Core UI and tests" },
      { tr: "Diğer ekiplerle VNet entegrasyonlu Azure Function App ve Azure VPN Gateway (site-to-site) üzerinden yayına aldım; iç platformun test ortamına entegre ettim", en: "Deployed with other teams on an Azure Function App with VNet integration and a site-to-site VPN (Azure VPN Gateway); integrated into an internal platform's test environment" },
      { tr: "Mimari raporla birlikte AI ekibine devrettim", en: "Handed over to the AI team with an architecture report" }
    ]
  },
  {
    period: { tr: "Haz 2026 — Eyl 2026", en: "Jun 2026 — Sep 2026" },
    title: { tr: "AI Engineer Stajyeri", en: "AI Engineer Intern" },
    org: { tr: "Microsoft · AI Innovators Staj Programı", en: "Microsoft · AI Innovators Internship Program" },
    d: {
      tr: "Microsoft Foundry Local ile dokümanlar, PDF'ler ve ses kayıtları üzerinde soru cevaplayan yerel bir RAG asistanı geliştirdim. PostgreSQL/pgvector üzerinde kaynak atıflı hibrit arama (vektör + kelime) kurdum, cevap kalitesini küçük bir değerlendirme setiyle ölçtüm ve programın bitirme projesi olarak teslim ettim.",
      en: "Built a local RAG assistant with Microsoft Foundry Local that answers questions over documents, PDFs and audio. Implemented hybrid (vector + keyword) search on PostgreSQL/pgvector with source citations, measured answer quality on a small eval set and delivered it as the program's final project."
    }
  },
  {
    period: { tr: "Oca 2026 — May 2026", en: "Jan 2026 — May 2026" },
    title: { tr: "AI & ML Engineer Stajyeri", en: "AI & ML Engineer Intern" },
    org: "Deepp AI Technologies",
    d: {
      tr: "Matematiksel temelleri anlamak için ML ve derin öğrenme algoritmalarını yüksek seviye kütüphane kullanmadan, yalnızca NumPy ile sıfırdan yazdım ve yaklaşımlarımı düzenli olarak kıdemli mühendislere sundum.",
      en: "Built ML and deep learning algorithms from scratch with only NumPy, no high-level libraries, to master their mathematical foundations, and regularly presented the modelling and implementation to senior engineers."
    },
    bullets: [
      { tr: "Modüler OOP ile lineer ve lojistik regresyon", en: "Linear and logistic regression with modular OOP" },
      { tr: "Geri yayılım ve Adam optimizer'lı yapay sinir ağı; melanom sınıflandırması için CNN", en: "An ANN with backpropagation and the Adam optimizer; a CNN for melanoma image classification" }
    ]
  },
  {
    period: { tr: "Haz 2025 — Eyl 2025", en: "Jun 2025 — Sep 2025" },
    title: { tr: "Backend & AI Developer Stajyeri", en: "Backend & AI Developer Intern" },
    org: "Pi Mask / IB Group",
    d: {
      tr: "E-ticaret için RAG chatbot prototipi, OpenAI/Gemini ile SEO ve çeviri aracı, RabbitMQ ile asenkron e-posta servisi ve ElasticSearch ile ürün indeksleme geliştirdim.",
      en: "Built an e-commerce RAG chatbot prototype, an OpenAI/Gemini SEO and translation tool, a RabbitMQ async email service and ElasticSearch product indexing."
    },
    bullets: [
      { tr: "Açık kaynak Strapi HTTP Toolkit'e katkı; Trendyol pazaryeri entegrasyonları ve MongoDB ürün senkronizasyonu", en: "Contributed to the open-source Strapi HTTP Toolkit; Trendyol marketplace integrations and MongoDB product sync" },
      { tr: "Docker ortamında Postman ve Swagger ile REST API testleri; SOLID ve Clean Code", en: "REST API testing with Postman and Swagger in Docker; SOLID and Clean Code" }
    ]
  },
  {
    period: { tr: "Şub 2024 — Günümüz", en: "Feb 2024 — Present" },
    title: { tr: "Kurucu Üye", en: "Founding Member" },
    org: "İstanbul Atlas Üniversitesi IEEE Öğrenci Kulübü",
    d: {
      tr: "Üniversitenin IEEE öğrenci kulübünün kurucu ekibindeyim.",
      en: "Part of the founding team of the university's IEEE student club."
    }
  }
];

export const education = [
  {
    period: "2023 — 2028",
    t: { tr: "Bilgisayar Mühendisliği (İngilizce) · beklenen mezuniyet Haz 2028", en: "Computer Engineering (English) · expected Jun 2028" },
    o: { tr: "İstanbul Atlas Üniversitesi", en: "Istanbul Atlas University" }
  },
  {
    period: "2026",
    t: { tr: "AI Innovators Staj Programı Sertifikası", en: "AI Innovators Internship Program Certificate" },
    o: { tr: "Microsoft", en: "Microsoft" }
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
  },
  {
    period: "2024",
    t: { tr: "Temel Programlama Eğitimi (C#)", en: "Basic Programming Training (C#)" },
    o: { tr: "Siliconmade Academy", en: "Siliconmade Academy" }
  }
];

export const highlight = {
  tag: { tr: "Sunum · 2025", en: "Talk · 2025" },
  t: { tr: "Açıklanabilir YZ ile zayıf parola tespiti", en: "Explainable-AI weak password detection" },
  o: { tr: "Avrupa AI-Siber Güvenlik Çalıştayı, MEF Üniversitesi", en: "European AI-Cybersecurity Workshop, MEF University" }
};

export const skills = [
  { g: { tr: "Diller", en: "Languages" }, items: ["Python", "TypeScript", "C#", "SQL"] },
  { g: { tr: "AI / ML", en: "AI / ML" }, items: ["NumPy", "Pandas", "Scikit-learn", "TensorFlow", "Keras"] },
  { g: { tr: "LLM sistemleri", en: "LLM systems" }, items: ["RAG", "Text-to-SQL", "LLM APIs", "Azure OpenAI", "Evals"] },
  { g: { tr: "Backend", en: "Backend" }, items: ["FastAPI", "ASP.NET Core", ".NET Core", "EF Core", "Node.js", "RabbitMQ", "ElasticSearch"] },
  { g: { tr: "Veri & bulut", en: "Data & cloud" }, items: ["PostgreSQL", "pgvector", "Supabase", "MongoDB", "Azure Functions", "Docker"] },
  { g: { tr: "Frontend & araçlar", en: "Frontend & tools" }, items: ["Next.js", "React", "Git / GitHub", "Postman", "Swagger", "Claude Code", "Cursor"] }
];

export const ui = {
  available: { tr: "Staj ve iş fırsatlarına açık", en: "Open to internships & roles" },
  nav: {
    intro: { tr: "Giriş", en: "Intro" },
    skills: { tr: "Beceriler", en: "Skills" },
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
    lab: { tr: ["Lab ·", "iki küçük deney"], en: ["Lab ·", "two small experiments"] },
    experience: { tr: ["Deneyim", ""], en: ["Experience", ""] },
    skills: { tr: ["Beceriler &", "eğitim"], en: ["Skills &", "education"] },
    contact: { tr: ["Birlikte bir şey", "kuralım"], en: ["Let's build", "something"] }
  },
  workIntro: {
    tr: "Uçtan uca tasarlayıp geliştirdiğim sistemlerden bir seçki. Kurumsal projelerde şema, tablo ve iç sistem detayları gizlilik nedeniyle yer almıyor.",
    en: "A selection of systems I designed and built end to end. Schemas, table names and internal details of enterprise work are left out for confidentiality."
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
