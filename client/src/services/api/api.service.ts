import axios from 'axios';
import type { CredentialResponse, SignUpDto } from '../../model/auth';
import type { Currency, CurrencyDto, CurrencyFilterDto } from '../../model/currencies';
import type { CreditCycleOverrideDto, CreditRulesDto, Cycle, PaymentMethod, PaymentMethodDto, } from '../../model/payment-methods';
import type { HolidayCalendar, HolidayCalendarDto, HolidayDate } from '../../model/holiday-calendars';
import type { ExchangeRate } from '../../model/exchange-rates';
import type { Account, AccountDto } from '../../model/accounts';
import type { Income, IncomeDto, IncomeFilterDto, RecurringIncome, RecurringIncomeDto, RecurringIncomeFilterDto, } from '../../model/income';
import type { Expense, ExpenseDto, ExpenseFilterDto, RecurringExpense, RecurringExpenseDto, RecurringExpenseFilterDto, } from '../../model/expenses';
import type { Tax, TaxDto } from '../../model/taxes';
import { DateTime } from 'luxon';
import type { PaginatedResults } from '../../model/pagination';
import type { ExpenseCategory, ExpenseCategoryDto } from '../../model/expense-categories';
import type { IncomeSource, IncomeSourceDto } from '../../model/income-source';
import type { ExpensesHeatmap, MonthlySummary, PieChartData, StatisticsResponse, UpcomingDueDate, } from '../../model/widget';
import type { ScheduledSyncResult, UpdatedUserSettings, UserSettings, UserSettingsDto, } from '../../model/user-settings';
import type { SavingsBucket, SavingsBucketDto, SavingsBucketWithAmounts } from '../../model/savings-buckets';
import type { Saving, SavingDto, SavingFilterDto } from '../../model/savings';

export class ApiService {
  private static readonly API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '') + '/api';

  static async login(body: { username: string; password: string }): Promise<CredentialResponse> {
    return axios.post<CredentialResponse>(`${this.API_BASE_URL}/auth/login`, body).then((res) => res.data);
  }

  static async register(body: SignUpDto): Promise<CredentialResponse> {
    if (!body.email) delete body.email;
    return axios.post<CredentialResponse>(`${this.API_BASE_URL}/auth/register`, body).then((res) => res.data);
  }

  static async getUserSettings(): Promise<UserSettings> {
    return axios.get<UserSettings>(`${this.API_BASE_URL}/user-settings`).then((res) => res.data);
  }

  static async updateUserSettings(settingsDto: UserSettingsDto): Promise<UpdatedUserSettings> {
    return axios.put<UpdatedUserSettings>(`${this.API_BASE_URL}/user-settings`, settingsDto).then((res) => res.data);
  }

  static async syncScheduledEvents(): Promise<ScheduledSyncResult> {
    return axios.post<ScheduledSyncResult>(`${this.API_BASE_URL}/scheduling/sync`).then((res) => res.data);
  }

  static async getHomeExpensesByPaymentMethod(queryParams: {
    rangeStart: string;
    rangeEnd: string;
    category?: string | null;
  }): Promise<StatisticsResponse<PieChartData[]>> {
    return axios
      .get<StatisticsResponse<PieChartData[]>>(`${this.API_BASE_URL}/stats/expenses/by-payment-method`, {
        params: queryParams,
      })
      .then((res) => res.data);
  }

  static async getHomeExpensesByCategory(queryParams: {
    rangeStart: string;
    rangeEnd: string;
    category?: string | null;
  }): Promise<StatisticsResponse<PieChartData[]>> {
    return axios
      .get<StatisticsResponse<PieChartData[]>>(`${this.API_BASE_URL}/stats/expenses/by-category`, {
        params: queryParams,
      })
      .then((res) => res.data);
  }

  static async getHomeIncomeByAccount(queryParams: {
    rangeStart: string;
    rangeEnd: string;
  }): Promise<StatisticsResponse<PieChartData[]>> {
    return axios
      .get<StatisticsResponse<PieChartData[]>>(`${this.API_BASE_URL}/stats/income/by-account`, { params: queryParams })
      .then((res) => res.data);
  }

  static async getHomeIncomeBySource(queryParams: {
    rangeStart: string;
    rangeEnd: string;
  }): Promise<StatisticsResponse<PieChartData[]>> {
    return axios
      .get<StatisticsResponse<PieChartData[]>>(`${this.API_BASE_URL}/stats/income/by-source`, { params: queryParams })
      .then((res) => res.data);
  }

  static async getUserSummary(queryParams: { filterBy: string }): Promise<StatisticsResponse<MonthlySummary[]>> {
    return axios
      .get<StatisticsResponse<MonthlySummary[]>>(`${this.API_BASE_URL}/stats/summary`, { params: queryParams })
      .then((res) => res.data)
      .then((response) => {
        return {
          displayCurrency: response.displayCurrency,
          data: response.data.map((item: MonthlySummary) => ({
            ...item,
            date: DateTime.fromISO(item.date).toFormat('MMM'),
          })),
        };
      });
  }

  static async getUserUpcomingDueDates(): Promise<UpcomingDueDate[]> {
    return axios.get<any>(`${this.API_BASE_URL}/stats/upcoming-due-dates`).then((res) => res.data);
  }

  static async getUserUpcomingExpenses(filterBy: string): Promise<RecurringExpense[]> {
    return axios
      .get<any>(`${this.API_BASE_URL}/stats/upcoming-expenses`, { params: { filterBy } })
      .then((res) => res.data);
  }

  static async getUserSavingsByBucket(): Promise<SavingsBucketWithAmounts[]> {
    return axios
      .get<SavingsBucketWithAmounts[]>(`${this.API_BASE_URL}/stats/savings/by-bucket`)
      .then((res) => res.data);
  }

  static async getHomeExpensesHeatmap(queryParams: {
    rangeStart: string;
    rangeEnd: string;
    category?: string | null;
  }): Promise<StatisticsResponse<ExpensesHeatmap>> {
    return axios
      .get<StatisticsResponse<ExpensesHeatmap>>(`${this.API_BASE_URL}/stats/expenses/heatmap`, { params: queryParams })
      .then((res) => res.data);
  }

  static async getCurrenciesPaginated(params: CurrencyFilterDto): Promise<PaginatedResults<Currency>> {
    return axios.get<PaginatedResults<Currency>>(`${this.API_BASE_URL}/currencies`, { params }).then((res) => res.data);
  }

  static async getCurrencies(): Promise<Currency[]> {
    return axios.get<Currency[]>(`${this.API_BASE_URL}/currencies/all`).then((res) => res.data);
  }

  static async saveNewCurrency(data: CurrencyDto): Promise<void> {
    return axios.post<void>(`${this.API_BASE_URL}/currencies/new`, data).then((res) => res.data);
  }

  static async getCurrencyById(id: string): Promise<Currency> {
    return axios.get<Currency>(`${this.API_BASE_URL}/currencies/${id}`).then((res) => res.data);
  }

  static async updateCurrency(id: number, data: CurrencyDto): Promise<void> {
    return axios.put<void>(`${this.API_BASE_URL}/currencies/${id}`, data).then((res) => res.data);
  }

  static async deleteCurrency(id: number): Promise<void> {
    return axios.delete<void>(`${this.API_BASE_URL}/currencies/${id}`).then((res) => res.data);
  }

  static async seedCurrencies(): Promise<number> {
    return axios.post<number>(`${this.API_BASE_URL}/currencies/seed`).then((res) => res.data);
  }

  static async getExchangeRates(): Promise<ExchangeRate[]> {
    return axios.get<ExchangeRate[]>(`${this.API_BASE_URL}/exchange-rates`).then((res) => res.data);
  }

  static async seedExchangeRates(): Promise<void> {
    return axios.post<void>(`${this.API_BASE_URL}/exchange-rates/update`).then((res) => res.data);
  }

  static async getHistoricExchangeRates(date: string): Promise<Record<string, number>> {
    return axios
      .get<Record<string, number>>(`${this.API_BASE_URL}/exchange-rates/historic/${date}`)
      .then((res) => res.data);
  }

  static async updateHistoricExchangeRates(date: string, rates: Record<string, number>): Promise<void> {
    return axios.put<void>(`${this.API_BASE_URL}/exchange-rates/historic/${date}`, rates).then((res) => res.data);
  }

  static async getUserPaymentMethods(): Promise<PaymentMethod[]> {
    return axios.get<PaymentMethod[]>(`${this.API_BASE_URL}/payment-methods`).then((res) => res.data);
  }

  static async getUserPaymentMethodByUuid(uuid: string): Promise<PaymentMethod> {
    return axios.get<PaymentMethod>(`${this.API_BASE_URL}/payment-methods/${uuid}`).then((res) => res.data);
  }

  static async saveNewPaymentMethod(data: PaymentMethodDto): Promise<void> {
    return axios.post<void>(`${this.API_BASE_URL}/payment-methods`, data).then((res) => res.data);
  }

  static async getPaymentMethod(uuid: string): Promise<PaymentMethod> {
    return axios.get<PaymentMethod>(`${this.API_BASE_URL}/payment-methods/${uuid}`).then((res) => res.data);
  }

  static async updatePaymentMethod(uuid: string, data: PaymentMethodDto): Promise<void> {
    return axios.put<void>(`${this.API_BASE_URL}/payment-methods/${uuid}`, data).then((res) => res.data);
  }

  static async deletePaymentMethod(uuid: string): Promise<void> {
    return axios.delete<void>(`${this.API_BASE_URL}/payment-methods/${uuid}`).then((res) => res.data);
  }

  static async restorePaymentMethod(uuid: string): Promise<void> {
    return axios.patch<void>(`${this.API_BASE_URL}/payment-methods/${uuid}/restore`).then((res) => res.data);
  }

  static async getPaymentMethodCycles(uuid: string): Promise<Cycle[]> {
    return axios.get<Cycle[]>(`${this.API_BASE_URL}/payment-methods/${uuid}/cycles`).then((res) => res.data);
  }

  static async previewCreditCycles(data: CreditRulesDto): Promise<Cycle[]> {
    return axios.post<Cycle[]>(`${this.API_BASE_URL}/payment-methods/preview-cycles`, data).then((res) => res.data);
  }

  static async createCreditCycleOverride(uuid: string, data: CreditCycleOverrideDto): Promise<void> {
    return axios.post<void>(`${this.API_BASE_URL}/payment-methods/${uuid}/cycles`, data).then((res) => res.data);
  }

  static async deleteCreditCycleOverride(uuid: string, cycleUuid: string): Promise<void> {
    return axios
      .delete<void>(`${this.API_BASE_URL}/payment-methods/${uuid}/cycles/${cycleUuid}`)
      .then((res) => res.data);
  }

  static async getUserHolidayCalendars(): Promise<HolidayCalendar[]> {
    return axios.get<HolidayCalendar[]>(`${this.API_BASE_URL}/holiday-calendars`).then((res) => res.data);
  }

  static async getUserHolidayCalendarByUuid(uuid: string): Promise<HolidayCalendar> {
    return axios.get<HolidayCalendar>(`${this.API_BASE_URL}/holiday-calendars/${uuid}`).then((res) => res.data);
  }

  static async saveNewHolidayCalendar(data: HolidayCalendarDto): Promise<HolidayCalendar> {
    return axios.post<HolidayCalendar>(`${this.API_BASE_URL}/holiday-calendars`, data).then((res) => res.data);
  }

  static async updateHolidayCalendar(uuid: string, data: HolidayCalendarDto): Promise<HolidayCalendar> {
    return axios.put<HolidayCalendar>(`${this.API_BASE_URL}/holiday-calendars/${uuid}`, data).then((res) => res.data);
  }

  static async deleteHolidayCalendar(uuid: string): Promise<void> {
    return axios.delete<void>(`${this.API_BASE_URL}/holiday-calendars/${uuid}`).then((res) => res.data);
  }

  static async restoreHolidayCalendar(uuid: string): Promise<void> {
    return axios.patch<void>(`${this.API_BASE_URL}/holiday-calendars/${uuid}/restore`).then((res) => res.data);
  }

  static async parseIcs(ics: string): Promise<HolidayDate[]> {
    return axios
      .post<HolidayDate[]>(`${this.API_BASE_URL}/holiday-calendars/parse-ics`, { ics })
      .then((res) => res.data);
  }

  static async fetchIcs(url: string): Promise<HolidayDate[]> {
    return axios
      .post<HolidayDate[]>(`${this.API_BASE_URL}/holiday-calendars/fetch-ics`, { url })
      .then((res) => res.data);
  }

  static async getAccounts(): Promise<Account[]> {
    return axios.get<Account[]>(`${this.API_BASE_URL}/accounts`).then((res) => res.data);
  }

  static async getAccountByUuid(uuid: string): Promise<Account> {
    return axios.get<Account>(`${this.API_BASE_URL}/accounts/${uuid}`).then((res) => res.data);
  }

  static async createAccount(accountDto: AccountDto): Promise<Account> {
    return axios.post<Account>(`${this.API_BASE_URL}/accounts`, accountDto).then((res) => res.data);
  }

  static async updateAccount(accountUuid: string, accountDto: AccountDto): Promise<Account> {
    return axios.put<Account>(`${this.API_BASE_URL}/accounts/${accountUuid}`, accountDto).then((res) => res.data);
  }

  static async deleteAccount(accountUuid: string): Promise<void> {
    return axios.delete<void>(`${this.API_BASE_URL}/accounts/${accountUuid}`).then((res) => res.data);
  }

  static async restoreAccount(accountUuid: string): Promise<void> {
    return axios.patch<void>(`${this.API_BASE_URL}/accounts/${accountUuid}/restore`).then((res) => res.data);
  }

  static async getUserIncome(params: IncomeFilterDto): Promise<PaginatedResults<Income>> {
    return axios
      .get<PaginatedResults<Income>>(`${this.API_BASE_URL}/income/onetime`, { params })
      .then((res) => res.data);
  }

  static async getUserIncomeByUuid(incomeUuid: string): Promise<Income> {
    return axios.get<Income>(`${this.API_BASE_URL}/income/onetime/${incomeUuid}`).then((res) => res.data);
  }

  static async getUserRecurringIncome(params: RecurringIncomeFilterDto): Promise<PaginatedResults<RecurringIncome>> {
    return axios
      .get<PaginatedResults<RecurringIncome>>(`${this.API_BASE_URL}/income/recurring`, { params })
      .then((res) => res.data);
  }

  static async getUserRecurringIncomeByUuid(recurringIncomeUuid: string): Promise<RecurringIncome> {
    return axios
      .get<RecurringIncome>(`${this.API_BASE_URL}/income/recurring/${recurringIncomeUuid}`)
      .then((res) => res.data);
  }

  static async createUserIncome(incomeDto: IncomeDto): Promise<Income> {
    return axios.post<Income>(`${this.API_BASE_URL}/income/onetime`, incomeDto).then((res) => res.data);
  }

  static async createUserRecurringIncome(recurringIncomeDto: RecurringIncomeDto): Promise<RecurringIncome> {
    return axios
      .post<RecurringIncome>(`${this.API_BASE_URL}/income/recurring`, recurringIncomeDto)
      .then((res) => res.data);
  }

  static async updateUserIncome(incomeUuid: string, incomeDto: IncomeDto): Promise<Income> {
    return axios.put<Income>(`${this.API_BASE_URL}/income/onetime/${incomeUuid}`, incomeDto).then((res) => res.data);
  }

  static async updateUserRecurringIncome(
    recurringIncomeUuid: string,
    recurringIncomeDto: RecurringIncomeDto
  ): Promise<RecurringIncome> {
    return axios
      .put<RecurringIncome>(`${this.API_BASE_URL}/income/recurring/${recurringIncomeUuid}`, recurringIncomeDto)
      .then((res) => res.data);
  }

  static async deleteUserIncome(incomeUuid: string): Promise<void> {
    return axios.delete<void>(`${this.API_BASE_URL}/income/onetime/${incomeUuid}`).then((res) => res.data);
  }

  static async deleteUserRecurringIncome(recurringIncomeUuid: string): Promise<void> {
    return axios.delete<void>(`${this.API_BASE_URL}/income/recurring/${recurringIncomeUuid}`).then((res) => res.data);
  }

  static async getUserExpenses(params: ExpenseFilterDto): Promise<PaginatedResults<Expense>> {
    return axios
      .get<PaginatedResults<Expense>>(`${this.API_BASE_URL}/expenses/onetime`, { params })
      .then((res) => res.data);
  }

  static async getUserExpensesCategoriesFilter(): Promise<ExpenseCategory[]> {
    return axios.get<ExpenseCategory[]>(`${this.API_BASE_URL}/expenses/onetime/categories`).then((res) => res.data);
  }

  static async getUserExpenseByUuid(expenseUuid: string): Promise<Expense> {
    return axios.get<Expense>(`${this.API_BASE_URL}/expenses/onetime/${expenseUuid}`).then((res) => res.data);
  }

  static async createUserExpense(expenseDto: ExpenseDto): Promise<Expense> {
    return axios.post<Expense>(`${this.API_BASE_URL}/expenses/onetime`, expenseDto).then((res) => res.data);
  }

  static async updateUserExpense(expenseUuid: string, expenseDto: ExpenseDto): Promise<Expense> {
    return axios
      .put<Expense>(`${this.API_BASE_URL}/expenses/onetime/${expenseUuid}`, expenseDto)
      .then((res) => res.data);
  }

  static async deleteUserExpense(expenseUuid: string): Promise<void> {
    return axios.delete<void>(`${this.API_BASE_URL}/expenses/onetime/${expenseUuid}`).then((res) => res.data);
  }

  static async getUserExpensesRecurring(
    params: RecurringExpenseFilterDto
  ): Promise<PaginatedResults<RecurringExpense>> {
    return axios
      .get<PaginatedResults<RecurringExpense>>(`${this.API_BASE_URL}/expenses/recurring`, { params })
      .then((res) => res.data);
  }

  static async getUserExpenseRecurringByUuid(recurringExpenseUuid: string): Promise<RecurringExpense> {
    return axios
      .get<RecurringExpense>(`${this.API_BASE_URL}/expenses/recurring/${recurringExpenseUuid}`)
      .then((res) => res.data);
  }

  static async createUserExpenseRecurring(recurringExpenseDto: RecurringExpenseDto): Promise<RecurringExpense> {
    return axios
      .post<RecurringExpense>(`${this.API_BASE_URL}/expenses/recurring`, recurringExpenseDto)
      .then((res) => res.data);
  }

  static async updateUserExpenseRecurring(
    recurringExpenseUuid: string,
    recurringExpenseDto: RecurringExpenseDto
  ): Promise<RecurringExpense> {
    return axios
      .put<RecurringExpense>(`${this.API_BASE_URL}/expenses/recurring/${recurringExpenseUuid}`, recurringExpenseDto)
      .then((res) => res.data);
  }

  static async deleteUserExpenseRecurring(recurringExpenseUuid: string): Promise<void> {
    return axios
      .delete<void>(`${this.API_BASE_URL}/expenses/recurring/${recurringExpenseUuid}`)
      .then((res) => res.data);
  }

  static async getUserSavings(params: SavingFilterDto): Promise<PaginatedResults<Saving>> {
    return axios.get<PaginatedResults<Saving>>(`${this.API_BASE_URL}/savings`, { params }).then((res) => res.data);
  }

  static async getUserSavingsBucketsFilter(): Promise<SavingsBucket[]> {
    return axios.get<SavingsBucket[]>(`${this.API_BASE_URL}/savings/buckets`).then((res) => res.data);
  }

  static async getUserSavingByUuid(savingUuid: string): Promise<Saving> {
    return axios.get<Saving>(`${this.API_BASE_URL}/savings/${savingUuid}`).then((res) => res.data);
  }

  static async createUserSaving(savingDto: SavingDto): Promise<Saving> {
    return axios.post<Saving>(`${this.API_BASE_URL}/savings`, savingDto).then((res) => res.data);
  }

  static async updateUserSaving(savingUuid: string, savingDto: SavingDto): Promise<Saving> {
    return axios.put<Saving>(`${this.API_BASE_URL}/savings/${savingUuid}`, savingDto).then((res) => res.data);
  }

  static async deleteUserSaving(savingUuid: string): Promise<void> {
    return axios.delete<void>(`${this.API_BASE_URL}/savings/${savingUuid}`).then((res) => res.data);
  }

  static async getUserTaxes(): Promise<Tax[]> {
    return axios.get<Tax[]>(`${this.API_BASE_URL}/taxes`).then((res) => res.data);
  }

  static async getUserTaxByUuid(uuid: string): Promise<Tax> {
    return axios.get<Tax>(`${this.API_BASE_URL}/taxes/${uuid}`).then((res) => res.data);
  }

  static async createUserTax(taxDto: TaxDto): Promise<Tax> {
    return axios.post<Tax>(`${this.API_BASE_URL}/taxes`, taxDto).then((res) => res.data);
  }

  static async updateUserTax(uuid: string, taxDto: TaxDto): Promise<Tax> {
    return axios.put<Tax>(`${this.API_BASE_URL}/taxes/${uuid}`, taxDto).then((res) => res.data);
  }

  static async deleteUserTax(uuid: string): Promise<void> {
    return axios.delete<void>(`${this.API_BASE_URL}/taxes/${uuid}`).then((res) => res.data);
  }

  static async restoreUserTax(uuid: string): Promise<void> {
    return axios.patch<void>(`${this.API_BASE_URL}/taxes/${uuid}/restore`).then((res) => res.data);
  }

  static async getExpenseCategories(): Promise<ExpenseCategory[]> {
    return axios.get<ExpenseCategory[]>(`${this.API_BASE_URL}/expense-categories`).then((res) => res.data);
  }

  static async getExpenseCategoriesSorted(): Promise<ExpenseCategory[]> {
    return this.getExpenseCategories().then((res) =>
      res.toSorted((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'accent' }))
    );
  }

  static async getExpenseCategoryByUuid(uuid: string): Promise<ExpenseCategory> {
    return axios.get<ExpenseCategory>(`${this.API_BASE_URL}/expense-categories/${uuid}`).then((res) => res.data);
  }

  static async createExpenseCategory(categoryDto: ExpenseCategoryDto): Promise<ExpenseCategory> {
    return axios.post<ExpenseCategory>(`${this.API_BASE_URL}/expense-categories`, categoryDto).then((res) => res.data);
  }

  static async updateExpenseCategory(uuid: string, categoryDto: ExpenseCategoryDto): Promise<ExpenseCategory> {
    return axios
      .put<ExpenseCategory>(`${this.API_BASE_URL}/expense-categories/${uuid}`, categoryDto)
      .then((res) => res.data);
  }

  static async deleteExpenseCategory(uuid: string): Promise<void> {
    return axios.delete<void>(`${this.API_BASE_URL}/expense-categories/${uuid}`).then((res) => res.data);
  }

  static async restoreExpenseCategory(uuid: string): Promise<void> {
    return axios.patch<void>(`${this.API_BASE_URL}/expense-categories/${uuid}/restore`).then((res) => res.data);
  }

  static async getSavingsBuckets(): Promise<SavingsBucketWithAmounts[]> {
    return axios.get<SavingsBucketWithAmounts[]>(`${this.API_BASE_URL}/savings-buckets`).then((res) => res.data);
  }

  static async getSavingsBucketsSorted(): Promise<SavingsBucket[]> {
    return this.getSavingsBuckets().then((res) =>
      res.toSorted((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'accent' }))
    );
  }

  static async getSavingsBucketByUuid(uuid: string): Promise<SavingsBucket> {
    return axios.get<SavingsBucket>(`${this.API_BASE_URL}/savings-buckets/${uuid}`).then((res) => res.data);
  }

  static async createSavingsBucket(categoryDto: SavingsBucketDto): Promise<SavingsBucket> {
    return axios.post<SavingsBucket>(`${this.API_BASE_URL}/savings-buckets`, categoryDto).then((res) => res.data);
  }

  static async updateSavingsBucket(uuid: string, categoryDto: SavingsBucketDto): Promise<SavingsBucket> {
    return axios
      .put<SavingsBucket>(`${this.API_BASE_URL}/savings-buckets/${uuid}`, categoryDto)
      .then((res) => res.data);
  }

  static async deleteSavingsBucket(uuid: string): Promise<void> {
    return axios.delete<void>(`${this.API_BASE_URL}/savings-buckets/${uuid}`).then((res) => res.data);
  }

  static async restoreSavingsBucket(uuid: string): Promise<void> {
    return axios.patch<void>(`${this.API_BASE_URL}/savings-buckets/${uuid}/restore`).then((res) => res.data);
  }

  static async getIncomeSources(): Promise<IncomeSource[]> {
    return axios.get<IncomeSource[]>(`${this.API_BASE_URL}/income-sources`).then((res) => res.data);
  }

  static async getIncomeSourceByUuid(uuid: string): Promise<IncomeSource> {
    return axios.get<IncomeSource>(`${this.API_BASE_URL}/income-sources/${uuid}`).then((res) => res.data);
  }

  static async createIncomeSource(sourceDto: IncomeSourceDto): Promise<IncomeSource> {
    return axios.post<IncomeSource>(`${this.API_BASE_URL}/income-sources`, sourceDto).then((res) => res.data);
  }

  static async updateIncomeSource(uuid: string, sourceDto: IncomeSourceDto): Promise<IncomeSource> {
    return axios.put<IncomeSource>(`${this.API_BASE_URL}/income-sources/${uuid}`, sourceDto).then((res) => res.data);
  }

  static async deleteIncomeSource(uuid: string): Promise<void> {
    return axios.delete<void>(`${this.API_BASE_URL}/income-sources/${uuid}`).then((res) => res.data);
  }

  static async restoreIncomeSource(uuid: string): Promise<void> {
    return axios.patch<void>(`${this.API_BASE_URL}/income-sources/${uuid}/restore`).then((res) => res.data);
  }
}
