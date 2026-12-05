import React, { useState } from 'react';
import {
  Crosshair,
  RefreshCw,
  Loader2,
  CheckCircle2,
  X,
  Search,
  Volume2,
  Play
} from 'lucide-react';

export default function ValorantAgentSettings({
  activeCategory,
  schema,
  fieldData,
  handleFieldChange,
  agentsList,
  handleRollValorant,
  isRollingValorant,
  isAdmin,
  handleSyncValorant,
  isSyncingValorant,
  syncValSuccess,
  handleTestSound
}) {
  const [agentSearch, setAgentSearch] = useState('');

  const s = schema || {};
  const safeAgents = Array.isArray(agentsList)
    ? agentsList
    : (Array.isArray(agentsList?.agents) ? agentsList.agents : []);
  const excludedList = Array.isArray(fieldData.excludedAgents) ? fieldData.excludedAgents : [];
  const activeCount = safeAgents.filter(a => !excludedList.includes(a.name)).length;
  const allSelected = safeAgents.length > 0 && activeCount === safeAgents.length;
  const noneSelected = safeAgents.length > 0 && activeCount === 0;

  const filteredAgents = safeAgents.filter(a =>
    !agentSearch.trim() || String(a.name || '').toLowerCase().includes(agentSearch.toLowerCase().trim())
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
    return (
      <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {/* 1. Display Duration */}
        <div className="setting-card">
          <h4 className="setting-card-title">เวลาแสดงผลบนหน้าจอ</h4>
          <p className="setting-card-desc">กำหนดระยะเวลาแสดงการ์ดตัวละครค้างไว้บนจอหลังสุ่มเสร็จ</p>

          <div style={{ marginTop: '0.85rem' }}>
            {renderSlider('displayDuration', ' วินาที')}
          </div>
        </div>

        {/* 2. Twitch Integration */}
        <div className="setting-card">
          <h4 className="setting-card-title">เชื่อมต่อแต้มช่อง Twitch & แชท</h4>
          <p className="setting-card-desc">ตั้งชื่อรางวัล Channel Points ให้ตรงกับในช่อง Twitch ของคุณ</p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', marginTop: '0.85rem' }}>
            {renderText('rewardName', 'สุ่มตัวละคร Valorant')}

            {renderToggle('enableChatReply')}
            {Boolean(fieldData.enableChatReply) && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                {renderText('chatTemplate', '[Valorant] @{username} สุ่มได้ตัวละคร: {agent} ({role})!')}
                <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                  ตัวแปรที่ใช้ได้: <code>{'{username}'}</code> · <code>{'{agent}'}</code> · <code>{'{role}'}</code>
                </span>
              </div>
            )}
          </div>
        </div>

        {/* 3. Test Roll */}
        <div className="setting-card">
          <div className="setting-card-header" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <h4 className="setting-card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Crosshair size={16} />
                <span>ทดสอบการสุ่มตัวละคร</span>
              </h4>
              <p className="setting-card-desc">กดปุ่มเพื่อทดสอบสุ่มขึ้นบน Live Preview และ OBS ทันที</p>
            </div>
            <button
              type="button"
              className="btn-island accent"
              onClick={() => handleRollValorant('single')}
              disabled={isRollingValorant}
              style={{ padding: '0.5rem 1rem', fontSize: '0.84rem' }}
            >
              <Play size={14} />
              <span>ทดสอบสุ่มตัวละคร</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── TAB 2: ตัวกรองเอเจนต์ ──
  if (activeCategory === 'content') {
    return (
      <div className="animate-fade-up">
        <div className="setting-card">
          <div className="setting-card-header" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <h4 className="setting-card-title">คัดกรองตัวละคร Valorant</h4>
              <p className="setting-card-desc">
                คลิกที่ตัวละครเพื่อเปิดหรือปิดการสุ่ม (สุ่มได้ {activeCount} / {safeAgents.length} ตัว)
              </p>
            </div>
            {isAdmin && (
              <button
                type="button"
                onClick={handleSyncValorant}
                disabled={isSyncingValorant}
                className="btn-island"
                style={{ padding: '0.4rem 0.75rem', fontSize: '0.78rem' }}
                title="ดึงข้อมูลตัวละครล่าสุดจาก Valorant API (เฉพาะแอดมิน)"
              >
                {isSyncingValorant ? <Loader2 size={13} className="spin" /> : <RefreshCw size={13} />}
                <span>ซิงค์ตัวละคร</span>
              </button>
            )}
          </div>

          {syncValSuccess && (
            <div style={{ marginTop: '0.5rem', color: '#10b981', fontSize: '0.8rem', fontWeight: 600 }}>
              {syncValSuccess}
            </div>
          )}

          {/* Search + Select All / Deselect All */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.85rem' }}>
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
                placeholder="ค้นหาชื่อเอเจนต์..."
                value={agentSearch}
                onChange={e => setAgentSearch(e.target.value)}
                style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', fontSize: '0.84rem', color: 'var(--text-primary)' }}
              />
              {agentSearch && (
                <button
                  type="button"
                  onClick={() => setAgentSearch('')}
                  style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 0, display: 'flex' }}
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => handleFieldChange('excludedAgents', [])}
              disabled={safeAgents.length === 0 || allSelected}
              className="btn-island"
              style={{
                padding: '0.45rem 0.75rem',
                fontSize: '0.78rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                opacity: (safeAgents.length === 0 || allSelected) ? 0.5 : 1
              }}
            >
              <CheckCircle2 size={13} />
              <span>เลือกทั้งหมด</span>
            </button>

            <button
              type="button"
              onClick={() => handleFieldChange('excludedAgents', safeAgents.map(a => a.name))}
              disabled={safeAgents.length === 0 || noneSelected}
              className="btn-island"
              style={{
                padding: '0.45rem 0.75rem',
                fontSize: '0.78rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                borderColor: 'rgba(239, 68, 68, 0.4)',
                color: '#f87171',
                opacity: (safeAgents.length === 0 || noneSelected) ? 0.5 : 1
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
            gridTemplateColumns: 'repeat(auto-fill, minmax(126px, 1fr))',
            gap: '0.65rem',
            padding: '0.55rem',
            background: 'var(--surface-2)',
            borderRadius: 'var(--radius-md)',
            marginTop: '0.75rem'
          }}>
            {filteredAgents.map(ag => {
              const isExcluded = excludedList.includes(ag.name);
              return (
                <div
                  key={ag.uuid || ag.name}
                  onClick={() => {
                    const next = isExcluded
                      ? excludedList.filter(x => x !== ag.name)
                      : [...excludedList, ag.name];
                    handleFieldChange('excludedAgents', next);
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
                  <img src={ag.icon || ag.displayIcon} alt={ag.name} style={{ width: '48px', height: '48px', objectFit: 'contain' }} />
                  <div style={{ fontSize: '0.76rem', fontWeight: 700, color: isExcluded ? '#f87171' : 'var(--text-primary)' }}>
                    {ag.name}
                  </div>
                  <span style={{ fontSize: '0.65rem', color: isExcluded ? '#ef4444' : 'var(--text-muted)' }}>
                    {isExcluded ? 'คัดออก' : 'สุ่มได้'}
                  </span>
                </div>
              );
            })}
            {filteredAgents.length === 0 && (
              <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)', fontSize: '0.84rem' }}>
                ไม่พบเอเจนต์ที่ตรงกับ "{agentSearch}"
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ── TAB 3: หน้าตา & เสียง ──
  if (activeCategory === 'design') {
    return (
      <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="setting-card">
          <h4 className="setting-card-title">องค์ประกอบบนหน้าจอ</h4>
          <p className="setting-card-desc">เปิดหรือปิดข้อมูลที่แสดงบนการ์ดเอเจนต์</p>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '0.6rem',
            marginTop: '0.85rem'
          }}>
            {renderToggle('showRoleBadge')}
            {renderToggle('showAbilities')}
            {renderToggle('showRequester')}
          </div>
        </div>

        <div className="setting-card">
          <div className="setting-card-header" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <h4 className="setting-card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Volume2 size={16} />
                <span>เสียงเอฟเฟกต์</span>
              </h4>
              <p className="setting-card-desc">เสียงและเสียงพากย์ขณะสุ่มตัวละคร</p>
            </div>
            {Boolean(fieldData.enableSound) && (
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
            {renderToggle('enableSound')}
            {Boolean(fieldData.enableSound) && renderSlider('soundVolume', '%')}
          </div>
        </div>
      </div>
    );
  }

  return null;
}
