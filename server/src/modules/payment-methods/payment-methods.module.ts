import { Module } from '@nestjs/common';
import { PaymentMethodsController } from './payment-methods.controller';
import { PaymentMethodsService } from './payment-methods.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PaymentMethod } from 'src/entities/payment-method.entity';
import { CreditCycle } from 'src/entities/credit-cycle.entity';
import { CreditScheduleService } from './credit-schedule.service';
import { HolidayLookupModule } from '../holiday-calendars/holiday-lookup.module';

@Module({
  imports: [TypeOrmModule.forFeature([PaymentMethod, CreditCycle]), HolidayLookupModule],
  controllers: [PaymentMethodsController],
  providers: [PaymentMethodsService, CreditScheduleService],
  exports: [CreditScheduleService],
})
export class PaymentMethodsModule {}
