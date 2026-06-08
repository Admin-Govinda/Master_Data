# AWS EC2 RHEL Deployment Guide

This guide will help you deploy the Salon Management application on a single AWS EC2 RHEL (Red Hat Enterprise Linux) instance.

## 🚀 Prerequisites

- AWS Account with EC2 access
- Domain name (optional, for SSL)
- Basic knowledge of Linux commands
- Red Hat subscription (for RHEL)

## 📋 EC2 Instance Setup

### 1. Launch EC2 Instance

1. **Log into AWS Console** → EC2 → Launch Instance
2. **Choose AMI**: Red Hat Enterprise Linux 9 (RHEL 9)
3. **Instance Type**: t3.medium (minimum) or t2.large (recommended)
4. **Key Pair**: Create/download a key pair for SSH access
5. **Security Group**: Configure with these rules:
   - SSH (22): Your IP address
   - HTTP (80): 0.0.0.0/0
   - HTTPS (443): 0.0.0.0/0
   - Custom (3000): 0.0.0.0/0 (for frontend)
   - Custom (5000): 0.0.0.0/0 (for backend API)

6. **Storage**: Minimum 20GB SSD
7. **Launch Instance**

### 2. Connect to EC2 Instance

```bash
# SSH into your instance (user is ec2-user for RHEL)
ssh -i your-key-pair.pem ec2-user@your-ec2-public-ip

# Update system packages
sudo dnf update -y
sudo dnf upgrade -y

# Enable EPEL repository for additional packages
sudo dnf install -y epel-release
```

## 🔧 System Setup

### 1. Install Required Software

```bash
# Install Node.js (v18)
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo dnf install -y nodejs

# Install MongoDB
# Create MongoDB repository file
sudo tee /etc/yum.repos.d/mongodb-org-7.0.repo << 'EOF'
[mongodb-org-7.0]
name=MongoDB Repository
baseurl=https://repo.mongodb.org/yum/redhat/9/mongodb-org/7.0/x86_64/
gpgcheck=1
enabled=1
gpgkey=https://www.mongodb.org/static/pgp/server-7.0.asc
EOF

# Install MongoDB
sudo dnf install -y mongodb-org

# Install Nginx
sudo dnf install -y nginx

# Install PM2 (Process Manager)
sudo npm install -g pm2

# Install Certbot for SSL
sudo dnf install -y certbot python3-certbot-nginx

# Install Git
sudo dnf install -y git

# Install development tools (may be needed for some packages)
sudo dnf groupinstall -y "Development Tools"
sudo dnf install -y gcc-c++ make
```

### 2. Configure MongoDB

```bash
# Start MongoDB service
sudo systemctl start mongod
sudo systemctl enable mongod

# Verify MongoDB is running
sudo systemctl status mongod

# Create MongoDB user for the application
mongo
> use salon_management
> db.createUser({
    user: "salonapp",
    pwd: "your_secure_password",
    roles: ["readWrite"]
  })
> exit
```

### 3. Configure Nginx

```bash
# Create Nginx configuration file
sudo nano /etc/nginx/sites-available/salon-management
```

Add this configuration:

```nginx
server {
    listen 80;
    server_name your-domain.com;  # Replace with your domain or EC2 IP

    # Frontend
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Media files
    location /uploads {
        alias /home/ubuntu/salon-management/backend/uploads;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

```bash
# Enable the site
sudo ln -s /etc/nginx/sites-available/salon-management /etc/nginx/sites-enabled/

# Remove default site
sudo rm /etc/nginx/sites-enabled/default

# Test Nginx configuration
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
sudo systemctl enable nginx
```

## 📦 Application Deployment

### 1. Clone the Application

```bash
# Create application directory (RHEL uses ec2-user home)
cd /home/ec2-user
git clone <your-repository-url> salon-management
cd salon-management

# If you don't have a repository, upload the files using SCP:
# scp -r -i your-key-pair.pem salon-management/ ec2-user@your-ec2-ip:/home/ec2-user/
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install --production

# Create environment file
sudo nano .env
```

Add production environment variables:

```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb://salonapp:your_secure_password@localhost:27017/salon_management
JWT_SECRET=your_very_long_secure_jwt_secret_key_here_min_32_chars
```

```bash
# Create uploads directory
mkdir -p uploads

# Seed the database
node scripts/seed.js

# Start backend with PM2
pm2 start server.js --name "salon-backend" --env production

# Save PM2 configuration
pm2 save
pm2 startup
```

### 3. Frontend Setup

```bash
cd ../frontend

# Install dependencies
npm install

# Create production environment file
sudo nano .env.production
```

Add frontend environment variables:

```env
REACT_APP_API_URL=http://your-domain.com/api
REACT_APP_UPLOAD_URL=http://your-domain.com/uploads
```

```bash
# Build the application
npm run build

# Install serve to run the build
sudo npm install -g serve

# Start frontend with PM2
pm2 start "serve -s build -l 3000" --name "salon-frontend"

# Save PM2 configuration
pm2 save
```

## 🔒 SSL Certificate Setup (Optional but Recommended)

### 1. Get SSL Certificate

```bash
# If you have a domain name
sudo certbot --nginx -d your-domain.com

# For automatic renewal
sudo crontab -e
# Add this line for monthly renewal check:
0 0 1 * * /usr/bin/certbot renew --quiet
```

### 2. Update Nginx for HTTPS

Certbot will automatically update your Nginx configuration. If not, manually update:

```nginx
server {
    listen 443 ssl;
    server_name your-domain.com;

    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;

    # Include SSL hardening
    include /etc/letsencrypt/options-ssl-nginx.conf;
    ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;

    # Your existing location blocks...
}

# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}
```

## 🔍 Application Monitoring

### 1. PM2 Monitoring

```bash
# Check application status
pm2 status

# View logs
pm2 logs

# Monitor in real-time
pm2 monit

# Restart applications
pm2 restart all

# View specific application logs
pm2 logs salon-backend
pm2 logs salon-frontend
```

### 2. Service Status Checks

```bash
# Check all services
sudo systemctl status nginx
sudo systemctl status mongod

# Check PM2 processes
pm2 list

# Check port usage
sudo netstat -tlnp | grep -E ':(80|443|3000|5000)'
```

## 🚨 Firewall Setup

```bash
# Configure UFW firewall
sudo ufw enable
sudo ufw allow ssh
sudo ufw allow 'Nginx Full'
sudo ufw status
```

## 📝 Log Management

```bash
# Create log rotation for PM2
sudo nano /etc/logrotate.d/pm2
```

Add this content:

```
/home/ec2-user/.pm2/logs/*.log {
    daily
    missingok
    rotate 52
    compress
    delaycompress
    notifempty
    create 644 ec2-user ec2-user
}
```

## 🔄 Auto-restart Configuration

```bash
# Ensure PM2 starts on system reboot
pm2 startup
pm2 save

# Test restart
sudo reboot
# After reboot, check: pm2 status
```

## 🐛 Troubleshooting

### Common Issues and Solutions

1. **MongoDB Connection Failed**
   ```bash
   # Check MongoDB status
   sudo systemctl status mongod
   
   # Check MongoDB logs
   sudo tail -f /var/log/mongodb/mongod.log
   
   # Restart MongoDB
   sudo systemctl restart mongod
   ```

2. **Nginx 502 Bad Gateway**
   ```bash
   # Check if backend is running
   pm2 status
   
   # Check Nginx error logs
   sudo tail -f /var/log/nginx/error.log
   
   # Restart Nginx
   sudo systemctl restart nginx
   ```

3. **Frontend Not Loading**
   ```bash
   # Check frontend process
   pm2 status
   
   # Check if port 3000 is accessible
   curl http://localhost:3000
   
   # Restart frontend
   pm2 restart salon-frontend
   ```

4. **Permission Issues**
   ```bash
   # Fix file permissions
   sudo chown -R ec2-user:ec2-user /home/ec2-user/salon-management
   chmod -R 755 /home/ec2-user/salon-management
   ```

## 📊 Performance Optimization

### 1. Enable MongoDB Indexing

The application already has database indexes. Verify they exist:

```bash
mongo salon_management
> db.services.getIndexes()
> db.appointments.getIndexes()
```

### 2. Enable Nginx Caching

Add to your Nginx configuration:

```nginx
location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

### 3. PM2 Cluster Mode

For better performance, run in cluster mode:

```bash
# Stop current processes
pm2 delete all

# Start in cluster mode (use number of CPU cores)
pm2 start server.js --name "salon-backend" -i max --env production
pm2 start "serve -s build -l 3000" --name "salon-frontend" -i max
```

## 🔄 Backup Strategy

### 1. Database Backup

```bash
# Create backup script
sudo nano /home/ec2-user/backup-db.sh
```

```bash
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
mongodump --host localhost --db salon_management --out /home/ec2-user/backups/db_$DATE
find /home/ec2-user/backups -type d -mtime +7 -exec rm -rf {} +
```

```bash
# Make it executable
chmod +x /home/ec2-user/backup-db.sh

# Add to crontab for daily backup at 2 AM
sudo crontab -e
# Add: 0 2 * * * /home/ec2-user/backup-db.sh
```

### 2. Application Backup

```bash
# Create application backup
tar -czf salon-management-backup-$(date +%Y%m%d).tar.gz /home/ec2-user/salon-management
```

## ✅ Final Verification

1. **Access Your Application**
   - Open browser: `http://your-domain.com` or `http://your-ec2-ip`
   - Test login with admin credentials
   - Test booking functionality

2. **Check All Services**
   ```bash
   pm2 status
   sudo systemctl status nginx mongod
   ```

3. **Monitor Resources**
   ```bash
   # Check memory usage
   free -h
   
   # Check disk usage
   df -h
   
   # Check CPU usage
   top
   ```

## 🎯 Success!

Your Salon Management application is now deployed and running on AWS EC2! 

**Next Steps:**
- Set up monitoring and alerts
- Configure backup strategy
- Set up domain and SSL
- Monitor performance and scale as needed

For any issues, check the logs and troubleshooting section above.
