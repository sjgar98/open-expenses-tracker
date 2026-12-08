import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DateTime } from 'luxon';
import { IncomeDto, IncomeFilterDto, RecurringIncomeDto, RecurringIncomeFilterDto } from 'src/dto/income.dto';
import { Account } from 'src/entities/account.entity';
import { Currency } from 'src/entities/currency.entity';
import { Income } from 'src/entities/income.entity';
import { RecurringIncome } from 'src/entities/recurring-income.entity';
import { LoggedUser } from 'src/entities/user.entity';
import { AccountNotFoundException } from 'src/exceptions/accounts.exceptions';
import { CurrencyNotFoundException } from 'src/exceptions/currencies.exceptions';
import { IncomeNotFoundException, RecurringIncomeNotFoundException } from 'src/exceptions/income.exceptions';
import { PaginatedResults } from 'src/types/pagination';
import { nextOccurrence, normalizeRecurrenceRule, RecurrenceRule } from 'src/utils/recurrence.engine';
import { Repository } from 'typeorm';
import { HolidayLookupService } from '../holiday-calendars/holiday-lookup.service';
import { isoDateToLocalDate, today } from '../payment-methods/credit-schedule.service';

@Injectable()
export class IncomeService {
  constructor(
    @InjectRepository(Income)
    private readonly incomeRepository: Repository<Income>,
    @InjectRepository(RecurringIncome)
    private readonly recurringIncomeRepository: Repository<RecurringIncome>,
    @InjectRepository(Account)
    private readonly accountRepository: Repository<Account>,
    @InjectRepository(Currency)
    private readonly currencyRepository: Repository<Currency>,
    private readonly holidayLookupService: HolidayLookupService
  ) {}

  async getUserIncome(user: LoggedUser, query: IncomeFilterDto): Promise<PaginatedResults<Income>> {
    const { page, pageSize, sortBy, sortOrder, rangeStart, rangeEnd } = query;
    const [result, total] = await this.incomeRepository.findAndCount({
      where: { user: { uuid: user.uuid } },
      relations: { currency: true, account: true, source: true },
      order: { [sortBy]: sortOrder },
      take: pageSize,
      skip: (page - 1) * pageSize,
    });
    return { items: result, totalCount: total, pageSize: pageSize, currentPage: page };
  }

  async getUserIncomeByUuid(user: LoggedUser, incomeUuid: string): Promise<Income> {
    const income = await this.incomeRepository.findOne({
      where: { uuid: incomeUuid, user: { uuid: user.uuid } },
      relations: { currency: true, account: true, source: true },
    });
    if (!income) throw new IncomeNotFoundException();
    return income;
  }

  async getUserRecurringIncome(
    user: LoggedUser,
    query: RecurringIncomeFilterDto
  ): Promise<PaginatedResults<RecurringIncome>> {
    const { page, pageSize, sortBy, sortOrder } = query;
    const [result, total] = await this.recurringIncomeRepository.findAndCount({
      where: { user: { uuid: user.uuid } },
      relations: { currency: true, account: true, source: true, holidayCalendar: true },
      order: { [sortBy]: sortOrder },
      take: pageSize,
      skip: (page - 1) * pageSize,
    });
    return { items: result, totalCount: total, pageSize: pageSize, currentPage: page };
  }

  async getUserRecurringIncomeByUuid(user: LoggedUser, recurringIncomeUuid: string): Promise<RecurringIncome> {
    const recurringIncome = await this.recurringIncomeRepository.findOne({
      where: { uuid: recurringIncomeUuid, user: { uuid: user.uuid } },
      relations: { currency: true, account: true, source: true, holidayCalendar: true },
    });
    if (!recurringIncome) throw new RecurringIncomeNotFoundException();
    return recurringIncome;
  }

  async createUserIncome(user: LoggedUser, incomeDto: IncomeDto): Promise<Income> {
    const account = await this.accountRepository.findOne({
      where: { uuid: incomeDto.account, user: { uuid: user.uuid } },
      relations: { currency: true },
    });
    if (!account) throw new AccountNotFoundException();
    const incomeCurrency = await this.currencyRepository.findOneBy({ id: incomeDto.currency });
    if (!incomeCurrency) throw new CurrencyNotFoundException();
    const newIncome = this.incomeRepository.create({
      user: { uuid: user.uuid },
      description: incomeDto.description,
      amount: incomeDto.amount,
      currency: { id: incomeDto.currency },
      account: { uuid: incomeDto.account },
      source: { uuid: incomeDto.source },
      date: DateTime.fromISO(incomeDto.date).toJSDate(),
    });
    return this.incomeRepository.save(newIncome);
  }

  async createUserRecurringIncome(user: LoggedUser, recurringIncomeDto: RecurringIncomeDto): Promise<RecurringIncome> {
    const recurrenceRule = normalizeRecurrenceRule(recurringIncomeDto.recurrenceRule)!;
    const holidayCalendar = await this.holidayLookupService.getUserHolidayCalendar(
      user,
      recurringIncomeDto.holidayCalendar
    );
    const newRecurringIncome = this.recurringIncomeRepository.create({
      user: { uuid: user.uuid },
      description: recurringIncomeDto.description,
      amount: recurringIncomeDto.amount,
      currency: { id: recurringIncomeDto.currency },
      account: { uuid: recurringIncomeDto.account },
      source: { uuid: recurringIncomeDto.source },
      status: recurringIncomeDto.status,
      recurrenceRule,
      holidayCalendar: holidayCalendar ? { uuid: holidayCalendar.uuid } : null,
      nextOccurrence: await this.nextOccurrenceDate(recurrenceRule, holidayCalendar?.uuid ?? null),
    });
    return this.recurringIncomeRepository.save(newRecurringIncome);
  }

  async updateUserIncome(user: LoggedUser, incomeUuid: string, incomeDto: IncomeDto): Promise<Income> {
    const income = await this.incomeRepository.findOne({
      where: { uuid: incomeUuid, user: { uuid: user.uuid } },
    });
    if (!income) throw new IncomeNotFoundException();
    await this.incomeRepository.update(incomeUuid, {
      description: incomeDto.description,
      amount: incomeDto.amount,
      currency: { id: incomeDto.currency },
      account: { uuid: incomeDto.account },
      source: { uuid: incomeDto.source },
      date: DateTime.fromISO(incomeDto.date).toJSDate(),
    });
    return (await this.incomeRepository.findOneBy({ uuid: incomeUuid }))!;
  }

  async updateUserRecurringIncome(
    user: LoggedUser,
    recurringIncomeUuid: string,
    recurringIncomeDto: RecurringIncomeDto
  ): Promise<RecurringIncome> {
    const recurringIncome = await this.recurringIncomeRepository.findOneBy({
      uuid: recurringIncomeUuid,
      user: { uuid: user.uuid },
    });
    if (!recurringIncome) throw new RecurringIncomeNotFoundException();
    const recurrenceRule = normalizeRecurrenceRule(recurringIncomeDto.recurrenceRule)!;
    const holidayCalendar = await this.holidayLookupService.getUserHolidayCalendar(
      user,
      recurringIncomeDto.holidayCalendar
    );
    await this.recurringIncomeRepository.update(recurringIncomeUuid, {
      description: recurringIncomeDto.description,
      amount: recurringIncomeDto.amount,
      currency: { id: recurringIncomeDto.currency },
      account: { uuid: recurringIncomeDto.account },
      source: { uuid: recurringIncomeDto.source },
      status: recurringIncomeDto.status,
      recurrenceRule,
      holidayCalendar: holidayCalendar ? { uuid: holidayCalendar.uuid } : null,
      nextOccurrence: await this.nextOccurrenceDate(recurrenceRule, holidayCalendar?.uuid ?? null),
    });
    return (await this.recurringIncomeRepository.findOneBy({ uuid: recurringIncomeUuid }))!;
  }

  async deleteUserIncome(user: LoggedUser, incomeUuid: string): Promise<void> {
    const income = await this.incomeRepository.findOne({
      where: { uuid: incomeUuid, user: { uuid: user.uuid } },
    });
    if (!income) throw new IncomeNotFoundException();
    await this.incomeRepository.delete(incomeUuid);
  }

  async deleteUserRecurringIncome(user: LoggedUser, recurringIncomeUuid: string): Promise<void> {
    const recurringIncome = await this.recurringIncomeRepository.findOneBy({
      uuid: recurringIncomeUuid,
      user: { uuid: user.uuid },
    });
    if (!recurringIncome) throw new RecurringIncomeNotFoundException();
    await this.recurringIncomeRepository.delete(recurringIncomeUuid);
  }

  private async nextOccurrenceDate(rule: RecurrenceRule, holidayCalendarUuid: string | null): Promise<Date | null> {
    const holidays = await this.holidayLookupService.getHolidays(holidayCalendarUuid);
    return isoDateToLocalDate(nextOccurrence(rule, holidays, today()));
  }
}
