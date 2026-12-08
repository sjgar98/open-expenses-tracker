import { Body, Controller, Delete, Get, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { ProtectedAuthGuard } from '../auth/guards/protected.guard';
import { IncomeService } from './income.service';
import { Income } from 'src/entities/income.entity';
import { LoggedUser } from 'src/entities/user.entity';
import { CurrentUser } from 'src/decorators/current-user.decorator';
import { RecurringIncome } from 'src/entities/recurring-income.entity';
import { IncomeDto, IncomeFilterDto, RecurringIncomeDto, RecurringIncomeFilterDto } from 'src/dto/income.dto';
import { PaginatedResults } from 'src/types/pagination';

@Controller('income')
@UseGuards(ProtectedAuthGuard)
export class IncomeController {
  constructor(private readonly incomeService: IncomeService) {}

  @Get('onetime')
  async getUserIncome(
    @CurrentUser() user: LoggedUser,
    @Query() query: IncomeFilterDto
  ): Promise<PaginatedResults<Income>> {
    return this.incomeService.getUserIncome(user, query);
  }

  @Get('onetime/:incomeUuid')
  async getUserIncomeByUuid(@CurrentUser() user: LoggedUser, @Param('incomeUuid') incomeUuid: string): Promise<Income> {
    return this.incomeService.getUserIncomeByUuid(user, incomeUuid);
  }

  @Post('onetime')
  async createUserIncome(@CurrentUser() user: LoggedUser, @Body() incomeDto: IncomeDto): Promise<Income> {
    return this.incomeService.createUserIncome(user, incomeDto);
  }

  @Put('onetime/:incomeUuid')
  async updateUserIncome(
    @CurrentUser() user: LoggedUser,
    @Param('incomeUuid') incomeUuid: string,
    @Body() incomeDto: IncomeDto
  ): Promise<Income> {
    return this.incomeService.updateUserIncome(user, incomeUuid, incomeDto);
  }

  @Delete('onetime/:incomeUuid')
  async deleteUserIncome(@CurrentUser() user: LoggedUser, @Param('incomeUuid') incomeUuid: string): Promise<void> {
    return this.incomeService.deleteUserIncome(user, incomeUuid);
  }

  @Get('recurring')
  async getUserRecurringIncome(
    @CurrentUser() user: LoggedUser,
    @Query() query: RecurringIncomeFilterDto
  ): Promise<PaginatedResults<RecurringIncome>> {
    return this.incomeService.getUserRecurringIncome(user, query);
  }

  @Get('recurring/:recurringIncomeUuid')
  async getUserRecurringIncomeByUuid(
    @CurrentUser() user: LoggedUser,
    @Param('recurringIncomeUuid') recurringIncomeUuid: string
  ): Promise<RecurringIncome> {
    return this.incomeService.getUserRecurringIncomeByUuid(user, recurringIncomeUuid);
  }

  @Post('recurring')
  async createUserRecurringIncome(
    @CurrentUser() user: LoggedUser,
    @Body() recurringIncomeDto: RecurringIncomeDto
  ): Promise<RecurringIncome> {
    return this.incomeService.createUserRecurringIncome(user, recurringIncomeDto);
  }

  @Put('recurring/:recurringIncomeUuid')
  async updateUserRecurringIncome(
    @CurrentUser() user: LoggedUser,
    @Param('recurringIncomeUuid') recurringIncomeUuid: string,
    @Body() recurringIncomeDto: RecurringIncomeDto
  ): Promise<RecurringIncome> {
    return this.incomeService.updateUserRecurringIncome(user, recurringIncomeUuid, recurringIncomeDto);
  }

  @Delete('recurring/:recurringIncomeUuid')
  async deleteUserRecurringIncome(
    @CurrentUser() user: LoggedUser,
    @Param('recurringIncomeUuid') recurringIncomeUuid: string
  ): Promise<void> {
    return this.incomeService.deleteUserRecurringIncome(user, recurringIncomeUuid);
  }
}
