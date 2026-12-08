import { IsBoolean, IsDateString, IsIn, IsNumber, IsOptional, IsString, IsUUID, Min, ValidateIf, } from 'class-validator';
import { IsRecurrenceRule } from 'src/decorators/is-recurrence-rule.decorator';
import type { RecurrenceRule } from 'src/utils/recurrence.engine';
import { PaginationDto } from './pagination.dto';

export class IncomeDto {
  @IsString()
  description: string;

  @IsNumber()
  @Min(0)
  amount: number;

  @IsNumber()
  currency: number;

  @IsString()
  account: string;

  @IsString()
  source: string;

  @IsDateString()
  date: string;
}

export class RecurringIncomeDto {
  @IsString()
  description: string;

  @IsNumber()
  @Min(0)
  amount: number;

  @IsNumber()
  currency: number;

  @IsString()
  account: string;

  @IsString()
  source: string;

  @IsBoolean()
  status: boolean;

  @IsRecurrenceRule()
  recurrenceRule: RecurrenceRule;

  @ValidateIf((o) => o.holidayCalendar != null)
  @IsUUID()
  holidayCalendar?: string | null;
}

export class IncomeFilterDto extends PaginationDto {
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
}

export class RecurringIncomeFilterDto extends PaginationDto {
  @IsIn(['nextOccurrence'])
  sortBy: 'nextOccurrence';

  @IsIn(['asc', 'desc'])
  sortOrder: 'asc' | 'desc';
}
