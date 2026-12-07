import { MigrationInterface, QueryRunner } from 'typeorm';

export class Migration1796648995639 implements MigrationInterface {
  name = 'Migration1796648995639';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const duplicates = (await queryRunner.query(
      `SELECT LOWER(\`username\`) AS \`username\` FROM \`user\` GROUP BY LOWER(\`username\`) HAVING COUNT(*) > 1`
    )) as { username: string }[];
    if (duplicates.length > 0) {
      throw new Error(
        `Usernames must be unique ignoring case. Rename these users before upgrading: ${duplicates.map((row) => row.username).join(', ')}`
      );
    }
    const tooLong = (await queryRunner.query(
      `SELECT \`username\` FROM \`user\` WHERE CHAR_LENGTH(\`username\`) > 64`
    )) as { username: string }[];
    if (tooLong.length > 0) {
      throw new Error(
        `Usernames must be at most 64 characters. Rename these users before upgrading: ${tooLong.map((row) => row.username).join(', ')}`
      );
    }
    await queryRunner.query(
      `ALTER TABLE \`user\` MODIFY \`username\` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL`
    );
    await queryRunner.query(`CREATE UNIQUE INDEX \`IDX_user_username\` ON \`user\` (\`username\`)`);
    await queryRunner.query(`ALTER TABLE \`user\` ADD \`tokenVersion\` int NOT NULL DEFAULT 0`);
    await queryRunner.query(
      `CREATE TABLE \`login_attempt\` (\`key\` char(64) NOT NULL, \`failures\` int NOT NULL, \`expiresAt\` datetime(3) NOT NULL, INDEX \`IDX_login_attempt_expiresAt\` (\`expiresAt\`), PRIMARY KEY (\`key\`)) ENGINE=InnoDB`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE \`login_attempt\``);
    await queryRunner.query(`ALTER TABLE \`user\` DROP COLUMN \`tokenVersion\``);
    await queryRunner.query(`DROP INDEX \`IDX_user_username\` ON \`user\``);
    await queryRunner.query(`ALTER TABLE \`user\` MODIFY \`username\` text NOT NULL`);
  }
}
