module.exports = {
  apps: [
    {
      name: 'task-monitoring-backend',
      script: 'run.py',
      interpreter: 'python3',
      cwd: '/home/ec2-user/task_monitoring',
      instances: 1,
      autorestart: true,
      watch: false,
      env: {
        NODE_ENV: 'production',
        PYTHONPATH: '/home/ec2-user/task_monitoring'
      },
      error_file: '/home/ec2-user/task_monitoring/logs/backend-error.log',
      out_file: '/home/ec2-user/task_monitoring/logs/backend-out.log',
      log_file: '/home/ec2-user/task_monitoring/logs/backend-combined.log',
      time: true,
      // Restart policy
      min_uptime: '10s',
      max_restarts: 10,
      restart_delay: 4000,
      // Health check
      health_check_grace_period: 3000,
      // Kill timeout
      kill_timeout: 5000
    },
    {
      name: 'task-monitoring-frontend',
      script: '/usr/bin/serve',
      args: ['-s', 'dist', '-l', '3000'],
      cwd: '/home/ec2-user/task_monitoring/frontend',
      instances: 1,
      autorestart: true,
      watch: false,
      env: {
        NODE_ENV: 'production'
      },
      error_file: '/home/ec2-user/task_monitoring/logs/frontend-error.log',
      out_file: '/home/ec2-user/task_monitoring/logs/frontend-out.log',
      log_file: '/home/ec2-user/task_monitoring/logs/frontend-combined.log',
      time: true,
      // Restart policy
      min_uptime: '10s',
      max_restarts: 10,
      restart_delay: 4000
    }
  ]
};
