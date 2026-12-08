import type { HolidayCalendar } from './holiday-calendars';
import type { RecurrenceRule, RecurrenceRuleDraft } from './recurrence';
import type { Currency } from './currencies';
import type { ExpenseCategory } from './expense-categories';
import type { PaginationDto } from './pagination';
import type { PaymentMethod } from './payment-methods';
import type { SavingsBucket } from './savings-buckets';
import type { Tax } from './taxes';

export interface Expense {
  uuid: string;
  description: string;
  amount: number;
  currency: Currency;
  paymentMethod: PaymentMethod;
  category: ExpenseCategory;
  savingsBucket: SavingsBucket | null;
  taxes: Tax[];
  date: string;
}

export interface ExpenseForm {
  description: string;
  amount: string;
  currency: string;
  paymentMethod: string;
  category: string;
  savingsBucket: string | null;
  taxes: string[];
  date: string;
}

export interface ExpenseDto {
  description: string;
  amount: number;
  currency: number;
  paymentMethod: string;
  category: string;
  savingsBucket: string | null;
  taxes: string[];
  date: string;
}

export interface ExpenseFilterDto extends PaginationDto {
  sortBy: keyof Expense;
  sortOrder: 'asc' | 'desc';
  rangeStart: string | null;
  rangeEnd: string | null;
  category: string | null;
  searchTerm: string;
}

export interface RecurringExpense {
  uuid: string;
  description: string;
  amount: number;
  currency: Currency;
  paymentMethod: PaymentMethod;
  category: ExpenseCategory;
  status: boolean;
  taxes: Tax[];
  recurrenceRule: RecurrenceRule;
  holidayCalendar: Pick<HolidayCalendar, 'uuid' | 'name'> | null;
  nextOccurrence: string | null;
  lastOccurrence: string | null;
}

export interface RecurringExpenseForm {
  description: string;
  amount: string;
  currency: string;
  paymentMethod: string;
  category: string;
  status: boolean;
  taxes: string[];
  recurrenceRule: RecurrenceRuleDraft;
  holidayCalendar: string | null;
}

export interface RecurringExpenseDto {
  description: string;
  amount: number;
  currency: number;
  paymentMethod: string;
  category: string;
  taxes: string[];
  status: boolean;
  recurrenceRule: RecurrenceRule;
  holidayCalendar: string | null;
}

export interface RecurringExpenseFilterDto extends PaginationDto {
  sortBy: keyof RecurringExpense;
  sortOrder: 'asc' | 'desc';
}

export interface ExpensesState {
  oneTime: Omit<ExpenseFilterDto, keyof PaginationDto>;
  recurring: Omit<RecurringExpenseFilterDto, keyof PaginationDto>;
}
