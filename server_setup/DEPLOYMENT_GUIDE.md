# Task Monitoring System - Deployment Guide

## Table of Contents
- [Initial Server Setup](#initial-server-setup)
- [Backend Setup](#backend-setup)
- [Frontend Setup](#frontend-setup)
- [Nginx Configuration](#nginx-configuration)
- [Deployment Management](#deployment-management)
- [Cron Job Setup](#cron-job-setup)
- [Test Endpoints](#test-endpoints)
- [Database Backup](#database-backup)
- [Cronjob Process Flow Chart](#cronjob-process-flow-chart)
---

# DEPLOYMENT GUIDE

## Initial Server Setup

<details>
<summary><strong style="color:violet">Click to expand</strong></summary>

### 1.1 Go to Project
```bash
cd task_monitoring
```

### 1.2 Copy Server Setup Files
```bash
# Copy PM2 ecosystem file to project root
server_setup/ecosystem.config.js

# Copy deployment/monitoring scripts to project root
server_setup/deploy_manager.sh
server_setup/health_check.sh
server_setup/system_monitor.sh

# Make scripts executable
chmod +x deploy_manager.sh
chmod +x health_check.sh
chmod +x system_monitor.sh

# Create logs directory used by PM2 apps
mkdir -p logs
```

### 1.3 Install System Dependencies (Amazon Linux)
```bash
# Update system
sudo yum update -y

# Install required packages (for python I have prefered to make virtual environment "venv")
```

### 1.4 Install PM2 (Process Manager)
```bash
# Install PM2 globally
sudo npm install -g pm2
```

<h4 style="color:red"> Note: I have done above on clickhouse, refer below for user only setup</h4>

- # OR

```bash
# for user only we can do

# Create a global npm directory for your user
mkdir ~/.npm-global
npm config set prefix '~/.npm-global'

# Add to your PATH (add this to ~/.bashrc or ~/.profile)
export PATH=~/.npm-global/bin:$PATH

```
> ### Note: Available only for your current user.

</details>

## Backend Setup

<details>
<summary><strong style="color:violet">Click to expand</strong></summary>

### 2.1 Python Environment Setup
```bash
cd /home/ec2-user/task_monitoring
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### 2.2 Database Setup
```bash
# Set up database indexes for optimal performance
python3 scripts/set_collection_index.py

# Create superadmin user (replace with actual email)
python3 scripts/make_superadmin.py fname.lname@mathisys-india.com
```

**Database Index Setup Details:**
The `set_collection_index.py` script creates optimized indexes for:
- **Notifications Collection:** User email, read status, creation date, TTL cleanup
- **Department Members:** Email + department compound indexes
- **Tasks:** Task ID (unique), assigned users, departments, status
- **Unavailable Users:** Email and date range indexes
- **Users:** Email (unique), roles, departments, active status

**Super Admin Creation:**
- Email must be from the approved domain (set in `APPROVED_DOMAIN` .env var)
- User must exist in the `users` collection first
- Removes any existing department-specific roles
- Grants access to all departments by default

### 2.3 Environment Configuration
- Copy and configure environment variables in .env which are accessed in `app/config.py`
- Update database connection strings (MONGO URI)
- Configure email settings in `app/services/email_service.py`
- Set `APPROVED_DOMAIN` in environment for super admin creation

</details>

## Frontend Setup

<details>
<summary><strong style="color:violet">Click to expand</strong></summary>

### 3.1 Install Dependencies
```bash
cd /home/ec2-user/task_monitoring/frontend
npm install
```

### 3.2 Build Frontend
```bash
npm run build
```

</details>

## Nginx Configuration

<details>
<summary><strong style="color:violet">Click to expand</strong></summary>

### 5.1 Create Nginx Configuration
Create file: `/etc/nginx/conf.d/monitoring.conf` and paste the following content into it.

<details>
<summary><strong style="color:violet">Here is your File Syntax</strong></summary>
<br>

```nginx
# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name monitoring.mathisys.com;
    return 301 https://$host$request_uri;
}

# HTTPS Server Block
server {
    listen 443 ssl;
    http2 on;
    server_name monitoring.mathisys.com;

    # SSL cert for wildcard domain
    ssl_certificate /etc/letsencrypt/live/mathisys.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/mathisys.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # Security headers
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";

    # Grouped Flask backend routes
    location ~ ^/(auth|login|api|user|admin|departments|superadmin|push)/ {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-Host $host;
        proxy_set_header X-Forwarded-Port $server_port;

        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;

        # Special CORS headers for /push/
        if ($uri ~ ^/push/) {
            add_header Access-Control-Allow-Origin *;
            add_header Access-Control-Allow-Methods "GET, POST, OPTIONS";
            add_header Access-Control-Allow-Headers "Content-Type, Authorization";
        }
    }

    # Flask-SocketIO WebSocket Support
    location /socket.io/ {
        proxy_pass http://localhost:5000/socket.io/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_connect_timeout 7d;
        proxy_send_timeout 7d;
        proxy_read_timeout 7d;
    }

    # Service Worker - Special handling for sw.js
    location = /sw.js {
        proxy_pass http://localhost:3000/sw.js;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        add_header Cache-Control "no-cache, no-store, must-revalidate";
        add_header Pragma "no-cache";
        add_header Expires "0";
        add_header Service-Worker-Allowed "/";
        add_header Content-Type "application/javascript";
    }

    # React Frontend
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        try_files $uri $uri/ @fallback;
    }

    location @fallback {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

</details>

> ### After every update in the .conf file ( test and reload ):
```bash
sudo nginx -t
sudo systemctl reload nginx
```

### 5.2 Have question... What does this code do? Here might be some of the answers

<details>
<summary><strong style="color:violet">Click to expand</strong></summary>

<details>
<summary><strong style="color:violet">Redirect HTTP to HTTPS</strong></summary>

```nginx
server {
    listen 80;
    server_name monitoring.mathisys.com;
    return 301 https://$host$request_uri;
}
```
**Purpose:** Redirects all HTTP traffic to HTTPS for security.

</details>

<details>
<summary><strong style="color:violet">SSL Configuration Block</strong></summary>

```nginx
ssl_certificate /etc/letsencrypt/live/monitoring.mathisys.com/fullchain.pem;
ssl_certificate_key /etc/letsencrypt/live/monitoring.mathisys.com/privkey.pem;
ssl_protocols TLSv1.2 TLSv1.3;
```
**Purpose:** Configures SSL/TLS encryption and security protocols.

</details>

<details>
<summary><strong style="color:violet">Backend API Routes</strong></summary>

Each location block routes specific API endpoints to the Flask backend:

- **`/auth/`** - Authentication endpoints (login, logout, OAuth)
- **`/api/`** - Main API endpoints (tasks, notifications)
- **`/user/`** - User management endpoints
- **`/admin/`** - Admin-specific endpoints
- **`/departments/`** - Department management
- **`/superadmin/`** - Super admin functions
- **`/push/`** - Push notification endpoints

</details>

<details>
<summary><strong style="color:violet">WebSocket Support</strong></summary>

```nginx
location /socket.io/ {
    proxy_pass http://localhost:5000/socket.io/;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
}
```
**Purpose:** Enables real-time WebSocket communication for live updates.

</details>

<details>
<summary><strong style="color:violet">Service Worker Handling</strong></summary>

```nginx
location = /sw.js {
    proxy_pass http://localhost:3000/sw.js;
    add_header Cache-Control "no-cache, no-store, must-revalidate";
}
```
**Purpose:** Special handling for service worker to ensure proper caching and updates.

</details>

<details>
<summary><strong style="color:violet">Frontend Fallback</strong></summary>

```nginx
location / {
    proxy_pass http://localhost:3000;
    try_files $uri $uri/ @fallback;
}
```
**Purpose:** Routes all other requests to the React frontend with fallback for client-side routing.

</details>

</details>

### 5.3 Test and Enable Nginx

<details>
<summary><strong style="color:violet">Show more</strong></summary>

```bash
# Test nginx configuration
sudo nginx -t

# Enable and start nginx
sudo systemctl enable nginx
sudo systemctl start nginx

# Check nginx status
sudo systemctl status nginx
```

</details>

</details>


</details>

## Deployment Management

<details>
<summary><strong style="color:violet">Click to expand</strong></summary>

#### Deployment Script (Recommended although we can directly do it using PM2 )**
- **deploy_manager.sh**: It is just a wrapper script over pm2 which Includes nginx management, logging, health checks, and system monitoring

>- **Usage:** `./deploy_manager.sh start|stop|restart|logs|status|deploy|health`
>- **To know in detail about all commands** `./deploy_manager.sh --help|help|*`

### 6.1 PM2 Configuration
The system uses `ecosystem.config.js` for process management. This file defines:

- **Backend Process:** Python Flask application on port 5000
- **Frontend Process:** React build served on port 3000
- **Auto-restart policies:** Memory limits, crash recovery
- **Logging:** Centralized log management


### PM2 Syntax for Process Management (Optional just for your referance)

<details style="background-color:grey">
<summary><strong style="color:black">Click to expand</strong></summary>

### Start Services

Create logs directory for PM2
- mkdir -p logs

Start services with PM2
- pm2 start ecosystem.config.js

Save PM2 configuration for auto-start on boot
- pm2 save
- pm2 startup

Verify services are running
- pm2 status

### PM2 Management Commands

Check service status
- pm2 status

View real-time monitoring
- pm2 monit

View logs (real-time streaming)
- pm2 logs

Restart specific service
- pm2 restart task-monitoring-backend
- pm2 restart task-monitoring-frontend

Restart all services
- pm2 restart all

Stop all services
- pm2 stop all

Delete all services
- pm2 delete all

Reload PM2 configuration
- pm2 reload ecosystem.config.js

View specific service logs
- pm2 logs task-monitoring-backend
- pm2 logs task-monitoring-frontend


</details>

</details>

## Cron Job Setup

<details>
<summary><strong style="color:violet">Click to expand</strong></summary>

### 8.1 Setup Cron Jobs

```bash
crontab -e

# Add these lines:
30 2 * * * /home/ec2-user/task_monitoring/server_setup/health_check.sh >/dev/null 2>&1
30 1 * * * /home/ec2-user/task_monitoring/server_setup/system_monitor.sh >/dev/null 2>&1
```

### 9.2 Monitoring Features
- **Health Checks:** Every 50 minutes, auto-restart on failure
- **System Monitoring:** CPU, memory, disk usage every 45 minutes
- **Log Rotation:** Prevents log files from growing too large

</details>

## Test Endpoints

<details>
<summary><strong style="color:violet">Click to expand</strong></summary>

```bash
# Test frontend
curl -I https://monitoring.mathisys.com

# Test backend API
curl -I https://monitoring.mathisys.com/api/health

# Test WebSocket
curl -I https://monitoring.mathisys.com/socket.io/
```

</details>

## Database Backup

<details>
<summary><strong style="color:violet">Click to expand</strong></summary>

```bash
# Create database backup
python3 scripts/db_backup.py

# Or manually with custom database name
python3 -c "from scripts.db_backup import backup; backup('your_database_name', '~/custom_backup_path')"
```

</details>

## Cronjob Process Flow Chart

<details>
<summary><strong style="color:violet">Click to expand</strong></summary>

The following flow chart illustrates how the automated monitoring cronjobs work when they detect issues:

```mermaid
flowchart TD
    A[Cron Job Trigger<br/>Every 50/45 minutes] --> B{Which Script?}
    
    B -->|Health Check<br/>health_check.sh| C[Health Check Process]
    B -->|System Monitor<br/>system_monitor.sh| D[System Monitor Process]
    
    %% Health Check Flow
    C --> C1[Check PM2 Status<br/>pgrep -f PM2]
    C1 --> C2{PM2 Running?}
    C2 -->|No| C3[Start PM2<br/>pm2 start ecosystem.config.js]
    C2 -->|Yes| C4[Check Backend Health<br/>curl localhost:5000]
    C3 --> C4
    
    C4 --> C5{Backend Response?}
    C5 -->|Not 200| C6[Check Lock File<br/>/tmp/aps_job_running.lock]
    C5 -->|200| C7[Check Frontend Health<br/>curl localhost:3000]
    
    C6 --> C7a{Lock File Exists?}
    C7a -->|Yes| C7b[Skip Restart<br/>APScheduler Running]
    C7a -->|No| C7c[Restart Backend<br/>pm2 restart task-monitoring-backend]
    C7b --> C7
    C7c --> C7
    
    C7 --> C8{Frontend Response?}
    C8 -->|Not 200| C9[Restart Frontend<br/>pm2 restart task-monitoring-frontend]
    C8 -->|200| C10[Check Memory Usage<br/>ps aux &#124; grep python]
    
    C9 --> C10
    C10 --> C11{Memory > 80%?}
    C11 -->|Yes| C12[Restart High Memory Process]
    C11 -->|No| C13[Log Health Status<br/>logs/health_check.log]
    
    C12 --> C13
    
    %% System Monitor Flow
    D --> D1[Check CPU Usage<br/>top -bn1]
    D1 --> D2{CPU > 80%?}
    D2 -->|Yes| D3[Log High CPU<br/>logs/system-monitor.log]
    D2 -->|No| D4[Check Memory Usage<br/>free]
    
    D3 --> D4
    D4 --> D5{Memory > 85%?}
    D5 -->|Yes| D6[Clear Cache<br/>sync && echo 1 > /proc/sys/vm/drop_caches]
    D5 -->|No| D7[Check Disk Usage<br/>df -h /]
    
    D6 --> D7
    D7 --> D8{Disk > 90%?}
    D8 -->|Yes| D9[Clean Old Logs<br/>find logs -name *.log.* -mtime +7 -delete]
    D8 -->|No| D10[Check SSL Certificate<br/>openssl x509 -enddate]
    
    D9 --> D10
    D10 --> D11{SSL Expires < 30 days?}
    D11 -->|Yes| D12[Log SSL Warning]
    D11 -->|No| D13[Log System Status<br/>logs/system-monitor.log]
    
    D12 --> D13
    
    %% Common End Points
    C13 --> E[Health Check Complete]
    D13 --> F[System Monitor Complete]
    
    E --> G[Wait for Next Cron]
    F --> G
    
    %% File Paths
    subgraph Files["Key Files Involved"]
        H1["health_check.sh<br/>Main health check script"]
        H2["system_monitor.sh<br/>System resource monitoring"]
        H3["health_check.log<br/>Health check logs"]
        H4["system-monitor.log<br/>System monitor logs"]
        H5["aps_job_running.lock<br/>APScheduler lock file"]
        H6["ecosystem.config.js<br/>PM2 configuration"]
        H7["logs directory<br/>Application logs directory"]
    end
    
    %% Styling
    classDef healthCheck fill:#e3f2fd,stroke:#1976d2,stroke-width:2px,color:#000
    classDef systemMonitor fill:#f1f8e9,stroke:#388e3c,stroke-width:2px,color:#000
    classDef files fill:#fff8e1,stroke:#f57c00,stroke-width:2px,color:#000
    classDef decision fill:#ffebee,stroke:#d32f2f,stroke-width:3px,color:#000,font-weight:bold
    classDef action fill:#e8f5e8,stroke:#388e3c,stroke-width:2px,color:#000,font-weight:bold
    
    class C,C1,C2,C3,C4,C5,C6,C7,C8,C9,C10,C11,C12,C13 healthCheck
    class D,D1,D2,D3,D4,D5,D6,D7,D8,D9,D10,D11,D12,D13 systemMonitor
    class H1,H2,H3,H4,H5,H6,H7 files
    class C2,C5,C7a,C8,C11,D2,D5,D8,D11 decision
    class C3,C7c,C9,C12,D6,D9,D12 action

```

</details>

### File Descriptions:

- **`health_check.sh`**: Monitors backend/frontend services and restarts them if down
- **`system_monitor.sh`**: Monitors system resources (CPU, memory, disk, SSL) and performs cleanup
- **`health_check.log`**: Records all health check activities and service restarts
- **`system-monitor.log`**: Records system resource alerts and cleanup actions
- **`aps_job_running.lock`**: Prevents backend restart during APScheduler job execution
- **`ecosystem.config.js`**: PM2 configuration for managing backend/frontend processes
- **`logs/`**: Directory containing all application and monitoring logs

## File References

- **Main Configuration:** `ecosystem.config.js`
- **Deployment Scripts:** `server_setup/deploy_manager.sh`
- **Health Monitoring:** `server_setup/health_check.sh`
- **System Monitoring:** `server_setup/system_monitor.sh`
- **Backend Entry Point:** `run.py`
- **Frontend Build:** `frontend/dist/`
- **Database Index Setup:** `scripts/set_collection_index.py`
- **Super Admin Creation:** `scripts/make_superadmin.py`
- **Database Backup:** `scripts/db_backup.py`

<style>
h2 {
  color: #6DE399;
}
</style>