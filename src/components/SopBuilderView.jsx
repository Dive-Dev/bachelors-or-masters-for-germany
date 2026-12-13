import React, { useState } from 'react';
import { Plus, Printer, Download, Copy, Check, Trash2, Sparkles } from 'lucide-react';

export default function SopBuilderView({
  studyLevel = 'masters',
  sops,
  activeSopId,
  setActiveSopId,
  onCreateSop,
  onUpdateSop,
  onDeleteSop,
}) {
  const [copied, setCopied] = useState(false);

  const activeSop = sops.find((s) => s.id === activeSopId) || sops[0];

  const updateField = (field, value) => {
    if (!activeSop) return;
    onUpdateSop(activeSop.id, { [field]: value });
  };

  const fullText = activeSop
    ? [
        `Statement of Purpose — ${activeSop.program || 'Master’s Program'}`,
        `${activeSop.university || 'Target University'} | Winter Semester 2027/28`,
        `Applicant: ${activeSop.applicantName || '[Your Name]'}`,
        '',
        activeSop.intro,
        activeSop.academics,
        activeSop.experience,
        activeSop.whyProgram,
        activeSop.goals,
      ]
        .filter((p) => p !== undefined && p !== '')
        .join('\n\n')
    : '';

  const wordCount = fullText.trim() ? fullText.trim().split(/\s+/).length : 0;

  const handleCopy = () => {
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadTxt = () => {
    const blob = new Blob([fullText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SOP_${(activeSop?.university || 'Germany').replace(/\s+/g, '_')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      {/* Top Drafts Bar */}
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
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: '0.84rem', fontWeight: 600, color: '#475569' }}>Drafts:</span>
          {sops.map((s) => (
            <button
              key={s.id}
              className={`tab-btn ${s.id === activeSop?.id ? 'active' : ''}`}
              style={{ padding: '6px 12px', fontSize: '0.8rem' }}
              onClick={() => setActiveSopId(s.id)}
            >
              {s.university || 'Untitled Draft'}
            </button>
          ))}
          <button className="btn btn-secondary btn-sm" onClick={onCreateSop}>
            <Plus size={14} /> New SOP Draft
          </button>
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          <span
            className={`badge ${
              wordCount >= 550 && wordCount <= 1050 ? 'badge-green' : 'badge-amber'
            }`}
          >
            {wordCount} words (Target: 600–1,000)
          </span>
          <button className="btn btn-secondary btn-sm" onClick={handleCopy}>
            {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copied' : 'Copy'}
          </button>
          <button className="btn btn-secondary btn-sm" onClick={handleDownloadTxt}>
            <Download size={14} /> .TXT
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => window.print()}>
            <Printer size={14} /> Save PDF
          </button>
          {sops.length > 1 && (
            <button
              className="btn btn-danger-soft btn-sm"
              onClick={() => onDeleteSop(activeSop.id)}
              title="Delete Draft"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Split Editor + Live Preview */}
      {activeSop && (
        <div className="split-layout">
          <div className="card no-print">
            <div className="card-header">
              <div className="card-title">
                <Sparkles size={17} color="#2563eb" />
                German SOP Structure Editor
              </div>
            </div>

            <div
              style={{
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                padding: '10px 12px',
                fontSize: '0.79rem',
                color: '#475569',
                marginBottom: '14px',
              }}
            >
              <strong>German SOP Rule:</strong> Admissions committees in Germany value{' '}
              <em>academic & technical fit</em> over emotional stories. Cite specific Bachelor
              modules, research/projects, and exact Master’s specialization tracks.
            </div>

            <div className="grid-2" style={{ gap: '10px' }}>
              <div className="field">
                <label>Target University</label>
                <input
                  className="input"
                  value={activeSop.university}
                  onChange={(e) => updateField('university', e.target.value)}
                  placeholder="e.g. Technical University of Munich"
                />
              </div>
              <div className="field">
                <label>Target Program</label>
                <input
                  className="input"
                  value={activeSop.program}
                  onChange={(e) => updateField('program', e.target.value)}
                  placeholder="e.g. M.Sc. Informatics"
                />
              </div>
            </div>

            <div className="field">
              <label>Your Full Name</label>
              <input
                className="input"
                value={activeSop.applicantName}
                onChange={(e) => updateField('applicantName', e.target.value)}
                placeholder="e.g. Aarav Sharma"
              />
            </div>

            <div className="field">
              <label>1. Introduction & Core Motivation (100–130 words)</label>
              <textarea
                className="textarea"
                value={activeSop.intro}
                onChange={(e) => updateField('intro', e.target.value)}
                placeholder="State the program you are applying for (Winter 2027/28), your current academic/professional standing, and the core technical question or problem space driving your Master's..."
              />
            </div>

            <div className="field">
              <label>
                {studyLevel === 'bachelors'
                  ? '2. School Academics (10th/12th), Olympiads & Projects (200–250 words)'
                  : '2. Academic Background, Key Coursework & Thesis/Projects (200–250 words)'}
              </label>
              <textarea
                className="textarea"
                style={{ minHeight: '115px' }}
                value={activeSop.academics}
                onChange={(e) => updateField('academics', e.target.value)}
                placeholder={
                  studyLevel === 'bachelors'
                    ? 'Highlight your 12th subjects (Math/Physics/CS/Commerce), TestAS/JEE/1st-year college performance, and school projects...'
                    : 'Highlight relevant Bachelor subjects (with grades/ECTS relevance), your Bachelor thesis, and 1–2 major technical projects with measurable outcomes...'
                }
              />
            </div>

            <div className="field">
              <label>
                {studyLevel === 'bachelors'
                  ? '3. Extracurriculars, Coding/Lab Initiatives & Internships (150–200 words)'
                  : '3. Industry / Research Experience (150–200 words)'}
              </label>
              <textarea
                className="textarea"
                value={activeSop.experience}
                onChange={(e) => updateField('experience', e.target.value)}
                placeholder="Summarize internships, full-time roles, or research assistantships. Focus on engineering/analytical responsibilities and how they exposed gaps you want to deepen in Master's..."
              />
            </div>

            <div className="field">
              <label>4. Why This Specific University & Curriculum? (150–200 words)</label>
              <textarea
                className="textarea"
                value={activeSop.whyProgram}
                onChange={(e) => updateField('whyProgram', e.target.value)}
                placeholder="Name 2–3 specific modules/electives from the university's curriculum, a research chair/lab, and why Germany's research ecosystem fits you..."
              />
            </div>

            <div className="field" style={{ marginBottom: 0 }}>
              <label>5. Short-Term & Long-Term Career Goals (80–120 words)</label>
              <textarea
                className="textarea"
                value={activeSop.goals}
                onChange={(e) => updateField('goals', e.target.value)}
                placeholder="Conclude with clear post-Master's goals (R&D, PhD, or industry role) and your readiness to contribute to the cohort..."
              />
            </div>
          </div>

          {/* Live A4 Preview */}
          <div className="paper-preview">
            <div style={{ borderBottom: '2px solid #0f172a', paddingBottom: '12px', marginBottom: '18px' }}>
              <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#2563eb', fontWeight: 700 }}>
                Statement of Purpose • Winter Semester 2027/28
              </div>
              <h2 style={{ fontSize: '1.25rem', marginTop: '4px', color: '#0f172a' }}>
                {activeSop.program || 'Master of Science Program'}
              </h2>
              <div style={{ fontSize: '0.88rem', color: '#475569', marginTop: '2px' }}>
                {activeSop.university || 'Target German University'} • Applicant:{' '}
                <strong>{activeSop.applicantName || 'Your Name'}</strong>
              </div>
            </div>

            {[
              activeSop.intro,
              activeSop.academics,
              activeSop.experience,
              activeSop.whyProgram,
              activeSop.goals,
            ]
              .filter(Boolean)
              .map((para, idx) => (
                <p
                  key={idx}
                  style={{
                    marginBottom: '14px',
                    textAlign: 'justify',
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  {para}
                </p>
              ))}

            {!activeSop.intro &&
              !activeSop.academics &&
              !activeSop.experience &&
              !activeSop.whyProgram &&
              !activeSop.goals && (
                <p style={{ color: '#94a3b8', fontStyle: 'italic' }}>
                  Start typing in the sections on the left to see your formatted Statement of Purpose
                  appear here in real time.
                </p>
              )}

            <div style={{ marginTop: '28px', fontSize: '0.88rem' }}>
              <div>Sincerely,</div>
              <div style={{ fontWeight: 700, marginTop: '8px' }}>
                {activeSop.applicantName || 'Your Name'}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
