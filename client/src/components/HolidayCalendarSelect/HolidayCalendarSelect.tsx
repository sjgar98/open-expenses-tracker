import { Anchor, Select } from '@mantine/core';
import type { GetInputPropsReturnType } from '@mantine/form';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { ApiService } from '../../services/api/api.service';

interface HolidayCalendarSelectProps {
  inputProps: GetInputPropsReturnType;
  disabled: boolean;
}

export default function HolidayCalendarSelect({ inputProps, disabled }: HolidayCalendarSelectProps) {
  const { t } = useTranslation();
  const { data: holidayCalendars } = useQuery({
    queryKey: ['holidayCalendars'],
    queryFn: () => ApiService.getUserHolidayCalendars(),
  });
  return (
    <Select
      clearable
      {...inputProps}
      label={t('paymentMethods.rules.holidayCalendar')}
      description={
        <Anchor component={Link} to="/holiday-calendars" size="xs">
          {t('paymentMethods.rules.manageHolidayCalendars')}
        </Anchor>
      }
      placeholder={t('paymentMethods.rules.noHolidayCalendar')}
      disabled={disabled}
      data={holidayCalendars?.map((calendar) => ({ value: calendar.uuid, label: calendar.name })) ?? []}
    />
  );
}
