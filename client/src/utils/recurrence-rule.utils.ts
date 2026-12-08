import type { Roll } from '../model/payment-methods';
import type { RecurrenceRule, RecurrenceRuleDraft } from '../model/recurrence';

type RecurrenceRuleDraftField = Exclude<keyof RecurrenceRuleDraft, 'kind'>;

const REQUIRED_FIELDS: Record<RecurrenceRule['kind'], RecurrenceRuleDraftField[]> = {
  dayOfMonth: ['day', 'roll'],
  rrule: ['rrule', 'roll'],
};

export const DEFAULT_RECURRENCE_RULE_DRAFT: RecurrenceRuleDraft = { kind: 'dayOfMonth', day: '', rrule: '', roll: '' };

export function validateRecurrenceRule(draft: RecurrenceRuleDraft, requiredMessage: string): Record<string, string> {
  const missing = REQUIRED_FIELDS[draft.kind].filter((field) => String(draft[field]).trim() === '');
  return Object.fromEntries(missing.map((field) => [`recurrenceRule.${field}`, requiredMessage]));
}

export function toRecurrenceRule(draft: RecurrenceRuleDraft): RecurrenceRule {
  const roll = draft.roll as Roll;
  return draft.kind === 'dayOfMonth'
    ? { kind: 'dayOfMonth', day: Number(draft.day), roll }
    : { kind: 'rrule', rrule: draft.rrule.trim(), roll };
}

export function toRecurrenceRuleDraft(rule: RecurrenceRule | null | undefined): RecurrenceRuleDraft {
  return rule ? { ...DEFAULT_RECURRENCE_RULE_DRAFT, ...rule } : DEFAULT_RECURRENCE_RULE_DRAFT;
}
