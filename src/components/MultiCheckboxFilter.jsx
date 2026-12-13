import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check, Search } from 'lucide-react';

export default function MultiCheckboxFilter({
  label,
  options, // [{ value: string, count: number }]
  selected, // string[]
  onChange,
  searchable = false,
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const wrapRef = useRef(null);

  useEffect(() => {
    const onDocClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const toggle = (val) => {
    if (selected.includes(val)) {
      onChange(selected.filter((x) => x !== val));
    } else {
      onChange([...selected, val]);
    }
  };

  const visibleOptions = searchable && search.trim()
    ? options.filter((o) => o.value.toLowerCase().includes(search.trim().toLowerCase()))
    : options;

  return (
    <div ref={wrapRef} style={{ position: 'relative' }}>
      <button
        type="button"
        className="select"
        onClick={() => setOpen((o) => !o)}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          textAlign: 'left',
          cursor: 'pointer',
          background: selected.length > 0 ? '#eff6ff' : '#ffffff',
          borderColor: selected.length > 0 ? '#2563eb' : 'var(--border-color)',
          fontWeight: selected.length > 0 ? 600 : 400,
        }}
      >
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {selected.length === 0
            ? label
            : selected.length === 1
            ? `${label}: ${selected[0]}`
            : `${label} (${selected.length} selected)`}
        </span>
        <ChevronDown size={15} color="#64748b" style={{ flexShrink: 0 }} />
      </button>

      {open && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 6px)',
            left: 0,
            right: 0,
            minWidth: '240px',
            background: '#ffffff',
            border: '1px solid #cbd5e1',
            borderRadius: '10px',
            boxShadow: '0 12px 30px rgba(15, 23, 42, 0.14)',
            zIndex: 50,
            padding: '10px',
          }}
        >
          {searchable && (
            <div style={{ position: 'relative', marginBottom: '8px' }}>
              <Search
                size={14}
                color="#64748b"
                style={{ position: 'absolute', left: '9px', top: '10px' }}
              />
              <input
                className="input"
                style={{ padding: '6px 8px 6px 28px', fontSize: '0.8rem' }}
                placeholder={`Filter ${label.toLowerCase()}...`}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          )}

          {selected.length > 0 && (
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '6px' }}>
              <button
                type="button"
                onClick={() => onChange([])}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#2563eb',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Clear {label}
              </button>
            </div>
          )}

          <div
            style={{
              maxHeight: '230px',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
            }}
          >
            {visibleOptions.length === 0 ? (
              <div style={{ fontSize: '0.78rem', color: '#94a3b8', padding: '8px', textAlign: 'center' }}>
                No matches
              </div>
            ) : (
              visibleOptions.map((opt) => {
                const checked = selected.includes(opt.value);
                return (
                  <label
                    key={opt.value}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '8px',
                      padding: '6px 8px',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      background: checked ? '#eff6ff' : 'transparent',
                      fontSize: '0.81rem',
                      color: '#0f172a',
                    }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggle(opt.value)}
                        style={{ display: 'none' }}
                      />
                      <span
                        style={{
                          width: '16px',
                          height: '16px',
                          borderRadius: '4px',
                          border: checked ? '1px solid #2563eb' : '1px solid #cbd5e1',
                          background: checked ? '#2563eb' : '#ffffff',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {checked && <Check size={11} color="#ffffff" strokeWidth={3} />}
                      </span>
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {opt.value}
                      </span>
                    </span>
                    <span style={{ fontSize: '0.73rem', color: '#64748b', flexShrink: 0 }}>
                      {opt.count}
                    </span>
                  </label>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
