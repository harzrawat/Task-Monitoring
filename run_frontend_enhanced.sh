#!/bin/bash

# Enhanced frontend startup script with auto-restart capability
# **NEW ADDITION** - Enhanced version of run_frontend.sh

LOG_FILE="/home/ec2-user/task_monitoring/logs/frontend-startup.log"
PID_FILE="/home/ec2-user/task_monitoring/frontend.pid"
MAX_RESTARTS=5
RESTART_COUNT=0

# Function to log with timestamp
log_message() {
    echo "$(date '+%Y-%m-%d %H:%M:%S') - $1" | tee -a "$LOG_FILE"
}

# Function to cleanup on exit
cleanup() {
    log_message "Cleaning up frontend process..."
    if [ -f "$PID_FILE" ]; then
        rm -f "$PID_FILE"
    fi
    exit 0
}

# Set up signal handlers
trap cleanup SIGTERM SIGINT

# Function to start frontend
start_frontend() {
    cd /home/ec2-user/task_monitoring/frontend
    
    log_message "Starting frontend server (attempt $((RESTART_COUNT + 1))/$MAX_RESTARTS)..."
    
    # **UPDATED** - SSL handled by nginx, no need to check certificates here
    
    # **NEW** - Check if dist directory exists
    if [ ! -d "dist" ]; then
        log_message "ERROR: dist directory not found! Run 'npm run build' first."
        exit 1
    fi
    
    # **UPDATED** - Start the serve command (SSL handled by nginx)
    serve -s dist -l 3000 &
    
    FRONTEND_PID=$!
    echo $FRONTEND_PID > "$PID_FILE"
    
    log_message "Frontend started with PID: $FRONTEND_PID"
    
    # **NEW** - Monitor the process
    while kill -0 $FRONTEND_PID 2>/dev/null; do
        sleep 30
        # **UPDATED** - Check if process is responsive (through nginx)
        if ! curl -s -f http://localhost:3000 >/dev/null 2>&1; then
            log_message "WARNING: Frontend not responding to health check"
        fi
    done
    
    log_message "Frontend process died unexpectedly"
    rm -f "$PID_FILE"
    
    # **NEW** - Auto-restart logic
    if [ $RESTART_COUNT -lt $MAX_RESTARTS ]; then
        RESTART_COUNT=$((RESTART_COUNT + 1))
        log_message "Restarting frontend in 10 seconds..."
        sleep 10
        start_frontend
    else
        log_message "Maximum restart attempts reached. Exiting."
        exit 1
    fi
}

# Main execution
log_message "=== FRONTEND STARTUP SCRIPT STARTED ==="

# **NEW** - Check if already running
if [ -f "$PID_FILE" ]; then
    OLD_PID=$(cat "$PID_FILE")
    if kill -0 $OLD_PID 2>/dev/null; then
        log_message "Frontend already running with PID: $OLD_PID"
        exit 1
    else
        log_message "Removing stale PID file"
        rm -f "$PID_FILE"
    fi
fi

# Create logs directory if it doesn't exist
mkdir -p /home/ec2-user/task_monitoring/logs

start_frontend
