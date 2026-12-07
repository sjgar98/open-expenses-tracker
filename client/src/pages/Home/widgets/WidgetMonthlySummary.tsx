import { CompositeChart } from '@mantine/charts';
import { Center, Paper, SegmentedControl, Stack, Title } from '@mantine/core';
import { useQuery } from '@tanstack/react-query';
import { ApiService } from '../../../services/api/api.service';
import { useState } from 'react';
import { useMediaQuery } from '@mantine/hooks';
import { MOBILE_MEDIA_QUERY } from '../../../constants/media-query';
import type { WidgetProps } from '../../../model/widget';
import { useTranslation } from 'react-i18next';
import OfflineUnavailable from '../../../components/OfflineUnavailable/OfflineUnavailable';
import { isUnavailableOffline, OFFLINE_LOCAL_META } from '../../../utils/offline.utils';

export default function WidgetMonthlySummary({ height, width }: WidgetProps) {
  const { t } = useTranslation();
  const isMobile = useMediaQuery(MOBILE_MEDIA_QUERY);
  const [filterBy, setFilterBy] = useState('last3Months');
  const {
    data: monthlySummary,
    fetchStatus,
    isPlaceholderData,
  } = useQuery({
    queryKey: ['homeSummary', filterBy],
    queryFn: () => ApiService.getUserSummary({ filterBy }),
    placeholderData: { displayCurrency: 'USD', data: [] },
    meta: OFFLINE_LOCAL_META,
  });
  const unavailableOffline = isUnavailableOffline({ data: monthlySummary, fetchStatus, isPlaceholderData });

  return (
    <Paper withBorder className="p-3" h={height ?? 400} w={isMobile ? '90vw' : (width ?? 500)}>
      <Stack h="100%">
        <Center>
          <Title order={4}>{t('home.widgets.monthlySummary.title')}</Title>
        </Center>
        {unavailableOffline ? (
          <OfflineUnavailable compact />
        ) : (
          <Center className="flex-grow-1">
            <CompositeChart
              data={monthlySummary!.data}
              dataKey="date"
              series={[
                { name: 'Income', label: t('home.widgets.monthlySummary.income'), color: 'cyan', type: 'line' },
                { name: 'Expenses', label: t('home.widgets.monthlySummary.expenses'), color: 'red', type: 'bar' },
                { name: 'Savings', label: t('home.widgets.monthlySummary.savings'), color: 'green', type: 'bar' },
                {
                  name: 'Unspent',
                  label: t('home.widgets.monthlySummary.unspent'),
                  color: 'var(--oet-contrast)',
                  type: 'bar',
                },
                {
                  name: 'SpentSavings',
                  label: t('home.widgets.monthlySummary.spentSavings'),
                  color: 'gold',
                  type: 'bar',
                },
              ]}
              barProps={{ stackId: 'a' }}
              composedChartProps={{ barCategoryGap: '30%' }}
              curveType="linear"
              withYAxis={false}
              gridAxis="y"
              valueFormatter={(value) => `${monthlySummary!.displayCurrency} ${value.toFixed(2)}`}
              style={{ flexGrow: 1, zIndex: 10 }}
              h="100%"
              w="100%"
            />
          </Center>
        )}
        <Center>
          <SegmentedControl
            value={filterBy}
            onChange={(value) => setFilterBy(value)}
            data={[
              { label: '12m', value: 'last12Months' },
              { label: '6m', value: 'last6Months' },
              { label: '3m', value: 'last3Months' },
            ]}
          />
        </Center>
      </Stack>
    </Paper>
  );
}
