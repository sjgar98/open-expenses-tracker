import { Type } from 'class-transformer';
import { IsArray, IsBoolean, IsDateString, IsIn, IsNumber, IsOptional, IsString, IsUUID, Min, ValidateIf, } from 'class-validator';
import { IsRecurrenceRule } from 'src/decorators/is-recurrence-rule.decorator';
import type { RecurrenceRule } from 'src/utils/recurrence.engine';
import { PaginationDto } from './pagination.dto';

export class ExpenseDto {
  @IsString()
  description: string;

  @IsNumber()
  amount: number;

  @IsNumber()
  currency: number;

  @IsString()
  paymentMethod: string;

  @IsString()
  category: string;

  @IsOptional()
  @IsString()
  savingsBucket: string | null;

  @IsArray()
  @Type(() => String)
  taxes: string[];

  @IsDateString()
  date: string;
}

export class RecurringExpenseDto {
  @IsString()
  description: string;

  @IsNumber()
  amount: number;

  @IsNumber()
  currency: number;

  @IsString()
  paymentMethod: string;

  @IsString()
  category: string;

  @IsBoolean()
  status: boolean;

  @IsArray()
  @Type(() => String)
  taxes: string[];

  @IsRecurrenceRule()
  recurrenceRule: RecurrenceRule;

  @ValidateIf((o) => o.holidayCalendar != null)
  @IsUUID()
  holidayCalendar?: string | null;
}

export class ExpenseFilterDto extends PaginationDto {
  @IsIn(['date'])
  sortBy: 'date';

  @IsIn(['asc', 'desc'])
  sortOrder: 'asc' | 'desc';

  @IsOptional()
  @IsDateString()
  rangeStart?: string;

  @IsOptional()
  @IsDateString()
  rangeEnd?: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsString()
  searchTerm?: string;
}

export class RecurringExpenseFilterDto extends PaginationDto {
  @IsIn(['nextOccurrence'])
  sortBy: 'nextOccurrence';

  @IsIn(['asc', 'desc'])
  sortOrder: 'asc' | 'desc';
}
