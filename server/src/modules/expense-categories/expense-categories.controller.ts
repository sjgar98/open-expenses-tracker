import { Body, Controller, Delete, Get, Param, Patch, Post, Put, UseGuards } from '@nestjs/common';
import { ProtectedAuthGuard } from '../auth/guards/protected.guard';
import { ExpenseCategoriesService } from './expense-categories.service';
import { ExpenseCategory } from 'src/entities/expense-category.entity';
import { ExpenseCategoryDto } from 'src/dto/expense-categories.dto';
import { LoggedUser, User } from 'src/entities/user.entity';
import { CurrentUser } from 'src/decorators/current-user.decorator';

@Controller('expense-categories')
@UseGuards(ProtectedAuthGuard)
export class ExpenseCategoriesController {
  constructor(private readonly expenseCategoriesService: ExpenseCategoriesService) {}

  @Get()
  async getUserExpenseCategories(@CurrentUser() user: LoggedUser): Promise<ExpenseCategory[]> {
    return this.expenseCategoriesService.getExpenseCategories(user);
  }

  @Get(':categoryUuid')
  async getUserExpenseCategoryByUuid(
    @CurrentUser() user: LoggedUser,
    @Param('categoryUuid') categoryUuid: string
  ): Promise<ExpenseCategory> {
    return this.expenseCategoriesService.getExpenseCategoryByUuid(user, categoryUuid);
  }

  @Post()
  async createUserExpenseCategory(
    @CurrentUser() user: LoggedUser,
    @Body() expenseCategoryDto: ExpenseCategoryDto
  ): Promise<ExpenseCategory> {
    return this.expenseCategoriesService.createExpenseCategory(user, expenseCategoryDto);
  }

  @Put(':categoryUuid')
  async updateUserExpenseCategory(
    @CurrentUser() user: LoggedUser,
    @Param('categoryUuid') categoryUuid: string,
    @Body() expenseCategoryDto: ExpenseCategoryDto
  ): Promise<ExpenseCategory> {
    return this.expenseCategoriesService.updateExpenseCategory(user, categoryUuid, expenseCategoryDto);
  }

  @Delete(':categoryUuid')
  async deleteUserExpenseCategory(
    @CurrentUser() user: LoggedUser,
    @Param('categoryUuid') categoryUuid: string
  ): Promise<void> {
    return this.expenseCategoriesService.deleteExpenseCategory(user, categoryUuid);
  }

  @Patch(':categoryUuid/restore')
  async restoreUserExpenseCategory(
    @CurrentUser() user: LoggedUser,
    @Param('categoryUuid') categoryUuid: string
  ): Promise<void> {
    return this.expenseCategoriesService.restoreExpenseCategory(user, categoryUuid);
  }
}
