#!/bin/bash

# Prof Path Pro Database Setup Script
# This script helps you set up PostgreSQL locally

echo "🚀 Setting up Prof Path Pro Database..."

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo "❌ PostgreSQL is not installed. Installing..."
    
    # Update package list
    sudo apt update
    
    # Install PostgreSQL
    sudo apt install -y postgresql postgresql-contrib
    
    echo "✅ PostgreSQL installed successfully"
else
    echo "✅ PostgreSQL is already installed"
fi

# Start PostgreSQL service
echo "🔄 Starting PostgreSQL service..."
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Check if service is running
if sudo systemctl is-active --quiet postgresql; then
    echo "✅ PostgreSQL service is running"
else
    echo "❌ Failed to start PostgreSQL service"
    exit 1
fi

# Create database and user
echo "🗄️ Setting up database and user..."

# Switch to postgres user to create database
sudo -u postgres psql << EOF
-- Create database
CREATE DATABASE prof_path_pro;

-- Create user
CREATE USER prof_path_pro_user WITH PASSWORD 'prof_path_pro_password';

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE prof_path_pro TO prof_path_pro_user;

-- Connect to the database
\c prof_path_pro

-- Grant schema privileges
GRANT ALL ON SCHEMA public TO prof_path_pro_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO prof_path_pro_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO prof_path_pro_user;

-- Exit
\q
EOF

if [ $? -eq 0 ]; then
    echo "✅ Database and user created successfully"
else
    echo "❌ Failed to create database or user"
    exit 1
fi

# Run the schema creation script
echo "📋 Creating database schema..."
PGPASSWORD=prof_path_pro_password psql -h localhost -U prof_path_pro_user -d prof_path_pro -f database-setup.sql

if [ $? -eq 0 ]; then
    echo "✅ Database schema created successfully"
else
    echo "❌ Failed to create database schema"
    exit 1
fi

# Create environment file
echo "📝 Creating environment file..."
cat > .env.local << EOF
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=prof_path_pro_user
DB_PASSWORD=prof_path_pro_password
DB_NAME=prof_path_pro

# Enable real database
USE_REAL_DATABASE=true

# Other configurations
NODE_ENV=development
PORT=3001
JWT_SECRET=your-super-secret-jwt-key-change-in-production
EOF

echo "✅ Environment file created (.env.local)"

echo ""
echo "🎉 Database setup completed successfully!"
echo ""
echo "📊 Database Details:"
echo "   Host: localhost"
echo "   Port: 5432"
echo "   Database: prof_path_pro"
echo "   Username: prof_path_pro_user"
echo "   Password: prof_path_pro_password"
echo ""
echo "🔧 Next Steps:"
echo "   1. Copy .env.local to .env (or set USE_REAL_DATABASE=true)"
echo "   2. Restart your backend server"
echo "   3. Test the database connection"
echo ""
echo "🧪 Test the connection:"
echo "   PGPASSWORD=prof_path_pro_password psql -h localhost -U prof_path_pro_user -d prof_path_pro -c 'SELECT NOW();'"
echo ""
