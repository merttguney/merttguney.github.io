import {
  ActionIcon,
  Alert,
  Badge,
  Box,
  Button,
  Card,
  Container,
  Group,
  PasswordInput,
  SimpleGrid,
  Stack,
  Tabs,
  TagsInput,
  Text,
  TextInput,
  Textarea,
  Title
} from "@mantine/core";
import { IconDeviceFloppy, IconPlus, IconTrash } from "@tabler/icons-react";
import { useMemo, useState } from "react";
import { savePortfolio } from "./api";
import type { Experience, Metric, Portfolio, Project, Skill } from "./types";

type Props = {
  portfolio: Portfolio;
  onSaved: (portfolio: Portfolio) => void;
};

export function AdminPanel({ portfolio, onSaved }: Props) {
  const [draft, setDraft] = useState<Portfolio>(portfolio);
  const [token, setToken] = useState(import.meta.env.VITE_ADMIN_TOKEN ?? "dev-admin-token");
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const projectCount = useMemo(() => draft.projects.length, [draft.projects.length]);

  async function handleSave() {
    setSaving(true);
    setMessage(null);

    try {
      const saved = await savePortfolio(draft, token);
      setDraft(saved);
      onSaved(saved);
      setMessage("Kaydedildi. Public siteyi yenile (Supabase veya portfolio.json).");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Kaydetme başarısız.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Box className="admin-shell">
      <Container size="xl" py="xl">
        <Group justify="space-between" align="flex-start" mb="xl">
          <Stack gap={6}>
            <Badge color="gray" variant="outline">
              Admin
            </Badge>
            <Title order={1}>Portfolio içerik editörü</Title>
            <Text c="dimmed">
              Kayıt API üzerinden gider (Supabase veya data/portfolio.json). Public siteyi yenile.
            </Text>
          </Stack>
          <Group align="flex-end">
            <PasswordInput label="Admin token" value={token} onChange={(event) => setToken(event.currentTarget.value)} />
            <Button leftSection={<IconDeviceFloppy size={18} />} loading={saving} color="gray" onClick={handleSave}>
              Kaydet
            </Button>
            <Button component="a" href="/" variant="outline">
              Siteyi Aç
            </Button>
          </Group>
        </Group>

        <p className="admin-note">
          Varsayılan token: <code>dev-admin-token</code> — canlıda <code>ADMIN_TOKEN</code> ve{" "}
          <code>VITE_ADMIN_TOKEN</code> ayarla.
        </p>

        {message ? (
          <Alert mb="lg" color={message.includes("Kaydedildi") ? "gray" : "red"}>
            {message}
          </Alert>
        ) : null}

        <Tabs defaultValue="profile" className="admin-tabs">
          <Tabs.List>
            <Tabs.Tab value="profile">Profil</Tabs.Tab>
            <Tabs.Tab value="projects">Projeler ({projectCount})</Tabs.Tab>
            <Tabs.Tab value="experience">Deneyim</Tabs.Tab>
            <Tabs.Tab value="skills">Yetenekler</Tabs.Tab>
            <Tabs.Tab value="metrics">Metrikler</Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="profile" pt="lg">
            <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
              <TextInput label="Ad soyad" value={draft.profile.name} onChange={(e) => updateProfile("name", e.currentTarget.value)} />
              <TextInput label="Konum" value={draft.profile.location} onChange={(e) => updateProfile("location", e.currentTarget.value)} />
              <TextInput label="Rol" value={draft.profile.role} onChange={(e) => updateProfile("role", e.currentTarget.value)} />
              <TextInput label="E-posta" value={draft.profile.email} onChange={(e) => updateProfile("email", e.currentTarget.value)} />
              <TextInput label="CV URL" value={draft.profile.cvUrl} onChange={(e) => updateProfile("cvUrl", e.currentTarget.value)} />
              <TextInput label="LinkedIn" value={draft.profile.linkedin} onChange={(e) => updateProfile("linkedin", e.currentTarget.value)} />
              <TextInput label="GitHub" value={draft.profile.github} onChange={(e) => updateProfile("github", e.currentTarget.value)} />
            </SimpleGrid>
            <Stack mt="md">
              <Textarea autosize minRows={2} label="Hero başlığı (tagline)" value={draft.profile.tagline} onChange={(e) => updateProfile("tagline", e.currentTarget.value)} />
              <Textarea autosize minRows={3} label="Hero özeti" value={draft.profile.summary} onChange={(e) => updateProfile("summary", e.currentTarget.value)} />
              <TextInput label="About başlığı" value={draft.profile.aboutHeading ?? ""} onChange={(e) => updateProfile("aboutHeading", e.currentTarget.value)} />
              <Textarea autosize minRows={4} label="Profil metni (paragraflar: boş satır ile ayır)" value={draft.profile.about} onChange={(e) => updateProfile("about", e.currentTarget.value)} />
              <Textarea autosize minRows={2} label="Highlight (opsiyonel)" value={draft.profile.highlight ?? ""} onChange={(e) => updateProfile("highlight", e.currentTarget.value)} />
              <Textarea autosize minRows={2} label="Contact lead" value={draft.profile.contactLead ?? ""} onChange={(e) => updateProfile("contactLead", e.currentTarget.value)} />
            </Stack>
          </Tabs.Panel>

          <Tabs.Panel value="projects" pt="lg">
            <EditableList
              items={draft.projects}
              getKey={(project, index) => `${project.title}-${project.year}-${index}`}
              createItem={() => ({ title: "Yeni Proje", type: "Web App", year: "2026", description: "Proje açıklaması", tags: ["React"] })}
              onChange={(projects) => setDraft({ ...draft, projects })}
              render={(project, update) => <ProjectEditor project={project} update={update} />}
            />
          </Tabs.Panel>

          <Tabs.Panel value="experience" pt="lg">
            <EditableList
              items={draft.experience}
              getKey={(experience, index) => `${experience.period}-${experience.title}-${index}`}
              createItem={() => ({ period: "2026", title: "Yeni Deneyim", organization: "Kurum", description: "Deneyim açıklaması" })}
              onChange={(experience) => setDraft({ ...draft, experience })}
              render={(experience, update) => <ExperienceEditor experience={experience} update={update} />}
            />
          </Tabs.Panel>

          <Tabs.Panel value="skills" pt="lg">
            <EditableList
              items={draft.skills}
              getKey={(skill, index) => `${skill.group}-${index}`}
              createItem={() => ({ group: "Yeni Grup", items: ["Yeni yetenek"] })}
              onChange={(skills) => setDraft({ ...draft, skills })}
              render={(skill, update) => <SkillEditor skill={skill} update={update} />}
            />
          </Tabs.Panel>

          <Tabs.Panel value="metrics" pt="lg">
            <EditableList
              items={draft.metrics}
              getKey={(metric, index) => `${metric.label}-${index}`}
              createItem={() => ({ label: "Yeni metrik", value: "1+" })}
              onChange={(metrics) => setDraft({ ...draft, metrics })}
              render={(metric, update) => <MetricEditor metric={metric} update={update} />}
            />
          </Tabs.Panel>
        </Tabs>
      </Container>
    </Box>
  );

  function updateProfile<Key extends keyof Portfolio["profile"]>(key: Key, value: Portfolio["profile"][Key]) {
    setDraft({ ...draft, profile: { ...draft.profile, [key]: value } });
  }
}

function EditableList<T>({
  items,
  getKey,
  createItem,
  onChange,
  render
}: {
  items: T[];
  getKey: (item: T, index: number) => string;
  createItem: () => T;
  onChange: (items: T[]) => void;
  render: (item: T, update: (item: T) => void) => React.ReactNode;
}) {
  return (
    <Stack>
      <Group justify="flex-end">
        <Button leftSection={<IconPlus size={18} />} color="gray" variant="light" onClick={() => onChange([...items, createItem()])}>
          Ekle
        </Button>
      </Group>
      {items.map((item, index) => (
        <Card key={getKey(item, index)} className="editor-card">
          <Group justify="space-between" mb="md">
            <Text fw={700}>Kayıt {index + 1}</Text>
            <ActionIcon color="red" variant="light" onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}>
              <IconTrash size={18} />
            </ActionIcon>
          </Group>
          {render(item, (nextItem) => {
            onChange(items.map((current, itemIndex) => (itemIndex === index ? nextItem : current)));
          })}
        </Card>
      ))}
    </Stack>
  );
}

function ProjectEditor({ project, update }: { project: Project; update: (project: Project) => void }) {
  return (
    <Stack>
      <SimpleGrid cols={{ base: 1, md: 3 }}>
        <TextInput label="Başlık" value={project.title} onChange={(e) => update({ ...project, title: e.currentTarget.value })} />
        <TextInput label="Tip" value={project.type} onChange={(e) => update({ ...project, type: e.currentTarget.value })} />
        <TextInput label="Yıl" value={project.year} onChange={(e) => update({ ...project, year: e.currentTarget.value })} />
      </SimpleGrid>
      <Textarea autosize minRows={3} label="Açıklama" value={project.description} onChange={(e) => update({ ...project, description: e.currentTarget.value })} />
      <TagsInput label="Etiketler" value={project.tags} onChange={(tags) => update({ ...project, tags })} />
    </Stack>
  );
}

function ExperienceEditor({ experience, update }: { experience: Experience; update: (experience: Experience) => void }) {
  return (
    <Stack>
      <SimpleGrid cols={{ base: 1, md: 2 }}>
        <TextInput label="Dönem" value={experience.period} onChange={(e) => update({ ...experience, period: e.currentTarget.value })} />
        <TextInput label="Başlık" value={experience.title} onChange={(e) => update({ ...experience, title: e.currentTarget.value })} />
      </SimpleGrid>
      <TextInput label="Kurum" value={experience.organization ?? ""} onChange={(e) => update({ ...experience, organization: e.currentTarget.value })} />
      <Textarea autosize minRows={3} label="Açıklama" value={experience.description} onChange={(e) => update({ ...experience, description: e.currentTarget.value })} />
    </Stack>
  );
}

function SkillEditor({ skill, update }: { skill: Skill; update: (skill: Skill) => void }) {
  return (
    <SimpleGrid cols={{ base: 1, md: 2 }}>
      <TextInput label="Grup" value={skill.group} onChange={(e) => update({ ...skill, group: e.currentTarget.value })} />
      <TagsInput label="Yetenekler" value={skill.items} onChange={(items) => update({ ...skill, items })} />
    </SimpleGrid>
  );
}

function MetricEditor({ metric, update }: { metric: Metric; update: (metric: Metric) => void }) {
  return (
    <SimpleGrid cols={{ base: 1, md: 2 }}>
      <TextInput label="Değer" value={metric.value} onChange={(e) => update({ ...metric, value: e.currentTarget.value })} />
      <TextInput label="Etiket" value={metric.label} onChange={(e) => update({ ...metric, label: e.currentTarget.value })} />
    </SimpleGrid>
  );
}
