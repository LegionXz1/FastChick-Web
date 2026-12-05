import React from 'react';
import {
  Music,
  Volume2,
  SkipForward,
  Search,
  Loader2,
  ListMusic,
  Trash2
} from 'lucide-react';

export default function SpotifySrSettings({
  activeCategory,
  schema,
  fieldData,
  handleFieldChange,
  renderSpotifyConnectionBanner,
  nowPlaying,
  handleSkipTrack,
  formatDuration,
  srSearchQuery,
  setSrSearchQuery,
  srIsRequesting,
  handleManualSongRequest,
  spotifyQueue,
  handleDeleteQueueItem,
  handleClearQueue,
  obsUrl,
  copiedUrl,
  copyText,
  handleTriggerPreview,
  handleRegenerateToken,
  isRegeneratingToken
}) {
  const s = schema || {};

  const renderSlider = (key, unit = '') => {
    const field = s[key];
    if (!field) return null;
    const val = fieldData[key] ?? field.value ?? field.min ?? 0;
    return (
      <div key={key} style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
            {field.label}
          </span>
          <span style={{
            fontSize: '0.78rem',
            fontWeight: 700,
            color: 'var(--accent-color)',
            background: 'var(--surface-2)',
            padding: '0.15rem 0.5rem',
            borderRadius: '6px'
          }}>
            {val}{unit}
          </span>
        </div>
        <input
          type="range"
          min={field.min ?? 0}
          max={field.max ?? 100}
          step={field.step ?? 1}
          value={val}
          onChange={e => handleFieldChange(key, Number(e.target.value))}
          style={{ width: '100%', accentColor: 'var(--accent-color)', cursor: 'pointer' }}
        />
      </div>
    );
  };

  const renderText = (key, placeholder = '', mono = false) => {
    const field = s[key];
    if (!field) return null;
    return (
      <div key={key} style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
        <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
          {field.label}
        </label>
        <input
          type="text"
          value={fieldData[key] ?? field.value ?? ''}
          placeholder={placeholder}
          onChange={e => handleFieldChange(key, e.target.value)}
          style={{
            width: '100%',
            background: 'var(--surface-input)',
            border: '1px solid var(--border-primary)',
            padding: '0.6rem 0.85rem',
            borderRadius: 'var(--radius-md)',
            fontSize: '0.88rem',
            fontFamily: mono ? 'monospace' : 'inherit',
            color: 'var(--text-primary)'
          }}
        />
      </div>
    );
  };

  const renderColor = (key) => {
    const field = s[key];
    if (!field) return null;
    const val = fieldData[key] || field.value || '#1DB954';
    return (
      <div key={key} className="color-field-row">
        <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
          {field.label}
        </span>
        <div className="color-swatch-picker">
          <div className="color-swatch-preview" style={{ background: val }}>
            <input
              type="color"
              value={val}
              onChange={e => handleFieldChange(key, e.target.value)}
            />
          </div>
          <span className="color-hex-tag">{val}</span>
        </div>
      </div>
    );
  };

  const renderToggle = (key) => {
    const field = s[key];
    if (!field) return null;
    const isOn = Boolean(fieldData[key]);
    return (
      <div
        key={key}
        className="switch-card"
        onClick={() => handleFieldChange(key, !isOn)}
      >
        <span className="switch-card-label">{field.label}</span>
        <div className={`switch-pill ${isOn ? 'is-on' : ''}`}>
          <div className="switch-pill-knob" />
        </div>
      </div>
    );
  };

  // ── TAB 1: เชื่อมต่อ & คิวเพลง ──
  if (activeCategory === 'quick') {
    return (
      <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {renderSpotifyConnectionBanner()}

        {/* Now Playing Card */}
        <div className="setting-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.85rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Volume2 size={18} style={{ color: '#1DB954' }} />
              <h4 className="setting-card-title" style={{ margin: 0 }}>เพลงที่กำลังเล่นอยู่</h4>
            </div>
            {nowPlaying?.track && (
              <button
                type="button"
                onClick={handleSkipTrack}
                className="btn-island accent"
                style={{ fontSize: '0.78rem', padding: '0.35rem 0.75rem' }}
                title="ข้ามไปเพลงถัดไปบน Spotify"
              >
                <SkipForward size={14} />
                <span>ข้ามเพลง</span>
              </button>
            )}
          </div>

          {nowPlaying?.track ? (
            <div style={{ display: 'flex', gap: '1.15rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <div style={{ position: 'relative', flexShrink: 0 }}>
                <img
                  src={nowPlaying.track.albumArt || 'https://via.placeholder.com/100?text=Spotify'}
                  alt={nowPlaying.track.name}
                  style={{
                    width: '78px',
                    height: '78px',
                    borderRadius: 'var(--radius-sm)',
                    objectFit: 'cover',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
                    border: '1px solid rgba(255,255,255,0.1)'
                  }}
                />
                {nowPlaying.isPlaying && (
                  <span style={{
                    position: 'absolute',
                    bottom: '5px',
                    right: '5px',
                    background: '#1DB954',
                    color: '#fff',
                    borderRadius: '50%',
                    width: '18px',
                    height: '18px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <Volume2 size={11} />
                  </span>
                )}
              </div>

              <div style={{ flex: 1, minWidth: '200px' }}>
                <div style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '3px' }}>
                  {nowPlaying.track.name}
                </div>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                  {nowPlaying.track.artists || nowPlaying.track.artist} {nowPlaying.track.album ? `• ${nowPlaying.track.album}` : ''}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  <span style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', fontFamily: 'monospace' }}>
                    {formatDuration(nowPlaying.progressMs)}
                  </span>
                  <div style={{ flex: 1, height: '5px', background: 'rgba(255,255,255,0.1)', borderRadius: '10px', overflow: 'hidden' }}>
                    <div style={{
                      width: `${nowPlaying.track.durationMs ? Math.min(100, Math.max(0, (nowPlaying.progressMs / nowPlaying.track.durationMs) * 100)) : 0}%`,
                      height: '100%',
                      background: 'linear-gradient(90deg, #1DB954, #2ebd59)',
                      borderRadius: '10px'
                    }} />
                  </div>
                  <span style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', fontFamily: 'monospace' }}>
                    {formatDuration(nowPlaying.track.durationMs)}
                  </span>
                </div>

                {nowPlaying.requester && (
                  <div style={{ marginTop: '0.45rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    ขอเพลงโดย: <strong style={{ color: '#1DB954' }}>@{nowPlaying.requester}</strong>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '1.5rem 1rem', color: 'var(--text-secondary)' }}>
              <Music size={28} style={{ opacity: 0.35, marginBottom: '0.45rem' }} />
              <p style={{ margin: 0, fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                ไม่มีเพลงที่กำลังเล่นอยู่ในขณะนี้
              </p>
              <p style={{ margin: '4px 0 0', fontSize: '0.76rem' }}>
                เปิดแอป Spotify บนคอมแล้วกดเปิดเพลงไว้ หรือรอคนดูพิมพ์ขอเพลงในแชท
              </p>
            </div>
          )}
        </div>

        {/* Manual Request & Queue */}
        <div className="setting-card">
          <div style={{ marginBottom: '1.1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.5rem' }}>
              <Search size={15} style={{ color: 'var(--text-secondary)' }} />
              <h4 className="setting-card-title" style={{ margin: 0 }}>เพิ่มเพลงเข้าคิวด้วยตัวเอง</h4>
            </div>
            <form onSubmit={handleManualSongRequest} style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <input
                type="text"
                value={srSearchQuery}
                onChange={(e) => setSrSearchQuery(e.target.value)}
                placeholder="พิมพ์ชื่อเพลง, ชื่อศิลปิน หรือวางลิงก์จาก Spotify..."
                style={{
                  flex: 1,
                  minWidth: '200px',
                  padding: '0.55rem 0.85rem',
                  background: 'var(--surface-input)',
                  border: '1px solid var(--border-primary)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)',
                  fontSize: '0.85rem'
                }}
              />
              <button
                type="submit"
                disabled={srIsRequesting || !srSearchQuery.trim()}
                className="btn-island accent"
                style={{ padding: '0.55rem 1.1rem', fontSize: '0.84rem' }}
              >
                {srIsRequesting ? <Loader2 size={14} className="spin" /> : <Music size={14} />}
                <span>เพิ่มเข้าคิว</span>
              </button>
            </form>
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: '0.85rem',
            borderTop: '1px solid var(--border-subtle)',
            marginBottom: '0.7rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <ListMusic size={16} style={{ color: 'var(--text-secondary)' }} />
              <h4 className="setting-card-title" style={{ margin: 0 }}>
                คิวเพลงที่รอเล่น ({spotifyQueue.length})
              </h4>
            </div>
            {spotifyQueue.length > 0 && (
              <button
                type="button"
                onClick={handleClearQueue}
                className="btn-island"
                style={{ fontSize: '0.75rem', color: '#FF453A', borderColor: 'rgba(255, 69, 58, 0.25)', padding: '0.35rem 0.65rem' }}
                title="ล้างคิวเพลงทั้งหมด"
              >
                <Trash2 size={12} />
                <span>ล้างคิว</span>
              </button>
            )}
          </div>

          {spotifyQueue.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '1.25rem 1rem', color: 'var(--text-secondary)' }}>
              <ListMusic size={24} style={{ opacity: 0.3, marginBottom: '0.35rem' }} />
              <p style={{ margin: 0, fontSize: '0.82rem' }}>ยังไม่มีเพลงในคิวรอ</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '300px', overflowY: 'auto' }}>
              {spotifyQueue.map((item, idx) => (
                <div
                  key={item.id || idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.7rem',
                    padding: '0.5rem 0.7rem',
                    background: 'var(--surface-2)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-sm)'
                  }}
                >
                  <span style={{ fontSize: '0.74rem', fontWeight: 800, color: 'var(--text-secondary)', width: '22px' }}>
                    #{idx + 1}
                  </span>
                  <img
                    src={item.track?.albumArt || 'https://via.placeholder.com/40?text=Song'}
                    alt={item.track?.name}
                    style={{ width: '36px', height: '36px', borderRadius: '4px', objectFit: 'cover', flexShrink: 0 }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {item.track?.name}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {item.track?.artists || item.track?.artist}
                    </div>
                  </div>
                  <span style={{ fontSize: '0.7rem', color: '#1DB954', background: 'rgba(29, 185, 84, 0.12)', padding: '2px 6px', borderRadius: '4px' }}>
                    @{item.requester || 'แชท'}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDeleteQueueItem(item.id)}
                    style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '4px', display: 'flex' }}
                    title="ลบออกจากคิว"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── TAB 2: กติกาขอเพลง ──
  if (activeCategory === 'content') {
    const idleOptions = s.idleBehavior?.options || {
      idle_card: 'แสดงกล่องข้อความบอกวิธีขอเพลง',
      hide: 'ซ่อนการ์ดเพลงอัตโนมัติ'
    };
    const currentIdle = fieldData.idleBehavior || s.idleBehavior?.value || 'idle_card';

    return (
      <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="setting-card">
          <h4 className="setting-card-title">ช่องทางการขอเพลง (Twitch)</h4>
          <p className="setting-card-desc">
            ผู้ชมสามารถพิมพ์ <code>{fieldData.commandPrefix || '!sr'} ชื่อเพลง</code> ในแชท หรือแลกแต้มช่องตามชื่อที่ตั้งไว้
          </p>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '0.85rem',
            marginTop: '0.85rem'
          }}>
            {renderText('commandPrefix', '!sr', true)}
            {renderText('channelPointsReward', 'ขอเพลง')}
          </div>
        </div>

        <div className="setting-card">
          <h4 className="setting-card-title">ข้อจำกัดและคูลดาวน์</h4>
          <p className="setting-card-desc">ป้องกันเพลงยาวเกินไปหรือการสแปมขอเพลงจากคนดู</p>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1rem',
            marginTop: '0.85rem'
          }}>
            {renderSlider('maxDuration', ' นาที')}
            {renderSlider('userCooldown', ' วินาที')}
          </div>
        </div>

        <div className="setting-card">
          <h4 className="setting-card-title">{s.idleBehavior?.label || 'ตอนที่ไม่มีเพลงเล่น'}</h4>
          <p className="setting-card-desc">เลือกพฤติกรรมของการ์ดเพลงเมื่อไม่มีเพลงกำลังเล่นบน Spotify</p>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '0.65rem',
            marginTop: '0.85rem'
          }}>
            {Object.entries(idleOptions).map(([val, label]) => {
              const active = currentIdle === val;
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => handleFieldChange('idleBehavior', val)}
                  className={`btn-island ${active ? 'accent' : ''}`}
                  style={{
                    justifyContent: 'center',
                    padding: '0.65rem 0.9rem',
                    fontSize: '0.82rem',
                    fontWeight: 700
                  }}
                >
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // ── TAB 3: หน้าตา ──
  if (activeCategory === 'design') {
    const themeOptions = s.theme?.options || {
      glassmorphism: 'Glassmorphism',
      cyberpunk: 'Cyberpunk Neon',
      minimal: 'Clean Minimalist',
      vinyl: 'Retro Vinyl Record',
      waveform: 'Waveform Compact'
    };
    const currentTheme = fieldData.theme || s.theme?.value || 'glassmorphism';

    return (
      <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="setting-card">
          <h4 className="setting-card-title">{s.theme?.label || 'รูปแบบการ์ดเพลง'}</h4>
          <p className="setting-card-desc">เลือกสไตล์ของกล่องแสดงเพลงที่เข้ากับธีมสตรีมของคุณ</p>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(155px, 1fr))',
            gap: '0.55rem',
            marginTop: '0.85rem'
          }}>
            {Object.entries(themeOptions).map(([val, label]) => {
              const active = currentTheme === val;
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => handleFieldChange('theme', val)}
                  className={`btn-island ${active ? 'accent' : ''}`}
                  style={{
                    justifyContent: 'center',
                    padding: '0.6rem 0.75rem',
                    fontSize: '0.8rem',
                    fontWeight: 700
                  }}
                >
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          <div style={{ marginTop: '1rem', paddingTop: '0.9rem', borderTop: '1px solid var(--border-subtle)' }}>
            {renderColor('accentColor')}
          </div>
        </div>

        <div className="setting-card">
          <h4 className="setting-card-title">องค์ประกอบบนการ์ดเพลง</h4>
          <p className="setting-card-desc">เปิดหรือปิดรายละเอียดแต่ละส่วนบน Overlay</p>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '0.6rem',
            marginTop: '0.85rem'
          }}>
            {renderToggle('showVisualizer')}
            {renderToggle('showProgressBar')}
            {renderToggle('showRequester')}
          </div>
        </div>
      </div>
    );
  }

  return null;
}
