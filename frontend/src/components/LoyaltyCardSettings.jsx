import React, { useState } from 'react';
import {
  Ticket,
  Play,
  Volume2,
  ChevronDown,
  ChevronRight,
  Sliders,
  Users,
  Search,
  X
} from 'lucide-react';

export default function LoyaltyCardSettings({
  activeCategory,
  schema,
  fieldData,
  handleFieldChange,
  handleTriggerPreview,
  handleTestSound,
  loyaltyUserSummary
}) {
  const [showAdvancedDesign, setShowAdvancedDesign] = useState(false);
  const [memberSearch, setMemberSearch] = useState('');

  const s = schema || {};
  const stampTotal = Number(fieldData.stampTotal ?? s.stampTotal?.value ?? 10);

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

  const renderNumber = (key, min = 0, max = 1000) => {
    const field = s[key];
    if (!field) return null;
    return (
      <div key={key} style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
        <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
          {field.label}
        </label>
        <input
          type="number"
          min={min}
          max={max}
          value={fieldData[key] ?? field.value ?? 0}
          onChange={e => handleFieldChange(key, Number(e.target.value))}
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
    const val = fieldData[key] || field.value || '#8e90f6';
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

  const renderSelect = (key) => {
    const field = s[key];
    if (!field) return null;
    const options = field.options || {};
    return (
      <div key={key} style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
        <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
          {field.label}
        </label>
        <select
          value={fieldData[key] ?? field.value ?? ''}
          onChange={e => handleFieldChange(key, e.target.value)}
          style={{
            background: 'var(--surface-input)',
            border: '1px solid var(--border-primary)',
            padding: '0.6rem 0.85rem',
            borderRadius: 'var(--radius-md)',
            fontSize: '0.86rem',
            color: 'var(--text-primary)'
          }}
        >
          {Object.entries(options).map(([val, label]) => (
            <option key={val} value={val}>{label}</option>
          ))}
        </select>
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

  // ── TAB 1: กติกา & Twitch ──
  if (activeCategory === 'quick') {
    return (
      <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {/* 1. Channel Points & Chat Check-in */}
        <div className="setting-card">
          <h4 className="setting-card-title">ช่องทางการเช็คอิน (Twitch)</h4>
          <p className="setting-card-desc">เปิดรับเช็คอินผ่านแต้มช่อง Twitch และ/หรือคำสั่งในแชท</p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', marginTop: '0.85rem' }}>
            {renderToggle('triggerChannelPoints')}
            {Boolean(fieldData.triggerChannelPoints) && renderText('rewardName', 'เช่น Check-in')}

            {renderToggle('enableChatCmd')}
            {Boolean(fieldData.enableChatCmd) && renderText('chatCmdPrefix', '!loyalty', true)}

            {renderToggle('enableChatMsg')}
            {Boolean(fieldData.enableChatMsg) && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                {renderText('chatMsgTemplate', '{user} checked in {count} times!')}
                <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                  ตัวแปรที่ใช้ได้: <code>{'{user}'}</code> ชื่อคนดู · <code>{'{count}'}</code> จำนวนครั้งที่เช็คอิน
                </span>
              </div>
            )}
          </div>
        </div>

        {/* 2. Stamp Rules */}
        <div className="setting-card">
          <h4 className="setting-card-title">กติกาการสะสมแต้ม</h4>
          <p className="setting-card-desc">กำหนดจำนวนช่องปั๊มต่อ 1 การ์ด และเวลาแสดงผลบนหน้าจอ</p>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1rem',
            marginTop: '0.85rem'
          }}>
            {renderSlider('stampTotal', ' แต้ม')}
            {renderSlider('displayDuration', ' วินาที')}
          </div>
        </div>

        {/* 3. Test Check-in */}
        <div className="setting-card">
          <div className="setting-card-header" style={{ flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <h4 className="setting-card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Ticket size={16} />
                <span>ทดสอบการเช็คอิน</span>
              </h4>
              <p className="setting-card-desc">กดปุ่มเพื่อจำลองคนดูเช็คอินขึ้นบน Live Preview และ OBS ทันที</p>
            </div>
            <button
              type="button"
              className="btn-island accent"
              onClick={() => handleTriggerPreview()}
              style={{ padding: '0.5rem 1rem', fontSize: '0.84rem' }}
            >
              <Play size={14} />
              <span>ทดสอบเช็คอิน</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── TAB 2: ธีม & ตราปั๊ม ──
  if (activeCategory === 'design') {
    const colorPresets = s.colorPreset?.options || {
      lavender: 'Pastel Lavender',
      sakura: 'Sakura Pink',
      matcha: 'Matcha Latte',
      milktea: 'Milk Tea Caramel',
      ocean: 'Ocean Sky Blue',
      midnight: 'Midnight Dark Mode',
      custom: 'กำหนดสีเอง'
    };
    const currentPreset = fieldData.colorPreset || s.colorPreset?.value || 'lavender';
    const currentStampPreset = fieldData.stampShapePreset || s.stampShapePreset?.value || 'paw';
    const posOptions = s.cardPosition?.options || {};
    const animOptions = s.animStyle?.options || {};

    return (
      <div className="animate-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {/* 1. Theme Colors */}
        <div className="setting-card">
          <h4 className="setting-card-title">{s.colorPreset?.label || 'โทนสีสำเร็จรูป'}</h4>
          <p className="setting-card-desc">เลือกโทนสีการ์ดสะสมแต้ม หรือเลือก "กำหนดสีเอง" เพื่อปรับละเอียด</p>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(145px, 1fr))',
            gap: '0.55rem',
            marginTop: '0.85rem'
          }}>
            {Object.entries(colorPresets).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => handleFieldChange('colorPreset', val)}
                className={`btn-island ${currentPreset === val ? 'accent' : ''}`}
                style={{ justifyContent: 'center', padding: '0.55rem 0.7rem', fontSize: '0.78rem', fontWeight: 700 }}
              >
                {label}
              </button>
            ))}
          </div>

          {currentPreset === 'custom' && (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.7rem',
              marginTop: '1rem',
              paddingTop: '0.9rem',
              borderTop: '1px solid var(--border-subtle)'
            }}>
              {renderColor('accentColor')}
              {renderColor('bgColor')}
              {renderColor('stackColor')}
              {renderColor('borderColor')}
              {renderColor('textColor')}
              {renderColor('avatarGlowColor')}
            </div>
          )}
        </div>

        {/* 2. Icons & Stamps */}
        <div className="setting-card">
          <h4 className="setting-card-title">ไอคอน & ลวดลายตราปั๊ม</h4>
          <p className="setting-card-desc">เลือกไอคอนหัวเรื่องและลายตราปั๊มเมื่อคนดูเช็คอิน</p>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '0.85rem',
            marginTop: '0.85rem'
          }}>
            {renderSelect('cardIcon')}
            {renderSelect('stampShapePreset')}
          </div>

          {currentStampPreset === 'custom' && (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '0.85rem',
              marginTop: '0.85rem',
              paddingTop: '0.85rem',
              borderTop: '1px solid var(--border-subtle)'
            }}>
              {renderText('stampImage', 'วางลิงก์รูปตราปั๊ม PNG/GIF...')}
              {renderText('rubberStampImage', 'วางลิงก์รูปรอยประทับ PNG/GIF...')}
            </div>
          )}
        </div>

        {/* 3. Position, Scale & Audio */}
        <div className="setting-card">
          <div className="setting-card-header" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <h4 className="setting-card-title">ตำแหน่ง ขนาด & เสียง</h4>
              <p className="setting-card-desc">กำหนดจุดแสดงผล แอนิเมชัน และเสียงเอฟเฟกต์</p>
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

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem', marginTop: '0.85rem' }}>
            {renderToggle('enableVisualOverlay')}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '0.85rem' }}>
              <div>
                <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                  {s.cardPosition?.label || 'ตำแหน่งแสดงผล'}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.4rem' }}>
                  {Object.entries(posOptions).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => handleFieldChange('cardPosition', val)}
                      className={`btn-island ${(fieldData.cardPosition || 'bottom-left') === val ? 'accent' : ''}`}
                      style={{ justifyContent: 'center', padding: '0.45rem 0.5rem', fontSize: '0.76rem', fontWeight: 700 }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
                  {s.animStyle?.label || 'รูปแบบแอนิเมชัน'}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  {Object.entries(animOptions).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => handleFieldChange('animStyle', val)}
                      className={`btn-island ${(fieldData.animStyle || 'slide') === val ? 'accent' : ''}`}
                      style={{ justifyContent: 'center', padding: '0.42rem 0.6rem', fontSize: '0.76rem', fontWeight: 700 }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {renderSlider('overlayScale', '%')}

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Volume2 size={15} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
              <div style={{ flex: 1 }}>{renderSlider('soundVolume', '%')}</div>
            </div>
            {renderText('soundUrl', 'วางลิงก์ไฟล์เสียง MP3/WAV กำหนดเอง (ไม่บังคับ)')}
          </div>
        </div>

        {/* 4. Collapsible Advanced Customization */}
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
                <span>ปรับแต่งขั้นสูง (ข้อความบนการ์ด · ฟอนต์ · ขนาด/ขอบละเอียด)</span>
              </h4>
              <p className="setting-card-desc" style={{ marginTop: '0.2rem' }}>
                {showAdvancedDesign ? 'คลิกเพื่อซ่อนการตั้งค่าขั้นสูง' : 'คลิกเพื่อกางออกหากต้องการแก้ข้อความ ฟอนต์ หรือทรงกรอบละเอียด'}
              </p>
            </div>
            {showAdvancedDesign ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
          </button>

          {showAdvancedDesign && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem', marginTop: '1.1rem', paddingTop: '1rem', borderTop: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.85rem' }}>
                {renderText('cardTitle', 'Loyalty Card')}
                {renderSelect('fontFamily')}
                {renderText('notebookTabText', 'NOTES')}
                {renderText('checkinText', 'เช็คอินแล้ว:')}
              </div>

              {renderToggle('showRemainingNote')}
              {Boolean(fieldData.showRemainingNote) && renderText('remainingTemplate', 'ขาดอีก {remaining} แต้มจะครบการ์ดสะสม!')}

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '0.85rem' }}>
                {renderSelect('avatarShape')}
                {renderSelect('stampShape')}
                {renderNumber('cardWidth', 280, 700)}
                {renderNumber('cardOffset', 0, 150)}
              </div>

              {renderSlider('cardCornerRadius', ' px')}
              {renderToggle('showSpirals')}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── TAB 3: ยอดสะสมคนดู ──
  if (activeCategory === 'content') {
    const list = Array.isArray(loyaltyUserSummary) ? loyaltyUserSummary : [];
    const filtered = list.filter(u =>
      !memberSearch.trim() || String(u.username || '').toLowerCase().includes(memberSearch.toLowerCase().trim())
    );

    return (
      <div className="animate-fade-up">
        <div className="setting-card">
          <div className="setting-card-header" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <h4 className="setting-card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Users size={16} />
                <span>ยอดเช็คอินสะสมรายบุคคล ({list.length} คน)</span>
              </h4>
              <p className="setting-card-desc">สรุปจำนวนแต้มสะสมของคนดูในช่อง (ครบการ์ดที่ {stampTotal} แต้ม)</p>
            </div>
          </div>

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
              placeholder="ค้นหาชื่อคนดู (@username)..."
              value={memberSearch}
              onChange={e => setMemberSearch(e.target.value)}
              style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', fontSize: '0.84rem', color: 'var(--text-primary)' }}
            />
            {memberSearch && (
              <button
                type="button"
                onClick={() => setMemberSearch('')}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 0, display: 'flex' }}
              >
                <X size={13} />
              </button>
            )}
          </div>

          {filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-muted)', fontSize: '0.84rem' }}>
              {list.length === 0 ? 'ยังไม่มีข้อมูลการเช็คอินในขณะนี้' : `ไม่พบชื่อ "${memberSearch}"`}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.85rem', maxHeight: '420px', overflowY: 'auto' }}>
              {filtered.map((u, idx) => {
                const modCount = stampTotal > 0 ? (u.count % stampTotal || (u.count > 0 ? stampTotal : 0)) : u.count;
                return (
                  <div
                    key={u.username || idx}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.75rem',
                      padding: '0.6rem 0.85rem',
                      background: 'var(--surface-2)',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-sm)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', minWidth: 0 }}>
                      <span style={{ fontSize: '0.76rem', fontWeight: 800, color: 'var(--text-muted)', width: '24px' }}>
                        #{idx + 1}
                      </span>
                      <span style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        @{u.username}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
                      <span style={{
                        fontSize: '0.76rem',
                        fontWeight: 700,
                        color: 'var(--accent-color)',
                        background: 'rgba(139, 92, 246, 0.14)',
                        padding: '0.2rem 0.6rem',
                        borderRadius: '9999px'
                      }}>
                        รวม {u.count} ครั้ง ({modCount}/{stampTotal})
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  return null;
}
