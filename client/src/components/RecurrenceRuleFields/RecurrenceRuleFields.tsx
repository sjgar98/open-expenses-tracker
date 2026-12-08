import { NumberInput, Paper, SegmentedControl, Stack, Textarea, Title } from '@mantine/core';
import type { UseFormReturnType } from '@mantine/form';
import { useTranslation } from 'react-i18next';
import type { RecurrenceFormFields } from '../../model/recurrence';
import HolidayCalendarSelect from '../HolidayCalendarSelect/HolidayCalendarSelect';
import RollSelect from '../RollSelect/RollSelect';
import RRuleGenerator from '../RRuleGenerator/RRuleGenerator';

interface RecurrenceRuleFieldsProps {
  form: UseFormReturnType<RecurrenceFormFields>;
  title: string;
  disabled: boolean;
}

export default function RecurrenceRuleFields({ form, title, disabled }: RecurrenceRuleFieldsProps) {
  const { t } = useTranslation();
  const rule = form.getValues().recurrenceRule;

  return (
    <Stack gap="md">
      <HolidayCalendarSelect inputProps={form.getInputProps('holidayCalendar')} disabled={disabled} />

      <Paper withBorder p="md">
        <Stack gap="sm">
          <Title order={5}>{title}</Title>
          <SegmentedControl
            {...form.getInputProps('recurrenceRule.kind')}
            disabled={disabled}
            data={[
              { value: 'dayOfMonth', label: t('recurrence.kinds.dayOfMonth') },
              { value: 'rrule', label: t('recurrence.kinds.rrule') },
            ]}
          />
          {rule.kind === 'dayOfMonth' && (
            <NumberInput
              {...form.getInputProps('recurrenceRule.day')}
              label={t('recurrence.day')}
              withAsterisk
              description={t('recurrence.dayHint')}
              inputWrapperOrder={['label', 'input', 'description', 'error']}
              min={1}
              max={31}
              allowDecimal={false}
              disabled={disabled}
            />
          )}
          {rule.kind === 'rrule' && (
            <>
              <Textarea
                {...form.getInputProps('recurrenceRule.rrule')}
                label={t('paymentMethods.rules.rrule')}
                withAsterisk
                maxRows={2}
                disabled={disabled}
              />
              <RRuleGenerator />
            </>
          )}
          <RollSelect inputProps={form.getInputProps('recurrenceRule.roll')} disabled={disabled} />
        </Stack>
      </Paper>
    </Stack>
  );
}
