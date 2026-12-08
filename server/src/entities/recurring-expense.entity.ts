import { Column, Entity, JoinTable, ManyToMany, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Currency } from './currency.entity';
import { PaymentMethod } from './payment-method.entity';
import { Tax } from './tax.entity';
import { User } from './user.entity';
import { ColumnNumericTransformer } from 'src/transformers/numeric.transformer';
import { ExpenseCategory } from './expense-category.entity';
import { HolidayCalendar } from './holiday-calendar.entity';
import type { RecurrenceRule } from 'src/utils/recurrence.engine';

@Entity()
export class RecurringExpense {
  @PrimaryGeneratedColumn('uuid')
  uuid: string;

  @ManyToOne(() => User, { nullable: false })
  user: User;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'decimal', precision: 19, scale: 2, transformer: new ColumnNumericTransformer() })
  amount: number;

  @ManyToOne(() => Currency, { nullable: false })
  currency: Currency;

  @ManyToOne(() => PaymentMethod, { nullable: false })
  paymentMethod: PaymentMethod;

  @ManyToOne(() => ExpenseCategory, { nullable: true })
  category: ExpenseCategory;

  @Column({ type: 'boolean', default: true })
  status: boolean;

  @ManyToMany(() => Tax, { cascade: true })
  @JoinTable()
  taxes: Tax[];

  @Column({ type: 'json' })
  recurrenceRule: RecurrenceRule;

  @ManyToOne(() => HolidayCalendar, { nullable: true })
  holidayCalendar: HolidayCalendar | null;

  @Column({ type: 'datetime', nullable: true })
  nextOccurrence: Date | null;

  @Column({ type: 'datetime', nullable: true })
  lastOccurrence: Date | null;
}
