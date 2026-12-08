import { DateTime } from 'luxon';
import { applyRoll, isIntInRange, isOneOf, normalizeRRule, parseRRule, Roll, ROLLS, RRuleRule, rruleDateToIso, } from './credit-cycle.engine';

export interface DayOfMonthRule {
  kind: 'dayOfMonth';
  day: number;
  roll: Roll;
}

export type RecurrenceRule = RRuleRule | DayOfMonthRule;

const ROLL_LOOKBACK_DAYS = 7;
const MAX_RRULE_OCCURRENCES_SCANNED = 1000;
const MAX_MONTHS_SCANNED = 24;

function toDay(iso: string): DateTime {
  return DateTime.fromISO(iso, { zone: 'utc' });
}

function toIso(day: DateTime): string {
  return day.toISODate()!;
}

export function dayOfMonth(year: number, month: number, day: number): string {
  const firstOfMonth = DateTime.utc(year, month, 1);
  return toIso(firstOfMonth.set({ day: Math.min(day, firstOfMonth.daysInMonth!) }));
}

function* rawOccurrences(rule: RecurrenceRule, start: string): Generator<string> {
  if (rule.kind === 'dayOfMonth') {
    const firstMonth = toDay(start).startOf('month');
    for (let offset = 0; offset < MAX_MONTHS_SCANNED; offset++) {
      const month = firstMonth.plus({ months: offset });
      yield dayOfMonth(month.year, month.month, rule.day);
    }
    return;
  }
  const parsed = parseRRule(rule.rrule, start);
  let occurrence = parsed.after(toDay(start).toJSDate(), true);
  for (let scanned = 0; occurrence && scanned < MAX_RRULE_OCCURRENCES_SCANNED; scanned++) {
    yield rruleDateToIso(occurrence);
    occurrence = parsed.after(occurrence);
  }
}

export function nextOccurrence(rule: RecurrenceRule, holidays: ReadonlySet<string>, from: string): string | null {
  const start = toIso(toDay(from).minus({ days: ROLL_LOOKBACK_DAYS }));
  for (const occurrence of rawOccurrences(rule, start)) {
    const rolled = applyRoll(occurrence, rule.roll, holidays);
    if (rolled >= from) return rolled;
  }
  return null;
}

function normalizeDayOfMonth(rule: Record<string, unknown>): DayOfMonthRule | null {
  return isIntInRange(rule.day, 1, 31) && isOneOf(ROLLS, rule.roll)
    ? { kind: 'dayOfMonth', day: rule.day, roll: rule.roll }
    : null;
}

export function normalizeRecurrenceRule(value: unknown): RecurrenceRule | null {
  if (!value || typeof value !== 'object') return null;
  const rule = value as Record<string, unknown>;
  switch (rule.kind) {
    case 'rrule':
      return normalizeRRule(rule);
    case 'dayOfMonth':
      return normalizeDayOfMonth(rule);
    default:
      return null;
  }
}
