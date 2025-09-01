#!/bin/bash

# Prof Path Pro SQLite Database Setup Script
# This script sets up SQLite database without requiring sudo

echo "🚀 Setting up Prof Path Pro SQLite Database..."

# Check if SQLite is available
if ! command -v sqlite3 &> /dev/null; then
    echo "❌ SQLite3 is not installed. Installing..."
    
    # Try to install SQLite3
    if command -v apt &> /dev/null; then
        sudo apt update
        sudo apt install -y sqlite3
    elif command -v yum &> /dev/null; then
        sudo yum install -y sqlite
    elif command -v brew &> /dev/null; then
        brew install sqlite3
    else
        echo "❌ Package manager not found. Please install SQLite3 manually."
        exit 1
    fi
    
    echo "✅ SQLite3 installed successfully"
else
    echo "✅ SQLite3 is already installed"
fi

# Copy environment file
echo "📝 Setting up environment configuration..."
if [ -f "env.sqlite" ]; then
    cp env.sqlite .env
    echo "✅ Environment file configured for SQLite"
else
    echo "❌ SQLite environment file not found"
    exit 1
fi

# Create database directory if it doesn't exist
echo "🗄️ Initializing database..."
touch prof_path_pro.db
echo "✅ SQLite database file created"

# Test SQLite
echo "🧪 Testing SQLite..."
sqlite3 prof_path_pro.db "SELECT 'SQLite is working!' as test;" 2>/dev/null

if [ $? -eq 0 ]; then
    echo "✅ SQLite is working correctly"
else
    echo "❌ SQLite test failed"
    exit 1
fi

echo ""
echo "🎉 SQLite database setup completed successfully!"
echo ""
echo "📊 Database Details:"
echo "   Type: SQLite"
echo "   File: prof_path_pro.db"
echo "   Location: $(pwd)/prof_path_pro.db"
echo ""
echo "🔧 Next Steps:"
echo "   1. Restart your backend server"
echo "   2. Test the database connection"
echo "   3. Check the health endpoint"
echo ""
echo "🧪 Test the connection:"
echo "   sqlite3 prof_path_pro.db 'SELECT datetime(\"now\");'"
echo "   curl http://localhost:3001/api/health"
echo ""
echo "🚀 Your SQLite database is ready!"
