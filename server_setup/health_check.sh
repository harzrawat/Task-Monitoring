#!/bin/bash

# Health check script for Task Monitoring System (nginx proxy setup)

LOG_FILE="/home/ec2-user/task_monitoring/logs/health_check.log"
BACKEND_URL="http://localhost:5000"
FRONTEND_URL="http://localhost:3000"
NGINX_BACKEND_URL="https://monitoring.mathisys.com"
NGINX_FRONTEND_URL="https://monitoring.mathisys.com"
LOCK_FILE="/tmp/aps_job_running.lock"

# Function to log with timestamp
log_message() {
    echo "$(date '+%Y-%m-%d %H:%M:%S') - $1" >> "$LOG_FILE"
}

# Remove stale lock file if older than 30 minutes, the lock is there because we are also using APS scheduler
# in the Flask backend for periodic check for sending notification if there is any active task right now and not notified to users
if [ -f "$LOCK_FILE" ]; then
    if test `find "$LOCK_FILE" -mmin +30`; then
        log_message "STALE APS lock file found. Removing."
        rm "$LOCK_FILE"
    fi
fi

# for backend health (direct + nginx)
check_backend() {
    response=$(curl -s -o /dev/null -w "%{http_code}" "$BACKEND_URL" --max-time 10)
    if [ "$response" != "200" ]; then
        log_message "BACKEND DOWN (direct) - HTTP $response"
        if [ -f "$LOCK_FILE" ]; then
            log_message "APScheduler job running. Skipping backend restart."
        else
            pm2 restart task-monitoring-backend
            log_message "BACKEND RESTARTED"
        fi
        return 1
    fi

    nginx_response=$(curl -s -o /dev/null -w "%{http_code}" "$NGINX_BACKEND_URL" --max-time 10)
    if [ "$nginx_response" != "200" ]; then
        log_message "NGINX BACKEND ROUTE DOWN - HTTP $nginx_response"
        sudo systemctl restart nginx
        log_message "NGINX RESTARTED"
        return 1
    fi

    log_message "BACKEND OK (direct: $response, nginx: $nginx_response)"
    return 0
}

# for frontend health (direct + nginx)
check_frontend() {
    response=$(curl -s -o /dev/null -w "%{http_code}" "$FRONTEND_URL" --max-time 10)
    if [ "$response" != "200" ]; then
        log_message "FRONTEND DOWN (direct) - HTTP $response"
        pm2 restart task-monitoring-frontend
        log_message "FRONTEND RESTARTED"
        return 1
    fi

    nginx_response=$(curl -s -o /dev/null -w "%{http_code}" "$NGINX_FRONTEND_URL" --max-time 10)
    if [ "$nginx_response" != "200" ]; then
        log_message "NGINX FRONTEND ROUTE DOWN - HTTP $nginx_response"
        sudo systemctl restart nginx
        log_message "NGINX RESTARTED"
        return 1
    fi

    log_message "FRONTEND OK (direct: $response, nginx: $nginx_response)"
    return 0
}

# Function to check process memory usage with combined limit
check_memory() {
    backend_mem=$(ps aux | grep "python.*run.py" | grep -v grep | awk '{print $4}')
    frontend_mem=$(ps aux | grep "serve.*dist" | grep -v grep | awk '{print $4}')
    
    # Convert to numbers for calculation (remove % if present)
    backend_mem_num=$(echo "$backend_mem" | sed 's/%//')
    frontend_mem_num=$(echo "$frontend_mem" | sed 's/%//')
    
    # Calculate total memory usage
    total_mem=$(echo "$backend_mem_num + $frontend_mem_num" | bc -l)
    
    log_message "MEMORY USAGE - Backend: ${backend_mem}%, Frontend: ${frontend_mem}%, Total: ${total_mem}%"
    
    # Check if total memory usage exceeds 80%
    if (( $(echo "$total_mem > 80" | bc -l) )); then
        log_message "COMBINED MEMORY USAGE HIGH: ${total_mem}% (Limit: 80%)"
        
        # Determine which process to restart based on higher usage
        if (( $(echo "$backend_mem_num > $frontend_mem_num" | bc -l) )); then
            # Backend uses more memory, restart it (if no APScheduler job)
            if [ -f "$LOCK_FILE" ]; then
                log_message "APScheduler job running. Skipping backend restart due to high combined memory."
            else
                pm2 restart task-monitoring-backend
                log_message "BACKEND RESTARTED DUE TO HIGH COMBINED MEMORY"
            fi
        else
            # Frontend uses more memory, restart it
            pm2 restart task-monitoring-frontend
            log_message "FRONTEND RESTARTED DUE TO HIGH COMBINED MEMORY"
        fi
    fi
}

# Main health check
log_message "=== HEALTH CHECK STARTED ==="

# if PM2 is running
if ! pgrep -f "PM2" > /dev/null; then
    log_message "PM2 NOT RUNNING - Starting PM2"
    cd /home/ec2-user/task_monitoring
    pm2 start ecosystem.config.js
fi

# Perform health checks
check_backend
backend_status=$?

check_frontend
frontend_status=$?

check_memory

if [ $backend_status -eq 0 ] && [ $frontend_status -eq 0 ]; then
    log_message "=== ALL SERVICES HEALTHY ==="
else
    log_message "=== SOME SERVICES REQUIRED RESTART ==="
fi

log_message "=== HEALTH CHECK COMPLETED ==="