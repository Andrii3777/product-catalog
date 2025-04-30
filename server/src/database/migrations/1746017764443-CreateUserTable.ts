import { MigrationInterface, QueryRunner } from 'typeorm';
import { readFileSync } from 'fs';
import { join } from 'path';

async function runSQLFile(
  queryRunner: QueryRunner,
  filePath: string,
): Promise<void> {
  try {
    const absolutePath = join(__dirname, filePath);
    const sql = readFileSync(absolutePath, 'utf8');
    await queryRunner.query(sql);
    console.log(`Successfully executed SQL from: ${filePath}`);
  } catch (error) {
    console.error(`Error executing SQL file ${filePath}:`, error);
    throw error;
  }
}

export class InitialDatabaseSetup1686017764443 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await runSQLFile(queryRunner, 'sql/tables.sql');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await runSQLFile(queryRunner, 'sql/drop.sql');
  }
}
