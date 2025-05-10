import { MigrationInterface, QueryRunner } from 'typeorm';
import { seedDatabase } from './utils/seed-utils';
import runSQLFile from './utils/sql-file-runner';

export class FillTables9999999999999 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await seedDatabase(queryRunner);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await runSQLFile(queryRunner, 'sql/drop.sql');
  }
}
