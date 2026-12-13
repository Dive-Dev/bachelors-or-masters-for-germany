import React, { useState, useMemo, useEffect } from 'react';
import { Search, Plus, Check, ExternalLink, Filter, Database, ChevronLeft, ChevronRight, X, Eye } from 'lucide-react';
import { GERMAN_COURSES } from '../data/courses';

const PAGE_SIZE = 24;

function cleanDisplayText(raw) {
  if (!raw || typeof raw !== 'string') return '';
  return raw
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/(p|li|div|h\d)>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&ldquo;|&rdquo;/gi, '"')
    .replace(/&lsquo;|&rsquo;/gi, "'")
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '—')
    .replace(/&auml;/g, 'ä')
    .replace(/&Auml;/g, 'Ä')
    .replace(/&ouml;/g, 'ö')
    .replace(/&Ouml;/g, 'Ö')
    .replace(/&uuml;/g, 'ü')
    .replace(/&Uuml;/g, 'Ü')
    .replace(/&szlig;/g, 'ß')
    .replace(/&euro;/gi, '€')
    .replace(/\s+/g, ' ')
    .trim();
}

export default function CourseFinderView({ applications, onAddCourse }) {
  const [sourceMode, setSourceMode] = useState('daad'); // 'daad' | 'curated'
  const [daadCourses, setDaadCourses] = useState([]);
  const [syncedAt, setSyncedAt] = useState('');
  const [loadingDaad, setLoadingDaad] = useState(true);

  const [query, setQuery] = useState('');
  const [degreeFilter, setDegreeFilter] = useState('All');
  const [fieldFilter, setFieldFilter] = useState('All');
  const [languageFilter, setLanguageFilter] = useState('All');
  const [intakeFilter, setIntakeFilter] = useState('All');
  const [tuitionFilter, setTuitionFilter] = useState('All');
  const [targetIntake, setTargetIntake] = useState('Winter 2027/28');
  const [page, setPage] = useState(1);
  const [selectedIndex, setSelectedIndex] = useState(null);

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/daad_all.json?v=3`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.courses?.length) {
          setDaadCourses(data.courses);
          setSyncedAt(data.syncedAt || '');
        }
      })
      .catch(() => {})
      .finally(() => setLoadingDaad(false));
  }, []);

  const activeList = useMemo(() => {
    if (sourceMode === 'curated' || daadCourses.length === 0) {
      return GERMAN_COURSES.map((c) => ({
        ...c,
        degreeType: "Master's",
        isFree: c.tuition.startsWith('€0'),
        beginning: 'Winter semester',
        duration: '4 semesters',
        deadlineText: c.deadline,
      }));
    }
    return daadCourses;
  }, [sourceMode, daadCourses]);

  const degreeTypes = useMemo(() => {
    const counts = new Map();
    for (const c of activeList) {
      if (c.degreeType) counts.set(c.degreeType, (counts.get(c.degreeType) || 0) + 1);
    }
    return [
      'All',
      ...Array.from(counts.entries())
        .sort((a, b) => b[1] - a[1])
        .map(([d]) => d),
    ];
  }, [activeList]);

  const fields = useMemo(() => {
    const counts = new Map();
    for (const c of activeList) {
      if (c.field) counts.set(c.field, (counts.get(c.field) || 0) + 1);
    }
    return [
      'All',
      ...Array.from(counts.entries())
        .sort((a, b) => b[1] - a[1])
        .map(([f]) => f),
    ];
  }, [activeList]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return activeList.filter((c) => {
      const matchesQuery =
        !q ||
        c.university.toLowerCase().includes(q) ||
        c.program.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q) ||
        (c.field || '').toLowerCase().includes(q);

      const matchesDegree = degreeFilter === 'All' || c.degreeType === degreeFilter;

      const matchesField = fieldFilter === 'All' || c.field === fieldFilter;

      const matchesLanguage =
        languageFilter === 'All' ||
        (languageFilter === 'English' && c.language.toLowerCase().includes('english')) ||
        (languageFilter === 'German' && c.language.toLowerCase().includes('german'));

      const matchesIntake =
        intakeFilter === 'All' ||
        (c.beginning || '').toLowerCase().includes(intakeFilter.toLowerCase());

      const matchesTuition =
        tuitionFilter === 'All' ||
        (tuitionFilter === 'Free' && c.isFree) ||
        (tuitionFilter === 'Paid' && !c.isFree);

      return matchesQuery && matchesDegree && matchesField && matchesLanguage && matchesIntake && matchesTuition;
    });
  }, [activeList, query, degreeFilter, fieldFilter, languageFilter, intakeFilter, tuitionFilter]);

  useEffect(() => {
    setPage(1);
  }, [query, degreeFilter, fieldFilter, languageFilter, intakeFilter, tuitionFilter, sourceMode]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pagedCourses = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const selectedCourse = selectedIndex !== null ? filtered[selectedIndex] || null : null;

  const isTracked = (courseId) =>
    applications.some(
      (a) => a.courseId === courseId && (a.intake || 'Winter 2027/28') === targetIntake
    );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      {/* DAAD Dataset Banner */}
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
          <h3 style={{ fontSize: '0.98rem', color: '#1e3a8a', display: 'flex', alignItems: 'center', gap: '7px' }}>
            <Database size={17} />
            {daadCourses.length > 0
              ? `Full DAAD Database Loaded (${daadCourses.length.toLocaleString()} Programs)`
              : 'German Course Finder'}
          </h3>
          <p style={{ fontSize: '0.82rem', color: '#1e40af', marginTop: '2px' }}>
            {syncedAt
              ? `Synced from DAAD International Programmes (${new Date(syncedAt).toLocaleDateString()}). `
              : ''}
            Search all German Master’s degrees or switch to Curated Top Picks with IELTS/GRE notes.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            className={`tab-btn ${sourceMode === 'daad' ? 'active' : ''}`}
            style={{ padding: '6px 12px', fontSize: '0.78rem' }}
            onClick={() => {
              setFieldFilter('All');
              setSourceMode('daad');
            }}
          >
            All DAAD ({daadCourses.length || '...'})
          </button>
          <button
            className={`tab-btn ${sourceMode === 'curated' ? 'active' : ''}`}
            style={{ padding: '6px 12px', fontSize: '0.78rem' }}
            onClick={() => {
              setFieldFilter('All');
              setSourceMode('curated');
            }}
          >
            Curated Top Picks ({GERMAN_COURSES.length})
          </button>
          <a
            href="https://www2.daad.de/deutschland/studienangebote/international-programmes/en/"
            target="_blank"
            rel="noreferrer"
            className="btn btn-secondary btn-sm"
            style={{ textDecoration: 'none' }}
          >
            DAAD.de <ExternalLink size={13} />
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
              placeholder="Search university, program, city, or subject..."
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
                {f === 'All' ? 'All Subjects / Fields' : f}
              </option>
            ))}
          </select>

          <select
            className="select"
            value={languageFilter}
            onChange={(e) => setLanguageFilter(e.target.value)}
          >
            <option value="All">All Languages</option>
            <option value="English">English</option>
            <option value="German">German</option>
          </select>

          <select
            className="select"
            value={tuitionFilter}
            onChange={(e) => setTuitionFilter(e.target.value)}
          >
            <option value="All">All Tuition</option>
            <option value="Free">No Tuition Fees</option>
            <option value="Paid">Tuition Applies</option>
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Filter size={14} /> Showing <strong>{filtered.length.toLocaleString()}</strong>{' '}
              programs {loadingDaad ? '(loading DAAD...)' : ''}
            </span>
            <select
              className="select"
              style={{ width: 'auto', padding: '4px 10px', fontSize: '0.78rem' }}
              value={degreeFilter}
              onChange={(e) => setDegreeFilter(e.target.value)}
            >
              {degreeTypes.map((d) => (
                <option key={d} value={d}>
                  {d === 'All' ? 'All Degree Types' : d}
                </option>
              ))}
            </select>
            <select
              className="select"
              style={{ width: 'auto', padding: '4px 10px', fontSize: '0.78rem' }}
              value={intakeFilter}
              onChange={(e) => setIntakeFilter(e.target.value)}
            >
              <option value="All">Any Intake Beginning</option>
              <option value="Winter">Offers Winter Semester</option>
              <option value="Summer">Offers Summer Semester</option>
            </select>
          </div>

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
        {pagedCourses.map((course, idxInPage) => {
          const globalIndex = (page - 1) * PAGE_SIZE + idxInPage;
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
                      {cleanDisplayText(course.university)} • {cleanDisplayText(course.city)}
                    </div>
                    <h3 style={{ fontSize: '1.01rem', marginTop: '3px' }}>
                      {cleanDisplayText(course.program)}
                    </h3>
                  </div>
                  <span className={`badge ${course.isFree ? 'badge-green' : 'badge-amber'}`}>
                    {course.isFree ? 'No Tuition' : 'Tuition'}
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
                  {course.degreeType && <span className="badge badge-amber">{course.degreeType}</span>}
                  <span className="badge badge-slate">{course.language}</span>
                  {course.field && <span className="badge badge-blue">{course.field}</span>}
                  {course.duration && <span className="badge badge-slate">{course.duration}</span>}
                </div>

                <div
                  style={{
                    marginTop: '12px',
                    fontSize: '0.81rem',
                    color: '#334155',
                    background: '#f8fafc',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                  }}
                >
                  <div>
                    <strong>Beginning:</strong> {cleanDisplayText(course.beginning || 'Check university')}
                  </div>
                  <div>
                    <strong>Tuition:</strong> {cleanDisplayText(course.tuition)}
                  </div>
                  <div>
                    <strong>Deadline Info:</strong>{' '}
                    {cleanDisplayText(course.deadlineText || course.deadline || 'See DAAD')}
                  </div>
                </div>

                {course.notes && (
                  <p style={{ fontSize: '0.8rem', color: '#475569', marginTop: '8px' }}>
                    {course.notes}
                  </p>
                )}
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
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => setSelectedIndex(globalIndex)}
                  >
                    <Eye size={13} /> Details
                  </button>
                  <a
                    href={course.portalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-secondary btn-sm"
                    style={{ textDecoration: 'none' }}
                  >
                    DAAD <ExternalLink size={13} />
                  </a>
                </div>

                <button
                  className={`btn btn-sm ${tracked ? 'btn-success' : 'btn-primary'}`}
                  disabled={tracked}
                  onClick={() =>
                    onAddCourse(
                      {
                        ...course,
                        channel: course.channel || 'Check DAAD / Uni Portal',
                        deadline: course.deadline || (targetIntake === 'Summer 2028' ? '2028-01-15' : '2027-05-31'),
                        notes: course.notes || course.deadlineText || '',
                      },
                      targetIntake
                    )
                  }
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

      {/* Pagination */}
      {totalPages > 1 && (
        <div
          className="card"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <button
            className="btn btn-secondary btn-sm"
            disabled={page <= 1}
            onClick={() => {
              setPage((p) => Math.max(1, p - 1));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <ChevronLeft size={15} /> Previous
          </button>
          <span style={{ fontSize: '0.84rem', fontWeight: 600, color: '#475569' }}>
            Page {page} of {totalPages}
          </span>
          <button
            className="btn btn-secondary btn-sm"
            disabled={page >= totalPages}
            onClick={() => {
              setPage((p) => Math.min(totalPages, p + 1));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            Next <ChevronRight size={15} />
          </button>
        </div>
      )}

      {/* One-by-One Course Details Modal */}
      {selectedCourse && (
        <div className="modal-backdrop" onClick={() => setSelectedIndex(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="card-header" style={{ marginBottom: '12px' }}>
              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#2563eb' }}>
                  Course {selectedIndex + 1} of {filtered.length.toLocaleString()} • {selectedCourse.university}
                </div>
                <h2 style={{ fontSize: '1.18rem', marginTop: '3px' }}>{selectedCourse.program}</h2>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={() => setSelectedIndex(null)}>
                <X size={16} />
              </button>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '14px' }}>
              {selectedCourse.degreeType && (
                <span className="badge badge-amber">{selectedCourse.degreeType}</span>
              )}
              <span className="badge badge-blue">{selectedCourse.field}</span>
              <span className="badge badge-slate">{selectedCourse.language}</span>
              <span className={`badge ${selectedCourse.isFree ? 'badge-green' : 'badge-amber'}`}>
                {selectedCourse.isFree ? 'No Tuition Fees' : 'Tuition Applies'}
              </span>
            </div>

            <div
              style={{
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '10px',
                padding: '14px',
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '10px 14px',
                fontSize: '0.84rem',
                marginBottom: '14px',
              }}
            >
              <div>
                <strong>City:</strong> {selectedCourse.city}
              </div>
              <div>
                <strong>Duration:</strong> {selectedCourse.duration || 'See DAAD'}
              </div>
              <div>
                <strong>Beginning:</strong> {selectedCourse.beginning || 'See DAAD'}
              </div>
              <div>
                <strong>Online Possible:</strong> {selectedCourse.isOnline ? 'Yes' : 'No / On-campus'}
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <strong>Tuition Details:</strong> {selectedCourse.tuition}
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <strong>Application Deadlines:</strong>{' '}
                {cleanDisplayText(selectedCourse.deadlineText || selectedCourse.deadline)}
              </div>
            </div>

            {selectedCourse.notes && (
              <p style={{ fontSize: '0.83rem', color: '#475569', marginBottom: '14px' }}>
                {selectedCourse.notes}
              </p>
            )}

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '10px',
                paddingTop: '12px',
                borderTop: '1px solid #e2e8f0',
              }}
            >
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  className="btn btn-secondary btn-sm"
                  disabled={selectedIndex <= 0}
                  onClick={() => setSelectedIndex((i) => Math.max(0, i - 1))}
                >
                  <ChevronLeft size={14} /> Prev Course
                </button>
                <button
                  className="btn btn-secondary btn-sm"
                  disabled={selectedIndex >= filtered.length - 1}
                  onClick={() => setSelectedIndex((i) => Math.min(filtered.length - 1, i + 1))}
                >
                  Next Course <ChevronRight size={14} />
                </button>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <a
                  href={selectedCourse.portalUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary btn-sm"
                  style={{ textDecoration: 'none' }}
                >
                  Open DAAD Page <ExternalLink size={13} />
                </a>
                <button
                  className={`btn btn-sm ${isTracked(selectedCourse.id) ? 'btn-success' : 'btn-primary'}`}
                  disabled={isTracked(selectedCourse.id)}
                  onClick={() =>
                    onAddCourse(
                      {
                        ...selectedCourse,
                        channel: selectedCourse.channel || 'Check DAAD / Uni Portal',
                        deadline:
                          selectedCourse.deadline ||
                          (targetIntake === 'Summer 2028' ? '2028-01-15' : '2027-05-31'),
                        notes: selectedCourse.notes || selectedCourse.deadlineText || '',
                      },
                      targetIntake
                    )
                  }
                >
                  {isTracked(selectedCourse.id) ? (
                    <>
                      <Check size={14} /> Tracked
                    </>
                  ) : (
                    <>
                      <Plus size={14} /> Add ({targetIntake === 'Summer 2028' ? 'SoSe 28' : 'WiSe 27'})
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
