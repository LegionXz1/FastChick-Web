import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  Sparkles,
  Volume2,
  Play
} from 'lucide-react';

const PALETTE = ['#C83E4D', '#364F6B', '#B8922E', '#2B7A78', '#D97736', '#3F7D58', '#7A4988', '#475569'];

const WHEEL_PRESETS = {
  challenge: {
    label: 'บทลงโทษสายฮา',
    items: [
      { label: 'เล่นตามใจแชท 1 ตา', color: '#C83E4D', weight: 1 },
      { label: 'ห้ามพูด 2 นาที', color: '#364F6B', weight: 1 },
      { label: 'แจก VIP / Mod ชั่วคราว', color: '#B8922E', weight: 1 },
      { label: 'เปลี่ยนเสียงพูด 1 ตา', color: '#2B7A78', weight: 1 },
      { label: 'ดื่มน้ำ 1 แก้วใหญ่', color: '#D97736', weight: 1 },
      { label: 'รอดตัวไป! (ฟรี)', color: '#3F7D58', weight: 1 }
    ]
  },
  games: {
    label: 'สุ่มเกมที่จะเล่น',
    items: [
      { label: 'Dead by Daylight', color: '#C83E4D', weight: 1 },
      { label: 'Valorant', color: '#D97736', weight: 1 },
      { label: 'Minecraft', color: '#3F7D58', weight: 1 },
      { label: 'Just Chatting', color: '#364F6B', weight: 1 },
      { label: 'เกมสยองขวัญ', color: '#7A4988', weight: 1 }
    ]
  },
  yesno: {
    label: 'ใช่ / ไม่ใช่',
    items: [
      { label: 'จัดไปเลย! (YES)', color: '#2B7A78', weight: 1 },
      { label: 'ไม่เอาดีกว่า (NO)', color: '#C83E4D', weight: 1 },
      { label: 'จัดไปเลย! (YES)', color: '#3F7D58', weight: 1 },
      { label: 'ไม่เอาดีกว่า (NO)', color: '#992F3B', weight: 1 }
    ]
  }
};

export default function CustomWheelSettings({
  activeCategory,
  schema,
  fieldData,
  handleFieldChange,
  handleTestSound
}) {
  const [newLabel, setNewLabel] = useState('');
  const s = schema || {};

  const rawItems = fieldData.wheelItems;
  const items = Array.isArray(rawItems)
    ? rawItems
    : (Array.isArray(s.wheelItems?.value) ? s.wheelItems.value : WHEEL_PRESETS.challenge.items);

  const totalWeight = items.reduce((sum, it) => sum + Math.max(1, Number(it.weight) || 1), 0) || 1;

  const updateItems = (next) => {
    handleFieldChange('wheelItems', next);
  };

  const handleAddItem = (e) => {
    if (e) e.preventDefault();
    const text = newLabel.trim();
    if (!text) return;
    const nextColor = PALETTE[items.length % PALETTE.length];
    updateItems([...items, { label: text, color: nextColor, weight: 1 }]);
    setNewLabel('');
  };

  const handleItemChange = (idx, key, val) => {
    const next = items.map((it, i) => (i === idx ? { ...it, [key]: val } : it));
    updateItems(next);
  };

  const handleDeleteItem = (idx) => {
    if (items.length <= 2) return;
    updateItems(items.filter((_, i) => i !== idx));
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

  const renderColor = (key) => {
    const field = s[key];
    if (!field) return null;
    const val = fieldData[key] || field.value || '#f59e0b';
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

  // ── TAB 1: รายการในวงล้อ ──
  if (activeCategory === 'quick') {
    return (
      <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="setting-card">
          <div className="setting-card-header" style={{ flexWrap: 'wrap', gap: '0.6rem' }}>
            <div>
              <h4 className="setting-card-title">ตัวเลือกในวงล้อ ({items.length} ช่อง)</h4>
              <p className="setting-card-desc">เพิ่ม แก้ไขสี หรือปรับน้ำหนัก (Weight) เพื่อกำหนดโอกาสออกของแต่ละช่อง</p>
            </div>
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              {Object.entries(WHEEL_PRESETS).map(([key, preset]) => (
                <button
                  key={key}
                  type="button"
                  className="btn-island"
                  onClick={() => updateItems(preset.items)}
                  style={{ padding: '0.35rem 0.65rem', fontSize: '0.74rem' }}
                  title={`โหลดชุดตัวอย่าง: ${preset.label}`}
                >
                  <Sparkles size={12} />
                  <span>{preset.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Add new option */}
          <form onSubmit={handleAddItem} style={{ display: 'flex', gap: '0.5rem', marginTop: '0.85rem' }}>
            <input
              type="text"
              value={newLabel}
              onChange={e => setNewLabel(e.target.value)}
              placeholder="พิมพ์ตัวเลือกใหม่ เช่น เล่นมือเดียว 1 ตา..."
              style={{
                flex: 1,
                background: 'var(--surface-input)',
                border: '1px solid var(--border-primary)',
                padding: '0.58rem 0.85rem',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.86rem',
                color: 'var(--text-primary)'
              }}
            />
            <button
              type="submit"
              disabled={!newLabel.trim()}
              className="btn-island accent"
              style={{ padding: '0.58rem 1rem', fontSize: '0.84rem' }}
            >
              <Plus size={15} />
              <span>เพิ่มช่อง</span>
            </button>
          </form>

          {/* Items list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.9rem', maxHeight: '420px', overflowY: 'auto' }}>
            {items.map((item, idx) => {
              const w = Math.max(1, Number(item.weight) || 1);
              const pct = Math.round((w / totalWeight) * 100);
              return (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.55rem',
                    padding: '0.5rem 0.65rem',
                    background: 'var(--surface-2)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-sm)'
                  }}
                >
                  <input
                    type="color"
                    value={item.color || PALETTE[idx % PALETTE.length]}
                    onChange={e => handleItemChange(idx, 'color', e.target.value)}
                    title="เปลี่ยนสีช่องนี้"
                    style={{
                      width: '28px',
                      height: '28px',
                      padding: 0,
                      border: 'none',
                      borderRadius: '6px',
                      background: 'transparent',
                      cursor: 'pointer',
                      flexShrink: 0
                    }}
                  />
                  <input
                    type="text"
                    value={item.label}
                    onChange={e => handleItemChange(idx, 'label', e.target.value)}
                    style={{
                      flex: 1,
                      minWidth: '120px',
                      background: 'var(--surface-input)',
                      border: '1px solid var(--border-primary)',
                      padding: '0.42rem 0.65rem',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '0.84rem',
                      color: 'var(--text-primary)'
                    }}
                  />
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexShrink: 0 }} title="น้ำหนักความน่าจะเป็น (ยิ่งเยอะยิ่งออกบ่อย)">
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>×</span>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={w}
                      onChange={e => handleItemChange(idx, 'weight', Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
                      style={{
                        width: '48px',
                        textAlign: 'center',
                        background: 'var(--surface-input)',
                        border: '1px solid var(--border-primary)',
                        padding: '0.38rem 0.25rem',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '0.8rem',
                        color: 'var(--text-primary)'
                      }}
                    />
                    <span style={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      color: 'var(--accent-color)',
                      minWidth: '34px',
                      textAlign: 'right'
                    }}>
                      {pct}%
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={items.length <= 2}
                    onClick={() => handleDeleteItem(idx)}
                    title={items.length <= 2 ? 'ต้องมีอย่างน้อย 2 ช่อง' : 'ลบช่องนี้'}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: items.length <= 2 ? 'var(--text-muted)' : '#f87171',
                      opacity: items.length <= 2 ? 0.35 : 1,
                      cursor: items.length <= 2 ? 'not-allowed' : 'pointer',
                      padding: '4px',
                      display: 'flex'
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // ── TAB 2: ตั้งค่า & Twitch ──
  if (activeCategory === 'content') {
    return (
      <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="setting-card">
          <h4 className="setting-card-title">เชื่อมต่อแต้มช่อง Twitch & แชท</h4>
          <p className="setting-card-desc">ตั้งชื่อรางวัล Channel Points สำหรับให้คนดูหมุนวงล้อ</p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', marginTop: '0.85rem' }}>
            {renderText('rewardName', 'เช่น หมุนวงล้อ')}
            {renderToggle('enableChat')}
            {Boolean(fieldData.enableChat) && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                {renderText('chatTemplate', '[Wheel] @{username} หมุนวงล้อได้: {result}!')}
                <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                  ตัวแปรที่ใช้ได้: <code>{'{username}'}</code> ชื่อคนแลก · <code>{'{result}'}</code> ผลลัพธ์ที่ได้
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="setting-card">
          <h4 className="setting-card-title">จังหวะการหมุน</h4>
          <p className="setting-card-desc">กำหนดระยะเวลาหมุนวงล้อและเวลาแสดงผลลัพธ์ค้างบนจอ</p>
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
      </div>
    );
  }

  // ── TAB 3: หน้าตา & เสียง ──
  if (activeCategory === 'design') {
    return (
      <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="setting-card">
          <h4 className="setting-card-title">หัวเรื่อง ขนาด & โทนสี</h4>
          <p className="setting-card-desc">ปรับชื่อหัวเรื่องด้านบน ขนาดวงล้อ และสีขอบ/เข็มชี้</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem', marginTop: '0.85rem' }}>
            {renderText('wheelTitle', 'วงล้อสุ่มชาเลนจ์')}
            {renderSlider('wheelSize', ' px')}
            {renderColor('accentColor')}
          </div>
        </div>

        <div className="setting-card">
          <h4 className="setting-card-title">องค์ประกอบและเอฟเฟกต์</h4>
          <p className="setting-card-desc">เปิดหรือปิดรายละเอียดบนจอและปรับเสียง</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginTop: '0.85rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.6rem' }}>
              {renderToggle('showRequester')}
              {renderToggle('showConfetti')}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', paddingTop: '0.5rem', borderTop: '1px solid var(--border-subtle)' }}>
              <Volume2 size={15} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
              <div style={{ flex: 1 }}>{renderSlider('soundVolume', '%')}</div>
              <button
                type="button"
                className="btn-island"
                onClick={handleTestSound}
                style={{ padding: '0.38rem 0.75rem', fontSize: '0.76rem' }}
              >
                <Play size={12} />
                <span>ทดสอบเสียง</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
