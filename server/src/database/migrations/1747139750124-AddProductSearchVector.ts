import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddProductSearchVector1747139750124 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Check if the search_vector column exists
    const columnExists = await queryRunner.hasColumn(
      'products',
      'search_vector',
    );
    if (!columnExists) {
      await queryRunner.query(`
        ALTER TABLE products
        ADD COLUMN search_vector tsvector
        GENERATED ALWAYS AS (
          to_tsvector('english', title || ' ' || coalesce(description, ''))
        ) STORED
      `);
    }

    // Check if the index exists
    const indexExists = await queryRunner.query(`
      SELECT EXISTS (
        SELECT 1
        FROM pg_indexes
        WHERE schemaname = 'public'
        AND tablename = 'products'
        AND indexname = 'products_search_vector_idx'
      )
    `);
    if (!indexExists[0].exists) {
      await queryRunner.query(`
        CREATE INDEX products_search_vector_idx ON products USING GIN(search_vector)
      `);
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop the index if it exists
    await queryRunner.query(`
      DROP INDEX IF EXISTS products_search_vector_idx
    `);

    // Drop the search_vector column if it exists
    await queryRunner.query(`
      ALTER TABLE products DROP COLUMN IF EXISTS search_vector
    `);
  }
}
