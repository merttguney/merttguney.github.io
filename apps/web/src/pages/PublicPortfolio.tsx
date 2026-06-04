import {
  Anchor,
  Badge,
  Box,
  Button,
  Card,
  Container,
  Group,
  SimpleGrid,
  Stack,
  Text,
  Title
} from "@mantine/core";
import {
  IconArrowDown,
  IconBrandGithub,
  IconBrandLinkedin,
  IconExternalLink,
  IconMail
} from "@tabler/icons-react";
import type { Portfolio } from "../types";

type Props = {
  portfolio: Portfolio;
};

export function PublicPortfolio({ portfolio }: Props) {
  const { profile } = portfolio;

  return (
    <Box className="public-shell">
      <Box className="hero">
        <img className="hero-media" src="/assets/portfolio-hero.png" alt="Modern dijital portfolyo arayuzu" />
        <Box className="hero-scrim" />
        <Container size="xl" className="hero-inner">
          <Group className="topbar" justify="space-between">
            <Group gap="sm">
              <Box className="brand-mark">MG</Box>
              <Text fw={800}>{profile.name}</Text>
            </Group>
            <Group gap="xs" visibleFrom="sm">
              <Anchor href="#projects">Projeler</Anchor>
              <Anchor href="#experience">Deneyim</Anchor>
              <Anchor href="#skills">Yetenekler</Anchor>
              <Anchor href="#contact">İletişim</Anchor>
              <Button component="a" href="/admin" variant="outline" color="lime" size="sm">
                Admin
              </Button>
            </Group>
          </Group>

          <Stack className="hero-copy" gap="lg">
            <Badge color="lime" variant="light" w="fit-content">
              {profile.role}
            </Badge>
            <Title order={1}>{profile.tagline}</Title>
            <Text size="xl" c="gray.2" maw={760}>
              {profile.summary}
            </Text>
            <Group>
              <Button
                component="a"
                href={profile.cvUrl}
                target="_blank"
                leftSection={<IconExternalLink size={18} />}
                color="lime"
              >
                CV Görüntüle
              </Button>
              <Button
                component="a"
                href={profile.cvUrl}
                download
                variant="white"
                leftSection={<IconArrowDown size={18} />}
              >
                CV İndir
              </Button>
            </Group>
          </Stack>

          <SimpleGrid cols={{ base: 1, xs: 3 }} spacing="sm" className="metric-row">
            {portfolio.metrics.map((metric) => (
              <Card key={metric.label} className="glass-card">
                <Text fz={28} fw={900}>
                  {metric.value}
                </Text>
                <Text c="gray.4" fw={700}>
                  {metric.label}
                </Text>
              </Card>
            ))}
          </SimpleGrid>
        </Container>
      </Box>

      <Container size="xl">
        <section className="section intro-section">
          <Stack gap="xs">
            <Text className="kicker">Profil</Text>
            <Title order={2}>Teknik kararları ürün etkisiyle birlikte düşünen yaklaşım.</Title>
          </Stack>
          <Text c="gray.3" size="lg">
            {profile.about}
          </Text>
        </section>

        <section className="section" id="projects">
          <SectionTitle kicker="Seçili İşler" title="Projeler" />
          <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
            {portfolio.projects.map((project, index) => (
              <Card key={`${project.title}-${index}`} className="project-card">
                <Group justify="space-between">
                  <Badge color={index % 3 === 0 ? "cyan" : index % 3 === 1 ? "lime" : "red"} variant="light">
                    {project.type}
                  </Badge>
                  <Text c="gray.5" fw={800}>
                    {project.year}
                  </Text>
                </Group>
                <Title order={3}>{project.title}</Title>
                <Text c="gray.3">{project.description}</Text>
                <Group gap="xs" mt="auto">
                  {project.tags.map((tag) => (
                    <Badge key={tag} color="dark" variant="filled">
                      {tag}
                    </Badge>
                  ))}
                </Group>
              </Card>
            ))}
          </SimpleGrid>
        </section>

        <section className="section split-section" id="experience">
          <SectionTitle kicker="Kariyer" title="Deneyim" />
          <Stack gap="sm">
            {portfolio.experience.map((item) => (
              <Card key={`${item.period}-${item.title}`} className="timeline-card">
                <Text className="kicker">{item.period}</Text>
                <Title order={3}>{item.title}</Title>
                <Text c="gray.3">{item.description}</Text>
              </Card>
            ))}
          </Stack>
        </section>

        <section className="section" id="skills">
          <SectionTitle kicker="Araç Kutusu" title="Yetenekler" />
          <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} spacing="md">
            {portfolio.skills.map((skill) => (
              <Card key={skill.group} className="skill-card">
                <Title order={3}>{skill.group}</Title>
                <Group gap="xs">
                  {skill.items.map((item) => (
                    <Badge key={item} color="teal" variant="light">
                      {item}
                    </Badge>
                  ))}
                </Group>
              </Card>
            ))}
          </SimpleGrid>
        </section>

        <section className="section contact-section" id="contact">
          <Stack gap="xs">
            <Text className="kicker">İletişim</Text>
            <Title order={2}>Yeni bir ürün, ekip veya problem için konuşalım.</Title>
          </Stack>
          <Group>
            <Button component="a" href={`mailto:${profile.email}`} leftSection={<IconMail size={18} />} color="lime">
              E-posta
            </Button>
            <Button component="a" href={profile.linkedin} leftSection={<IconBrandLinkedin size={18} />} variant="outline">
              LinkedIn
            </Button>
            <Button component="a" href={profile.github} leftSection={<IconBrandGithub size={18} />} variant="outline">
              GitHub
            </Button>
          </Group>
        </section>
      </Container>
    </Box>
  );
}

function SectionTitle({ kicker, title }: { kicker: string; title: string }) {
  return (
    <Stack gap={4} mb="lg">
      <Text className="kicker">{kicker}</Text>
      <Title order={2}>{title}</Title>
    </Stack>
  );
}
