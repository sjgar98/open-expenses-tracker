import { Body, Controller, Delete, Get, Param, Patch, Post, Put, UseGuards } from '@nestjs/common';
import { ProtectedAuthGuard } from '../auth/guards/protected.guard';
import { SavingsBucketsService } from './savings-buckets.service';
import { LoggedUser } from 'src/entities/user.entity';
import { CurrentUser } from 'src/decorators/current-user.decorator';
import { SavingsBucket, SavingsBucketWithAmounts } from 'src/entities/savings-bucket.entity';
import { SavingsBucketDto } from 'src/dto/savings-buckets.dto';

@Controller('savings-buckets')
@UseGuards(ProtectedAuthGuard)
export class SavingsBucketsController {
  constructor(private readonly savingsBucketsService: SavingsBucketsService) {}

  @Get()
  async getUserSavingsBuckets(@CurrentUser() user: LoggedUser): Promise<SavingsBucketWithAmounts[]> {
    return this.savingsBucketsService.getSavingsBuckets(user);
  }

  @Get(':bucketUuid')
  async getUserSavingsBucketByUuid(
    @CurrentUser() user: LoggedUser,
    @Param('bucketUuid') bucketUuid: string
  ): Promise<SavingsBucket> {
    return this.savingsBucketsService.getSavingsBucketByUuid(user, bucketUuid);
  }

  @Post()
  async createUserSavingsBucket(
    @CurrentUser() user: LoggedUser,
    @Body() savingsBucketDto: SavingsBucketDto
  ): Promise<SavingsBucket> {
    return this.savingsBucketsService.createSavingsBucket(user, savingsBucketDto);
  }

  @Put(':bucketUuid')
  async updateUserSavingsBucket(
    @CurrentUser() user: LoggedUser,
    @Param('bucketUuid') bucketUuid: string,
    @Body() savingsBucketDto: SavingsBucketDto
  ): Promise<SavingsBucket> {
    return this.savingsBucketsService.updateSavingsBucket(user, bucketUuid, savingsBucketDto);
  }

  @Delete(':bucketUuid')
  async deleteUserSavingsBucket(
    @CurrentUser() user: LoggedUser,
    @Param('bucketUuid') bucketUuid: string
  ): Promise<void> {
    return this.savingsBucketsService.deleteSavingsBucket(user, bucketUuid);
  }

  @Patch(':bucketUuid/restore')
  async restoreUserSavingsBucket(
    @CurrentUser() user: LoggedUser,
    @Param('bucketUuid') bucketUuid: string
  ): Promise<void> {
    return this.savingsBucketsService.restoreSavingsBucket(user, bucketUuid);
  }
}
