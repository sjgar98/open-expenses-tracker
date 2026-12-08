import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HolidayCalendar } from 'src/entities/holiday-calendar.entity';
import { HolidayDate } from 'src/entities/holiday-date.entity';
import { HolidayLookupService } from './holiday-lookup.service';

@Module({
  imports: [TypeOrmModule.forFeature([HolidayCalendar, HolidayDate])],
  providers: [HolidayLookupService],
  exports: [HolidayLookupService],
})
export class HolidayLookupModule {}
