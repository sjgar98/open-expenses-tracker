import { Select } from '@mantine/core';
import type { GetInputPropsReturnType } from '@mantine/form';
import { useTranslation } from 'react-i18next';

const ROLLS = ['none', 'following', 'preceding'] as const;

interface RollSelectProps {
  inputProps: GetInputPropsReturnType;
  disabled: boolean;
}

export default function RollSelect({ inputProps, disabled }: RollSelectProps) {
  const { t } = useTranslation();
  return (
    <Select
      {...inputProps}
      label={t('paymentMethods.rules.roll')}
      withAsterisk
      description={t('paymentMethods.rules.rollHint')}
      allowDeselect={false}
      disabled={disabled}
      data={ROLLS.map((roll) => ({ value: roll, label: t(`paymentMethods.rules.rolls.${roll}`) }))}
    />
  );
}
