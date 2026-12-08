import { MigrationInterface, QueryRunner } from 'typeorm';

const RECURRING_TABLES = [
  { table: 'recurring_expense', foreignKey: 'FK_bac0c2023406bc50787b163e08c' },
  { table: 'recurring_income', foreignKey: 'FK_596f12071ba5915651691b657fc' },
];

export class Migration1796753449987 implements MigrationInterface {
  name = 'Migration1796753449987';

  public async up(queryRunner: QueryRunner): Promise<void> {
    for (const { table, foreignKey } of RECURRING_TABLES) {
      await queryRunner.query(`ALTER TABLE \`${table}\` ADD \`holidayCalendarUuid\` uuid NULL`);
      await queryRunner.query(
        `UPDATE \`${table}\` SET \`recurrenceRule\` = JSON_OBJECT('kind', 'rrule', 'rrule', \`recurrenceRule\`, 'roll', 'none')`
      );
      await queryRunner.query(`ALTER TABLE \`${table}\` MODIFY \`recurrenceRule\` json NOT NULL`);
      await queryRunner.query(
        `ALTER TABLE \`${table}\` ADD CONSTRAINT \`${foreignKey}\` FOREIGN KEY (\`holidayCalendarUuid\`) REFERENCES \`holiday_calendar\`(\`uuid\`) ON DELETE NO ACTION ON UPDATE NO ACTION`
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    for (const { table, foreignKey } of [...RECURRING_TABLES].reverse()) {
      await queryRunner.query(`ALTER TABLE \`${table}\` DROP FOREIGN KEY \`${foreignKey}\``);
      await queryRunner.query(
        `ALTER TABLE \`${table}\` MODIFY \`recurrenceRule\` text COLLATE "utf8mb4_general_ci" NOT NULL`
      );
      await queryRunner.query(
        `UPDATE \`${table}\` SET \`recurrenceRule\` = IF(JSON_UNQUOTE(JSON_EXTRACT(\`recurrenceRule\`, '$.kind')) = 'rrule', JSON_UNQUOTE(JSON_EXTRACT(\`recurrenceRule\`, '$.rrule')), CONCAT('RRULE:FREQ=MONTHLY;BYMONTHDAY=', JSON_EXTRACT(\`recurrenceRule\`, '$.day')))`
      );
      await queryRunner.query(`ALTER TABLE \`${table}\` DROP COLUMN \`holidayCalendarUuid\``);
    }
  }
}
