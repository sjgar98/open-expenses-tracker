import type { Roll } from './payment-methods';

export type DayOfMonthRule = { kind: 'dayOfMonth'; day: number; roll: Roll };
export type RecurrenceRule = { kind: 'rrule'; rrule: string; roll: Roll } | DayOfMonthRule;

export interface RecurrenceRuleDraft {
  kind: RecurrenceRule['kind'];
  day: number | '';
  rrule: string;
  roll: Roll | '';
}

export interface RecurrenceFormFields {
  recurrenceRule: RecurrenceRuleDraft;
  holidayCalendar: string | null;
}
