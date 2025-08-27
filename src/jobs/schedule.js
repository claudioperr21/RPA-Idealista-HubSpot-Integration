const cron = require('node-cron');
const { spawn } = require('child_process');

console.log('Scheduler started. Running every POLL_INTERVAL_MIN minutes…');
const interval = Number(process.env.POLL_INTERVAL_MIN || 30);

cron.schedule(`*/${interval} * * * *`, () => {
  const p = spawn(process.execPath, ['-r', 'dotenv/config', 'src/jobs/runOnce.js'], { stdio: 'inherit' });
  p.on('close', code => console.log(`[runOnce] exited with ${code}`));
});
