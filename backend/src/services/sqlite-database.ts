import sqlite3 from 'sqlite3';
import { open, Database } from 'sqlite';
import { DatabaseService } from './database';
import { databaseConfig } from '../config/database';

export class SQLiteService implements DatabaseService {
  private db: Database | null = null;
  private isConnecting = false;

  async connect(): Promise<void> {
    if (this.db || this.isConnecting) {
      return;
    }

    this.isConnecting = true;
    
    try {
      this.db = await open({
        filename: databaseConfig.filename || './data/prof_path_pro.db',
        driver: sqlite3.Database
      });

      // Enable foreign keys
      await this.db.exec('PRAGMA foreign_keys = ON');
      
      // Create tables if they don't exist
      await this.createTables();
      
      console.log('✅ SQLite connected successfully');
    } catch (error) {
      console.error('❌ SQLite connection failed:', error);
      this.db = null;
      throw error;
    } finally {
      this.isConnecting = false;
    }
  }

  async disconnect(): Promise<void> {
    if (this.db) {
      await this.db.close();
      this.db = null;
      console.log('✅ SQLite disconnected');
    }
  }

  async query(text: string, params?: any[]): Promise<any> {
    if (!this.db) {
      throw new Error('Database not connected');
    }
    
    try {
      const result = await this.db.all(text, params || []);
      return { rows: result, rowCount: result.length };
    } catch (error) {
      console.error('SQLite query error:', error);
      throw error;
    }
  }

  async getClient(): Promise<any> {
    if (!this.db) {
      throw new Error('Database not connected');
    }
    return this.db;
  }

  isConnected(): boolean {
    return this.db !== null;
  }

  async healthCheck(): Promise<{ status: string; message: string }> {
    try {
      if (!this.db) {
        return { status: 'disconnected', message: 'Database not initialized' };
      }
      
      const result = await this.query('SELECT datetime("now") as current_time');
      return { 
        status: 'healthy', 
        message: `SQLite connected, current time: ${result.rows[0].current_time}` 
      };
    } catch (error) {
      return { 
        status: 'unhealthy', 
        message: `Database error: ${error instanceof Error ? error.message : 'Unknown error'}` 
      };
    }
  }

  private async createTables(): Promise<void> {
    if (!this.db) return;

    // Create users table
    await this.db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin', 'super_admin')),
        avatar TEXT,
        bio TEXT,
        location TEXT,
        website TEXT,
        company TEXT,
        job_title TEXT,
        skills TEXT DEFAULT '[]',
        is_verified INTEGER DEFAULT 0,
        is_active INTEGER DEFAULT 1,
        last_login_at TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create user_experience table
    await this.db.exec(`
      CREATE TABLE IF NOT EXISTS user_experience (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        company TEXT NOT NULL,
        location TEXT,
        description TEXT,
        start_date TEXT NOT NULL,
        end_date TEXT,
        is_current INTEGER DEFAULT 0,
        skills TEXT DEFAULT '[]',
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
      )
    `);

    // Create user_education table
    await this.db.exec(`
      CREATE TABLE IF NOT EXISTS user_education (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        degree TEXT NOT NULL,
        field TEXT NOT NULL,
        institution TEXT NOT NULL,
        location TEXT,
        description TEXT,
        start_date TEXT NOT NULL,
        end_date TEXT,
        gpa REAL,
        achievements TEXT DEFAULT '[]',
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
      )
    `);

    // Create user_certifications table
    await this.db.exec(`
      CREATE TABLE IF NOT EXISTS user_certifications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        name TEXT NOT NULL,
        issuer TEXT NOT NULL,
        issue_date TEXT NOT NULL,
        expiry_date TEXT,
        credential_id TEXT,
        url TEXT,
        description TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
      )
    `);

    // Create user_connections table
    await this.db.exec(`
      CREATE TABLE IF NOT EXISTS user_connections (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        connection_id INTEGER NOT NULL,
        status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
        message TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
        FOREIGN KEY (connection_id) REFERENCES users (id) ON DELETE CASCADE,
        UNIQUE(user_id, connection_id)
      )
    `);

    // Create indexes
    await this.db.exec('CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)');
    await this.db.exec('CREATE INDEX IF NOT EXISTS idx_users_role ON users(role)');
    await this.db.exec('CREATE INDEX IF NOT EXISTS idx_experience_user_id ON user_experience(user_id)');
    await this.db.exec('CREATE INDEX IF NOT EXISTS idx_education_user_id ON user_education(user_id)');
    await this.db.exec('CREATE INDEX IF NOT EXISTS idx_certifications_user_id ON user_certifications(user_id)');
    await this.db.exec('CREATE INDEX IF NOT EXISTS idx_connections_user_id ON user_connections(user_id)');

    // Insert sample admin user if not exists
    await this.db.run(`
      INSERT OR IGNORE INTO users (first_name, last_name, email, password_hash, role, is_verified, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, ['Admin', 'User', 'admin@profpathpro.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.s5uOeG', 'admin', 1, 1]);

    console.log('✅ SQLite tables created successfully');
  }
}
