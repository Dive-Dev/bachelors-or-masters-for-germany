import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  FileText,
  GraduationCap,
  Calculator,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';
import {
  WINTER_2027_TIMELINE,
  SUMMER_2028_TIMELINE,
  BACHELOR_WINTER_2027_TIMELINE,
  BACHELOR_SUMMER_2028_TIMELINE,
} from '../data/timeline';

export default function DashboardView({
  studyLevel = 'masters',
  applications,
  checklist,
  completedMilestones,
  toggleMilestone,
  sops,
  onNavigate,
}) {
  const [roadmapIntake, setRoadmapIntake] = useState('winter2027');
  // Modified Bavarian Formula Calculator state
  const [maxGrade, setMaxGrade] = useState(10);
  const [minPass, setMinPass] = useState(4);
  const [yourGrade, setYourGrade] = useState(8.2);

  const computeGermanGrade = () => {
    const nMax = Number(maxGrade);
    const nMin = Number(minPass);
    const nD = Number(yourGrade);
    if (!nMax || nMax <= nMin || nD > nMax || nD < nMin) return null;
    const raw = 1 + 3 * ((nMax - nD) / (nMax - nMin));
    return Math.min(4.0, Math.max(1.0, raw)).toFixed(2);
  };

  const germanGrade = computeGermanGrade();
  const activeTimeline =
    studyLevel === 'bachelors'
      ? roadmapIntake === 'summer2028'
        ? BACHELOR_SUMMER_2028_TIMELINE
        : BACHELOR_WINTER_2027_TIMELINE
      : roadmapIntake === 'summer2028'
      ? SUMMER_2028_TIMELINE
      : WINTER_2027_TIMELINE;
  const docsDone = checklist.filter((d) => d.done).length;
  const docsPct = Math.round((docsDone / Math.max(checklist.length, 1)) * 100);
  const timelineDone = activeTimeline.filter((t) => completedMilestones.includes(t.id)).length;
  const timelinePct = Math.round((timelineDone / activeTimeline.length) * 100);
  const submittedCount = applications.filter((a) =>
    ['Submitted', 'VPD/Review', 'Admitted'].includes(a.status)
  ).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Hero Banner */}
      <div className="hero-banner">
        <img src={`${import.meta.env.BASE_URL}images/germany-hero.jpg`} alt="German University Campus" />
        <div className="hero-banner-overlay">
          <div>
            <span className="badge badge-amber" style={{ marginBottom: '8px' }}>
              {studyLevel === 'bachelors' ? "Bachelor's & Studienkolleg" : "Master's (M.Sc. / M.A.)"} • Indian & International Students
            </span>
            <h2 style={{ fontSize: '1.55rem', color: '#ffffff', lineHeight: 1.2 }}>
              Your Complete German {studyLevel === 'bachelors' ? "Bachelor's" : "Master's"} Launchpad
            </h2>
            <p style={{ fontSize: '0.88rem', color: '#e2e8f0', marginTop: '6px', maxWidth: '580px' }}>
              {studyLevel === 'bachelors'
                ? 'Check Anabin & Studienkolleg eligibility, prepare TestAS & APS, craft your Motivation Letter & CV, and budget your move.'
                : 'Plan your 2027/28 timelines, craft German-style SOPs & CVs, track Uni-Assist & direct applications, and budget your move across Germany.'}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={() => onNavigate('courses')}>
              Find Courses <ArrowRight size={15} />
            </button>
            <button
              className="btn btn-secondary"
              style={{ background: 'rgba(255,255,255,0.92)' }}
              onClick={() => onNavigate('calculator')}
            >
              Cost Calculator
            </button>
          </div>
        </div>
      </div>

      {/* Top KPI Cards */}
      <div className="grid-4">
        <div className="stat-card card-interactive" style={{ cursor: 'pointer' }} onClick={() => onNavigate('tracker')}>
          <div>
            <div className="stat-label">Applications Tracked</div>
            <div className="stat-value">{applications.length}</div>
            <div className="stat-sub">{submittedCount} submitted / in review</div>
          </div>
          <div className="stat-icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
            <GraduationCap size={20} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Documents Ready</div>
            <div className="stat-value">{docsPct}%</div>
            <div className="stat-sub">
              {docsDone} of {checklist.length} items ready
            </div>
          </div>
          <div className="stat-icon" style={{ background: '#ecfdf5', color: '#059669' }}>
            <FileText size={20} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">
              {roadmapIntake === 'summer2028' ? 'Summer 2028' : 'Winter 2027'} Timeline
            </div>
            <div className="stat-value">{timelinePct}%</div>
            <div className="stat-sub">
              {timelineDone} of {activeTimeline.length} phases done
            </div>
          </div>
          <div className="stat-icon" style={{ background: '#fffbeb', color: '#d97706' }}>
            <Calendar size={20} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">SOP Drafts Saved</div>
            <div className="stat-value">{sops.length}</div>
            <div className="stat-sub">Tailored per university</div>
          </div>
          <div className="stat-icon" style={{ background: '#f1f5f9', color: '#334155' }}>
            <Clock size={20} />
          </div>
        </div>
      </div>

      {/* Main Split: 2027 Winter Intake Timeline + Quick Tools */}
      <div className="split-layout">
        <div className="card">
          <div className="card-header" style={{ flexWrap: 'wrap' }}>
            <div className="card-title">
              <Calendar size={18} color="#2563eb" />
              {roadmapIntake === 'summer2028'
                ? '2028 Summer Intake (SoSe 2028) Roadmap'
                : '2027 Winter Intake (WiSe 2027/28) Roadmap'}
            </div>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button
                className={`tab-btn ${roadmapIntake === 'winter2027' ? 'active' : ''}`}
                style={{ padding: '4px 10px', fontSize: '0.76rem' }}
                onClick={() => setRoadmapIntake('winter2027')}
              >
                Winter 2027 (Oct)
              </button>
              <button
                className={`tab-btn ${roadmapIntake === 'summer2028' ? 'active' : ''}`}
                style={{ padding: '4px 10px', fontSize: '0.76rem' }}
                onClick={() => setRoadmapIntake('summer2028')}
              >
                Summer 2028 (Apr)
              </button>
            </div>
          </div>

          {roadmapIntake === 'winter2027' && (
            <div
              style={{
                background: '#fffbeb',
                border: '1px solid #fde68a',
                borderRadius: '10px',
                padding: '12px 14px',
                marginBottom: '16px',
                display: 'flex',
                gap: '10px',
                alignItems: 'flex-start',
                fontSize: '0.84rem',
                color: '#92400e',
              }}
            >
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <strong>First Priority:</strong>{' '}
                {studyLevel === 'bachelors'
                  ? 'Verify Anabin eligibility (1-yr Indian college / JEE Advanced vs. Studienkolleg), start German/IELTS prep, and apply for APS India early.'
                  : 'Ideal time to shortlist courses, book IELTS/TOEFL + GRE, and submit your APS Certificate application early before the rush.'}
              </div>
            </div>
          )}

          <div className="timeline-list">
            {activeTimeline.map((item) => {
              const isDone = completedMilestones.includes(item.id);
              return (
                <div
                  key={item.id}
                  className={`timeline-item ${isDone ? 'done' : ''}`}
                  style={{ cursor: 'pointer' }}
                  onClick={() => toggleMilestone(item.id)}
                >
                  <div style={{ marginTop: '2px', flexShrink: 0 }}>
                    {isDone ? (
                      <CheckCircle2 size={20} color="#059669" />
                    ) : (
                      <Circle size={20} color="#94a3b8" />
                    )}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '8px',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                      }}
                    >
                      <span
                        style={{
                          fontWeight: 700,
                          fontSize: '0.92rem',
                          textDecoration: isDone ? 'line-through' : 'none',
                          color: isDone ? '#64748b' : '#0f172a',
                        }}
                      >
                        {item.title}
                      </span>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        {item.urgent && !isDone && (
                          <span className="badge badge-amber">Act Now</span>
                        )}
                        <span className="badge badge-slate">{item.phase}</span>
                      </div>
                    </div>
                    <p
                      style={{
                        fontSize: '0.82rem',
                        color: '#475569',
                        marginTop: '5px',
                      }}
                    >
                      {item.details}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Bavarian Grade Converter + Quick Shortcuts */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="card">
            <div className="card-header">
              <div className="card-title">
                <Calculator size={18} color="#059669" />
                German Grade Converter (Bavarian Formula)
              </div>
            </div>
            <p style={{ fontSize: '0.82rem', color: '#475569', marginBottom: '10px' }}>
              Used by Uni-Assist & German universities to convert your Indian CGPA/Percentage to
              the German 1.0 (best) – 4.0 (pass) scale.
            </p>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '12px' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ fontSize: '0.74rem', padding: '4px 9px' }}
                onClick={() => {
                  setMaxGrade(10);
                  setMinPass(4);
                  setYourGrade(8.2);
                }}
              >
                CGPA / 10 (Min 4)
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ fontSize: '0.74rem', padding: '4px 9px' }}
                onClick={() => {
                  setMaxGrade(10);
                  setMinPass(5);
                  setYourGrade(8.2);
                }}
              >
                CGPA / 10 (Min 5)
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ fontSize: '0.74rem', padding: '4px 9px' }}
                onClick={() => {
                  setMaxGrade(100);
                  setMinPass(40);
                  setYourGrade(78);
                }}
              >
                Percentage (100 / 40)
              </button>
            </div>
            <div className="grid-3" style={{ gap: '10px' }}>
              <div className="field" style={{ marginBottom: 0 }}>
                <label>Max Grade</label>
                <input
                  type="number"
                  step="0.1"
                  className="input"
                  value={maxGrade}
                  onChange={(e) => setMaxGrade(e.target.value)}
                />
              </div>
              <div className="field" style={{ marginBottom: 0 }}>
                <label>Min Pass Grade</label>
                <input
                  type="number"
                  step="0.1"
                  className="input"
                  value={minPass}
                  onChange={(e) => setMinPass(e.target.value)}
                />
              </div>
              <div className="field" style={{ marginBottom: 0 }}>
                <label>Your Score</label>
                <input
                  type="number"
                  step="0.01"
                  className="input"
                  value={yourGrade}
                  onChange={(e) => setYourGrade(e.target.value)}
                />
              </div>
            </div>

            <div
              style={{
                marginTop: '14px',
                padding: '14px',
                borderRadius: '10px',
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ fontSize: '0.76rem', color: '#64748b', fontWeight: 600 }}>
                  EQUIVALENT GERMAN GRADE
                </div>
                <div style={{ fontSize: '0.78rem', color: '#475569' }}>
                  {germanGrade
                    ? Number(germanGrade) <= 1.5
                      ? 'Sehr gut (Very Good — Competitive for TU9)'
                      : Number(germanGrade) <= 2.5
                      ? 'Gut (Good — Meets most MS cutoffs)'
                      : 'Befriedigend (Satisfactory)'
                    : 'Enter valid grade range'}
                </div>
              </div>
              <div
                style={{
                  fontSize: '1.75rem',
                  fontWeight: 800,
                  color: '#2563eb',
                  fontFamily: 'Plus Jakarta Sans, sans-serif',
                }}
              >
                {germanGrade ?? '—'}
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <div className="card-title">Quick Launch Workspace</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {[
                { label: 'Find 2027 Winter Courses', tab: 'courses', desc: 'Filter public universities, tuition & channels' },
                { label: 'Draft Your SOP', tab: 'sop', desc: 'Structured German academic SOP + PDF export' },
                { label: 'Build German / Europass CV', tab: 'cv', desc: 'Clean A4 tabular CV ready for print/PDF' },
                { label: 'Uni-Assist, APS & Visa Guides', tab: 'guides', desc: 'Step-by-step walkthroughs for every hurdle' },
                { label: 'City Cost of Living Calculator', tab: 'calculator', desc: 'Compare Munich, Berlin, Aachen, Dresden & more' },
              ].map((q) => (
                <button
                  key={q.tab}
                  className="btn btn-secondary"
                  style={{ justifyContent: 'space-between', padding: '11px 14px', textAlign: 'left' }}
                  onClick={() => onNavigate(q.tab)}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{q.label}</div>
                    <div style={{ fontSize: '0.76rem', color: '#64748b', fontWeight: 400 }}>{q.desc}</div>
                  </div>
                  <ArrowRight size={16} color="#64748b" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
