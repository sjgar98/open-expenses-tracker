import { Body, Controller, Delete, Get, Param, Patch, Post, Put, UseGuards } from '@nestjs/common';
import { ProtectedAuthGuard } from '../auth/guards/protected.guard';
import { IncomeSourcesService } from './income-sources.service';
import { IncomeSource } from 'src/entities/income-source.entity';
import { IncomeSourceDto } from 'src/dto/income-sources.dto';
import { LoggedUser } from 'src/entities/user.entity';
import { CurrentUser } from 'src/decorators/current-user.decorator';

@Controller('income-sources')
@UseGuards(ProtectedAuthGuard)
export class IncomeSourcesController {
  constructor(private readonly incomeSourcesService: IncomeSourcesService) {}

  @Get()
  async getUserIncomeSources(@CurrentUser() user: LoggedUser): Promise<IncomeSource[]> {
    return this.incomeSourcesService.getIncomeSources(user);
  }

  @Get(':sourceUuid')
  async getUserIncomeSourceByUuid(
    @CurrentUser() user: LoggedUser,
    @Param('sourceUuid') sourceUuid: string
  ): Promise<IncomeSource> {
    return this.incomeSourcesService.getIncomeSourceByUuid(user, sourceUuid);
  }

  @Post()
  async createUserIncomeSource(
    @CurrentUser() user: LoggedUser,
    @Body() incomeSourceDto: IncomeSourceDto
  ): Promise<IncomeSource> {
    return this.incomeSourcesService.createIncomeSource(user, incomeSourceDto);
  }

  @Put(':sourceUuid')
  async updateUserIncomeSource(
    @CurrentUser() user: LoggedUser,
    @Param('sourceUuid') sourceUuid: string,
    @Body() incomeSourceDto: IncomeSourceDto
  ): Promise<IncomeSource> {
    return this.incomeSourcesService.updateIncomeSource(user, sourceUuid, incomeSourceDto);
  }

  @Delete(':sourceUuid')
  async deleteUserIncomeSource(
    @CurrentUser() user: LoggedUser,
    @Param('sourceUuid') sourceUuid: string
  ): Promise<void> {
    return this.incomeSourcesService.deleteIncomeSource(user, sourceUuid);
  }

  @Patch(':sourceUuid/restore')
  async restoreUserIncomeSource(
    @CurrentUser() user: LoggedUser,
    @Param('sourceUuid') sourceUuid: string
  ): Promise<void> {
    return this.incomeSourcesService.restoreUserIncomeSource(user, sourceUuid);
  }
}
