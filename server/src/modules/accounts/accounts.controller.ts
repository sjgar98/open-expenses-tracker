import { Body, Controller, Delete, Get, Param, Patch, Post, Put, UseGuards } from '@nestjs/common';
import { ProtectedAuthGuard } from '../auth/guards/protected.guard';
import { AccountsService } from './accounts.service';
import { LoggedUser, User } from 'src/entities/user.entity';
import { CurrentUser } from 'src/decorators/current-user.decorator';
import { AccountDto } from 'src/dto/accounts.dto';
import { Account } from 'src/entities/account.entity';

@Controller('accounts')
@UseGuards(ProtectedAuthGuard)
export class AccountsController {
  constructor(private readonly accountsService: AccountsService) {}

  @Get()
  async getUserAccounts(@CurrentUser() user: LoggedUser): Promise<Account[]> {
    return this.accountsService.getUserAccounts(user);
  }

  @Get(':accountUuid')
  async getUserAccountByUuid(
    @CurrentUser() user: LoggedUser,
    @Param('accountUuid') accountUuid: string
  ): Promise<Account> {
    return this.accountsService.getUserAccountByUuid(user, accountUuid);
  }

  @Post()
  async createUserAccount(@CurrentUser() user: LoggedUser, @Body() accountDto: AccountDto): Promise<Account> {
    return this.accountsService.createUserAccount(user, accountDto);
  }

  @Put(':accountUuid')
  async updateUserAccount(
    @CurrentUser() user: LoggedUser,
    @Param('accountUuid') accountUuid: string,
    @Body() accountDto: AccountDto
  ): Promise<Account> {
    return this.accountsService.updateUserAccount(user, accountUuid, accountDto);
  }

  @Delete(':accountUuid')
  async deleteUserAccount(@CurrentUser() user: LoggedUser, @Param('accountUuid') accountUuid: string): Promise<void> {
    return this.accountsService.deleteUserAccount(user, accountUuid);
  }

  @Patch(':accountUuid/restore')
  async restoreUserAccount(@CurrentUser() user: LoggedUser, @Param('accountUuid') accountUuid: string): Promise<void> {
    return this.accountsService.restoreUserAccount(user, accountUuid);
  }
}
