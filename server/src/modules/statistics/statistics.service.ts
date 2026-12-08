import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { sum } from 'es-toolkit';
import { DateTime } from 'luxon';
import { StatsExpensesByPaymentMethodDto, StatsExpensesHeatmapDto, StatsIncomeByAccountDto, StatsSummaryParamsDto, StatsUpcomingExpensesDto, SummaryFilterBy, UpcomingExpensesFilterBy, } from 'src/dto/statistics.dto';
import { ExchangeRate } from 'src/entities/exchange-rate.entity';
import { Expense } from 'src/entities/expense.entity';
import { HistoricExchangeRate } from 'src/entities/historic-exchange-rate.entity';
import { Income } from 'src/entities/income.entity';
import { PaymentMethod } from 'src/entities/payment-method.entity';
import { RecurringExpense } from 'src/entities/recurring-expense.entity';
import { Saving } from 'src/entities/saving.entity';
import { SavingsBucket, SavingsBucketWithAmounts, SavingsBucketWithMappings } from 'src/entities/savings-bucket.entity';
import { LoggedUser } from 'src/entities/user.entity';
import { HistoricRatesByDay } from 'src/types/exchange-rates';
import { ExpensesHeatmap, MonthlySummary, PieChartData, StatisticsResponse, UpcomingDueDate, } from 'src/types/statistics';
import { convert } from 'src/utils/currency.utils';
import { Between, In, Repository } from 'typeorm';
import { CreditScheduleService } from '../payment-methods/credit-schedule.service';

@Injectable()
export class StatisticsService {
  constructor(
    @InjectRepository(Expense)
    private readonly expenseRepository: Repository<Expense>,
    @InjectRepository(Saving)
    private readonly savingRepository: Repository<Saving>,
    @InjectRepository(SavingsBucket)
    private readonly savingsBucketRepository: Repository<SavingsBucket>,
    @InjectRepository(Income)
    private readonly incomeRepository: Repository<Income>,
    @InjectRepository(PaymentMethod)
    private readonly paymentMethodRepository: Repository<PaymentMethod>,
    @InjectRepository(ExchangeRate)
    private readonly exchangeRateRepository: Repository<ExchangeRate>,
    @InjectRepository(RecurringExpense)
    private readonly recurringExpenseRepository: Repository<RecurringExpense>,
    @InjectRepository(HistoricExchangeRate)
    private readonly historicExchangeRateRepository: Repository<HistoricExchangeRate>,
    private readonly creditScheduleService: CreditScheduleService
  ) {}

  async getUserUpcomingDueDates(user: LoggedUser): Promise<UpcomingDueDate[]> {
    const paymentMethods = await this.paymentMethodRepository.find({
      where: {
        user: { uuid: user.uuid },
        credit: true,
        isDeleted: false,
      },
      relations: { account: { currency: true }, holidayCalendar: true },
    });
    const exchangeRates = await this.exchangeRateRepository.find({ relations: { currency: true } });
    const rateByCurrencyId = new Map(
      exchangeRates.map((exchangeRate) => [exchangeRate.currency.id, exchangeRate.rate])
    );
    const upcomingDueDates: UpcomingDueDate[] = [];
    for (const paymentMethod of paymentMethods) {
      const { summary } = await this.creditScheduleService.getScheduleWindow(paymentMethod);
      const statement = summary.current;
      if (!statement?.dueDate) continue;
      const accountCurrencyRate = rateByCurrencyId.get(paymentMethod.account.currency.id) ?? 1;
      const closingDate = DateTime.fromISO(statement.closingDate);
      const rangeStart = summary.previousClosing
        ? DateTime.fromISO(summary.previousClosing).plus({ days: 1 }).startOf('day')
        : closingDate.minus({ months: 1 }).plus({ days: 1 }).startOf('day');
      const rangeEnd = closingDate.endOf('day');
      const expensesByPaymentMethod = await this.expenseRepository.find({
        where: {
          user: { uuid: user.uuid },
          paymentMethod: { uuid: paymentMethod.uuid },
          date: Between(rangeStart.toJSDate(), rangeEnd.toJSDate()),
        },
        relations: { currency: true, taxes: true },
      });
      let totalExpenses = 0;
      for (const expense of expensesByPaymentMethod) {
        totalExpenses += convert(
          this.amountWithTaxes(expense),
          rateByCurrencyId.get(expense.currency.id) ?? 1,
          accountCurrencyRate
        );
      }
      upcomingDueDates.push({
        paymentMethod: paymentMethod,
        value: totalExpenses,
        closingDate: closingDate.toJSDate(),
        dueDate: DateTime.fromISO(statement.dueDate).toJSDate(),
        closingSource: statement.closingSource,
        dueSource: statement.dueSource,
      });
    }
    return upcomingDueDates;
  }

  async getUserExpensesByPaymentMethod(
    user: LoggedUser,
    queryParams: StatsExpensesByPaymentMethodDto
  ): Promise<StatisticsResponse<PieChartData[]>> {
    const displayCurrency = user.settings.displayCurrency;
    const rangeStart = DateTime.fromISO(queryParams.rangeStart);
    const rangeEnd = DateTime.fromISO(queryParams.rangeEnd);
    const expenses = await this.expenseRepository.find({
      where: {
        user: { uuid: user.uuid },
        date: Between(rangeStart.toJSDate(), rangeEnd.toJSDate()),
        ...(queryParams.category && { category: { uuid: queryParams.category } }),
      },
      relations: { paymentMethod: true, taxes: true, currency: true },
    });
    const ratesByDay = await this.loadHistoricRates(expenses.map((expense) => expense.date));
    const paymentMethodGroups = Object.groupBy(expenses, (expense) => expense.paymentMethod.uuid);
    const results: PieChartData[] = [];
    for (const expenses of Object.values(paymentMethodGroups)) {
      const paymentMethod = expenses![0].paymentMethod;
      let totalValue = 0;
      for (const expense of expenses!) {
        totalValue += this.toDisplayCurrency(this.amountWithTaxes(expense), expense, ratesByDay, displayCurrency) ?? 0;
      }
      results.push({
        name: paymentMethod.name,
        value: Number(totalValue.toFixed(2)),
        color: paymentMethod.iconColor,
      });
    }
    return { displayCurrency, data: results.sort((a, b) => b.value - a.value) };
  }

  async getUserExpensesByCategory(
    user: LoggedUser,
    queryParams: StatsExpensesByPaymentMethodDto
  ): Promise<StatisticsResponse<PieChartData[]>> {
    const displayCurrency = user.settings.displayCurrency;
    const rangeStart = DateTime.fromISO(queryParams.rangeStart);
    const rangeEnd = DateTime.fromISO(queryParams.rangeEnd);
    const expenses = await this.expenseRepository.find({
      where: {
        user: { uuid: user.uuid },
        date: Between(rangeStart.toJSDate(), rangeEnd.toJSDate()),
        ...(queryParams.category && { category: { uuid: queryParams.category } }),
      },
      relations: { category: true, taxes: true, currency: true },
    });
    const ratesByDay = await this.loadHistoricRates(expenses.map((expense) => expense.date));
    const categoryGroups = Object.groupBy(expenses, (expense) => expense.category.uuid);
    const results: PieChartData[] = [];
    for (const expenses of Object.values(categoryGroups)) {
      const category = expenses![0].category;
      let totalValue = 0;
      for (const expense of expenses!) {
        totalValue += this.toDisplayCurrency(this.amountWithTaxes(expense), expense, ratesByDay, displayCurrency) ?? 0;
      }
      results.push({
        name: category.name,
        value: Number(totalValue.toFixed(2)),
        color: category.iconColor,
      });
    }
    return { displayCurrency, data: results.sort((a, b) => b.value - a.value) };
  }

  async getUserIncomeByAccount(
    user: LoggedUser,
    queryParams: StatsIncomeByAccountDto
  ): Promise<StatisticsResponse<PieChartData[]>> {
    const displayCurrency = user.settings.displayCurrency;
    const rangeStart = DateTime.fromISO(queryParams.rangeStart);
    const rangeEnd = DateTime.fromISO(queryParams.rangeEnd);
    const incomes = await this.incomeRepository.find({
      where: { user: { uuid: user.uuid }, date: Between(rangeStart.toJSDate(), rangeEnd.toJSDate()) },
      relations: { account: true, currency: true },
    });
    const ratesByDay = await this.loadHistoricRates(incomes.map((income) => income.date));
    const accountGroups = Object.groupBy(incomes, (income) => income.account.uuid);
    const results: PieChartData[] = [];
    for (const incomes of Object.values(accountGroups)) {
      const account = incomes![0].account;
      let totalValue = 0;
      for (const income of incomes!) {
        totalValue += this.toDisplayCurrency(income.amount, income, ratesByDay, displayCurrency) ?? 0;
      }
      results.push({
        name: account.name,
        value: Number(totalValue.toFixed(2)),
        color: account.iconColor,
      });
    }
    return { displayCurrency, data: results.sort((a, b) => b.value - a.value) };
  }

  async getUserIncomeBySource(
    user: LoggedUser,
    queryParams: StatsIncomeByAccountDto
  ): Promise<StatisticsResponse<PieChartData[]>> {
    const displayCurrency = user.settings.displayCurrency;
    const rangeStart = DateTime.fromISO(queryParams.rangeStart);
    const rangeEnd = DateTime.fromISO(queryParams.rangeEnd);
    const incomes = await this.incomeRepository.find({
      where: { user: { uuid: user.uuid }, date: Between(rangeStart.toJSDate(), rangeEnd.toJSDate()) },
      relations: { source: true, currency: true },
    });
    const ratesByDay = await this.loadHistoricRates(incomes.map((income) => income.date));
    const sourceGroups = Object.groupBy(incomes, (income) => income.source?.uuid || 'no-source');
    const results: PieChartData[] = [];
    for (const incomes of Object.values(sourceGroups)) {
      const source = incomes![0].source;
      let totalValue = 0;
      for (const income of incomes!) {
        totalValue += this.toDisplayCurrency(income.amount, income, ratesByDay, displayCurrency) ?? 0;
      }
      results.push({
        name: source.name,
        value: Number(totalValue.toFixed(2)),
        color: source.color,
      });
    }
    return { displayCurrency, data: results.sort((a, b) => b.value - a.value) };
  }

  async getUserSummary(
    user: LoggedUser,
    queryParams: StatsSummaryParamsDto
  ): Promise<StatisticsResponse<MonthlySummary[]>> {
    switch (queryParams.filterBy) {
      case SummaryFilterBy.Last12Months:
        return this.getUserSummaryLastNthMonths(user, 12);
      case SummaryFilterBy.Last6Months:
        return this.getUserSummaryLastNthMonths(user, 6);
      case SummaryFilterBy.Last3Months:
        return this.getUserSummaryLastNthMonths(user, 3);
      default:
        return this.getUserSummaryLastNthMonths(user, 3);
    }
  }

  private async getUserSummaryLastNthMonths(
    user: LoggedUser,
    months: number = 3
  ): Promise<StatisticsResponse<MonthlySummary[]>> {
    const displayCurrency = user.settings.displayCurrency;
    const rangeStart = DateTime.now()
      .startOf('month')
      .minus({ months: months - 1 });
    const rangeEnd = DateTime.now().endOf('month');
    const expenses = await this.expenseRepository.find({
      where: { user: { uuid: user.uuid }, date: Between(rangeStart.toJSDate(), rangeEnd.toJSDate()) },
      relations: { paymentMethod: { account: { currency: true } }, taxes: true, currency: true, savingsBucket: true },
    });
    const incomes = await this.incomeRepository.find({
      where: { user: { uuid: user.uuid }, date: Between(rangeStart.toJSDate(), rangeEnd.toJSDate()) },
      relations: { currency: true, account: { currency: true } },
    });
    const savings = await this.savingRepository.find({
      where: { user: { uuid: user.uuid }, date: Between(rangeStart.toJSDate(), rangeEnd.toJSDate()) },
      relations: { currency: true, bucket: true },
    });
    const ratesByDay = await this.loadHistoricRates([...expenses, ...incomes, ...savings].map((record) => record.date));
    const summary: MonthlySummary[] = [];
    let currentDate = rangeStart;
    while (currentDate < rangeEnd) {
      const monthExpenses = expenses.filter((expense) =>
        DateTime.fromJSDate(expense.date).hasSame(currentDate, 'month')
      );
      const monthIncomes = incomes.filter((income) => DateTime.fromJSDate(income.date).hasSame(currentDate, 'month'));
      const monthSavings = savings.filter((saving) => DateTime.fromJSDate(saving.date).hasSame(currentDate, 'month'));
      let sumExpenses = 0;
      let sumSpentSavings = 0;
      for (const expense of monthExpenses) {
        const expenseAmount = this.toDisplayCurrency(
          this.amountWithTaxes(expense),
          expense,
          ratesByDay,
          displayCurrency
        );
        if (expenseAmount === null) continue;
        if (expense.savingsBucket) {
          sumSpentSavings += expenseAmount;
        } else {
          sumExpenses += expenseAmount;
        }
      }
      let sumIncomes = 0;
      for (const income of monthIncomes) {
        sumIncomes += this.toDisplayCurrency(income.amount, income, ratesByDay, displayCurrency) ?? 0;
      }
      let sumSavings = 0;
      for (const saving of monthSavings) {
        sumSavings += this.toDisplayCurrency(saving.amount, saving, ratesByDay, displayCurrency) ?? 0;
      }
      const unspent = sumIncomes - sumExpenses - sumSavings;
      summary.push({
        date: currentDate.toISODate(),
        Expenses: Number(sumExpenses.toFixed(2)),
        Income: Number(sumIncomes.toFixed(2)),
        Savings: Number(sumSavings.toFixed(2)),
        SpentSavings: Number(sumSpentSavings.toFixed(2)),
        Unspent: unspent > 0 ? Number(unspent.toFixed(2)) : 0,
      });
      currentDate = currentDate.plus({ months: 1 });
    }
    return { displayCurrency, data: summary };
  }

  async getUserUpcomingExpenses(user: LoggedUser, queryParams: StatsUpcomingExpensesDto): Promise<RecurringExpense[]> {
    const rangeStart: DateTime = DateTime.now();
    let rangeEnd: DateTime;
    switch (queryParams.filterBy) {
      case UpcomingExpensesFilterBy.SevenDays:
        rangeEnd = rangeStart.plus({ days: 7 });
        break;
      case UpcomingExpensesFilterBy.ThreeDays:
        rangeEnd = rangeStart.plus({ days: 3 });
        break;
      case UpcomingExpensesFilterBy.OneDay:
      default:
        rangeEnd = rangeStart.plus({ days: 1 });
    }
    return this.recurringExpenseRepository.find({
      where: {
        user: { uuid: user.uuid },
        status: true,
        nextOccurrence: Between(rangeStart.toJSDate(), rangeEnd.toJSDate()),
      },
      order: { nextOccurrence: 'ASC' },
      relations: {
        currency: true,
        paymentMethod: { account: { currency: true } },
        category: true,
        taxes: true,
      },
    });
  }

  async getUserExpensesHeatmap(
    user: LoggedUser,
    queryParams: StatsExpensesHeatmapDto
  ): Promise<StatisticsResponse<ExpensesHeatmap>> {
    const displayCurrency = user.settings.displayCurrency;
    const rangeStart = DateTime.fromISO(queryParams.rangeStart);
    const rangeEnd = DateTime.fromISO(queryParams.rangeEnd);
    const expenses = await this.expenseRepository.find({
      where: {
        user: { uuid: user.uuid },
        date: Between(rangeStart.toJSDate(), rangeEnd.toJSDate()),
        ...(queryParams.category && { category: { uuid: queryParams.category } }),
      },
      relations: { category: true, taxes: true, currency: true },
    });
    const ratesByDay = await this.loadHistoricRates(expenses.map((expense) => expense.date));
    let currentDate = rangeStart;
    const expensesHeatmap: ExpensesHeatmap = {};
    while (+currentDate <= +rangeEnd) {
      const currentDateExpenses = expenses
        .filter((expense) => +DateTime.fromJSDate(expense.date).startOf('day') === +currentDate)
        .map(
          (expense) => this.toDisplayCurrency(this.amountWithTaxes(expense), expense, ratesByDay, displayCurrency) ?? 0
        );
      const expensesSum = Number(sum(currentDateExpenses).toFixed(2));
      if (expensesSum > 0) {
        expensesHeatmap[currentDate.toFormat('yyyy-MM-dd')] = expensesSum;
      }
      currentDate = currentDate.plus({ days: 1 });
    }
    return {
      displayCurrency,
      data: expensesHeatmap,
    } satisfies StatisticsResponse<ExpensesHeatmap>;
  }

  async getUserSavingsByBucket(user: LoggedUser): Promise<SavingsBucketWithAmounts[]> {
    const displayCurrency = user.settings.displayCurrency;
    const entities = await this.savingsBucketRepository
      .createQueryBuilder('bucket')
      .leftJoinAndSelect('bucket.currency', 'currency')
      .leftJoinAndMapMany('bucket.savings', Saving, 'saving', 'saving.bucket = bucket.uuid')
      .leftJoinAndSelect('saving.currency', 'savingCurrency')
      .leftJoinAndMapMany('bucket.expenses', Expense, 'expense', 'expense.savingsBucket = bucket.uuid')
      .leftJoinAndSelect('expense.currency', 'expenseCurrency')
      .select('bucket')
      .addSelect('currency', 'currency')
      .addSelect('saving', 'savings')
      .addSelect('savingCurrency')
      .addSelect('expense', 'expenses')
      .addSelect('expenseCurrency')
      .where(
        'bucket.user = :user AND bucket.isDeleted = false AND (bucket.deadline IS NULL OR bucket.deadline > :now)',
        { user: user.uuid, now: DateTime.now().toJSDate() }
      )
      .getMany();
    const ratesByDay = await this.loadHistoricRates(
      entities.flatMap((entity) => {
        const { savings, expenses } = <SavingsBucketWithMappings>entity;
        return [...savings, ...expenses].map((record) => record.date);
      })
    );
    for (const entity of entities) {
      const bucketSavings = (<SavingsBucketWithMappings>entity).savings;
      let sumSavings = entity.initialAmount ?? 0;
      for (const saving of bucketSavings) {
        sumSavings += this.toDisplayCurrency(saving.amount, saving, ratesByDay, displayCurrency) ?? 0;
      }
      delete (<Partial<SavingsBucketWithMappings>>entity).savings;
      (<SavingsBucketWithAmounts>entity).amountSaved = sumSavings;

      const bucketExpenses = (<SavingsBucketWithMappings>entity).expenses;
      let sumExpenses = 0;
      for (const expense of bucketExpenses) {
        sumExpenses += this.toDisplayCurrency(expense.amount, expense, ratesByDay, displayCurrency) ?? 0;
      }
      delete (<Partial<SavingsBucketWithMappings>>entity).expenses;
      (<SavingsBucketWithAmounts>entity).amountSpent = sumExpenses;
    }
    return entities as SavingsBucketWithAmounts[];
  }

  private async loadHistoricRates(dates: Date[]): Promise<HistoricRatesByDay> {
    const days = [...new Set(dates.map((date) => this.toIsoDay(date)))];
    const ratesByDay: HistoricRatesByDay = new Map();
    if (!days.length) return ratesByDay;
    const rows = await this.historicExchangeRateRepository.find({
      where: { date: In(days.map((day) => DateTime.fromISO(day).toJSDate())) },
      order: { id: 'ASC' },
    });
    for (const row of rows) {
      const day = this.toIsoDay(row.date);
      if (!ratesByDay.has(day)) ratesByDay.set(day, row.rates);
    }
    return ratesByDay;
  }

  private toDisplayCurrency(
    amount: number,
    record: { date: Date; currency: { code: string } },
    ratesByDay: HistoricRatesByDay,
    displayCurrency: string
  ): number | null {
    const rates = ratesByDay.get(this.toIsoDay(record.date));
    if (!rates || !rates[displayCurrency]) return null;
    return convert(amount, rates[record.currency.code], rates[displayCurrency]);
  }

  private amountWithTaxes(expense: Expense): number {
    return expense.amount + (sum(expense.taxes.map((tax) => +tax.rate)) / 100) * expense.amount;
  }

  private toIsoDay(date: Date | string): string {
    return typeof date === 'string' ? date.slice(0, 10) : DateTime.fromJSDate(date).toISODate()!;
  }
}
