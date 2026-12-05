import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startTestServer } from './helpers/serverHarness.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BACKEND_ROOT = path.resolve(__dirname, '..');

const OWNER_TOKEN = 'tok_admin_owner';
const ADMIN_TOKEN = 'tok_admin_1';
const TARGET_USER_TOKEN = 'tok_user_target';
const OTHER_USER_TOKEN = 'tok_user_other';
const INITIAL_ADMIN_KEY = 'test_admin_key_2026';

async function apiJson(baseUrl, urlPath, options = {}) {
  const res = await fetch(`${baseUrl}${urlPath}`, options);
  const text = await res.text();
  let body = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = text;
  }
  return { status: res.status, ok: res.ok, body };
}

function bearer(token) {
  return { Authorization: `Bearer ${token}` };
}

describe('R2 Admin API & Authorization Integration Tests', () => {
  let server;
  let issuedKeyToken = '';
  let rotatedAdminKey = '';

  before(async () => {
    const now = Date.now();
    server = await startTestServer({
      adminKey: INITIAL_ADMIN_KEY,
      twitchUserId: '90000',
      adminTwitchUsers: 'admin_broadcaster',
      fixtures: {
        'sessions.json': {
          [OWNER_TOKEN]: {
            userId: '90000',
            username: 'owner_broadcaster',
            displayName: 'OwnerBroadcaster',
            createdAt: now
          },
          [ADMIN_TOKEN]: {
            userId: '90001',
            username: 'admin_broadcaster',
            displayName: 'AdminBroadcaster',
            createdAt: now
          },
          [TARGET_USER_TOKEN]: {
            userId: '10003',
            username: 'target_streamer',
            displayName: 'TargetStreamer',
            createdAt: now
          },
          [OTHER_USER_TOKEN]: {
            userId: '10004',
            username: 'other_streamer',
            displayName: 'OtherStreamer',
            createdAt: now
          }
        },
        'widget_settings.json': {
          'custom-counter': {
            '10004': {
              counterTitle: 'Other Streamer Counter',
              currentCount: 7
            }
          }
        },
        'user_widget_status.json': {
          '10004': {
            'custom-counter': true
          }
        }
      }
    });
  });

  after(async () => {
    if (server) {
      await server.stop();
    }
  });

  it('1. verifies admin via Twitch admin session and Admin Key dual auth paths', async () => {
    const twitchVerify = await apiJson(server.baseUrl, '/api/admin/verify', {
      headers: bearer(ADMIN_TOKEN)
    });
    assert.equal(twitchVerify.status, 200);
    assert.equal(twitchVerify.body.authorized, true);
    assert.equal(twitchVerify.body.isBroadcaster, true);
    assert.equal(twitchVerify.body.authMethod, 'twitch');
    assert.equal(twitchVerify.body.connectedUsername, 'admin_broadcaster');

    const wrongKeyRes = await apiJson(server.baseUrl, '/api/admin/verify-key', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ adminKey: 'wrong_admin_key_999' })
    });
    assert.equal(wrongKeyRes.status, 401);
    assert.equal(wrongKeyRes.body.authorized, false);

    const validKeyRes = await apiJson(server.baseUrl, '/api/admin/verify-key', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ adminKey: INITIAL_ADMIN_KEY })
    });
    assert.equal(validKeyRes.status, 200);
    assert.equal(validKeyRes.body.authorized, true);
    assert.ok(typeof validKeyRes.body.keyToken === 'string' && validKeyRes.body.keyToken.startsWith('ksess_'));
    issuedKeyToken = validKeyRes.body.keyToken;

    const keyVerify = await apiJson(server.baseUrl, '/api/admin/verify', {
      headers: { 'x-admin-key-token': issuedKeyToken }
    });
    assert.equal(keyVerify.status, 200);
    assert.equal(keyVerify.body.authorized, true);
    assert.equal(keyVerify.body.authMethod, 'admin_key');
    assert.equal(keyVerify.body.keyToken, issuedKeyToken);
  });

  it('2. enforces global widget lock and specific-user whitelist with admin bypass', async () => {
    const lockRes = await apiJson(server.baseUrl, '/api/admin/widgets/dbd-perks/global-status', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...bearer(ADMIN_TOKEN)
      },
      body: JSON.stringify({ enabled: false, reason: 'Maintenance test' })
    });
    assert.equal(lockRes.status, 200);
    assert.equal(lockRes.body.success, true);

    const lockedLiveStatus = await apiJson(server.baseUrl, '/api/widgets/dbd-perks/live-status', {
      headers: bearer(TARGET_USER_TOKEN)
    });
    assert.equal(lockedLiveStatus.status, 200);
    assert.equal(lockedLiveStatus.body.globalEnabled, false);
    assert.equal(lockedLiveStatus.body.active, false);
    assert.equal(lockedLiveStatus.body.reason, 'Maintenance test');

    const deniedToggle = await apiJson(server.baseUrl, '/api/user/widgets/dbd-perks/status', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...bearer(TARGET_USER_TOKEN)
      },
      body: JSON.stringify({ enabled: true, user: '10003' })
    });
    assert.equal(deniedToggle.status, 403);
    assert.equal(deniedToggle.body.globallyDisabled, true);

    const unlockRes = await apiJson(server.baseUrl, '/api/admin/widgets/dbd-perks/global-status', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...bearer(ADMIN_TOKEN)
      },
      body: JSON.stringify({ enabled: true })
    });
    assert.equal(unlockRes.status, 200);

    const restoredToggle = await apiJson(server.baseUrl, '/api/user/widgets/dbd-perks/status', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...bearer(TARGET_USER_TOKEN)
      },
      body: JSON.stringify({ enabled: true, user: '10003' })
    });
    assert.equal(restoredToggle.status, 200);
    assert.equal(restoredToggle.body.enabled, true);

    // Specific-user whitelist access control
    const accessRes = await apiJson(server.baseUrl, '/api/admin/widgets/twitch-shoutout/access', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...bearer(ADMIN_TOKEN)
      },
      body: JSON.stringify({ accessMode: 'specific', allowedUsers: ['target_streamer'] })
    });
    assert.equal(accessRes.status, 200);
    assert.equal(accessRes.body.status.accessMode, 'specific');

    const targetOverview = await apiJson(
      server.baseUrl,
      '/api/widgets/status-overview?user=10003&username=target_streamer'
    );
    assert.equal(targetOverview.status, 200);
    assert.equal(targetOverview.body.access['twitch-shoutout'].hasAccess, true);

    const otherOverview = await apiJson(
      server.baseUrl,
      '/api/widgets/status-overview?user=10004&username=other_streamer'
    );
    assert.equal(otherOverview.status, 200);
    assert.equal(otherOverview.body.access['twitch-shoutout'].hasAccess, false);

    const adminOverview = await apiJson(
      server.baseUrl,
      '/api/widgets/status-overview?user=90001&username=admin_broadcaster'
    );
    assert.equal(adminOverview.status, 200);
    assert.equal(adminOverview.body.access['twitch-shoutout'].hasAccess, true);

    const otherEnableRes = await apiJson(server.baseUrl, '/api/user/widgets/twitch-shoutout/status', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...bearer(OTHER_USER_TOKEN)
      },
      body: JSON.stringify({ enabled: true, user: '10004', username: 'other_streamer' })
    });
    assert.equal(otherEnableRes.status, 403);
    assert.equal(otherEnableRes.body.accessDenied, true);

    const targetEnableRes = await apiJson(server.baseUrl, '/api/user/widgets/twitch-shoutout/status', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...bearer(TARGET_USER_TOKEN)
      },
      body: JSON.stringify({ enabled: true, user: '10003', username: 'target_streamer' })
    });
    assert.equal(targetEnableRes.status, 200);
    assert.equal(targetEnableRes.body.success, true);
    assert.equal(targetEnableRes.body.enabled, true);
  });

  it('3. supports isolated widget CRUD (create, read, update, delete)', async () => {
    const createRes = await apiJson(server.baseUrl, '/api/widgets', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...bearer(ADMIN_TOKEN)
      },
      body: JSON.stringify({
        id: 'test-admin-widget',
        name: 'Test Admin Widget',
        html: '<div>hi</div>',
        css: 'div { color: red; }',
        js: 'console.log("ok");',
        fields: '{}'
      })
    });
    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.success, true);
    assert.equal(createRes.body.widget.id, 'test-admin-widget');

    const getCreated = await apiJson(server.baseUrl, '/api/widgets/test-admin-widget');
    assert.equal(getCreated.status, 200);
    assert.equal(getCreated.body.name, 'Test Admin Widget');
    assert.equal(getCreated.body.html, '<div>hi</div>');

    const updateRes = await apiJson(server.baseUrl, '/api/widgets/test-admin-widget', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...bearer(ADMIN_TOKEN)
      },
      body: JSON.stringify({
        name: 'Updated Admin Widget',
        html: '<div>updated</div>'
      })
    });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.success, true);

    const getUpdated = await apiJson(server.baseUrl, '/api/widgets/test-admin-widget');
    assert.equal(getUpdated.status, 200);
    assert.equal(getUpdated.body.name, 'Updated Admin Widget');
    assert.equal(getUpdated.body.html, '<div>updated</div>');

    const deleteRes = await apiJson(server.baseUrl, '/api/widgets/test-admin-widget', {
      method: 'DELETE',
      headers: bearer(ADMIN_TOKEN)
    });
    assert.equal(deleteRes.status, 200);
    assert.equal(deleteRes.body.success, true);

    const getDeleted = await apiJson(server.baseUrl, '/api/widgets/test-admin-widget');
    assert.equal(getDeleted.status, 404);

    // Ensure production public/widgets was never touched
    assert.equal(fs.existsSync(path.join(BACKEND_ROOT, 'public', 'widgets', 'test-admin-widget')), false);
  });

  it('4. promotes and revokes admin roles with immediate session sync and owner protection', async () => {
    const listBefore = await apiJson(server.baseUrl, '/api/admin/admins', {
      headers: bearer(ADMIN_TOKEN)
    });
    assert.equal(listBefore.status, 200);
    assert.equal(listBefore.body.success, true);
    assert.ok(listBefore.body.admins.some((a) => a.userId === '90000' && a.isOwner));
    assert.ok(listBefore.body.admins.some((a) => a.username === 'admin_broadcaster'));

    const promoteRes = await apiJson(server.baseUrl, '/api/admin/admins', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...bearer(ADMIN_TOKEN)
      },
      body: JSON.stringify({ username: 'target_streamer', note: 'Mod' })
    });
    assert.equal(promoteRes.status, 200);
    assert.equal(promoteRes.body.success, true);

    const targetMePromoted = await apiJson(server.baseUrl, '/api/auth/me', {
      headers: bearer(TARGET_USER_TOKEN)
    });
    assert.equal(targetMePromoted.status, 200);
    assert.equal(targetMePromoted.body.user.isAdmin, true);

    const targetVerifyPromoted = await apiJson(server.baseUrl, '/api/admin/verify', {
      headers: bearer(TARGET_USER_TOKEN)
    });
    assert.equal(targetVerifyPromoted.status, 200);
    assert.equal(targetVerifyPromoted.body.authorized, true);

    const revokeRes = await apiJson(server.baseUrl, '/api/admin/admins/target_streamer', {
      method: 'DELETE',
      headers: bearer(ADMIN_TOKEN)
    });
    assert.equal(revokeRes.status, 200);
    assert.equal(revokeRes.body.success, true);

    const revokedFile = path.join(server.dataDir, 'revoked_admins.json');
    assert.ok(fs.existsSync(revokedFile));
    const revokedList = JSON.parse(fs.readFileSync(revokedFile, 'utf8'));
    assert.ok(revokedList.includes('target_streamer'));

    const targetMeRevoked = await apiJson(server.baseUrl, '/api/auth/me', {
      headers: bearer(TARGET_USER_TOKEN)
    });
    assert.equal(targetMeRevoked.status, 200);
    assert.equal(targetMeRevoked.body.user.isAdmin, false);

    const targetUsersDenied = await apiJson(server.baseUrl, '/api/admin/users', {
      headers: bearer(TARGET_USER_TOKEN)
    });
    assert.equal(targetUsersDenied.status, 403);

    // Owner protection
    const revokeOwnerById = await apiJson(server.baseUrl, '/api/admin/admins/90000', {
      method: 'DELETE',
      headers: bearer(ADMIN_TOKEN)
    });
    assert.equal(revokeOwnerById.status, 400);

    const revokeOwnerByName = await apiJson(server.baseUrl, '/api/admin/admins/legionxiz', {
      method: 'DELETE',
      headers: bearer(ADMIN_TOKEN)
    });
    assert.equal(revokeOwnerByName.status, 400);
  });

  it('5. manages members with owner/self-delete protection and cascading user deletion', async () => {
    const usersRes = await apiJson(server.baseUrl, '/api/admin/users', {
      headers: bearer(ADMIN_TOKEN)
    });
    assert.equal(usersRes.status, 200);
    assert.ok(Array.isArray(usersRes.body));

    const ownerUser = usersRes.body.find((u) => u.userId === '90000');
    const otherUser = usersRes.body.find((u) => u.userId === '10004');
    assert.ok(ownerUser && ownerUser.isOwner === true && ownerUser.isAdmin === true);
    assert.ok(otherUser && otherUser.configuredWidgetsCount >= 1);

    const deleteOwnerRes = await apiJson(server.baseUrl, '/api/admin/users/90000', {
      method: 'DELETE',
      headers: bearer(ADMIN_TOKEN)
    });
    assert.equal(deleteOwnerRes.status, 403);

    const selfDeleteRes = await apiJson(server.baseUrl, '/api/admin/users/90001', {
      method: 'DELETE',
      headers: bearer(ADMIN_TOKEN)
    });
    assert.equal(selfDeleteRes.status, 400);

    const deleteOtherRes = await apiJson(server.baseUrl, '/api/admin/users/10004', {
      method: 'DELETE',
      headers: bearer(ADMIN_TOKEN)
    });
    assert.equal(deleteOtherRes.status, 200);
    assert.equal(deleteOtherRes.body.success, true);

    const otherMeAfter = await apiJson(server.baseUrl, '/api/auth/me', {
      headers: bearer(OTHER_USER_TOKEN)
    });
    assert.equal(otherMeAfter.status, 200);
    assert.equal(otherMeAfter.body.loggedIn, false);

    const usersAfter = await apiJson(server.baseUrl, '/api/admin/users', {
      headers: bearer(ADMIN_TOKEN)
    });
    assert.equal(usersAfter.status, 200);
    assert.equal(usersAfter.body.some((u) => u.userId === '10004'), false);

    // Seeded user settings should also have been wiped
    const otherSettingsAfter = await apiJson(
      server.baseUrl,
      '/api/widgets/custom-counter/settings?user=10004'
    );
    assert.equal(otherSettingsAfter.status, 200);
    assert.notEqual(otherSettingsAfter.body.counterTitle, 'Other Streamer Counter');
  });

  it('6. manages Admin Key lifecycle: inspect, revoke session, rotate key in temp env, toggle disable/enable', async () => {
    const managerRes = await apiJson(server.baseUrl, '/api/admin/key-manager', {
      headers: bearer(ADMIN_TOKEN)
    });
    assert.equal(managerRes.status, 200);
    assert.equal(managerRes.body.success, true);
    assert.equal(managerRes.body.enabled, true);
    assert.equal(managerRes.body.currentKey, INITIAL_ADMIN_KEY);
    assert.ok(managerRes.body.sessions.some((s) => s.id === issuedKeyToken));

    const revokeSessionRes = await apiJson(
      server.baseUrl,
      `/api/admin/key-manager/sessions/${encodeURIComponent(issuedKeyToken)}`,
      {
        method: 'DELETE',
        headers: bearer(ADMIN_TOKEN)
      }
    );
    assert.equal(revokeSessionRes.status, 200);
    assert.equal(revokeSessionRes.body.success, true);

    const revokedKeyUse = await apiJson(server.baseUrl, '/api/admin/users', {
      headers: { 'x-admin-key-token': issuedKeyToken }
    });
    assert.equal(revokedKeyUse.status, 403);
    assert.equal(revokedKeyUse.body.isKeyRevoked, true);

    const realEnvPath = path.join(BACKEND_ROOT, '.env');
    const hadRealEnv = fs.existsSync(realEnvPath);
    const realEnvBefore = hadRealEnv ? fs.readFileSync(realEnvPath, 'utf8') : null;

    const rotateRes = await apiJson(server.baseUrl, '/api/admin/key-manager/rotate-key', {
      method: 'POST',
      headers: bearer(ADMIN_TOKEN)
    });
    assert.equal(rotateRes.status, 200);
    assert.equal(rotateRes.body.success, true);
    assert.ok(typeof rotateRes.body.newKey === 'string' && rotateRes.body.newKey.startsWith('FC_'));
    rotatedAdminKey = rotateRes.body.newKey;

    const tempEnvContent = fs.readFileSync(server.envFile, 'utf8');
    assert.ok(tempEnvContent.includes(`ADMIN_KEY=${rotatedAdminKey}`));

    if (hadRealEnv) {
      assert.equal(fs.readFileSync(realEnvPath, 'utf8'), realEnvBefore);
    } else {
      assert.equal(fs.existsSync(realEnvPath), false);
    }

    const disableRes = await apiJson(server.baseUrl, '/api/admin/key-manager/toggle', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...bearer(ADMIN_TOKEN)
      },
      body: JSON.stringify({ enabled: false })
    });
    assert.equal(disableRes.status, 200);
    assert.equal(disableRes.body.enabled, false);

    const verifyKeyDisabled = await apiJson(server.baseUrl, '/api/admin/verify-key', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ adminKey: rotatedAdminKey })
    });
    assert.equal(verifyKeyDisabled.status, 403);

    const rawKeyDisabled = await apiJson(server.baseUrl, '/api/admin/key-manager', {
      headers: { 'x-admin-key': rotatedAdminKey }
    });
    assert.equal(rawKeyDisabled.status, 403);

    const reEnableRes = await apiJson(server.baseUrl, '/api/admin/key-manager/toggle', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...bearer(ADMIN_TOKEN)
      },
      body: JSON.stringify({ enabled: true })
    });
    assert.equal(reEnableRes.status, 200);
    assert.equal(reEnableRes.body.enabled, true);
  });

  it('7. executes admin support ticket, announcement, and DBD perks operations via Twitch admin session', async () => {
    // Support Tickets lifecycle
    const reportRes = await apiJson(server.baseUrl, '/api/support/report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        category: 'bug',
        subject: 'Admin triage check',
        description: 'Testing admin ticket workflow',
        username: 'target_streamer'
      })
    });
    assert.equal(reportRes.status, 200);
    assert.equal(reportRes.body.success, true);
    const ticketId = reportRes.body.ticketId;

    const listPendingRes = await apiJson(server.baseUrl, '/api/support/tickets?status=pending', {
      headers: bearer(ADMIN_TOKEN)
    });
    assert.equal(listPendingRes.status, 200);
    assert.equal(listPendingRes.body.success, true);
    assert.ok(listPendingRes.body.counts && listPendingRes.body.counts.pending >= 1);
    assert.ok(listPendingRes.body.tickets.some((t) => t.ticketId === ticketId));

    const updateTicketRes = await apiJson(server.baseUrl, `/api/support/tickets/${ticketId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...bearer(ADMIN_TOKEN)
      },
      body: JSON.stringify({ status: 'resolved', adminReply: 'Fixed' })
    });
    assert.equal(updateTicketRes.status, 200);
    assert.equal(updateTicketRes.body.ticket.status, 'resolved');
    assert.equal(updateTicketRes.body.ticket.adminReply, 'Fixed');

    const deleteTicketRes = await apiJson(server.baseUrl, `/api/support/tickets/${ticketId}`, {
      method: 'DELETE',
      headers: bearer(ADMIN_TOKEN)
    });
    assert.equal(deleteTicketRes.status, 200);
    assert.equal(deleteTicketRes.body.success, true);

    // Announcements admin update
    const annPayload = {
      id: 'v1.6.0-admin-test',
      version: '1.6.0',
      title: 'Admin Test Announcement',
      subtitle: 'Published from admin test',
      sections: []
    };
    const postAnnRes = await apiJson(server.baseUrl, '/api/admin/announcements', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...bearer(ADMIN_TOKEN)
      },
      body: JSON.stringify(annPayload)
    });
    assert.equal(postAnnRes.status, 200);
    assert.equal(postAnnRes.body.success, true);

    const latestAnnRes = await apiJson(server.baseUrl, '/api/announcements/latest');
    assert.equal(latestAnnRes.status, 200);
    assert.equal(latestAnnRes.body.id, 'v1.6.0-admin-test');
    assert.equal(latestAnnRes.body.title, 'Admin Test Announcement');

    // DBD Perks add & delete
    const addPerkRes = await apiJson(server.baseUrl, '/api/admin/dbd-perks', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...bearer(ADMIN_TOKEN)
      },
      body: JSON.stringify({
        name: 'Test Admin Perk',
        role: 'survivor',
        character: 'Dwight Fairfield',
        description: 'Custom admin test perk'
      })
    });
    assert.equal(addPerkRes.status, 200);
    assert.equal(addPerkRes.body.success, true);
    assert.equal(addPerkRes.body.perk.id, 'test-admin-perk');

    const delPerkRes = await apiJson(server.baseUrl, '/api/admin/dbd-perks/survivor/test-admin-perk', {
      method: 'DELETE',
      headers: bearer(ADMIN_TOKEN)
    });
    assert.equal(delPerkRes.status, 200);
    assert.equal(delPerkRes.body.success, true);
    assert.equal(
      delPerkRes.body.data.survivor.some((p) => p.id === 'test-admin-perk'),
      false
    );
  });
});
