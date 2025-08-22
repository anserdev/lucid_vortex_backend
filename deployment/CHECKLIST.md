# ✅ VPS Deployment Checklist

Complete checklist for deploying your Lucid Backend to Hostinger VPS.

## 🏗️ **Pre-Deployment Checklist**

### **VPS Setup**
- [ ] **VPS Access**: SSH access to Hostinger VPS
- [ ] **Domain**: Domain name pointing to VPS IP
- [ ] **MongoDB Atlas**: Production database connection string
- [ ] **Code Ready**: Local backend code tested and working

### **VPS Requirements**
- [ ] **OS**: Ubuntu 20.04+ or CentOS 8+
- [ ] **RAM**: Minimum 1GB (2GB recommended)
- [ ] **Storage**: Minimum 10GB available
- [ ] **CPU**: 1 core minimum
- [ ] **Network**: Stable internet connection

## 🚀 **Deployment Steps**

### **Step 1: VPS Connection**
- [ ] Connect to VPS via SSH: `ssh root@your-vps-ip`
- [ ] Create non-root user: `adduser deploy`
- [ ] Add user to sudo: `usermod -aG sudo deploy`
- [ ] Switch to user: `su - deploy`

### **Step 2: Code Upload**
- [ ] **Option A**: Clone from Git repository
  ```bash
  git clone https://github.com/yourusername/lucid-backend.git
  cd lucid-backend
  ```
- [ ] **Option B**: Upload via SCP/SFTP
  ```bash
  scp -r ./lucid-backend deploy@your-vps-ip:~/
  ```

### **Step 3: Run Deployment Script**
- [ ] Make script executable: `chmod +x deployment/deploy.sh`
- [ ] Run deployment: `./deployment/deploy.sh`
- [ ] Verify all installations completed successfully

### **Step 4: Environment Configuration**
- [ ] Edit production environment file: `nano /var/www/lucid-backend/.env`
- [ ] Update MongoDB Atlas connection string
- [ ] Generate and set secure JWT secret
- [ ] Set CORS origin to your frontend domain
- [ ] Verify all environment variables are set

### **Step 5: SSL Certificate Setup**
- [ ] Install Certbot: `sudo apt install certbot python3-certbot-nginx`
- [ ] Get SSL certificate: `sudo certbot --nginx -d your-domain.com`
- [ ] Test SSL certificate: `sudo certbot certificates`
- [ ] Setup auto-renewal: Add to crontab

### **Step 6: Testing & Verification**
- [ ] Check PM2 status: `pm2 status`
- [ ] Check Nginx status: `sudo systemctl status nginx`
- [ ] Test health endpoint: `curl https://your-domain.com/health`
- [ ] Test API endpoint: `curl https://your-domain.com/api`
- [ ] Test API docs: Visit `https://your-domain.com/api-docs`

## 🔧 **Post-Deployment Configuration**

### **Security Setup**
- [ ] **Firewall**: UFW enabled with SSH and Nginx allowed
- [ ] **SSL**: Let's Encrypt certificate installed and working
- [ ] **File Permissions**: Proper permissions set for all files
- [ ] **Environment Variables**: Sensitive data in .env file
- [ ] **Rate Limiting**: Nginx rate limiting configured

### **Monitoring Setup**
- [ ] **PM2 Monitoring**: `pm2 monit` working
- [ ] **Log Monitoring**: Log files accessible and rotating
- [ ] **Health Checks**: Automated health check monitoring
- [ ] **Backup Strategy**: Automated backups configured

### **Performance Optimization**
- [ ] **PM2 Clustering**: Multiple instances running
- [ ] **Nginx Optimization**: Gzip compression enabled
- [ ] **Static File Caching**: Uploads directory cached
- [ ] **Database Optimization**: MongoDB Atlas optimized

## 📱 **Frontend Integration**

### **API Testing**
- [ ] **Health Check**: `https://your-domain.com/health` returns OK
- [ ] **API Documentation**: `https://your-domain.com/api-docs` accessible
- [ ] **CORS**: Frontend can make requests to API
- [ ] **File Upload**: Image uploads working correctly
- [ ] **Authentication**: JWT tokens working (when enabled)

### **Endpoint Testing**
- [ ] **Create Intuition**: POST `/api/intuitions` working
- [ ] **Get Intuitions**: GET `/api/intuitions/my` working
- [ ] **Active Intuitions**: GET `/api/intuitions/active` working
- [ ] **Add Response**: POST `/api/intuitions/:id/responses` working
- [ ] **Get Stats**: GET `/api/intuitions/stats` working
- [ ] **Delete Intuition**: DELETE `/api/intuitions/:id` working

## 🔍 **Troubleshooting Checklist**

### **Common Issues**
- [ ] **Port 3000**: Application listening on correct port
- [ ] **MongoDB Connection**: Database connection successful
- [ ] **File Permissions**: Uploads directory writable
- [ ] **Nginx Configuration**: Reverse proxy working correctly
- [ ] **SSL Certificate**: HTTPS working without errors
- [ ] **PM2 Process**: Application running and restarting properly

### **Log Checking**
- [ ] **PM2 Logs**: `pm2 logs lucid-backend` showing no errors
- [ ] **Nginx Logs**: `/var/log/nginx/error.log` clean
- [ ] **Application Logs**: `/var/www/lucid-backend/logs/` accessible
- [ ] **System Logs**: No critical errors in system logs

## 📊 **Performance Monitoring**

### **Resource Usage**
- [ ] **CPU Usage**: Below 80% under normal load
- [ ] **Memory Usage**: Below 80% of available RAM
- [ ] **Disk Usage**: Below 80% of available space
- [ ] **Network**: Stable connection with good bandwidth

### **Response Times**
- [ ] **Health Check**: < 100ms response time
- [ ] **API Endpoints**: < 500ms average response time
- [ ] **File Uploads**: < 5 seconds for 5MB files
- [ ] **Database Queries**: < 200ms average query time

## 🔄 **Maintenance Setup**

### **Automated Tasks**
- [ ] **SSL Renewal**: Certbot auto-renewal configured
- [ ] **Log Rotation**: Log files rotating automatically
- [ ] **Backup Automation**: Regular backups scheduled
- [ ] **PM2 Restart**: Application restarting on crashes

### **Manual Maintenance**
- [ ] **Update Dependencies**: Regular npm package updates
- [ ] **Security Updates**: System security patches
- [ ] **Performance Monitoring**: Regular performance checks
- [ ] **Database Maintenance**: MongoDB Atlas maintenance

## 📞 **Support Information**

### **Access Details**
- [ ] **VPS IP**: `your-vps-ip`
- [ ] **Domain**: `your-domain.com`
- [ ] **SSH Access**: `ssh deploy@your-vps-ip`
- [ ] **API Base URL**: `https://your-domain.com`
- [ ] **API Docs**: `https://your-domain.com/api-docs`

### **Management Commands**
- [ ] **PM2 Status**: `pm2 status`
- [ ] **PM2 Logs**: `pm2 logs lucid-backend`
- [ ] **Restart App**: `pm2 restart lucid-backend`
- [ ] **Nginx Status**: `sudo systemctl status nginx`
- [ ] **Monitor System**: `/var/www/lucid-backend/monitor.sh`

## ✅ **Final Verification**

### **Before Handing to Frontend Developer**
- [ ] **All endpoints tested and working**
- [ ] **SSL certificate installed and working**
- [ ] **API documentation accessible**
- [ ] **File uploads working correctly**
- [ ] **Error handling working properly**
- [ ] **Performance acceptable**
- [ ] **Security measures in place**
- [ ] **Monitoring and logging configured**

### **Documentation Handover**
- [ ] **API Base URL provided**: `https://your-domain.com`
- [ ] **API Documentation URL**: `https://your-domain.com/api-docs`
- [ ] **Frontend Integration Guide**: `deployment/frontend-integration.md`
- [ ] **Troubleshooting Guide**: `deployment/README.md`
- [ ] **Support contact information provided**

## 🎉 **Deployment Complete!**

Once all items are checked, your backend is ready for frontend development!

**Next Steps:**
1. ✅ Share API base URL with frontend developer
2. ✅ Provide frontend integration guide
3. ✅ Set up monitoring alerts
4. ✅ Schedule regular maintenance
5. ✅ Plan for scaling as needed

**Your API is now live at**: `https://your-domain.com` 🚀 