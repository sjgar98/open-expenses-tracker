import { ChartTooltip, PieChart, type PieChartCell } from '@mantine/charts';
import { Divider, Group, Paper, Text } from '@mantine/core';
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

interface TotalTooltipProps {
  data: PieChartCell[];
  formatValue: (value: number) => string;
}

export function TotalTooltip({ data, formatValue }: TotalTooltipProps) {
  const { t } = useTranslation();
  const total = data.reduce((sum, cell) => sum + cell.value, 0);
  return (
    <Paper withBorder shadow="md">
      <ChartTooltip
        payload={data}
        type="radial"
        valueFormatter={formatValue}
        styles={{ tooltip: { border: 0, boxShadow: 'none', backgroundColor: 'transparent' } }}
      />
      <Divider />
      <Group justify="space-between" px="md" py="sm">
        <Text size="sm" fw={500}>
          {t('home.widgets.total')}
        </Text>
        <Text size="sm" fw={500}>
          {formatValue(total)}
        </Text>
      </Group>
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

  const formatValue = (value: number) => `${displayCurrency} ${value.toFixed(2)}`;

  return (
    <PieChart
      {...CHART_PROPS}
      data={data}
      tooltipProps={{
        wrapperStyle: { width: 'max-content' },
        content: () => <TotalTooltip data={data} formatValue={formatValue} />,
      }}
      valueFormatter={formatValue}
      withLabels
      withLabelsLine
      labelsPosition="outside"
      labelsType="percent"
    />
  );
}
