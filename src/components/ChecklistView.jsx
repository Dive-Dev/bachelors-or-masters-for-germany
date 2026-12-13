import React, { useState } from 'react';
import { CheckCircle2, Circle, Plus, Trash2, FileCheck2 } from 'lucide-react';

export default function ChecklistView({ checklist, onToggle, onUpdateNote, onAddDoc, onDeleteDoc }) {
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Academic');

  const categories = ['All', ...new Set(checklist.map((c) => c.category))];
  const doneCount = checklist.filter((c) => c.done).length;
  const pct = Math.round((doneCount / Math.max(checklist.length, 1)) * 100);

  const visible = checklist.filter(
    (item) => categoryFilter === 'All' || item.category === categoryFilter
  );

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddDoc({
      id: `doc-${Date.now()}`,
      category: newCategory,
      title: newTitle.trim(),
      required: false,
      done: false,
      note: '',
    });
    setNewTitle('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      {/* Progress Header */}
      <div className="card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '10px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <FileCheck2 size={20} color="#059669" />
            <div>
              <h3 style={{ fontSize: '1rem' }}>Document Preparation Progress</h3>
              <p style={{ fontSize: '0.82rem', color: '#64748b' }}>
                {doneCount} of {checklist.length} documents ready for Winter 2027/28 applications & visa
              </p>
            </div>
          </div>
          <span style={{ fontSize: '1.35rem', fontWeight: 800, color: '#059669' }}>{pct}%</span>
        </div>
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${pct}%`, background: pct === 100 ? '#059669' : '#2563eb' }}
          />
        </div>
      </div>

      {/* Category Filter + Add Custom Doc */}
      <div
        className="card"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
        }}
      >
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {categories.map((cat) => (
            <button
              key={cat}
              className={`tab-btn ${categoryFilter === cat ? 'active' : ''}`}
              style={{ padding: '6px 12px', fontSize: '0.8rem' }}
              onClick={() => setCategoryFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <form onSubmit={handleAdd} style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <input
            className="input"
            style={{ width: '220px' }}
            placeholder="Add custom document..."
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
          />
          <select
            className="select"
            style={{ width: '165px' }}
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
          >
            <option value="Academic">Academic</option>
            <option value="Language & Tests">Language & Tests</option>
            <option value="Application Package">Application Package</option>
            <option value="Verification & Legal">Verification & Legal</option>
            <option value="Finance & Visa">Finance & Visa</option>
          </select>
          <button type="submit" className="btn btn-primary btn-sm">
            <Plus size={14} /> Add
          </button>
        </form>
      </div>

      {/* Checklist Items */}
      <div className="card" style={{ padding: '8px 18px' }}>
        {visible.map((item) => (
          <div
            key={item.id}
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '12px',
              padding: '14px 0',
              borderBottom: '1px solid #e2e8f0',
            }}
          >
            <button
              onClick={() => onToggle(item.id)}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                paddingTop: '2px',
                flexShrink: 0,
              }}
            >
              {item.done ? (
                <CheckCircle2 size={21} color="#059669" />
              ) : (
                <Circle size={21} color="#94a3b8" />
              )}
            </button>

            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <span
                  style={{
                    fontWeight: 600,
                    fontSize: '0.91rem',
                    textDecoration: item.done ? 'line-through' : 'none',
                    color: item.done ? '#64748b' : '#0f172a',
                  }}
                >
                  {item.title}
                </span>
                <span className="badge badge-slate">{item.category}</span>
                {item.required && <span className="badge badge-blue">Essential</span>}
              </div>

              <input
                className="input"
                style={{
                  marginTop: '7px',
                  padding: '5px 9px',
                  fontSize: '0.8rem',
                  background: '#f8fafc',
                }}
                placeholder="Add personal note (e.g., notarized on 12 Jan, PDF saved)..."
                value={item.note || ''}
                onChange={(e) => onUpdateNote(item.id, e.target.value)}
              />
            </div>

            {!item.required && (
              <button
                className="btn btn-danger-soft btn-sm"
                onClick={() => onDeleteDoc(item.id)}
                title="Remove item"
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
