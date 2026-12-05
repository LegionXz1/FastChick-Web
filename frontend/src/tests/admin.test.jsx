import React from 'react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import Admin from '../pages/Admin';
import Dashboard from '../pages/Dashboard';
import Navbar from '../components/Navbar';

function jsonResponse(data, status = 200) {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(data),
    text: () => Promise.resolve(JSON.stringify(data))
  });
}

function getRequestUrl(input) {
  if (typeof input === 'string') return input;
  if (input && typeof input.url === 'string') return input.url;
  return String(input);
}

function renderWithProviders(ui, initialEntries = ['/']) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <AuthProvider>{ui}</AuthProvider>
    </MemoryRouter>
  );
}

describe('R2 Admin Frontend Role-Gate & Workspace Tests', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('1. unlocks Admin workspace via Admin Key login and stores localStorage tokens', async () => {
    const fetchMock = vi.fn((input, init = {}) => {
      const url = getRequestUrl(input);
      const method = (init.method || 'GET').toUpperCase();

      if (url.includes('/api/admin/verify-key') && method === 'POST') {
        const body = JSON.parse(init.body || '{}');
        if (body.adminKey === 'test_admin_key_2026') {
          return jsonResponse({
            success: true,
            authorized: true,
            keyToken: 'ksess_admin_frontend_1'
          });
        }
        return jsonResponse({ authorized: false, error: 'Invalid key' }, 401);
      }

      if (url.includes('/api/admin/verify')) {
        return jsonResponse({
          success: true,
          authorized: false,
          isTwitchConnected: false,
          connectedUsername: null,
          isBroadcaster: false
        });
      }

      if (url.includes('/api/widgets/dbd-perks/perks')) {
        return jsonResponse({ survivor: [], killer: [], total: 0 });
      }

      if (url.includes('/api/widgets/status-overview')) {
        return jsonResponse({
          global: {
            'dbd-perks': { enabled: true, accessMode: 'all', allowedUsers: [] }
          },
          user: {},
          access: {}
        });
      }

      if (url.includes('/api/widgets/dbd-perks')) {
        return jsonResponse({
          id: 'dbd-perks',
          name: 'DBD Perk Roulette',
          html: '<div>DBD</div>',
          css: '',
          js: '',
          fields: '{}'
        });
      }

      if (url.includes('/api/widgets')) {
        return jsonResponse([{ id: 'dbd-perks', name: 'DBD Perk Roulette' }]);
      }

      if (url.includes('/api/admin/users')) {
        return jsonResponse([]);
      }

      if (url.includes('/api/admin/admins')) {
        return jsonResponse({ success: true, admins: [], knownUsers: [] });
      }

      if (url.includes('/api/admin/key-manager')) {
        return jsonResponse({
          success: true,
          enabled: true,
          currentKey: 'test_admin_key_2026',
          sessions: []
        });
      }

      if (url.includes('/api/announcements/latest')) {
        return jsonResponse({
          id: 'v1.5.0-pure-clip-shoutout',
          version: '1.5.0',
          title: 'Update',
          subtitle: '',
          sections: []
        });
      }

      return jsonResponse({});
    });

    vi.stubGlobal('fetch', fetchMock);

    renderWithProviders(<Admin />, ['/admin']);

    const keyInput = await screen.findByPlaceholderText('กรอก Admin Key (เช่น solocast_admin_2026)');
    fireEvent.change(keyInput, { target: { value: 'test_admin_key_2026' } });

    const unlockBtn = screen.getByRole('button', { name: /ปลดล็อค/i });
    fireEvent.click(unlockBtn);

    await screen.findByText('SYSTEM ADMINISTRATION');
    expect(screen.getByText('แผงควบคุมผู้ดูแลระบบ')).toBeInTheDocument();

    expect(localStorage.getItem('solocast_admin_key')).toBe('test_admin_key_2026');
    expect(localStorage.getItem('solocast_admin_key_token')).toBe('ksess_admin_frontend_1');

    const verifyKeyCalls = fetchMock.mock.calls.filter(([u, opts]) =>
      getRequestUrl(u).includes('/api/admin/verify-key') && (opts?.method || 'GET').toUpperCase() === 'POST'
    );
    expect(verifyKeyCalls.length).toBe(1);
    expect(JSON.parse(verifyKeyCalls[0][1].body)).toEqual({ adminKey: 'test_admin_key_2026' });

    // All 6 admin section tabs are rendered
    expect(screen.getByRole('button', { name: /จัดการ Widgets/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /จัดการเปิร์ค DBD/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /จัดการเรื่องแจ้งปัญหา/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /จัดการประกาศอัปเดต/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /จัดการสิทธิ์แอดมิน/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /จัดการสมาชิก/i })).toBeInTheDocument();
  });

  it('2. navigates authorized Admin Workspace tabs and submits admin role promotion', async () => {
    localStorage.setItem('solocast_user_token', 'tok_admin_1');

    const adminsState = [
      {
        identifier: '90000',
        userId: '90000',
        username: 'owner_broadcaster',
        displayName: 'OwnerBroadcaster',
        isOwner: true,
        addedBy: 'System'
      },
      {
        identifier: 'admin_broadcaster',
        userId: '90001',
        username: 'admin_broadcaster',
        displayName: 'AdminBroadcaster',
        isOwner: false,
        note: 'Lead Mod',
        addedBy: 'owner_broadcaster'
      }
    ];

    const knownUsersState = [
      { userId: '10003', username: 'target_streamer', displayName: 'TargetStreamer' }
    ];

    const usersState = [
      {
        userId: '90000',
        username: 'owner_broadcaster',
        displayName: 'OwnerBroadcaster',
        isAdmin: true,
        isOwner: true,
        hasTwitchToken: true,
        hasSpotifyToken: false,
        configuredWidgetsCount: 2,
        lastLogin: Date.now()
      },
      {
        userId: '10003',
        username: 'target_streamer',
        displayName: 'TargetStreamer',
        isAdmin: false,
        isOwner: false,
        hasTwitchToken: true,
        hasSpotifyToken: false,
        configuredWidgetsCount: 1,
        lastLogin: Date.now()
      }
    ];

    const ticketsState = [
      {
        ticketId: 'HYPER-100001',
        category: 'bug',
        subject: 'Shoutout clip audio sync',
        description: 'Audio lags slightly on first load',
        username: 'target_streamer',
        status: 'pending',
        adminReply: '',
        createdAt: '2026-11-08T10:00:00.000Z'
      }
    ];

    const fetchMock = vi.fn((input, init = {}) => {
      const url = getRequestUrl(input);
      const method = (init.method || 'GET').toUpperCase();

      if (url.includes('/api/auth/me')) {
        return jsonResponse({
          loggedIn: true,
          user: {
            userId: '90001',
            username: 'admin_broadcaster',
            displayName: 'AdminBroadcaster',
            isAdmin: true,
            overlayToken: 'sec_admin_1'
          }
        });
      }

      if (url.includes('/api/admin/verify')) {
        return jsonResponse({
          success: true,
          authorized: true,
          isTwitchConnected: true,
          connectedUsername: 'admin_broadcaster',
          connectedUserId: '90001',
          isBroadcaster: true
        });
      }

      if (url.includes('/api/widgets/status-overview')) {
        return jsonResponse({
          global: {
            'dbd-perks': { enabled: true, accessMode: 'all', allowedUsers: [] },
            'twitch-shoutout': { enabled: true, accessMode: 'specific', allowedUsers: ['target_streamer'] }
          },
          user: {},
          access: {}
        });
      }

      if (url.includes('/api/widgets/dbd-perks/perks')) {
        return jsonResponse({ survivor: [], killer: [], total: 0 });
      }

      if (url.includes('/api/widgets/dbd-perks')) {
        return jsonResponse({
          id: 'dbd-perks',
          name: 'DBD Perk Roulette',
          html: '<div>DBD</div>',
          css: '',
          js: '',
          fields: '{}'
        });
      }

      if (url.includes('/api/widgets/twitch-shoutout')) {
        return jsonResponse({
          id: 'twitch-shoutout',
          name: 'Twitch Shoutout Overlay',
          html: '<div>SO</div>',
          css: '',
          js: '',
          fields: '{}'
        });
      }

      if (url.includes('/api/widgets')) {
        return jsonResponse([
          { id: 'dbd-perks', name: 'DBD Perk Roulette' },
          { id: 'twitch-shoutout', name: 'Twitch Shoutout Overlay' }
        ]);
      }

      if (url.includes('/api/support/tickets')) {
        return jsonResponse({
          success: true,
          tickets: ticketsState,
          counts: { total: 1, pending: 1, in_progress: 0, resolved: 0, closed: 0 }
        });
      }

      if (url.includes('/api/admin/admins') && method === 'POST') {
        const payload = JSON.parse(init.body || '{}');
        const created = {
          identifier: payload.username,
          userId: '10003',
          username: payload.username,
          displayName: 'TargetStreamer',
          note: payload.note || '',
          isOwner: false,
          addedAt: Date.now(),
          addedBy: 'admin_broadcaster'
        };
        adminsState.push(created);
        return jsonResponse({
          success: true,
          admin: created,
          message: `เพิ่ม @${payload.username} เป็นผู้ดูแลระบบเรียบร้อยแล้ว!`
        });
      }

      if (url.includes('/api/admin/admins')) {
        return jsonResponse({
          success: true,
          admins: adminsState,
          knownUsers: knownUsersState
        });
      }

      if (url.includes('/api/admin/users')) {
        return jsonResponse(usersState);
      }

      if (url.includes('/api/admin/key-manager')) {
        return jsonResponse({
          success: true,
          enabled: true,
          currentKey: 'test_admin_key_2026',
          sessions: []
        });
      }

      if (url.includes('/api/announcements/latest')) {
        return jsonResponse({
          id: 'v1.5.0-pure-clip-shoutout',
          version: '1.5.0',
          title: 'Update',
          subtitle: '',
          sections: []
        });
      }

      return jsonResponse({});
    });

    vi.stubGlobal('fetch', fetchMock);

    renderWithProviders(<Admin />, ['/admin']);

    await screen.findByText('SYSTEM ADMINISTRATION');

    // Widgets tab: Quick Control Grid first, then open detailed editor for global lock & access permissions
    await screen.findByText('DBD Perk Roulette');
    expect(screen.getByText('Twitch Shoutout Overlay')).toBeInTheDocument();
    const editBtns = screen.getAllByRole('button', { name: /ตั้งสิทธิ์ \/ แก้โค้ด/i });
    fireEvent.click(editBtns[0]);
    await screen.findByText('สั่งปิดปรับปรุง Widget นี้');
    expect(screen.getByText('การกำหนดสิทธิ์ผู้ใช้งาน (Access Permissions)')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /ทุกคน \(All Users\)/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /เฉพาะผู้ใช้ที่ระบุ \(Specific Users\)/i })).toBeInTheDocument();

    // Switch to Support Tickets tab
    const ticketFetchCountBefore = fetchMock.mock.calls.filter(([u]) =>
      getRequestUrl(u).includes('/api/support/tickets')
    ).length;

    fireEvent.click(screen.getByRole('button', { name: /จัดการเรื่องแจ้งปัญหา/i }));

    await screen.findByText('#HYPER-100001');
    expect(screen.getByText('Shoutout clip audio sync')).toBeInTheDocument();
    expect(screen.getByText('รอดำเนินการ (1)')).toBeInTheDocument();

    const ticketFetchCountAfter = fetchMock.mock.calls.filter(([u]) =>
      getRequestUrl(u).includes('/api/support/tickets')
    ).length;
    expect(ticketFetchCountAfter).toBeGreaterThan(ticketFetchCountBefore);

    // Switch to Admin Roles tab & promote new admin
    fireEvent.click(screen.getByRole('button', { name: /จัดการสิทธิ์แอดมิน/i }));

    await screen.findByText('จัดการสิทธิ์ผู้ดูแลระบบ (Admin Role Management)');
    expect(screen.getByText('OwnerBroadcaster')).toBeInTheDocument();
    expect(screen.getByText('AdminBroadcaster')).toBeInTheDocument();

    const usernameInput = screen.getByPlaceholderText('เช่น streamer_name หรือ twitch_user');
    const noteInput = screen.getByPlaceholderText('เช่น ทีมงาน Mod, ผู้ช่วยสตรีม');
    fireEvent.change(usernameInput, { target: { value: 'target_streamer' } });
    fireEvent.change(noteInput, { target: { value: 'Stream Mod' } });

    fireEvent.click(screen.getByRole('button', { name: /เพิ่มเป็นแอดมิน/i }));

    await waitFor(() => {
      const postCalls = fetchMock.mock.calls.filter(([u, opts]) =>
        getRequestUrl(u).includes('/api/admin/admins') && (opts?.method || 'GET').toUpperCase() === 'POST'
      );
      expect(postCalls.length).toBe(1);
      expect(JSON.parse(postCalls[0][1].body)).toEqual({
        username: 'target_streamer',
        note: 'Stream Mod'
      });
    });

    await screen.findByText('TargetStreamer');

    // Switch to Users Management tab
    fireEvent.click(screen.getByRole('button', { name: /จัดการสมาชิก/i }));

    await screen.findByText('จัดการสมาชิกในระบบ (User & Member Management)');
    expect(screen.getByText('@target_streamer')).toBeInTheDocument();
    expect(screen.getByText('@owner_broadcaster')).toBeInTheDocument();
  });

  it('3. exposes admin controls in Dashboard and Navbar for authenticated admin users', async () => {
    localStorage.setItem('solocast_user_token', 'tok_admin_1');
    localStorage.setItem('fastchick_dismissed_update_id', 'v1.5.0-pure-clip-shoutout');

    const fetchMock = vi.fn((input) => {
      const url = getRequestUrl(input);

      if (url.includes('/api/auth/me')) {
        return jsonResponse({
          loggedIn: true,
          user: {
            userId: '90001',
            username: 'admin_broadcaster',
            displayName: 'AdminBroadcaster',
            isAdmin: true,
            overlayToken: 'sec_admin_1'
          }
        });
      }

      if (url.includes('/api/widgets/status-overview')) {
        return jsonResponse({
          global: {
            'dbd-perks': { enabled: true, accessMode: 'all' },
            'twitch-shoutout': { enabled: true, accessMode: 'specific', allowedUsers: ['someone_else'] }
          },
          user: {
            'dbd-perks': true,
            'twitch-shoutout': true
          },
          access: {
            'dbd-perks': { hasAccess: true, accessMode: 'all' },
            'twitch-shoutout': { hasAccess: false, accessMode: 'specific' }
          }
        });
      }

      if (url.includes('/api/widgets')) {
        return jsonResponse([
          { id: 'dbd-perks', name: 'DBD Perk Roulette' },
          { id: 'twitch-shoutout', name: 'Twitch Shoutout Overlay' }
        ]);
      }

      if (url.includes('/api/announcements/latest')) {
        return jsonResponse({
          id: 'v1.5.0-pure-clip-shoutout',
          version: '1.5.0',
          title: 'Update',
          subtitle: '',
          sections: []
        });
      }

      return jsonResponse({});
    });

    vi.stubGlobal('fetch', fetchMock);

    // 3a. Dashboard admin visibility & specific-widget access bypass
    const dashboardView = renderWithProviders(<Dashboard />, ['/dashboard']);

    await screen.findByText('@AdminBroadcaster');
    expect(screen.getByText('ADMIN')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /แอดมิน/i })).toBeInTheDocument();

    await screen.findByText('Twitch Shoutout Overlay');
    expect(screen.queryByText('จำกัดสิทธิ์')).not.toBeInTheDocument();

    const shoutoutHeading = screen.getByText('Twitch Shoutout Overlay');
    const shoutoutCard = shoutoutHeading.closest('article');
    expect(shoutoutCard).not.toBeNull();
    expect(within(shoutoutCard).getByText('พร้อมใช้')).toBeInTheDocument();
    const powerBtn = within(shoutoutCard).getByRole('button', { name: /ON/i });
    expect(powerBtn).not.toBeDisabled();

    dashboardView.unmount();

    // 3b. Navbar admin badge & dropdown link to /admin
    renderWithProviders(<Navbar />, ['/dashboard']);

    const userTrigger = await screen.findByTitle('เมนูผู้ใช้งาน @admin_broadcaster');
    const adminTag = within(userTrigger).getByTitle('ผู้ดูแลระบบ FASTCHICK');
    expect(adminTag).toHaveTextContent('Admin');

    fireEvent.click(userTrigger);

    const adminPanelLink = await screen.findByRole('menuitem', { name: /จัดการระบบ \(Admin Panel\)/i });
    expect(adminPanelLink).toHaveAttribute('href', '/admin');
  });
});
