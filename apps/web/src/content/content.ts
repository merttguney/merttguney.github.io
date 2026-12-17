/**
 * Sitenin tüm içeriği burada. Çevrilebilir her alan { tr, en } biçimindedir.
 * All site content lives here. Every translatable field is { tr, en }.
 * Kaynak / source: güncel CV.
 */
import type { Content, Localized } from "./schema.ts";

/** UI strings: kept literal so render code can reach nested keys with type safety. */
type Ui = Record<string, Localized | Record<string, Localized>>;

export const profile: Content["profile"] = {
  name: "Mert Güney",
  email: "k.mertguney@gmail.com",
  linkedin: "https://www.linkedin.com/in/merttguney/",
  github: "https://github.com/merttguney",
  cvUrl: "assets/Mert-Guney-CV.pdf",
  photo: "assets/mert-guney.jpg",
  role: { tr: "AI Engineer Intern", en: "AI Engineer Intern" },
  location: { tr: "İstanbul, Türkiye", en: "Istanbul, Türkiye" },
  available: { tr: "Staj ve iş fırsatlarına açık", en: "Open to internships & roles" },
  // Başlık üç parçadır: önce, vurgulanan kelime, sonra.
  headline: {
    tr: ["Firmaların yapay zekâ ihtiyaçlarını analiz edip", "çözüme", "kavuşturuyorum."],
    en: ["I analyse companies' AI needs and turn them into", "working", "solutions."]
  },
  lead: {
    tr: "LLM tabanlı uygulamalar, RAG asistanları, backend API'ler ve yapay zekâ otomasyonları geliştiriyorum. Bugünlerde en çok AI agent'lar ve MCP ile ilgileniyorum.",
    en: "I build LLM-powered applications, RAG assistants, backend APIs and AI automations. These days I'm most into AI agents and MCP."
  },
  now: {
    label: { tr: "Şu an", en: "Now" },
    t: { tr: "Kampüs Elçisi · HSD Atlas", en: "Campus Ambassador · HSD Atlas" },
    d: { tr: "Son stajım: AI Engineer Intern, IC Holding", en: "Latest internship: AI Engineer Intern, IC Holding" }
  },
  study: {
    label: { tr: "Eğitim", en: "Study" },
    t: { tr: "Bilgisayar Müh. (İng.) · 3. sınıf", en: "Computer Eng. (EN) · 3rd year" },
    d: { tr: "İstanbul Atlas Üniversitesi · 2028", en: "Istanbul Atlas University · 2028" }
  }
};

/* İlgi alanları: AI agent'lar, MCP, Claude Code */
export const interests: Content["interests"] = {
  intro: {
    tr: "Yapay zekâ destekli geliştirmenin nereye gittiğini yakından takip ediyorum. Günlük işimde Claude Code kullanıyor, agent'ların araçlara MCP üzerinden nasıl bağlandığını deneyerek öğreniyorum.",
    en: "I follow closely where AI-assisted development is heading. I use Claude Code day to day and learn by experimenting with how agents connect to tools over MCP."
  },
  items: [
    {
      icon: "agent",
      t: { tr: "AI Agent'lar", en: "AI agents" },
      d: { tr: "Görevi planlayan, araç çağıran ve sonucu kontrol eden agent akışları.", en: "Agent loops that plan a task, call tools and check their own results." }
    },
    {
      icon: "plug",
      t: { tr: "MCP", en: "MCP" },
      d: { tr: "Model Context Protocol ile modelleri veritabanlarına, API'lere ve iç sistemlere standart bir yolla bağlamak.", en: "Connecting models to databases, APIs and internal systems the standard way, with the Model Context Protocol." }
    },
    {
      icon: "terminal",
      t: { tr: "Claude Code", en: "Claude Code" },
      d: { tr: "Subagent'lar, plugin'ler ve skill'lerle yapay zekâ destekli yazılım geliştirme.", en: "AI-assisted software development with subagents, plugins and skills." }
    },
    {
      icon: "search",
      t: { tr: "RAG", en: "RAG" },
      d: { tr: "Kaynak gösteren, hibrit arama kullanan ve kalitesi ölçülen bilgi asistanları.", en: "Knowledge assistants with hybrid search, citations and measured quality." }
    }
  ],
  // MCP diyagramı: agent → MCP → araçlar
  diagram: {
    agent: { tr: "AI Agent", en: "AI agent" },
    hub: "MCP",
    tools: ["PostgreSQL", "GitHub", "Docs", "REST API"]
  }
};

export const about: Content["about"] = {
  body: [
    {
      tr: "İstanbul Atlas Üniversitesi'nde Bilgisayar Mühendisliği (İngilizce) 3. sınıf öğrencisiyim, Haziran 2028'de mezun olacağım. Stajlar, eğitim programları ve gerçek müşteri projeleriyle yapay zekâ, backend geliştirme ve makine öğrenmesinde uygulamalı deneyim kazandım.",
      en: "I'm a third-year Computer Engineering (English) student at Istanbul Atlas University, graduating in June 2028. Through internships, training programs and real client projects I've gained hands-on experience in AI, backend development and machine learning."
    },
    {
      tr: "LLM tabanlı uygulamalar, RAG chatbot'ları, backend API'ler ve yapay zekâ otomasyonları geliştirdim; bunların ikisi bugün müşterilerde canlıda çalışıyor. Analitik düşünen, sürekli öğrenen ve ekip içinde rahat çalışan bir geliştiriciyim.",
      en: "I've built LLM-powered apps, RAG chatbots, backend APIs and AI automations, two of which run live for clients today. I'm an analytical, always-learning developer who works well in a team."
    }
  ],
  facts: [
    { n: "4", l: { tr: "staj", en: "internships" } },
    { n: "2", l: { tr: "canlıdaki müşteri projesi", en: "client projects live" } },
    { n: "13", l: { tr: "kişilik ekip liderliği", en: "people team led" } }
  ],
  languages: { tr: "Türkçe (ana dil) · İngilizce (B2)", en: "Turkish (native) · English (B2)" }
};

export const projects: Content["projects"] = [
  {
    badge: { tr: "PoC · Test ortamında", en: "PoC · In testing" },
    org: "IC Holding",
    title: { tr: "Kurumsal Text2SQL asistanı", en: "Enterprise Text2SQL assistant" },
    desc: {
      tr: "Yetkili çalışanların şirket verisini sade Türkçe ile, rol bazlı erişim sınırları içinde sorgulamasını sağlayan asistan. Önerdim ve PoC'yi tek başıma geliştirdim; Azure'a alınıp iç platformun test ortamında gerçek veriyle kullanıldı, ardından mimari raporla AI ekibine devredildi.",
      en: "An assistant that lets authorised employees query company data in plain Turkish within role-based limits. I proposed it and built the PoC on my own; it was deployed on Azure, used with real data in an internal platform's test environment and handed to the AI team with an architecture report."
    },
    points: [
      { tr: "Şema RAG'ı + Azure OpenAI ile SQL üretimi", en: "Schema RAG + SQL generation with Azure OpenAI" },
      { tr: "AST tabanlı SQL doğrulama, erişim kuralları kodda", en: "AST-based SQL validation, access rules in code" },
      { tr: "Azure Function App, VNet ve site-to-site VPN", en: "Azure Function App, VNet and site-to-site VPN" }
    ],
    stack: ["Python", "FastAPI", "Azure OpenAI", "Azure Functions", "React", "ASP.NET Core"],
    size: "wide"
  },
  {
    badge: { tr: "Canlıda", en: "Live" },
    org: { tr: "Freelance", en: "Freelance" },
    title: { tr: "Avize Çarşısı AI satış asistanı", en: "Avize Çarşısı AI sales assistant" },
    desc: {
      tr: "1.000'den fazla ürünlük katalogdan müşteri sorularını cevaplayan ve ürün öneren asistan. Ticimax e-ticaret sitesine entegre, canlıda.",
      en: "Answers shopper questions and recommends products from a 1,000+ item catalogue. Integrated into the Ticimax store and live."
    },
    points: [
      { tr: "Veri hazırlama, embedding, hibrit arama", en: "Data prep, embeddings, hybrid search" },
      { tr: "Konuşma hafızası", en: "Conversational memory" }
    ],
    stack: ["TypeScript", "Next.js", "OpenAI", "Supabase pgvector", "Ticimax"]
  },
  {
    badge: { tr: "Bitirme projesi", en: "Final project" },
    org: "Microsoft AI Innovators",
    title: { tr: "Foundry Local RAG asistanı", en: "Foundry Local RAG assistant" },
    desc: {
      tr: "Dokümanlar, PDF'ler ve ses kayıtları üzerinde soru cevaplayan, tamamen yerel çalışan RAG asistanı.",
      en: "A fully local RAG assistant that answers questions over documents, PDFs and audio recordings."
    },
    points: [
      { tr: "pgvector üzerinde vektör + kelime hibrit arama", en: "Vector + keyword hybrid search on pgvector" },
      { tr: "Kaynak atıfları ve küçük değerlendirme seti", en: "Source citations and a small eval set" }
    ],
    stack: ["Foundry Local", "Python", "PostgreSQL", "pgvector"],
    link: "https://github.com/merttguney/MicrosoftFoundryLocalRag"
  },
  {
    badge: { tr: "Canlıda", en: "Live" },
    org: "Newtech Teknoloji",
    title: { tr: "Newtech DMO Kârlılık Yönetim Sistemi", en: "Newtech DMO Profitability Management System" },
    desc: {
      tr: "Bir BT distribütörü için sipariş Excel'lerini içe aktaran, satırları ürünlerle eşleştiren ve her siparişin kârlılığını raporlayan web uygulaması. Şirket aktif olarak kullanıyor.",
      en: "A web app for an IT distributor that imports order Excel files, matches lines to products and reports each order's profitability. In active use."
    },
    stack: ["Next.js", "TypeScript", "Prisma", "PostgreSQL"]
  },
  {
    badge: { tr: "Araştırma · Sunuldu", en: "Research · Presented" },
    org: { tr: "MEF Üni. AI-Siber Güvenlik Çalıştayı", en: "MEF Univ. AI-Cybersecurity Workshop" },
    title: { tr: "Açıklanabilir YZ ile zayıf parola tespiti", en: "Explainable-AI weak password detection" },
    desc: {
      tr: "Yükseköğretim ortamları için zayıf parola tespit modelinin geliştirilmesi ve değerlendirilmesine katkı. Çalışma Avrupa AI-Siber Güvenlik Çalıştayı'nda sunuldu.",
      en: "Contributed to building and evaluating a weak-password detection model for higher education. Presented at the European AI-Cybersecurity Workshop."
    },
    stack: ["Python", "Pandas", "Scikit-learn"]
  }
];

export const experience: Content["experience"] = [
  {
    period: { tr: "Eyl 2026 — Günümüz", en: "Sep 2026 — Present" },
    current: true,
    title: { tr: "Kampüs Elçisi", en: "Campus Ambassador" },
    org: "Huawei Student Developers · Atlas",
    d: {
      tr: "Önceki dönemde (Eki 2025 – Eyl 2026) Teknik Gelişim & Eğitim Komitesi Lideri olarak 13 kişilik ekibi yönettim, partner topluluklarla çalıştaylar düzenledim ve Machine Learning 101 oturumları verdim.",
      en: "Previously (Oct 2025 – Sep 2026) led the 13-person Tech Development & Education Committee, organised workshops with partner communities and ran Machine Learning 101 sessions."
    }
  },
  {
    period: { tr: "Tem 2026 — Eyl 2026", en: "Jul 2026 — Sep 2026" },
    title: { tr: "AI Engineer Intern", en: "AI Engineer Intern" },
    org: "IC Holding",
    d: {
      tr: "Kurumsal Text2SQL asistanını önerip PoC'sini geliştirdim; diğer ekiplerle Azure'a aldım, iç platformun test ortamına entegre ettim ve AI ekibine devrettim.",
      en: "Proposed and built the PoC of an enterprise Text2SQL assistant; deployed it on Azure with other teams, integrated it into an internal test environment and handed it to the AI team."
    }
  },
  {
    period: { tr: "Haz 2026 — Eyl 2026", en: "Jun 2026 — Sep 2026" },
    title: { tr: "AI Engineer Intern", en: "AI Engineer Intern" },
    org: "Microsoft · AI Innovators",
    d: {
      tr: "Microsoft Foundry Local ile yerel bir RAG asistanı geliştirip programın bitirme projesi olarak teslim ettim.",
      en: "Built a local RAG assistant with Microsoft Foundry Local and delivered it as the program's final project."
    }
  },
  {
    period: { tr: "Oca 2026 — May 2026", en: "Jan 2026 — May 2026" },
    title: { tr: "AI & ML Engineer Intern", en: "AI & ML Engineer Intern" },
    org: "Deepp AI Technologies",
    d: {
      tr: "Makine öğrenmesi ve derin öğrenme modellerinin temellerini uygulamalı olarak çalıştım; görüntü sınıflandırma gibi projeleri kıdemli mühendislere düzenli olarak sundum.",
      en: "Worked hands-on on the foundations of machine learning and deep learning models, regularly presenting projects such as image classification to senior engineers."
    }
  },
  {
    period: { tr: "Haz 2025 — Eyl 2025", en: "Jun 2025 — Sep 2025" },
    title: { tr: "Backend & AI Developer Intern", en: "Backend & AI Developer Intern" },
    org: "Pi Mask / IB Group",
    d: {
      tr: "RAG chatbot, AI SEO/çeviri aracı, RabbitMQ e-posta servisi ve ElasticSearch ürün araması geliştirdim; açık kaynak Strapi HTTP Toolkit'e katkı verdim, Trendyol entegrasyonlarında çalıştım.",
      en: "Built a RAG chatbot, an AI SEO/translation tool, a RabbitMQ email service and ElasticSearch product search; contributed to the open-source Strapi HTTP Toolkit and worked on Trendyol integrations."
    }
  },
  {
    period: { tr: "Şub 2024 — Günümüz", en: "Feb 2024 — Present" },
    title: { tr: "Kurucu Üye", en: "Founding Member" },
    org: { tr: "Atlas Üniversitesi IEEE Öğrenci Kulübü", en: "Atlas University IEEE Student Club" },
    d: null
  }
];

export const skills: Content["skills"] = [
  { g: { tr: "AI & LLM", en: "AI & LLM" }, items: ["RAG", "LLM APIs", "Azure OpenAI", "Claude Code", "MCP", "Cursor"] },
  { g: { tr: "Backend", en: "Backend" }, items: ["Python", "FastAPI", "C#", ".NET Core", "ASP.NET Core", "Web API", "EF Core", "Node.js"] },
  {
    g: { tr: "Bilgisayar bilimi temelleri", en: "CS fundamentals" },
    items: [
      "Java",
      { tr: "Veri yapıları", en: "Data structures" },
      { tr: "Algoritma tasarımı ve analizi", en: "Algorithm design & analysis" },
      { tr: "Nesne yönelimli programlama", en: "Object-oriented programming" }
    ]
  },
  { g: { tr: "Frontend", en: "Frontend" }, items: ["TypeScript", "Next.js", "React", "MVC"] },
  { g: { tr: "Veri", en: "Data" }, items: ["SQL", "PostgreSQL", "MongoDB", "Supabase", "ElasticSearch", "LINQ"] },
  {
    g: { tr: "Veri analizi & ML", en: "Data analysis & ML" },
    items: [
      { tr: "Veri analizi ve raporlama", en: "Data analysis & reporting" },
      { tr: "İçgörü çıkarma", en: "Turning data into insights" },
      "Pandas",
      "NumPy",
      "Matplotlib",
      "Seaborn",
      "Scikit-learn",
      "TensorFlow",
      "Keras"
    ]
  },
  { g: { tr: "Altyapı & araçlar", en: "Infra & tools" }, items: ["Docker", "Azure Functions", "RabbitMQ", "Git / GitHub", "Postman", "Swagger"] }
];

export const education: Content["education"] = [
  {
    period: "2023 — 2028",
    t: { tr: "Bilgisayar Mühendisliği (İngilizce)", en: "Computer Engineering (English)" },
    o: { tr: "İstanbul Atlas Üniversitesi · beklenen mezuniyet Haz 2028", en: "Istanbul Atlas University · expected Jun 2028" }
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

export const certificates: Content["certificates"] = [
  { date: "10.2026", t: { tr: "AI Innovators Staj Programı Sertifikası", en: "AI Innovators Internship Program Certificate" }, o: "Microsoft" },
  { date: "06.2025", t: { tr: "Yapay Zekâ ve Veri Bilimi Uzmanlık Eğitimi", en: "AI & Data Science Expertise Training" }, o: "Siliconmade Academy" },
  { date: "11.2024", t: { tr: "Backend Yazılım Uzmanlık Eğitimi", en: "Backend Software Expertise Training" }, o: "Siliconmade Academy" },
  { date: "04.2024", t: { tr: "Temel Programlama Eğitimi (C#)", en: "Basic Programming Training (C#)" }, o: "Siliconmade Academy" }
];

export const ui = {
  nav: {
    about: { tr: "Hakkımda", en: "About" },
    interests: { tr: "İlgi alanları", en: "Interests" },
    work: { tr: "Projeler", en: "Work" },
    experience: { tr: "Deneyim", en: "Experience" },
    contact: { tr: "İletişim", en: "Contact" }
  },
  ctaContact: { tr: "İletişime geç", en: "Get in touch" },
  ctaCv: { tr: "CV", en: "CV" },
  sec: {
    interests: { tr: "Şu an ilgilendiklerim", en: "What I'm into now" },
    about: { tr: "Hakkımda", en: "About me" },
    work: { tr: "Projeler", en: "Projects" },
    experience: { tr: "Deneyim", en: "Experience" },
    skills: { tr: "Yetenekler", en: "Skills" },
    education: { tr: "Eğitim", en: "Education" },
    certificates: { tr: "Sertifikalar", en: "Certificates" }
  },
  languagesT: { tr: "Diller", en: "Languages" },
  workIntro: {
    tr: "Stajlarda ve müşteri işlerinde geliştirdiğim projeler. Kurumsal işlerde iç sistem detayları gizlilik nedeniyle yer almıyor.",
    en: "Projects from my internships and client work. Internal details of enterprise work are left out for confidentiality."
  },
  repo: { tr: "Kaynak kod", en: "Source" },
  current: { tr: "Şu an", en: "Now" },
  contactT: { tr: "Bir yapay zekâ fikrin mi var?", en: "Got an AI idea?" },
  contactLead: {
    tr: "Staj, iş birliği ya da çözülmesi gereken bir yapay zekâ ihtiyacı. Kısa bir mesaj yeterli.",
    en: "An internship, a collaboration or an AI need that has to be solved. A short note is enough."
  },
  copy: { tr: "Kopyala", en: "Copy" },
  copied: { tr: "Kopyalandı", en: "Copied" }
} satisfies Ui;

export const content: Content = { profile, interests, about, projects, experience, skills, education, certificates, ui };
