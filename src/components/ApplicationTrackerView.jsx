import React, { useState } from 'react';
import { Plus, Trash2, ExternalLink, Edit3, X } from 'lucide-react';

const STATUSES = [
  'Shortlisted',
  'Preparing Docs',
  'VPD/Review',
  'Submitted',
  'Admitted',
  'Waitlisted',
  'Rejected',
];

const PRIORITIES = ['Reach', 'Target', 'Safe'];

const INTAKES = ['Winter 2027/28', 'Summer 2028'];

const EMPTY_FORM = {
  university: '',
  program: '',
  city: '',
  intake: 'Winter 2027/28',
  channel: 'Direct Portal',
  deadline: '2027-05-31',
  status: 'Shortlisted',
  priority: 'Target',
  tuition: '€0 (Public)',
  portalUrl: '',
  notes: '',
};

export default function ApplicationTrackerView({
  applications,
  onAdd,
  onUpdate,
  onDelete,
}) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [intakeFilter, setIntakeFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const openNew = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (app) => {
    setEditingId(app.id);
    setForm({ ...app });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.university.trim() || !form.program.trim()) return;
    if (editingId) {
      onUpdate(editingId, form);
    } else {
      onAdd({ ...form, id: `app-${Date.now()}` });
    }
    setModalOpen(false);
  };

  const filtered = applications
    .filter((a) => statusFilter === 'All' || a.status === statusFilter)
    .filter((a) => intakeFilter === 'All' || (a.intake || 'Winter 2027/28') === intakeFilter)
    .sort((a, b) => (a.deadline || '9999').localeCompare(b.deadline || '9999'));

  const getStatusBadge = (status) => {
    if (status === 'Admitted') return 'badge-green';
    if (status === 'Submitted' || status === 'VPD/Review') return 'badge-blue';
    if (status === 'Rejected') return 'badge-red';
    if (status === 'Preparing Docs' || status === 'Waitlisted') return 'badge-amber';
    return 'badge-slate';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      {/* Top Action Bar */}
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
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: '0.84rem', fontWeight: 600, color: '#475569' }}>
              Intake:
            </span>
            {['All', ...INTAKES].map((ink) => (
              <button
                key={ink}
                className={`tab-btn ${intakeFilter === ink ? 'active' : ''}`}
                style={{ padding: '5px 11px', fontSize: '0.78rem' }}
                onClick={() => setIntakeFilter(ink)}
              >
                {ink === 'All' ? 'All Intakes' : ink}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: '0.84rem', fontWeight: 600, color: '#475569' }}>
              Status:
            </span>
            {['All', ...STATUSES].map((st) => (
              <button
                key={st}
                className={`tab-btn ${statusFilter === st ? 'active' : ''}`}
                style={{ padding: '5px 11px', fontSize: '0.78rem' }}
                onClick={() => setStatusFilter(st)}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <button className="btn btn-primary" onClick={openNew}>
          <Plus size={16} /> Add University
        </button>
      </div>

      {/* Applications Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>University & Program</th>
                <th>Intake</th>
                <th>Channel</th>
                <th>Deadline</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Tuition</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '36px', color: '#64748b' }}>
                    No applications tracked yet. Add one manually or from the <strong>Course Finder</strong>!
                  </td>
                </tr>
              ) : (
                filtered.map((app) => (
                  <tr key={app.id}>
                    <td>
                      <div style={{ fontWeight: 700, color: '#0f172a' }}>{app.university}</div>
                      <div style={{ fontSize: '0.82rem', color: '#475569' }}>{app.program}</div>
                      {app.city && (
                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{app.city}</div>
                      )}
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          (app.intake || 'Winter 2027/28') === 'Summer 2028'
                            ? 'badge-amber'
                            : 'badge-blue'
                        }`}
                      >
                        {app.intake || 'Winter 2027/28'}
                      </span>
                    </td>
                    <td>
                      <span className="badge badge-slate">{app.channel}</span>
                    </td>
                    <td style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{app.deadline || 'TBD'}</td>
                    <td>
                      <span
                        className={`badge ${
                          app.priority === 'Reach'
                            ? 'badge-amber'
                            : app.priority === 'Safe'
                            ? 'badge-green'
                            : 'badge-blue'
                        }`}
                      >
                        {app.priority}
                      </span>
                    </td>
                    <td>
                      <select
                        className="select"
                        style={{ width: '142px', padding: '5px 8px', fontSize: '0.8rem' }}
                        value={app.status}
                        onChange={(e) => onUpdate(app.id, { status: e.target.value })}
                      >
                        {STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                      <div style={{ marginTop: '4px' }}>
                        <span className={`badge ${getStatusBadge(app.status)}`}>{app.status}</span>
                      </div>
                    </td>
                    <td style={{ fontSize: '0.82rem' }}>{app.tuition}</td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <div style={{ display: 'inline-flex', gap: '6px' }}>
                        {app.portalUrl && (
                          <a
                            href={app.portalUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="btn btn-secondary btn-sm"
                            title="Open Portal"
                          >
                            <ExternalLink size={14} />
                          </a>
                        )}
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => openEdit(app)}
                          title="Edit"
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          className="btn btn-danger-soft btn-sm"
                          onClick={() => onDelete(app.id)}
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="card-header">
              <h3>{editingId ? 'Edit Application' : 'Add Target University'}</h3>
              <button className="btn btn-secondary btn-sm" onClick={() => setModalOpen(false)}>
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSave}>
              <div className="grid-2" style={{ gap: '12px' }}>
                <div className="field">
                  <label>University *</label>
                  <input
                    required
                    className="input"
                    value={form.university}
                    onChange={(e) => setForm({ ...form, university: e.target.value })}
                    placeholder="e.g. TU Berlin"
                  />
                </div>
                <div className="field">
                  <label>City</label>
                  <input
                    className="input"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    placeholder="e.g. Berlin"
                  />
                </div>
              </div>

              <div className="grid-2" style={{ gap: '12px' }}>
                <div className="field">
                  <label>Program Name *</label>
                  <input
                    required
                    className="input"
                    value={form.program}
                    onChange={(e) => setForm({ ...form, program: e.target.value })}
                    placeholder="e.g. M.Sc. Computer Science"
                  />
                </div>
                <div className="field">
                  <label>Target Intake</label>
                  <select
                    className="select"
                    value={form.intake || 'Winter 2027/28'}
                    onChange={(e) => {
                      const nextIntake = e.target.value;
                      setForm({
                        ...form,
                        intake: nextIntake,
                        deadline:
                          nextIntake === 'Summer 2028' && form.deadline === '2027-05-31'
                            ? '2028-01-15'
                            : nextIntake === 'Winter 2027/28' && form.deadline === '2028-01-15'
                            ? '2027-05-31'
                            : form.deadline,
                      });
                    }}
                  >
                    {INTAKES.map((ink) => (
                      <option key={ink} value={ink}>
                        {ink}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid-3" style={{ gap: '12px' }}>
                <div className="field">
                  <label>Application Channel</label>
                  <select
                    className="select"
                    value={form.channel}
                    onChange={(e) => setForm({ ...form, channel: e.target.value })}
                  >
                    <option value="Direct Portal">Direct Portal</option>
                    <option value="Uni-Assist">Uni-Assist</option>
                    <option value="VPD + Direct Portal">VPD + Direct Portal</option>
                  </select>
                </div>
                <div className="field">
                  <label>Deadline</label>
                  <input
                    type="date"
                    className="input"
                    value={form.deadline}
                    onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label>Priority</label>
                  <select
                    className="select"
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value })}
                  >
                    {PRIORITIES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid-2" style={{ gap: '12px' }}>
                <div className="field">
                  <label>Status</label>
                  <select
                    className="select"
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>Tuition</label>
                  <input
                    className="input"
                    value={form.tuition}
                    onChange={(e) => setForm({ ...form, tuition: e.target.value })}
                    placeholder="€0 (Public)"
                  />
                </div>
              </div>

              <div className="field">
                <label>Portal URL</label>
                <input
                  className="input"
                  value={form.portalUrl}
                  onChange={(e) => setForm({ ...form, portalUrl: e.target.value })}
                  placeholder="https://..."
                />
              </div>

              <div className="field">
                <label>Notes (ECTS, GRE, VPD, etc.)</label>
                <textarea
                  className="textarea"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Any specific requirements..."
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Application
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
