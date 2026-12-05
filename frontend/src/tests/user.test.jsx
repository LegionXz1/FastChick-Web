import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import Dashboard from '../pages/Dashboard';
import Navbar from '../components/Navbar';
import Admin from '../pages/Admin';

const MOCK_WIDGETS = [
  { id: 'dbd-perks', name: 'DBD Perk Roulette' },
  { id: 'spotify-sr', name: 'Spotify Song Request' },
  { id: 'twitch-shoutout', name: 'Twitch Shoutout Overlay' }
];

const MOCK_STATUS_OVERVIEW = {
  global: {
    'dbd-perks': { enabled: true, accessMode: 'all' },
    'spotify-sr': { enabled: true, accessMode: 'specific', allowedUsers: ['other_user'] },
    'twitch-shoutout': { enabled: true, accessMode: 'all' }
  },
  user: {
    'dbd-perks': true,
    'spotify-sr': false,
    'twitch-shoutout': false
  },
  access: {
    'dbd-perks': { hasAccess: true, accessMode: 'all', allowedUsersCount: 0 },
    'spotify-sr': { hasAccess: false, accessMode: 'specific', allowedUsersCount: 1 },
    'twitch-shoutout': { hasAccess: true, accessMode: 'all', allowedUsersCount: 0 }
  }
};

function makeJsonResponse(body, status = 200) {
  return Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body)
  });
}

function stubUserFetch(overrides = {}) {
  const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation((url, options = {}) => {
    const urlStr = String(url);
    const method = (options.method || 'GET').toUpperCase();

    if (overrides[urlStr]) {
      return overrides[urlStr](urlStr, options);
    }

    if (urlStr.includes('/api/auth/me')) {
      return makeJsonResponse({
        loggedIn: true,
        user: {
          userId: '10001',
          username: 'standard_user_a',
          displayName: 'standard_user_a',
          isAdmin: false,
          overlayToken: 'sec_user_a'
        }
      });
    }

    if (urlStr.includes('/api/widgets/status-overview')) {
      return makeJsonResponse(MOCK_STATUS_OVERVIEW);
    }

    if (urlStr.endsWith('/api/widgets') && method === 'GET') {
      return makeJsonResponse(MOCK_WIDGETS);
    }

    if (urlStr.includes('/api/announcements/latest')) {
      return makeJsonResponse({
        id: 'v1.5.0-test',
        version: '1.5.0',
        title: 'Test Announcement',
        subtitle: 'Subtitle',
        sections: []
      });
    }

    if (urlStr.includes('/api/user/widgets/dbd-perks/status') && method === 'POST') {
      const parsed = options.body ? JSON.parse(options.body) : {};
      return makeJsonResponse({
        success: true,
        widgetId: 'dbd-perks',
        enabled: Boolean(parsed.enabled)
      });
    }

    if (urlStr.includes('/api/user/overlay-token/regenerate') && method === 'POST') {
      return makeJsonResponse({
        success: true,
        overlayToken: 'sec_user_a_regenerated'
      });
    }

    if (urlStr.includes('/api/admin/verify')) {
      return makeJsonResponse({
        success: true,
        authorized: false,
        isTwitchConnected: true,
        connectedUsername: 'standard_user_a',
        connectedUserId: '10001',
        isBroadcaster: false,
        authMethod: 'twitch'
      });
    }

    return makeJsonResponse({});
  });

  return fetchSpy;
}

describe('R1 Standard User Frontend Tests', () => {
  beforeEach(() => {
    localStorage.setItem('solocast_user_token', 'tok_user_a');
    localStorage.setItem('fastchick_dismissed_update_id', 'v1.5.0-test');
  });

  it('renders Standard User Dashboard Command Deck with filters, view toggle, widget controls & key actions', async () => {
    const fetchSpy = stubUserFetch();
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true);

    const { container } = render(
      <MemoryRouter>
        <AuthProvider>
          <Dashboard />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(await screen.findByText('@standard_user_a')).toBeInTheDocument();
    expect(screen.getByText('TWITCH BROADCASTER')).toBeInTheDocument();

    // Standard user must NOT see ADMIN badge or Admin nav button
    expect(container.querySelector('.dashnew-admin-badge')).toBeNull();
    expect(screen.queryByRole('button', { name: 'แอดมิน' })).not.toBeInTheDocument();

    // Wait for all 3 widget cards to render
    expect(await screen.findByText('DBD Perk Roulette')).toBeInTheDocument();
    expect(screen.getByText('Spotify Song Request')).toBeInTheDocument();
    expect(screen.getByText('Twitch Shoutout Overlay')).toBeInTheDocument();

    // Filter tabs verification
    const filterBar = container.querySelector('.dashnew-filter-pills');
    expect(filterBar).not.toBeNull();

    fireEvent.click(within(filterBar).getByRole('button', { name: /เปิดใช้งาน/ }));
    expect(screen.getByText('DBD Perk Roulette')).toBeInTheDocument();
    expect(screen.queryByText('Spotify Song Request')).not.toBeInTheDocument();
    expect(screen.queryByText('Twitch Shoutout Overlay')).not.toBeInTheDocument();

    fireEvent.click(within(filterBar).getByRole('button', { name: /รายการโปรด/ }));
    expect(screen.getByText('Spotify Song Request')).toBeInTheDocument();
    expect(screen.queryByText('DBD Perk Roulette')).not.toBeInTheDocument();

    fireEvent.click(within(filterBar).getByRole('button', { name: 'เกม' }));
    expect(screen.getByText('DBD Perk Roulette')).toBeInTheDocument();
    expect(screen.queryByText('Spotify Song Request')).not.toBeInTheDocument();

    fireEvent.click(within(filterBar).getByRole('button', { name: 'แชท & สตรีม' }));
    expect(screen.getByText('Twitch Shoutout Overlay')).toBeInTheDocument();
    expect(screen.queryByText('DBD Perk Roulette')).not.toBeInTheDocument();

    fireEvent.click(within(filterBar).getByRole('button', { name: 'ขอเพลง' }));
    expect(screen.getByText('Spotify Song Request')).toBeInTheDocument();
    expect(screen.queryByText('Twitch Shoutout Overlay')).not.toBeInTheDocument();

    fireEvent.click(within(filterBar).getByRole('button', { name: /ทั้งหมด/ }));
    expect(screen.getByText('DBD Perk Roulette')).toBeInTheDocument();
    expect(screen.getByText('Spotify Song Request')).toBeInTheDocument();
    expect(screen.getByText('Twitch Shoutout Overlay')).toBeInTheDocument();

    // Search input filtering
    const searchInput = screen.getByPlaceholderText('ค้นหาชื่อวิดเจ็ต...');
    fireEvent.change(searchInput, { target: { value: 'Shoutout' } });
    expect(screen.getByText('Twitch Shoutout Overlay')).toBeInTheDocument();
    expect(screen.queryByText('DBD Perk Roulette')).not.toBeInTheDocument();
    expect(screen.queryByText('Spotify Song Request')).not.toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: '' } });
    expect(screen.getByText('DBD Perk Roulette')).toBeInTheDocument();

    // Grid <-> List view toggle + localStorage persistence
    expect(container.querySelector('.dashnew-overlays-grid')).not.toBeNull();
    expect(container.querySelector('.dashnew-list-view')).toBeNull();

    fireEvent.click(screen.getByTitle('มุมมองรายการ (List View)'));
    expect(container.querySelector('.dashnew-list-view')).not.toBeNull();
    expect(container.querySelector('.dashnew-overlays-grid')).toBeNull();
    expect(localStorage.getItem('dashnew_view_mode')).toBe('list');

    fireEvent.click(screen.getByTitle('มุมมองการ์ด (Grid View)'));
    expect(container.querySelector('.dashnew-overlays-grid')).not.toBeNull();
    expect(localStorage.getItem('dashnew_view_mode')).toBe('grid');

    // Restricted widget shows จำกัดสิทธิ์ and disabled power button
    const spotifyCard = screen.getByText('Spotify Song Request').closest('article');
    expect(spotifyCard).not.toBeNull();
    expect(within(spotifyCard).getByText('จำกัดสิทธิ์')).toBeInTheDocument();
    const spotifyPowerBtn = spotifyCard.querySelector('.dashnew-power-btn');
    expect(spotifyPowerBtn).toBeDisabled();

    // Accessible widget toggle calls POST /api/user/widgets/dbd-perks/status
    const dbdCard = screen.getByText('DBD Perk Roulette').closest('article');
    expect(dbdCard).not.toBeNull();
    const dbdPowerBtn = dbdCard.querySelector('.dashnew-power-btn');
    expect(dbdPowerBtn).not.toBeDisabled();
    fireEvent.click(dbdPowerBtn);

    await waitFor(() => {
      const toggleCall = fetchSpy.mock.calls.find(
        ([callUrl, callOpts]) =>
          String(callUrl).includes('/api/user/widgets/dbd-perks/status') &&
          (callOpts?.method || 'GET').toUpperCase() === 'POST'
      );
      expect(toggleCall).toBeDefined();
      expect(JSON.parse(toggleCall[1].body)).toEqual({ enabled: false, user: '10001' });
    });

    // Clicking OBS Link copies URL containing token=sec_user_a
    const obsLinkBtn = within(dbdCard).getByRole('button', { name: /OBS Link/i });
    fireEvent.click(obsLinkBtn);
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
      expect.stringContaining('/widgets/dbd-perks/index.html?token=sec_user_a')
    );

    // Clicking รีเซ็ต Secret Key calls POST /api/user/overlay-token/regenerate
    const resetBtn = screen.getByRole('button', { name: /รีเซ็ต Secret Key/i });
    fireEvent.click(resetBtn);
    expect(confirmSpy).toHaveBeenCalled();

    await waitFor(() => {
      const regenCall = fetchSpy.mock.calls.find(
        ([callUrl, callOpts]) =>
          String(callUrl).includes('/api/user/overlay-token/regenerate') &&
          (callOpts?.method || 'GET').toUpperCase() === 'POST'
      );
      expect(regenCall).toBeDefined();
    });
  });

  it('scopes Navbar user dropdown to standard user without Admin badge or panel link', async () => {
    stubUserFetch();

    const { container } = render(
      <MemoryRouter>
        <AuthProvider>
          <Navbar />
        </AuthProvider>
      </MemoryRouter>
    );

    const userTrigger = await screen.findByTitle('เมนูผู้ใช้งาน @standard_user_a');
    expect(container.querySelector('.navbar-admin-tag')).toBeNull();

    fireEvent.click(userTrigger);

    const menu = screen.getByRole('menu');
    expect(within(menu).getByText('แผงควบคุม Overlays')).toBeInTheDocument();
    expect(within(menu).queryByText('จัดการระบบ (Admin Panel)')).not.toBeInTheDocument();
    expect(within(menu).queryByText('Admin')).not.toBeInTheDocument();
  });

  it('blocks standard user on Admin route with 403 FORBIDDEN gate and hides admin section tabs', async () => {
    stubUserFetch();

    render(
      <MemoryRouter>
        <AuthProvider>
          <Admin />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(await screen.findByText('403 FORBIDDEN')).toBeInTheDocument();
    expect(screen.getByText('ไม่มีสิทธิ์เข้าถึงหน้านี้')).toBeInTheDocument();
    expect(screen.getByText('@standard_user_a')).toBeInTheDocument();

    expect(screen.queryByText('จัดการ Widgets')).not.toBeInTheDocument();
    expect(screen.queryByText('จัดการเปิร์ค DBD')).not.toBeInTheDocument();
    expect(screen.queryByText('จัดการเรื่องแจ้งปัญหา')).not.toBeInTheDocument();
    expect(screen.queryByText('จัดการประกาศอัปเดต')).not.toBeInTheDocument();
    expect(screen.queryByText('จัดการสิทธิ์แอดมิน')).not.toBeInTheDocument();
    expect(screen.queryByText('จัดการสมาชิก')).not.toBeInTheDocument();
  });
});
