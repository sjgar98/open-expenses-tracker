import { Body, Controller, Delete, Get, Param, Patch, Post, Put, UseGuards } from '@nestjs/common';
import { ProtectedAuthGuard } from '../auth/guards/protected.guard';
import { TaxesService } from './taxes.service';
import { Tax } from 'src/entities/tax.entity';
import { TaxDto } from 'src/dto/tax.dto';
import { LoggedUser } from 'src/entities/user.entity';
import { CurrentUser } from 'src/decorators/current-user.decorator';

@Controller('taxes')
@UseGuards(ProtectedAuthGuard)
export class TaxesController {
  constructor(private readonly taxesService: TaxesService) {}

  @Get()
  async getUserTaxes(@CurrentUser() user: LoggedUser): Promise<Tax[]> {
    return this.taxesService.getUserTaxes(user);
  }

  @Get(':taxUuid')
  async getUserTaxByUuid(@CurrentUser() user: LoggedUser, @Param('taxUuid') taxUuid: string): Promise<Tax> {
    return this.taxesService.getUserTaxByUuid(user, taxUuid);
  }

  @Post()
  async createUserTax(@CurrentUser() user: LoggedUser, @Body() taxDto: TaxDto): Promise<Tax> {
    return this.taxesService.createUserTax(user, taxDto);
  }

  @Put(':taxUuid')
  async updateUserTax(
    @CurrentUser() user: LoggedUser,
    @Param('taxUuid') taxUuid: string,
    @Body() taxDto: TaxDto
  ): Promise<Tax> {
    return this.taxesService.updateUserTax(user, taxUuid, taxDto);
  }

  @Delete(':taxUuid')
  async deleteUserTax(@CurrentUser() user: LoggedUser, @Param('taxUuid') taxUuid: string): Promise<void> {
    return this.taxesService.deleteUserTax(user, taxUuid);
  }

  @Patch(':taxUuid/restore')
  async restoreUserTax(@CurrentUser() user: LoggedUser, @Param('taxUuid') taxUuid: string): Promise<void> {
    return this.taxesService.restoreUserTax(user, taxUuid);
  }
}
