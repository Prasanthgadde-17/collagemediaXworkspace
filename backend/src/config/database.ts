// Database configuration for production deployment
// Supports PostgreSQL, MySQL, MongoDB, and SQLite

export interface DatabaseConfig {
  type: 'postgresql' | 'mysql' | 'mongodb' | 'sqlite';
  host?: string;
  port?: number;
  username?: string;
  password?: string;
  database: string;
  ssl?: boolean;
  connectionLimit?: number;
  // SQLite specific
  filename?: string;
}

export const databaseConfig: DatabaseConfig = {
  type: 'sqlite', // Using SQLite for easy setup without sudo
  database: 'prof_path_pro.db',
  filename: './prof_path_pro.db'
};

// Environment-specific configurations
export const getDatabaseConfig = () => {
  if (process.env.USE_REAL_DATABASE === 'true') {
    if (process.env.DB_TYPE === 'postgresql') {
      return {
        type: 'postgresql' as const,
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '5432'),
        username: process.env.DB_USERNAME || 'postgres',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'prof_path_pro',
        ssl: process.env.NODE_ENV === 'production',
        connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT || '10')
      };
    } else if (process.env.DB_TYPE === 'sqlite') {
      return {
        type: 'sqlite' as const,
        database: process.env.DB_NAME || 'prof_path_pro.db',
        filename: process.env.DB_FILENAME || './prof_path_pro.db'
      };
    }
  }
  
  // Default to SQLite for easy development
  return {
    type: 'sqlite' as const,
    database: 'prof_path_pro.db',
    filename: './prof_path_pro.db'
  };
};

// Database connection string helpers
export const getConnectionString = () => {
  const config = getDatabaseConfig();
  
  switch (config.type) {
    case 'postgresql':
      return `postgresql://${config.username}:${config.password}@${config.host}:${config.port}/${config.database}${config.ssl ? '?sslmode=require' : ''}`;
    
    case 'mysql':
      return `mysql://${config.username}:${config.password}@${config.host}:${config.port}/${config.database}`;
    
    case 'mongodb':
      return `mongodb://${config.username}:${config.password}@${config.host}:${config.port}/${config.database}`;
    
    case 'sqlite':
      return `sqlite:${config.filename}`;
    
    default:
      throw new Error(`Unsupported database type: ${config.type}`);
  }
};

// Database health check
export const checkDatabaseHealth = async () => {
  try {
    // This would be implemented based on your chosen database
    // For now, return a mock response
    return {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      database: databaseConfig.type,
      connection: 'established'
    };
  } catch (error) {
    return {
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      database: databaseConfig.type,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
};
