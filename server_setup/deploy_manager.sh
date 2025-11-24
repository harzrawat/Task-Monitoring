#!/bin/bash

# Complete deployment management script
# Manages the entire Task Monitoring System deployment

SCRIPT_DIR="/home/ec2-user/task_monitoring"
LOG_FILE="$SCRIPT_DIR/logs/deploy-manager.log"

log_message() {
    echo "$(date '+%Y-%m-%d %H:%M:%S') - $1" | tee -a "$LOG_FILE"
}

show_usage() {
    echo "Usage: $0 {start|stop|restart|status|logs|health|deploy}"
    echo ""
    echo "Commands:"
    echo "  start   - Start both frontend and backend services"
    echo "  stop    - Stop both services"
    echo "  restart - Restart both services"
    echo "  status  - Show service status"
    echo "  logs    - Show recent logs"
    echo "  health  - Run health check"
    echo "  deploy  - Full deployment (build + restart)"
}

start_services() {
    log_message "Starting Task Monitoring System..."
    cd "$SCRIPT_DIR"

    # Start using PM2
    pm2 start ecosystem.config.js

    # Test and restart nginx after starting services
    sudo nginx -t && sudo systemctl restart nginx

    log_message "Services started successfully"
}

stop_services() {
    log_message "Stopping Task Monitoring System..."
    
    pm2 stop all
    pm2 delete all
    
    log_message "Services stopped successfully"
}

restart_services() {
    log_message "Restarting Task Monitoring System..."

    pm2 restart all

    # Test and restart nginx after restarting services
    sudo nginx -t && sudo systemctl restart nginx

    log_message "Services restarted successfully"
}

show_status() {
    echo "=== PM2 Status ==="
    pm2 status
    
    echo ""
    echo "=== System Resources ==="
    echo "CPU Usage: $(top -bn1 | grep "Cpu(s)" | awk '{print $2}')"
    echo "Memory Usage: $(free -h | grep Mem | awk '{print $3 "/" $2}')"
    echo "Disk Usage: $(df -h / | awk 'NR==2 {print $5}')"
    
    echo ""
    echo "=== Service Health ==="
    echo "Direct Services:"
    curl -s http://localhost:3000 >/dev/null && echo "  Frontend (direct): OK" || echo "  Frontend (direct): DOWN"
    curl -s http://localhost:5000 >/dev/null && echo "  Backend (direct): OK" || echo "  Backend (direct): DOWN"
    echo "Through Nginx:"
    curl -s https://monitoring.mathisys.com >/dev/null && echo "  Frontend (nginx): OK" || echo "  Frontend (nginx): DOWN"
    curl -s https://monitoring.mathisys.com >/dev/null && echo "  Backend (nginx): OK" || echo "  Backend (nginx): DOWN"
}

show_logs() {
    echo "=== Recent Backend Logs ==="
    tail -n 20 "$SCRIPT_DIR/logs/backend-combined.log" 2>/dev/null || echo "No backend logs found"
    
    echo ""
    echo "=== Recent Frontend Logs ==="
    tail -n 20 "$SCRIPT_DIR/logs/frontend-combined.log" 2>/dev/null || echo "No frontend logs found"
}

run_health_check() {
    log_message "Running health check..."
    "$SCRIPT_DIR/health_check.sh"
}

full_deploy() {
    log_message "Starting full deployment..."
    
    stop_services
    
    log_message "Building frontend..."
    cd "$SCRIPT_DIR/frontend"
    npm run build
    
    if [ $? -ne 0 ]; then
        log_message "Frontend build failed!"
        exit 1
    fi
    
    start_services
    
    # Waiting a bit before running health check
    sleep 10
    run_health_check
    
    log_message "Full deployment completed successfully"
}

# Main script logic
case "$1" in
    start)
        start_services
        ;;
    stop)
        stop_services
        ;;
    restart)
        restart_services
        ;;
    status)
        show_status
        ;;
    logs)
        show_logs
        ;;
    health)
        run_health_check
        ;;
    deploy)
        full_deploy
        ;;
    -h|--help|help)
        show_usage
        exit 0
        ;;
    *)
        show_usage
        exit 1
        ;;
esac



