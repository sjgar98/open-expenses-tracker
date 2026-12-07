import { Box, SegmentedControl } from '@mantine/core';
import { useElementSize, useMergedRef } from '@mantine/hooks';
import { DateTime } from 'luxon';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';

const MAX_MONTHS = 12;

interface MonthFilterProps {
  onChange: (month: DateTime) => void;
}

function lastMonths(count: number) {
  const currentMonth = DateTime.now().startOf('month');
  return Array.from({ length: count }, (_, i) => {
    const month = currentMonth.minus({ months: count - 1 - i });
    return { label: month.toFormat('MMM'), value: month.toISO()! };
  });
}

function countFittingFromEnd(itemWidths: number[], overhead: number, availableWidth: number) {
  let usedWidth = overhead;
  let count = 0;
  for (let i = itemWidths.length - 1; i >= 0 && usedWidth + itemWidths[i] <= availableWidth; i--) {
    usedWidth += itemWidths[i];
    count++;
  }
  return Math.max(count, 1);
}

export default function MonthFilter({ onChange }: MonthFilterProps) {
  const months = useMemo(() => lastMonths(MAX_MONTHS), []);
  const [selected, setSelected] = useState(months[months.length - 1].value);
  const { ref: containerRef, width: containerWidth } = useElementSize();
  const { ref: measureSizeRef, width: measuredWidth } = useElementSize();
  const measureNodeRef = useRef<HTMLDivElement>(null);
  const measureRef = useMergedRef(measureSizeRef, measureNodeRef);
  const [controlWidths, setControlWidths] = useState<number[]>([]);

  useLayoutEffect(() => {
    const controls = measureNodeRef.current?.querySelectorAll('.mantine-SegmentedControl-control') ?? [];
    setControlWidths(Array.from(controls, (control) => control.getBoundingClientRect().width));
  }, [measuredWidth]);

  const isMeasured = containerWidth > 0 && controlWidths.length === months.length;
  const overhead = measuredWidth - controlWidths.reduce((sum, width) => sum + width, 0);
  const visibleCount = isMeasured ? countFittingFromEnd(controlWidths, overhead, containerWidth) : MAX_MONTHS;

  function handleChange(value: string) {
    setSelected(value);
    onChange(DateTime.fromISO(value));
  }

  return (
    <Box ref={containerRef} pos="relative" w="100%" style={{ display: 'flex', justifyContent: 'center' }}>
      <SegmentedControl
        value={selected}
        onChange={handleChange}
        data={months.slice(-visibleCount)}
        style={{ visibility: isMeasured ? undefined : 'hidden' }}
      />
      <Box
        ref={measureRef}
        pos="absolute"
        w="max-content"
        aria-hidden
        style={{ visibility: 'hidden', pointerEvents: 'none', top: 0, left: 0 }}
      >
        <SegmentedControl data={months} />
      </Box>
    </Box>
  );
}
