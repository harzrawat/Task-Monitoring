#!/bin/bash

# System resource monitoring script
# Monitors system resources and alerts/restarts services if needed

LOG_FILE="/home/ec2-user/task_monitoring/logs/system-monitor.log"
ALERT_THRESHOLD_CPU=80
ALERT_THRESHOLD_MEM=85
ALERT_THRESHOLD_DISK=90

# Function to log with timestamp
log_message() {
    echo "$(date '+%Y-%m-%d %H:%M:%S') - $1" >> "$LOG_FILE"
}

# Check system CPU usage
check_cpu() {
    CPU_USAGE=$(top -bn1 | grep "Cpu(s)" | awk '{print $2}' | cut -d'%' -f1)
    CPU_USAGE=${CPU_USAGE%.*}  # Remove decimal part
    
    if [ "$CPU_USAGE" -gt "$ALERT_THRESHOLD_CPU" ]; then
        log_message "HIGH CPU USAGE: ${CPU_USAGE}%"
        # **NEW** - Optional: restart services if CPU is too high
        # pm2 restart all
        return 1
    fi
    return 0
}

# Check system memory usage
check_memory() {
    MEM_USAGE=$(free | grep Mem | awk '{printf("%.0f", $3/$2 * 100.0)}')
    
    if [ "$MEM_USAGE" -gt "$ALERT_THRESHOLD_MEM" ]; then
        log_message "HIGH MEMORY USAGE: ${MEM_USAGE}%"
        # **NEW** - Clear cache if memory is high
        sync && echo 1 | sudo tee /proc/sys/vm/drop_caches >/dev/null
        return 1
    fi
    return 0
}

check_disk() {
    DISK_USAGE=$(df -h / | awk 'NR==2 {print $5}' | cut -d'%' -f1)
    
    if [ "$DISK_USAGE" -gt "$ALERT_THRESHOLD_DISK" ]; then
        log_message "HIGH DISK USAGE: ${DISK_USAGE}%"
        # **NEW** - Clean up old logs
        find /home/ec2-user/task_monitoring/logs -name "*.log.*" -mtime +7 -delete
        return 1
    fi
    return 0
}

# Check SSL certificate expiry
check_ssl_cert() {
    CERT_FILE="/etc/letsencrypt/live/mathisys.com/fullchain.pem"
    if [ -f "$CERT_FILE" ]; then
        EXPIRY_DATE=$(openssl x509 -enddate -noout -in "$CERT_FILE" | cut -d= -f2)
        EXPIRY_TIMESTAMP=$(date -d "$EXPIRY_DATE" +%s)
        CURRENT_TIMESTAMP=$(date +%s)
        DAYS_UNTIL_EXPIRY=$(( (EXPIRY_TIMESTAMP - CURRENT_TIMESTAMP) / 86400 ))
        
        if [ "$DAYS_UNTIL_EXPIRY" -lt 30 ]; then
            log_message "SSL CERTIFICATE EXPIRES IN $DAYS_UNTIL_EXPIRY DAYS"
        fi
    fi
}

# Main monitoring
log_message "=== SYSTEM MONITOR CHECK ==="

check_cpu
check_memory
check_disk
check_ssl_cert

log_message "=== SYSTEM MONITOR COMPLETED ==="
