import { readFileSync } from 'fs';
import { join } from 'path';
import { QueryRunner } from 'typeorm';

async function runSQLFile(
  queryRunner: QueryRunner,
  filePath: string,
): Promise<void> {
  try {
    const absolutePath = join(__dirname, '../', filePath);
    const sql = readFileSync(absolutePath, 'utf8');
    await queryRunner.query(sql);
    console.log(`Successfully executed SQL from: ${filePath}`);
  } catch (error) {
    console.error(`Error executing SQL file ${filePath}:`, error);
    throw error;
  }
}

export default runSQLFile;
