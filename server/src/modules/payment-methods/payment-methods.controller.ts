import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query, UseGuards } from '@nestjs/common';
import { PaymentMethodsService } from './payment-methods.service';
import { PaymentMethod } from 'src/entities/payment-method.entity';
import { CreditCycleOverrideDto, CreditCyclesQueryDto, CreditRulesDto, PaymentMethodDto, } from 'src/dto/payment-methods.dto';
import { Cycle } from 'src/utils/credit-cycle.engine';
import { ProtectedAuthGuard } from '../auth/guards/protected.guard';
import { LoggedUser } from 'src/entities/user.entity';
import { CurrentUser } from 'src/decorators/current-user.decorator';

@Controller('payment-methods')
@UseGuards(ProtectedAuthGuard)
export class PaymentMethodsController {
  constructor(private readonly paymentMethodsService: PaymentMethodsService) {}

  @Get()
  async getUserPaymentMethods(@CurrentUser() user: LoggedUser): Promise<PaymentMethod[]> {
    return this.paymentMethodsService.getUserPaymentMethods(user);
  }

  @Post('preview-cycles')
  async previewCycles(@CurrentUser() user: LoggedUser, @Body() rulesDto: CreditRulesDto): Promise<Cycle[]> {
    return this.paymentMethodsService.previewCycles(user, rulesDto);
  }

  @Get(':paymentMethodUuid/cycles')
  async getUserPaymentMethodCycles(
    @CurrentUser() user: LoggedUser,
    @Param('paymentMethodUuid') paymentMethodUuid: string,
    @Query() query: CreditCyclesQueryDto
  ): Promise<Cycle[]> {
    return this.paymentMethodsService.getUserPaymentMethodCycles(user, paymentMethodUuid, query);
  }

  @Post(':paymentMethodUuid/cycles')
  async createUserCreditCycleOverride(
    @CurrentUser() user: LoggedUser,
    @Param('paymentMethodUuid') paymentMethodUuid: string,
    @Body() overrideDto: CreditCycleOverrideDto
  ): Promise<void> {
    return this.paymentMethodsService.createUserCreditCycleOverride(user, paymentMethodUuid, overrideDto);
  }

  @Delete(':paymentMethodUuid/cycles/:cycleUuid')
  async deleteUserCreditCycleOverride(
    @CurrentUser() user: LoggedUser,
    @Param('paymentMethodUuid') paymentMethodUuid: string,
    @Param('cycleUuid') cycleUuid: string
  ): Promise<void> {
    return this.paymentMethodsService.deleteUserCreditCycleOverride(user, paymentMethodUuid, cycleUuid);
  }

  @Get(':paymentMethodUuid')
  async getUserPaymentMethodByUuid(
    @CurrentUser() user: LoggedUser,
    @Param('paymentMethodUuid') paymentMethodUuid: string
  ): Promise<PaymentMethod> {
    return this.paymentMethodsService.getUserPaymentMethodByUuid(user, paymentMethodUuid);
  }

  @Post()
  async createUserPaymentMethod(
    @CurrentUser() user: LoggedUser,
    @Body() paymentMethodDto: PaymentMethodDto
  ): Promise<PaymentMethod> {
    return this.paymentMethodsService.createUserPaymentMethod(user, paymentMethodDto);
  }

  @Put(':paymentMethodUuid')
  async updateUserPaymentMethod(
    @CurrentUser() user: LoggedUser,
    @Param('paymentMethodUuid') paymentMethodUuid: string,
    @Body() paymentMethodDto: PaymentMethodDto
  ): Promise<PaymentMethod> {
    return this.paymentMethodsService.updateUserPaymentMethod(user, paymentMethodUuid, paymentMethodDto);
  }

  @Delete(':paymentMethodUuid')
  async deleteUserPaymentMethod(
    @CurrentUser() user: LoggedUser,
    @Param('paymentMethodUuid') paymentMethodUuid: string
  ): Promise<void> {
    return this.paymentMethodsService.deleteUserPaymentMethod(user, paymentMethodUuid);
  }

  @Patch(':paymentMethodUuid/restore')
  async restoreUserPaymentMethod(
    @CurrentUser() user: LoggedUser,
    @Param('paymentMethodUuid') paymentMethodUuid: string
  ): Promise<void> {
    return this.paymentMethodsService.restoreUserPaymentMethod(user, paymentMethodUuid);
  }
}
