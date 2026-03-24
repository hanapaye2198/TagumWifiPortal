const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const projectRoot = path.resolve(__dirname, '..');
const logPath = path.join(projectRoot, 'expo.log');

try {
  if (fs.existsSync(logPath)) {
    fs.unlinkSync(logPath);
  }
} catch (error) {
  console.error(`Failed to reset log file: ${error.message}`);
  process.exit(1);
}

const logFd = fs.openSync(logPath, 'a');
const child = spawn('cmd.exe', ['/c', 'npm start -- --tunnel'], {
  cwd: projectRoot,
  detached: true,
  stdio: ['ignore', logFd, logFd],
});

child.unref();
console.log(child.pid);
