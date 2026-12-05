import React from 'react';
import {
  Plus,
  Minus,
  RotateCcw,
  Users,
  Copy,
  Check,
  Volume2,
  Play,
  LogOut
} from 'lucide-react';

export default function CustomCounterSettings({
  activeCategory,
  schema,
  fieldData,
  handleFieldChange,
  counterCount,
  counterCustomInput,
  setCounterCustomInput,
  handleCounterStep,
  handleCounterSet,
  roomMembers,
  createInputCode,
  setCreateInputCode,
  joinInputCode,
  setJoinInputCode,
  partyTab,
  setPartyTab,
  copiedRoom,
  copyText,
  obsUrl,
  copiedUrl,
  handleRegenerateToken,
  isRegeneratingToken,
  handleTestSound
}) {
  const s = schema || {};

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
    const val = fieldData[key] || field.value || '#ffffff';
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

  // ── TAB 1: ควบคุม & ข้อมูลสถิติ ──
  if (activeCategory === 'quick') {
    const step = Math.max(1, Number(fieldData.stepAmount ?? s.stepAmount?.value ?? 1));
    const activeRoom = String(fieldData.sharedRoom || '').trim();

    return (
      <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {/* 1. Real-Time Counter Control */}
        <div className="setting-card">
          <div className="setting-card-header">
            <div>
              <h4 className="setting-card-title">แผงควบคุมตัวเลข Real-Time</h4>
              <p className="setting-card-desc">กดเพิ่ม ลด หรือตั้งค่าตัวเลขได้ทันที (อัปเดตบน OBS ทันที)</p>
            </div>
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '1.25rem',
            padding: '1.1rem',
            marginTop: '0.75rem',
            background: 'var(--surface-2)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-subtle)'
          }}>
            <button
              type="button"
              onClick={() => handleCounterStep(-step)}
              className="btn-island"
              style={{ width: '48px', height: '48px', justifyContent: 'center', padding: 0, borderRadius: '14px' }}
              title={`ลดทีละ ${step}`}
            >
              <Minus size={20} />
            </button>

            <div style={{ textAlign: 'center', minWidth: '120px' }}>
              <div style={{ fontSize: '2.1rem', fontWeight: 900, lineHeight: 1.1, color: 'var(--text-primary)', fontVariantNumeric: 'tabular-nums' }}>
                {counterCount}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                {fieldData.counterTitle || 'สถิติ'} ({fieldData.unitText || 'ครั้ง'})
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleCounterStep(step)}
              className="btn-island accent"
              style={{ width: '48px', height: '48px', justifyContent: 'center', padding: 0, borderRadius: '14px' }}
              title={`เพิ่มทีละ ${step}`}
            >
              <Plus size={20} />
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.8rem' }}>
            <button type="button" className="btn-island" style={{ padding: '0.4rem 0.75rem', fontSize: '0.78rem' }} onClick={() => handleCounterStep(-5)}>-5</button>
            <button type="button" className="btn-island" style={{ padding: '0.4rem 0.75rem', fontSize: '0.78rem' }} onClick={() => handleCounterStep(5)}>+5</button>
            <button
              type="button"
              className="btn-island"
              style={{ padding: '0.4rem 0.75rem', fontSize: '0.78rem', color: '#f87171', borderColor: 'rgba(239, 68, 68, 0.3)' }}
              onClick={() => handleCounterSet(0)}
            >
              <RotateCcw size={12} />
              <span>รีเซ็ตเป็น 0</span>
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginLeft: 'auto' }}>
              <input
                type="number"
                value={counterCustomInput}
                onChange={e => setCounterCustomInput(e.target.value)}
                placeholder="ตั้งเลขเอง..."
                style={{
                  width: '105px',
                  background: 'var(--surface-input)',
                  border: '1px solid var(--border-primary)',
                  padding: '0.4rem 0.65rem',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.8rem',
                  color: 'var(--text-primary)'
                }}
              />
              <button
                type="button"
                className="btn-island accent"
                style={{ padding: '0.4rem 0.75rem', fontSize: '0.78rem' }}
                disabled={counterCustomInput === ''}
                onClick={() => {
                  handleCounterSet(counterCustomInput);
                  setCounterCustomInput('');
                }}
              >
                ตั้งค่า
              </button>
            </div>
          </div>
        </div>

        {/* 2. Basic Info */}
        <div className="setting-card">
          <h4 className="setting-card-title">ข้อมูลสถิติพื้นฐาน</h4>
          <p className="setting-card-desc">ตั้งชื่อหัวข้อ หน่วยนับ และจำนวนที่เพิ่ม/ลดต่อการกดหนึ่งครั้ง</p>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
            gap: '0.85rem',
            marginTop: '0.85rem'
          }}>
            {renderText('counterTitle', 'เช่น ได้ออกประตู')}
            {renderText('unitText', 'เช่น ครั้ง')}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                {s.stepAmount?.label || 'เพิ่ม/ลดต่อครั้ง'}
              </label>
              <input
                type="number"
                min={1}
                max={1000}
                value={fieldData.stepAmount ?? 1}
                onChange={e => handleFieldChange('stepAmount', Math.max(1, Number(e.target.value) || 1))}
                style={{
                  width: '100%',
                  background: 'var(--surface-input)',
                  border: '1px solid var(--border-primary)',
                  padding: '0.6rem 0.85rem',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.88rem',
                  color: 'var(--text-primary)'
                }}
              />
            </div>
          </div>
        </div>

        {/* 3. Shared Party Room */}
        <div className="setting-card">
          <div className="setting-card-header" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <h4 className="setting-card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Users size={16} />
                <span>ห้องนับร่วมกับเพื่อน (Shared Room)</span>
              </h4>
              <p className="setting-card-desc">เชื่อมตัวนับสถิติเดียวกันพร้อมกันหลายช่องสตรีมแบบ Real-Time</p>
            </div>
            {activeRoom && (
              <button
                type="button"
                className="btn-island"
                onClick={() => handleFieldChange('sharedRoom', '')}
                style={{ padding: '0.38rem 0.75rem', fontSize: '0.78rem', color: '#f87171', borderColor: 'rgba(239, 68, 68, 0.3)' }}
              >
                <LogOut size={13} />
                <span>ออกจากห้อง</span>
              </button>
            )}
          </div>

          {activeRoom ? (
            <div style={{
              marginTop: '0.75rem',
              padding: '0.85rem',
              background: 'var(--surface-2)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-subtle)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.6rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  รหัสห้องปัจจุบัน: <strong style={{ color: 'var(--accent-color)', fontFamily: 'monospace' }}>{activeRoom}</strong>
                </div>
                <button
                  type="button"
                  className="btn-island"
                  onClick={() => copyText(activeRoom, 'room')}
                  style={{ padding: '0.35rem 0.7rem', fontSize: '0.76rem' }}
                >
                  {copiedRoom ? <Check size={13} /> : <Copy size={13} />}
                  <span>{copiedRoom ? 'คัดลอกรหัสแล้ว' : 'คัดลอกรหัสห้อง'}</span>
                </button>
              </div>
              {roomMembers.length > 0 && (
                <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                  สมาชิกในห้อง ({roomMembers.length}): {roomMembers.map(m => `@${m.username || m.userId || m}`).join(', ')}
                </div>
              )}
            </div>
          ) : (
            <div style={{ marginTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <div style={{ display: 'flex', gap: '0.45rem' }}>
                <button
                  type="button"
                  className={`category-tab-btn ${partyTab === 'create' ? 'active' : ''}`}
                  onClick={() => setPartyTab('create')}
                >
                  สร้างห้องใหม่
                </button>
                <button
                  type="button"
                  className={`category-tab-btn ${partyTab === 'join' ? 'active' : ''}`}
                  onClick={() => setPartyTab('join')}
                >
                  เข้าร่วมห้องเพื่อน
                </button>
              </div>

              {partyTab === 'create' ? (
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <input
                    type="text"
                    value={createInputCode}
                    onChange={e => setCreateInputCode(e.target.value)}
                    placeholder="ตั้งรหัสห้อง เช่น party-1234"
                    style={{
                      flex: 1,
                      minWidth: '180px',
                      background: 'var(--surface-input)',
                      border: '1px solid var(--border-primary)',
                      padding: '0.55rem 0.8rem',
                      borderRadius: 'var(--radius-md)',
                      fontSize: '0.84rem',
                      fontFamily: 'monospace',
                      color: 'var(--text-primary)'
                    }}
                  />
                  <button
                    type="button"
                    className="btn-island accent"
                    disabled={!createInputCode.trim()}
                    onClick={() => handleFieldChange('sharedRoom', createInputCode.trim())}
                    style={{ padding: '0.55rem 0.95rem', fontSize: '0.82rem' }}
                  >
                    เปิดใช้ห้องนี้
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <input
                    type="text"
                    value={joinInputCode}
                    onChange={e => setJoinInputCode(e.target.value)}
                    placeholder="วางรหัสห้องของเพื่อน..."
                    style={{
                      flex: 1,
                      minWidth: '180px',
                      background: 'var(--surface-input)',
                      border: '1px solid var(--border-primary)',
                      padding: '0.55rem 0.8rem',
                      borderRadius: 'var(--radius-md)',
                      fontSize: '0.84rem',
                      fontFamily: 'monospace',
                      color: 'var(--text-primary)'
                    }}
                  />
                  <button
                    type="button"
                    className="btn-island accent"
                    disabled={!joinInputCode.trim()}
                    onClick={() => handleFieldChange('sharedRoom', joinInputCode.trim())}
                    style={{ padding: '0.55rem 0.95rem', fontSize: '0.82rem' }}
                  >
                    เข้าร่วมห้อง
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── TAB 2: คำสั่งแชท Twitch ──
  if (activeCategory === 'content') {
    const cmd = fieldData.commandPrefix || '!count';
    const permOptions = s.chatPermission?.options || {
      mods: 'สตรีมเมอร์และม็อดเท่านั้น',
      everyone: 'ทุกคนในแชท'
    };
    const currentPerm = fieldData.chatPermission || s.chatPermission?.value || 'mods';

    return (
      <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="setting-card">
          <h4 className="setting-card-title">คำสั่งควบคุมผ่านแชท Twitch</h4>
          <p className="setting-card-desc">อนุญาตให้ปรับตัวเลขผ่านช่องแชท Twitch ได้โดยตรง</p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', marginTop: '0.85rem' }}>
            {renderToggle('enableChatCmd')}

            {Boolean(fieldData.enableChatCmd) && (
              <>
                {renderText('commandPrefix', '!count', true)}

                <div style={{
                  padding: '0.65rem 0.85rem',
                  background: 'var(--surface-2)',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.76rem',
                  color: 'var(--text-muted)',
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '0.65rem'
                }}>
                  <span>ตัวอย่าง: <code>{cmd} +1</code></span>
                  <span><code>{cmd} -1</code></span>
                  <span><code>{cmd} set 10</code></span>
                  <span><code>{cmd} reset</code></span>
                </div>

                <div>
                  <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.45rem' }}>
                    {s.chatPermission?.label || 'ผู้มีสิทธิ์ใช้คำสั่งปรับค่า'}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.55rem' }}>
                    {Object.entries(permOptions).map(([val, label]) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => handleFieldChange('chatPermission', val)}
                        className={`btn-island ${currentPerm === val ? 'accent' : ''}`}
                        style={{ justifyContent: 'center', padding: '0.58rem 0.85rem', fontSize: '0.8rem', fontWeight: 700 }}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="setting-card">
          <h4 className="setting-card-title">ข้อความตอบกลับในแชท</h4>
          <p className="setting-card-desc">ให้บอทแจ้งเตือนในแชททุกครั้งที่มีการอัปเดตตัวเลข</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginTop: '0.85rem' }}>
            {renderToggle('enableChatReply')}
            {Boolean(fieldData.enableChatReply) && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                {renderText('chatReplyTemplate', '{user} อัปเดต {title} เป็น {count} {unit} แล้ว!')}
                <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                  ตัวแปร: <code>{'{user}'}</code> · <code>{'{title}'}</code> · <code>{'{count}'}</code> · <code>{'{unit}'}</code>
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ── TAB 3: หน้าตา & เสียง ──
  if (activeCategory === 'design') {
    const themeOptions = s.themePreset?.options || {
      'clean-hud': 'Clean HUD',
      'minimal-clean': 'Minimal Compact',
      'minimal-glass': 'Minimal Glass',
      cyberpunk: 'Neon Cyberpunk',
      souls: 'Souls Dark Fantasy',
      arcade: 'Retro Arcade',
      'mecha-hud': 'Mecha Cockpit'
    };
    const currentTheme = fieldData.themePreset || s.themePreset?.value || 'minimal-glass';
    const fontOptions = s.fontFamily?.options || {};
    const iconOptions = s.iconPreset?.options || {};
    const showBorderBg = currentTheme !== 'clean-hud';
    const scaleVal = Number(fieldData.counterScale ?? s.counterScale?.value ?? 100);
    const volVal = Number(fieldData.soundVolume ?? s.soundVolume?.value ?? 70);

    return (
      <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {/* 1. Theme Preset */}
        <div className="setting-card">
          <h4 className="setting-card-title">{s.themePreset?.label || 'รูปแบบการแสดงผล'}</h4>
          <p className="setting-card-desc">เลือกสไตล์ตัวนับสถิติที่เข้ากับธีมสตรีม</p>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(148px, 1fr))',
            gap: '0.55rem',
            marginTop: '0.85rem'
          }}>
            {Object.entries(themeOptions).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => handleFieldChange('themePreset', val)}
                className={`btn-island ${currentTheme === val ? 'accent' : ''}`}
                style={{ justifyContent: 'center', padding: '0.58rem 0.7rem', fontSize: '0.78rem', fontWeight: 700 }}
              >
                {label}
              </button>
            ))}
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '0.85rem',
            marginTop: '1rem',
            paddingTop: '0.9rem',
            borderTop: '1px solid var(--border-subtle)'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                {s.fontFamily?.label || 'รูปแบบตัวอักษร'}
              </label>
              <select
                value={fieldData.fontFamily || 'Prompt'}
                onChange={e => handleFieldChange('fontFamily', e.target.value)}
                style={{
                  background: 'var(--surface-input)',
                  border: '1px solid var(--border-primary)',
                  padding: '0.6rem 0.85rem',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.86rem',
                  color: 'var(--text-primary)'
                }}
              >
                {Object.entries(fontOptions).map(([val, label]) => (
                  <option key={val} value={val}>{label}</option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                {s.iconPreset?.label || 'ไอคอนกำกับสถิติ'}
              </label>
              <select
                value={fieldData.iconPreset || 'ghost'}
                onChange={e => handleFieldChange('iconPreset', e.target.value)}
                style={{
                  background: 'var(--surface-input)',
                  border: '1px solid var(--border-primary)',
                  padding: '0.6rem 0.85rem',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.86rem',
                  color: 'var(--text-primary)'
                }}
              >
                {Object.entries(iconOptions).map(([val, label]) => (
                  <option key={val} value={val}>{label}</option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ marginTop: '0.85rem' }}>
            {renderText('customIconUrl', 'วางลิงก์รูป PNG/GIF หากต้องการใช้ไอคอนเอง (เว้นว่างเพื่อใช้ไอคอนด้านบน)')}
          </div>
        </div>

        {/* 2. Scale & Colors */}
        <div className="setting-card">
          <h4 className="setting-card-title">ขนาดและโทนสี</h4>
          <p className="setting-card-desc">ปรับสเกลและสีให้กลมกลืนกับฉากเกม</p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', marginTop: '0.85rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                  {s.counterScale?.label || 'ขนาดการแสดงผลบนจอ'}
                </span>
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--accent-color)', background: 'var(--surface-2)', padding: '0.15rem 0.5rem', borderRadius: '6px' }}>
                  {scaleVal}%
                </span>
              </div>
              <input
                type="range"
                min={50}
                max={200}
                step={5}
                value={scaleVal}
                onChange={e => handleFieldChange('counterScale', Number(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--accent-color)', cursor: 'pointer' }}
              />
            </div>

            {renderColor('accentColor')}
            {renderColor('textColor')}
            {showBorderBg && renderColor('borderColor')}
            {showBorderBg && renderColor('badgeBgColor')}
          </div>
        </div>

        {/* 3. Audio */}
        <div className="setting-card">
          <div className="setting-card-header" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <h4 className="setting-card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Volume2 size={16} />
                <span>เสียงเอฟเฟกต์</span>
              </h4>
              <p className="setting-card-desc">เสียงแจ้งเตือนเมื่อตัวเลขมีการเปลี่ยนแปลง</p>
            </div>
            {Boolean(fieldData.soundEnabled) && (
              <button
                type="button"
                className="btn-island"
                onClick={handleTestSound}
                style={{ padding: '0.4rem 0.8rem', fontSize: '0.78rem' }}
              >
                <Play size={13} />
                <span>ทดสอบเสียง</span>
              </button>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', marginTop: '0.85rem' }}>
            {renderToggle('soundEnabled')}
            {Boolean(fieldData.soundEnabled) && (
              <>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                      {s.soundVolume?.label || 'ระดับเสียงเอฟเฟกต์'}
                    </span>
                    <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--accent-color)', background: 'var(--surface-2)', padding: '0.15rem 0.5rem', borderRadius: '6px' }}>
                      {volVal}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={volVal}
                    onChange={e => handleFieldChange('soundVolume', Number(e.target.value))}
                    style={{ width: '100%', accentColor: 'var(--accent-color)', cursor: 'pointer' }}
                  />
                </div>
                {renderText('customSoundUrl', 'วางลิงก์ไฟล์เสียง MP3/WAV กำหนดเอง (ไม่บังคับ)')}
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  return null;
}
