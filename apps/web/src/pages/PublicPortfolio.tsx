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
      <Box component="header" className="hero">
        <Container size="md" className="hero-inner">
          <Group className="topbar" justify="space-between" wrap="nowrap">
            <Group gap="sm">
              <Box className="brand-mark">MG</Box>
              <Text fw={600} size="sm">
                {profile.name}
              </Text>
            </Group>
            <Group gap="lg" visibleFrom="sm" component="nav">
              <Anchor href="#projects">Projeler</Anchor>
              <Anchor href="#experience">Deneyim</Anchor>
              <Anchor href="#skills">Yetenekler</Anchor>
              <Anchor href="#contact">İletişim</Anchor>
            </Group>
          </Group>

          <Stack className="hero-copy" gap="xl">
            <Stack gap="sm">
              <Text className="kicker">{profile.role}</Text>
              <Title order={1}>{profile.tagline}</Title>
              <Text size="lg" c="dimmed" maw={560}>
                {profile.summary}
              </Text>
            </Stack>
            <Group gap="sm">
              <Button
                component="a"
                href={profile.cvUrl}
                target="_blank"
                rel="noreferrer"
                leftSection={<IconExternalLink size={16} />}
                variant="filled"
                color="gray"
              >
                CV
              </Button>
              <Button
                component="a"
                href={profile.cvUrl}
                download
                variant="subtle"
                color="gray"
                leftSection={<IconArrowDown size={16} />}
              >
                İndir
              </Button>
            </Group>
          </Stack>

          <SimpleGrid cols={{ base: 1, xs: 3 }} spacing="md" className="metric-row">
            {portfolio.metrics.map((metric) => (
              <Card key={metric.label} className="surface-card" padding="lg" radius="md">
                <Text fz="1.75rem" fw={700} ff="var(--font-display)" lh={1.2}>
                  {metric.value}
                </Text>
                <Text size="sm" c="dimmed" mt={4}>
                  {metric.label}
                </Text>
              </Card>
            ))}
          </SimpleGrid>
        </Container>
      </Box>

      <Container size="md">
        <section className="section intro-section">
          <Stack gap="xs">
            <Text className="kicker">Profil</Text>
            <Title order={2} fw={600}>
              Teknik kararları ürün etkisiyle birlikte düşünen yaklaşım.
            </Title>
          </Stack>
          <Text c="dimmed" size="md" lh={1.7}>
            {profile.about}
          </Text>
        </section>

        <section className="section" id="projects">
          <SectionTitle kicker="Projeler" title="Seçili işler" />
          <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
            {portfolio.projects.map((project, index) => (
              <Card key={`${project.title}-${index}`} className="project-card" padding={0} radius="md">
                <Stack gap="sm" p="lg">
                  <Group justify="space-between" gap="xs">
                    <Text size="xs" c="dimmed" tt="uppercase" fw={600} style={{ letterSpacing: "0.08em" }}>
                      {project.type}
                    </Text>
                    <Text size="sm" c="dimmed">
                      {project.year}
                    </Text>
                  </Group>
                  <Title order={3} fw={600} size="h4">
                    {project.title}
                  </Title>
                  <Text c="dimmed" size="sm" lh={1.65}>
                    {project.description}
                  </Text>
                  <Group gap={6} mt="xs">
                    {project.tags.map((tag) => (
                      <Badge key={tag} variant="outline" color="gray" size="sm" radius="sm">
                        {tag}
                      </Badge>
                    ))}
                  </Group>
                </Stack>
              </Card>
            ))}
          </SimpleGrid>
        </section>

        <section className="section split-section" id="experience">
          <SectionTitle kicker="Deneyim" title="Kariyer" />
          <Stack gap="md">
            {portfolio.experience.map((item) => (
              <Card key={`${item.period}-${item.title}`} className="timeline-card" padding="lg" radius="md">
                <Text className="kicker" mb="xs">
                  {item.period}
                </Text>
                <Title order={3} fw={600} size="h4">
                  {item.title}
                </Title>
                <Text c="dimmed" size="sm" mt="sm" lh={1.65}>
                  {item.description}
                </Text>
              </Card>
            ))}
          </Stack>
        </section>

        <section className="section" id="skills">
          <SectionTitle kicker="Yetenekler" title="Araç kutusu" />
          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
            {portfolio.skills.map((skill) => (
              <Card key={skill.group} className="skill-card" padding="lg" radius="md">
                <Title order={3} fw={600} size="h5" mb="md">
                  {skill.group}
                </Title>
                <Group gap={6}>
                  {skill.items.map((item) => (
                    <Badge key={item} variant="outline" color="gray" size="sm" radius="sm">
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
            <Title order={2} fw={600}>
              Yeni bir ürün, ekip veya problem için konuşalım.
            </Title>
          </Stack>
          <Group gap="sm">
            <Button
              component="a"
              href={`mailto:${profile.email}`}
              leftSection={<IconMail size={16} />}
              variant="filled"
              color="gray"
            >
              E-posta
            </Button>
            <Button
              component="a"
              href={profile.linkedin}
              target="_blank"
              rel="noreferrer"
              leftSection={<IconBrandLinkedin size={16} />}
              variant="subtle"
              color="gray"
            >
              LinkedIn
            </Button>
            <Button
              component="a"
              href={profile.github}
              target="_blank"
              rel="noreferrer"
              leftSection={<IconBrandGithub size={16} />}
              variant="subtle"
              color="gray"
            >
              GitHub
            </Button>
          </Group>
        </section>

        <Box component="footer" py="xl" style={{ borderTop: "1px solid var(--line)" }}>
          <Text size="sm" c="dimmed" ta="center">
            © {new Date().getFullYear()} {profile.name}
          </Text>
        </Box>
      </Container>
    </Box>
  );
}

function SectionTitle({ kicker, title }: { kicker: string; title: string }) {
  return (
    <Stack gap={4} mb="xl">
      <Text className="kicker">{kicker}</Text>
      <Title order={2} fw={600}>
        {title}
      </Title>
    </Stack>
  );
}
