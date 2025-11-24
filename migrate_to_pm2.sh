#!/bin/bash

# **NEW** - Migration script from nohup to PM2 setup
# This script helps migrate from your current nohup setup to PM2

LOG_FILE="/home/ec2-user/task_monitoring/logs/migration.log"

# Function to log with timestamp
log_message() {
    echo "$(date '+%Y-%m-%d %H:%M:%S') - $1" | tee -a "$LOG_FILE"
}

log_message "=== MIGRATION TO PM2 STARTED ==="

# Step 1: Stop existing nohup processes
log_message "Step 1: Stopping existing nohup processes..."

# Kill existing frontend process
FRONTEND_PID=$(ps aux | grep "serve.*dist.*3000" | grep -v grep | awk '{print $2}')
if [ ! -z "$FRONTEND_PID" ]; then
    log_message "Killing existing frontend process (PID: $FRONTEND_PID)"
    kill $FRONTEND_PID
    sleep 2
fi

# Kill existing backend process
BACKEND_PID=$(ps aux | grep "python3.*run.py" | grep -v grep | awk '{print $2}')
if [ ! -z "$BACKEND_PID" ]; then
    log_message "Killing existing backend process (PID: $BACKEND_PID)"
    kill $BACKEND_PID
    sleep 2
fi

# Step 2: Install PM2 if not already installed
log_message "Step 2: Checking PM2 installation..."
if ! command -v pm2 &> /dev/null; then
    log_message "Installing PM2..."
    sudo npm install -g pm2
else
    log_message "PM2 already installed"
fi

# Step 3: Create logs directory
log_message "Step 3: Creating logs directory..."
mkdir -p /home/ec2-user/task_monitoring/logs

# Step 4: Start services with PM2
log_message "Step 4: Starting services with PM2..."
cd /home/ec2-user/task_monitoring

# Start PM2 services
pm2 start ecosystem.config.js

# Step 5: Save PM2 configuration for auto-start
log_message "Step 5: Configuring PM2 auto-start..."
pm2 save
pm2 startup

# Step 6: Test and restart nginx
log_message "Step 6: Testing and restarting nginx..."
sudo nginx -t
if [ $? -eq 0 ]; then
    sudo systemctl restart nginx
    log_message "Nginx restarted successfully"
else
    log_message "ERROR: Nginx configuration test failed!"
    exit 1
fi

# Step 7: Set up cron jobs for health monitoring
log_message "Step 7: Setting up health monitoring cron jobs..."

# Create temporary cron file
TEMP_CRON=$(mktemp)
crontab -l > "$TEMP_CRON" 2>/dev/null || true

# Add health check if not already present
if ! grep -q "health_check.sh" "$TEMP_CRON"; then
    echo "*/5 * * * * /home/ec2-user/task_monitoring/health_check.sh >/dev/null 2>&1" >> "$TEMP_CRON"
    log_message "Added health check cron job"
fi

# Add system monitor if not already present
if ! grep -q "system_monitor.sh" "$TEMP_CRON"; then
    echo "*/15 * * * * /home/ec2-user/task_monitoring/system_monitor.sh >/dev/null 2>&1" >> "$TEMP_CRON"
    log_message "Added system monitor cron job"
fi

# Install the cron jobs
crontab "$TEMP_CRON"
rm "$TEMP_CRON"

# Step 8: Final health check
log_message "Step 8: Running final health check..."
sleep 10
./health_check.sh

# Step 9: Show status
log_message "Step 9: Showing final status..."
pm2 status

log_message "=== MIGRATION COMPLETED SUCCESSFULLY ==="
log_message "You can now use the following commands:"
log_message "  ./deploy_manager.sh status   - Check service status"
log_message "  ./deploy_manager.sh restart  - Restart services"
log_message "  ./deploy_manager.sh logs     - View logs"
log_message "  pm2 monit                    - Real-time monitoring"

echo ""
echo "=== MIGRATION SUMMARY ==="
echo "✅ Stopped old nohup processes"
echo "✅ Installed/configured PM2"
echo "✅ Started services with PM2"
echo "✅ Configured auto-start on boot"
echo "✅ Set up health monitoring"
echo "✅ Configured nginx restart"
echo ""
echo "Your services are now running with PM2 and will auto-restart on failures!"
echo "Check status with: pm2 status"
