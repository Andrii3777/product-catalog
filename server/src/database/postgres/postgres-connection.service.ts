import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class PostgresConnectionService {
  private readonly logger = new Logger(PostgresConnectionService.name);

  constructor(private readonly dataSource: DataSource) {
    this.initializeConnection();
  }

  private async initializeConnection() {
    try {
      if (this.dataSource.isInitialized) {
        this.logger.log('🟢 Connected to PostgreSQL successfully!');
        this.logger.log('PostgreSQL connection is already established.');
        return;
      }

      await this.dataSource.initialize();
      this.logger.log('🟢 Connected to PostgreSQL successfully!');
    } catch (error) {
      this.logger.error(`🔴 Failed to connect to PostgreSQL: ${error.message}`);
    }
  }
}
