import { Body, Controller, Delete, Get, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { ProtectedAuthGuard } from '../auth/guards/protected.guard';
import { ExpensesService } from './expenses.service';
import { Expense } from 'src/entities/expense.entity';
import { LoggedUser } from 'src/entities/user.entity';
import { CurrentUser } from 'src/decorators/current-user.decorator';
import { RecurringExpense } from 'src/entities/recurring-expense.entity';
import { ExpenseDto, ExpenseFilterDto, RecurringExpenseDto, RecurringExpenseFilterDto } from 'src/dto/expenses.dto';
import { PaginatedResults } from 'src/types/pagination';

@Controller('expenses')
@UseGuards(ProtectedAuthGuard)
export class ExpensesController {
  constructor(private readonly expensesService: ExpensesService) {}

  @Get('onetime')
  async getUserExpenses(
    @CurrentUser() user: LoggedUser,
    @Query() query: ExpenseFilterDto
  ): Promise<PaginatedResults<Expense>> {
    return this.expensesService.getUserExpenses(user, query);
  }

  @Get('onetime/categories')
  async getUserExpenseCategories(@CurrentUser() user: LoggedUser): Promise<any> {
    return this.expensesService.getUserExpenseCategories(user);
  }

  @Get('onetime/:expenseUuid')
  async getUserExpenseByUuid(
    @CurrentUser() user: LoggedUser,
    @Param('expenseUuid') expenseUuid: string
  ): Promise<Expense> {
    return this.expensesService.getUserExpenseByUuid(user, expenseUuid);
  }

  @Post('onetime')
  async createUserExpense(@CurrentUser() user: LoggedUser, @Body() expenseDto: ExpenseDto): Promise<Expense> {
    return this.expensesService.createUserExpense(user, expenseDto);
  }

  @Put('onetime/:expenseUuid')
  async updateUserExpense(
    @CurrentUser() user: LoggedUser,
    @Param('expenseUuid') expenseUuid: string,
    @Body() expenseDto: ExpenseDto
  ): Promise<Expense> {
    return this.expensesService.updateUserExpense(user, expenseUuid, expenseDto);
  }

  @Delete('onetime/:expenseUuid')
  async deleteUserExpense(@CurrentUser() user: LoggedUser, @Param('expenseUuid') expenseUuid: string): Promise<void> {
    return this.expensesService.deleteUserExpense(user, expenseUuid);
  }

  @Get('recurring')
  async getUserRecurringExpenses(
    @CurrentUser() user: LoggedUser,
    @Query() query: RecurringExpenseFilterDto
  ): Promise<PaginatedResults<RecurringExpense>> {
    return this.expensesService.getUserRecurringExpenses(user, query);
  }

  @Get('recurring/:recurringExpenseUuid')
  async getUserRecurringExpenseByUuid(
    @CurrentUser() user: LoggedUser,
    @Param('recurringExpenseUuid') recurringExpenseUuid: string
  ): Promise<RecurringExpense> {
    return this.expensesService.getUserRecurringExpenseByUuid(user, recurringExpenseUuid);
  }

  @Post('recurring')
  async createUserRecurringExpense(
    @CurrentUser() user: LoggedUser,
    @Body() recurringExpenseDto: RecurringExpenseDto
  ): Promise<RecurringExpense> {
    return this.expensesService.createUserRecurringExpense(user, recurringExpenseDto);
  }

  @Put('recurring/:recurringExpenseUuid')
  async updateUserRecurringExpense(
    @CurrentUser() user: LoggedUser,
    @Param('recurringExpenseUuid') recurringExpenseUuid: string,
    @Body() recurringExpenseDto: RecurringExpenseDto
  ): Promise<RecurringExpense> {
    return this.expensesService.updateUserRecurringExpense(user, recurringExpenseUuid, recurringExpenseDto);
  }

  @Delete('recurring/:recurringExpenseUuid')
  async deleteUserRecurringExpense(
    @CurrentUser() user: LoggedUser,
    @Param('recurringExpenseUuid') recurringExpenseUuid: string
  ): Promise<void> {
    return this.expensesService.deleteUserRecurringExpense(user, recurringExpenseUuid);
  }
}
