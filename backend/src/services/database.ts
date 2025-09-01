import { Pool, PoolClient } from 'pg';
import { databaseConfig } from '../config/database';
import { SQLiteService } from './sqlite-database';

export interface DatabaseService {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  query(text: string, params?: any[]): Promise<any>;
  getClient(): Promise<PoolClient>;
  isConnected(): boolean;
  healthCheck(): Promise<{ status: string; message: string }>;
}

export class PostgreSQLService implements DatabaseService {
  private pool: Pool | null = null;
  private isConnecting = false;

  async connect(): Promise<void> {
    if (this.pool || this.isConnecting) {
      return;
    }

    this.isConnecting = true;
    
    try {
      this.pool = new Pool({
        host: databaseConfig.host,
        port: databaseConfig.port,
        user: databaseConfig.username,
        password: databaseConfig.password,
        database: databaseConfig.database,
        ssl: databaseConfig.ssl,
        max: databaseConfig.connectionLimit,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 2000,
      });

      // Test the connection
      const client = await this.pool.connect();
      await client.query('SELECT NOW()');
      client.release();
      
      console.log('✅ PostgreSQL connected successfully');
    } catch (error) {
      console.error('❌ PostgreSQL connection failed:', error);
      this.pool = null;
      throw error;
    } finally {
      this.isConnecting = false;
    }
  }

  async disconnect(): Promise<void> {
    if (this.pool) {
      await this.pool.end();
      this.pool = null;
      console.log('✅ PostgreSQL disconnected');
    }
  }

  async query(text: string, params?: any[]): Promise<any> {
    if (!this.pool) {
      throw new Error('Database not connected');
    }
    
    const client = await this.pool.connect();
    try {
      const result = await client.query(text, params);
      return result;
    } finally {
      client.release();
    }
  }

  async getClient(): Promise<PoolClient> {
    if (!this.pool) {
      throw new Error('Database not connected');
    }
    return this.pool.connect();
  }

  isConnected(): boolean {
    return this.pool !== null;
  }

  async healthCheck(): Promise<{ status: string; message: string }> {
    try {
      if (!this.pool) {
        return { status: 'disconnected', message: 'Database pool not initialized' };
      }
      
      const result = await this.query('SELECT NOW() as current_time');
      return { 
        status: 'healthy', 
        message: `Database connected, current time: ${result.rows[0].current_time}` 
      };
    } catch (error) {
      return { 
        status: 'unhealthy', 
        message: `Database error: ${error instanceof Error ? error.message : 'Unknown error'}` 
      };
    }
  }
}

export class MockDatabaseService implements DatabaseService {
  async connect(): Promise<void> {
    console.log('✅ Mock database service initialized');
  }

  async disconnect(): Promise<void> {
    console.log('✅ Mock database service disconnected');
  }

  async query(text: string, params?: any[]): Promise<any> {
    console.log(`🔍 Mock query: ${text}`, params);
    return { rows: [], rowCount: 0 };
  }

  async getClient(): Promise<PoolClient> {
    throw new Error('Mock database service does not support client connections');
  }

  isConnected(): boolean {
    return true;
  }

  async healthCheck(): Promise<{ status: string; message: string }> {
    return { 
      status: 'healthy', 
      message: 'Mock database service is running' 
    };
  }
}

// Factory function to create the appropriate database service
export function createDatabaseService(): DatabaseService {
  const useRealDatabase = process.env.USE_REAL_DATABASE === 'true' || 
                          process.env.NODE_ENV === 'production';
  
  if (useRealDatabase) {
    if (process.env.DB_TYPE === 'postgresql') {
      return new PostgreSQLService();
    } else {
      // Default to SQLite for easy development
      return new SQLiteService();
    }
  } else {
    return new MockDatabaseService();
  }
}

// Global database service instance
export const databaseService = createDatabaseService();
