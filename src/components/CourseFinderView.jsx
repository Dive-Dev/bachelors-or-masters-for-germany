import React, { useState, useMemo } from 'react';
import { Search, Plus, Check, ExternalLink, Filter } from 'lucide-react';
import { GERMAN_COURSES } from '../data/courses';

export default function CourseFinderView({ applications, onAddCourse }) {
  const [query, setQuery] = useState('');
  const [fieldFilter, setFieldFilter] = useState('All');
  const [channelFilter, setChannelFilter] = useState('All');
  const [tuitionFilter, setTuitionFilter] = useState('All');
  const [targetIntake, setTargetIntake] = useState('Winter 2027/28');

  const fields = ['All', ...new Set(GERMAN_COURSES.map((c) => c.field))];

  const filtered = useMemo(() => {
    return GERMAN_COURSES.filter((c) => {
      const q = query.toLowerCase();
      const matchesQuery =
        !q ||
        c.university.toLowerCase().includes(q) ||
        c.program.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q);
      const matchesField = fieldFilter === 'All' || c.field === fieldFilter;
      const matchesChannel =
        channelFilter === 'All' ||
        (channelFilter === 'Uni-Assist' && c.channel.includes('Uni-Assist')) ||
        (channelFilter === 'Direct' && !c.channel.includes('Uni-Assist'));
      const matchesTuition =
        tuitionFilter === 'All' ||
        (tuitionFilter === 'Free' && c.tuition.startsWith('€0')) ||
        (tuitionFilter === 'Paid' && !c.tuition.startsWith('€0'));

      return matchesQuery && matchesField && matchesChannel && matchesTuition;
    });
  }, [query, fieldFilter, channelFilter, tuitionFilter]);

  const isTracked = (courseId) =>
    applications.some(
      (a) => a.courseId === courseId && (a.intake || 'Winter 2027/28') === targetIntake
    );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      {/* External Official Portals Banner */}
      <div
        className="card"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          background: '#eff6ff',
          borderColor: '#bfdbfe',
        }}
      >
        <div>
          <h3 style={{ fontSize: '0.96rem', color: '#1e3a8a' }}>
            Explore Official German Course Databases
          </h3>
          <p style={{ fontSize: '0.82rem', color: '#1e40af' }}>
            Browse our curated 2027 Winter Intake list below, or search all 2,000+ programs on
            DAAD & Hochschulkompass.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <a
            href="https://www2.daad.de/deutschland/studienangebote/international-programmes/en/"
            target="_blank"
            rel="noreferrer"
            className="btn btn-primary btn-sm"
            style={{ textDecoration: 'none' }}
          >
            DAAD Database <ExternalLink size={14} />
          </a>
          <a
            href="https://www.hochschulkompass.de/en/degree-programmes.html"
            target="_blank"
            rel="noreferrer"
            className="btn btn-secondary btn-sm"
            style={{ textDecoration: 'none' }}
          >
            Hochschulkompass <ExternalLink size={14} />
          </a>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="course-filter-grid">
          <div style={{ position: 'relative' }}>
            <Search
              size={16}
              color="#64748b"
              style={{ position: 'absolute', left: '12px', top: '11px' }}
            />
            <input
              className="input"
              style={{ paddingLeft: '36px' }}
              placeholder="Search university, program, or city (e.g. Munich, AI, Aachen)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <select
            className="select"
            value={fieldFilter}
            onChange={(e) => setFieldFilter(e.target.value)}
          >
            {fields.map((f) => (
              <option key={f} value={f}>
                {f === 'All' ? 'All Fields' : f}
              </option>
            ))}
          </select>

          <select
            className="select"
            value={channelFilter}
            onChange={(e) => setChannelFilter(e.target.value)}
          >
            <option value="All">All Channels</option>
            <option value="Direct">Direct Portal Only</option>
            <option value="Uni-Assist">Uni-Assist / VPD</option>
          </select>

          <select
            className="select"
            value={tuitionFilter}
            onChange={(e) => setTuitionFilter(e.target.value)}
          >
            <option value="All">All Tuition</option>
            <option value="Free">€0 Public Tuition</option>
            <option value="Paid">Non-EU Tuition</option>
          </select>
        </div>

        <div
          style={{
            marginTop: '12px',
            fontSize: '0.8rem',
            color: '#64748b',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '10px',
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Filter size={14} /> Showing <strong>{filtered.length}</strong> curated Master’s
            programs
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontWeight: 600, color: '#334155' }}>Track for Intake:</span>
            {['Winter 2027/28', 'Summer 2028'].map((ink) => (
              <button
                key={ink}
                type="button"
                className={`tab-btn ${targetIntake === ink ? 'active' : ''}`}
                style={{ padding: '4px 10px', fontSize: '0.76rem' }}
                onClick={() => setTargetIntake(ink)}
              >
                {ink}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Course Cards */}
      <div className="grid-2">
        {filtered.map((course) => {
          const tracked = isTracked(course.id);
          return (
            <div
              key={course.id}
              className="card card-interactive"
              style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '12px' }}
            >
              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: '10px',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#2563eb' }}>
                      {course.university} • {course.city}
                    </div>
                    <h3 style={{ fontSize: '1.02rem', marginTop: '3px' }}>{course.program}</h3>
                  </div>
                  <span
                    className={`badge ${
                      course.tuition.startsWith('€0') ? 'badge-green' : 'badge-amber'
                    }`}
                  >
                    {course.tuition.startsWith('€0') ? '€0 Tuition' : 'Tuition Applies'}
                  </span>
                </div>

                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '6px',
                    marginTop: '10px',
                  }}
                >
                  <span className="badge badge-slate">{course.language}</span>
                  <span className="badge badge-blue">{course.channel}</span>
                  <span className="badge badge-red">Deadline: {course.deadline}</span>
                </div>

                <div
                  style={{
                    marginTop: '12px',
                    fontSize: '0.82rem',
                    color: '#334155',
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '6px 12px',
                    background: '#f8fafc',
                    padding: '10px 12px',
                    borderRadius: '8px',
                  }}
                >
                  <div>
                    <strong>IELTS/TOEFL:</strong> {course.ielts}
                  </div>
                  <div>
                    <strong>Sem Fee:</strong> {course.semesterFee}
                  </div>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <strong>Selection:</strong> {course.admissionType}
                  </div>
                </div>

                <p style={{ fontSize: '0.81rem', color: '#475569', marginTop: '10px' }}>
                  {course.notes}
                </p>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingTop: '10px',
                  borderTop: '1px solid #e2e8f0',
                }}
              >
                <a
                  href={course.portalUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary btn-sm"
                  style={{ textDecoration: 'none' }}
                >
                  University Portal <ExternalLink size={13} />
                </a>

                <button
                  className={`btn btn-sm ${tracked ? 'btn-success' : 'btn-primary'}`}
                  disabled={tracked}
                  onClick={() => onAddCourse(course, targetIntake)}
                >
                  {tracked ? (
                    <>
                      <Check size={14} /> Tracked ({targetIntake === 'Summer 2028' ? 'SoSe 28' : 'WiSe 27'})
                    </>
                  ) : (
                    <>
                      <Plus size={14} /> Add ({targetIntake === 'Summer 2028' ? 'SoSe 28' : 'WiSe 27'})
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
