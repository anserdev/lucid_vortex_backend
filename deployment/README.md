# 🚀 Lucid Backend VPS Deployment Guide

Complete guide to deploy your Node.js backend on Hostinger VPS for frontend development.

## 📋 **Prerequisites**

### **VPS Requirements**
- **OS**: Ubuntu 20.04+ or CentOS 8+
- **RAM**: Minimum 1GB (2GB recommended)
- **Storage**: Minimum 10GB
- **CPU**: 1 core minimum
- **Domain**: Your domain pointing to VPS IP

### **Before You Start**
1. ✅ Hostinger VPS access (SSH)
2. ✅ Domain name configured
3. ✅ MongoDB Atlas connection string
4. ✅ Local backend code ready

## 🛠️ **Step-by-Step Deployment**

### **Step 1: Connect to Your VPS**

```bash
# Connect via SSH
ssh root@your-vps-ip

# Create a non-root user (recommended)
adduser deploy
usermod -aG sudo deploy
su - deploy
```

### **Step 2: Upload Your Code**

**Option A: Using Git (Recommended)**
```bash
# Install Git
sudo apt update
sudo apt install git

# Clone your repository
git clone https://github.com/yourusername/lucid-backend.git
cd lucid-backend
```

**Option B: Using SCP/SFTP**
```bash
# From your local machine
scp -r ./lucid-backend deploy@your-vps-ip:~/
```

### **Step 3: Run Deployment Script**

```bash
# Make script executable
chmod +x deployment/deploy.sh

# Run deployment
./deployment/deploy.sh
```

The script will automatically:
- ✅ Install Node.js 18.x
- ✅ Install PM2 (Process Manager)
- ✅ Install Nginx (Web Server)
- ✅ Setup application directories
- ✅ Configure Nginx reverse proxy
- ✅ Setup PM2 process management
- ✅ Configure firewall
- ✅ Create monitoring scripts

### **Step 4: Configure Environment**

```bash
# Edit production environment file
nano /var/www/lucid-backend/.env
```

**Required Settings:**
```env
# MongoDB Atlas (Production)
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/lucid_app_prod

# JWT Secret (Generate a strong one!)
JWT_SECRET=your-super-secure-jwt-secret-key

# Your Domain
CORS_ORIGIN=https://your-frontend-domain.com

# Production Settings
NODE_ENV=production
PORT=3000
```

### **Step 5: Setup SSL Certificate**

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Get SSL certificate
sudo certbot --nginx -d your-domain.com -d www.your-domain.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

### **Step 6: Test Your Deployment**

```bash
# Check application status
pm2 status

# Check logs
pm2 logs lucid-backend

# Test API endpoints
curl https://your-domain.com/health
curl https://your-domain.com/api
```

## 🌐 **Your API Endpoints**

After deployment, your API will be available at:

| Endpoint | URL | Description |
|----------|-----|-------------|
| **API Base** | `https://your-domain.com` | Main API |
| **Health Check** | `https://your-domain.com/health` | Server status |
| **API Docs** | `https://your-domain.com/api-docs` | Swagger documentation |
| **Intuitions** | `https://your-domain.com/api/intuitions` | Intuition endpoints |
| **Auth** | `https://your-domain.com/api/auth` | Authentication |
| **Users** | `https://your-domain.com/api/users` | User management |

## 📱 **Frontend Integration**

### **API Base URL**
```javascript
const API_BASE_URL = 'https://your-domain.com';
```

### **Example API Calls**
```javascript
// Health check
fetch(`${API_BASE_URL}/health`)

// Create intuition
const formData = new FormData();
formData.append('image', imageFile);
formData.append('description', 'My intuition description');
formData.append('question', 'What does this reveal?');

fetch(`${API_BASE_URL}/api/intuitions`, {
  method: 'POST',
  body: formData
});

// Get active intuitions
fetch(`${API_BASE_URL}/api/intuitions/active`)
```

## 🔧 **Management Commands**

### **PM2 Process Management**
```bash
# Check status
pm2 status

# View logs
pm2 logs lucid-backend

# Restart application
pm2 restart lucid-backend

# Stop application
pm2 stop lucid-backend

# Start application
pm2 start lucid-backend
```

### **Nginx Management**
```bash
# Check status
sudo systemctl status nginx

# Restart Nginx
sudo systemctl restart nginx

# Test configuration
sudo nginx -t

# View logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

### **Monitoring Scripts**
```bash
# System monitoring
/var/www/lucid-backend/monitor.sh

# Maintenance tasks
/var/www/lucid-backend/maintenance.sh
```

## 📊 **Monitoring & Logs**

### **Application Logs**
```bash
# PM2 logs
pm2 logs lucid-backend

# Application logs
tail -f /var/www/lucid-backend/logs/combined.log
tail -f /var/www/lucid-backend/logs/error.log
```

### **System Monitoring**
```bash
# Disk usage
df -h

# Memory usage
free -h

# Process status
htop
```

## 🔒 **Security Checklist**

- ✅ **Firewall**: UFW enabled with SSH and Nginx allowed
- ✅ **SSL**: Let's Encrypt certificate installed
- ✅ **Non-root user**: Application runs as non-root user
- ✅ **Environment variables**: Sensitive data in .env file
- ✅ **Rate limiting**: Nginx rate limiting configured
- ✅ **Security headers**: Helmet.js enabled
- ✅ **File permissions**: Proper file permissions set

## 🚨 **Troubleshooting**

### **Application Won't Start**
```bash
# Check PM2 logs
pm2 logs lucid-backend

# Check environment file
cat /var/www/lucid-backend/.env

# Check Node.js version
node --version

# Check dependencies
cd /var/www/lucid-backend
npm list
```

### **Nginx Issues**
```bash
# Test configuration
sudo nginx -t

# Check Nginx logs
sudo tail -f /var/log/nginx/error.log

# Check Nginx status
sudo systemctl status nginx
```

### **SSL Certificate Issues**
```bash
# Check certificate status
sudo certbot certificates

# Renew certificate
sudo certbot renew

# Check Nginx SSL configuration
sudo nginx -t
```

### **Database Connection Issues**
```bash
# Test MongoDB connection
node -e "
const mongoose = require('mongoose');
require('dotenv').config();
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));
"
```

## 📈 **Performance Optimization**

### **PM2 Clustering**
```bash
# Scale to multiple instances
pm2 scale lucid-backend 4

# Monitor performance
pm2 monit
```

### **Nginx Optimization**
```bash
# Enable gzip compression (already configured)
# Enable caching for static files (already configured)
# Rate limiting (already configured)
```

## 🔄 **Updates & Maintenance**

### **Deploy Updates**
```bash
# Pull latest code
cd /var/www/lucid-backend
git pull origin main

# Install new dependencies
npm install --production

# Restart application
pm2 restart lucid-backend
```

### **Backup Strategy**
```bash
# Application backup
sudo cp -r /var/www/lucid-backend /var/backups/lucid-backend/backup-$(date +%Y%m%d)

# Database backup (MongoDB Atlas handles this)
# But you can export data if needed
```

## 📞 **Support**

### **Useful Commands for Debugging**
```bash
# Full system status
/var/www/lucid-backend/monitor.sh

# Quick health check
curl -I https://your-domain.com/health

# Check all services
sudo systemctl status nginx pm2-root
```

### **Log Locations**
- **Application**: `/var/www/lucid-backend/logs/`
- **Nginx**: `/var/log/nginx/`
- **System**: `/var/log/syslog`
- **PM2**: `pm2 logs`

## 🎉 **Success!**

Your backend is now deployed and ready for frontend development! 

**Next Steps:**
1. ✅ Share the API base URL with your frontend developer
2. ✅ Test all endpoints using the Swagger documentation
3. ✅ Monitor the application performance
4. ✅ Set up automated backups
5. ✅ Configure monitoring alerts

**API Documentation**: `https://your-domain.com/api-docs`

**Health Check**: `https://your-domain.com/health`

Your frontend developer can now integrate with your production API! 🚀 