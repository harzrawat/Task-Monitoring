


## **PM2 Built-in Health Checks vs Custom Health Check Script vs system_monitor.sh**

### **1. PM2 Built-in Health Checks in `ecosystem.config.js`**

**What they do:**
- `health_check_grace_period: 3000` - Gives PM2 3 seconds before considering the app "unhealthy"
- `autorestart: true` - Automatically restarts the process if it crashes
- `max_restarts: 10` - Limits restart attempts to prevent infinite loops
- `min_uptime: '10s'` - Process must stay up for 10 seconds to be considered "started"

**Scope:** Only monitors if the **process is running** (process-level health)

---
> <h3 style="color:yellow"> Why did we feel the need to have custom health checks when we already had PM2 built-in health checks? </h3>

- PM2 sees: One Python process running run.py
- PM2 doesn't see: What's happening inside the Flask application (APScheduler jobs, database operations, etc.)
---

### **2. Custom Health Check Script `health_check.sh`**

**What it does:**
- **HTTP Health Checks:** Tests if services respond with HTTP 200
- **Nginx Proxy Checks:** Verifies both direct access and through nginx proxy
- **Memory Usage Monitoring:** Checks if processes use too much memory (>80% of total RAM)
- **APScheduler Lock Management:** Prevents restarts during scheduled jobs



### **3. What `system_monitor.sh` Does:**

**System-Level Monitoring:**
- **CPU Usage:** Monitors overall system CPU (threshold: 80%)
- **Memory Usage:** Monitors system RAM (threshold: 85%)
- **Disk Usage:** Monitors disk space (threshold: 90%)
- **SSL Certificate:** Checks SSL certificate expiry dates

**Actions Taken:**
- **Memory:** Clears system cache when memory is high
- **Disk:** Deletes old log files (>7 days) when disk is full
- **CPU:** Logs high usage (restart commented out)

### **Comparison Table:**

| Aspect | PM2 (ecosystem.config.js) | health_check.sh | system_monitor.sh |
|--------|---------------------------|-----------------|-------------------|
| **Scope** | Process-level | Application-level | System-level |
| **Monitors** | Process crashes, memory limits | HTTP responses, nginx, app memory | System resources, SSL |
| **CPU** | ❌ | ❌ | ✅ (system-wide) |
| **Memory** | ✅ (per-process limits) | ✅ (per-process monitoring) | ✅ (system-wide) |
| **Disk** | ❌ | ❌ | ✅ |
| **SSL** | ❌ | ❌ | ✅ |
| **HTTP Health** | ❌ | ✅ | ❌ |
| **Nginx** | ❌ | ✅ | ❌ |
| **Restart Actions** | Auto-restart processes | Restart services/nginx | Clear cache, clean logs |

### **What's Different:**

#### **1. Scope Level:**
- **PM2:** Process-level (individual app processes)
- **health_check.sh:** Application-level (HTTP, nginx, app functionality)
- **system_monitor.sh:** System-level (entire server resources)

#### **2. Monitoring Focus:**
- **PM2:** Process health and crashes
- **health_check.sh:** Application availability and performance
- **system_monitor.sh:** Server infrastructure health

#### **3. Actions Taken:**
- **PM2:** Restarts individual processes
- **health_check.sh:** Restarts services, nginx, handles APScheduler
- **system_monitor.sh:** Clears cache, cleans logs, alerts on SSL expiry


### **How They Work Together:**

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   PM2 Process   │    │  Health Check    │    │ System Monitor  │
│   Management    │    │   Application    │    │ Infrastructure  │
└─────────────────┘    └──────────────────┘    └─────────────────┘
         │                       │                       │
         ▼                       ▼                       ▼
   Process crashes        HTTP timeouts          High CPU/Memory
   Memory limits          Nginx issues           Disk full
   Auto-restart           Service restarts       Cache clearing
```
