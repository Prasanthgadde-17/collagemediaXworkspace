#!/usr/bin/env node

import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, 'data', 'prof_path_pro.db');
const db = new sqlite3.Database(dbPath);

console.log('🗄️ Initializing SQLite database...');

db.serialize(() => {
  // Create users table
  db.run(`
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
  db.run(`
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
  db.run(`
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
  db.run(`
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
  db.run(`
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
  db.run('CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)');
  db.run('CREATE INDEX IF NOT EXISTS idx_users_role ON users(role)');
  db.run('CREATE INDEX IF NOT EXISTS idx_experience_user_id ON user_experience(user_id)');
  db.run('CREATE INDEX IF NOT EXISTS idx_education_user_id ON user_education(user_id)');
  db.run('CREATE INDEX IF NOT EXISTS idx_certifications_user_id ON user_certifications(user_id)');
  db.run('CREATE INDEX IF NOT EXISTS idx_connections_user_id ON user_connections(user_id)');

  // Insert sample admin user
  db.run(`
    INSERT OR IGNORE INTO users (first_name, last_name, email, password_hash, role, is_verified, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `, ['Admin', 'User', 'admin@profpathpro.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.s5uOeG', 'admin', 1, 1]);

  console.log('✅ Database tables created successfully');
  console.log('✅ Sample admin user created');
  console.log('✅ Database setup complete!');
  
  db.close();
});
