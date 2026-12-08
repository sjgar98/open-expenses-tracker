import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ProtectedAuthGuard } from '../auth/guards/protected.guard';
import { StatisticsService } from './statistics.service';
import { StatsExpensesByPaymentMethodDto, StatsExpensesHeatmapDto, StatsIncomeByAccountDto, StatsSummaryParamsDto, StatsUpcomingExpensesDto, } from 'src/dto/statistics.dto';
import { RecurringExpense } from 'src/entities/recurring-expense.entity';
import { ExpensesHeatmap, MonthlySummary, PieChartData, StatisticsResponse, UpcomingDueDate, } from 'src/types/statistics';
import { LoggedUser } from 'src/entities/user.entity';
import { CurrentUser } from 'src/decorators/current-user.decorator';
import { SavingsBucketWithAmounts } from 'src/entities/savings-bucket.entity';

@Controller('stats')
@UseGuards(ProtectedAuthGuard)
export class StatisticsController {
  constructor(private readonly statisticsService: StatisticsService) {}

  @Get('upcoming-due-dates')
  async getUserUpcomingDueDates(@CurrentUser() user: LoggedUser): Promise<UpcomingDueDate[]> {
    return this.statisticsService.getUserUpcomingDueDates(user);
  }

  @Get('upcoming-expenses')
  async getUserUpcomingExpenses(
    @CurrentUser() user: LoggedUser,
    @Query() queryParams: StatsUpcomingExpensesDto
  ): Promise<RecurringExpense[]> {
    return this.statisticsService.getUserUpcomingExpenses(user, queryParams);
  }

  @Get('expenses/by-payment-method')
  async getUserExpensesByPaymentMethod(
    @CurrentUser() user: LoggedUser,
    @Query() queryParams: StatsExpensesByPaymentMethodDto
  ): Promise<StatisticsResponse<PieChartData[]>> {
    return this.statisticsService.getUserExpensesByPaymentMethod(user, queryParams);
  }

  @Get('expenses/by-category')
  async getUserExpensesByCategory(
    @CurrentUser() user: LoggedUser,
    @Query() queryParams: StatsExpensesByPaymentMethodDto
  ): Promise<StatisticsResponse<PieChartData[]>> {
    return this.statisticsService.getUserExpensesByCategory(user, queryParams);
  }

  @Get('income/by-account')
  async getUserIncomeByAccount(
    @CurrentUser() user: LoggedUser,
    @Query() queryParams: StatsIncomeByAccountDto
  ): Promise<StatisticsResponse<PieChartData[]>> {
    return this.statisticsService.getUserIncomeByAccount(user, queryParams);
  }

  @Get('income/by-source')
  async getUserIncomeBySource(
    @CurrentUser() user: LoggedUser,
    @Query() queryParams: StatsIncomeByAccountDto
  ): Promise<StatisticsResponse<PieChartData[]>> {
    return this.statisticsService.getUserIncomeBySource(user, queryParams);
  }

  @Get('summary')
  async getUserSummary(
    @CurrentUser() user: LoggedUser,
    @Query() queryParams: StatsSummaryParamsDto
  ): Promise<StatisticsResponse<MonthlySummary[]>> {
    return this.statisticsService.getUserSummary(user, queryParams);
  }

  @Get('expenses/heatmap')
  async getExpensesHeatmap(
    @CurrentUser() user: LoggedUser,
    @Query() queryParams: StatsExpensesHeatmapDto
  ): Promise<StatisticsResponse<ExpensesHeatmap>> {
    return this.statisticsService.getUserExpensesHeatmap(user, queryParams);
  }

  @Get('savings/by-bucket')
  async getUserSavingsByBucket(@CurrentUser() user: LoggedUser): Promise<SavingsBucketWithAmounts[]> {
    return this.statisticsService.getUserSavingsByBucket(user);
  }
}
