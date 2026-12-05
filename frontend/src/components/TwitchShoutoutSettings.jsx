import React from 'react';
import {
  Megaphone,
  Radio,
  Play,
  Volume2,
  Tv
} from 'lucide-react';

export default function TwitchShoutoutSettings({
  activeCategory,
  schema,
  fieldData,
  handleFieldChange,
  handleTriggerPreview,
  handleTestSound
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

  const renderText = (key, placeholder = '') => {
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
            color: 'var(--text-primary)'
          }}
        />
      </div>
    );
  };

  const parseBgColor = (raw) => {
    const str = String(raw || 'rgba(15, 15, 23, 0.92)').trim();
    const rgbaMatch = str.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)/i);
    if (rgbaMatch) {
      const toHex = (n) => Math.max(0, Math.min(255, Number(n))).toString(16).padStart(2, '0');
      const hex = `#${toHex(rgbaMatch[1])}${toHex(rgbaMatch[2])}${toHex(rgbaMatch[3])}`;
      const alpha = rgbaMatch[4] !== undefined ? Math.max(0, Math.min(1, Number(rgbaMatch[4]))) : 1;
      return { hex, alpha };
    }
    if (/^#[0-9a-f]{6}$/i.test(str)) {
      return { hex: str, alpha: 1 };
    }
    return { hex: '#0f0f17', alpha: 0.92 };
  };

  const toRgba = (hex, alpha) => {
    const clean = hex.replace('#', '');
    const r = parseInt(clean.slice(0, 2), 16) || 15;
    const g = parseInt(clean.slice(2, 4), 16) || 15;
    const b = parseInt(clean.slice(4, 6), 16) || 23;
    return `rgba(${r}, ${g}, ${b}, ${Number(alpha.toFixed(2))})`;
  };

  const renderColor = (key) => {
    const field = s[key];
    if (!field) return null;
    const val = fieldData[key] || field.value || '#9146ff';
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

  // ── TAB 1: ตั้งค่า & คลิปวิดีโอ ──
  if (activeCategory === 'quick') {
    return (
      <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {/* 1. Trigger & Timing */}
        <div className="setting-card">
          <h4 className="setting-card-title">การเรียกใช้งาน & Raid อัตโนมัติ</h4>
          <p className="setting-card-desc">
            พิมพ์ <code>!so @ชื่อช่อง</code> ในแชท Twitch หรือเปิดระบบ Shoutout อัตโนมัติเมื่อมีคนเรดมา
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', marginTop: '0.85rem' }}>
            {renderToggle('autoRaidShoutout')}
            {renderSlider('displayDuration', ' วินาที')}
          </div>
        </div>

        {/* 2. Clips & Video */}
        <div className="setting-card">
          <h4 className="setting-card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <Tv size={16} />
            <span>คลิปไฮไลท์ (Clips & Video)</span>
          </h4>
          <p className="setting-card-desc">ดึงคลิปยอดนิยมของช่องที่ถูก Shoutout มาเล่นอัตโนมัติบนหน้าจอ</p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', marginTop: '0.85rem' }}>
            {renderToggle('playClip')}
            {Boolean(fieldData.playClip) && (
              <>
                {renderToggle('clipOnlyMode')}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                  {renderSlider('clipDuration', ' วินาที')}
                  {renderSlider('clipVolume', '%')}
                </div>
              </>
            )}
          </div>
        </div>

        {/* 3. Test Shoutout & Raid */}
        <div className="setting-card">
          <div className="setting-card-header" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <h4 className="setting-card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Megaphone size={16} />
                <span>ทดสอบ Shoutout</span>
              </h4>
              <p className="setting-card-desc">จำลองการ Shoutout หรือ Raid ขึ้นบน Live Preview และ OBS ทันที</p>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn-island accent"
                onClick={() => handleTriggerPreview(null, false)}
                style={{ padding: '0.48rem 0.9rem', fontSize: '0.82rem' }}
              >
                <Megaphone size={14} />
                <span>ทดสอบ Shoutout</span>
              </button>
              <button
                type="button"
                className="btn-island"
                onClick={() => handleTriggerPreview(null, true)}
                style={{ padding: '0.48rem 0.9rem', fontSize: '0.82rem' }}
              >
                <Radio size={14} />
                <span>จำลองมีคนเรดมา</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── TAB 2: หน้าตา & เสียง ──
  if (activeCategory === 'design') {
    return (
      <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {/* 1. Texts & Details */}
        <div className="setting-card">
          <h4 className="setting-card-title">ข้อความและรายละเอียดบนการ์ด</h4>
          <p className="setting-card-desc">ปรับข้อความเชิญชวนและข้อมูลช่องที่จะแสดง</p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', marginTop: '0.85rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.85rem' }}>
              {renderText('headerText', 'GO CHECK OUT')}
              {renderText('subHeaderText', 'Support this awesome creator on Twitch!')}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.6rem' }}>
              {renderToggle('showBio')}
              {renderToggle('showGame')}
            </div>
          </div>
        </div>

        {/* 2. Colors */}
        <div className="setting-card">
          <h4 className="setting-card-title">สีและสไตล์การ์ด</h4>
          <p className="setting-card-desc">กำหนดโทนสีหลัก สีรอง ตัวอักษร และสีพื้นหลัง</p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.85rem' }}>
            {renderColor('accentColor')}
            {renderColor('secondaryColor')}
            {renderColor('textColor')}
            {(() => {
              const { hex, alpha } = parseBgColor(fieldData.cardBgColor ?? s.cardBgColor?.value);
              const opacityPct = Math.round(alpha * 100);
              return (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                  <div className="color-field-row">
                    <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                      {s.cardBgColor?.label || 'สีพื้นหลังการ์ด'}
                    </span>
                    <div className="color-swatch-picker">
                      <div className="color-swatch-preview" style={{ background: hex }}>
                        <input
                          type="color"
                          value={hex}
                          onChange={e => handleFieldChange('cardBgColor', toRgba(e.target.value, alpha))}
                        />
                      </div>
                      <span className="color-hex-tag">{hex}</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', paddingLeft: '0.25rem' }}>
                    <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      ความทึบพื้นหลัง
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={opacityPct}
                      onChange={e => handleFieldChange('cardBgColor', toRgba(hex, Number(e.target.value) / 100))}
                      style={{ flex: 1, accentColor: 'var(--accent-color)', cursor: 'pointer' }}
                    />
                    <span style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--accent-color)', minWidth: '36px', textAlign: 'right' }}>
                      {opacityPct}%
                    </span>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>

        {/* 3. Audio */}
        <div className="setting-card">
          <div className="setting-card-header" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <h4 className="setting-card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Volume2 size={16} />
                <span>เสียงเอฟเฟกต์แจ้งเตือน</span>
              </h4>
              <p className="setting-card-desc">เสียงเมื่อป็อปอัป Shoutout เด้งขึ้นหน้าจอ</p>
            </div>
            <button
              type="button"
              className="btn-island"
              onClick={handleTestSound}
              style={{ padding: '0.4rem 0.8rem', fontSize: '0.78rem' }}
            >
              <Play size={13} />
              <span>ทดสอบเสียง</span>
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', marginTop: '0.85rem' }}>
            {renderSlider('soundVolume', '%')}
            {renderText('soundUrl', 'วางลิงก์ไฟล์เสียง MP3/WAV...')}
          </div>
        </div>
      </div>
    );
  }

  return null;
}
