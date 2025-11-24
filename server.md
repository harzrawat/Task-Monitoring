## server

> ### crontab
```
@reboot iptables -t nat -A PREROUTING -p tcp --dport 443 -j REDIRECT --to-port 3000

```

> ### run_frontent.sh
```bash
cd /home/ec2-user/task_monitoring/frontend && serve -s dist -l 3000 --ssl-cert /etc/letsencrypt/live/mathisys.com/fullchain.pem --ssl-key /etc/letsencrypt/live/mathisys.com/privkey.pem

```

> ### run.py
```python
import eventlet
eventlet.monkey_patch()

from app import create_app
from app.extensions import socketio

app = create_app()

if __name__ == "__main__":
    socketio.run(
        app,
        debug=True,
        host='0.0.0.0',
        port=5000,
        ssl_context=(
            '/etc/letsencrypt/live/mathisys.com/fullchain.pem',
            '/etc/letsencrypt/live/mathisys.com/privkey.pem'
        )
    )

```

### NGINX: ( /etc/nginx/conf.d/monitoring.conf)


## FINAL UPDATED NGINX Configuration (Fixed Authentication Issue)
Added proper routing for all Flask backend endpoints.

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

    # Flask Auth routes
    location ^~ /auth/ {
        proxy_pass http://localhost:5000/auth/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-Host $host;
        proxy_set_header X-Forwarded-Port $server_port;
    }

    # Route Flask login (OAuth) to backend
    location ^~ /login/ {
        proxy_pass http://localhost:5000/login/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-Host $host;
        proxy_set_header X-Forwarded-Port $server_port;
    }

    # Flask Backend API
    location ^~ /api/ {
        proxy_pass http://localhost:5000/api/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-Host $host;
        proxy_set_header X-Forwarded-Port $server_port;
        # Timeout settings
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # Flask Backend User routes
    location ^~ /user/ {
        proxy_pass http://localhost:5000/user/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-Host $host;
        proxy_set_header X-Forwarded-Port $server_port;
        # Timeout settings
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # Flask Backend Admin routes
    location ^~ /admin/ {
        proxy_pass http://localhost:5000/admin/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-Host $host;
        proxy_set_header X-Forwarded-Port $server_port;
        # Timeout settings
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }
	# Flask Backend Department routes
    location ^~ /departments/ {
    	proxy_pass http://localhost:5000/departments/;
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
    }

	# Flask Backend Superadmin routes
    location ^~ /superadmin/ {
    	proxy_pass http://localhost:5000/superadmin/;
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
    }

    # NEW: Flask Backend Push Notification routes
    location ^~ /push/ {
        proxy_pass http://localhost:5000/push/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-Host $host;
        proxy_set_header X-Forwarded-Port $server_port;
        # Add CORS headers for push notifications
        add_header Access-Control-Allow-Origin *;
        add_header Access-Control-Allow-Methods "GET, POST, OPTIONS";
        add_header Access-Control-Allow-Headers "Content-Type, Authorization";
        # Timeout settings
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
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
        # WebSocket specific timeouts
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
        # Critical Service Worker headers
        add_header Cache-Control "no-cache, no-store, must-revalidate";
        add_header Pragma "no-cache";
        add_header Expires "0";
        add_header Service-Worker-Allowed "/";
        # MIME type for service worker
        add_header Content-Type "application/javascript";
    }

    # React Frontend (must come last)
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        # Handle client-side routing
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

##

**Key Changes Made:**
1. **Added `/user/` location block** - This was the critical missing piece causing authentication failure
2. **Added `/admin/` location block** - Required for admin functionality
3. **Proper proxy_pass URLs** - Each location now correctly passes to the corresponding backend route
4. **Complete header forwarding** - All necessary proxy headers for proper request handling
5. **Timeout settings** - Added appropriate timeouts for API calls

**Deployment Steps:**
1. Update `/etc/nginx/conf.d/monitoring.conf` with this configuration
2. Test: `sudo nginx -t`
3. Reload: `sudo systemctl reload nginx`
4. Test authentication flow

```

## **NEW** - Production Deployment with Auto-Restart

### Problem Solved:
- Frontend port getting down periodically
- Flask backend getting killed or frozen
- No automatic recovery mechanism

### Solution: PM2 Process Manager + Health Monitoring

#### 1. Install PM2:
```bash
sudo npm install -g pm2
```

#### 2. Use PM2 Configuration:
```bash
# Start services with PM2
pm2 start ecosystem.config.js

# Save PM2 configuration for auto-start on boot
pm2 save
pm2 startup

# Monitor services
pm2 monit
```

#### 3. **UPDATED** - Migration from Your Current Setup:

**Your Current Setup:**
```bash
# Frontend (in /home/ec2-user/task_monitoring)
nohup bash ./run_frontent.sh &
# where run_frontent.sh contains: cd /home/ec2-user/task_monitoring/frontend && serve -s dist -l 3000

# Backend (in /home/ec2-user/task_monitoring)
nohup python3 run.py &

# After restart:
sudo nginx -t
sudo systemctl restart nginx
```

**Migration to PM2:**
```bash
# Run the migration script
./migrate_to_pm2.sh

# Or manual migration:
# 1. Kill existing processes
pkill -f "serve.*dist.*3000"
pkill -f "python3.*run.py"

# 2. Start with PM2
pm2 start ecosystem.config.js
pm2 save
pm2 startup

# 3. Test and restart nginx
sudo nginx -t && sudo systemctl restart nginx
```

**New Management Commands:**
```bash
./deploy_manager.sh start    # Start services + restart nginx
./deploy_manager.sh stop     # Stop services
./deploy_manager.sh restart  # Restart services + restart nginx
./deploy_manager.sh status   # Check status (direct + nginx)
./deploy_manager.sh logs     # View logs
./deploy_manager.sh health   # Run health check
./deploy_manager.sh deploy   # Full deployment
```

#### 4. **NEW** - Automated Health Monitoring:
```bash
# Add to crontab for automated health checks every 5 minutes
crontab -e

# Add this line:
*/5 * * * * /home/ec2-user/task_monitoring/health_check.sh >/dev/null 2>&1

# Add system monitoring every 15 minutes:
*/15 * * * * /home/ec2-user/task_monitoring/system_monitor.sh >/dev/null 2>&1
```

#### 5. **NEW** - Key Features:
- **Auto-restart**: Services automatically restart if they crash
- **Memory monitoring**: Restart if memory usage exceeds limits
- **Health checks**: Regular HTTP health checks with auto-recovery
- **Resource monitoring**: CPU, memory, and disk usage monitoring
- **SSL certificate monitoring**: Alerts for certificate expiry
- **Log rotation**: Prevents log files from growing too large
- **Centralized management**: Single script to manage entire deployment

#### 6. **NEW** - Log Locations:
```bash
# PM2 logs
/home/ec2-user/task_monitoring/logs/backend-combined.log
/home/ec2-user/task_monitoring/logs/frontend-combined.log

# Health check logs
/home/ec2-user/task_monitoring/logs/health_check.log

# System monitoring logs
/home/ec2-user/task_monitoring/logs/system-monitor.log
```

---


So uptill here in nginx we are using serve but recommended is that we use proxy_pass to forward the request to the node server.


**Use NGINX to Serve Static React Build**
#### Steps:
**Serve React from NGINX (not from port 3000 or via `serve`)**

Update NGINX config:

```nginx
# React static assets (cacheable)
location ~* \.(?:js|css|ico|png|jpg|jpeg|svg|woff2?|ttf|eot|json|map)$ {
    root /var/www/react-app/dist;
    try_files $uri =404;
    access_log off;
    expires 1y;
    add_header Cache-Control "public";
}

# React entry point (fallback for client-side routes)
location / {
    root /var/www/react-app/dist;
    try_files $uri /index.html;
}
```

> Replace `/var/www/react-app/dist` with your actual React build path.

This way:

* NGINX directly serves your built React app.
* Missing chunks return proper **404**, avoiding MIME errors.
* You no longer need port 3000 in production.


