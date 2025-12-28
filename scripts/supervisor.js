#!/usr/bin/env node
const { spawn } = require('child_process');
const path = require('path');

const services = [
  {
    name: 'BACKEND',
    cwd: path.join(__dirname, '..', 'backend'),
    cmd: process.platform === 'win32' ? 'npm.cmd' : 'npm',
    args: ['run', 'dev'],
  },
  {
    name: 'FRONTEND',
    cwd: path.join(__dirname, '..', 'frontend'),
    cmd: process.platform === 'win32' ? 'npm.cmd' : 'npm',
    args: ['run', 'dev'],
  }
];

const restartOnCrash = process.env.SUPERVISOR_RESTART_ON_CRASH !== 'false';
const maxRestarts = parseInt(process.env.SUPERVISOR_MAX_RESTARTS || '5', 10);
const baseBackoffMs = parseInt(process.env.SUPERVISOR_BACKOFF_MS || '1000', 10);

const children = new Map();
const restarts = new Map();

function ts() {
  return new Date().toISOString().replace('T', ' ').replace('Z','');
}

function prefixLog(serviceName, data) {
  const lines = data.toString().split(/\r?\n/).filter(Boolean);
  for (const l of lines) {
    console.log(`[${ts()}][${serviceName}] ${l}`);
  }
}

async function runInstall(svc) {
  return new Promise((resolve) => {
    const installer = spawn(svc.cmd, ['ci'], { cwd: svc.cwd, shell: true });
    installer.stdout.on('data', (d) => prefixLog(svc.name, d));
    installer.stderr.on('data', (d) => prefixLog(svc.name, d));
    installer.on('exit', (code) => {
      if (code === 0) return resolve();
      prefixLog(svc.name, `npm ci exited with code ${code}, falling back to npm install`);
      const install = spawn(svc.cmd, ['install'], { cwd: svc.cwd, shell: true });
      install.stdout.on('data', (d) => prefixLog(svc.name, d));
      install.stderr.on('data', (d) => prefixLog(svc.name, d));
      install.on('exit', () => resolve());
    });
  });
}

async function spawnService(svc) {
  const { name, cmd, args, cwd } = svc;

  // run npm ci to ensure deps are installed
  await runInstall(svc);

  const child = spawn(cmd, args, { cwd, shell: true });

  child.stdout.on('data', (d) => prefixLog(name, d));
  child.stderr.on('data', (d) => prefixLog(name, d));

  child.on('exit', (code, sig) => {
    console.log(`[${ts()}][${name}] exited with code=${code} signal=${sig}`);

    // decide to restart
    if (restartOnCrash && code !== 0) {
      const count = (restarts.get(name) || 0) + 1;
      restarts.set(name, count);
      if (count <= maxRestarts) {
        const delay = baseBackoffMs * Math.pow(2, count - 1);
        console.log(`[${ts()}][${name}] will restart in ${delay}ms (attempt ${count}/${maxRestarts})`);
        setTimeout(() => spawnService(svc), delay);
      } else {
        console.error(`[${ts()}][${name}] reached max restarts (${maxRestarts}), not restarting`);
      }
    }
  });

  children.set(name, child);
  return child;
}

function shutdown() {
  console.log(`[${ts()}][SUPERVISOR] shutting down...`);
  for (const [name, child] of children.entries()) {
    try {
      if (!child.killed) {
        child.kill('SIGINT');
      }
    } catch (e) { /* ignore */ }
  }
  // give children a moment
  setTimeout(() => process.exit(0), 1000);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

console.log(`[${ts()}][SUPERVISOR] starting services (single-window supervisor)`);
for (const svc of services) spawnService(svc);

// expose manual commands via stdin
process.stdin.setEncoding('utf8');
process.stdin.on('data', (input) => {
  const trimmed = input.toString().trim();
  if (trimmed === 'restart all') {
    console.log(`[${ts()}][SUPERVISOR] restart all requested`);
    for (const [name, child] of children.entries()) {
      try { child.kill('SIGINT'); } catch(e){}
    }
    // spawn fresh
    setTimeout(() => { for (const svc of services) spawnService(svc); }, 1000);
  }
});

module.exports = { spawnService };