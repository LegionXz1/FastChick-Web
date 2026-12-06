import React, { useEffect, useState, useRef, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import UpdateModal from '../components/UpdateModal';
import RandomKillerSettings from '../components/RandomKillerSettings';
import DbdPerksSettings from '../components/DbdPerksSettings';
import SpotifySrSettings from '../components/SpotifySrSettings';
import CustomCounterSettings from '../components/CustomCounterSettings';
import LoyaltyCardSettings from '../components/LoyaltyCardSettings';
import TwitchShoutoutSettings from '../components/TwitchShoutoutSettings';
import ValorantAgentSettings from '../components/ValorantAgentSettings';
import CustomWheelSettings from '../components/CustomWheelSettings';
import { API_BASE, WS_BASE } from '../config';
import './SecretSettings.css';
import {
  Sliders,
  Sparkles,
  Save,
  Loader2,
  Eye,
  Megaphone,
  Play,
  RotateCw,
  RotateCcw,
  Maximize2,
  Copy,
  Check,
  Info,
  Dices,
  Skull,
  Crosshair,
  Award,
  Music,
  Volume2,
  ArrowLeft,
  Search,
  ExternalLink,
  Power,
  Calculator,
  Plus,
  Minus,
  Trophy,
  Palette,
  Layers,
  Monitor,
  Flame,
  Tv,
  CheckCircle2,
  HelpCircle,
  Hash,
  ChevronRight,
  ChevronDown,
  ChevronLeft,
  LayoutGrid,
  ShieldCheck,
  RefreshCw,
  Ticket,
  X,
  History,
  Trash2,
  Pause,
  SkipForward,
  Undo,
  AlertCircle,
  ListMusic,
  CalendarCheck,
  Users,
  LogIn,
  Gift,
  Clock,
  LogOut,
  Zap,
  Radio,
  Link as LinkIcon
} from 'lucide-react';

const WIDGET_CATEGORIES = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'game', label: 'เกม & สุ่ม' },
  { id: 'twitch', label: 'แชท & คอมมูนิตี้' },
  { id: 'music', label: 'เพลง & มีเดีย' }
];

const socket = io(WS_BASE);

const WIDGET_META = {
  'dbd-perks': {
    name: 'DBD Random Perk',
    icon: <Dices size={20} />,
    desc: 'สุ่มเปิร์ค Survivor & Killer สำหรับ Dead by Daylight',
    gradient: 'linear-gradient(135deg, #ea580c, #c2410c)',
    category: 'game',
    color: '#ea580c'
  },
  'random-killer': {
    name: 'DBD Random Killer',
    icon: <Skull size={20} />,
    desc: 'สุ่มฆาตกร Dead by Daylight พร้อมรูปภาพและแฟ้มประวัติ',
    gradient: 'linear-gradient(135deg, #ef4444, #b91c1c)',
    category: 'game',
    color: '#ef4444'
  },
  'custom-counter': {
    name: 'Custom Counter',
    icon: <Calculator size={20} />,
    desc: 'นับยอดสถิติ ควบคุมผ่านเว็บ และสั่งเพิ่มลดผ่านแชท/แต้มช่อง',
    gradient: 'linear-gradient(135deg, #f59e0b, #d97706)',
    category: 'twitch',
    color: '#f59e0b'
  },
  'valorant-agent': {
    name: 'Valorant Agent Roulette',
    icon: <Crosshair size={20} />,
    desc: 'สุ่มตัวละคร Valorant พร้อมเสียงพากย์และ Role คัดกรอง',
    gradient: 'linear-gradient(135deg, #ff4655, #0f1923)',
    category: 'game',
    color: '#ff4655'
  },
  'spotify-sr': {
    name: 'Spotify Song Request',
    icon: <Music size={20} />,
    desc: 'ขอเพลง Spotify ผ่านแชท !sr หรือใช้ Channel Points พร้อมคิวเพลง',
    gradient: 'linear-gradient(135deg, #10b981, #047857)',
    category: 'music',
    color: '#10b981'
  },
  'twitch-shoutout': {
    name: 'Twitch Shoutout',
    icon: <Megaphone size={20} />,
    desc: 'ป็อปอัปแนะนำและโปรโมทช่องสตรีมเมอร์ พร้อมวิดีโอและคลิป',
    gradient: 'linear-gradient(135deg, #0284c7, #0369a1)',
    category: 'twitch',
    color: '#0284c7'
  },
  'loyalty-card': {
    name: 'Loyalty Card',
    icon: <Ticket size={20} />,
    desc: 'การ์ดสะสมแต้มแชทและเช็คอินสตรีมเมอร์',
    gradient: 'linear-gradient(135deg, #7c3aed, #4f46e5)',
    category: 'twitch',
    color: '#7c3aed'
  },
  'custom-wheel': {
    name: 'Custom Wheel',
    icon: <Dices size={20} />,
    desc: 'วงล้อสุ่มตั้งตัวเลือก สี และโอกาสออกเองได้ เชื่อมแต้มช่อง Twitch',
    gradient: 'linear-gradient(135deg, #ec4899, #8b5cf6)',
    category: 'twitch',
    color: '#ec4899'
  }
};

const THEME_PRESETS = {
  'cyberpunk': { name: 'Neon Cyberpunk', bg: 'linear-gradient(135deg, #00f0ff, #ff0055)' },
  'minimal-glass': { name: 'Glassmorphism', bg: 'linear-gradient(135deg, rgba(255,255,255,0.2), rgba(0,0,0,0.4))' },
  'clean-hud': { name: 'Clean HUD', bg: 'linear-gradient(135deg, #1e293b, #0f172a)' },
  'souls': { name: 'Dark Souls', bg: 'linear-gradient(135deg, #78350f, #1c1917)' },
  'arcade': { name: 'Retro 80s', bg: 'linear-gradient(135deg, #f43f5e, #8b5cf6)' },
  'vinyl': { name: 'Retro Vinyl', bg: 'linear-gradient(135deg, #18181b, #27272a)' },
  'minimal': { name: 'Stealth Black', bg: 'linear-gradient(135deg, #111827, #030712)' }
};

export default function SecretSettings() {
  const navigate = useNavigate();
  const [token, setToken] = useState(() => localStorage.getItem('solocast_user_token') || '');
  const [status, setStatus] = useState({ connected: false, username: '', isAdmin: false, userId: '' });
  const [showUpdateModal, setShowUpdateModal] = useState(null);

  // Widget Selection & List
  const [widgets, setWidgets] = useState([]);
  const [selectedWidget, setSelectedWidget] = useState(() => {
    try {
      const p = new URLSearchParams(window.location.search).get('widget');
      return (p && WIDGET_META[p]) ? p : 'dbd-perks';
    } catch {
      return 'dbd-perks';
    }
  });
  const [widgetStatusOverview, setWidgetStatusOverview] = useState({ user: {}, global: {}, access: {} });

  // Sync URL search param when selected widget changes
  useEffect(() => {
    try {
      const url = new URL(window.location);
      if (url.searchParams.get('widget') !== selectedWidget) {
        url.searchParams.set('widget', selectedWidget);
        window.history.replaceState({}, '', url.toString());
      }
    } catch { }
  }, [selectedWidget]);

  // Widget Switcher Modal State
  const [isSwitcherOpen, setIsSwitcherOpen] = useState(false);
  const [switcherCategory, setSwitcherCategory] = useState('all');
  const [switcherSearch, setSwitcherSearch] = useState('');

  // Close switcher on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isSwitcherOpen) {
        setIsSwitcherOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSwitcherOpen]);

  // Quick Prev / Next Widget Navigation
  const handlePrevWidget = () => {
    const currentIndex = widgets.findIndex(w => w.id === selectedWidget);
    if (currentIndex > 0) {
      setSelectedWidget(widgets[currentIndex - 1].id);
    } else if (widgets.length > 0) {
      setSelectedWidget(widgets[widgets.length - 1].id);
    }
  };

  const handleNextWidget = () => {
    const currentIndex = widgets.findIndex(w => w.id === selectedWidget);
    if (currentIndex !== -1 && currentIndex < widgets.length - 1) {
      setSelectedWidget(widgets[currentIndex + 1].id);
    } else if (widgets.length > 0) {
      setSelectedWidget(widgets[0].id);
    }
  };

  // Filtered widgets for switcher modal
  const filteredWidgets = useMemo(() => {
    return widgets.filter(w => {
      const meta = WIDGET_META[w.id] || {};
      const matchesCat = switcherCategory === 'all' || meta.category === switcherCategory;
      const q = switcherSearch.toLowerCase().trim();
      const matchesSearch = !q ||
        (meta.name && meta.name.toLowerCase().includes(q)) ||
        (w.name && w.name.toLowerCase().includes(q)) ||
        (w.id && w.id.toLowerCase().includes(q)) ||
        (meta.desc && meta.desc.toLowerCase().includes(q));
      return matchesCat && matchesSearch;
    });
  }, [widgets, switcherCategory, switcherSearch]);

  // Active Category Tab
  // 'quick' | 'design' | 'twitch' | 'content' | 'audio' | 'obs' | 'history' | 'all'
  const [activeCategory, setActiveCategory] = useState('quick');
  const [searchQuery, setSearchQuery] = useState('');

  // Schema & Fields
  const [schema, setSchema] = useState(null);
  const [fieldData, setFieldData] = useState({});
  const [originalFieldData, setOriginalFieldData] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState('');
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedReward, setCopiedReward] = useState('');

  // Preview State
  const [previewBg, setPreviewBg] = useState('checker'); // 'checker' | 'black' | 'green' | 'magenta'
  const [previewKey, setPreviewKey] = useState(0);
  const previewIframeRef = useRef(null);
  const saveTimeoutRef = useRef(null);

  // Content Data for Specific Widgets
  const [killersList, setKillersList] = useState([]);
  const [dbdPerksList, setDbdPerksList] = useState({ survivor: [], killer: [] });
  const [dbdRole, setDbdRole] = useState('survivor');
  const [dbdSearchQuery, setDbdSearchQuery] = useState('');
  const [agentsList, setAgentsList] = useState([]);
  const [isRollingValorant, setIsRollingValorant] = useState(false);
  const [syncValSuccess, setSyncValSuccess] = useState('');
  const [syncPerksSuccess, setSyncPerksSuccess] = useState('');
  const [isSyncingPerks, setIsSyncingPerks] = useState(false);
  const [isSyncingValorant, setIsSyncingValorant] = useState(false);
  const [counterCount, setCounterCount] = useState(0);
  const [counterCustomInput, setCounterCustomInput] = useState('');
  const [partyTab, setPartyTab] = useState('create');
  const [joinInputCode, setJoinInputCode] = useState('');
  const [createInputCode, setCreateInputCode] = useState(() => 'party-' + Math.random().toString(36).substring(2, 6));
  const [copiedRoom, setCopiedRoom] = useState(false);
  const [roomMembers, setRoomMembers] = useState([]);

  // DBD Scoreboard State
  const [scoreboardData, setScoreboardData] = useState({ killerKills: 0, killerDraws: 0, killerEscapes: 0 });
  const [showDbdCmdEditor, setShowDbdCmdEditor] = useState(false);
  const [dbdCmdSaveSuccess, setDbdCmdSaveSuccess] = useState('');

  // Spotify Song Request State
  const [spotifyStatus, setSpotifyStatus] = useState({ configured: false, connected: false, displayName: null, product: null });
  const [spotifyLoading, setSpotifyLoading] = useState(false);
  const [nowPlaying, setNowPlaying] = useState(null);
  const [spotifyQueue, setSpotifyQueue] = useState([]);
  const [spotifyMsg, setSpotifyMsg] = useState({ type: '', text: '' });
  const [srSearchQuery, setSrSearchQuery] = useState('');
  const [srIsRequesting, setSrIsRequesting] = useState(false);

  // Roll History State
  const [rollHistory, setRollHistory] = useState([]);
  const [historySearch, setHistorySearch] = useState('');

  // Check URL query parameters (e.g. Spotify Auth Return)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('spotify_connected') === '1') {
      setSelectedWidget('spotify-sr');
      setSpotifyMsg({ type: 'success', text: 'เชื่อมต่อบัญชี Spotify สำเร็จแล้ว! พร้อมใช้งาน' });
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (params.get('spotify_error')) {
      setSelectedWidget('spotify-sr');
      setSpotifyMsg({ type: 'error', text: `การเชื่อมต่อ Spotify ไม่สำเร็จ: ${params.get('spotify_error')}` });
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  // Check Session
  useEffect(() => {
    const activeToken = token || localStorage.getItem('solocast_user_token');
    if (!activeToken) return;

    fetch(`${API_BASE}/api/auth/me`, {
      headers: { 'Authorization': `Bearer ${activeToken}` }
    })
      .then(res => res.json())
      .then(data => {
        if (data.loggedIn && data.user) {
          setStatus({
            connected: true,
            username: data.user.displayName || data.user.username,
            isAdmin: data.user.isAdmin,
            userId: data.user.userId,
            overlayToken: data.user.overlayToken || ''
          });
          socket.emit('join_user', { token: activeToken, userId: data.user.userId, overlayToken: data.user.overlayToken });
        }
      })
      .catch(() => { });
  }, [token]);

  // Load Widgets
  useEffect(() => {
    fetch(`${API_BASE}/api/widgets`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setWidgets(data);
          if (!selectedWidget && data.length > 0) {
            setSelectedWidget(data[0].id);
          }
        }
      })
      .catch(() => { });
  }, []);

  // Fetch Status Overview
  const fetchStatusOverview = useCallback(() => {
    if (!status.userId) return;
    const activeToken = token || localStorage.getItem('solocast_user_token');
    fetch(`${API_BASE}/api/widgets/status-overview?user=${encodeURIComponent(status.userId)}&username=${encodeURIComponent(status.username || '')}`, {
      headers: activeToken ? { 'Authorization': `Bearer ${activeToken}` } : {}
    })
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (data && data.user) {
          setWidgetStatusOverview(data);
        }
      })
      .catch(() => { });
  }, [status.userId, status.username, token]);

  useEffect(() => {
    fetchStatusOverview();
  }, [fetchStatusOverview]);

  // Spotify Data Fetcher
  const fetchSpotifyData = useCallback(async () => {
    if (selectedWidget !== 'spotify-sr') return;
    try {
      const u = encodeURIComponent(status.userId || '');
      const [resStatus, resQueue, resCurrent] = await Promise.all([
        fetch(`${API_BASE}/api/spotify/status?userId=${u}`).then(r => r.ok ? r.json() : null),
        fetch(`${API_BASE}/api/spotify/queue?userId=${u}`).then(r => r.ok ? r.json() : { queue: [] }),
        fetch(`${API_BASE}/api/spotify/current?userId=${u}`).then(r => r.ok ? r.json() : null)
      ]);
      if (resStatus) setSpotifyStatus(resStatus);
      if (resQueue && Array.isArray(resQueue.queue)) setSpotifyQueue(resQueue.queue);
      if (resCurrent) setNowPlaying(resCurrent);
    } catch (_) { }
  }, [selectedWidget, status.userId]);

  // Load Schema and Saved Settings for Active Widget
  useEffect(() => {
    if (!selectedWidget) return;
    setSchema(null);

    const u = status.userId || status.username || '';
    const activeToken = token || localStorage.getItem('solocast_user_token');
    const tokenQuery = status.overlayToken ? `&token=${encodeURIComponent(status.overlayToken)}` : '';
    Promise.all([
      fetch(`${API_BASE}/api/widgets/${selectedWidget}/schema`).then(r => r.ok ? r.json() : null),
      fetch(`${API_BASE}/api/widgets/${selectedWidget}/settings?user=${encodeURIComponent(u)}${tokenQuery}`, {
        headers: activeToken ? { 'Authorization': `Bearer ${activeToken}` } : {}
      }).then(r => r.ok ? r.json() : null)
    ]).then(([sch, setts]) => {
      setSchema(sch || {});
      const defaults = {};
      if (sch) {
        for (const k in sch) {
          defaults[k] = sch[k].value !== undefined ? sch[k].value : '';
        }
      }
      const combined = { ...defaults, ...(setts || {}) };
      setFieldData(combined);
      setOriginalFieldData(combined);
    });

    // Special Content data
    if (selectedWidget === 'random-killer') {
      setActiveCategory(prev => (['quick', 'content', 'design', 'history'].includes(prev) ? prev : 'quick'));
      fetch(`${API_BASE}/api/widgets/random-killer/killers`).then(r => r.json()).then(setKillersList).catch(() => { });
    } else if (selectedWidget === 'dbd-perks') {
      setActiveCategory(prev => (['quick', 'content', 'design', 'history'].includes(prev) ? prev : 'quick'));
      fetch(`${API_BASE}/api/widgets/dbd-perks/perks`).then(r => r.json()).then(setDbdPerksList).catch(() => { });
    } else if (selectedWidget === 'valorant-agent') {
      setActiveCategory(prev => (['quick', 'content', 'design', 'history'].includes(prev) ? prev : 'quick'));
      fetch(`${API_BASE}/api/widgets/valorant-agent/agents`)
        .then(r => r.json())
        .then(d => setAgentsList(Array.isArray(d) ? d : (Array.isArray(d?.agents) ? d.agents : [])))
        .catch(() => { });
    } else if (selectedWidget === 'custom-counter') {
      setActiveCategory(prev => (['quick', 'content', 'design', 'history'].includes(prev) ? prev : 'quick'));
      fetch(`${API_BASE}/api/widgets/custom-counter/data?user=${encodeURIComponent(status.userId || status.username || '')}`)
        .then(r => r.json())
        .then(d => {
          if (d && d.count !== undefined) setCounterCount(d.count);
        }).catch(() => { });
    } else if (selectedWidget === 'dbd-scoreboard') {
      fetch(`${API_BASE}/api/widgets/dbd-scoreboard/data?user=${encodeURIComponent(status.userId || status.username || '')}`)
        .then(r => r.json())
        .then(d => {
          if (d && d.scoreData) setScoreboardData(d.scoreData);
        }).catch(() => { });
    } else if (selectedWidget === 'spotify-sr') {
      setActiveCategory(prev => (['quick', 'content', 'design', 'history'].includes(prev) ? prev : 'quick'));
      fetchSpotifyData();
    } else if (selectedWidget === 'loyalty-card') {
      setActiveCategory(prev => (['quick', 'design', 'content', 'history'].includes(prev) ? prev : 'quick'));
    } else if (selectedWidget === 'twitch-shoutout') {
      setActiveCategory(prev => (['quick', 'design'].includes(prev) ? prev : 'quick'));
    } else if (selectedWidget === 'custom-wheel') {
      setActiveCategory(prev => (['quick', 'content', 'design', 'history'].includes(prev) ? prev : 'quick'));
    }

    // Load Roll History
    if (selectedWidget !== 'twitch-shoutout') {
      fetch(`${API_BASE}/api/widgets/${selectedWidget}/history?user=${encodeURIComponent(status.userId || status.username || '')}`, {
        headers: token ? { 'Authorization': `Bearer ${token}` } : {}
      })
        .then(r => r.ok ? r.json() : [])
        .then(d => {
          setRollHistory(Array.isArray(d) ? d : []);
        }).catch(() => { });
    } else {
      setRollHistory([]);
    }
  }, [selectedWidget, status.userId, status.username, fetchSpotifyData]);

  // Keep Socket in sync with user & channel rooms on connect / reconnect
  useEffect(() => {
    const target = status.userId || status.username;
    if (!target) return;
    const handleConnect = () => {
      if (status.userId) socket.emit('join_user', { userId: status.userId, token });
      if (status.username || status.userId) socket.emit('join_channel', status.username || status.userId);
    };
    socket.on('connect', handleConnect);
    if (socket.connected) {
      handleConnect();
    }
    return () => {
      socket.off('connect', handleConnect);
    };
  }, [status.userId, status.username, token]);

  // Real-time Socket Event Listeners
  useEffect(() => {
    const handleNewRoll = (payload) => {
      if (payload && payload.widgetId === selectedWidget && payload.item) {
        setRollHistory(prev => {
          if (prev.some(it => it.id === payload.item.id)) return prev;
          return [payload.item, ...prev].slice(0, 100);
        });
      }
    };

    const handleClearedHistory = (payload) => {
      if (payload && payload.widgetId === selectedWidget) {
        setRollHistory([]);
      }
    };

    const handleDbdPerksUpdated = (newData) => {
      if (newData) setDbdPerksList(newData);
    };

    const handleSpotifyNowPlaying = (data) => {
      if (data && (!data.userId || String(data.userId) === String(status.userId))) {
        setNowPlaying(data);
      }
    };

    const handleSpotifyQueueUpdated = (data) => {
      if (data && (!data.userId || String(data.userId) === String(status.userId)) && Array.isArray(data.queue)) {
        setSpotifyQueue(data.queue);
      }
    };

    const handleSpotifyNewRequest = (data) => {
      if (data && (!data.userId || String(data.userId) === String(status.userId))) {
        fetchSpotifyData();
      }
    };

    const handleCounterUpdated = (data) => {
      if (!data) return;
      const myId = String(status.userId || status.username || '').toLowerCase();
      if (myId && data.userId && String(data.userId).toLowerCase() !== myId) {
        const isAssociated = Array.isArray(data.associatedUserIds) && data.associatedUserIds.some(id => String(id).toLowerCase() === myId);
        const currentRoom = String(fieldData.sharedRoom || '').trim().toLowerCase();
        const eventRoom = String(data.sharedRoom || '').trim().toLowerCase();
        const isSameRoom = Boolean(currentRoom && eventRoom && currentRoom === eventRoom);
        if (!isAssociated && !isSameRoom) {
          return;
        }
      }
      if (data.count !== undefined) {
        setCounterCount(data.count);
        setFieldData(prev => ({ ...prev, currentCount: data.count }));
      }
    };

    const handleScoreboardUpdated = (data) => {
      if (!data) return;
      const targetUser = String(status.userId || status.username || '').toLowerCase();
      if (targetUser) {
        const match = String(data.userId || '').toLowerCase() === targetUser ||
          String(data.username || '').toLowerCase() === targetUser ||
          (Array.isArray(data.associatedUserIds) && data.associatedUserIds.some(id => String(id).toLowerCase() === targetUser));
        if (!match) return;
      }
      if (data.scoreData) {
        setScoreboardData(data.scoreData);
      }
    };

    const handleWidgetStatusUpdated = (payload) => {
      if (!payload) return;
      if (payload.type === 'access') {
        fetchStatusOverview();
        return;
      }
      setWidgetStatusOverview(prev => {
        const updated = { ...prev };
        if (payload.type === 'global') {
          updated.global = { ...updated.global, [payload.widgetId]: { ...(updated.global[payload.widgetId] || {}), enabled: payload.enabled, reason: payload.reason || '' } };
        } else if (payload.type === 'user' && (payload.userId === status.userId || payload.userId === status.username)) {
          updated.user = { ...updated.user, [payload.widgetId]: payload.enabled };
        }
        return updated;
      });
    };

    const handleAccessChanged = () => {
      fetchStatusOverview();
    };

    socket.on('widget_roll_history_item', handleNewRoll);
    socket.on('widget_roll_history_cleared', handleClearedHistory);
    socket.on('dbd_perks_updated', handleDbdPerksUpdated);
    socket.on('spotify_now_playing', handleSpotifyNowPlaying);
    socket.on('spotify_queue_updated', handleSpotifyQueueUpdated);
    socket.on('spotify_new_request', handleSpotifyNewRequest);
    const handleRoomMembersUpdated = (data) => {
      if (!data) return;
      const currentRoom = String(fieldData.sharedRoom || '').trim().toLowerCase();
      if (currentRoom && data.roomCode && data.roomCode.toLowerCase() === currentRoom.toLowerCase()) {
        if (Array.isArray(data.members)) {
          setRoomMembers(data.members);
        }
      }
    };

    socket.on('counter_updated', handleCounterUpdated);
    socket.on('counter_room_members_updated', handleRoomMembersUpdated);
    socket.on('dbd_scoreboard_updated', handleScoreboardUpdated);
    socket.on('widget_status_updated', handleWidgetStatusUpdated);
    socket.on('widget_access_changed', handleAccessChanged);

    return () => {
      socket.off('widget_roll_history_item', handleNewRoll);
      socket.off('widget_roll_history_cleared', handleClearedHistory);
      socket.off('dbd_perks_updated', handleDbdPerksUpdated);
      socket.off('spotify_now_playing', handleSpotifyNowPlaying);
      socket.off('spotify_queue_updated', handleSpotifyQueueUpdated);
      socket.off('spotify_new_request', handleSpotifyNewRequest);
      socket.off('counter_updated', handleCounterUpdated);
      socket.off('counter_room_members_updated', handleRoomMembersUpdated);
      socket.off('dbd_scoreboard_updated', handleScoreboardUpdated);
      socket.off('widget_status_updated', handleWidgetStatusUpdated);
      socket.off('widget_access_changed', handleAccessChanged);
    };
  }, [selectedWidget, status.userId, status.username, fetchSpotifyData, fetchStatusOverview]);

  // Join Shared Counter Room and fetch members when configured
  useEffect(() => {
    if (selectedWidget === 'custom-counter' && fieldData.sharedRoom) {
      const room = String(fieldData.sharedRoom).trim().toLowerCase();
      if (room) {
        if (socket) socket.emit('join_counter_room', room);
        fetch(`${API_BASE}/api/widgets/custom-counter/members?room=${encodeURIComponent(room)}`)
          .then(res => res.json())
          .then(data => {
            if (data && Array.isArray(data.members)) {
              setRoomMembers(data.members);
            }
          })
          .catch(() => { });
      }
    } else {
      setRoomMembers([]);
    }
  }, [selectedWidget, fieldData.sharedRoom]);

  // Handle Field Value Change with Debounced Auto-Save
  const handleFieldChange = (key, value) => {
    setFieldData(prev => {
      const next = { ...prev, [key]: value };
      // Real-time postMessage to preview iframe
      if (previewIframeRef.current && previewIframeRef.current.contentWindow) {
        try {
          previewIframeRef.current.contentWindow.postMessage({
            type: 'onFieldsUpdate',
            fieldData: next,
            ...next
          }, '*');
        } catch (_) { }
      }

      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = setTimeout(() => {
        handleSave(next, true);
      }, 700);

      return next;
    });
  };

  // Has Unsaved Changes
  const hasUnsavedChanges = useMemo(() => {
    return JSON.stringify(fieldData) !== JSON.stringify(originalFieldData);
  }, [fieldData, originalFieldData]);

  // Save Settings
  const handleSave = async (dataToSave = fieldData, isSilent = false) => {
    if (!isSilent) setIsSaving(true);
    try {
      const u = status.userId || status.username || 'default';
      const res = await fetch(`${API_BASE}/api/widgets/${selectedWidget}/settings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user: u,
          settings: dataToSave
        })
      });
      const data = await res.json();
      if (data.success) {
        if (selectedWidget === 'custom-counter' && data.settings?.currentCount !== undefined) {
          setCounterCount(Number(data.settings.currentCount));
          setFieldData(prev => ({ ...prev, currentCount: Number(data.settings.currentCount) }));
        }
        setOriginalFieldData(dataToSave);
        if (!isSilent) {
          setSaveSuccess('บันทึกการตั้งค่าสำเร็จและซิงค์ไปยัง OBS เรียบร้อยแล้ว!');
          setTimeout(() => setSaveSuccess(''), 3000);
        }
      }
    } catch (e) {
      console.error('Save error:', e);
    } finally {
      if (!isSilent) setIsSaving(false);
    }
  };

  // Reset to original saved
  const handleReset = () => {
    setFieldData(originalFieldData);
    if (previewIframeRef.current && previewIframeRef.current.contentWindow) {
      previewIframeRef.current.contentWindow.postMessage({
        type: 'onFieldsUpdate',
        fieldData: originalFieldData,
        ...originalFieldData
      }, '*');
    }
  };

  // Reset to schema defaults
  const handleResetToDefaults = () => {
    if (!schema) return;
    if (!window.confirm('คุณต้องการรีเซ็ตการตั้งค่าทั้งหมดของ Widget นี้กลับเป็นค่าเริ่มต้นใช่หรือไม่?')) return;
    const defaults = {};
    for (const k in schema) {
      defaults[k] = schema[k].value !== undefined ? schema[k].value : '';
    }
    setFieldData(defaults);
    if (previewIframeRef.current && previewIframeRef.current.contentWindow) {
      previewIframeRef.current.contentWindow.postMessage({
        type: 'onFieldsUpdate',
        fieldData: defaults,
        ...defaults
      }, '*');
    }
  };

  // Toggle Widget Active/Inactive
  const handleToggleWidget = async () => {
    const isCurrentlyActive = widgetStatusOverview.user[selectedWidget] === true;
    const newEnabled = !isCurrentlyActive;
    try {
      const res = await fetch(`${API_BASE}/api/user/widgets/${selectedWidget}/status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          user: status.userId || status.username || 'default',
          username: status.username || '',
          enabled: newEnabled
        })
      });
      const data = await res.json();
      if (res.ok) {
        setWidgetStatusOverview(prev => ({
          ...prev,
          user: {
            ...prev.user,
            [selectedWidget]: newEnabled
          }
        }));
      } else if (data.globallyDisabled) {
        alert('Widget นี้ถูกปิดโดยผู้ดูแลระบบ ไม่สามารถเปิดใช้งานได้ในขณะนี้');
      } else if (data.accessDenied) {
        alert('คุณไม่ได้รับสิทธิ์ให้ใช้งาน Widget นี้');
      } else {
        alert(data.error || 'ไม่สามารถเปลี่ยนสถานะ Widget ได้');
      }
    } catch (_) { }
  };

  // DBD Scoreboard Update Handler
  const handleScoreboardUpdate = async (action, target, value) => {
    const u = status.userId || status.username || 'default';
    try {
      const res = await fetch(`${API_BASE}/api/widgets/dbd-scoreboard/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user: u,
          action,
          target,
          value,
          updatedBy: status.username || 'SecretSettings'
        })
      });
      const data = await res.json();
      if (data.success && data.scoreData) {
        setScoreboardData(data.scoreData);
      }
    } catch (e) {
      console.error('Error updating scoreboard:', e);
    }
  };

  // Custom Counter update handler
  const handleCounterUpdate = async (action, delta, value) => {
    const u = status.userId || status.username || 'default';
    try {
      const res = await fetch(`${API_BASE}/api/widgets/custom-counter/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user: u,
          action,
          delta,
          value,
          updatedBy: status.username || 'SecretSettings'
        })
      });
      const data = await res.json();
      if (data.success && data.count !== undefined) {
        setCounterCount(data.count);
        setFieldData(prev => ({ ...prev, currentCount: data.count }));
      }
    } catch (e) {
      console.error('Error updating counter:', e);
    }
  };

  const handleCounterStep = (delta) => {
    handleCounterUpdate(delta > 0 ? 'inc' : 'dec', Math.abs(delta));
  };

  const handleCounterSet = (val) => {
    if (val === '' || isNaN(val)) return;
    handleCounterUpdate('set', undefined, Number(val));
  };

  // Roll Valorant
  const handleRollValorant = async (overrideMode) => {
    setIsRollingValorant(true);
    try {
      const res = await fetch(`${API_BASE}/api/widgets/valorant-agent/roll`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user: status.userId,
          username: status.username || 'Streamer',
          roleFilter: fieldData.roleFilter || 'all',
          mode: overrideMode || fieldData.mode || 'single',
          excludedAgents: fieldData.excludedAgents || []
        })
      });
      const data = await res.json();
      if (data.success && data.historyItem) {
        setRollHistory(prev => [data.historyItem, ...prev].slice(0, 100));
      }
    } catch (err) {
      console.error('Error rolling Valorant agent:', err);
    } finally {
      setTimeout(() => setIsRollingValorant(false), 800);
    }
  };

  // Sync Valorant Agents
  const handleSyncValorant = async () => {
    setIsSyncingValorant(true);
    setSyncValSuccess('');
    try {
      const res = await fetch(`${API_BASE}/api/widgets/valorant-agent/sync`, {
        method: 'POST',
        headers: token ? { 'Authorization': `Bearer ${token}` } : {}
      });
      const data = await res.json();
      if (data.success && data.data) {
        setAgentsList(data.data.agents || []);
        setSyncValSuccess(`อัปเดตตัวละครสำเร็จ! (ทั้งหมด ${data.data.total} ตัว)`);
        setTimeout(() => setSyncValSuccess(''), 4000);
      }
    } catch (err) {
      console.error('Error syncing Valorant agents:', err);
    } finally {
      setIsSyncingValorant(false);
    }
  };

  // Sync DBD Perks
  const handleSyncDbdPerks = async () => {
    if (!status.isAdmin) {
      alert('เฉพาะผู้ดูแลระบบ (Admin) เท่านั้นที่สามารถซิงค์เปิร์คได้');
      return;
    }
    setIsSyncingPerks(true);
    setSyncPerksSuccess('');
    try {
      const res = await fetch(`${API_BASE}/api/widgets/dbd-perks/sync`, {
        method: 'POST',
        headers: token ? { 'Authorization': `Bearer ${token}` } : {}
      });
      const data = await res.json();
      if (data.success && data.data) {
        setDbdPerksList(data.data);
        setSyncPerksSuccess(`อัปเดตเปิร์คเรียบร้อย! (ทั้งหมด ${data.data.total} เปิร์ค)`);
        setTimeout(() => setSyncPerksSuccess(''), 4000);
      } else {
        alert('ไม่สามารถอัปเดตเปิร์คได้: ' + (data.error || 'ไม่มีสิทธิ์เข้าถึง'));
      }
    } catch (err) {
      console.error('Error syncing DBD perks:', err);
    } finally {
      setIsSyncingPerks(false);
    }
  };

  // Clear Roll History
  const handleClearHistory = async () => {
    if (!window.confirm('คุณต้องการล้างประวัติกิจกรรมทั้งหมดใช่หรือไม่?')) return;
    try {
      await fetch(`${API_BASE}/api/widgets/${selectedWidget}/history?user=${encodeURIComponent(status.userId || status.username || '')}`, {
        method: 'DELETE',
        headers: token ? { 'Authorization': `Bearer ${token}` } : {}
      });
      setRollHistory([]);
    } catch (err) {
      console.error('Failed to clear roll history:', err);
    }
  };

  // Spotify Control Handlers
  const handleConnectSpotify = async () => {
    setSpotifyLoading(true);
    setSpotifyMsg({ type: '', text: '' });
    try {
      const res = await fetch(`${API_BASE}/api/spotify/auth-url?userId=${encodeURIComponent(status.userId || '')}&returnTo=${encodeURIComponent('/settings?widget=spotify-sr')}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        setSpotifyMsg({ type: 'error', text: data.error || 'ไม่สามารถสร้างลิงก์เข้าสู่ระบบ Spotify ได้ (ตรวจสอบ .env)' });
      }
    } catch (e) {
      setSpotifyMsg({ type: 'error', text: e.message });
    } finally {
      setSpotifyLoading(false);
    }
  };

  const handleDisconnectSpotify = async () => {
    if (!window.confirm('คุณต้องการยกเลิกการเชื่อมต่อ Spotify ใช่หรือไม่?')) return;
    setSpotifyLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/spotify/disconnect`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setSpotifyStatus({ configured: true, connected: false, displayName: null, product: null });
        setNowPlaying(null);
        setSpotifyQueue([]);
        setSpotifyMsg({ type: 'success', text: 'ยกเลิกการเชื่อมต่อ Spotify สำเร็จแล้ว' });
      }
    } catch (e) {
      setSpotifyMsg({ type: 'error', text: e.message });
    } finally {
      setSpotifyLoading(false);
    }
  };

  const handleSkipTrack = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/spotify/skip`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'ไม่สามารถข้ามเพลงได้');
      } else {
        fetchSpotifyData();
      }
    } catch (e) {
      alert('ข้ามเพลงไม่สำเร็จ: ' + e.message);
    }
  };

  const handleManualSongRequest = async (e) => {
    if (e) e.preventDefault();
    if (!srSearchQuery.trim()) return;
    setSrIsRequesting(true);
    setSpotifyMsg({ type: '', text: '' });
    try {
      const res = await fetch(`${API_BASE}/api/spotify/request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          query: srSearchQuery.trim(),
          requester: status.username || 'Dashboard'
        })
      });
      const data = await res.json();
      if (res.ok) {
        setSrSearchQuery('');
        setSpotifyMsg({ type: 'success', text: `เพิ่มเพลง "${data.track.name} - ${data.track.artist}" เข้าคิวแล้ว!` });
        fetchSpotifyData();
      } else {
        setSpotifyMsg({ type: 'error', text: data.error || 'เพิ่มเพลงไม่สำเร็จ' });
      }
    } catch (err) {
      setSpotifyMsg({ type: 'error', text: err.message });
    } finally {
      setSrIsRequesting(false);
    }
  };

  const handleDeleteQueueItem = async (itemId) => {
    try {
      const res = await fetch(`${API_BASE}/api/spotify/queue/${itemId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setSpotifyQueue(prev => prev.filter(it => it.id !== itemId));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleClearQueue = async () => {
    if (!window.confirm('คุณต้องการล้างคิวเพลงทั้งหมดใช่หรือไม่?')) return;
    try {
      const res = await fetch(`${API_BASE}/api/spotify/queue`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setSpotifyQueue([]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Simulate/Test Trigger
  const handleSimulate = () => {
    const uName = status.username || 'TestViewer';
    const av = `/api/twitch/avatar/${encodeURIComponent(uName)}`;
    const defaultReward = selectedWidget === 'loyalty-card' ? 'Check-in' : 'สุ่มเปิร์ค';
    const targetReward = fieldData.rewardName || fieldData.rewardNameSurvivor || fieldData.rewardNameKiller || fieldData.channelPointsReward || defaultReward;

    const payload = {
      userId: status.userId,
      isTest: true,
      type: 'redemption',
      data: {
        name: uName,
        displayName: uName,
        userName: uName.toLowerCase(),
        rewardTitle: targetReward,
        avatar: av,
        input: fieldData.commandPrefix || '!sr Sunflower',
        isTest: true
      }
    };
    socket.emit('test_event', payload);

    // ส่งตรงเข้า Live Preview iframe ด้วย เพื่อให้กดทดสอบแล้วขึ้นจอทันทีแม้ยังไม่ได้เปิด Widget ใน OBS
    if (previewIframeRef.current && previewIframeRef.current.contentWindow) {
      const useLoyaltyChat = selectedWidget === 'loyalty-card' && fieldData.triggerChannelPoints === false;
      const detail = useLoyaltyChat
        ? {
            listener: 'message',
            event: {
              type: 'message',
              data: {
                displayName: uName,
                nick: uName.toLowerCase(),
                text: fieldData.chatCmdPrefix || '!loyalty',
                avatar: av,
                badges: [{ type: 'broadcaster', version: '1' }]
              }
            }
          }
        : {
            listener: 'redemption-latest',
            event: {
              type: 'redemption',
              rewardTitle: targetReward,
              redemption: targetReward,
              title: targetReward,
              name: uName,
              username: uName,
              displayName: uName,
              avatar: av,
              profileImage: av,
              profileImageUrl: av,
              message: payload.data.input,
              user_input: payload.data.input,
              input: payload.data.input,
              isTest: true,
              data: {
                name: uName,
                rewardTitle: targetReward,
                redemption: targetReward,
                title: targetReward,
                avatar: av,
                profileImage: av,
                profileImageUrl: av,
                message: payload.data.input,
                user_input: payload.data.input,
                input: payload.data.input
              },
              user: { name: uName, avatar: av },
              author: { name: uName, avatar: av }
            }
          };
      previewIframeRef.current.contentWindow.postMessage({
        type: 'onEventReceived',
        detail
      }, '*');
    }

    if (selectedWidget === 'dbd-perks') {
      socket.emit('simulate_dbd_perk', {
        userId: status.userId,
        role: dbdRole,
        username: status.username || 'Streamer'
      });
    } else if (selectedWidget === 'valorant-agent') {
      handleRollValorant('single');
    }
  };

  // Preview Triggers
  const handleTriggerPreview = (overrideRole, isRaid = false) => {
    if (selectedWidget === 'twitch-shoutout') {
      const ch = (status.username || 'legionxiz').trim().toLowerCase().replace('@', '');
      socket.emit('simulate_shoutout', {
        userId: status.userId,
        channel: ch,
        isRaid: !!isRaid,
        viewers: 25
      });
    } else if (selectedWidget === 'dbd-perks') {
      const curRole = typeof overrideRole === 'string' ? overrideRole : dbdRole;
      const testUser = status.username || 'Streamer';
      socket.emit('simulate_dbd_perk', {
        userId: status.userId,
        role: curRole,
        username: testUser
      });
      if (previewIframeRef.current && previewIframeRef.current.contentWindow) {
        previewIframeRef.current.contentWindow.postMessage({
          type: 'onEventReceived',
          detail: {
            listener: 'dbd_perk_roll',
            event: {
              type: 'dbd_perk_roll',
              role: curRole,
              username: testUser,
              avatar: `/api/twitch/avatar/${encodeURIComponent(testUser)}`,
              timestamp: Date.now()
            }
          }
        }, '*');
      }
    } else if (selectedWidget === 'spotify-sr') {
      const mockTrack = {
        isPlaying: true,
        progressMs: 65000,
        track: {
          id: 'test-preview-track',
          name: 'Shape of You',
          artist: 'Ed Sheeran',
          artists: 'Ed Sheeran',
          album: '÷ (Divide)',
          albumArt: 'https://i.scdn.co/image/ab67616d0000b273ba5db46f4b838ef6027e6f96',
          durationMs: 233712,
          uri: 'spotify:track:7qiZfU4dY1lWllzX7mPBI3'
        },
        requester: status.username || 'ChatViewer',
        timestamp: Date.now()
      };
      socket.emit('spotify_now_playing', mockTrack);
      if (previewIframeRef.current && previewIframeRef.current.contentWindow) {
        previewIframeRef.current.contentWindow.postMessage({
          type: 'spotify_now_playing',
          data: mockTrack
        }, '*');
      }
      socket.emit('test_event', {
        userId: status.userId,
        type: 'spotify_new_request',
        data: {
          track: mockTrack.track,
          requester: status.username || 'ChatViewer',
          source: 'channel_points'
        }
      });
    } else if (selectedWidget === 'custom-wheel') {
      const testUser = status.username || 'Streamer';
      socket.emit('test_event', {
        userId: status.userId,
        type: 'custom_wheel_spin',
        username: testUser,
        timestamp: Date.now()
      });
      if (previewIframeRef.current && previewIframeRef.current.contentWindow) {
        previewIframeRef.current.contentWindow.postMessage({
          type: 'onEventReceived',
          detail: {
            listener: 'custom_wheel_spin',
            event: {
              type: 'custom_wheel_spin',
              username: testUser,
              timestamp: Date.now()
            }
          }
        }, '*');
      }
    } else if (selectedWidget === 'custom-counter') {
      handleCounterStep(1);
    } else if (selectedWidget === 'valorant-agent') {
      handleRollValorant(typeof overrideRole === 'string' ? overrideRole : (fieldData.mode || 'single'));
    } else if (selectedWidget === 'dbd-scoreboard') {
      handleScoreboardUpdate('win');
    } else {
      handleSimulate();
    }
  };

  // Test Sound via Web Audio API or custom URL
  const handleTestSound = () => {
    try {
      if (fieldData.customSoundUrl && fieldData.customSoundUrl.trim()) {
        const audio = new Audio(fieldData.customSoundUrl.trim());
        audio.volume = Math.max(0.01, Math.min(1, (fieldData.soundVolume !== undefined ? fieldData.soundVolume : 60) / 100));
        audio.play().catch(() => { });
        return;
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const vol = Math.max(0.05, Math.min(1, (fieldData.soundVolume || 60) / 100)) * 0.3;
      gain.gain.setValueAtTime(vol, ctx.currentTime);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      osc.frequency.exponentialRampToValueAtTime(1046.50, ctx.currentTime + 0.15); // C6
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.31);
    } catch (_) { }
  };

  // Format Helpers
  const formatDuration = (ms) => {
    if (!ms || isNaN(ms)) return '0:00';
    const totalSec = Math.floor(ms / 1000);
    const min = Math.floor(totalSec / 60);
    const sec = totalSec % 60;
    return `${min}:${sec < 10 ? '0' : ''}${sec}`;
  };

  const formatTime = (ts) => {
    if (!ts) return '';
    const date = new Date(ts);
    const hours = date.getHours().toString().padStart(2, '0');
    const mins = date.getMinutes().toString().padStart(2, '0');
    const secs = date.getSeconds().toString().padStart(2, '0');
    return `${hours}:${mins}:${secs} น.`;
  };

  // Loyalty Card User Summary
  const loyaltyUserSummary = useMemo(() => {
    if (selectedWidget !== 'loyalty-card') return [];
    const map = {};
    rollHistory.forEach(item => {
      const u = item.username || 'unknown';
      if (!map[u]) {
        map[u] = { username: u, count: 0, avatar: item.avatar };
      }
      map[u].count += 1;
      if (item.avatar) map[u].avatar = item.avatar;
    });
    return Object.values(map).sort((a, b) => b.count - a.count);
  }, [selectedWidget, rollHistory]);

  // Filtered Roll History for Search
  const filteredRollHistory = useMemo(() => {
    if (!historySearch.trim()) return rollHistory;
    const q = historySearch.toLowerCase().trim();
    return rollHistory.filter(item => {
      const u = (item.username || '').toLowerCase();
      const r = (item.rewardTitle || '').toLowerCase();
      const res = (item.result || '').toLowerCase();
      const killer = (item.killer || '').toLowerCase();
      const agent = (item.agent || '').toLowerCase();
      const role = (item.role || '').toLowerCase();
      const perksMatch = Array.isArray(item.perks) && item.perks.some(p =>
        (p.name || '').toLowerCase().includes(q) || (p.character || '').toLowerCase().includes(q)
      );
      const agentsMatch = Array.isArray(item.agents) && item.agents.some(a =>
        (a.name || '').toLowerCase().includes(q) || (a.role || '').toLowerCase().includes(q)
      );
      const trackMatch = item.track && (
        (item.track.name || '').toLowerCase().includes(q) ||
        (item.track.artists || item.track.artist || '').toLowerCase().includes(q) ||
        (item.track.albumName || '').toLowerCase().includes(q)
      );
      return u.includes(q) || r.includes(q) || res.includes(q) || killer.includes(q) || agent.includes(q) || role.includes(q) || perksMatch || agentsMatch || trackMatch;
    });
  }, [rollHistory, historySearch]);

  // OBS URL Generation
  const obsUrl = useMemo(() => {
    const params = new URLSearchParams();
    if (status.overlayToken) {
      params.append('token', status.overlayToken);
    } else if (status.userId) {
      params.append('user', status.userId);
    } else {
      params.append('user', 'default');
    }
    return `${API_BASE}/widgets/${selectedWidget}/index.html?${params.toString()}`;
  }, [selectedWidget, status.overlayToken, status.userId]);

  const previewUrl = useMemo(() => {
    const params = new URLSearchParams({
      preview: '1'
    });
    if (status.overlayToken) params.set('token', status.overlayToken);
    if (status.userId) params.set('user', status.userId);
    if (status.username) params.set('channel', status.username);
    for (const [k, v] of Object.entries(fieldData)) {
      if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') {
        params.set(k, String(v));
      }
    }
    return `${API_BASE}/widgets/${selectedWidget}/index.html?${params.toString()}`;
  }, [selectedWidget, status.overlayToken, status.userId, status.username, fieldData]);

  const [isRegeneratingToken, setIsRegeneratingToken] = useState(false);
  const handleRegenerateToken = async () => {
    const confirmed = window.confirm(
      'คำเตือนสำคัญ: การรีเซ็ตนี้จะเป็นการเปลี่ยน Secret Key "ทั้งระบบของบัญชีคุณ"\n\n' +
      '- ไม่ใช่แค่เฉพาะ Widget นี้ แต่จะมีผลกับ "ทุก Widget และ OBS Dock ทั้งหมดของคุณ"\n' +
      '- ลิงก์ Browser Source และ Dock เดิมทั้งหมดที่ใส่ไว้ใน OBS จะหยุดทำงานทันที\n' +
      '- ข้อมูลการตั้งค่าต่างๆ (ชื่อแต้ม, สถิติตัวนับ ฯลฯ) จะยังอยู่ครบ ไม่สูญหาย\n' +
      '- คุณจะต้องคัดลอกลิงก์ใหม่ของแต่ละ Widget ไปอัปเดตใน OBS Studio อีกครั้ง\n\n' +
      'คุณต้องการยืนยันการรีเซ็ต Key ทั้งระบบใช่หรือไม่?'
    );
    if (!confirmed) return;
    setIsRegeneratingToken(true);
    try {
      const activeToken = token || localStorage.getItem('solocast_user_token');
      const res = await fetch(`${API_BASE}/api/user/overlay-token/regenerate`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${activeToken}` }
      });
      const data = await res.json();
      if (data.success && data.overlayToken) {
        setStatus(prev => ({ ...prev, overlayToken: data.overlayToken }));
        alert('รีเซ็ต Secret Key สำเร็จแล้ว กรุณาคัดลอกลิงก์ใหม่ไปใส่ใน OBS');
      } else {
        alert(data.error || 'รีเซ็ตไม่สำเร็จ กรุณาลองใหม่อีกครั้ง');
      }
    } catch (err) {
      alert('เกิดข้อผิดพลาดในการเชื่อมต่อ: ' + err.message);
    } finally {
      setIsRegeneratingToken(false);
    }
  };

  // Copy helper
  const copyText = (txt, type) => {
    navigator.clipboard.writeText(txt);
    if (type === 'obs') {
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } else {
      setCopiedReward(type);
      setTimeout(() => setCopiedReward(''), 2000);
    }
  };

  const activeWidgetMeta = WIDGET_META[selectedWidget] || {
    name: selectedWidget,
    desc: 'ปรับแต่งการแสดงผลและคำสั่ง',
    icon: <Sliders size={20} />,
    color: '#fd5825'
  };

  const isWidgetUserActive = widgetStatusOverview.user[selectedWidget] === true;

  // Filter fields by query
  const isFieldMatching = (fieldKey, field) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    const lbl = (field.label || '').toLowerCase();
    const grp = (field.group || '').toLowerCase();
    const k = fieldKey.toLowerCase();
    return lbl.includes(q) || grp.includes(q) || k.includes(q);
  };

  // Evaluate a field's showIf condition against current fieldData
  const isFieldVisible = (field) => {
    if (!field.showIf) return true;
    for (const [condKey, condVal] of Object.entries(field.showIf)) {
      const currentVal = fieldData[condKey];
      if (Array.isArray(condVal)) {
        if (!condVal.includes(currentVal)) return false;
      } else {
        if (currentVal !== condVal) return false;
      }
    }
    return true;
  };

  // Render Full Dynamic Schema Form
  const renderFullSchemaForm = () => {
    if (!schema) {
      return (
        <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-secondary)' }}>
          <Loader2 size={24} className="spin" style={{ margin: '0 auto 0.5rem' }} />
          <p style={{ margin: 0, fontSize: '0.85rem' }}>กำลังโหลดโครงสร้างการตั้งค่า...</p>
        </div>
      );
    }

    const groups = {};
    for (const key in schema) {
      const field = schema[key];
      const g = field.group || 'General';
      if (!groups[g]) groups[g] = [];
      groups[g].push({ key, ...field });
    }

    return Object.keys(groups).map(groupName => {
      const visibleFields = groups[groupName].filter(f => f.type !== 'custom' && isFieldVisible(f) && isFieldMatching(f.key, f));
      if (visibleFields.length === 0) return null;

      return (
        <div key={groupName} className="setting-card" style={{ marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <span style={{ width: '4px', height: '14px', background: 'var(--accent-color)', display: 'inline-block', borderRadius: '2px' }} />
            <h4 style={{ margin: 0, fontSize: '0.9rem', fontWeight: 800, color: 'var(--text-primary)' }}>{groupName}</h4>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {visibleFields.map(field => (
              <div key={field.key} className="schema-field-group">
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.35rem' }} title={field.key}>
                  {field.label}
                </label>

                {(field.type === 'text' || field.type === 'number') && (
                  <input
                    type={field.type === 'number' ? 'number' : 'text'}
                    value={fieldData[field.key] !== undefined ? fieldData[field.key] : ''}
                    onChange={e => handleFieldChange(field.key, field.type === 'number' ? Number(e.target.value) : e.target.value)}
                    style={{
                      width: '100%',
                      background: 'var(--surface-input)',
                      border: '1px solid var(--border-primary)',
                      padding: '0.55rem 0.75rem',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '0.85rem',
                      color: 'var(--text-primary)'
                    }}
                  />
                )}

                {(field.type === 'dropdown' || field.type === 'select') && (
                  <select
                    value={fieldData[field.key] !== undefined ? fieldData[field.key] : (field.value || '')}
                    onChange={e => handleFieldChange(field.key, e.target.value)}
                    style={{
                      width: '100%',
                      background: 'var(--surface-input)',
                      border: '1px solid var(--border-primary)',
                      padding: '0.55rem 0.75rem',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '0.85rem',
                      color: 'var(--text-primary)'
                    }}
                  >
                    {field.options && (
                      Array.isArray(field.options)
                        ? field.options.map((opt, idx) => {
                          const val = typeof opt === 'object' && opt !== null ? (opt.value ?? opt.id ?? idx) : opt;
                          const lbl = typeof opt === 'object' && opt !== null ? (opt.label ?? opt.name ?? val) : opt;
                          return <option key={val} value={val}>{lbl}</option>;
                        })
                        : Object.entries(field.options).map(([optVal, optLabel]) => (
                          <option key={optVal} value={optVal}>{optLabel}</option>
                        ))
                    )}
                  </select>
                )}

                {field.type === 'colorpicker' && (
                  <div className="color-swatch-picker">
                    <div className="color-swatch-preview" style={{ background: fieldData[field.key] || '#000000' }}>
                      <input
                        type="color"
                        value={fieldData[field.key] || '#000000'}
                        onChange={e => handleFieldChange(field.key, e.target.value)}
                      />
                    </div>
                    <span className="color-hex-tag">{fieldData[field.key] || '#000000'}</span>
                  </div>
                )}

                {field.type === 'slider' && (
                  <div className="slider-row">
                    <input
                      type="range"
                      min={field.min}
                      max={field.max}
                      step={field.step}
                      value={fieldData[field.key] !== undefined ? fieldData[field.key] : 0}
                      onChange={e => handleFieldChange(field.key, Number(e.target.value))}
                    />
                    <span className="slider-value-pill">{fieldData[field.key] !== undefined ? fieldData[field.key] : 0}</span>
                  </div>
                )}

                {field.type === 'checkbox' && (
                  <div
                    className="switch-card"
                    style={{ margin: 0 }}
                    onClick={() => handleFieldChange(field.key, !fieldData[field.key])}
                  >
                    <span className="switch-card-label" style={{ fontSize: '0.82rem' }}>
                      {(fieldData[field.key] !== undefined ? fieldData[field.key] : field.value) ? 'เปิดใช้งาน (Enabled)' : 'ปิดใช้งาน (Disabled)'}
                    </span>
                    <div className={`switch-pill ${(fieldData[field.key] !== undefined ? fieldData[field.key] : field.value) ? 'is-on' : ''}`}>
                      <div className="switch-pill-knob" />
                    </div>
                  </div>
                )}

                {field.type === 'sound-input' && (
                  <input
                    type="text"
                    placeholder="URL ไฟล์เสียง (เว้นว่างไว้ถ้าไม่ต้องการเสียง)"
                    value={fieldData[field.key] || ''}
                    onChange={e => handleFieldChange(field.key, e.target.value)}
                    style={{
                      width: '100%',
                      background: 'var(--surface-input)',
                      border: '1px solid var(--border-primary)',
                      padding: '0.55rem 0.75rem',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '0.85rem'
                    }}
                  />
                )}

                {(field.type === 'image-input' || field.type === 'image') && (
                  <input
                    type="text"
                    placeholder="URL รูปภาพ (เช่น https://... หรือเว้นว่างไว้)"
                    value={fieldData[field.key] !== undefined ? fieldData[field.key] : (field.value || '')}
                    onChange={e => handleFieldChange(field.key, e.target.value)}
                    style={{
                      width: '100%',
                      background: 'var(--surface-input)',
                      border: '1px solid var(--border-primary)',
                      padding: '0.55rem 0.75rem',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '0.85rem'
                    }}
                  />
                )}

                {field.type === 'textarea' && (
                  <textarea
                    rows={3}
                    placeholder="กรอกข้อความ..."
                    value={fieldData[field.key] !== undefined ? fieldData[field.key] : (field.value || '')}
                    onChange={e => handleFieldChange(field.key, e.target.value)}
                    style={{
                      width: '100%',
                      background: 'var(--surface-input)',
                      border: '1px solid var(--border-primary)',
                      padding: '0.55rem 0.75rem',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '0.85rem',
                      color: 'var(--text-primary)'
                    }}
                  />
                )}

                {field.type === 'button' && (
                  <button
                    type="button"
                    className="btn-island"
                    style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', width: 'fit-content' }}
                    onClick={() => {
                      socket.emit('test_event', {
                        userId: status.userId,
                        type: 'button_action',
                        action: field.value || field.key
                      });
                    }}
                  >
                    <span>{field.label}</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      );
    });
  };

  // Spotify Account Connection Banner
  const renderSpotifyConnectionBanner = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1rem' }}>
      {/* Spotify Notification Alert */}
      {spotifyMsg.text && (
        <div style={{
          padding: '0.75rem 1rem',
          borderRadius: 'var(--radius-sm)',
          background: spotifyMsg.type === 'error' ? 'rgba(255, 69, 58, 0.12)' : 'rgba(48, 209, 88, 0.12)',
          border: spotifyMsg.type === 'error' ? '1px solid rgba(255, 69, 58, 0.3)' : '1px solid rgba(48, 209, 88, 0.3)',
          color: spotifyMsg.type === 'error' ? '#FF453A' : '#30D158',
          fontSize: '0.875rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.5rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {spotifyMsg.type === 'error' ? <AlertCircle size={18} /> : <Check size={18} />}
            <span>{spotifyMsg.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setSpotifyMsg({ type: '', text: '' })}
            style={{ background: 'transparent', border: 'none', color: 'inherit', cursor: 'pointer', padding: '2px' }}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Spotify Connection Banner */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(29, 185, 84, 0.08), rgba(20, 20, 26, 0.8))',
        border: '1px solid rgba(29, 185, 84, 0.25)',
        borderRadius: 'var(--radius-md)',
        padding: '1.25rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #1DB954, #158a3e)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            boxShadow: '0 4px 16px rgba(29, 185, 84, 0.35)',
            flexShrink: 0
          }}>
            <Music size={26} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <h4 style={{ margin: 0, fontSize: '1.05rem', color: '#fff', fontWeight: 700 }}>
                Spotify Song Request
              </h4>
              {spotifyStatus.connected ? (
                <span style={{
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  color: '#1DB954',
                  background: 'rgba(29, 185, 84, 0.15)',
                  border: '1px solid rgba(29, 185, 84, 0.35)',
                  padding: '2px 8px',
                  borderRadius: '100px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px'
                }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#1DB954' }} />
                  เชื่อมต่อแล้ว
                </span>
              ) : (
                <span style={{
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  color: 'var(--text-secondary)',
                  background: 'rgba(255, 255, 255, 0.08)',
                  padding: '2px 8px',
                  borderRadius: '100px'
                }}>
                  ยังไม่ได้เชื่อมต่อ
                </span>
              )}
            </div>
            <p style={{ margin: '4px 0 0', fontSize: '0.825rem', color: 'var(--text-secondary)' }}>
              {spotifyStatus.connected
                ? `บัญชี Spotify: ${spotifyStatus.displayName || 'กำลังใช้งาน'} ${spotifyStatus.product ? `(${spotifyStatus.product})` : ''}`
                : 'เชื่อมต่อ Spotify เพื่อเปิดให้คนดูในสตรีมพิมพ์ขอเพลงผ่านแชท หรือแลกแต้มช่องได้'}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          {spotifyStatus.connected ? (
            <>
              <button
                type="button"
                onClick={handleConnectSpotify}
                disabled={spotifyLoading}
                className="btn-island"
                style={{ fontSize: '0.8rem', padding: '0.45rem 0.85rem' }}
                title="เชื่อมต่อใหม่อีกครั้ง"
              >
                <RotateCw size={13} />
                <span>เชื่อมต่อใหม่</span>
              </button>
              <button
                type="button"
                onClick={handleDisconnectSpotify}
                disabled={spotifyLoading}
                className="btn-island"
                style={{ fontSize: '0.8rem', padding: '0.45rem 0.85rem', color: '#FF453A', borderColor: 'rgba(255, 69, 58, 0.3)' }}
              >
                <LogOut size={13} />
                <span>ยกเลิกการเชื่อมต่อ</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleConnectSpotify}
              disabled={spotifyLoading}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.55rem 1.15rem',
                background: 'linear-gradient(135deg, #1DB954, #158a3e)',
                color: '#fff',
                border: 'none',
                borderRadius: 'var(--radius-sm)',
                fontWeight: 700,
                fontSize: '0.875rem',
                cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(29, 185, 84, 0.3)'
              }}
            >
              {spotifyLoading ? <Loader2 size={16} className="spin" /> : <Music size={16} />}
              <span>เชื่อมต่อกับ Spotify</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="secret-settings-page">
      {/* Update Announcement Modal */}
      <UpdateModal
        isOpen={showUpdateModal}
        onClose={() => setShowUpdateModal(false)}
      />

      {/* ── Top Header ── */}
      <div className="secret-header">
        <div className="secret-header-left">
          <div className="secret-header-icon">
            <Sparkles size={24} />
          </div>
          <div>
            <div className="secret-header-title">
              <span>แผงควบคุม</span>
              <span className="secret-badge">Pro Studio</span>
              <button
                type="button"
                onClick={() => setShowUpdateModal(true)}
                style={{
                  fontSize: '0.65rem',
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: '999px',
                  background: 'rgba(239, 68, 68, 0.15)',
                  color: '#f87171',
                  border: '1px solid rgba(239, 68, 68, 0.35)',
                  cursor: 'pointer',
                  marginLeft: '6px'
                }}
                title="คลิกเพื่อดูประกาศความปลอดภัย v1.4.0"
              >
                v1.4.0 UPDATE
              </button>
            </div>
            <p className="secret-header-desc">
              ระบบตั้งค่าวิดเจ็ตสตรีมเมอร์แบบเต็มรูปแบบ
            </p>
          </div>
        </div>

        <div className="secret-header-actions">
          {/* Reset to Defaults button */}
          <button
            type="button"
            className="btn-island"
            onClick={handleResetToDefaults}
            style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
            title="คืนค่าการตั้งค่าทั้งหมดของ Widget นี้กลับเป็นค่าเริ่มต้น"
          >
            <RotateCcw size={15} />
            <span>คืนค่าเริ่มต้น</span>
          </button>

          {/* Switcher Button */}
          <button
            type="button"
            className="btn-island select-widget-btn"
            onClick={() => setIsSwitcherOpen(true)}
            style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
            title="เปิดหน้าต่างเลือก Widget ทั้งหมด"
          >
            <LayoutGrid size={16} />
            <span>เลือก Widget ({widgets.length})</span>
          </button>

          {/* Back to Overlays Gallery */}
          <button
            type="button"
            className="btn-island"
            onClick={() => navigate('/dashboard')}
            style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
          >
            <ArrowLeft size={16} />
            <span>กลับหน้ารวม Overlays</span>
          </button>
        </div>
      </div>

      {/* ── Main Split Studio ── */}
      <div className="studio-split-container">
        {/* Left Column: Redesigned Settings Panel */}
        <div className="settings-outer-shell">
          <div className="settings-inner-core">
            {/* Active Widget Hero Bar */}
            <div className="active-widget-bar">
              <div className="active-widget-top-row">
                <button
                  type="button"
                  className="active-widget-trigger-card"
                  onClick={() => setIsSwitcherOpen(true)}
                  title="คลิกเพื่อเลือกหรือสลับ Widget อื่น"
                >
                  <div className="active-widget-icon-large" style={{ background: activeWidgetMeta.gradient || activeWidgetMeta.color }}>
                    {activeWidgetMeta.icon}
                  </div>
                  <div className="active-widget-details">
                    <div className="active-widget-title-row">
                      <h2 className="active-widget-title">{activeWidgetMeta.name}</h2>
                      <ChevronDown size={18} className="switcher-dropdown-chevron" />
                      <span className="secret-badge" style={{
                        background: isWidgetUserActive ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                        color: isWidgetUserActive ? '#10b981' : '#f87171',
                        borderColor: isWidgetUserActive ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'
                      }}>
                        {isWidgetUserActive ? 'Live บน Stream' : 'ปิดอยู่'}
                      </span>
                    </div>
                    <p className="active-widget-desc">{activeWidgetMeta.desc}</p>
                  </div>
                </button>

                {/* History Button - Positioned in the top right corner as requested */}
                <button
                  type="button"
                  className={`active-widget-history-btn ${activeCategory === 'history' ? 'active' : ''}`}
                  onClick={() => {
                    if (activeCategory === 'history') {
                      setActiveCategory('quick');
                    } else {
                      setActiveCategory('history');
                    }
                  }}
                  title="คลิกเพื่อดูประวัติการแลกแต้มและการสุ่มทั้งหมด"
                >
                  <History size={16} />
                  <span>ประวัติ</span>
                  <span className="active-widget-history-badge">
                    {rollHistory.length}
                  </span>
                </button>
              </div>

              <div className="active-widget-bottom-row">
                <div className="widget-quick-nav">
                  <button
                    type="button"
                    className="widget-nav-arrow-btn"
                    onClick={handlePrevWidget}
                    title="วิดเจ็ตก่อนหน้า"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    type="button"
                    className="widget-nav-picker-btn"
                    onClick={() => setIsSwitcherOpen(true)}
                    title="เปิดหน้าต่างเลือก Widget"
                  >
                    <LayoutGrid size={15} />
                    <span>เปลี่ยน Widget</span>
                  </button>
                  <button
                    type="button"
                    className="widget-nav-arrow-btn"
                    onClick={handleNextWidget}
                    title="วิดเจ็ตถัดไป"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>

                {/* Status Toggle Button */}
                <button
                  type="button"
                  onClick={handleToggleWidget}
                  className="btn-island"
                  style={{
                    padding: '0.45rem 0.95rem',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    background: isWidgetUserActive ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                    color: isWidgetUserActive ? '#f87171' : '#34d399',
                    borderColor: isWidgetUserActive ? 'rgba(239, 68, 68, 0.3)' : 'rgba(16, 185, 129, 0.3)'
                  }}
                >
                  <Power size={14} />
                  <span>{isWidgetUserActive ? 'ปิดวิดเจ็ตนี้' : 'เปิดใช้งานวิดเจ็ต'}</span>
                </button>
              </div>
            </div>

            {/* Category Navigation Tabs */}
            {selectedWidget === 'random-killer' ? (
              <div className="category-tabs-nav">
                <button
                  type="button"
                  className={`category-tab-btn ${activeCategory === 'quick' ? 'active' : ''}`}
                  onClick={() => setActiveCategory('quick')}
                >
                  <Sliders size={16} />
                  <span>ตั้งค่า & Twitch</span>
                </button>
                <button
                  type="button"
                  className={`category-tab-btn ${activeCategory === 'content' ? 'active' : ''}`}
                  onClick={() => setActiveCategory('content')}
                >
                  <Skull size={16} />
                  <span>ตัวกรองฆาตกร</span>
                  {killersList.length > 0 && (
                    <span className="tab-badge">
                      {killersList.filter(k => !(Array.isArray(fieldData.excludedKillers) ? fieldData.excludedKillers : []).includes(k.name)).length}/{killersList.length}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  className={`category-tab-btn ${activeCategory === 'design' ? 'active' : ''}`}
                  onClick={() => setActiveCategory('design')}
                >
                  <Palette size={16} />
                  <span>หน้าตา & เสียง</span>
                </button>
              </div>
            ) : selectedWidget === 'dbd-perks' ? (
              <div className="category-tabs-nav">
                <button
                  type="button"
                  className={`category-tab-btn ${activeCategory === 'quick' ? 'active' : ''}`}
                  onClick={() => setActiveCategory('quick')}
                >
                  <Sliders size={16} />
                  <span>ตั้งค่า & Twitch</span>
                </button>
                <button
                  type="button"
                  className={`category-tab-btn ${activeCategory === 'content' ? 'active' : ''}`}
                  onClick={() => setActiveCategory('content')}
                >
                  <Dices size={16} />
                  <span>ตัวกรองเปิร์ค</span>
                </button>
                <button
                  type="button"
                  className={`category-tab-btn ${activeCategory === 'design' ? 'active' : ''}`}
                  onClick={() => setActiveCategory('design')}
                >
                  <Palette size={16} />
                  <span>หน้าตา & เสียง</span>
                </button>
              </div>
            ) : selectedWidget === 'spotify-sr' ? (
              <div className="category-tabs-nav">
                <button
                  type="button"
                  className={`category-tab-btn ${activeCategory === 'quick' ? 'active' : ''}`}
                  onClick={() => setActiveCategory('quick')}
                >
                  <Music size={16} />
                  <span>เชื่อมต่อ & คิวเพลง</span>
                  {spotifyQueue.length > 0 && (
                    <span className="tab-badge">{spotifyQueue.length}</span>
                  )}
                </button>
                <button
                  type="button"
                  className={`category-tab-btn ${activeCategory === 'content' ? 'active' : ''}`}
                  onClick={() => setActiveCategory('content')}
                >
                  <Sliders size={16} />
                  <span>ตั้งค่า</span>
                </button>
                <button
                  type="button"
                  className={`category-tab-btn ${activeCategory === 'design' ? 'active' : ''}`}
                  onClick={() => setActiveCategory('design')}
                >
                  <Palette size={16} />
                  <span>หน้าตา</span>
                </button>
              </div>
            ) : selectedWidget === 'custom-counter' ? (
              <div className="category-tabs-nav">
                <button
                  type="button"
                  className={`category-tab-btn ${activeCategory === 'quick' ? 'active' : ''}`}
                  onClick={() => setActiveCategory('quick')}
                >
                  <Calculator size={16} />
                  <span>ควบคุม & สถิติ</span>
                </button>
                <button
                  type="button"
                  className={`category-tab-btn ${activeCategory === 'content' ? 'active' : ''}`}
                  onClick={() => setActiveCategory('content')}
                >
                  <Megaphone size={16} />
                  <span>คำสั่งแชท Twitch</span>
                </button>
                <button
                  type="button"
                  className={`category-tab-btn ${activeCategory === 'design' ? 'active' : ''}`}
                  onClick={() => setActiveCategory('design')}
                >
                  <Palette size={16} />
                  <span>หน้าตา & เสียง</span>
                </button>
              </div>
            ) : selectedWidget === 'loyalty-card' ? (
              <div className="category-tabs-nav">
                <button
                  type="button"
                  className={`category-tab-btn ${activeCategory === 'quick' ? 'active' : ''}`}
                  onClick={() => setActiveCategory('quick')}
                >
                  <Sliders size={16} />
                  <span>กติกา & Twitch</span>
                </button>
                <button
                  type="button"
                  className={`category-tab-btn ${activeCategory === 'design' ? 'active' : ''}`}
                  onClick={() => setActiveCategory('design')}
                >
                  <Palette size={16} />
                  <span>ธีม & ตราปั๊ม</span>
                </button>
                <button
                  type="button"
                  className={`category-tab-btn ${activeCategory === 'content' ? 'active' : ''}`}
                  onClick={() => setActiveCategory('content')}
                >
                  <Users size={16} />
                  <span>ยอดสะสมคนดู</span>
                  {loyaltyUserSummary.length > 0 && (
                    <span className="tab-badge">{loyaltyUserSummary.length}</span>
                  )}
                </button>
              </div>
            ) : selectedWidget === 'twitch-shoutout' ? (
              <div className="category-tabs-nav">
                <button
                  type="button"
                  className={`category-tab-btn ${activeCategory === 'quick' ? 'active' : ''}`}
                  onClick={() => setActiveCategory('quick')}
                >
                  <Megaphone size={16} />
                  <span>ตั้งค่า & คลิปวิดีโอ</span>
                </button>
                <button
                  type="button"
                  className={`category-tab-btn ${activeCategory === 'design' ? 'active' : ''}`}
                  onClick={() => setActiveCategory('design')}
                >
                  <Palette size={16} />
                  <span>หน้าตา & เสียง</span>
                </button>
              </div>
            ) : selectedWidget === 'valorant-agent' ? (
              <div className="category-tabs-nav">
                <button
                  type="button"
                  className={`category-tab-btn ${activeCategory === 'quick' ? 'active' : ''}`}
                  onClick={() => setActiveCategory('quick')}
                >
                  <Sliders size={16} />
                  <span>ตั้งค่า & Twitch</span>
                </button>
                <button
                  type="button"
                  className={`category-tab-btn ${activeCategory === 'content' ? 'active' : ''}`}
                  onClick={() => setActiveCategory('content')}
                >
                  <Crosshair size={16} />
                  <span>ตัวกรองเอเจนต์</span>
                  {Array.isArray(agentsList) && agentsList.length > 0 && (
                    <span className="tab-badge">
                      {agentsList.filter(a => !(Array.isArray(fieldData.excludedAgents) ? fieldData.excludedAgents : []).includes(a.name)).length}/{agentsList.length}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  className={`category-tab-btn ${activeCategory === 'design' ? 'active' : ''}`}
                  onClick={() => setActiveCategory('design')}
                >
                  <Palette size={16} />
                  <span>หน้าตา & เสียง</span>
                </button>
              </div>
            ) : selectedWidget === 'custom-wheel' ? (
              <div className="category-tabs-nav">
                <button
                  type="button"
                  className={`category-tab-btn ${activeCategory === 'quick' ? 'active' : ''}`}
                  onClick={() => setActiveCategory('quick')}
                >
                  <Dices size={16} />
                  <span>รายการในวงล้อ</span>
                  {Array.isArray(fieldData.wheelItems) && (
                    <span className="tab-badge">{fieldData.wheelItems.length}</span>
                  )}
                </button>
                <button
                  type="button"
                  className={`category-tab-btn ${activeCategory === 'content' ? 'active' : ''}`}
                  onClick={() => setActiveCategory('content')}
                >
                  <Sliders size={16} />
                  <span>ตั้งค่า & Twitch</span>
                </button>
                <button
                  type="button"
                  className={`category-tab-btn ${activeCategory === 'design' ? 'active' : ''}`}
                  onClick={() => setActiveCategory('design')}
                >
                  <Palette size={16} />
                  <span>หน้าตา & เสียง</span>
                </button>
              </div>
            ) : (
              <div className="category-tabs-nav">
                <button
                  type="button"
                  className="category-tab-btn active"
                  onClick={() => setActiveCategory('all')}
                >
                  <Sliders size={16} />
                  <span>การตั้งค่าทั้งหมด</span>
                </button>
              </div>
            )}

            {/* Tailored Clean Settings for Random Killer */}
            {selectedWidget === 'random-killer' && activeCategory !== 'history' && (
              <RandomKillerSettings
                activeCategory={activeCategory}
                schema={schema}
                fieldData={fieldData}
                handleFieldChange={handleFieldChange}
                killersList={killersList}
                obsUrl={obsUrl}
                copiedUrl={copiedUrl}
                copyText={copyText}
                handleTriggerPreview={handleTriggerPreview}
                handleRegenerateToken={handleRegenerateToken}
                isRegeneratingToken={isRegeneratingToken}
              />
            )}

            {selectedWidget === 'dbd-perks' && activeCategory !== 'history' && (
              <DbdPerksSettings
                activeCategory={activeCategory}
                schema={schema}
                fieldData={fieldData}
                handleFieldChange={handleFieldChange}
                dbdPerksList={dbdPerksList}
                dbdRole={dbdRole}
                setDbdRole={setDbdRole}
                dbdSearchQuery={dbdSearchQuery}
                setDbdSearchQuery={setDbdSearchQuery}
                isAdmin={status.isAdmin}
                handleSyncDbdPerks={handleSyncDbdPerks}
                isSyncingPerks={isSyncingPerks}
                syncPerksSuccess={syncPerksSuccess}
                obsUrl={obsUrl}
                copiedUrl={copiedUrl}
                copyText={copyText}
                handleTriggerPreview={handleTriggerPreview}
                handleRegenerateToken={handleRegenerateToken}
                isRegeneratingToken={isRegeneratingToken}
              />
            )}

            {selectedWidget === 'spotify-sr' && activeCategory !== 'history' && (
              <SpotifySrSettings
                activeCategory={activeCategory}
                schema={schema}
                fieldData={fieldData}
                handleFieldChange={handleFieldChange}
                renderSpotifyConnectionBanner={renderSpotifyConnectionBanner}
                nowPlaying={nowPlaying}
                handleSkipTrack={handleSkipTrack}
                formatDuration={formatDuration}
                srSearchQuery={srSearchQuery}
                setSrSearchQuery={setSrSearchQuery}
                srIsRequesting={srIsRequesting}
                handleManualSongRequest={handleManualSongRequest}
                spotifyQueue={spotifyQueue}
                handleDeleteQueueItem={handleDeleteQueueItem}
                handleClearQueue={handleClearQueue}
                obsUrl={obsUrl}
                copiedUrl={copiedUrl}
                copyText={copyText}
                handleTriggerPreview={handleTriggerPreview}
                handleRegenerateToken={handleRegenerateToken}
                isRegeneratingToken={isRegeneratingToken}
              />
            )}

            {selectedWidget === 'custom-counter' && activeCategory !== 'history' && (
              <CustomCounterSettings
                activeCategory={activeCategory}
                schema={schema}
                fieldData={fieldData}
                handleFieldChange={handleFieldChange}
                counterCount={counterCount}
                counterCustomInput={counterCustomInput}
                setCounterCustomInput={setCounterCustomInput}
                handleCounterStep={handleCounterStep}
                handleCounterSet={handleCounterSet}
                roomMembers={roomMembers}
                createInputCode={createInputCode}
                setCreateInputCode={setCreateInputCode}
                joinInputCode={joinInputCode}
                setJoinInputCode={setJoinInputCode}
                partyTab={partyTab}
                setPartyTab={setPartyTab}
                copiedRoom={copiedRoom}
                copyText={copyText}
                obsUrl={obsUrl}
                copiedUrl={copiedUrl}
                handleRegenerateToken={handleRegenerateToken}
                isRegeneratingToken={isRegeneratingToken}
                handleTestSound={handleTestSound}
              />
            )}

            {selectedWidget === 'loyalty-card' && activeCategory !== 'history' && (
              <LoyaltyCardSettings
                activeCategory={activeCategory}
                schema={schema}
                fieldData={fieldData}
                handleFieldChange={handleFieldChange}
                handleTriggerPreview={handleTriggerPreview}
                handleTestSound={handleTestSound}
                loyaltyUserSummary={loyaltyUserSummary}
              />
            )}

            {selectedWidget === 'twitch-shoutout' && activeCategory !== 'history' && (
              <TwitchShoutoutSettings
                activeCategory={activeCategory}
                schema={schema}
                fieldData={fieldData}
                handleFieldChange={handleFieldChange}
                handleTriggerPreview={handleTriggerPreview}
                handleTestSound={handleTestSound}
              />
            )}

            {selectedWidget === 'valorant-agent' && activeCategory !== 'history' && (
              <ValorantAgentSettings
                activeCategory={activeCategory}
                schema={schema}
                fieldData={fieldData}
                handleFieldChange={handleFieldChange}
                agentsList={agentsList}
                handleRollValorant={handleRollValorant}
                isRollingValorant={isRollingValorant}
                isAdmin={status.isAdmin}
                handleSyncValorant={handleSyncValorant}
                isSyncingValorant={isSyncingValorant}
                syncValSuccess={syncValSuccess}
                handleTestSound={handleTestSound}
              />
            )}

            {selectedWidget === 'custom-wheel' && activeCategory !== 'history' && (
              <CustomWheelSettings
                activeCategory={activeCategory}
                schema={schema}
                fieldData={fieldData}
                handleFieldChange={handleFieldChange}
                handleTestSound={handleTestSound}
              />
            )}

            {/* ── TAB 7: ACTIVITY / ROLL HISTORY ── */}
            {activeCategory === 'history' && (
              <div className="animate-fade-up">
                <div className="setting-card">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
                    <div>
                      <h4 className="setting-card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                        <History size={18} />
                        <span>ประวัติการแลกแต้มและกิจกรรมล่าสุด ({rollHistory.length})</span>
                      </h4>
                      <p className="setting-card-desc">บันทึกผลการสุ่ม, การเช็คอิน และคำสั่งแชทแบบ Real-time</p>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        onClick={() => setActiveCategory('quick')}
                        className="btn-island"
                        style={{ fontSize: '0.8rem', padding: '0.4rem 0.85rem' }}
                      >
                        <ArrowLeft size={14} />
                        <span>กลับไปหน้าตั้งค่า</span>
                      </button>

                      {rollHistory.length > 0 && (
                        <button
                          type="button"
                          onClick={handleClearHistory}
                          className="btn-island"
                          style={{ color: '#f87171', borderColor: 'rgba(239, 68, 68, 0.3)', fontSize: '0.8rem', padding: '0.4rem 0.85rem' }}
                        >
                          <Trash2 size={14} />
                          <span>ล้างประวัติทั้งหมด</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* History Search Bar */}
                  {rollHistory.length > 0 && (
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      marginBottom: '1rem',
                      background: 'var(--surface-input)',
                      border: '1px solid var(--border-primary)',
                      borderRadius: 'var(--radius-md)',
                      padding: '0.5rem 0.75rem'
                    }}>
                      <Search size={15} style={{ color: 'var(--text-secondary)' }} />
                      <input
                        type="text"
                        placeholder="ค้นหาในประวัติ (ชื่อผู้ชม, รางวัล, เปิร์ค, ฆาตกร, เอเจนท์)..."
                        value={historySearch}
                        onChange={(e) => setHistorySearch(e.target.value)}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          outline: 'none',
                          color: 'var(--text-primary)',
                          fontSize: '0.84rem',
                          width: '100%'
                        }}
                      />
                      {historySearch && (
                        <button
                          type="button"
                          onClick={() => setHistorySearch('')}
                          style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.75rem' }}
                        >
                          ล้าง
                        </button>
                      )}
                    </div>
                  )}

                  {/* Loyalty Card User Summary Leaderboard */}
                  {selectedWidget === 'loyalty-card' && loyaltyUserSummary.length > 0 && (
                    <div style={{
                      marginBottom: '1.25rem',
                      padding: '1rem',
                      background: 'var(--surface-2)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                          <Users size={16} /> ยอดเช็คอินสะสมรายบุคคล ({loyaltyUserSummary.length} คน)
                        </span>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.65rem' }}>
                        {loyaltyUserSummary.map((u) => (
                          <div
                            key={u.username}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.65rem',
                              padding: '0.5rem 0.75rem',
                              background: 'var(--surface-1)',
                              border: '1px solid var(--border-primary)',
                              borderRadius: 'var(--radius-sm)'
                            }}
                          >
                            <img
                              src={u.avatar || `/api/twitch/avatar/${encodeURIComponent(u.username)}`}
                              alt={u.username}
                              style={{ width: '36px', height: '36px', objectFit: 'cover', borderRadius: '4px', flexShrink: 0 }}
                              onError={(e) => {
                                e.target.src = 'https://static-cdn.jtvnw.net/user-default-pictures-uv/75305d54-c7ba-40d2-965a-52834b6f79e8-profile_image-300x300.png';
                              }}
                            />
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                @{u.username}
                              </div>
                              <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                                เช็คอิน: <strong>{u.count}</strong> ครั้ง
                              </div>
                            </div>
                            <span style={{
                              fontSize: '0.72rem',
                              fontWeight: 700,
                              background: 'rgba(245, 158, 11, 0.15)',
                              color: '#f59e0b',
                              padding: '2px 7px',
                              borderRadius: '4px'
                            }}>
                              {u.count}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Empty state */}
                  {rollHistory.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-secondary)' }}>
                      <History size={36} style={{ opacity: 0.35, marginBottom: '0.5rem' }} />
                      <p style={{ margin: 0, fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                        ยังไม่มีประวัติกิจกรรมในขณะนี้
                      </p>
                      <p style={{ margin: '4px 0 0', fontSize: '0.78rem' }}>
                        เมื่อผู้ชมแลกแต้มในช่อง หรือคุณกดปุ่ม "จำลองการแลกแต้ม" ผลลัพธ์จะถูกบันทึกและแสดงที่นี่ทันที
                      </p>
                    </div>
                  ) : filteredRollHistory.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-secondary)' }}>
                      <Search size={30} style={{ opacity: 0.35, marginBottom: '0.5rem' }} />
                      <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                        ไม่พบผลการค้นหาที่ตรงกับ "{historySearch}"
                      </p>
                      <button
                        type="button"
                        onClick={() => setHistorySearch('')}
                        className="btn-island"
                        style={{ marginTop: '0.5rem', fontSize: '0.78rem', padding: '0.35rem 0.75rem' }}
                      >
                        ล้างคำค้นหา
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                      {filteredRollHistory.map((item) => {
                        const isValorant = selectedWidget === 'valorant-agent' || Boolean(item.agent || item.agents);
                        const isDbd = selectedWidget === 'dbd-perks' || Array.isArray(item.perks);
                        const isKiller = selectedWidget === 'random-killer' || Boolean(item.killer || item.killerImg);
                        const isLoyalty = selectedWidget === 'loyalty-card' || item.count !== undefined;
                        const isSpotify = selectedWidget === 'spotify-sr' || Boolean(item.track);
                        const isTeam = item.mode === 'team' || (Array.isArray(item.agents) && item.agents.length > 0);

                        return (
                          <div
                            key={item.id}
                            style={{
                              padding: '0.75rem 1rem',
                              background: 'var(--surface-2)',
                              border: '1px solid var(--border-subtle)',
                              borderRadius: 'var(--radius-sm)',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '0.5rem'
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                                <img
                                  src={item.avatar || `/api/twitch/avatar/${encodeURIComponent(item.username || '')}`}
                                  alt={item.username || 'User'}
                                  style={{ width: '32px', height: '32px', borderRadius: '4px', objectFit: 'cover' }}
                                  onError={(e) => {
                                    e.target.src = 'https://static-cdn.jtvnw.net/user-default-pictures-uv/75305d54-c7ba-40d2-965a-52834b6f79e8-profile_image-300x300.png';
                                  }}
                                />
                                <div>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                                    <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                                      @{item.username || item.requester || 'Streamer'}
                                    </span>
                                    {isDbd && item.role && (
                                      <span style={{
                                        fontSize: '0.68rem',
                                        fontWeight: 700,
                                        padding: '1px 6px',
                                        borderRadius: '3px',
                                        background: item.role === 'killer' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(59, 130, 246, 0.15)',
                                        color: item.role === 'killer' ? '#f87171' : '#60a5fa',
                                        border: item.role === 'killer' ? '1px solid rgba(239, 68, 68, 0.25)' : '1px solid rgba(59, 130, 246, 0.25)'
                                      }}>
                                        {item.role === 'killer' ? 'ฝั่งฆาตกร (Killer)' : 'ฝั่งผู้รอดชีวิต (Survivor)'}
                                      </span>
                                    )}
                                    {isSpotify && (
                                      <span style={{
                                        fontSize: '0.68rem',
                                        fontWeight: 700,
                                        padding: '1px 6px',
                                        borderRadius: '3px',
                                        background: 'rgba(29, 185, 84, 0.15)',
                                        color: '#1db954',
                                        border: '1px solid rgba(29, 185, 84, 0.3)'
                                      }}>
                                        {item.source === 'channel_points' ? 'ขอเพลงผ่านแต้มช่อง' : item.source === 'dashboard' ? 'ขอผ่านแผงควบคุม' : 'ขอเพลงผ่านแชท !sr'}
                                      </span>
                                    )}
                                  </div>
                                  {item.rewardTitle && (
                                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '1px' }}>
                                      รางวัล: {item.rewardTitle}
                                    </div>
                                  )}
                                </div>
                              </div>
                              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                <Clock size={12} />
                                {formatTime(item.timestamp)}
                              </span>
                            </div>

                            {/* Valorant Result */}
                            {isValorant && (
                              <div>
                                {isTeam && Array.isArray(item.agents) ? (
                                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.25rem' }}>
                                    {item.agents.map((ag, aIdx) => (
                                      <div key={aIdx} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'var(--surface-1)', padding: '0.25rem 0.5rem', borderRadius: '4px' }}>
                                        <img src={ag.icon} alt={ag.name} style={{ width: '22px', height: '22px', objectFit: 'contain' }} />
                                        <span style={{ fontSize: '0.78rem', fontWeight: 700 }}>{ag.name}</span>
                                        <span className={`val-agent-role-pill ${(ag.role || '').toLowerCase()}`}>{ag.role}</span>
                                      </div>
                                    ))}
                                  </div>
                                ) : (
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem' }}>
                                    {item.agentImg && (
                                      <img src={item.agentImg} alt="" style={{ width: '32px', height: '32px', objectFit: 'contain' }} />
                                    )}
                                    <span style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                                      {item.agent || item.result}
                                    </span>
                                    {item.role && (
                                      <span className={`val-agent-role-pill ${(item.role || '').toLowerCase()}`}>{item.role}</span>
                                    )}
                                  </div>
                                )}
                              </div>
                            )}

                            {/* DBD Perks Result */}
                            {isDbd && Array.isArray(item.perks) && (
                              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '0.5rem', marginTop: '0.25rem' }}>
                                {item.perks.map((p, idx) => (
                                  <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', background: 'var(--surface-1)', padding: '0.35rem 0.55rem', borderRadius: '4px', border: '1px solid var(--border-subtle)' }}>
                                    <img
                                      src={p.icon ? (p.icon.startsWith('http') ? p.icon : `${API_BASE}${p.icon}`) : ''}
                                      alt={p.name}
                                      style={{ width: '28px', height: '28px', objectFit: 'contain', flexShrink: 0 }}
                                    />
                                    <div style={{ minWidth: 0, flex: 1 }}>
                                      <div style={{ fontSize: '0.78rem', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</div>
                                      {p.character && <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.character}</div>}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Random Killer Result */}
                            {isKiller && (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginTop: '0.25rem', background: 'var(--surface-1)', padding: '0.45rem 0.65rem', borderRadius: '4px', border: '1px solid var(--border-subtle)' }}>
                                {item.killerImg ? (
                                  <img
                                    src={item.killerImg.startsWith('http') ? item.killerImg : `${API_BASE}${item.killerImg}`}
                                    alt={item.killer || 'Killer'}
                                    style={{ width: '38px', height: '38px', objectFit: 'contain', borderRadius: '4px', flexShrink: 0 }}
                                    onError={(e) => { e.target.style.display = 'none'; }}
                                  />
                                ) : (
                                  <div style={{ width: '38px', height: '38px', borderRadius: '4px', background: 'rgba(239, 68, 68, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ef4444', flexShrink: 0 }}>
                                    <Skull size={20} />
                                  </div>
                                )}
                                <div>
                                  <div style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                                    {item.killer || item.result || 'ไม่ระบุชื่อ'}
                                  </div>
                                  <span style={{ fontSize: '0.68rem', color: '#ef4444', fontWeight: 600 }}>ฆาตกรที่สุ่มได้</span>
                                </div>
                              </div>
                            )}

                            {/* Loyalty Card Result */}
                            {isLoyalty && !isDbd && !isKiller && !isValorant && (
                              <div style={{ fontSize: '0.85rem', color: 'var(--text-primary)', marginTop: '0.25rem' }}>
                                เช็คอินสะสมครั้งที่ <strong>{item.count || 1}</strong> {item.result ? `(${item.result})` : ''}
                              </div>
                            )}

                            {/* Spotify Song Request Result */}
                            {isSpotify && (item.track || item.result) && (
                              <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.75rem',
                                marginTop: '0.25rem',
                                background: 'var(--surface-1)',
                                padding: '0.55rem 0.75rem',
                                borderRadius: '6px',
                                border: '1px solid var(--border-subtle)'
                              }}>
                                <img
                                  src={item.track?.albumArt || 'https://via.placeholder.com/44?text=Music'}
                                  alt={item.track?.name || 'Track'}
                                  style={{ width: '44px', height: '44px', borderRadius: '4px', objectFit: 'cover', flexShrink: 0 }}
                                  onError={(e) => { e.target.src = 'https://via.placeholder.com/44?text=Music'; }}
                                />
                                <div style={{ flex: 1, minWidth: 0 }}>
                                  <div style={{ fontSize: '0.92rem', fontWeight: 800, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                    {item.track?.name || item.result}
                                  </div>
                                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: '2px' }}>
                                    {item.track?.artists || item.track?.artist || 'ศิลปิน'}
                                  </div>
                                </div>
                                {item.track?.externalUrl && (
                                  <a
                                    href={item.track.externalUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '4px',
                                      padding: '4px 8px',
                                      borderRadius: '4px',
                                      background: 'rgba(29, 185, 84, 0.12)',
                                      color: '#1db954',
                                      fontSize: '0.72rem',
                                      fontWeight: 700,
                                      textDecoration: 'none',
                                      flexShrink: 0
                                    }}
                                    title="เปิดฟังบน Spotify"
                                  >
                                    <span>Spotify</span>
                                    <ExternalLink size={12} />
                                  </a>
                                )}
                              </div>
                            )}

                            {/* Generic Result */}
                            {!isValorant && !isDbd && !isKiller && !isLoyalty && !isSpotify && (
                              <div style={{ fontSize: '0.85rem', color: 'var(--text-primary)', marginTop: '0.25rem' }}>
                                {item.result || item.action || JSON.stringify(item.data || '')}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ── FALLBACK: DYNAMIC SCHEMA FOR CUSTOM WIDGETS ── */}
            {!['random-killer', 'dbd-perks', 'spotify-sr', 'custom-counter', 'loyalty-card', 'twitch-shoutout', 'valorant-agent', 'custom-wheel'].includes(selectedWidget) && activeCategory !== 'history' && (
              <div className="animate-fade-up">
                <div className="setting-card" style={{ marginBottom: '1rem', borderLeft: '4px solid var(--accent-color)' }}>
                  <h4 className="setting-card-title">การตั้งค่าทั้งหมด</h4>
                  <p className="setting-card-desc">
                    เข้าถึงทุกตัวเลือกการตั้งค่าของ Widget นี้โดยตรง พร้อมการตรวจสอบเงื่อนไขการแสดงผล (showIf) แบบไดนามิก
                  </p>
                </div>
                {renderFullSchemaForm()}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Sticky Studio Live Preview */}
        <div className="studio-preview-column">
          <div className="preview-outer-shell">
            {/* Preview Toolbar */}
            <div className="preview-toolbar">
              <div className="preview-toolbar-left">
                <span className="preview-live-indicator">
                  <span className="live-pulse-dot" />
                  <span>Live Preview</span>
                </span>
              </div>

              {/* Background Color Switchers */}
              <div className="preview-bg-switchers">
                <button
                  type="button"
                  title="พื้นหลังโปร่งใส (Checkerboard)"
                  className={`preview-bg-btn ${previewBg === 'checker' ? 'active' : ''}`}
                  onClick={() => setPreviewBg('checker')}
                  style={{ background: '#27272a' }}
                />
                <button
                  type="button"
                  title="พื้นหลังมืดสนิท (OLED Black)"
                  className={`preview-bg-btn ${previewBg === 'black' ? 'active' : ''}`}
                  onClick={() => setPreviewBg('black')}
                  style={{ background: '#000000' }}
                />
                <button
                  type="button"
                  title="กรีนสกรีน (Green Screen)"
                  className={`preview-bg-btn ${previewBg === 'green' ? 'active' : ''}`}
                  onClick={() => setPreviewBg('green')}
                  style={{ background: '#00ff00' }}
                />
                <button
                  type="button"
                  title="มาเจนต้าสกรีน (Magenta Screen)"
                  className={`preview-bg-btn ${previewBg === 'magenta' ? 'active' : ''}`}
                  onClick={() => setPreviewBg('magenta')}
                  style={{ background: '#ff00ff' }}
                />
              </div>
            </div>

            {/* Preview Screen Box */}
            <div className={`preview-screen-box bg-${previewBg}`}>
              <iframe
                ref={previewIframeRef}
                key={`${selectedWidget}-${previewKey}`}
                src={previewUrl}
                className="preview-iframe"
                title="Widget Live Preview"
              />
            </div>

            {/* Quick Actions under preview */}
            <div className="preview-quick-actions" style={{ flexWrap: 'wrap' }}>
              {selectedWidget === 'random-killer' && (
                <button
                  type="button"
                  className="btn-island accent"
                  onClick={() => handleTriggerPreview()}
                  style={{ padding: '0.45rem 0.85rem', fontSize: '0.82rem' }}
                >
                  <Play size={14} />
                  <span>ทดสอบสุ่มฆาตกร</span>
                </button>
              )}

              {selectedWidget === 'dbd-perks' && (
                <>
                  <button
                    type="button"
                    className="btn-island accent"
                    onClick={() => handleTriggerPreview('survivor')}
                    style={{ padding: '0.45rem 0.85rem', fontSize: '0.82rem' }}
                  >
                    <Play size={14} />
                    <span>สุ่มผู้รอดชีวิต</span>
                  </button>
                  <button
                    type="button"
                    className="btn-island accent"
                    onClick={() => handleTriggerPreview('killer')}
                    style={{ padding: '0.45rem 0.85rem', fontSize: '0.82rem' }}
                  >
                    <Skull size={14} />
                    <span>สุ่มฆาตกร</span>
                  </button>
                </>
              )}

              {selectedWidget === 'valorant-agent' && (
                <button
                  type="button"
                  className="btn-island accent"
                  onClick={() => handleRollValorant('single')}
                  disabled={isRollingValorant}
                  style={{ padding: '0.45rem 0.85rem', fontSize: '0.82rem' }}
                >
                  <Play size={14} />
                  <span>ทดสอบสุ่มตัวละคร</span>
                </button>
              )}

              {selectedWidget === 'loyalty-card' && (
                <button
                  type="button"
                  className="btn-island accent"
                  onClick={() => handleTriggerPreview()}
                  style={{ padding: '0.45rem 0.85rem', fontSize: '0.82rem' }}
                >
                  <Play size={14} />
                  <span>ทดสอบเช็คอิน</span>
                </button>
              )}

              {selectedWidget === 'twitch-shoutout' && (
                <>
                  <button
                    type="button"
                    className="btn-island accent"
                    onClick={() => handleTriggerPreview(null, false)}
                    style={{ padding: '0.45rem 0.85rem', fontSize: '0.82rem' }}
                  >
                    <Megaphone size={14} />
                    <span>ทดสอบ Shoutout</span>
                  </button>
                  <button
                    type="button"
                    className="btn-island"
                    onClick={() => handleTriggerPreview(null, true)}
                    style={{ padding: '0.45rem 0.85rem', fontSize: '0.82rem' }}
                  >
                    <Radio size={14} />
                    <span>จำลองมีคนเรดมา</span>
                  </button>
                </>
              )}

              {selectedWidget === 'custom-wheel' && (
                <button
                  type="button"
                  className="btn-island accent"
                  onClick={() => handleTriggerPreview()}
                  style={{ padding: '0.45rem 0.85rem', fontSize: '0.82rem' }}
                >
                  <Play size={14} />
                  <span>ทดสอบหมุนวงล้อ</span>
                </button>
              )}

              {selectedWidget === 'custom-counter' && (
                <>
                  <button
                    type="button"
                    className="btn-island accent"
                    onClick={() => handleCounterStep(1)}
                    style={{ padding: '0.45rem 0.8rem', fontSize: '0.82rem' }}
                  >
                    <Plus size={14} />
                    <span>+1 ทดสอบ</span>
                  </button>
                  <button
                    type="button"
                    className="btn-island"
                    onClick={() => handleCounterStep(-1)}
                    style={{ padding: '0.45rem 0.75rem', fontSize: '0.82rem' }}
                  >
                    <Minus size={14} />
                    <span>-1</span>
                  </button>
                </>
              )}

              <button
                type="button"
                className="btn-island"
                onClick={() => setPreviewKey(k => k + 1)}
                title="รีเฟรชหน้าพรีวิว"
                style={{ padding: '0.45rem 0.75rem', fontSize: '0.82rem' }}
              >
                <RefreshCw size={14} />
                <span>รีโหลด</span>
              </button>

              <a
                href={obsUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-island"
                style={{ padding: '0.45rem 0.75rem', fontSize: '0.82rem', textDecoration: 'none' }}
              >
                <ExternalLink size={14} />
                <span>เปิดในแท็บใหม่</span>
              </a>
            </div>

            {/* Dedicated OBS Browser Source URL Box */}
            <div className="preview-obs-box" style={{
              marginTop: '1rem',
              padding: '1rem',
              background: 'var(--surface-1)',
              border: '1px solid var(--border-primary)',
              borderRadius: 'var(--radius-lg)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  OBS Browser Source URL
                </span>
                <span style={{
                  fontSize: '0.68rem',
                  fontWeight: 600,
                  padding: '2px 8px',
                  borderRadius: 'var(--radius-xs)',
                  background: 'rgba(48, 209, 88, 0.12)',
                  color: '#30D158',
                  border: '1px solid rgba(48, 209, 88, 0.25)'
                }}>
                  Auto-Sync Real-Time
                </span>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <input
                  type="text"
                  readOnly
                  value={obsUrl}
                  onClick={(e) => e.target.select()}
                  style={{
                    flex: 1,
                    background: 'var(--surface-input)',
                    border: '1px solid var(--border-primary)',
                    padding: '0.55rem 0.75rem',
                    borderRadius: 'var(--radius-md)',
                    fontSize: '0.78rem',
                    fontFamily: 'monospace',
                    color: 'var(--text-secondary)'
                  }}
                />
                <button
                  type="button"
                  className="btn-island"
                  onClick={handleRegenerateToken}
                  disabled={isRegeneratingToken}
                  title="รีเซ็ต Secret Key ใหม่ (ลิงก์เดิมที่เคยแชร์จะหยุดทำงานทันที)"
                  style={{
                    padding: '0.55rem 0.85rem',
                    fontSize: '0.8rem',
                    whiteSpace: 'nowrap',
                    background: 'rgba(239, 68, 68, 0.12)',
                    color: '#f87171',
                    border: '1px solid rgba(239, 68, 68, 0.3)'
                  }}
                >
                  <RefreshCw size={13} className={isRegeneratingToken ? 'spin' : ''} />
                  <span>{isRegeneratingToken ? 'รีเซ็ต...' : 'รีเซ็ต Key'}</span>
                </button>
                <button
                  type="button"
                  className="btn-island accent"
                  onClick={() => copyText(obsUrl, 'obs')}
                  style={{ padding: '0.55rem 0.95rem', fontSize: '0.8rem', whiteSpace: 'nowrap' }}
                  title="คัดลอก OBS URL"
                >
                  {copiedUrl ? <Check size={14} /> : <Copy size={14} />}
                  <span>{copiedUrl ? 'คัดลอกแล้ว' : 'คัดลอก URL'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Sticky Bottom Action Bar (Save & Unsaved Changes) ── */}
      <div className="sticky-bottom-bar">
        {hasUnsavedChanges ? (
          <div className="dirty-indicator">
            <span className="dirty-dot" />
            <span>มีการแก้ไขที่ยังไม่ได้บันทึก</span>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', color: '#10b981', fontWeight: 600 }}>
            <CheckCircle2 size={16} />
            <span>การตั้งค่าเป็นปัจจุบันแล้ว</span>
          </div>
        )}

        {hasUnsavedChanges && (
          <button
            type="button"
            className="btn-island"
            onClick={handleReset}
            style={{ padding: '0.45rem 0.95rem', fontSize: '0.82rem', borderRadius: '9999px' }}
          >
            รีเซ็ต
          </button>
        )}

        <button
          type="button"
          className="save-action-btn"
          onClick={() => handleSave(fieldData)}
          disabled={isSaving}
        >
          {isSaving ? <Loader2 size={16} className="spin" /> : <Save size={16} />}
          <span>{isSaving ? 'กำลังบันทึก...' : 'บันทึกการตั้งค่าทั้งหมด'}</span>
        </button>
      </div>

      {/* Save Success Toast */}
      {saveSuccess && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          background: 'rgba(16, 185, 129, 0.95)',
          color: '#fff',
          padding: '0.75rem 1.25rem',
          borderRadius: 'var(--radius-md)',
          boxShadow: '0 8px 24px rgba(16, 185, 129, 0.4)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          fontWeight: 700,
          fontSize: '0.88rem',
          zIndex: 9999
        }}>
          <Check size={18} />
          <span>{saveSuccess}</span>
        </div>
      )}

      {/* ── Widget Switcher Modal ── */}
      {isSwitcherOpen && (
        <div className="widget-switcher-overlay" onClick={() => setIsSwitcherOpen(false)}>
          <div className="widget-switcher-modal" onClick={e => e.stopPropagation()}>
            <div className="widget-switcher-header">
              <div className="widget-switcher-header-left">
                <div className="widget-switcher-header-icon">
                  <LayoutGrid size={20} />
                </div>
                <div>
                  <h3 className="widget-switcher-title">เลือก Widget ที่ต้องการตั้งค่า</h3>
                  <p className="widget-switcher-subtitle">คลิกที่การ์ดเพื่อสลับไปยังการตั้งค่าของวิดเจ็ตนั้นทันที</p>
                </div>
              </div>
              <button
                type="button"
                className="widget-switcher-close-btn"
                onClick={() => setIsSwitcherOpen(false)}
                title="ปิด (Esc)"
              >
                <X size={18} />
              </button>
            </div>

            {/* Filter Bar & Search */}
            <div className="widget-switcher-toolbar">
              <div className="widget-switcher-search-box">
                <Search size={16} className="search-icon" />
                <input
                  type="text"
                  placeholder="ค้นหาชื่อ Widget หรือความสามารถ..."
                  value={switcherSearch}
                  onChange={e => setSwitcherSearch(e.target.value)}
                  autoFocus
                />
                {switcherSearch && (
                  <button
                    type="button"
                    className="clear-search-btn"
                    onClick={() => setSwitcherSearch('')}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              <div className="widget-switcher-categories">
                {WIDGET_CATEGORIES.map(cat => (
                  <button
                    key={cat.id}
                    type="button"
                    className={`switcher-cat-pill ${switcherCategory === cat.id ? 'active' : ''}`}
                    onClick={() => setSwitcherCategory(cat.id)}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Widgets Grid */}
            <div className="widget-switcher-grid">
              {filteredWidgets.length === 0 ? (
                <div className="widget-switcher-empty">
                  <Search size={32} />
                  <p>ไม่พบ Widget ที่ตรงกับ "{switcherSearch}"</p>
                  <button
                    type="button"
                    className="btn-island"
                    onClick={() => { setSwitcherSearch(''); setSwitcherCategory('all'); }}
                  >
                    ล้างการค้นหา
                  </button>
                </div>
              ) : (
                filteredWidgets.map(w => {
                  const meta = WIDGET_META[w.id] || { icon: <Sliders size={18} />, color: '#6366f1' };
                  const isSelected = selectedWidget === w.id;
                  const isLive = widgetStatusOverview.user[w.id] === true;

                  return (
                    <div
                      key={w.id}
                      className={`widget-switcher-card ${isSelected ? 'selected' : ''}`}
                      onClick={() => {
                        setSelectedWidget(w.id);
                        setIsSwitcherOpen(false);
                      }}
                    >
                      <div className="widget-card-left">
                        <div
                          className="widget-card-icon"
                          style={{ background: meta.gradient || meta.color }}
                        >
                          {meta.icon}
                        </div>
                      </div>

                      <div className="widget-card-body">
                        <div className="widget-card-top-row">
                          <span className="widget-card-title">{meta.name || w.name}</span>
                          <span className={`widget-card-status-badge ${isLive ? 'live' : 'off'}`}>
                            <span className="widget-card-dot" />
                            {isLive ? 'Live บน Stream' : 'ปิดอยู่'}
                          </span>
                        </div>
                        <p className="widget-card-desc">{meta.desc}</p>
                      </div>

                      {isSelected && (
                        <div className="widget-card-active-indicator" title="กำลังเปิดตั้งค่าวิดเจ็ตนี้">
                          <Check size={16} />
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            <div className="widget-switcher-footer">
              <span className="footer-count">แสดง {filteredWidgets.length} จาก {widgets.length} วิดเจ็ต</span>
              <span className="footer-hint">กด ESC หรือคลิกด้านนอกเพื่อปิด</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
