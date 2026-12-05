import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from './helpers/serverHarness.js';

describe('R1 Standard User Backend Integration Tests', () => {
  let server;
  let baseUrl;
  let activeOverlayToken;
  let userATicketId;

  const USER_A = {
    token: 'tok_user_a',
    userId: '10001',
    username: 'standard_user_a',
    displayName: 'StandardUserA',
    isAdmin: false,
    createdAt: Date.now()
  };

  const USER_B = {
    token: 'tok_user_b',
    userId: '10002',
    username: 'standard_user_b',
    displayName: 'StandardUserB',
    isAdmin: false,
    createdAt: Date.now()
  };

  const ADMIN_USER = {
    token: 'tok_admin_1',
    userId: '90001',
    username: 'admin_broadcaster',
    displayName: 'AdminBroadcaster',
    isAdmin: true,
    createdAt: Date.now()
  };

  async function api(path, options = {}) {
    const { method = 'GET', token, body, headers = {} } = options;
    const reqHeaders = { ...headers };
    if (token) {
      reqHeaders['Authorization'] = `Bearer ${token}`;
    }
    if (body !== undefined && !reqHeaders['Content-Type']) {
      reqHeaders['Content-Type'] = 'application/json';
    }
    const res = await fetch(`${baseUrl}${path}`, {
      method,
      headers: reqHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
    const text = await res.text();
    let json = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = text;
    }
    return { status: res.status, ok: res.ok, data: json };
  }

  before(async () => {
    server = await startTestServer({
      sessions: {
        [USER_A.token]: USER_A,
        [USER_B.token]: USER_B,
        [ADMIN_USER.token]: ADMIN_USER
      }
    });
    baseUrl = server.baseUrl;
  });

  after(async () => {
    await server?.stop();
  });

  it('1. enforces unauthenticated boundaries on user & protected endpoints', async () => {
    const me = await api('/api/auth/me');
    assert.equal(me.status, 200);
    assert.deepEqual(me.data, { loggedIn: false });

    const getToken = await api('/api/user/overlay-token');
    assert.equal(getToken.status, 401);
    assert.equal(getToken.data.loggedIn, false);

    const regenToken = await api('/api/user/overlay-token/regenerate', { method: 'POST' });
    assert.equal(regenToken.status, 401);
    assert.equal(regenToken.data.loggedIn, false);

    const spotifyAuth = await api('/api/spotify/auth-url');
    assert.equal(spotifyAuth.status, 401);
    assert.equal(spotifyAuth.data.loggedIn, false);

    const spotifyReq = await api('/api/spotify/request', {
      method: 'POST',
      body: { query: 'test song' }
    });
    assert.equal(spotifyReq.status, 401);
    assert.equal(spotifyReq.data.loggedIn, false);

    // Rejects legacy ?user= spoofing without token or session
    const liveStatus = await api('/api/widgets/dbd-perks/live-status?user=10001');
    assert.equal(liveStatus.status, 401);
    assert.equal(liveStatus.data.active, false);
  });

  it('2. manages standard user session & overlay token lifecycle', async () => {
    const me = await api('/api/auth/me', { token: USER_A.token });
    assert.equal(me.status, 200);
    assert.equal(me.data.loggedIn, true);
    assert.equal(me.data.user.userId, USER_A.userId);
    assert.equal(me.data.user.username, USER_A.username);
    assert.equal(me.data.user.isAdmin, false);
    assert.ok(me.data.user.overlayToken.startsWith('sec_'));

    const oldToken = me.data.user.overlayToken;

    const getTokenRes = await api('/api/user/overlay-token', { token: USER_A.token });
    assert.equal(getTokenRes.status, 200);
    assert.equal(getTokenRes.data.overlayToken, oldToken);

    const resolveOld = await api(`/api/overlay/resolve?token=${encodeURIComponent(oldToken)}`);
    assert.equal(resolveOld.status, 200);
    assert.equal(resolveOld.data.valid, true);
    assert.equal(resolveOld.data.userId, USER_A.userId);
    assert.equal(resolveOld.data.username, USER_A.username);

    const regen = await api('/api/user/overlay-token/regenerate', {
      method: 'POST',
      token: USER_A.token
    });
    assert.equal(regen.status, 200);
    assert.equal(regen.data.success, true);
    assert.ok(regen.data.overlayToken.startsWith('sec_'));
    assert.notEqual(regen.data.overlayToken, oldToken);

    activeOverlayToken = regen.data.overlayToken;

    const resolveRevoked = await api(`/api/overlay/resolve?token=${encodeURIComponent(oldToken)}`);
    assert.equal(resolveRevoked.status, 401);
    assert.equal(resolveRevoked.data.valid, false);

    const resolveNew = await api(`/api/overlay/resolve?token=${encodeURIComponent(activeOverlayToken)}`);
    assert.equal(resolveNew.status, 200);
    assert.equal(resolveNew.data.valid, true);
    assert.equal(resolveNew.data.userId, USER_A.userId);
  });

  it('3. handles standard user widget status overview, toggle & live-status', async () => {
    const overview = await api(
      `/api/widgets/status-overview?user=${USER_A.userId}&username=${USER_A.username}`,
      { token: USER_A.token }
    );
    assert.equal(overview.status, 200);
    assert.equal(overview.data.user['dbd-perks'], false);
    assert.equal(overview.data.access['dbd-perks'].hasAccess, true);

    const enableRes = await api('/api/user/widgets/dbd-perks/status', {
      method: 'POST',
      token: USER_A.token,
      body: { enabled: true, user: USER_A.userId }
    });
    assert.equal(enableRes.status, 200);
    assert.equal(enableRes.data.success, true);
    assert.equal(enableRes.data.enabled, true);

    const liveOn = await api(`/api/widgets/dbd-perks/live-status?token=${encodeURIComponent(activeOverlayToken)}`);
    assert.equal(liveOn.status, 200);
    assert.equal(liveOn.data.widgetId, 'dbd-perks');
    assert.equal(liveOn.data.active, true);
    assert.equal(liveOn.data.globalEnabled, true);
    assert.equal(liveOn.data.userAllowed, true);
    assert.equal(liveOn.data.userEnabled, true);

    const disableRes = await api('/api/user/widgets/dbd-perks/status', {
      method: 'POST',
      token: USER_A.token,
      body: { enabled: false, user: USER_A.userId }
    });
    assert.equal(disableRes.status, 200);
    assert.equal(disableRes.data.enabled, false);

    const liveOff = await api(`/api/widgets/dbd-perks/live-status?token=${encodeURIComponent(activeOverlayToken)}`);
    assert.equal(liveOff.status, 200);
    assert.equal(liveOff.data.active, false);
    assert.equal(liveOff.data.userEnabled, false);
  });

  it('4. isolates per-user widget settings between Standard User A and User B', async () => {
    const saveA = await api('/api/widgets/custom-counter/settings', {
      method: 'POST',
      token: USER_A.token,
      body: {
        user: USER_A.userId,
        settings: { counterTitle: 'UserA Wins' }
      }
    });
    assert.equal(saveA.status, 200);
    assert.equal(saveA.data.success, true);

    const saveB = await api('/api/widgets/custom-counter/settings', {
      method: 'POST',
      token: USER_B.token,
      body: {
        user: USER_B.userId,
        settings: { counterTitle: 'UserB Deaths' }
      }
    });
    assert.equal(saveB.status, 200);
    assert.equal(saveB.data.success, true);

    const getA = await api(`/api/widgets/custom-counter/settings?user=${USER_A.userId}`);
    assert.equal(getA.status, 200);
    assert.equal(getA.data.counterTitle, 'UserA Wins');

    const getB = await api(`/api/widgets/custom-counter/settings?user=${USER_B.userId}`);
    assert.equal(getB.status, 200);
    assert.equal(getB.data.counterTitle, 'UserB Deaths');
  });

  it('5. supports user support ticket validation, submission & scoped tracking', async () => {
    const invalidReport = await api('/api/support/report', {
      method: 'POST',
      token: USER_A.token,
      body: { category: 'bug', username: USER_A.username }
    });
    assert.equal(invalidReport.status, 400);

    const reportA = await api('/api/support/report', {
      method: 'POST',
      token: USER_A.token,
      body: {
        category: 'bug',
        subject: 'OBS overlay lag',
        description: 'Drops FPS',
        username: USER_A.username
      }
    });
    assert.equal(reportA.status, 200);
    assert.equal(reportA.data.success, true);
    assert.match(reportA.data.ticketId, /^HYPER-\d{6}$/);
    userATicketId = reportA.data.ticketId;

    const reportB = await api('/api/support/report', {
      method: 'POST',
      token: USER_B.token,
      body: {
        category: 'general',
        subject: 'UserB private issue',
        description: 'Should not leak to UserA',
        username: USER_B.username
      }
    });
    assert.equal(reportB.status, 200);
    const userBTicketId = reportB.data.ticketId;

    const scopedList = await api(`/api/support/tickets?username=${USER_A.username}`, {
      token: USER_A.token
    });
    assert.equal(scopedList.status, 200);
    assert.equal(scopedList.data.success, true);
    assert.equal(scopedList.data.counts, undefined);
    assert.ok(scopedList.data.tickets.some((t) => t.ticketId === userATicketId));
    assert.ok(!scopedList.data.tickets.some((t) => t.ticketId === userBTicketId));

    const notFound = await api('/api/support/tickets?ticketId=HYPER-000000', {
      token: USER_A.token
    });
    assert.equal(notFound.status, 404);
  });

  it('6. enforces authorization boundaries preventing standard user from admin operations or restricted widgets', async () => {
    const verify = await api('/api/admin/verify', { token: USER_A.token });
    assert.equal(verify.status, 200);
    assert.equal(verify.data.authorized, false);
    assert.equal(verify.data.isTwitchConnected, true);
    assert.equal(verify.data.isBroadcaster, false);

    const forbiddenAdminRequests = [
      ['/api/admin/users', { method: 'GET' }],
      ['/api/admin/admins', { method: 'GET' }],
      ['/api/admin/admins', { method: 'POST', body: { username: USER_A.username } }],
      ['/api/admin/key-manager', { method: 'GET' }],
      ['/api/admin/widgets/dbd-perks/global-status', { method: 'POST', body: { enabled: false } }],
      ['/api/admin/widgets/dbd-perks/access', { method: 'POST', body: { accessMode: 'all', allowedUsers: [] } }],
      ['/api/widgets', { method: 'POST', body: { id: 'unauth-widget', name: 'Unauth Widget' } }],
      ['/api/admin/announcements', { method: 'POST', body: { id: 'x', title: 'X' } }],
      ['/api/admin/dbd-perks', { method: 'POST', body: { name: 'Hack Perk', role: 'survivor' } }],
      [`/api/support/tickets/${userATicketId}`, { method: 'PUT', body: { status: 'resolved' } }],
      [`/api/support/tickets/${userATicketId}`, { method: 'DELETE' }]
    ];

    for (const [path, opts] of forbiddenAdminRequests) {
      const res = await api(path, { ...opts, token: USER_A.token });
      assert.equal(res.status, 403, `Expected 403 for ${opts.method} ${path}, got ${res.status}`);
      assert.equal(res.data.loggedIn, true);
    }

    // Admin disables dbd-perks globally -> User A cannot turn it on
    const lockRes = await api('/api/admin/widgets/dbd-perks/global-status', {
      method: 'POST',
      token: ADMIN_USER.token,
      body: { enabled: false, reason: 'Maintenance test' }
    });
    assert.equal(lockRes.status, 200);

    const userTryGlobalDisabled = await api('/api/user/widgets/dbd-perks/status', {
      method: 'POST',
      token: USER_A.token,
      body: { enabled: true, user: USER_A.userId }
    });
    assert.equal(userTryGlobalDisabled.status, 403);
    assert.equal(userTryGlobalDisabled.data.globallyDisabled, true);

    // Admin restricts spotify-sr to specific users excluding User A -> User A receives 403 accessDenied
    const restrictRes = await api('/api/admin/widgets/spotify-sr/access', {
      method: 'POST',
      token: ADMIN_USER.token,
      body: { accessMode: 'specific', allowedUsers: [USER_B.username] }
    });
    assert.equal(restrictRes.status, 200);

    const userTryRestricted = await api('/api/user/widgets/spotify-sr/status', {
      method: 'POST',
      token: USER_A.token,
      body: { enabled: true, user: USER_A.userId }
    });
    assert.equal(userTryRestricted.status, 403);
    assert.equal(userTryRestricted.data.accessDenied, true);
  });

  it('7. invalidates session on logout for Standard User B', async () => {
    const logoutRes = await api('/api/auth/logout', {
      method: 'POST',
      token: USER_B.token
    });
    assert.equal(logoutRes.status, 200);
    assert.equal(logoutRes.data.success, true);

    const meAfter = await api('/api/auth/me', { token: USER_B.token });
    assert.equal(meAfter.status, 200);
    assert.deepEqual(meAfter.data, { loggedIn: false });

    const tokenAfter = await api('/api/user/overlay-token', { token: USER_B.token });
    assert.equal(tokenAfter.status, 401);
    assert.equal(tokenAfter.data.loggedIn, false);
  });
});
