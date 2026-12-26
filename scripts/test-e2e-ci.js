#!/usr/bin/env node
/**
 * Sobe o Eleventy, espera o servidor e roda o Cypress.
 * Usado por `pnpm test:e2e:ci` no verify e no pre-push.
 */
import {spawn} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';

const SERVER_URL = 'http://localhost:8080/';
const START_TIMEOUT_MS = 60_000;
const pnpm = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm';
let server;

async function serverIsUp() {
  try {
    const response = await fetch(SERVER_URL, {signal: AbortSignal.timeout(1000)});
    return response.ok;
  } catch {
    return false;
  }
}

async function waitForServer() {
  const deadline = Date.now() + START_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (await serverIsUp()) return;
    await delay(250);
  }
  throw new Error(`Eleventy não respondeu em ${SERVER_URL} em ${START_TIMEOUT_MS / 1000}s`);
}

function stopServer() {
  if (!server || server.exitCode !== null) return;
  try {
    if (process.platform === 'win32') server.kill();
    else process.kill(-server.pid, 'SIGTERM');
  } catch {
    server.kill();
  }
}

function runCypress() {
  return new Promise((resolve, reject) => {
    const cypress = spawn(pnpm, ['exec', 'cypress', 'run', '--browser', 'chrome'], {stdio: 'inherit'});
    cypress.on('error', reject);
    cypress.on('exit', code => resolve(code ?? 1));
  });
}

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    stopServer();
    process.exit(1);
  });
}

try {
  if (await serverIsUp()) {
    throw new Error(`Porta 8080 já em uso em ${SERVER_URL}; pare o servidor de dev antes de rodar os e2e.`);
  }

  server = spawn(pnpm, ['exec', 'eleventy', '--serve', '--port=8080'], {
    stdio: 'inherit',
    detached: process.platform !== 'win32',
    env: {...process.env, ELEVENTY_ENV: 'development'}
  });
  await waitForServer();
  process.exitCode = await runCypress();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  stopServer();
}
