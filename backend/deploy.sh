#!/bin/bash

# Production Deployment Script for Prof Path Pro Backend
# Usage: ./deploy.sh [production|staging]

set -e

ENVIRONMENT=${1:-production}
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
DEPLOY_DIR="/opt/prof-path-pro"
SERVICE_NAME="prof-path-pro-backend"

echo "🚀 Starting deployment to $ENVIRONMENT environment..."

# Check if running as root
if [ "$EUID" -ne 0 ]; then
    echo "❌ Please run as root or with sudo"
    exit 1
fi

# Create deployment directory if it doesn't exist
if [ ! -d "$DEPLOY_DIR" ]; then
    echo "📁 Creating deployment directory..."
    mkdir -p "$DEPLOY_DIR"
fi

# Backup current deployment
if [ -d "$DEPLOY_DIR/current" ]; then
    echo "💾 Creating backup..."
    cp -r "$DEPLOY_DIR/current" "$DEPLOY_DIR/backup_$TIMESTAMP"
fi

# Stop current service
echo "🛑 Stopping current service..."
systemctl stop $SERVICE_NAME || true

# Build and deploy
echo "🔨 Building application..."
npm run build

echo "📦 Installing production dependencies..."
npm ci --only=production

echo "📋 Copying files to deployment directory..."
cp -r dist/* "$DEPLOY_DIR/current/"
cp package*.json "$DEPLOY_DIR/current/"
cp .env.production "$DEPLOY_DIR/current/.env"

# Set proper permissions
echo "🔐 Setting permissions..."
chown -R nodejs:nodejs "$DEPLOY_DIR/current"
chmod -R 755 "$DEPLOY_DIR/current"

# Create systemd service file
echo "⚙️ Creating systemd service..."
cat > /etc/systemd/system/$SERVICE_NAME.service << EOF
[Unit]
Description=Prof Path Pro Backend API
After=network.target postgresql.service redis.service

[Service]
Type=simple
User=nodejs
WorkingDirectory=$DEPLOY_DIR/current
ExecStart=/usr/bin/node dist/index.js
Restart=always
RestartSec=10
Environment=NODE_ENV=production
Environment=PORT=3001

[Install]
WantedBy=multi-user.target
EOF

# Reload systemd and start service
echo "🔄 Reloading systemd..."
systemctl daemon-reload

echo "🚀 Starting service..."
systemctl enable $SERVICE_NAME
systemctl start $SERVICE_NAME

# Wait for service to be ready
echo "⏳ Waiting for service to be ready..."
sleep 10

# Health check
echo "🏥 Performing health check..."
if curl -f http://localhost:3001/api/health > /dev/null 2>&1; then
    echo "✅ Service is healthy!"
else
    echo "❌ Service health check failed!"
    echo "📋 Service logs:"
    journalctl -u $SERVICE_NAME -n 20 --no-pager
    exit 1
fi

# Cleanup old backups (keep last 5)
echo "🧹 Cleaning up old backups..."
cd "$DEPLOY_DIR"
ls -t backup_* | tail -n +6 | xargs -r rm -rf

echo "🎉 Deployment completed successfully!"
echo "📊 Service status:"
systemctl status $SERVICE_NAME --no-pager

echo "🌐 Service is running at: http://localhost:3001"
echo "📋 Logs: journalctl -u $SERVICE_NAME -f"
