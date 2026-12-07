import { PieChart, type PieChartCell } from '@mantine/charts';
import { Paper, Text } from '@mantine/core';
import { useTranslation } from 'react-i18next';

interface WidgetPieChartProps {
  data: PieChartCell[];
  displayCurrency: string;
}

const CHART_PROPS = { h: '100%', w: '100%', style: { zIndex: 10 }, withTooltip: true } as const;

function NoDataTooltip() {
  const { t } = useTranslation();
  return (
    <Paper withBorder shadow="md" radius="md" px="md" py="sm">
      <Text size="sm">{t('home.widgets.noData')}</Text>
    </Paper>
  );
}

export default function WidgetPieChart({ data, displayCurrency }: WidgetPieChartProps) {
  const hasData = data.some((cell) => cell.value > 0);

  if (!hasData) {
    return (
      <PieChart
        {...CHART_PROPS}
        data={[{ name: 'noData', value: 1, color: 'var(--mantine-color-default-border)' }]}
        tooltipProps={{ content: NoDataTooltip }}
        strokeWidth={0}
      />
    );
  }

  return (
    <PieChart
      {...CHART_PROPS}
      data={data}
      tooltipProps={{ wrapperStyle: { width: 'max-content' } }}
      valueFormatter={(value) => `${displayCurrency} ${value.toFixed(2)}`}
      withLabels
      withLabelsLine
      labelsPosition="outside"
      labelsType="percent"
    />
  );
}
