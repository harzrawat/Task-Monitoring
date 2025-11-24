#!/bin/bash

LOG_FILE="/home/ec2-user/task_monitoring/logs/backend-startup.log"
PID_FILE="/home/ec2-user/task_monitoring/backend.pid"
MAX_RESTARTS=5
RESTART_COUNT=0

# Function to log with timestamp
log_message() {
    echo "$(date '+%Y-%m-%d %H:%M:%S') - $1" | tee -a "$LOG_FILE"
}

# Function to cleanup on exit
cleanup() {
    log_message "Cleaning up backend process..."
    if [ -f "$PID_FILE" ]; then
        rm -f "$PID_FILE"
    fi
    # Deactivate virtual environment
    deactivate 2>/dev/null || true
    exit 0
}

# Set up signal handlers
trap cleanup SIGTERM SIGINT

# Function to start backend
start_backend() {
    cd /home/ec2-user/task_monitoring
    
    log_message "Starting backend server (attempt $((RESTART_COUNT + 1))/$MAX_RESTARTS)..."
    
    # Virtual environment activation handled by PM2 interpreter or system python3
    
    # Checking if required files exist
    if [ ! -f "run.py" ]; then
        log_message "ERROR: run.py not found!"
        exit 1
    fi
    
    # Checking database connection
    python -c "from app import create_app; app = create_app()" 2>/dev/null
    if [ $? -ne 0 ]; then
        log_message "WARNING: App initialization check failed, but continuing..."
    fi
    
    # Setting environment variables
    export PYTHONPATH=/home/ec2-user/task_monitoring
    export FLASK_ENV=production
    
    # Start the Flask application
    python3 run.py &
    
    BACKEND_PID=$!
    echo $BACKEND_PID > "$PID_FILE"
    
    log_message "Backend started with PID: $BACKEND_PID"
    
    # Monitoring the process
    while kill -0 $BACKEND_PID 2>/dev/null; do
        sleep 30
        # **UPDATED** - Check if process is responsive (direct to backend port)
        if ! curl -s -f http://localhost:5000 >/dev/null 2>&1; then
            log_message "WARNING: Backend not responding to health check"
        fi
        
        # **NEW** - Check memory usage
        MEM_USAGE=$(ps -p $BACKEND_PID -o %mem --no-headers 2>/dev/null | tr -d ' ')
        if [ ! -z "$MEM_USAGE" ] && (( $(echo "$MEM_USAGE > 80" | bc -l 2>/dev/null || echo 0) )); then
            log_message "WARNING: High memory usage: ${MEM_USAGE}%"
        fi
    done
    
    log_message "Backend process died unexpectedly"
    rm -f "$PID_FILE"
    
    # **NEW** - Auto-restart logic
    if [ $RESTART_COUNT -lt $MAX_RESTARTS ]; then
        RESTART_COUNT=$((RESTART_COUNT + 1))
        log_message "Restarting backend in 10 seconds..."
        sleep 10
        start_backend
    else
        log_message "Maximum restart attempts reached. Exiting."
        exit 1
    fi
}

# Main execution
log_message "=== BACKEND STARTUP SCRIPT STARTED ==="

# Check if already running
if [ -f "$PID_FILE" ]; then
    OLD_PID=$(cat "$PID_FILE")
    if kill -0 $OLD_PID 2>/dev/null; then
        log_message "Backend already running with PID: $OLD_PID"
        exit 1
    else
        log_message "Removing stale PID file"
        rm -f "$PID_FILE"
    fi
fi

# Creating logs directory if it doesn't exist
mkdir -p /home/ec2-user/task_monitoring/logs

start_backend
