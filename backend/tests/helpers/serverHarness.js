import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BACKEND_ROOT = path.resolve(__dirname, '..', '..');
const SERVER_ENTRY = path.join(BACKEND_ROOT, 'server.js');
const SOURCE_WIDGETS_DIR = path.join(BACKEND_ROOT, 'public', 'widgets');

function writeJson(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

function defaultFixtures(options = {}) {
  const adminKey = options.adminKey || 'test_admin_key_2026';
  return {
    'sessions.json': options.sessions ?? {},
    'overlay_tokens.json': options.overlayTokens ?? {},
    'dbd_perks.json': options.dbdPerks ?? {
      updatedAt: '2026-01-01T00:00:00.000Z',
      total: 2,
      survivorCount: 1,
      killerCount: 1,
      survivor: [
        {
          id: 'sprint-burst',
          name: 'Sprint Burst',
          role: 'survivor',
          character: 'Meg Thomas',
          icon: '',
          description: 'Run fast for 3 seconds.'
        }
      ],
      killer: [
        {
          id: 'barbecue-and-chilli',
          name: 'Barbecue & Chilli',
          role: 'killer',
          character: 'The Cannibal',
          icon: '',
          description: 'Reveal distant survivor auras.'
        }
      ]
    },
    'dbd_killers.json': options.dbdKillers ?? [
      { id: 'trapper', name: 'The Trapper', img: '' }
    ],
    'valorant_agents.json': options.valorantAgents ?? {
      agents: [],
      total: 0,
      roles: {}
    },
    'announcements.json': options.announcements ?? {
      version: '1.5.0',
      title: 'Test Announcement',
      items: []
    },
    'admin_key_config.json': options.adminKeyConfig ?? {
      enabled: true,
      currentKey: adminKey,
      sessions: []
    },
    'global_widget_status.json': options.globalWidgetStatus ?? {},
    'user_widget_status.json': options.userWidgetStatus ?? {},
    'widget_settings.json': options.widgetSettings ?? {},
    'widget_store.json': options.widgetStore ?? {},
    'roll_history.json': options.rollHistory ?? {},
    'stream_chatters.json': options.streamChatters ?? {},
    'shared_counter_rooms.json': options.sharedCounterRooms ?? {},
    'support_reports.json': options.supportReports ?? [],
    'admin_users.json': options.adminUsers ?? [],
    'revoked_admins.json': options.revokedAdmins ?? [],
    'tokens.json': options.tokens ?? {},
    'spotify_tokens.json': options.spotifyTokens ?? {},
    'spotify_queue.json': options.spotifyQueue ?? []
  };
}

async function removeDirWithRetry(targetDir, attempts = 8) {
  for (let i = 0; i < attempts; i++) {
    try {
      if (fs.existsSync(targetDir)) {
        fs.rmSync(targetDir, { recursive: true, force: true });
      }
      return;
    } catch (err) {
      if (i === attempts - 1) throw err;
      await new Promise((r) => setTimeout(r, 75));
    }
  }
}

async function waitForServerReady(baseUrl, child, getLogs, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) {
      throw new Error(`Backend test server exited prematurely (${child.exitCode}).\n${getLogs()}`);
    }
    try {
      const res = await fetch(`${baseUrl}/api/auth/me`);
      if (res.ok) {
        return;
      }
    } catch {
      // Server not accepting connections yet
    }
    await new Promise((r) => setTimeout(r, 75));
  }
  throw new Error(`Timed out waiting for backend test server at ${baseUrl}.\n${getLogs()}`);
}

export async function startTestServer(options = {}) {
  const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'solocast-test-'));
  const dataDir = path.join(tempRoot, 'data');
  const widgetsDir = path.join(tempRoot, 'widgets');
  const envFile = path.join(tempRoot, '.env');

  fs.mkdirSync(dataDir, { recursive: true });
  if (fs.existsSync(SOURCE_WIDGETS_DIR)) {
    fs.cpSync(SOURCE_WIDGETS_DIR, widgetsDir, { recursive: true });
  } else {
    fs.mkdirSync(widgetsDir, { recursive: true });
  }

  const fixtures = {
    ...defaultFixtures(options),
    ...(options.fixtures || {})
  };
  for (const [filename, content] of Object.entries(fixtures)) {
    writeJson(path.join(dataDir, filename), content);
  }

  const adminKey = options.adminKey || 'test_admin_key_2026';
  const twitchUserId = options.twitchUserId ?? '90000';
  const adminTwitchUsers = options.adminTwitchUsers ?? 'admin_broadcaster';

  const envContent = [
    'PORT=0',
    `TWITCH_USER_ID=${twitchUserId}`,
    `ADMIN_TWITCH_USERS=${adminTwitchUsers}`,
    `ADMIN_KEY=${adminKey}`,
    'MONGODB_URI='
  ].join('\n') + '\n';
  fs.writeFileSync(envFile, envContent, 'utf8');

  const childEnv = {
    ...process.env,
    PORT: '0',
    SOLOCAST_DATA_DIR: dataDir,
    SOLOCAST_WIDGETS_DIR: widgetsDir,
    SOLOCAST_ENV_FILE: envFile,
    SOLOCAST_SKIP_DOTENV: '1',
    SOLOCAST_DISABLE_FILE_LOG: '1',
    MONGODB_URI: '',
    TWITCH_USER_ID: String(twitchUserId),
    ADMIN_TWITCH_USERS: String(adminTwitchUsers),
    ADMIN_KEY: String(adminKey),
    TWITCH_CLIENT_ID: '',
    TWITCH_CLIENT_SECRET: '',
    SPOTIFY_CLIENT_ID: '',
    SPOTIFY_CLIENT_SECRET: '',
    ...(options.env || {})
  };

  const child = spawn(process.execPath, [SERVER_ENTRY], {
    cwd: BACKEND_ROOT,
    env: childEnv,
    stdio: ['ignore', 'pipe', 'pipe']
  });

  let stdout = '';
  let stderr = '';
  const getLogs = () => `--- stdout ---\n${stdout}\n--- stderr ---\n${stderr}`;

  const portPromise = new Promise((resolve, reject) => {
    let resolved = false;
    const timeout = setTimeout(() => {
      if (!resolved) {
        resolved = true;
        reject(new Error(`Timed out waiting for listening port from backend.\n${getLogs()}`));
      }
    }, options.startupTimeoutMs || 15000);

    child.stdout.on('data', (chunk) => {
      const text = chunk.toString();
      stdout += text;
      const match = stdout.match(/http:\/\/localhost:(\d+)/);
      if (match && !resolved) {
        const port = Number(match[1]);
        if (port > 0) {
          resolved = true;
          clearTimeout(timeout);
          resolve(port);
        }
      }
    });

    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
    });

    child.once('exit', (code) => {
      if (!resolved) {
        resolved = true;
        clearTimeout(timeout);
        reject(new Error(`Backend process exited (${code}) before listening.\n${getLogs()}`));
      }
    });
  });

  let stopped = false;
  const stop = async () => {
    if (stopped) return;
    stopped = true;
    try {
      if (child.exitCode === null) {
        await new Promise((resolve) => {
          const killTimer = setTimeout(() => {
            try {
              child.kill('SIGKILL');
            } catch {
              // ignore
            }
          }, 2000);
          child.once('exit', () => {
            clearTimeout(killTimer);
            resolve();
          });
          try {
            child.kill('SIGTERM');
          } catch {
            clearTimeout(killTimer);
            resolve();
          }
        });
      }
    } finally {
      await removeDirWithRetry(tempRoot);
    }
  };

  try {
    const port = await portPromise;
    const baseUrl = `http://127.0.0.1:${port}`;
    await waitForServerReady(baseUrl, child, getLogs, options.startupTimeoutMs || 15000);
    return {
      baseUrl,
      port,
      dataDir,
      widgetsDir,
      envFile,
      tempRoot,
      child,
      stop
    };
  } catch (err) {
    await stop().catch(() => {});
    throw err;
  }
}
