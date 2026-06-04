-- Seed from data/portfolio.json. Run after schema.sql.

insert into public.portfolio_documents (id, content)
values (
  'main',
  '{
  "profile": {
    "name": "Mert Güney",
    "role": "Computer Engineering Student · AI/ML Engineer · Fullstack Developer",
    "location": "Istanbul, Turkey",
    "tagline": "I build things that think.",
    "summary": "Computer Engineering student at Istanbul Atlas University. AI/ML engineer and fullstack developer — models from scratch, systems in production, interfaces in between.",
    "aboutHeading": "From algorithms to applications.",
    "about": "I''m an undergraduate in Computer Engineering at Istanbul Atlas University, working across AI/ML and fullstack development — building neural networks from scratch in NumPy and shipping them through real APIs and interfaces.\n\nAt Deepp AI Technologies I implement core ML from first principles; with Microsoft AI Innovators I''m heading into a summer program as an AI Engineer Intern. I also lead tech education at Huawei Student Developers (HSD) Atlas. Turkish & English.",
    "highlight": "Research presented at the European AI-Cybersecurity Workshop, MEF University (2025).",
    "contactLead": "Open to internships, research collaborations, and thoughtful side projects.",
    "email": "k.mertguney@gmail.com",
    "linkedin": "https://www.linkedin.com/in/merttguney/",
    "github": "https://github.com/merttguney",
    "cvUrl": "/assets/Mert-Guney-CV.pdf"
  },
  "metrics": [
    { "label": "GitHub repos", "value": "13+" },
    { "label": "Focus", "value": "AI/ML" },
    { "label": "Location", "value": "Istanbul" }
  ],
  "projects": [
    {
      "title": "Deepp_Transformers",
      "type": "ML",
      "year": "2025",
      "description": "Mini GPT Transformer for Turkish text completion — attention, tokenization, and sequence modeling from scratch.",
      "tags": ["Python", "NumPy", "Transformers"]
    },
    {
      "title": "CNN Melanoma Classifier",
      "type": "Computer Vision",
      "year": "2025",
      "description": "Dermoscopy image classification: melanoma vs nevus. Convolutional network implemented from scratch.",
      "tags": ["Python", "NumPy", "Computer Vision"]
    },
    {
      "title": "ML Phishing URL Detector",
      "type": "Research",
      "year": "2025",
      "description": "Logistic Regression, Decision Tree, and Random Forest on a Kaggle phishing URL dataset. Presented at European AI-Cybersecurity Workshop, MEF University (2025).",
      "tags": ["Python", "Scikit-learn", "Security"]
    },
    {
      "title": "Green City Knapsack Optimizer",
      "type": "Algorithms",
      "year": "2025",
      "description": "0-1 Knapsack in Java — 24 energy devices under a budget constraint. Design and Analysis of Algorithms coursework.",
      "tags": ["Java", "Algorithms", "Optimization"]
    },
    {
      "title": "ANN — XOR Problem",
      "type": "ML",
      "year": "2025",
      "description": "Artificial Neural Network from scratch solving the XOR problem — pure NumPy implementation.",
      "tags": ["Python", "NumPy", "Neural Networks"]
    }
  ],
  "experience": [
    {
      "period": "Accepted · Summer program",
      "title": "AI Engineer Intern",
      "organization": "Microsoft AI Innovators Summer Internship Program",
      "description": "Accepted into Microsoft''s summer AI innovators track — AI engineering internship."
    },
    {
      "period": "Internship",
      "title": "AI & ML Engineer Intern",
      "organization": "Deepp AI Technologies",
      "description": "Linear & Logistic Regression from scratch (NumPy, OOP/SRP). ANN from scratch — XOR solver. CNN from scratch — melanoma vs nevus classifier. Mini GPT Transformer — Turkish text completion (Deepp_Transformers). All models: pure NumPy & Pandas, no high-level ML frameworks."
    },
    {
      "period": "Committee leader",
      "title": "Tech Dev & Education — Committee Leader",
      "organization": "Huawei Student Developers (HSD) Atlas",
      "description": "Git/GitHub training sessions and software development presentations (Turkish)."
    },
    {
      "period": "Undergraduate · Ongoing",
      "title": "Computer Engineering",
      "organization": "Istanbul Atlas University",
      "description": "Bachelor''s degree in Computer Engineering."
    }
  ],
  "skills": [
    {
      "group": "Languages",
      "items": ["Python", "Java", "JavaScript/TypeScript", "C#"]
    },
    {
      "group": "AI / ML",
      "items": ["NumPy", "Pandas", "Neural networks from scratch", "Transformers"]
    },
    {
      "group": "Backend",
      "items": ["Node.js", ".NET", "RESTful APIs", "MVC"]
    },
    {
      "group": "Frontend",
      "items": ["Next.js", "Fullstack development"]
    },
    {
      "group": "Tools",
      "items": ["Git", "GitHub"]
    }
  ]
}'::jsonb
)
on conflict (id) do update
set content = excluded.content,
    updated_at = now();
