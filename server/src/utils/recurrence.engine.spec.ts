import { dayOfMonth, DayOfMonthRule, nextOccurrence, normalizeRecurrenceRule, RecurrenceRule, } from './recurrence.engine';

const NO_HOLIDAYS = new Set<string>();
const MONTHLY_ON_FIRST = 'DTSTART:20260101T000000Z\nRRULE:FREQ=MONTHLY;BYMONTHDAY=1';

function dayRule(day: number, roll: DayOfMonthRule['roll']): DayOfMonthRule {
  return { kind: 'dayOfMonth', day, roll };
}

describe('recurrence engine', () => {
  describe('dayOfMonth', () => {
    it('clamps the day to the end of the month', () => {
      expect(dayOfMonth(2026, 2, 31)).toBe('2026-02-28');
      expect(dayOfMonth(2028, 2, 31)).toBe('2028-02-29');
      expect(dayOfMonth(2026, 4, 31)).toBe('2026-04-30');
    });
  });

  describe('nextOccurrence', () => {
    it('returns the clamped day without rolling', () => {
      expect(nextOccurrence(dayRule(31, 'none'), NO_HOLIDAYS, '2026-02-01')).toBe('2026-02-28');
    });

    it('rolls weekends forward', () => {
      expect(nextOccurrence(dayRule(31, 'following'), NO_HOLIDAYS, '2026-01-02')).toBe('2026-02-02');
      expect(nextOccurrence(dayRule(31, 'following'), NO_HOLIDAYS, '2026-02-03')).toBe('2026-03-02');
    });

    it('rolls holidays forward', () => {
      expect(nextOccurrence(dayRule(25, 'following'), new Set(['2026-12-25']), '2026-12-01')).toBe('2026-12-28');
    });

    it('rolls back into the previous month', () => {
      expect(nextOccurrence(dayRule(1, 'preceding'), NO_HOLIDAYS, '2026-01-30')).toBe('2026-01-30');
    });

    it('skips occurrences before the start date', () => {
      expect(nextOccurrence(dayRule(15, 'none'), NO_HOLIDAYS, '2026-01-16')).toBe('2026-02-15');
      expect(nextOccurrence(dayRule(1, 'preceding'), NO_HOLIDAYS, '2026-01-31')).toBe('2026-02-27');
    });

    it('rolls RRULE occurrences', () => {
      const rule: RecurrenceRule = { kind: 'rrule', rrule: MONTHLY_ON_FIRST, roll: 'following' };
      expect(nextOccurrence(rule, NO_HOLIDAYS, '2026-02-02')).toBe('2026-02-02');
      expect(nextOccurrence(rule, NO_HOLIDAYS, '2026-02-03')).toBe('2026-03-02');
      expect(nextOccurrence({ ...rule, roll: 'none' }, NO_HOLIDAYS, '2026-02-03')).toBe('2026-03-01');
    });

    it('returns null when the RRULE has ended', () => {
      const rule: RecurrenceRule = { kind: 'rrule', rrule: `${MONTHLY_ON_FIRST};COUNT=2`, roll: 'none' };
      expect(nextOccurrence(rule, NO_HOLIDAYS, '2026-03-01')).toBeNull();
    });
  });

  describe('normalizeRecurrenceRule', () => {
    it('keeps valid rules and strips unknown fields', () => {
      expect(normalizeRecurrenceRule({ kind: 'dayOfMonth', day: 10, roll: 'none', extra: true })).toEqual(
        dayRule(10, 'none')
      );
      expect(normalizeRecurrenceRule({ kind: 'rrule', rrule: MONTHLY_ON_FIRST, roll: 'preceding' })).toEqual({
        kind: 'rrule',
        rrule: MONTHLY_ON_FIRST,
        roll: 'preceding',
      });
    });

    it('rejects invalid rules', () => {
      expect(normalizeRecurrenceRule({ kind: 'dayOfMonth', day: 0, roll: 'none' })).toBeNull();
      expect(normalizeRecurrenceRule({ kind: 'dayOfMonth', day: 32, roll: 'none' })).toBeNull();
      expect(normalizeRecurrenceRule({ kind: 'dayOfMonth', day: 10, roll: 'later' })).toBeNull();
      expect(normalizeRecurrenceRule({ kind: 'rrule', rrule: 'nope', roll: 'none' })).toBeNull();
      expect(normalizeRecurrenceRule({ kind: 'offset', amount: 1, unit: 'calendarDays', roll: 'none' })).toBeNull();
      expect(normalizeRecurrenceRule('FREQ=MONTHLY')).toBeNull();
    });
  });
});
