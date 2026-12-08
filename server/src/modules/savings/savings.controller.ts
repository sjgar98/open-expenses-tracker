import { Body, Controller, Delete, Get, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { ProtectedAuthGuard } from '../auth/guards/protected.guard';
import { SavingsService } from './savings.service';
import { SavingDto, SavingFilterDto } from 'src/dto/savings.dto';
import { Saving } from 'src/entities/saving.entity';
import { PaginatedResults } from 'src/types/pagination';
import { LoggedUser } from 'src/entities/user.entity';
import { CurrentUser } from 'src/decorators/current-user.decorator';

@Controller('savings')
@UseGuards(ProtectedAuthGuard)
export class SavingsController {
  constructor(private readonly savingsService: SavingsService) {}

  @Get()
  async getSavings(
    @CurrentUser() user: LoggedUser,
    @Query() query: SavingFilterDto
  ): Promise<PaginatedResults<Saving>> {
    return this.savingsService.getUserSavings(user, query);
  }

  @Get('buckets')
  async getSavingsBuckets(@CurrentUser() user: LoggedUser): Promise<any> {
    return this.savingsService.getUserSavingsBuckets(user);
  }

  @Get(':savingUuid')
  async getSavingByUuid(@CurrentUser() user: LoggedUser, @Param('savingUuid') savingUuid: string): Promise<Saving> {
    return this.savingsService.getUserSavingByUuid(user, savingUuid);
  }

  @Post()
  async createSaving(@CurrentUser() user: LoggedUser, @Body() savingDto: SavingDto): Promise<Saving> {
    return this.savingsService.createUserSaving(user, savingDto);
  }

  @Put(':savingUuid')
  async updateSaving(
    @CurrentUser() user: LoggedUser,
    @Param('savingUuid') savingUuid: string,
    @Body() savingDto: SavingDto
  ): Promise<Saving> {
    return this.savingsService.updateUserSaving(user, savingUuid, savingDto);
  }

  @Delete(':savingUuid')
  async deleteSaving(@CurrentUser() user: LoggedUser, @Param('savingUuid') savingUuid: string): Promise<void> {
    return this.savingsService.deleteUserSaving(user, savingUuid);
  }
}
