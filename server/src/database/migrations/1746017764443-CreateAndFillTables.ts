import { MigrationInterface, QueryRunner } from 'typeorm';
import runSQLFile from './utils/sql-file-runner';
import { seedDatabase } from './utils/seed-utils';

export class InitialDatabaseSetup1686017764443 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create tables
    await runSQLFile(queryRunner, 'sql/tables.sql');

    // Seed data
    await seedDatabase(queryRunner);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await runSQLFile(queryRunner, 'sql/drop.sql');
  }
}
