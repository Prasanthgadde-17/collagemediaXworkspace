# 🚀 Production Deployment Guide

This guide will help you deploy your Prof Path Pro backend to production with proper security, scalability, and monitoring.

## 📋 Prerequisites

- **Server**: Ubuntu 20.04+ or CentOS 8+
- **Domain**: Configured with SSL certificate
- **Database**: PostgreSQL 13+ or MySQL 8+
- **Redis**: For caching and sessions
- **Docker**: For containerized deployment (optional)

## 🔧 Step 1: Server Setup

### Update System
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y curl wget git build-essential
```

### Install Node.js 18+
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

### Install PostgreSQL
```bash
sudo apt install -y postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

### Install Redis
```bash
sudo apt install -y redis-server
sudo systemctl start redis-server
sudo systemctl enable redis-server
```

### Install Nginx
```bash
sudo apt install -y nginx
sudo systemctl start nginx
sudo systemctl enable nginx
```

## 🗄️ Step 2: Database Setup

### Create Database User
```bash
sudo -u postgres psql
CREATE DATABASE prof_path_pro;
CREATE USER prof_path_pro_user WITH ENCRYPTED PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE prof_path_pro TO prof_path_pro_user;
\q
```

### Configure PostgreSQL
```bash
sudo nano /etc/postgresql/*/main/postgresql.conf
# Add/modify:
max_connections = 100
shared_buffers = 256MB
effective_cache_size = 1GB
```

## 🔐 Step 3: Security Configuration

### Create Application User
```bash
sudo useradd -r -s /bin/false nodejs
sudo mkdir -p /opt/prof-path-pro
sudo chown nodejs:nodejs /opt/prof-path-pro
```

### Configure Firewall
```bash
sudo ufw allow ssh
sudo ufw allow 80
sudo ufw allow 443
sudo ufw allow 3001
sudo ufw enable
```

### SSL Certificate (Let's Encrypt)
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com
```

## 📦 Step 4: Application Deployment

### Clone Repository
```bash
cd /opt
sudo git clone https://github.com/yourusername/prof-path-pro.git
sudo chown -R nodejs:nodejs prof-path-pro
```

### Install Dependencies
```bash
cd prof-path-pro/server
sudo -u nodejs npm ci --only=production
```

### Environment Configuration
```bash
sudo -u nodejs cp env.production.example .env.production
sudo -u nodejs nano .env.production
# Configure all environment variables
```

### Build Application
```bash
sudo -u nodejs npm run build
```

## 🚀 Step 5: Service Configuration

### Create Systemd Service
```bash
sudo nano /etc/systemd/system/prof-path-pro-backend.service
```

Add the following content:
```ini
[Unit]
Description=Prof Path Pro Backend API
After=network.target postgresql.service redis.service

[Service]
Type=simple
User=nodejs
WorkingDirectory=/opt/prof-path-pro/server
ExecStart=/usr/bin/node dist/index.js
Restart=always
RestartSec=10
Environment=NODE_ENV=production
Environment=PORT=3001

[Install]
WantedBy=multi-user.target
```

### Start Service
```bash
sudo systemctl daemon-reload
sudo systemctl enable prof-path-pro-backend
sudo systemctl start prof-path-pro-backend
sudo systemctl status prof-path-pro-backend
```

## 🌐 Step 6: Nginx Configuration

### Create Nginx Config
```bash
sudo nano /etc/nginx/sites-available/prof-path-pro
```

Add the following content:
```nginx
server {
    listen 80;
    server_name yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
    add_header Content-Security-Policy "default-src 'self' http: https: data: blob: 'unsafe-inline'" always;

    # API Proxy
    location /api/ {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 86400;
    }

    # Frontend (if serving from same server)
    location / {
        root /var/www/prof-path-pro-frontend;
        try_files $uri $uri/ /index.html;
        
        # Cache static assets
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }
}
```

### Enable Site
```bash
sudo ln -s /etc/nginx/sites-available/prof-path-pro /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## 📊 Step 7: Monitoring & Logging

### Install PM2 (Alternative to systemd)
```bash
sudo npm install -g pm2
pm2 start dist/index.js --name "prof-path-pro-backend"
pm2 startup
pm2 save
```

### Log Rotation
```bash
sudo nano /etc/logrotate.d/prof-path-pro
```

Add:
```
/opt/prof-path-pro/server/logs/*.log {
    daily
    missingok
    rotate 52
    compress
    delaycompress
    notifempty
    create 644 nodejs nodejs
    postrotate
        systemctl reload prof-path-pro-backend
    endscript
}
```

### Health Monitoring
```bash
# Create health check script
sudo nano /usr/local/bin/health-check.sh
```

Add:
```bash
#!/bin/bash
if ! curl -f http://localhost:3001/api/health > /dev/null 2>&1; then
    echo "Service is down, restarting..."
    systemctl restart prof-path-pro-backend
    # Send notification (email, Slack, etc.)
fi
```

```bash
sudo chmod +x /usr/local/bin/health-check.sh
# Add to crontab: */5 * * * * /usr/local/bin/health-check.sh
```

## 🔄 Step 8: CI/CD Pipeline

### GitHub Actions Example
Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Deploy to server
        uses: appleboy/ssh-action@v0.1.5
        with:
          host: ${{ secrets.HOST }}
          username: ${{ secrets.USERNAME }}
          key: ${{ secrets.KEY }}
          script: |
            cd /opt/prof-path-pro/server
            git pull origin main
            npm ci --only=production
            npm run build
            systemctl restart prof-path-pro-backend
```

## 🚀 Step 9: Docker Deployment (Alternative)

### Build and Run
```bash
# Build image
docker build -t prof-path-pro-backend .

# Run with docker-compose
docker-compose up -d

# Or run standalone
docker run -d \
  --name prof-path-pro-backend \
  -p 3001:3001 \
  --env-file .env.production \
  prof-path-pro-backend
```

## 📈 Step 10: Performance Optimization

### Database Optimization
```sql
-- Create indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_posts_created_at ON posts(created_at);
CREATE INDEX idx_jobs_company ON jobs(company);

-- Analyze tables
ANALYZE users;
ANALYZE posts;
ANALYZE jobs;
```

### Application Optimization
```bash
# Enable compression
sudo nano /etc/nginx/nginx.conf
# Add: gzip on; gzip_types text/plain text/css application/json application/javascript;

# Enable caching
sudo nano /etc/nginx/sites-available/prof-path-pro
# Add cache headers for API responses
```

## 🔍 Step 11: Testing Production

### Health Check
```bash
curl -f https://yourdomain.com/api/health
```

### Load Testing
```bash
# Install Apache Bench
sudo apt install -y apache2-utils

# Test API endpoints
ab -n 1000 -c 10 https://yourdomain.com/api/health
ab -n 1000 -c 10 https://yourdomain.com/api/jobs
```

### Security Testing
```bash
# Install security scanner
sudo npm install -g auditjs

# Run security audit
auditjs ossi
```

## 📋 Maintenance

### Regular Updates
```bash
# Update system packages
sudo apt update && sudo apt upgrade -y

# Update Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Update application
cd /opt/prof-path-pro/server
git pull origin main
npm ci --only=production
npm run build
systemctl restart prof-path-pro-backend
```

### Backup Strategy
```bash
# Database backup
sudo -u postgres pg_dump prof_path_pro > backup_$(date +%Y%m%d_%H%M%S).sql

# Application backup
sudo tar -czf app_backup_$(date +%Y%m%d_%H%M%S).tar.gz /opt/prof-path-pro
```

## 🆘 Troubleshooting

### Common Issues
1. **Service won't start**: Check logs with `journalctl -u prof-path-pro-backend -f`
2. **Database connection failed**: Verify PostgreSQL is running and credentials are correct
3. **Permission denied**: Check file ownership and permissions
4. **Port already in use**: Check if another service is using port 3001

### Useful Commands
```bash
# Check service status
sudo systemctl status prof-path-pro-backend

# View logs
sudo journalctl -u prof-path-pro-backend -f

# Check port usage
sudo netstat -tlnp | grep :3001

# Check disk space
df -h

# Check memory usage
free -h
```

## 🎯 Next Steps

1. **Set up monitoring** (Prometheus, Grafana)
2. **Implement logging** (ELK Stack, Winston)
3. **Add metrics** (Application performance monitoring)
4. **Set up alerts** (Email, Slack notifications)
5. **Implement backup automation**
6. **Add CDN** for static assets
7. **Set up load balancing** for multiple instances

---

**Congratulations! 🎉** Your Prof Path Pro backend is now running in production with enterprise-grade security and scalability.
