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
      { "label": "Ürün ekranı", "value": "12+" },
      { "label": "Ana uzmanlık", "value": "4" },
      { "label": "Odaklı teslim", "value": "100%" }
    ],
    "projects": [
      {
        "title": "Portfolio Intelligence Dashboard",
        "type": "Web App",
        "year": "2026",
        "description": "Kişisel metrikleri, proje durumlarını ve CV kaynaklarını tek panelde takip eden responsive dashboard.",
        "tags": ["React", "Analytics", "Design System"]
      }
    ],
    "experience": [
      {
        "period": "2024 - Güncel",
        "title": "Software Developer",
        "description": "Ürün gereksinimlerini kullanıcı odaklı arayüzlere ve güvenilir servis katmanlarına dönüştüren uçtan uca geliştirme çalışmaları."
      }
    ],
    "skills": [
      {
        "group": "Frontend",
        "items": ["HTML", "CSS", "JavaScript", "React"]
      }
    ]
  }'::jsonb
)
on conflict (id) do update
set content = excluded.content,
    updated_at = now();
