import { Anchor, Text } from '@mantine/core';

const NIGHTLY_PREFIX = 'nightly-';
const RELEASE_PATTERN = /^v\d+\.\d+\.\d+$/;

function getDisplayText(version: string) {
  return version.startsWith(NIGHTLY_PREFIX) ? `#${version.slice(NIGHTLY_PREFIX.length)}` : version;
}

function getLink(version: string, repoUrl: string) {
  if (!repoUrl) return undefined;
  if (version.startsWith(NIGHTLY_PREFIX)) return `${repoUrl}/commit/${version.slice(NIGHTLY_PREFIX.length)}`;
  if (RELEASE_PATTERN.test(version)) return `${repoUrl}/releases/tag/${version}`;
  return undefined;
}

export default function VersionLabel() {
  const text = getDisplayText(__APP_VERSION__);
  const link = getLink(__APP_VERSION__, __APP_REPO_URL__);

  return link ? (
    <Anchor href={link} target="_blank" rel="noreferrer" size="xs" c="dimmed" ta="center">
      {text}
    </Anchor>
  ) : (
    <Text size="xs" c="dimmed" ta="center">
      {text}
    </Text>
  );
}
