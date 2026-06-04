insert into public.portfolio_documents (id, content)
values (
  'main',
  '{
  "profile": {
    "name": "Mert Guney",
    "role": "Software Developer",
    "tagline": "Fikirleri net, hızlı ve ölçeklenebilir ürünlere dönüştürüyorum.",
    "summary": "Frontend, backend ve ürün akışı arasında sağlam köprüler kuran; temiz arayüz, ölçülebilir performans ve sürdürülebilir kod odağıyla çalışan geliştirici portfolyosu.",
    "about": "Kullanıcı ihtiyacını, sistem tasarımını ve uygulama detayını birlikte ele alıyorum. Arayüzleri yalnızca görsel olarak değil; erişilebilirlik, performans, bakım kolaylığı ve iş hedefleri açısından da tasarlıyorum.",
    "email": "mertguney@example.com",
    "linkedin": "https://www.linkedin.com/",
    "github": "https://github.com/",
    "cvUrl": "/assets/Mert-Guney-CV.pdf"
  },
  "metrics": [
    {
      "label": "Ürün ekranı",
      "value": "12+"
    },
    {
      "label": "Ana uzmanlık",
      "value": "4"
    },
    {
      "label": "Odaklı teslim",
      "value": "100%"
    }
  ],
  "projects": [
    {
      "title": "Portfolio Intelligence Dashboard",
      "type": "Web App",
      "year": "2026",
      "description": "Kişisel metrikleri, proje durumlarını ve CV kaynaklarını tek panelde takip eden responsive dashboard.",
      "tags": [
        "React",
        "Analytics",
        "Design System"
      ]
    },
    {
      "title": "Workflow Automation Suite",
      "type": "Automation",
      "year": "2025",
      "description": "Tekrarlı operasyonları azaltan, görevleri önceliklendiren ve ekip iletişimini hızlandıran otomasyon modülleri.",
      "tags": [
        "Node.js",
        "API",
        "Ops"
      ]
    },
    {
      "title": "Customer Experience Portal",
      "type": "Product UI",
      "year": "2025",
      "description": "Form yoğun akışları daha hızlı, okunabilir ve hata toleranslı hale getiren müşteri portalı arayüzü.",
      "tags": [
        "UX",
        "Accessibility",
        "Performance"
      ]
    }
  ],
  "experience": [
    {
      "period": "2024 - Güncel",
      "title": "Software Developer",
      "description": "Ürün gereksinimlerini kullanıcı odaklı arayüzlere ve güvenilir servis katmanlarına dönüştüren uçtan uca geliştirme çalışmaları."
    },
    {
      "period": "2023 - 2024",
      "title": "Frontend Developer",
      "description": "Component mimarisi, responsive arayüzler ve performans iyileştirmeleri üzerine yoğunlaşan ürün geliştirme süreçleri."
    },
    {
      "period": "2022 - 2023",
      "title": "Junior Developer",
      "description": "Web temelleri, API entegrasyonları ve kalite odaklı teslim pratikleri ile üretim ortamına hazır geliştirme deneyimi."
    }
  ],
  "skills": [
    {
      "group": "Frontend",
      "items": [
        "HTML",
        "CSS",
        "JavaScript",
        "React",
        "Responsive UI",
        "Accessibility"
      ]
    },
    {
      "group": "Backend",
      "items": [
        "Node.js",
        "REST API",
        "Data modeling",
        "Authentication",
        "Integration"
      ]
    },
    {
      "group": "Product UX",
      "items": [
        "User flows",
        "Information architecture",
        "Design systems",
        "Prototyping"
      ]
    },
    {
      "group": "Delivery",
      "items": [
        "Git",
        "Testing",
        "Performance",
        "Documentation",
        "Iterative delivery"
      ]
    }
  ]
}'::jsonb
)
on conflict (id) do update
set content = excluded.content,
    updated_at = now();
