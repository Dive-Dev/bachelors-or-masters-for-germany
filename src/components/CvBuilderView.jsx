import React from 'react';
import { Printer, Plus, Trash2, UserCheck } from 'lucide-react';

export default function CvBuilderView({ cv, setCv }) {
  const updatePersonal = (field, val) => {
    setCv((prev) => ({
      ...prev,
      personal: { ...prev.personal, [field]: val },
    }));
  };

  const updateListItem = (key, idx, field, val) => {
    setCv((prev) => {
      const copy = [...prev[key]];
      copy[idx] = { ...copy[idx], [field]: val };
      return { ...prev, [key]: copy };
    });
  };

  const addListItem = (key, template) => {
    setCv((prev) => ({ ...prev, [key]: [...prev[key], template] }));
  };

  const removeListItem = (key, idx) => {
    setCv((prev) => ({
      ...prev,
      [key]: prev[key].filter((_, i) => i !== idx),
    }));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div
        className="card no-print"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <UserCheck size={18} color="#2563eb" />
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>
              German / Europass Academic CV Builder
            </div>
            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
              Reverse-chronological tabular format preferred by German admissions & Uni-Assist.
            </div>
          </div>
        </div>

        <button className="btn btn-primary" onClick={() => window.print()}>
          <Printer size={15} /> Print / Save as PDF
        </button>
      </div>

      <div className="split-layout">
        {/* Editor Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }} className="no-print">
          <div className="card">
            <h3 style={{ fontSize: '0.96rem', marginBottom: '12px' }}>Personal Information</h3>
            <div className="grid-2" style={{ gap: '10px' }}>
              <div className="field">
                <label>Full Name</label>
                <input
                  className="input"
                  value={cv.personal.fullName}
                  onChange={(e) => updatePersonal('fullName', e.target.value)}
                />
              </div>
              <div className="field">
                <label>Headline / Target Degree</label>
                <input
                  className="input"
                  value={cv.personal.headline}
                  onChange={(e) => updatePersonal('headline', e.target.value)}
                />
              </div>
              <div className="field">
                <label>Email</label>
                <input
                  className="input"
                  value={cv.personal.email}
                  onChange={(e) => updatePersonal('email', e.target.value)}
                />
              </div>
              <div className="field">
                <label>Phone</label>
                <input
                  className="input"
                  value={cv.personal.phone}
                  onChange={(e) => updatePersonal('phone', e.target.value)}
                />
              </div>
              <div className="field">
                <label>Location (City, Country)</label>
                <input
                  className="input"
                  value={cv.personal.location}
                  onChange={(e) => updatePersonal('location', e.target.value)}
                />
              </div>
              <div className="field">
                <label>LinkedIn / GitHub / Portfolio</label>
                <input
                  className="input"
                  value={cv.personal.links}
                  onChange={(e) => updatePersonal('links', e.target.value)}
                />
              </div>
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label>Profile Summary (2–3 concise lines)</label>
              <textarea
                className="textarea"
                style={{ minHeight: '68px' }}
                value={cv.summary}
                onChange={(e) => setCv((p) => ({ ...p, summary: e.target.value }))}
              />
            </div>
          </div>

          {/* Education */}
          <div className="card">
            <div className="card-header">
              <h3 style={{ fontSize: '0.96rem' }}>Education (Reverse Chronological)</h3>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  addListItem('education', {
                    degree: '',
                    institution: '',
                    period: '',
                    grade: '',
                    details: '',
                  })
                }
              >
                <Plus size={14} /> Add
              </button>
            </div>
            {cv.education.map((ed, idx) => (
              <div
                key={idx}
                style={{
                  padding: '12px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  marginBottom: '10px',
                }}
              >
                <div className="grid-2" style={{ gap: '8px' }}>
                  <input
                    className="input"
                    placeholder="Degree (e.g. B.Tech in Computer Science)"
                    value={ed.degree}
                    onChange={(e) => updateListItem('education', idx, 'degree', e.target.value)}
                  />
                  <input
                    className="input"
                    placeholder="University & City"
                    value={ed.institution}
                    onChange={(e) => updateListItem('education', idx, 'institution', e.target.value)}
                  />
                  <input
                    className="input"
                    placeholder="Period (e.g. Aug 2022 – May 2026)"
                    value={ed.period}
                    onChange={(e) => updateListItem('education', idx, 'period', e.target.value)}
                  />
                  <input
                    className="input"
                    placeholder="GPA / German Grade (e.g. 8.5/10 | German: 1.7)"
                    value={ed.grade}
                    onChange={(e) => updateListItem('education', idx, 'grade', e.target.value)}
                  />
                </div>
                <textarea
                  className="textarea"
                  style={{ marginTop: '8px', minHeight: '58px' }}
                  placeholder="Relevant coursework, thesis title..."
                  value={ed.details}
                  onChange={(e) => updateListItem('education', idx, 'details', e.target.value)}
                />
                {cv.education.length > 1 && (
                  <button
                    className="btn btn-danger-soft btn-sm"
                    style={{ marginTop: '6px' }}
                    onClick={() => removeListItem('education', idx)}
                  >
                    <Trash2 size={13} /> Remove
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Experience */}
          <div className="card">
            <div className="card-header">
              <h3 style={{ fontSize: '0.96rem' }}>Work & Research Experience</h3>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  addListItem('experience', {
                    role: '',
                    company: '',
                    period: '',
                    bullets: '',
                  })
                }
              >
                <Plus size={14} /> Add
              </button>
            </div>
            {cv.experience.map((exp, idx) => (
              <div
                key={idx}
                style={{
                  padding: '12px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  marginBottom: '10px',
                }}
              >
                <div className="grid-3" style={{ gap: '8px' }}>
                  <input
                    className="input"
                    placeholder="Role / Title"
                    value={exp.role}
                    onChange={(e) => updateListItem('experience', idx, 'role', e.target.value)}
                  />
                  <input
                    className="input"
                    placeholder="Company / Lab"
                    value={exp.company}
                    onChange={(e) => updateListItem('experience', idx, 'company', e.target.value)}
                  />
                  <input
                    className="input"
                    placeholder="Period"
                    value={exp.period}
                    onChange={(e) => updateListItem('experience', idx, 'period', e.target.value)}
                  />
                </div>
                <textarea
                  className="textarea"
                  style={{ marginTop: '8px', minHeight: '65px' }}
                  placeholder="Key achievements & impact (one per line)..."
                  value={exp.bullets}
                  onChange={(e) => updateListItem('experience', idx, 'bullets', e.target.value)}
                />
                {cv.experience.length > 1 && (
                  <button
                    className="btn btn-danger-soft btn-sm"
                    style={{ marginTop: '6px' }}
                    onClick={() => removeListItem('experience', idx)}
                  >
                    <Trash2 size={13} /> Remove
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Projects & Skills */}
          <div className="card">
            <div className="card-header">
              <h3 style={{ fontSize: '0.96rem' }}>Academic Projects</h3>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => addListItem('projects', { title: '', tech: '', description: '' })}
              >
                <Plus size={14} /> Add
              </button>
            </div>
            {cv.projects.map((proj, idx) => (
              <div
                key={idx}
                style={{
                  padding: '12px',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  marginBottom: '10px',
                }}
              >
                <div className="grid-2" style={{ gap: '8px' }}>
                  <input
                    className="input"
                    placeholder="Project Title"
                    value={proj.title}
                    onChange={(e) => updateListItem('projects', idx, 'title', e.target.value)}
                  />
                  <input
                    className="input"
                    placeholder="Tech / Tools Used"
                    value={proj.tech}
                    onChange={(e) => updateListItem('projects', idx, 'tech', e.target.value)}
                  />
                </div>
                <textarea
                  className="textarea"
                  style={{ marginTop: '8px', minHeight: '55px' }}
                  placeholder="Brief technical description & result..."
                  value={proj.description}
                  onChange={(e) => updateListItem('projects', idx, 'description', e.target.value)}
                />
                {cv.projects.length > 1 && (
                  <button
                    className="btn btn-danger-soft btn-sm"
                    style={{ marginTop: '6px' }}
                    onClick={() => removeListItem('projects', idx)}
                  >
                    <Trash2 size={13} /> Remove
                  </button>
                )}
              </div>
            ))}

            <div className="field" style={{ marginTop: '12px' }}>
              <label>Technical Skills (comma separated)</label>
              <input
                className="input"
                value={cv.skills}
                onChange={(e) => setCv((p) => ({ ...p, skills: e.target.value }))}
              />
            </div>

            <div className="field" style={{ marginBottom: 0 }}>
              <label>Languages (Include CEFR Level e.g. English C1 / IELTS 7.5, German A2)</label>
              <input
                className="input"
                value={cv.languages}
                onChange={(e) => setCv((p) => ({ ...p, languages: e.target.value }))}
              />
            </div>
          </div>
        </div>

        {/* Live A4 CV Preview */}
        <div className="paper-preview">
          <div className="cv-header">
            <div>
              <h1 style={{ fontSize: '1.45rem', color: '#0f172a' }}>
                {cv.personal.fullName || 'Your Full Name'}
              </h1>
              <div style={{ fontSize: '0.92rem', fontWeight: 600, color: '#2563eb', marginTop: '2px' }}>
                {cv.personal.headline}
              </div>
            </div>
            <div style={{ textAlign: 'right', fontSize: '0.78rem', color: '#334155', lineHeight: 1.5 }}>
              <div>{cv.personal.email}</div>
              <div>{cv.personal.phone}</div>
              <div>{cv.personal.location}</div>
              <div style={{ color: '#2563eb' }}>{cv.personal.links}</div>
            </div>
          </div>

          {cv.summary && (
            <div>
              <div className="cv-section-title">Profile</div>
              <p style={{ fontSize: '0.85rem', color: '#1e293b' }}>{cv.summary}</p>
            </div>
          )}

          <div>
            <div className="cv-section-title">Education</div>
            {cv.education.map((ed, i) => (
              <div key={i} style={{ marginBottom: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '0.88rem' }}>
                  <span>{ed.degree || 'Degree'}</span>
                  <span style={{ color: '#475569', fontWeight: 600 }}>{ed.period}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.83rem', color: '#334155' }}>
                  <span>{ed.institution}</span>
                  <span style={{ fontWeight: 600 }}>{ed.grade}</span>
                </div>
                {ed.details && (
                  <div style={{ fontSize: '0.8rem', color: '#475569', marginTop: '3px' }}>
                    {ed.details}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div>
            <div className="cv-section-title">Experience</div>
            {cv.experience.map((exp, i) => (
              <div key={i} style={{ marginBottom: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '0.88rem' }}>
                  <span>
                    {exp.role} {exp.company ? `— ${exp.company}` : ''}
                  </span>
                  <span style={{ color: '#475569', fontWeight: 600 }}>{exp.period}</span>
                </div>
                {exp.bullets && (
                  <ul style={{ paddingLeft: '18px', fontSize: '0.81rem', color: '#334155', marginTop: '4px' }}>
                    {exp.bullets
                      .split('\n')
                      .filter(Boolean)
                      .map((line, j) => (
                        <li key={j}>{line.replace(/^[-•]\s*/, '')}</li>
                      ))}
                  </ul>
                )}
              </div>
            ))}
          </div>

          <div>
            <div className="cv-section-title">Selected Academic Projects</div>
            {cv.projects.map((p, i) => (
              <div key={i} style={{ marginBottom: '8px' }}>
                <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>
                  {p.title}{' '}
                  {p.tech && (
                    <span style={{ fontWeight: 500, color: '#2563eb', fontSize: '0.8rem' }}>
                      ({p.tech})
                    </span>
                  )}
                </div>
                {p.description && (
                  <div style={{ fontSize: '0.81rem', color: '#334155' }}>{p.description}</div>
                )}
              </div>
            ))}
          </div>

          <div>
            <div className="cv-section-title">Skills & Languages</div>
            <div style={{ fontSize: '0.82rem', marginBottom: '5px' }}>
              <strong>Technical Skills:</strong> {cv.skills}
            </div>
            <div style={{ fontSize: '0.82rem' }}>
              <strong>Languages:</strong> {cv.languages}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
