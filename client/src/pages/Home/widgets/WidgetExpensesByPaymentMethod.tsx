import { Center, Paper, Stack, Title } from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import { ApiService } from '../../../services/api/api.service';
import { useMediaQuery } from '@mantine/hooks';
import { MOBILE_MEDIA_QUERY } from '../../../constants/media-query';
import { useState } from 'react';
import { DateTime } from 'luxon';
import type { WidgetProps } from '../../../model/widget';
import { useTranslation } from 'react-i18next';
import MonthFilter from '../../../components/MonthFilter/MonthFilter';
import WidgetPieChart from './WidgetPieChart';
import OfflineUnavailable from '../../../components/OfflineUnavailable/OfflineUnavailable';
import { isUnavailableOffline, OFFLINE_LOCAL_META } from '../../../utils/offline.utils';

export default function WidgetExpensesByPaymentMethod({ height, width }: WidgetProps) {
  const { t } = useTranslation();
  const isMobile = useMediaQuery(MOBILE_MEDIA_QUERY);
  const [rangeStart, setRangeStart] = useState<DateTime>(DateTime.now().startOf('month'));
  const [rangeEnd, setRangeEnd] = useState<DateTime>(DateTime.now().endOf('month'));
  const {
    data: expensesByPaymentMethod,
    fetchStatus,
    isPlaceholderData,
  } = useQuery({
    queryKey: ['homeExpensesByPaymentMethod', rangeStart, rangeEnd],
    queryFn: () =>
      ApiService.getHomeExpensesByPaymentMethod({ rangeStart: rangeStart?.toISO()!, rangeEnd: rangeEnd?.toISO()! }),
    placeholderData: { displayCurrency: 'USD', data: [] },
    meta: OFFLINE_LOCAL_META,
  });
  const unavailableOffline = isUnavailableOffline({ data: expensesByPaymentMethod, fetchStatus, isPlaceholderData });

  function handleFilterChange(month: DateTime) {
    setRangeStart(month.startOf('month'));
    setRangeEnd(month.endOf('month'));
  }

  return (
    <Paper withBorder className="p-3" h={height ?? 400} w={isMobile ? '90vw' : (width ?? 500)}>
      <Stack h="100%">
        <Center>
          <Title order={4}>{t('home.widgets.expensesByPaymentMethod.title')}</Title>
        </Center>
        {unavailableOffline ? (
          <OfflineUnavailable compact />
        ) : (
          <Center className="flex-grow-1">
            <WidgetPieChart data={expensesByPaymentMethod!.data} displayCurrency={expensesByPaymentMethod!.displayCurrency} />
          </Center>
        )}
        <MonthFilter onChange={handleFilterChange} />
      </Stack>
    </Paper>
  );
}
