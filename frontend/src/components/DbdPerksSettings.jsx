import React from 'react';
import {
  Play,
  Skull,
  Copy,
  Check,
  RefreshCw,
  CheckCircle2,
  X,
  Search,
  Volume2,
  Loader2,
  Tv
} from 'lucide-react';
import { API_BASE } from '../config';

export default function DbdPerksSettings({
  activeCategory,
  schema,
  fieldData,
  handleFieldChange,
  dbdPerksList,
  dbdRole,
  setDbdRole,
  dbdSearchQuery,
  setDbdSearchQuery,
  isAdmin,
  handleSyncDbdPerks,
  isSyncingPerks,
  syncPerksSuccess,
  obsUrl,
  copiedUrl,
  copyText,
  handleTriggerPreview,
  handleRegenerateToken,
  isRegeneratingToken
}) {
  const s = schema || {};
  const excludedList = Array.isArray(fieldData.excludedPerks) ? fieldData.excludedPerks : [];
  const rolePerks = Array.isArray(dbdPerksList?.[dbdRole]) ? dbdPerksList[dbdRole] : [];
  const isPerkExcluded = (p) => excludedList.includes(p.name) || (p.id && excludedList.includes(p.id));

  const roleActiveCount = rolePerks.filter(p => !isPerkExcluded(p)).length;
  const allRoleSelected = rolePerks.length > 0 && roleActiveCount === rolePerks.length;
  const noneRoleSelected = rolePerks.length > 0 && roleActiveCount === 0;

  const filteredPerks = rolePerks.filter(p => {
    if (!dbdSearchQuery?.trim()) return true;
    const q = dbdSearchQuery.toLowerCase().trim();
    return (p.name && p.name.toLowerCase().includes(q)) || (p.character && p.character.toLowerCase().includes(q));
  });

  const handleSelectAllRole = () => {
    const roleIdsAndNames = new Set();
    rolePerks.forEach(p => {
      if (p.id) roleIdsAndNames.add(p.id);
      if (p.name) roleIdsAndNames.add(p.name);
    });
    handleFieldChange('excludedPerks', excludedList.filter(x => !roleIdsAndNames.has(x)));
  };

  const handleDeselectAllRole = () => {
    const nextSet = new Set(excludedList);
    rolePerks.forEach(p => {
      nextSet.add(p.id || p.name);
    });
    handleFieldChange('excludedPerks', Array.from(nextSet));
  };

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

  // ── TAB 1: ตั้งค่า & Twitch ──
  if (activeCategory === 'quick') {
    const currentPerkCount = Number(fieldData.perkCount ?? s.perkCount?.value ?? 4);
    return (
      <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {/* 1. Twitch Channel Points & Chat */}
        <div className="setting-card">
          <div className="setting-card-header">
            <div>
              <h4 className="setting-card-title">เชื่อมต่อแต้มช่อง Twitch & แชท</h4>
              <p className="setting-card-desc">ตั้งชื่อรางวัล Channel Points สำหรับสุ่มเปิร์คแต่ละฝั่งให้ตรงกับช่อง Twitch</p>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', marginTop: '0.75rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.85rem' }}>
              {renderText('rewardNameSurvivor', 'เช่น สุ่มเปิร์ค ผู้รอดชีวิต')}
              {renderText('rewardNameKiller', 'เช่น สุ่มเปิร์ค ฆาตกร')}
            </div>

            {renderToggle('enableChat')}

            {Boolean(fieldData.enableChat) && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                {renderText('chatTemplate', '[DBD] {username} สุ่มเปิร์ค ({role}): {perks}')}
                <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                  ตัวแปรที่ใช้ได้: <code>{'{username}'}</code> ชื่อคนแลก · <code>{'{role}'}</code> ฝั่ง · <code>{'{perks}'}</code> รายชื่อเปิร์คที่สุ่มได้
                </span>
              </div>
            )}
          </div>
        </div>

        {/* 2. Perk Count & Display Duration */}
        <div className="setting-card">
          <h4 className="setting-card-title">กติกาและเวลาแสดงผล</h4>
          <p className="setting-card-desc">เลือกจำนวนเปิร์คต่อครั้งและระยะเวลาแสดงค้างบนหน้าจอ</p>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1rem',
            alignItems: 'center',
            marginTop: '0.85rem'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                {s.perkCount?.label || 'จำนวนเปิร์คที่สุ่ม'}
              </span>
              <div style={{ display: 'flex', gap: '0.45rem' }}>
                {[1, 2, 3, 4].map(n => {
                  const active = currentPerkCount === n;
                  return (
                    <button
                      key={n}
                      type="button"
                      onClick={() => handleFieldChange('perkCount', n)}
                      className={`btn-island ${active ? 'accent' : ''}`}
                      style={{
                        flex: 1,
                        padding: '0.45rem 0',
                        justifyContent: 'center',
                        fontSize: '0.86rem',
                        fontWeight: 700
                      }}
                    >
                      {n}
                    </button>
                  );
                })}
              </div>
            </div>

            {renderSlider('displayDuration', ' วินาที')}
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
              <p className="setting-card-desc">ขนาด Browser Source ที่แนะนำ: 1200 × 420 px</p>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn-island accent"
                onClick={() => handleTriggerPreview('survivor')}
                style={{ padding: '0.48rem 0.9rem', fontSize: '0.82rem' }}
              >
                <Play size={14} />
                <span>สุ่มผู้รอดชีวิต</span>
              </button>
              <button
                type="button"
                className="btn-island"
                onClick={() => handleTriggerPreview('killer')}
                style={{ padding: '0.48rem 0.9rem', fontSize: '0.82rem' }}
              >
                <Skull size={14} />
                <span>สุ่มฆาตกร</span>
              </button>
            </div>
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

  // ── TAB 2: ตัวกรองเปิร์ค ──
  if (activeCategory === 'content') {
    return (
      <div className="animate-fade-up">
        <div className="setting-card">
          <div className="setting-card-header" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <h4 className="setting-card-title">คัดกรองเปิร์ค DBD ที่ไม่ต้องการให้สุ่ม</h4>
              <p className="setting-card-desc">
                คลิกที่เปิร์คเพื่อเปิดหรือปิดการสุ่ม (สุ่มได้ {roleActiveCount} / {rolePerks.length} เปิร์ค)
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`category-tab-btn ${dbdRole === 'survivor' ? 'active' : ''}`}
                onClick={() => setDbdRole('survivor')}
              >
                ผู้รอดชีวิต ({dbdPerksList?.survivor?.length || 0})
              </button>
              <button
                type="button"
                className={`category-tab-btn ${dbdRole === 'killer' ? 'active' : ''}`}
                onClick={() => setDbdRole('killer')}
              >
                ฆาตกร ({dbdPerksList?.killer?.length || 0})
              </button>
              {isAdmin && (
                <button
                  type="button"
                  onClick={handleSyncDbdPerks}
                  disabled={isSyncingPerks}
                  className="btn-island"
                  style={{ padding: '0.4rem 0.75rem', fontSize: '0.78rem' }}
                  title="ดึงข้อมูลเปิร์คล่าสุดจาก Dead by Daylight Wiki (เฉพาะแอดมิน)"
                >
                  {isSyncingPerks ? <Loader2 size={13} className="spin" /> : <RefreshCw size={13} />}
                  <span>ซิงค์เปิร์ค</span>
                </button>
              )}
            </div>
          </div>

          {syncPerksSuccess && (
            <div style={{ marginTop: '0.5rem', color: '#10b981', fontSize: '0.8rem', fontWeight: 600 }}>
              {syncPerksSuccess}
            </div>
          )}

          {/* Search + Select All / Deselect All */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            flexWrap: 'wrap',
            marginTop: '0.85rem'
          }}>
            <div style={{
              flex: 1,
              minWidth: '200px',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.5rem 0.75rem',
              background: 'var(--surface-input)',
              border: '1px solid var(--border-primary)',
              borderRadius: 'var(--radius-md)'
            }}>
              <Search size={14} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
              <input
                type="text"
                placeholder="ค้นหาชื่อเปิร์ค หรือชื่อตัวละคร..."
                value={dbdSearchQuery}
                onChange={e => setDbdSearchQuery(e.target.value)}
                style={{
                  flex: 1,
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  fontSize: '0.84rem',
                  color: 'var(--text-primary)'
                }}
              />
              {dbdSearchQuery && (
                <button
                  type="button"
                  onClick={() => setDbdSearchQuery('')}
                  style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 0, display: 'flex' }}
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={handleSelectAllRole}
              disabled={rolePerks.length === 0 || allRoleSelected}
              className="btn-island"
              style={{
                padding: '0.45rem 0.75rem',
                fontSize: '0.78rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                opacity: (rolePerks.length === 0 || allRoleSelected) ? 0.5 : 1
              }}
            >
              <CheckCircle2 size={13} />
              <span>เลือกทั้งหมด</span>
            </button>

            <button
              type="button"
              onClick={handleDeselectAllRole}
              disabled={rolePerks.length === 0 || noneRoleSelected}
              className="btn-island"
              style={{
                padding: '0.45rem 0.75rem',
                fontSize: '0.78rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                borderColor: 'rgba(239, 68, 68, 0.4)',
                color: '#f87171',
                opacity: (rolePerks.length === 0 || noneRoleSelected) ? 0.5 : 1
              }}
            >
              <X size={13} />
              <span>ยกเลิกเลือกทั้งหมด</span>
            </button>
          </div>

          <div style={{
            maxHeight: '420px',
            overflowY: 'auto',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(128px, 1fr))',
            gap: '0.65rem',
            padding: '0.55rem',
            background: 'var(--surface-2)',
            borderRadius: 'var(--radius-md)',
            marginTop: '0.75rem'
          }}>
            {filteredPerks.map(p => {
              const isExcluded = isPerkExcluded(p);
              return (
                <div
                  key={p.id || p.name}
                  onClick={() => {
                    const targetId = p.id || p.name;
                    const next = isExcluded
                      ? excludedList.filter(x => x !== targetId && x !== p.name && x !== p.id)
                      : [...excludedList, targetId];
                    handleFieldChange('excludedPerks', next);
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
                  <img
                    src={p.icon ? (p.icon.startsWith('http') ? p.icon : `${API_BASE}${p.icon}`) : ''}
                    alt={p.name}
                    style={{ width: '42px', height: '42px', objectFit: 'contain' }}
                  />
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, marginTop: '4px', color: isExcluded ? '#f87171' : 'var(--text-primary)' }}>
                    {p.name}
                  </div>
                  <span style={{ fontSize: '0.65rem', color: isExcluded ? '#ef4444' : 'var(--text-muted)' }}>
                    {isExcluded ? 'คัดออก' : 'สุ่มได้'}
                  </span>
                </div>
              );
            })}
            {filteredPerks.length === 0 && (
              <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)', fontSize: '0.84rem' }}>
                ไม่พบเปิร์คที่ตรงกับ "{dbdSearchQuery}"
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ── TAB 3: หน้าตา & เสียง ──
  if (activeCategory === 'design') {
    const displayToggleKeys = [
      'showUserPill',
      'showPerkName',
      'showCharacterName',
      'showDiamondBg'
    ];

    return (
      <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="setting-card">
          <h4 className="setting-card-title">การแสดงผลและเสียงหลัก</h4>
          <p className="setting-card-desc">ปรับขนาดไอคอนเปิร์คและระดับเสียงเอฟเฟกต์</p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '0.85rem' }}>
            {renderToggle('enableVisualOverlay')}
            {renderSlider('iconScale', ' px')}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Volume2 size={15} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
              <div style={{ flex: 1 }}>{renderSlider('soundVolume', '%')}</div>
            </div>
          </div>
        </div>

        <div className="setting-card">
          <h4 className="setting-card-title">องค์ประกอบบนหน้าจอ</h4>
          <p className="setting-card-desc">เปิดหรือปิดรายละเอียดแต่ละส่วนที่แสดงบน Overlay</p>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '0.6rem',
            marginTop: '0.85rem'
          }}>
            {displayToggleKeys.map(renderToggle)}
          </div>
        </div>
      </div>
    );
  }

  return null;
}
