import React, { useState } from 'react';
import {
  Skull,
  Play,
  Copy,
  Check,
  RefreshCw,
  CheckCircle2,
  X,
  Search,
  Volume2,
  ChevronDown,
  ChevronRight,
  Sliders,
  Tv
} from 'lucide-react';

export default function RandomKillerSettings({
  activeCategory,
  schema,
  fieldData,
  handleFieldChange,
  killersList,
  obsUrl,
  copiedUrl,
  copyText,
  handleTriggerPreview,
  handleRegenerateToken,
  isRegeneratingToken
}) {
  const [killerSearch, setKillerSearch] = useState('');
  const [showAdvancedDesign, setShowAdvancedDesign] = useState(false);

  const s = schema || {};
  const excludedList = Array.isArray(fieldData.excludedKillers) ? fieldData.excludedKillers : [];
  const activeCount = killersList.filter(k => !excludedList.includes(k.name)).length;
  const allSelected = killersList.length > 0 && activeCount === killersList.length;
  const noneSelected = killersList.length > 0 && activeCount === 0;

  const filteredKillers = killersList.filter(k =>
    !killerSearch.trim() || String(k.name || '').toLowerCase().includes(killerSearch.toLowerCase().trim())
  );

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

  // ── TAB 1: ตั้งค่า & Twitch (จบงานหลัก + ทดสอบ + OBS Link ในหน้าเดียว) ──
  if (activeCategory === 'quick') {
    return (
      <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {/* 1. Twitch Channel Points & Chat */}
        <div className="setting-card">
          <div className="setting-card-header">
            <div>
              <h4 className="setting-card-title">เชื่อมต่อแต้มช่อง Twitch & แชท</h4>
              <p className="setting-card-desc">ตั้งชื่อรางวัล Channel Points ให้ตรงกับในช่อง Twitch ของคุณ</p>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', marginTop: '0.75rem' }}>
            {renderText('rewardName', 'เช่น Random Killer')}
            {renderToggle('enableChat')}
            {Boolean(fieldData.enableChat) && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                {renderText('chatTemplate', '[Roll] {username} rolled -> {killer}')}
                <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                  ตัวแปรที่ใช้ได้: <code>{'{username}'}</code> ชื่อคนแลก · <code>{'{killer}'}</code> ชื่อฆาตกรที่สุ่มได้
                </span>
              </div>
            )}
          </div>
        </div>

        {/* 2. Spin Timing */}
        <div className="setting-card">
          <h4 className="setting-card-title">จังหวะการสุ่ม</h4>
          <p className="setting-card-desc">กำหนดความเร็วการหมุนและเวลาแสดงผลบนหน้าจอ</p>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1rem',
            marginTop: '0.85rem'
          }}>
            {renderSlider('spinDuration', ' วินาที')}
            {renderSlider('hideAfter', ' วินาที')}
          </div>
        </div>

        {/* 3. Test & OBS Browser Source */}
        <div className="setting-card">
          <div className="setting-card-header" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <h4 className="setting-card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Tv size={16} />
                <span>ทดสอบสุ่ม & ติดตั้งใน OBS</span>
              </h4>
              <p className="setting-card-desc">ขนาด Browser Source ที่แนะนำ: 600 × 800 px</p>
            </div>
            <button
              type="button"
              className="btn-island accent"
              onClick={() => handleTriggerPreview()}
              style={{ padding: '0.5rem 1rem', fontSize: '0.84rem' }}
            >
              <Play size={14} />
              <span>ทดสอบสุ่มฆาตกร</span>
            </button>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap', marginTop: '0.85rem' }}>
            <input
              type="text"
              readOnly
              value={obsUrl}
              style={{
                flex: 1,
                minWidth: '220px',
                background: 'var(--surface-input)',
                border: '1px solid var(--border-primary)',
                padding: '0.6rem 0.85rem',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.82rem',
                fontFamily: 'monospace',
                color: 'var(--text-secondary)'
              }}
            />
            <button
              type="button"
              className="btn-island"
              onClick={handleRegenerateToken}
              disabled={isRegeneratingToken}
              title="รีเซ็ต Secret Key ใหม่หากเผลอทำหลุดบนสตรีม"
              style={{
                padding: '0.6rem 0.9rem',
                fontSize: '0.82rem',
                whiteSpace: 'nowrap',
                background: 'rgba(239, 68, 68, 0.12)',
                color: '#f87171',
                border: '1px solid rgba(239, 68, 68, 0.3)'
              }}
            >
              <RefreshCw size={13} className={isRegeneratingToken ? 'spin' : ''} />
              <span>{isRegeneratingToken ? 'กำลังรีเซ็ต...' : 'รีเซ็ต Key'}</span>
            </button>
            <button
              type="button"
              className="btn-island accent"
              onClick={() => copyText(obsUrl, 'obs')}
              style={{ padding: '0.6rem 1.05rem', fontSize: '0.82rem', whiteSpace: 'nowrap' }}
            >
              {copiedUrl ? <Check size={14} /> : <Copy size={14} />}
              <span>{copiedUrl ? 'คัดลอกแล้ว!' : 'คัดลอก URL'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── TAB 2: คัดกรองฆาตกร ──
  if (activeCategory === 'content') {
    return (
      <div className="animate-fade-up">
        <div className="setting-card">
          <div className="setting-card-header" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <h4 className="setting-card-title">คัดกรองฆาตกรที่ไม่ต้องการให้สุ่ม</h4>
              <p className="setting-card-desc">
                คลิกที่ภาพฆาตกรเพื่อเปิดหรือปิดการสุ่ม (สุ่มได้ {activeCount} / {killersList.length} ตัว)
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => handleFieldChange('excludedKillers', [])}
                disabled={killersList.length === 0 || allSelected}
                className="btn-island"
                style={{
                  padding: '0.4rem 0.75rem',
                  fontSize: '0.78rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  opacity: (killersList.length === 0 || allSelected) ? 0.5 : 1
                }}
              >
                <CheckCircle2 size={13} />
                <span>เลือกทั้งหมด</span>
              </button>
              <button
                type="button"
                onClick={() => handleFieldChange('excludedKillers', killersList.map(k => k.name))}
                disabled={killersList.length === 0 || noneSelected}
                className="btn-island"
                style={{
                  padding: '0.4rem 0.75rem',
                  fontSize: '0.78rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  borderColor: 'rgba(239, 68, 68, 0.4)',
                  color: '#f87171',
                  opacity: (killersList.length === 0 || noneSelected) ? 0.5 : 1
                }}
              >
                <X size={13} />
                <span>ยกเลิกเลือกทั้งหมด</span>
              </button>
            </div>
          </div>

          {/* Search killer */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            marginTop: '0.85rem',
            padding: '0.5rem 0.75rem',
            background: 'var(--surface-input)',
            border: '1px solid var(--border-primary)',
            borderRadius: 'var(--radius-md)'
          }}>
            <Search size={14} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
            <input
              type="text"
              placeholder="ค้นหาชื่อฆาตกร..."
              value={killerSearch}
              onChange={e => setKillerSearch(e.target.value)}
              style={{
                flex: 1,
                background: 'transparent',
                border: 'none',
                outline: 'none',
                fontSize: '0.84rem',
                color: 'var(--text-primary)'
              }}
            />
            {killerSearch && (
              <button
                type="button"
                onClick={() => setKillerSearch('')}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 0, display: 'flex' }}
              >
                <X size={13} />
              </button>
            )}
          </div>

          <div style={{
            maxHeight: '420px',
            overflowY: 'auto',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(126px, 1fr))',
            gap: '0.65rem',
            padding: '0.55rem',
            background: 'var(--surface-2)',
            borderRadius: 'var(--radius-md)',
            marginTop: '0.75rem'
          }}>
            {filteredKillers.map(k => {
              const isExcluded = excludedList.includes(k.name);
              return (
                <div
                  key={k.id || k.name}
                  onClick={() => {
                    const next = isExcluded
                      ? excludedList.filter(x => x !== k.name)
                      : [...excludedList, k.name];
                    handleFieldChange('excludedKillers', next);
                  }}
                  style={{
                    padding: '0.5rem',
                    background: isExcluded ? 'rgba(239, 68, 68, 0.15)' : 'var(--surface-1)',
                    border: isExcluded ? '1.5px solid #ef4444' : '1px solid var(--border-primary)',
                    borderRadius: 'var(--radius-sm)',
                    textAlign: 'center',
                    cursor: 'pointer',
                    transition: 'border-color 0.15s ease, background 0.15s ease'
                  }}
                >
                  <img src={k.img} alt={k.name} style={{ width: '48px', height: '48px', objectFit: 'contain' }} />
                  <div style={{ fontSize: '0.76rem', fontWeight: 700, color: isExcluded ? '#f87171' : 'var(--text-primary)' }}>
                    {k.name}
                  </div>
                  <span style={{ fontSize: '0.65rem', color: isExcluded ? '#ef4444' : 'var(--text-muted)' }}>
                    {isExcluded ? 'คัดออก' : 'สุ่มได้'}
                  </span>
                </div>
              );
            })}
            {filteredKillers.length === 0 && (
              <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)', fontSize: '0.84rem' }}>
                ไม่พบฆาตกรที่ตรงกับ "{killerSearch}"
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ── TAB 3: หน้าตา & เสียง (พื้นฐาน + พับขั้นสูง) ──
  if (activeCategory === 'design') {
    const displayToggleKeys = [
      'showHeader',
      'showTargetUser',
      'showDividerText',
      'showKillerName',
      'showSubtitle',
      'showScanEffects'
    ];
    const textKeys = ['headerText', 'dividerText', 'spinSubtitle', 'chosenSubtitle'];
    const fontSizeKeys = ['headerFontSize', 'targetFontSize', 'dividerFontSize', 'resultNameFontSize', 'subtitleFontSize'];
    const extraColorKeys = [
      'headerColor', 'targetColor', 'dividerColor', 'resultNameColor', 'bloodColor',
      'strokeColor', 'headerStrokeColor', 'targetStrokeColor', 'dividerStrokeColor', 'resultNameStrokeColor', 'subtitleStrokeColor'
    ];

    return (
      <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {/* 1. Core Look & Audio */}
        <div className="setting-card">
          <h4 className="setting-card-title">การแสดงผลและเสียงหลัก</h4>
          <p className="setting-card-desc">ปรับขนาดภาพ โทนสีหลัก และความดังเสียงเอฟเฟกต์</p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '0.85rem' }}>
            {renderToggle('enableVisualOverlay')}
            {renderSlider('photoSize', ' px')}
            {renderColor('accentColor')}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Volume2 size={15} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
              <div style={{ flex: 1 }}>{renderSlider('soundVolume', '%')}</div>
            </div>
          </div>
        </div>

        {/* 2. Elements Visibility */}
        <div className="setting-card">
          <h4 className="setting-card-title">องค์ประกอบบนหน้าจอ</h4>
          <p className="setting-card-desc">เปิดหรือปิดข้อความและเอฟเฟกต์แต่ละส่วน</p>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '0.6rem',
            marginTop: '0.85rem'
          }}>
            {displayToggleKeys.map(renderToggle)}
          </div>
        </div>

        {/* 3. Collapsible Advanced Customization */}
        <div className="setting-card">
          <button
            type="button"
            onClick={() => setShowAdvancedDesign(prev => !prev)}
            style={{
              width: '100%',
              background: 'none',
              border: 'none',
              padding: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              cursor: 'pointer',
              color: 'var(--text-primary)',
              textAlign: 'left'
            }}
          >
            <div>
              <h4 className="setting-card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', margin: 0 }}>
                <Sliders size={15} />
                <span>ปรับแต่งขั้นสูง (ข้อความ · ขนาดฟอนต์ · สี/เส้นขอบละเอียด)</span>
              </h4>
              <p className="setting-card-desc" style={{ marginTop: '0.2rem' }}>
                {showAdvancedDesign ? 'คลิกเพื่อซ่อนการตั้งค่าขั้นสูง' : 'คลิกเพื่อกางออกหากต้องการแก้ข้อความ ขนาดตัวอักษร หรือสีเฉพาะจุด'}
              </p>
            </div>
            {showAdvancedDesign ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
          </button>

          {showAdvancedDesign && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginTop: '1.1rem', paddingTop: '1rem', borderTop: '1px solid var(--border-subtle)' }}>
              {/* Texts */}
              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.65rem' }}>
                  ข้อความบนจอ
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.85rem' }}>
                  {textKeys.map(k => renderText(k))}
                </div>
              </div>

              {/* Font Sizes */}
              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.65rem' }}>
                  ขนาดตัวอักษร & เส้นขอบ
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.85rem' }}>
                  {fontSizeKeys.map(k => renderSlider(k, ' px'))}
                  {renderSlider('strokeSize', ' px')}
                </div>
              </div>

              {/* Detailed Colors */}
              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.65rem' }}>
                  สีข้อความ & สีเส้นขอบเฉพาะจุด
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                  {extraColorKeys.map(renderColor)}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return null;
}
