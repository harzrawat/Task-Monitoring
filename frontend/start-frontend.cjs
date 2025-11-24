#!/usr/bin/env node

// Simple Node.js wrapper to start the frontend server
const { spawn } = require('child_process');
const path = require('path');

console.log('Starting frontend server...');
console.log('Working directory:', process.cwd());
console.log('Dist directory exists:', require('fs').existsSync('./dist'));

// Start the serve command
const serve = spawn('serve', ['-s', 'dist', '-l', '3000'], {
  stdio: 'inherit',
  cwd: process.cwd()
});

serve.on('error', (error) => {
  console.error('Failed to start serve:', error);
  process.exit(1);
});

serve.on('close', (code) => {
  console.log(`Serve process exited with code ${code}`);
  process.exit(code);
});

// Handle process termination
process.on('SIGTERM', () => {
  console.log('Received SIGTERM, shutting down gracefully');
  serve.kill('SIGTERM');
});

process.on('SIGINT', () => {
  console.log('Received SIGINT, shutting down gracefully');
  serve.kill('SIGINT');
});
