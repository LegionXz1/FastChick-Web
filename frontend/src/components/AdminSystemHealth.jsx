import React from 'react';
import {
  Activity,
  Database,
  Radio,
  Cpu,
  Wifi,
  Music,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Server
} from 'lucide-react';

function formatUptime(sec) {
  const s = Math.max(0, Number(sec) || 0);
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (d > 0) return `${d} วัน ${h} ชม. ${m} นาที`;
  if (h > 0) return `${h} ชม. ${m} นาที ${rem} วิ`;
  if (m > 0) return `${m} นาที ${rem} วิ`;
  return `${rem} วินาที`;
}

function formatClock(ts) {
  if (!ts) return '-';
  return new Date(ts).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export default function AdminSystemHealth({
  healthData,
  isLoading,
  autoRefresh,
  setAutoRefresh
}) {
  if (!healthData && isLoading) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)' }}>
        กำลังตรวจสอบสถานะระบบ...
      </div>
    );
  }

  if (!healthData) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)', background: 'var(--surface-1)', borderRadius: '16px', border: '1px dashed var(--border-subtle)' }}>
        ยังไม่มีข้อมูลสถานะระบบ กรุณากดปุ่มรีเฟรชด้านบน
      </div>
    );
  }

  const isHealthy = healthData.overall === 'healthy';
  const heapUsed = healthData.server?.memory?.heapUsedMb || 0;
  const heapTotal = healthData.server?.memory?.heapTotalMb || 1;
  const heapPct = Math.min(100, Math.round((heapUsed / heapTotal) * 100));

  const StatusBadge = ({ ok, labelOk, labelFail, warn = false }) => (
    <span
      className={`admin-pill ${ok ? 'live' : warn ? 'restricted' : 'off'}`}
      style={{ flexShrink: 0 }}
    >
      {ok ? <CheckCircle2 size={11} /> : <AlertTriangle size={11} />}
      <span>{ok ? labelOk : labelFail}</span>
    </span>
  );

  return (
    <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
      {/* Overall Status Banner */}
      <div style={{
        padding: '1.15rem 1.35rem',
        borderRadius: '16px',
        background: isHealthy ? 'rgba(16, 185, 129, 0.08)' : 'rgba(245, 158, 11, 0.1)',
        border: `1px solid ${isHealthy ? 'rgba(16, 185, 129, 0.28)' : 'rgba(245, 158, 11, 0.35)'}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <div style={{
            width: '44px',
            height: '44px',
            borderRadius: '12px',
            background: isHealthy ? 'rgba(16, 185, 129, 0.18)' : 'rgba(245, 158, 11, 0.2)',
            color: isHealthy ? '#34d399' : '#fbbf24',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}>
            <Activity size={22} />
          </div>
          <div>
            <div style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              {isHealthy ? 'ระบบทั้งหมดทำงานปกติ (All Systems Operational)' : 'พบจุดที่ต้องตรวจสอบ (Degraded)'}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '3px', display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <Clock size={12} /> Uptime: <strong>{formatUptime(healthData.server?.uptimeSeconds)}</strong>
              </span>
              <span>อัปเดตล่าสุด: {formatClock(healthData.checkedAt)} น.</span>
            </div>
          </div>
        </div>

        <label style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.5rem',
          fontSize: '0.8rem',
          fontWeight: 700,
          color: 'var(--text-secondary)',
          cursor: 'pointer',
          padding: '0.4rem 0.75rem',
          borderRadius: '10px',
          background: 'var(--surface-1)',
          border: '1px solid var(--border-subtle)'
        }}>
          <input
            type="checkbox"
            checked={autoRefresh}
            onChange={e => setAutoRefresh(e.target.checked)}
            style={{ accentColor: 'var(--accent-color)', cursor: 'pointer' }}
          />
          <span>รีเฟรชอัตโนมัติ (ทุก 10 วิ)</span>
        </label>
      </div>

      {/* 4 Service Health Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))',
        gap: '1rem'
      }}>
        {/* 1. Database */}
        <div className="admin-quick-widget-card">
          <div className="admin-quick-widget-top">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <div className="admin-kpi-icon" style={{ width: '36px', height: '36px', background: 'rgba(16, 185, 129, 0.14)', color: '#34d399' }}>
                <Database size={18} />
              </div>
              <div>
                <h3 className="admin-quick-widget-name">ฐานข้อมูล (Database)</h3>
                <div className="admin-quick-widget-id">
                  โหมด: {healthData.database?.mode === 'mongodb' ? 'MongoDB Atlas' : 'Local JSON File'}
                </div>
              </div>
            </div>
            <StatusBadge
              ok={healthData.database?.connected || !healthData.database?.configured}
              warn={healthData.database?.configured && !healthData.database?.connected}
              labelOk={healthData.database?.connected ? 'Connected' : 'Local Mode'}
              labelFail="Disconnected"
            />
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            {healthData.database?.connected
              ? 'เชื่อมต่อ MongoDB และซิงค์ข้อมูลอัตโนมัติเรียบร้อย'
              : healthData.database?.configured
                ? 'ตั้งค่า MONGODB_URI ไว้แต่ยังไม่สามารถเชื่อมต่อได้ (กำลังสำรองลงไฟล์ JSON)'
                : 'ทำงานในโหมดไฟล์ในเครื่อง (ไม่ได้ตั้งค่า MONGODB_URI)'}
          </div>
        </div>

        {/* 2. Twitch API & EventSub */}
        <div className="admin-quick-widget-card">
          <div className="admin-quick-widget-top">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <div className="admin-kpi-icon" style={{ width: '36px', height: '36px', background: 'rgba(145, 70, 255, 0.15)', color: '#a78bfa' }}>
                <Radio size={18} />
              </div>
              <div>
                <h3 className="admin-quick-widget-name">Twitch API & EventSub</h3>
                <div className="admin-quick-widget-id">
                  เชื่อมแล้ว {healthData.twitch?.linkedAccounts || 0} ช่อง · {healthData.twitch?.activeSessions || 0} sessions
                </div>
              </div>
            </div>
            <StatusBadge
              ok={Boolean(healthData.twitch?.configured && healthData.twitch?.apiReady)}
              warn={!healthData.twitch?.apiReady}
              labelOk="Online"
              labelFail={healthData.twitch?.configured ? 'Waiting Auth' : 'Not Set'}
            />
          </div>
          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
            <span className={`admin-pill ${healthData.twitch?.apiReady ? 'live' : 'restricted'}`}>
              API: {healthData.twitch?.apiReady ? 'พร้อม' : 'รอเชื่อมต่อ'}
            </span>
            <span className={`admin-pill ${healthData.twitch?.eventSubActive ? 'live' : 'restricted'}`}>
              EventSub: {healthData.twitch?.eventSubActive ? 'กำลังฟังอีเวนต์' : 'ไม่ได้เริ่ม'}
            </span>
          </div>
        </div>

        {/* 3. Socket.IO Real-Time */}
        <div className="admin-quick-widget-card">
          <div className="admin-quick-widget-top">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <div className="admin-kpi-icon" style={{ width: '36px', height: '36px', background: 'rgba(59, 130, 246, 0.14)', color: '#60a5fa' }}>
                <Wifi size={18} />
              </div>
              <div>
                <h3 className="admin-quick-widget-name">Socket.IO Real-Time</h3>
                <div className="admin-quick-widget-id">OBS Overlay & Live Sync</div>
              </div>
            </div>
            <StatusBadge ok={true} labelOk="Active" labelFail="Offline" />
          </div>
          <div style={{ display: 'flex', gap: '1.25rem', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            <div>
              <strong style={{ fontSize: '1.1rem', color: 'var(--text-primary)' }}>{healthData.socket?.connectedClients ?? 0}</strong> การเชื่อมต่อสด
            </div>
            <div>
              <strong style={{ fontSize: '1.1rem', color: 'var(--text-primary)' }}>{healthData.socket?.activeRooms ?? 0}</strong> ห้อง (Rooms)
            </div>
          </div>
        </div>

        {/* 4. Spotify & External Data */}
        <div className="admin-quick-widget-card">
          <div className="admin-quick-widget-top">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <div className="admin-kpi-icon" style={{ width: '36px', height: '36px', background: 'rgba(29, 185, 84, 0.14)', color: '#1DB954' }}>
                <Music size={18} />
              </div>
              <div>
                <h3 className="admin-quick-widget-name">Spotify & ข้อมูลภายนอก</h3>
                <div className="admin-quick-widget-id">Spotify API · GitHub Gist Killers</div>
              </div>
            </div>
            <StatusBadge
              ok={Boolean(healthData.spotify?.configured)}
              warn={!healthData.spotify?.configured}
              labelOk="Configured"
              labelFail="Not Set"
            />
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            แคช DBD Killers Gist: <strong>{healthData.externalData?.dbdKillersCached || 0} ตัว</strong>
            {healthData.externalData?.dbdKillersFetchedAt
              ? ` (ดึงล่าสุด ${formatClock(healthData.externalData.dbdKillersFetchedAt)} น.)`
              : ' (ยังไม่ได้ดึงแคชในรอบนี้)'}
          </div>
        </div>
      </div>

      {/* Server Resource Card */}
      <div className="admin-quick-widget-card">
        <div className="admin-quick-widget-top">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <div className="admin-kpi-icon" style={{ width: '36px', height: '36px', background: 'rgba(99, 102, 241, 0.14)', color: '#818cf8' }}>
              <Server size={18} />
            </div>
            <div>
              <h3 className="admin-quick-widget-name">ทรัพยากรเซิร์ฟเวอร์ (Node.js Process)</h3>
              <div className="admin-quick-widget-id">
                Node {healthData.server?.nodeVersion} · OS: {healthData.server?.platform}
              </div>
            </div>
          </div>
          <span className="admin-pill public">
            <Cpu size={11} />
            <span>RSS {healthData.server?.memory?.rssMb || 0} MB</span>
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            <span>หน่วยความจำ Heap ที่ใช้งาน</span>
            <strong style={{ color: 'var(--text-primary)' }}>
              {heapUsed} MB / {heapTotal} MB ({heapPct}%)
            </strong>
          </div>
          <div style={{ height: '8px', borderRadius: '999px', background: 'var(--surface-2)', overflow: 'hidden' }}>
            <div style={{
              width: `${heapPct}%`,
              height: '100%',
              borderRadius: '999px',
              background: heapPct > 85 ? '#ef4444' : heapPct > 70 ? '#f59e0b' : 'linear-gradient(90deg, #6366f1, #34d399)',
              transition: 'width 0.3s ease'
            }} />
          </div>
        </div>
      </div>
    </div>
  );
}
