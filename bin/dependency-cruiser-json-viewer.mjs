#!/usr/bin/env node
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

import chokidar from 'chokidar';
import open from 'open';
import handler from 'serve-handler';
import { Server as SocketIoServer } from 'socket.io';

const DEFAULT_PORT = 7347;
const MAX_PORT = 65535;
const DEFAULT_HOST = 'localhost';
const CRUISE_RESULT_CHANGED_EVENT = 'cruise-result:changed';
const CRUISE_RESULT_SOCKET_PATH = '/api/cruise-result-socket.io';

const { values, positionals } = parseArgs({
  args: process.argv.slice(2),
  options: {
    port: { type: 'string', short: 'p' },
    host: { type: 'string', short: 'h' },
    watch: { type: 'boolean', short: 'w' },
    'no-open': { type: 'boolean' },
    'workspace-settings': { type: 'string' },
    help: { type: 'boolean' },
  },
  allowPositionals: true,
});

function printUsage() {
  console.error(
    `Usage:
  dependency-cruiser-json-viewer <path-to-cruise-result.json> [options]
  dependency-cruiser-json-viewer [options] < cruise-result.json
  … | dependency-cruiser-json-viewer [options]

Options:
  --port, -p              HTTP port: number or auto (default: auto, tries ${DEFAULT_PORT} then next free)
  --host, -h              Bind host (default: ${DEFAULT_HOST})
  --watch, -w             Watch cruise JSON file and notify the UI to reload (file path mode only)
  --no-open               Do not open the viewer in the default browser
  --workspace-settings    Path to a saved workspace JSON applied once on startup (not watched)
`,
  );
}

/**
 * @param {string} filePath
 * @param {string} label
 */
function assertJsonFile(filePath, label) {
  if (!fs.existsSync(filePath)) {
    console.error(`Error: ${label} file not found: ${filePath}`);
    process.exit(1);
  }

  const stat = fs.statSync(filePath);
  if (!stat.isFile()) {
    console.error(`Error: ${label} is not a file: ${filePath}`);
    process.exit(1);
  }

  if (!filePath.endsWith('.json')) {
    console.error(`Error: expected a .json file for ${label}: ${filePath}`);
    process.exit(1);
  }
}

/**
 * @returns {Promise<Buffer>}
 */
function readStdinToBuffer() {
  return new Promise((resolve, reject) => {
    /** @type {Buffer[]} */
    const chunks = [];
    process.stdin.on('data', chunk => {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    });
    process.stdin.on('end', () => {
      resolve(Buffer.concat(chunks));
    });
    process.stdin.on('error', reject);
  });
}

if (values.help) {
  printUsage();
  process.exit(0);
}

const stdinMode = positionals.length === 0;

if (stdinMode && process.stdin.isTTY) {
  console.error('Error: provide a path to cruise-result.json, or pipe cruise JSON on stdin');
  printUsage();
  process.exit(1);
}

const watchMode = values.watch === true;

if (stdinMode && watchMode) {
  console.error('Error: --watch is not supported when reading cruise result from stdin');
  process.exit(1);
}

const cruiseJsonPath = stdinMode ? null : path.resolve(positionals[0]);
const shouldOpenBrowser = !values['no-open'] && process.env.BROWSER !== 'none';
const workspaceSettingsPath = values['workspace-settings'] != null ? path.resolve(values['workspace-settings']) : null;
const initialWorkspaceSettings = workspaceSettingsPath != null;

if (cruiseJsonPath != null) {
  assertJsonFile(cruiseJsonPath, 'cruise result');
}

if (workspaceSettingsPath != null) {
  assertJsonFile(workspaceSettingsPath, 'workspace settings');
}

const portRaw = values.port;
const portAuto = portRaw === undefined || portRaw === 'auto';
/** @type {number} */
let port = DEFAULT_PORT;

if (!portAuto) {
  port = Number(portRaw);
  if (!Number.isInteger(port) || port < 1 || port > MAX_PORT) {
    console.error(`Error: invalid port: ${portRaw ?? ''}`);
    process.exit(1);
  }
}

const portExplicit = !portAuto;
const host = values.host ?? DEFAULT_HOST;
/** @type {number} */
let listenPort = port;

/** URL for the bound listen address (IPv6 host wrapped in brackets). */
function listenUrl() {
  const hostForUrl = host.includes(':') ? `[${host}]` : host;
  return `http://${hostForUrl}:${listenPort}`;
}

const distDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '../dist');

if (!fs.existsSync(distDir)) {
  console.error(`Error: dist directory not found at ${distDir}. Run npm run build first.`);
  process.exit(1);
}

/**
 * @param {number} busyPort
 * @returns {never}
 */
function exitPortInUse(busyPort) {
  console.error(`Error: port ${busyPort} is already in use`);
  process.exit(1);
}

/**
 * @returns {never}
 */
function exitNoFreePort() {
  console.error(`Error: no free port found between ${DEFAULT_PORT + 1} and ${MAX_PORT}`);
  process.exit(1);
}

async function main() {
  /** @type {Buffer | null} */
  let cruiseResultBody = null;

  if (stdinMode) {
    cruiseResultBody = await readStdinToBuffer();
  }

  const server = http.createServer(async (req, res) => {
    const { pathname } = new URL(req.url ?? '/', listenUrl());

    if (pathname === '/envs.js') {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.end(`window.envs = { watch: ${watchMode}, initialWorkspaceSettings: ${initialWorkspaceSettings} };\n`);
      return;
    }

    if (pathname === '/cruise-result.json') {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      if (cruiseResultBody != null) {
        res.end(cruiseResultBody);
        return;
      }
      fs.createReadStream(/** @type {string} */ (cruiseJsonPath)).pipe(res);
      return;
    }

    if (pathname === '/workspace-settings.json') {
      if (workspaceSettingsPath == null) {
        res.statusCode = 404;
        res.end('Not found');
        return;
      }
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      fs.createReadStream(workspaceSettingsPath).pipe(res);
      return;
    }

    await handler(req, res, {
      public: distDir,
      rewrites: [{ source: '**', destination: '/index.html' }],
    });
  });

  /** @type {import('socket.io').Server | undefined} */
  let io;

  if (watchMode && cruiseJsonPath != null) {
    io = new SocketIoServer(server, { path: CRUISE_RESULT_SOCKET_PATH });
    const cruiseJsonWatcher = chokidar.watch(cruiseJsonPath, {
      ignoreInitial: true,
      awaitWriteFinish: { stabilityThreshold: 200, pollInterval: 50 },
    });
    cruiseJsonWatcher.on('all', eventName => {
      if (eventName === 'add' || eventName === 'change') {
        io?.emit(CRUISE_RESULT_CHANGED_EVENT);
      }
    });
    server.on('close', () => {
      void cruiseJsonWatcher.close();
      void io?.close();
    });
  }

  function onListening() {
    const url = listenUrl();
    const watchSuffix = watchMode ? ' (watch)' : '';
    console.log(`dependency-cruiser-json-viewer is running at ${url}${watchSuffix}`);

    if (shouldOpenBrowser) {
      // Failures are ignored so the server keeps running; URL is already printed above.
      void open(url).catch(() => {});
    }
  }

  /**
   * @param {number} candidatePort
   */
  function listenOn(candidatePort) {
    listenPort = candidatePort;
    server.listen(candidatePort, host, onListening);
  }

  function listenOnNextCandidate() {
    const candidatePort = listenPort + 1;
    if (candidatePort > MAX_PORT) {
      exitNoFreePort();
    }
    // listen(..., cb) registers once('listening'); a failed bind leaves it attached.
    server.removeListener('listening', onListening);
    listenOn(candidatePort);
  }

  /**
   * @param {NodeJS.ErrnoException} err
   */
  function handleServerError(err) {
    if (err.code !== 'EADDRINUSE') {
      console.error(`Error: ${err.message}`);
      process.exit(1);
    }

    if (portExplicit) {
      exitPortInUse(listenPort);
    }

    listenOnNextCandidate();
  }

  server.on('error', err => {
    handleServerError(err);
  });

  listenOn(port);
}

void main().catch(err => {
  console.error(`Error: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
