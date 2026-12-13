import React, { useState, useEffect } from 'react';
import { BookOpen, Lightbulb, CheckCircle2, ExternalLink, MessageCircle, GraduationCap } from 'lucide-react';
import { BACHELOR_GUIDES, MASTER_GUIDES } from '../data/guides';

export default function GuidesView({ studyLevel = 'masters' }) {
  const [guideTrack, setGuideTrack] = useState(studyLevel);
  const guides = guideTrack === 'bachelors' ? BACHELOR_GUIDES : MASTER_GUIDES;
  const [activeGuideId, setActiveGuideId] = useState(guides[0].id);

  useEffect(() => {
    setGuideTrack(studyLevel);
  }, [studyLevel]);

  useEffect(() => {
    const list = guideTrack === 'bachelors' ? BACHELOR_GUIDES : MASTER_GUIDES;
    setActiveGuideId(list[0].id);
  }, [guideTrack]);

  const guide = guides.find((g) => g.id === activeGuideId) || guides[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      {/* Visual Banner */}
      <div className="hero-banner" style={{ minHeight: '165px' }}>
        <img src={`${import.meta.env.BASE_URL}images/study-guides.jpg`} alt="Study in Germany Preparation Desk" />
        <div className="hero-banner-overlay">
          <div>
            <span className="badge badge-blue" style={{ marginBottom: '6px' }}>
              {guideTrack === 'bachelors' ? "Bachelor's & Studienkolleg Playbook" : "Master's Admissions Playbook"}
            </span>
            <h2 style={{ fontSize: '1.35rem', color: '#ffffff' }}>
              {guideTrack === 'bachelors'
                ? "Bachelor's Guides: Anabin, Studienkolleg, Uni-Assist, APS & Visa"
                : "Master's Guides: Direct Portals, Uni-Assist, APS, Visa & Blocked Account"}
            </h2>
            <p style={{ fontSize: '0.84rem', color: '#e2e8f0', marginTop: '4px' }}>
              Separate step-by-step playbooks tailored for Bachelor’s and Master’s applicants.
            </p>
          </div>
        </div>
      </div>

      {/* Separate Bachelor's vs Master's Guide Track Switcher */}
      <div
        className="card"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          padding: '12px 16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '0.9rem' }}>
          <GraduationCap size={18} color="#2563eb" />
          Select Guide Track:
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            className={`tab-btn ${guideTrack === 'bachelors' ? 'active' : ''}`}
            onClick={() => setGuideTrack('bachelors')}
          >
            Bachelor's Guides ({BACHELOR_GUIDES.length})
          </button>
          <button
            className={`tab-btn ${guideTrack === 'masters' ? 'active' : ''}`}
            onClick={() => setGuideTrack('masters')}
          >
            Master's Guides ({MASTER_GUIDES.length})
          </button>
        </div>
      </div>

      {/* Topic Tabs */}
      <div className="tabs" style={{ marginBottom: 0 }}>
        {guides.map((g) => (
          <button
            key={g.id}
            className={`tab-btn ${g.id === guide.id ? 'active' : ''}`}
            onClick={() => setActiveGuideId(g.id)}
          >
            {g.badge}
          </button>
        ))}
      </div>

      {/* Guide Card */}
      <div className="card">
        <div className="card-header">
          <div>
            <span className="badge badge-blue" style={{ marginBottom: '6px' }}>
              {guideTrack === 'bachelors' ? "Bachelor's" : "Master's"} • {guide.badge}
            </span>
            <h2 style={{ fontSize: '1.25rem' }}>{guide.title}</h2>
            <p style={{ fontSize: '0.86rem', color: '#475569', marginTop: '4px' }}>
              {guide.summary}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '12px' }}>
          {guide.steps.map((step, i) => (
            <div
              key={i}
              style={{
                padding: '14px 16px',
                borderRadius: '10px',
                border: '1px solid #e2e8f0',
                background: '#f8fafc',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '0.94rem', color: '#0f172a' }}>
                <CheckCircle2 size={17} color="#2563eb" />
                {step.heading}
              </div>
              <p style={{ fontSize: '0.85rem', color: '#334155', marginTop: '6px', lineHeight: 1.6 }}>
                {step.body}
              </p>
            </div>
          ))}
        </div>

        {/* Pro Tips */}
        <div
          style={{
            marginTop: '18px',
            padding: '14px 16px',
            borderRadius: '10px',
            background: '#fffbeb',
            border: '1px solid #fde68a',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, color: '#92400e', marginBottom: '8px' }}>
            <Lightbulb size={17} /> Key Tips & Common Pitfalls
          </div>
          <ul style={{ paddingLeft: '18px', fontSize: '0.84rem', color: '#78350f', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {guide.tips.map((tip, idx) => (
              <li key={idx}>{tip}</li>
            ))}
          </ul>
        </div>

        {/* Useful Official Links */}
        <div
          style={{
            marginTop: '16px',
            paddingTop: '14px',
            borderTop: '1px solid #e2e8f0',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '8px',
            alignItems: 'center',
          }}
        >
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#64748b', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
            <BookOpen size={14} /> Official Links:
          </span>
          <a href="https://my.uni-assist.de" target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm" style={{ textDecoration: 'none' }}>
            Uni-Assist <ExternalLink size={12} />
          </a>
          <a href="https://aps-india.de" target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm" style={{ textDecoration: 'none' }}>
            APS India <ExternalLink size={12} />
          </a>
          {guideTrack === 'bachelors' && (
            <a href="https://anabin.kmk.org" target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm" style={{ textDecoration: 'none' }}>
              Anabin Database <ExternalLink size={12} />
            </a>
          )}
          <a href="https://www.auswaertiges-amt.de/en" target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm" style={{ textDecoration: 'none' }}>
            Auswärtiges Amt <ExternalLink size={12} />
          </a>
          <a href="https://www.expatrio.com" target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm" style={{ textDecoration: 'none' }}>
            Expatrio <ExternalLink size={12} />
          </a>
          <a href="https://www.coracle.de" target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm" style={{ textDecoration: 'none' }}>
            Coracle <ExternalLink size={12} />
          </a>
        </div>

        {/* Indian Student WhatsApp Support Callout */}
        <div
          style={{
            marginTop: '14px',
            padding: '12px 14px',
            borderRadius: '10px',
            background: '#ecfdf5',
            border: '1px solid #a7f3d0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '10px',
          }}
        >
          <div style={{ fontSize: '0.84rem', color: '#065f46' }}>
            <strong>Indian Students Helpdesk:</strong> Stuck on APS India (DigiLocker), Uni-Assist
            VPD, Blocked Account wire transfer, or VFS Visa slots?
          </div>
          <a
            href="https://wa.me/918884986140?text=Hi%2C%20I%20need%20help%20with%20APS%20%2F%20Uni-Assist%20%2F%20Visa%20for%20Germany."
            target="_blank"
            rel="noreferrer"
            className="btn btn-success btn-sm"
            style={{ textDecoration: 'none' }}
          >
            <MessageCircle size={14} /> WhatsApp +91 8884986140
          </a>
        </div>
      </div>
    </div>
  );
}
