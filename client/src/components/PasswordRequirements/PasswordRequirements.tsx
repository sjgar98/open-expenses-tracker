import { Group, Stack, Text } from '@mantine/core';
import { IconCheck, IconX } from '@tabler/icons-react';
import { useTranslation } from 'react-i18next';
import { PASSWORD_REQUIREMENTS } from '../../utils/password.utils';

interface PasswordRequirementsProps {
  password: string;
  repeatPassword: string;
}

export default function PasswordRequirements({ password, repeatPassword }: PasswordRequirementsProps) {
  const { t } = useTranslation();

  return (
    <Stack gap={4}>
      {PASSWORD_REQUIREMENTS.map(({ labelKey, test }) => {
        const met = test(password, repeatPassword);
        return (
          <Group key={labelKey} gap="xs" wrap="nowrap">
            {met ? (
              <IconCheck size={16} color="var(--mantine-color-green-6)" />
            ) : (
              <IconX size={16} color="var(--mantine-color-red-6)" />
            )}
            <Text size="sm" c={met ? 'green' : 'red'}>
              {t(labelKey)}
            </Text>
          </Group>
        );
      })}
    </Stack>
  );
}
