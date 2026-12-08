import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DateTime } from 'luxon';
import { ExpenseDto, ExpenseFilterDto, RecurringExpenseDto, RecurringExpenseFilterDto } from 'src/dto/expenses.dto';
import { Currency } from 'src/entities/currency.entity';
import { ExpenseCategory } from 'src/entities/expense-category.entity';
import { Expense } from 'src/entities/expense.entity';
import { PaymentMethod } from 'src/entities/payment-method.entity';
import { RecurringExpense } from 'src/entities/recurring-expense.entity';
import { LoggedUser } from 'src/entities/user.entity';
import { CurrencyNotFoundException } from 'src/exceptions/currencies.exceptions';
import { ExpenseNotFoundException, RecurringExpenseNotFoundException } from 'src/exceptions/expenses.exceptions';
import { PaymentMethodNotFoundException } from 'src/exceptions/payment-methods.exceptions';
import { PaginatedResults } from 'src/types/pagination';
import { nextOccurrence, normalizeRecurrenceRule, RecurrenceRule } from 'src/utils/recurrence.engine';
import { Between, ILike, In, LessThanOrEqual, MoreThanOrEqual, Repository } from 'typeorm';
import { HolidayLookupService } from '../holiday-calendars/holiday-lookup.service';
import { isoDateToLocalDate, today } from '../payment-methods/credit-schedule.service';

@Injectable()
export class ExpensesService {
  constructor(
    @InjectRepository(Expense)
    private readonly expenseRepository: Repository<Expense>,
    @InjectRepository(RecurringExpense)
    private readonly recurringExpenseRepository: Repository<RecurringExpense>,
    @InjectRepository(Currency)
    private readonly currencyRepository: Repository<Currency>,
    @InjectRepository(PaymentMethod)
    private readonly paymentMethodRepository: Repository<PaymentMethod>,
    @InjectRepository(ExpenseCategory)
    private readonly expenseCategoryRepository: Repository<ExpenseCategory>,
    private readonly holidayLookupService: HolidayLookupService
  ) {}

  async getUserExpenses(user: LoggedUser, query: ExpenseFilterDto): Promise<PaginatedResults<Expense>> {
    const { page, pageSize, sortBy, sortOrder, rangeStart, rangeEnd } = query;
    const [result, total] = await this.expenseRepository.findAndCount({
      where: {
        user: { uuid: user.uuid },
        description: query.searchTerm ? ILike(`%${query.searchTerm}%`) : undefined,
        date: rangeStart
          ? rangeEnd
            ? Between(DateTime.fromISO(rangeStart).toJSDate(), DateTime.fromISO(rangeEnd).toJSDate())
            : MoreThanOrEqual(DateTime.fromISO(rangeStart).toJSDate())
          : rangeEnd
            ? LessThanOrEqual(DateTime.fromISO(rangeEnd).toJSDate())
            : undefined,
        category: query.category ? { uuid: query.category } : undefined,
      },
      order: { [sortBy]: sortOrder },
      relations: { currency: true, paymentMethod: true, category: true, taxes: true, savingsBucket: true },
      take: pageSize,
      skip: (page - 1) * pageSize,
    });
    return { items: result, totalCount: total, pageSize: pageSize, currentPage: page };
  }

  async getUserExpenseCategories(user: LoggedUser): Promise<ExpenseCategory[]> {
    const categoryUuids = await this.expenseRepository
      .createQueryBuilder('expense')
      .where('expense.userUuid = :userUuid', { userUuid: user.uuid })
      .distinctOn(['expense.category'])
      .select('expense.category', 'category')
      .getRawMany()
      .then((results) => results.map((result) => result.category));
    return this.expenseCategoryRepository.find({
      where: { uuid: In(categoryUuids) },
      order: { name: 'ASC' },
    });
  }

  async getUserExpenseByUuid(user: LoggedUser, expenseUuid: string): Promise<Expense> {
    const expense = await this.expenseRepository.findOne({
      where: { uuid: expenseUuid, user: { uuid: user.uuid } },
      relations: { currency: true, paymentMethod: true, category: true, taxes: true, savingsBucket: true },
    });
    if (!expense) throw new ExpenseNotFoundException();
    return expense;
  }

  async getUserRecurringExpenses(
    user: LoggedUser,
    query: RecurringExpenseFilterDto
  ): Promise<PaginatedResults<RecurringExpense>> {
    const { page, pageSize } = query;
    const [result, total] = await this.recurringExpenseRepository.findAndCount({
      where: { user: { uuid: user.uuid } },
      relations: { currency: true, paymentMethod: true, category: true, taxes: true, holidayCalendar: true },
      order: { [query.sortBy]: query.sortOrder },
      take: pageSize,
      skip: (page - 1) * pageSize,
    });
    return { items: result, totalCount: total, pageSize: pageSize, currentPage: page };
  }

  async getUserRecurringExpenseByUuid(user: LoggedUser, recurringExpenseUuid: string): Promise<RecurringExpense> {
    const recurringExpense = await this.recurringExpenseRepository.findOne({
      where: { uuid: recurringExpenseUuid, user: { uuid: user.uuid } },
      relations: { currency: true, paymentMethod: true, category: true, taxes: true, holidayCalendar: true },
    });
    if (!recurringExpense) throw new RecurringExpenseNotFoundException();
    return recurringExpense;
  }

  async createUserExpense(user: LoggedUser, expenseDto: ExpenseDto): Promise<Expense> {
    const paymentMethod = await this.paymentMethodRepository.findOne({
      where: { uuid: expenseDto.paymentMethod, user: { uuid: user.uuid } },
      relations: { account: { currency: true } },
    });
    if (!paymentMethod) throw new PaymentMethodNotFoundException();
    const expenseCurrency = await this.currencyRepository.findOneBy({ id: expenseDto.currency });
    if (!expenseCurrency) throw new CurrencyNotFoundException();
    const newExpense = this.expenseRepository.create({
      user: { uuid: user.uuid },
      description: expenseDto.description,
      amount: expenseDto.amount,
      currency: { id: expenseDto.currency },
      paymentMethod: { uuid: expenseDto.paymentMethod },
      category: { uuid: expenseDto.category },
      savingsBucket: expenseDto.savingsBucket ? { uuid: expenseDto.savingsBucket } : null,
      taxes: expenseDto.taxes.map((uuid) => ({ uuid })),
      date: DateTime.fromISO(expenseDto.date).toJSDate(),
    });
    return this.expenseRepository.save(newExpense);
  }

  async createUserRecurringExpense(
    user: LoggedUser,
    recurringExpenseDto: RecurringExpenseDto
  ): Promise<RecurringExpense> {
    const recurrenceRule = normalizeRecurrenceRule(recurringExpenseDto.recurrenceRule)!;
    const holidayCalendar = await this.holidayLookupService.getUserHolidayCalendar(
      user,
      recurringExpenseDto.holidayCalendar
    );
    const newRecurringExpense = this.recurringExpenseRepository.create({
      user: { uuid: user.uuid },
      description: recurringExpenseDto.description,
      amount: recurringExpenseDto.amount,
      currency: { id: recurringExpenseDto.currency },
      paymentMethod: { uuid: recurringExpenseDto.paymentMethod },
      category: { uuid: recurringExpenseDto.category },
      taxes: recurringExpenseDto.taxes.map((uuid) => ({ uuid })),
      status: recurringExpenseDto.status,
      recurrenceRule,
      holidayCalendar: holidayCalendar ? { uuid: holidayCalendar.uuid } : null,
      nextOccurrence: await this.nextOccurrenceDate(recurrenceRule, holidayCalendar?.uuid ?? null),
    });
    return this.recurringExpenseRepository.save(newRecurringExpense);
  }

  async updateUserExpense(user: LoggedUser, expenseUuid: string, expenseDto: ExpenseDto): Promise<Expense> {
    const expense = await this.expenseRepository.findOneBy({ uuid: expenseUuid, user: { uuid: user.uuid } });
    if (!expense) throw new ExpenseNotFoundException();
    Object.assign(expense, {
      description: expenseDto.description,
      amount: expenseDto.amount,
      currency: { id: expenseDto.currency },
      paymentMethod: { uuid: expenseDto.paymentMethod },
      category: { uuid: expenseDto.category },
      savingsBucket: expenseDto.savingsBucket ? { uuid: expenseDto.savingsBucket } : null,
      taxes: expenseDto.taxes.map((uuid) => ({ uuid })),
      date: DateTime.fromISO(expenseDto.date).toJSDate(),
    });
    return this.expenseRepository.save(expense);
  }

  async updateUserRecurringExpense(
    user: LoggedUser,
    recurringExpenseUuid: string,
    recurringExpenseDto: RecurringExpenseDto
  ): Promise<RecurringExpense> {
    const recurringExpense = await this.recurringExpenseRepository.findOneBy({
      uuid: recurringExpenseUuid,
      user: { uuid: user.uuid },
    });
    if (!recurringExpense) throw new RecurringExpenseNotFoundException();
    const recurrenceRule = normalizeRecurrenceRule(recurringExpenseDto.recurrenceRule)!;
    const holidayCalendar = await this.holidayLookupService.getUserHolidayCalendar(
      user,
      recurringExpenseDto.holidayCalendar
    );
    Object.assign(recurringExpense, {
      description: recurringExpenseDto.description,
      amount: recurringExpenseDto.amount,
      currency: { id: recurringExpenseDto.currency },
      paymentMethod: { uuid: recurringExpenseDto.paymentMethod },
      category: { uuid: recurringExpenseDto.category },
      taxes: recurringExpenseDto.taxes.map((uuid) => ({ uuid })),
      status: recurringExpenseDto.status,
      recurrenceRule,
      holidayCalendar: holidayCalendar ? { uuid: holidayCalendar.uuid } : null,
      nextOccurrence: await this.nextOccurrenceDate(recurrenceRule, holidayCalendar?.uuid ?? null),
    });
    return this.recurringExpenseRepository.save(recurringExpense);
  }

  async deleteUserExpense(user: LoggedUser, expenseUuid: string): Promise<void> {
    const expense = await this.expenseRepository.findOne({
      where: { uuid: expenseUuid, user: { uuid: user.uuid } },
    });
    if (!expense) throw new ExpenseNotFoundException();
    await this.expenseRepository.remove(expense);
  }

  async deleteUserRecurringExpense(user: LoggedUser, recurringExpenseUuid: string): Promise<void> {
    const recurringExpense = await this.recurringExpenseRepository.findOneBy({
      uuid: recurringExpenseUuid,
      user: { uuid: user.uuid },
    });
    if (!recurringExpense) throw new RecurringExpenseNotFoundException();
    await this.recurringExpenseRepository.remove(recurringExpense);
  }

  private async nextOccurrenceDate(rule: RecurrenceRule, holidayCalendarUuid: string | null): Promise<Date | null> {
    const holidays = await this.holidayLookupService.getHolidays(holidayCalendarUuid);
    return isoDateToLocalDate(nextOccurrence(rule, holidays, today()));
  }
}
