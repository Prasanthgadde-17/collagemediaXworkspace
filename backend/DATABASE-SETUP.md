# 🗄️ Database Setup Guide for Prof Path Pro

## 🎯 **Overview**

Your Prof Path Pro project has a **production-ready database architecture** with PostgreSQL. This guide will help you set up the database locally and switch from mock data to real database calls.

## 🏗️ **Architecture**

- **Primary Database**: PostgreSQL 15 (Production-ready)
- **Cache Layer**: Redis 7 (For sessions and caching)
- **Current State**: Using mock data for development
- **Target State**: Real PostgreSQL database with full CRUD operations

## 🚀 **Quick Setup (Recommended)**

### **Option 1: Automated Setup Script**

```bash
# Make the script executable and run it
chmod +x setup-database.sh
./setup-database.sh
```

This script will:
- ✅ Install PostgreSQL if not present
- ✅ Start PostgreSQL service
- ✅ Create database and user
- ✅ Run schema creation scripts
- ✅ Create environment configuration

### **Option 2: Manual Setup**

#### **Step 1: Install PostgreSQL**

```bash
# Update package list
sudo apt update

# Install PostgreSQL
sudo apt install -y postgresql postgresql-contrib

# Start and enable service
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

#### **Step 2: Create Database and User**

```bash
# Switch to postgres user
sudo -u postgres psql

# In PostgreSQL prompt, run:
CREATE DATABASE prof_path_pro;
CREATE USER prof_path_pro_user WITH PASSWORD 'prof_path_pro_password';
GRANT ALL PRIVILEGES ON DATABASE prof_path_pro TO prof_path_pro_user;
\c prof_path_pro
GRANT ALL ON SCHEMA public TO prof_path_pro_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO prof_path_pro_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO prof_path_pro_user;
\q
```

#### **Step 3: Create Database Schema**

```bash
# Run the schema creation script
PGPASSWORD=prof_path_pro_password psql -h localhost -U prof_path_pro_user -d prof_path_pro -f database-setup.sql
```

#### **Step 4: Configure Environment**

Create a `.env` file in your backend directory:

```bash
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
```

## 🔧 **Database Schema**

Your database includes these tables:

### **Users Table**
- User profiles with authentication
- Role-based access control (user, admin, super_admin)
- Skills, location, company information
- Verification and activity status

### **Experience Table**
- Work history and job details
- Skills used in each role
- Company and location information

### **Education Table**
- Academic background
- Degrees, institutions, achievements
- GPA and graduation dates

### **Certifications Table**
- Professional certifications
- Issuing organizations
- Expiry dates and credential IDs

### **Connections Table**
- Professional networking
- Connection status (pending, accepted, declined)
- Messaging system

## 🧪 **Testing the Setup**

### **1. Test Database Connection**

```bash
# Test PostgreSQL connection
PGPASSWORD=prof_path_pro_password psql -h localhost -U prof_path_pro_user -d prof_path_pro -c 'SELECT NOW();'

# Test from your application
curl http://localhost:3001/api/health
```

### **2. Verify Database Status**

The health endpoint will now show:
```json
{
  "status": "ok",
  "database": {
    "status": "healthy",
    "message": "Database connected, current time: 2024-01-01T12:00:00Z"
  }
}
```

### **3. Test User Creation**

```bash
# Test signup endpoint
curl -X POST "http://localhost:3001/api/auth/signup" \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Test",
    "lastName": "User",
    "email": "test@example.com",
    "password": "password123",
    "confirmPassword": "password123"
  }'
```

## 🔄 **Switching Between Mock and Real Database**

### **Use Mock Data (Development)**
```bash
# Set in .env file
USE_REAL_DATABASE=false
```

### **Use Real Database (Production)**
```bash
# Set in .env file
USE_REAL_DATABASE=true
```

## 🐳 **Docker Setup (Alternative)**

If you prefer Docker:

```bash
# Install Docker Compose
sudo apt install -y docker-compose

# Start database services
docker-compose up -d postgres redis

# Check status
docker-compose ps
```

## 🚨 **Troubleshooting**

### **Common Issues**

1. **Permission Denied**
   ```bash
   # Add user to docker group
   sudo usermod -aG docker $USER
   # Log out and back in
   ```

2. **Port Already in Use**
   ```bash
   # Check what's using port 5432
   sudo netstat -tlnp | grep :5432
   # Stop conflicting service
   sudo systemctl stop postgresql
   ```

3. **Connection Refused**
   ```bash
   # Check PostgreSQL status
   sudo systemctl status postgresql
   # Start service if stopped
   sudo systemctl start postgresql
   ```

4. **Authentication Failed**
   ```bash
   # Check pg_hba.conf
   sudo nano /etc/postgresql/*/main/pg_hba.conf
   # Ensure local connections are allowed
   ```

### **Reset Database**

```bash
# Drop and recreate database
sudo -u postgres psql -c "DROP DATABASE IF EXISTS prof_path_pro;"
sudo -u postgres psql -c "CREATE DATABASE prof_path_pro;"

# Re-run schema creation
PGPASSWORD=prof_path_pro_password psql -h localhost -U prof_path_pro_user -d prof_path_pro -f database-setup.sql
```

## 📊 **Performance Optimization**

### **Indexes**
Your schema includes optimized indexes:
- **GIN indexes** for array fields (skills)
- **B-tree indexes** for common queries
- **Composite indexes** for complex queries

### **Connection Pooling**
- **Max connections**: 10 (configurable)
- **Idle timeout**: 30 seconds
- **Connection timeout**: 2 seconds

## 🔒 **Security Features**

- **Password hashing** with bcrypt
- **JWT authentication** with configurable secrets
- **Role-based access control**
- **SQL injection protection** with parameterized queries
- **Connection encryption** in production

## 🚀 **Next Steps**

After setting up the database:

1. **Restart your backend server**
2. **Test all API endpoints**
3. **Verify data persistence**
4. **Set up database backups**
5. **Configure monitoring**

## 📚 **Additional Resources**

- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Node.js PostgreSQL](https://node-postgres.com/)
- [Database Design Best Practices](https://www.postgresql.org/docs/current/ddl.html)

---

**🎉 Your database is now production-ready!** 

Switch from mock data to real PostgreSQL and enjoy the full power of a professional database system.
