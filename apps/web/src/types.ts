export type Metric = {
  label: string;
  value: string;
};

export type Project = {
  title: string;
  type: string;
  year: string;
  description: string;
  tags: string[];
};

export type Experience = {
  period: string;
  title: string;
  description: string;
};

export type Skill = {
  group: string;
  items: string[];
};

export type Portfolio = {
  profile: {
    name: string;
    role: string;
    tagline: string;
    summary: string;
    about: string;
    email: string;
    linkedin: string;
    github: string;
    cvUrl: string;
  };
  metrics: Metric[];
  projects: Project[];
  experience: Experience[];
  skills: Skill[];
};
