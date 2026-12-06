import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import { API_BASE, WS_BASE } from '../config';
import {
  Sliders,
  Zap,
  Copy,
  Check,
  Star,
  Search,
  Power,
  Calculator,
  Dices,
  Skull,
  Crosshair,
  Ticket,
  Megaphone,
  Music,
  X,
  RotateCw,
  LayoutGrid,
  LayoutList,
  ShieldCheck,
  CheckCircle2,
  Tv,
  Radio,
  ArrowRight,
  Gamepad2,
  MessageSquare,
  ShieldAlert
} from 'lucide-react';
import UpdateModal from '../components/UpdateModal';
import './Dashboard.css';

const socket = io(WS_BASE);

const WIDGET_META = {
  'custom-counter': {
    icon: <Calculator size={22} />,
    name: 'Custom Counter',
    desc: 'ตัวนับสถิติบนสตรีม ควบคุมเพิ่ม/ลดผ่านหน้าเว็บและแชท Twitch',
    gradient: 'linear-gradient(135deg, #f59e0b, #d97706)',
    category: 'twitch',
    categoryName: 'แชท & สตรีม',
    tag: 'Counter'
  },
  'custom-wheel': {
    icon: <Dices size={22} />,
    name: 'Custom Wheel',
    desc: 'วงล้อสุ่มอเนกประสงค์ ตั้งชื่อตัวเลือก สี และโอกาสออกเองได้ เชื่อมแต้มช่อง Twitch ทันที',
    gradient: 'linear-gradient(135deg, #ec4899, #8b5cf6)',
    category: 'twitch',
    categoryName: 'แชท & สตรีม',
    tag: 'Wheel'
  },
  'loyalty-card': {
    icon: <Ticket size={22} />,
    name: 'Twitch Loyalty Card',
    desc: 'ระบบการ์ดสะสมแต้มแสตมป์สำหรับคนดูในช่อง พร้อมบอทแจ้งเตือนในแชท',
    gradient: 'linear-gradient(135deg, #7c3aed, #4f46e5)',
    category: 'twitch',
    categoryName: 'แชท & สตรีม',
    tag: 'Loyalty'
  },
  'random-killer': {
    icon: <Skull size={22} />,
    name: 'DBD Killer Roulette',
    desc: 'วงล้อสุ่มฆาตกร Dead by Daylight พร้อมรูปคมชัดและบันทึกประวัติ',
    gradient: 'linear-gradient(135deg, #EF4444, #B91C1C)',
    category: 'game',
    categoryName: 'เกม',
    tag: 'Killer'
  },
  'dbd-perks': {
    icon: <Dices size={22} />,
    name: 'DBD Perk Roulette',
    desc: 'สุ่มเปิร์ค Survivor & Killer DBD 4 ช่อง เชื่อมต่อแต้มช่อง Twitch ได้ทันที',
    gradient: 'linear-gradient(135deg, #ea580c, #c2410c)',
    category: 'game',
    categoryName: 'เกม',
    tag: 'Perks'
  },
  'valorant-agent': {
    icon: <Crosshair size={22} />,
    name: 'Valorant Agent Roulette',
    desc: 'สุ่มตัวละคร Valorant Roulette พร้อมเสียงพากย์และ Role ประจำเอเจนต์',
    gradient: 'linear-gradient(135deg, #FF4655, #0F1923)',
    category: 'game',
    categoryName: 'เกม',
    tag: 'Valorant'
  },
  'twitch-shoutout': {
    icon: <Megaphone size={22} />,
    name: 'Twitch Shoutout Overlay',
    desc: 'ป็อปอัปแนะนำและโปรโมทช่องสตรีมเมอร์คนพิเศษเมื่อมีคน Raid หรือสั่งในแชท',
    gradient: 'linear-gradient(135deg, #0284c7, #0369a1)',
    category: 'twitch',
    categoryName: 'แชท & สตรีม',
    tag: 'Shoutout'
  },
  'spotify-sr': {
    icon: <Music size={22} />,
    name: 'Spotify Song Request',
    desc: 'ระบบขอเพลง Spotify ผ่านแชท !sr แสดงชื่อเพลงและคิวบนหน้าจอสตรีม',
    gradient: 'linear-gradient(135deg, #10B981, #047857)',
    category: 'spotify',
    categoryName: 'เพลง',
    tag: 'Spotify'
  }
};

export default function Dashboard() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [token, setToken] = useState(() => localStorage.getItem('solocast_user_token') || '');

  // Redirect /dashboard?widget=<id> (e.g. from Landing page CTA) straight to Settings Studio
  useEffect(() => {
    const widgetParam = searchParams.get('widget');
    if (widgetParam) {
      navigate(`/settings?widget=${encodeURIComponent(widgetParam)}`, { replace: true });
    }
  }, [searchParams, navigate]);
  const [status, setStatus] = useState({ connected: false, username: '', isAdmin: false, userId: '', overlayToken: '' });
  const [showUpdateModal, setShowUpdateModal] = useState(null);

  // Widget List & Status
  const [widgets, setWidgets] = useState([]);
  const [isWidgetsLoading, setIsWidgetsLoading] = useState(true);
  const [widgetStatusOverview, setWidgetStatusOverview] = useState({ global: {}, user: {}, access: {} });
  const [widgetToggleLoading, setWidgetToggleLoading] = useState({});

  // Filters & Preferences
  const [filterTab, setFilterTab] = useState('all'); // 'all' | 'game' | 'twitch' | 'spotify' | 'active' | 'favorites'
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState(() => localStorage.getItem('dashnew_view_mode') || 'grid');
  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem('solocast_fav_overlays');
      return saved ? JSON.parse(saved) : ['loyalty-card', 'spotify-sr'];
    } catch {
      return ['loyalty-card', 'spotify-sr'];
    }
  });

  // Action states
  const [copiedCardId, setCopiedCardId] = useState(null);
  const [copiedDock, setCopiedDock] = useState(false);
  const [isRegeneratingToken, setIsRegeneratingToken] = useState(false);

  // Check login
  useEffect(() => {
    const activeToken = token || localStorage.getItem('solocast_user_token');
    if (!activeToken) return;

    fetch(`${API_BASE}/api/auth/me`, {
      headers: { Authorization: `Bearer ${activeToken}` }
    })
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (data && data.user) {
          const u = data.user;
          const uname = u.displayName || u.username || u.login || '';
          const uid = u.userId || u.id || u.twitchId || '';
          setStatus({
            connected: Boolean(data.loggedIn || u),
            username: uname,
            isAdmin: Boolean(u.isAdmin),
            userId: uid,
            overlayToken: u.overlayToken || ''
          });
          if (activeToken && uid) {
            socket.emit('join_user', { token: activeToken, userId: uid, overlayToken: u.overlayToken });
          }
        }
      })
      .catch(err => console.error('Auth error:', err));
  }, [token]);

  // Load widgets
  useEffect(() => {
    setIsWidgetsLoading(true);
    fetch(`${API_BASE}/api/widgets`)
      .then(res => res.json())
      .then(data => {
        setWidgets(Array.isArray(data) ? data : []);
      })
      .catch(err => console.error('Fetch widgets error:', err))
      .finally(() => setIsWidgetsLoading(false));
  }, []);

  // Load status overview
  const fetchWidgetStatusOverview = useCallback(async () => {
    if (!status.userId) return;
    try {
      const res = await fetch(
        `${API_BASE}/api/widgets/status-overview?user=${encodeURIComponent(status.userId)}&username=${encodeURIComponent(status.username || '')}`
      );
      if (res.ok) {
        const data = await res.json();
        setWidgetStatusOverview(data || { global: {}, user: {}, access: {} });
      }
    } catch (e) {
      console.error('Error fetching widget status overview:', e);
    }
  }, [status.userId, status.username]);

  useEffect(() => {
    if (status.connected && status.userId) {
      fetchWidgetStatusOverview();
    }
  }, [status.connected, status.userId, fetchWidgetStatusOverview]);

  // Real-time socket events
  useEffect(() => {
    const handleWidgetStatusUpdated = (payload) => {
      if (!payload) return;
      if (payload.type === 'access') {
        fetchWidgetStatusOverview();
        return;
      }
      setWidgetStatusOverview(prev => {
        const updated = { ...prev };
        if (payload.type === 'global') {
          updated.global = {
            ...updated.global,
            [payload.widgetId]: { ...(updated.global[payload.widgetId] || {}), enabled: payload.enabled, reason: payload.reason || '' }
          };
        } else if (payload.type === 'user' && payload.userId === status.userId) {
          updated.user = { ...updated.user, [payload.widgetId]: payload.enabled };
        }
        return updated;
      });
    };

    const handleAccessChanged = () => {
      fetchWidgetStatusOverview();
    };

    socket.on('widget_status_updated', handleWidgetStatusUpdated);
    socket.on('widget_access_changed', handleAccessChanged);

    return () => {
      socket.off('widget_status_updated', handleWidgetStatusUpdated);
      socket.off('widget_access_changed', handleAccessChanged);
    };
  }, [status.userId, fetchWidgetStatusOverview]);

  // Calculate status for each widget
  const getWidgetStatus = useCallback((widgetId) => {
    const globalInfo = widgetStatusOverview.global[widgetId];
    const globalEnabled = globalInfo ? globalInfo.enabled !== false : true;
    const userEnabled = widgetStatusOverview.user[widgetId] === true;
    const accessInfo = widgetStatusOverview.access ? widgetStatusOverview.access[widgetId] : null;
    const hasAccess = status.isAdmin ? true : (accessInfo ? accessInfo.hasAccess !== false : true);
    return {
      globalEnabled,
      userEnabled,
      hasAccess,
      active: globalEnabled && userEnabled && hasAccess,
      reason: !hasAccess ? 'เฉพาะผู้ใช้ที่ได้รับสิทธิ์จาก Admin' : (globalInfo?.reason || '')
    };
  }, [widgetStatusOverview, status.isAdmin]);

  // Generate OBS URL
  const getWidgetObsUrl = (wId) => {
    const params = new URLSearchParams();
    if (status.overlayToken) {
      params.append('token', status.overlayToken);
    } else if (status.userId) {
      params.append('user', status.userId);
    }
    return `${API_BASE}/widgets/${wId}/index.html?${params.toString()}`;
  };

  // Toggle user ON/OFF
  const handleToggleUserWidget = async (widgetId, currentEnabled, e) => {
    if (e) e.stopPropagation();
    const newEnabled = !currentEnabled;
    setWidgetToggleLoading(prev => ({ ...prev, [widgetId]: true }));
    try {
      const res = await fetch(`${API_BASE}/api/user/widgets/${widgetId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ enabled: newEnabled, user: status.userId })
      });
      const data = await res.json();
      if (res.ok) {
        setWidgetStatusOverview(prev => ({
          ...prev,
          user: { ...prev.user, [widgetId]: newEnabled }
        }));
      } else {
        alert(data.error || 'ไม่สามารถเปลี่ยนสถานะ Widget ได้');
      }
    } catch (err) {
      console.error('Toggle widget error:', err);
    } finally {
      setWidgetToggleLoading(prev => ({ ...prev, [widgetId]: false }));
    }
  };

  // Copy OBS URL
  const handleCopyCardUrl = (widgetId, e) => {
    if (e) e.stopPropagation();
    const u = getWidgetObsUrl(widgetId);
    navigator.clipboard.writeText(u);
    setCopiedCardId(widgetId);
    setTimeout(() => setCopiedCardId(null), 2200);
  };

  // Copy Dock URL
  const handleCopyDock = () => {
    const tokenParam = status.overlayToken
      ? `token=${encodeURIComponent(status.overlayToken)}`
      : `user=${encodeURIComponent(status.userId || status.username || '')}`;
    const dockUrl = `${window.location.origin}/dock?${tokenParam}`;
    navigator.clipboard.writeText(dockUrl);
    setCopiedDock(true);
    setTimeout(() => setCopiedDock(false), 2200);
  };

  // Regenerate secret token
  const handleRegenerateToken = async () => {
    const confirmed = window.confirm(
      'คำเตือน: การรีเซ็ต Secret Key จะมีผลกับทุก Widget ของคุณใน OBS ทันที คุณจะต้องคัดลอกลิงก์ใหม่ไปใส่ใน OBS\n\nยืนยันการรีเซ็ตหรือไม่?'
    );
    if (!confirmed) return;
    setIsRegeneratingToken(true);
    try {
      const activeToken = token || localStorage.getItem('solocast_user_token');
      const res = await fetch(`${API_BASE}/api/user/overlay-token/regenerate`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${activeToken}` }
      });
      const data = await res.json();
      if (data.success && data.overlayToken) {
        setStatus(prev => ({ ...prev, overlayToken: data.overlayToken }));
        alert('รีเซ็ต Secret Key สำเร็จแล้ว! ลิงก์ใหม่พร้อมใช้งานแล้ว');
      } else {
        alert(data.error || 'รีเซ็ตไม่สำเร็จ');
      }
    } catch (err) {
      alert('เกิดข้อผิดพลาด: ' + err.message);
    } finally {
      setIsRegeneratingToken(false);
    }
  };

  // Favorite toggle
  const toggleFavorite = (id, e) => {
    if (e) e.stopPropagation();
    setFavorites(prev => {
      const next = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id];
      try {
        localStorage.setItem('solocast_fav_overlays', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  // Filtered widgets
  const filteredWidgets = useMemo(() => {
    return widgets.filter(w => {
      const meta = WIDGET_META[w.id] || {};
      const cat = meta.category || 'other';

      if (filterTab === 'favorites') {
        if (!favorites.includes(w.id)) return false;
      } else if (filterTab === 'active') {
        if (!getWidgetStatus(w.id).active) return false;
      } else if (filterTab !== 'all') {
        if (cat !== filterTab) return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesName = (w.name && w.name.toLowerCase().includes(q)) || (meta.name && meta.name.toLowerCase().includes(q));
        const matchesId = w.id && w.id.toLowerCase().includes(q);
        const matchesDesc = meta.desc && meta.desc.toLowerCase().includes(q);
        if (!matchesName && !matchesId && !matchesDesc) return false;
      }

      return true;
    });
  }, [widgets, filterTab, searchQuery, favorites, getWidgetStatus]);

  const activeWidgetsCount = useMemo(() => {
    return widgets.filter(w => getWidgetStatus(w.id).active).length;
  }, [widgets, getWidgetStatus]);

  return (
    <div className="dashnew-container animate-fade-up">
      {/* Update Announcement Modal */}
        <UpdateModal
          isOpen={showUpdateModal}
          onClose={() => setShowUpdateModal(false)}
        />

        {/* 1. STREAMER COMMAND DECK HEADER */}
        <header className="dashnew-header-deck">
          <div className="dashnew-user-info">
            <div className="dashnew-avatar-box">
              {status.connected && status.username ? (
                <img
                  src={`${API_BASE}/api/twitch/avatar/${encodeURIComponent(status.username)}`}
                  alt={status.username}
                  style={{ width: '100%', height: '100%', borderRadius: '16px', objectFit: 'cover' }}
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    if (e.currentTarget.nextSibling) e.currentTarget.nextSibling.style.display = 'flex';
                  }}
                />
              ) : null}
              <div
                style={{
                  display: status.connected && status.username ? 'none' : 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '100%',
                  height: '100%'
                }}
              >
                {status.connected && status.username ? status.username.charAt(0).toUpperCase() : <Radio size={24} />}
              </div>
            </div>
            <div className="dashnew-user-meta">
              <div className="dashnew-channel-tag">
                <span className="dashnew-online-dot" />
                <span>{status.connected ? 'TWITCH BROADCASTER' : 'OFFLINE GUEST'}</span>
              </div>
              <div className="dashnew-username-row">
                <h1 className="dashnew-username">
                  {status.connected ? `@${status.username}` : 'FASTCHICK STUDIO'}
                </h1>
                {status.isAdmin && <span className="dashnew-admin-badge">ADMIN</span>}
              </div>
              <p className="dashnew-channel-desc">
                ศูนย์ควบคุม Overlays & วิดเจ็ตทั้งหมดของคุณสำหรับ OBS Studio & Streamlabs
              </p>
            </div>
          </div>

          <div className="dashnew-header-actions">
            <button
              type="button"
              onClick={() => navigate('/settings')}
              className="dashnew-deck-btn primary cursor-target"
              data-cursor-label="Studio"
              title="เปิดสตูดิโอปรับแต่งวิดเจ็ตแบบละเอียด"
            >
              <Sliders size={15} />
              <span>สตูดิโอตั้งค่า Widget</span>
            </button>

            <button
              type="button"
              onClick={handleCopyDock}
              className="dashnew-deck-btn cursor-target"
              data-cursor-label="OBS Dock"
              title="คัดลอกลิงก์ OBS Custom Browser Dock เพื่อควบคุมขณะสตรีม"
            >
              {copiedDock ? <Check size={15} color="#34d399" /> : <Tv size={15} />}
              <span>{copiedDock ? 'คัดลอก Dock แล้ว!' : 'OBS Dock URL'}</span>
            </button>

            <button
              type="button"
              onClick={handleRegenerateToken}
              disabled={isRegeneratingToken}
              className="dashnew-deck-btn danger cursor-target"
              data-cursor-label="Reset Key"
              title="รีเซ็ต Secret Key ทั้งระบบหากเผลอทำหลุดบนสตรีม"
            >
              <RotateCw size={14} className={isRegeneratingToken ? 'spin' : ''} />
              <span>{isRegeneratingToken ? 'กำลังรีเซ็ต...' : 'รีเซ็ต Secret Key'}</span>
            </button>

            {status.isAdmin && (
              <button
                type="button"
                onClick={() => navigate('/admin?tab=widgets')}
                className="dashnew-deck-btn cursor-target"
                data-cursor-label="Admin"
              >
                <ShieldCheck size={15} />
                <span>แอดมิน</span>
              </button>
            )}

            {!status.connected && (
              <a
                href={`${API_BASE}/auth/twitch`}
                className="dashnew-deck-btn primary"
                style={{ textDecoration: 'none' }}
              >
                <Zap size={15} />
                <span>เข้าสู่ระบบด้วย Twitch</span>
              </a>
            )}
          </div>
        </header>

        {/* 2. LIVE METRICS CONSOLE STRIP */}
        <section className="dashnew-console-strip">
          <div
            className={`dashnew-metric-card ${filterTab === 'all' ? 'active-filter' : ''}`}
            onClick={() => setFilterTab('all')}
            title="คลิกเพื่อดูโอเวอร์เลย์ทั้งหมด"
          >
            <div className="dashnew-metric-icon-wrap" style={{ background: 'rgba(99, 102, 241, 0.12)', color: '#818CF8' }}>
              <LayoutGrid size={22} />
            </div>
            <div className="dashnew-metric-body">
              <div className="dashnew-metric-val-row">
                <span className="dashnew-metric-num">{widgets.length}</span>
                <span className="dashnew-metric-subtext">OVERLAYS</span>
              </div>
              <span className="dashnew-metric-label">วิดเจ็ตในระบบ</span>
            </div>
          </div>

          <div
            className={`dashnew-metric-card ${filterTab === 'active' ? 'active-filter' : ''}`}
            onClick={() => setFilterTab('active')}
            title="คลิกเพื่อกรองเฉพาะวิดเจ็ตที่เปิดอยู่ใน OBS"
          >
            <div className="dashnew-metric-icon-wrap" style={{ background: 'rgba(16, 185, 129, 0.12)', color: '#34D399' }}>
              <CheckCircle2 size={22} />
            </div>
            <div className="dashnew-metric-body">
              <div className="dashnew-metric-val-row">
                <span className="dashnew-metric-num">{activeWidgetsCount}</span>
                <span className="dashnew-metric-subtext">ACTIVE SOURCES</span>
              </div>
              <span className="dashnew-metric-label">พร้อมแสดงใน OBS</span>
            </div>
          </div>

          <div
            className={`dashnew-metric-card ${filterTab === 'favorites' ? 'active-filter' : ''}`}
            onClick={() => setFilterTab('favorites')}
            title="คลิกเพื่อดูรายการโปรด"
          >
            <div className="dashnew-metric-icon-wrap" style={{ background: 'rgba(245, 158, 11, 0.12)', color: '#FBBF24' }}>
              <Star size={22} />
            </div>
            <div className="dashnew-metric-body">
              <div className="dashnew-metric-val-row">
                <span className="dashnew-metric-num">{favorites.length}</span>
                <span className="dashnew-metric-subtext">FAVORITES</span>
              </div>
              <span className="dashnew-metric-label">รายการโปรด</span>
            </div>
          </div>
        </section>

        {/* 3. FILTER TABS, SEARCH & VIEW MODE SWITCH */}
        <section className="dashnew-control-bar">
          <div className="dashnew-filter-pills">
            <button
              type="button"
              className={`dashnew-filter-pill ${filterTab === 'all' ? 'active' : ''}`}
              onClick={() => setFilterTab('all')}
            >
              <LayoutGrid size={14} />
              <span>ทั้งหมด ({widgets.length})</span>
            </button>
            <button
              type="button"
              className={`dashnew-filter-pill ${filterTab === 'active' ? 'active' : ''}`}
              onClick={() => setFilterTab('active')}
            >
              <CheckCircle2 size={14} color={filterTab === 'active' ? '#FFFFFF' : '#34d399'} />
              <span>เปิดใช้งาน ({activeWidgetsCount})</span>
            </button>
            <button
              type="button"
              className={`dashnew-filter-pill ${filterTab === 'favorites' ? 'active' : ''}`}
              onClick={() => setFilterTab('favorites')}
            >
              <Star size={14} color={filterTab === 'favorites' ? '#FFFFFF' : '#fbbf24'} fill={filterTab === 'favorites' ? '#FFFFFF' : '#fbbf24'} />
              <span>รายการโปรด ({favorites.length})</span>
            </button>
            <button
              type="button"
              className={`dashnew-filter-pill ${filterTab === 'game' ? 'active' : ''}`}
              onClick={() => setFilterTab('game')}
            >
              <Gamepad2 size={14} />
              <span>เกม</span>
            </button>
            <button
              type="button"
              className={`dashnew-filter-pill ${filterTab === 'twitch' ? 'active' : ''}`}
              onClick={() => setFilterTab('twitch')}
            >
              <MessageSquare size={14} />
              <span>แชท & สตรีม</span>
            </button>
            <button
              type="button"
              className={`dashnew-filter-pill ${filterTab === 'spotify' ? 'active' : ''}`}
              onClick={() => setFilterTab('spotify')}
            >
              <Music size={14} />
              <span>ขอเพลง</span>
            </button>
          </div>

          <div className="dashnew-search-and-view">
            <div className="dashnew-search-box">
              <Search size={14} className="dashnew-search-icon" />
              <input
                type="text"
                placeholder="ค้นหาชื่อวิดเจ็ต..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="dashnew-search-input"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="dashnew-search-clear"
                  onClick={() => setSearchQuery('')}
                >
                  <X size={12} />
                </button>
              )}
            </div>

            <div className="dashnew-view-toggle">
              <button
                type="button"
                className={`dashnew-view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => {
                  setViewMode('grid');
                  localStorage.setItem('dashnew_view_mode', 'grid');
                }}
                title="มุมมองการ์ด (Grid View)"
              >
                <LayoutGrid size={16} />
              </button>
              <button
                type="button"
                className={`dashnew-view-btn ${viewMode === 'list' ? 'active' : ''}`}
                onClick={() => {
                  setViewMode('list');
                  localStorage.setItem('dashnew_view_mode', 'list');
                }}
                title="มุมมองรายการ (List View)"
              >
                <LayoutList size={16} />
              </button>
            </div>
          </div>
        </section>

        {/* 4. OVERLAYS DISPLAY (GRID OR LIST) */}
        {isWidgetsLoading ? (
          <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-secondary)' }}>
            กำลังโหลดรายชื่อวิดเจ็ต...
          </div>
        ) : filteredWidgets.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 1rem', background: 'var(--surface-1)', borderRadius: '16px', border: '1px dashed var(--border-subtle)' }}>
            <p style={{ color: 'var(--text-muted)', fontSize: '1rem', margin: 0 }}>
              ไม่พบ Overlay ตามเงื่อนไขค้นหาที่ระบุ
            </p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="dashnew-overlays-grid">
            {filteredWidgets.map((w) => {
              const meta = WIDGET_META[w.id] || {
                icon: <Zap size={22} />,
                name: w.name,
                desc: w.id,
                gradient: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
                categoryName: 'Widget',
                tag: 'Widget'
              };
              const wStatus = getWidgetStatus(w.id);
              const isFav = favorites.includes(w.id);
              const isCopied = copiedCardId === w.id;
              const isToggleLoading = widgetToggleLoading[w.id];

              return (
                <article
                  key={w.id}
                  className={`dashnew-card cursor-target ${wStatus.active ? 'is-live' : ''}`}
                  data-cursor-label={meta.name}
                  role="button"
                  tabIndex={0}
                  onClick={() => navigate(`/settings?widget=${w.id}`)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigate(`/settings?widget=${w.id}`);
                    }
                  }}
                >
                  <div className="dashnew-card-header">
                    <div className="dashnew-card-identity">
                      <div className="dashnew-card-icon-box" style={{ background: meta.gradient }}>
                        {meta.icon}
                      </div>
                      <div className="dashnew-card-meta">
                        <h3 className="dashnew-card-title">{meta.name || w.name}</h3>
                        <div className="dashnew-card-tag-row">
                          <span className="dashnew-card-category-pill">{meta.categoryName}</span>
                          <span className={`dashnew-card-status-badge ${!wStatus.hasAccess ? 'restricted' : wStatus.active ? 'live' : 'idle'}`}>
                            {!wStatus.hasAccess ? (
                              <>
                                <ShieldAlert size={12} />
                                <span>จำกัดสิทธิ์</span>
                              </>
                            ) : wStatus.active ? (
                              <>
                                <CheckCircle2 size={12} />
                                <span>พร้อมใช้</span>
                              </>
                            ) : (
                              <>
                                <Power size={12} />
                                <span>ปิดอยู่</span>
                              </>
                            )}
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      className={`dashnew-card-fav-btn ${isFav ? 'is-fav' : ''}`}
                      onClick={(e) => toggleFavorite(w.id, e)}
                      title={isFav ? 'นำออกจากรายการโปรด' : 'เพิ่มเป็นรายการโปรด'}
                    >
                      <Star size={16} fill={isFav ? '#f59e0b' : 'none'} stroke={isFav ? '#f59e0b' : 'currentColor'} />
                    </button>
                  </div>

                  <p className="dashnew-card-desc">{meta.desc}</p>

                  <div className="dashnew-card-actions">
                    <button
                      type="button"
                      className="dashnew-action-primary cursor-target"
                      data-cursor-label="Settings"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/settings?widget=${w.id}`);
                      }}
                      title="เข้าสู่สตูดิโอปรับแต่งวิดเจ็ตนี้"
                    >
                      <span>ปรับแต่ง</span>
                      <ArrowRight size={13} />
                    </button>

                    <div className="dashnew-card-quick-tools" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        className={`dashnew-tool-btn ${isCopied ? 'copied' : ''} cursor-target`}
                        data-cursor-label={isCopied ? 'Copied' : 'Copy OBS'}
                        onClick={(e) => handleCopyCardUrl(w.id, e)}
                        title="คัดลอก OBS Browser Source URL"
                      >
                        {isCopied ? <Check size={13} color="#34d399" /> : <Copy size={13} />}
                        <span>{isCopied ? 'คัดลอกแล้ว' : 'OBS Link'}</span>
                      </button>

                      <button
                        type="button"
                        className={`dashnew-power-btn ${wStatus.active ? 'on' : 'off'} ${!wStatus.globalEnabled || !wStatus.hasAccess ? 'locked' : ''} cursor-target`}
                        data-cursor-label={wStatus.userEnabled ? 'Turn OFF' : 'Turn ON'}
                        disabled={!wStatus.globalEnabled || !wStatus.hasAccess || isToggleLoading}
                        onClick={(e) => handleToggleUserWidget(w.id, wStatus.userEnabled, e)}
                        title={wStatus.userEnabled ? 'เปิดใช้งานอยู่ (คลิกเพื่อปิด)' : 'ปิดอยู่ (คลิกเพื่อเปิดใน OBS)'}
                      >
                        <Power size={12} />
                        <span>{isToggleLoading ? '...' : wStatus.userEnabled ? 'ON' : 'OFF'}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="dashnew-list-view">
            {filteredWidgets.map((w) => {
              const meta = WIDGET_META[w.id] || {
                icon: <Zap size={18} />,
                name: w.name,
                categoryName: 'Widget'
              };
              const wStatus = getWidgetStatus(w.id);
              const isFav = favorites.includes(w.id);
              const isCopied = copiedCardId === w.id;
              const isToggleLoading = widgetToggleLoading[w.id];

              return (
                <div
                  key={w.id}
                  className="dashnew-list-row cursor-target"
                  data-cursor-label={meta.name}
                  role="button"
                  tabIndex={0}
                  onClick={() => navigate(`/settings?widget=${w.id}`)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigate(`/settings?widget=${w.id}`);
                    }
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', minWidth: 0 }}>
                    <button
                      type="button"
                      className={`dashnew-card-fav-btn ${isFav ? 'is-fav' : ''}`}
                      onClick={(e) => toggleFavorite(w.id, e)}
                    >
                      <Star size={16} fill={isFav ? '#f59e0b' : 'none'} stroke={isFav ? '#f59e0b' : 'currentColor'} />
                    </button>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                        <span style={{ fontWeight: 800, color: 'var(--text-primary)', fontSize: '0.98rem' }}>
                          {meta.name || w.name}
                        </span>
                        <span className="dashnew-card-category-pill">{meta.categoryName}</span>
                      </div>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                        {meta.desc}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexShrink: 0 }} onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      className={`dashnew-tool-btn ${isCopied ? 'copied' : ''} cursor-target`}
                      onClick={(e) => handleCopyCardUrl(w.id, e)}
                    >
                      {isCopied ? <Check size={13} color="#34d399" /> : <Copy size={13} />}
                      <span>{isCopied ? 'คัดลอกแล้ว' : 'OBS Link'}</span>
                    </button>

                    <button
                      type="button"
                      className="dashnew-action-primary cursor-target"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/settings?widget=${w.id}`);
                      }}
                    >
                      <span>ปรับแต่ง</span>
                    </button>

                    <button
                      type="button"
                      className={`dashnew-power-btn ${wStatus.active ? 'on' : 'off'} cursor-target`}
                      disabled={!wStatus.globalEnabled || !wStatus.hasAccess || isToggleLoading}
                      onClick={(e) => handleToggleUserWidget(w.id, wStatus.userEnabled, e)}
                    >
                      <Power size={12} />
                      <span>{isToggleLoading ? '...' : wStatus.userEnabled ? 'ON' : 'OFF'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
  );
}
