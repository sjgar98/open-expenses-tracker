import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { HolidayCalendar } from 'src/entities/holiday-calendar.entity';
import { HolidayDate } from 'src/entities/holiday-date.entity';
import { LoggedUser } from 'src/entities/user.entity';
import { HolidayCalendarNotFoundException } from 'src/exceptions/holiday-calendars.exceptions';
import { Repository } from 'typeorm';

@Injectable()
export class HolidayLookupService {
  constructor(
    @InjectRepository(HolidayCalendar)
    private readonly holidayCalendarRepository: Repository<HolidayCalendar>,
    @InjectRepository(HolidayDate)
    private readonly holidayDateRepository: Repository<HolidayDate>
  ) {}

  async getHolidays(holidayCalendarUuid: string | null | undefined): Promise<Set<string>> {
    if (!holidayCalendarUuid) return new Set();
    const dates = await this.holidayDateRepository.find({
      where: { calendar: { uuid: holidayCalendarUuid } },
      select: { date: true },
    });
    return new Set(dates.map((holidayDate) => holidayDate.date));
  }

  async getUserHolidayCalendar(
    user: LoggedUser,
    holidayCalendarUuid: string | null | undefined
  ): Promise<HolidayCalendar | null> {
    if (!holidayCalendarUuid) return null;
    const holidayCalendar = await this.holidayCalendarRepository.findOneBy({
      uuid: holidayCalendarUuid,
      user: { uuid: user.uuid },
    });
    if (!holidayCalendar) throw new HolidayCalendarNotFoundException();
    return holidayCalendar;
  }
}
