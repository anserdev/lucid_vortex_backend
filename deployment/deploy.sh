#!/bin/bash

# Lucid Backend Deployment Script
# Run this script on your Hostinger VPS

set -e  # Exit on any error

echo "🚀 Starting Lucid Backend Deployment..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
APP_NAME="lucid-backend"
APP_DIR="/var/www/lucid-backend"
BACKUP_DIR="/var/backups/lucid-backend"
LOG_DIR="$APP_DIR/logs"
UPLOAD_DIR="$APP_DIR/uploads"

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if running as root
if [[ $EUID -eq 0 ]]; then
   print_error "This script should not be run as root"
   exit 1
fi

# Update system packages
print_status "Updating system packages..."
sudo apt update && sudo apt upgrade -y

# Install Node.js and npm (if not already installed)
if ! command -v node &> /dev/null; then
    print_status "Installing Node.js..."
    curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
    sudo apt-get install -y nodejs
fi

# Install PM2 globally
if ! command -v pm2 &> /dev/null; then
    print_status "Installing PM2..."
    sudo npm install -g pm2
fi

# Install Nginx (if not already installed)
if ! command -v nginx &> /dev/null; then
    print_status "Installing Nginx..."
    sudo apt install -y nginx
fi

# Create application directory
print_status "Creating application directory..."
sudo mkdir -p $APP_DIR
sudo mkdir -p $BACKUP_DIR
sudo mkdir -p $LOG_DIR
sudo mkdir -p $UPLOAD_DIR

# Set proper permissions
sudo chown -R $USER:$USER $APP_DIR
sudo chown -R $USER:$USER $BACKUP_DIR

# Create backup of current version (if exists)
if [ -d "$APP_DIR/app.js" ]; then
    print_status "Creating backup of current version..."
    BACKUP_NAME="backup-$(date +%Y%m%d-%H%M%S)"
    sudo cp -r $APP_DIR $BACKUP_DIR/$BACKUP_NAME
    print_success "Backup created: $BACKUP_DIR/$BACKUP_NAME"
fi

# Copy application files
print_status "Copying application files..."
sudo cp -r . $APP_DIR/
sudo chown -R $USER:$USER $APP_DIR

# Install dependencies
print_status "Installing Node.js dependencies..."
cd $APP_DIR
npm install --production

# Create production environment file
if [ ! -f "$APP_DIR/.env" ]; then
    print_warning "Creating .env file from template..."
    cp deployment/env.production.example $APP_DIR/.env
    print_warning "Please edit $APP_DIR/.env with your production settings!"
fi

# Create logs directory and set permissions
sudo mkdir -p $LOG_DIR
sudo chown -R $USER:$USER $LOG_DIR

# Setup Nginx configuration
print_status "Setting up Nginx configuration..."
sudo cp deployment/nginx.conf /etc/nginx/sites-available/lucid-backend
sudo ln -sf /etc/nginx/sites-available/lucid-backend /etc/nginx/sites-enabled/

# Remove default nginx site
sudo rm -f /etc/nginx/sites-enabled/default

# Test Nginx configuration
print_status "Testing Nginx configuration..."
sudo nginx -t

# Start/Restart PM2 process
print_status "Starting application with PM2..."
cd $APP_DIR

# Stop existing process if running
pm2 stop $APP_NAME 2>/dev/null || true
pm2 delete $APP_NAME 2>/dev/null || true

# Start new process
pm2 start ecosystem.config.js --env production

# Save PM2 configuration
pm2 save

# Setup PM2 startup script
pm2 startup

print_success "PM2 startup script configured"

# Restart Nginx
print_status "Restarting Nginx..."
sudo systemctl restart nginx
sudo systemctl enable nginx

# Setup firewall (if ufw is available)
if command -v ufw &> /dev/null; then
    print_status "Configuring firewall..."
    sudo ufw allow ssh
    sudo ufw allow 'Nginx Full'
    sudo ufw --force enable
fi

# Setup SSL with Let's Encrypt (if domain is configured)
print_status "SSL Certificate Setup..."
print_warning "To setup SSL certificate, run:"
echo "sudo certbot --nginx -d your-domain.com -d www.your-domain.com"

# Create monitoring script
cat > $APP_DIR/monitor.sh << 'EOF'
#!/bin/bash
# Simple monitoring script
echo "=== Lucid Backend Status ==="
echo "PM2 Status:"
pm2 status
echo ""
echo "Nginx Status:"
sudo systemctl status nginx --no-pager -l
echo ""
echo "Disk Usage:"
df -h
echo ""
echo "Memory Usage:"
free -h
echo ""
echo "Recent Logs:"
tail -n 20 /var/www/lucid-backend/logs/combined.log
EOF

chmod +x $APP_DIR/monitor.sh

# Create maintenance script
cat > $APP_DIR/maintenance.sh << 'EOF'
#!/bin/bash
# Maintenance script
echo "=== Lucid Backend Maintenance ==="
echo "1. Restarting PM2 processes..."
pm2 restart lucid-backend
echo "2. Restarting Nginx..."
sudo systemctl restart nginx
echo "3. Checking logs..."
tail -n 10 /var/www/lucid-backend/logs/error.log
echo "Maintenance completed!"
EOF

chmod +x $APP_DIR/maintenance.sh

# Final status check
print_status "Performing final status check..."
sleep 5

if pm2 list | grep -q "lucid-backend.*online"; then
    print_success "✅ Application is running successfully!"
else
    print_error "❌ Application failed to start. Check logs:"
    pm2 logs lucid-backend --lines 20
    exit 1
fi

# Display useful information
echo ""
print_success "🎉 Deployment completed successfully!"
echo ""
echo "📋 Useful Commands:"
echo "  PM2 Status:     pm2 status"
echo "  PM2 Logs:       pm2 logs lucid-backend"
echo "  Restart App:    pm2 restart lucid-backend"
echo "  Monitor:        $APP_DIR/monitor.sh"
echo "  Maintenance:    $APP_DIR/maintenance.sh"
echo ""
echo "🌐 Your API is now available at:"
echo "  HTTP:  http://your-domain.com"
echo "  HTTPS: https://your-domain.com (after SSL setup)"
echo "  API Docs: https://your-domain.com/api-docs"
echo "  Health Check: https://your-domain.com/health"
echo ""
print_warning "⚠️  Don't forget to:"
echo "  1. Edit $APP_DIR/.env with your production settings"
echo "  2. Setup SSL certificate with Let's Encrypt"
echo "  3. Update your domain DNS settings"
echo "  4. Test all API endpoints"
echo ""
print_success "🚀 Your backend is ready for frontend development!" 