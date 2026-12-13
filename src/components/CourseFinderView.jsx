import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Plus,
  Check,
  ExternalLink,
  Filter,
  Database,
  ChevronLeft,
  ChevronRight,
  X,
  Eye,
  RotateCcw,
} from 'lucide-react';
import { GERMAN_COURSES } from '../data/courses';
import MultiCheckboxFilter from './MultiCheckboxFilter';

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
    .replace(/&euro;/g, '€')
    .replace(/\s+/g, ' ')
    .trim();
}

function countOptions(list, extractor) {
  const map = new Map();
  for (const item of list) {
    const vals = extractor(item);
    for (const v of vals) {
      if (v) map.set(v, (map.get(v) || 0) + 1);
    }
  }
  return Array.from(map.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([value, count]) => ({ value, count }));
}

export default function CourseFinderView({ studyLevel = 'masters', applications, onAddCourse }) {
  const [sourceMode, setSourceMode] = useState('daad'); // 'daad' | 'curated'
  const [daadCourses, setDaadCourses] = useState([]);
  const [loadingDaad, setLoadingDaad] = useState(true);

  const [query, setQuery] = useState('');
  const [selectedDegrees, setSelectedDegrees] = useState(() =>
    studyLevel === 'bachelors' ? ["Bachelor's", 'Preparatory Course'] : ["Master's"]
  );
  const [selectedFields, setSelectedFields] = useState([]);
  const [selectedCities, setSelectedCities] = useState([]);
  const [selectedLanguages, setSelectedLanguages] = useState([]);
  const [selectedIntakes, setSelectedIntakes] = useState([]);
  const [selectedTuitionMode, setSelectedTuitionMode] = useState([]);
  const [sortBy, setSortBy] = useState('default');

  const [targetIntake, setTargetIntake] = useState('Winter 2027/28');
  const [page, setPage] = useState(1);
  const [selectedIndex, setSelectedIndex] = useState(null);

  useEffect(() => {
    setSelectedDegrees(
      studyLevel === 'bachelors' ? ["Bachelor's", 'Preparatory Course'] : ["Master's"]
    );
  }, [studyLevel]);

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/daad_all.json?v=3`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.courses?.length) {
          setDaadCourses(data.courses);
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

  const degreeOptions = useMemo(() => countOptions(activeList, (c) => [c.degreeType]), [activeList]);
  const fieldOptions = useMemo(() => countOptions(activeList, (c) => [c.field]), [activeList]);
  const cityOptions = useMemo(() => countOptions(activeList, (c) => [c.city]), [activeList]);
  const languageOptions = useMemo(
    () =>
      countOptions(activeList, (c) =>
        (c.language || '')
          .split('/')
          .map((s) => s.trim())
          .filter(Boolean)
      ),
    [activeList]
  );
  const intakeOptions = useMemo(
    () =>
      countOptions(activeList, (c) => {
        const b = (c.beginning || '').toLowerCase();
        const out = [];
        if (b.includes('winter')) out.push('Winter semester');
        if (b.includes('summer')) out.push('Summer semester');
        if (!b.includes('winter') && !b.includes('summer')) out.push('Flexible / Other');
        return out;
      }),
    [activeList]
  );
  const tuitionModeOptions = useMemo(
    () => [
      { value: 'No Tuition Fees', count: activeList.filter((c) => c.isFree).length },
      { value: 'Tuition Applies', count: activeList.filter((c) => !c.isFree).length },
      { value: 'Online Possible', count: activeList.filter((c) => c.isOnline).length },
    ],
    [activeList]
  );

  const filtered = useMemo(() => {
    const tokens = query
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);

    const list = activeList.filter((c) => {
      if (tokens.length > 0) {
        const hay = `${c.university} ${c.program} ${c.city} ${c.field} ${c.degreeType}`.toLowerCase();
        if (!tokens.every((t) => hay.includes(t))) return false;
      }

      if (selectedDegrees.length > 0 && !selectedDegrees.includes(c.degreeType)) {
        return false;
      }

      if (selectedFields.length > 0 && !selectedFields.includes(c.field)) {
        return false;
      }

      if (selectedCities.length > 0 && !selectedCities.includes(c.city)) {
        return false;
      }

      if (selectedLanguages.length > 0) {
        const courseLangs = (c.language || '').split('/').map((s) => s.trim());
        if (!selectedLanguages.some((l) => courseLangs.includes(l))) return false;
      }

      if (selectedIntakes.length > 0) {
        const b = (c.beginning || '').toLowerCase();
        const matchesWinter = selectedIntakes.includes('Winter semester') && b.includes('winter');
        const matchesSummer = selectedIntakes.includes('Summer semester') && b.includes('summer');
        const matchesFlex =
          selectedIntakes.includes('Flexible / Other') && !b.includes('winter') && !b.includes('summer');
        if (!matchesWinter && !matchesSummer && !matchesFlex) return false;
      }

      if (selectedTuitionMode.length > 0) {
        const wantsFree = selectedTuitionMode.includes('No Tuition Fees');
        const wantsPaid = selectedTuitionMode.includes('Tuition Applies');
        const wantsOnline = selectedTuitionMode.includes('Online Possible');
        if ((wantsFree || wantsPaid) && !(wantsFree && wantsPaid)) {
          if (wantsFree && !c.isFree) return false;
          if (wantsPaid && c.isFree) return false;
        }
        if (wantsOnline && !c.isOnline) return false;
      }

      return true;
    });

    if (sortBy === 'program') {
      return [...list].sort((a, b) => a.program.localeCompare(b.program));
    }
    if (sortBy === 'university') {
      return [...list].sort((a, b) => a.university.localeCompare(b.university));
    }
    if (sortBy === 'freeFirst') {
      return [...list].sort((a, b) => Number(b.isFree) - Number(a.isFree));
    }
    return list;
  }, [
    activeList,
    query,
    selectedDegrees,
    selectedFields,
    selectedCities,
    selectedLanguages,
    selectedIntakes,
    selectedTuitionMode,
    sortBy,
  ]);

  useEffect(() => {
    setPage(1);
    setSelectedIndex(null);
  }, [
    query,
    selectedDegrees,
    selectedFields,
    selectedCities,
    selectedLanguages,
    selectedIntakes,
    selectedTuitionMode,
    sortBy,
    sourceMode,
  ]);

  const clearAllFilters = () => {
    setQuery('');
    setSelectedDegrees([]);
    setSelectedFields([]);
    setSelectedCities([]);
    setSelectedLanguages([]);
    setSelectedIntakes([]);
    setSelectedTuitionMode([]);
    setSortBy('default');
  };

  const activeChips = [
    ...selectedDegrees.map((v) => ({ group: 'Degree', value: v, remove: () => setSelectedDegrees((p) => p.filter((x) => x !== v)) })),
    ...selectedFields.map((v) => ({ group: 'Subject', value: v, remove: () => setSelectedFields((p) => p.filter((x) => x !== v)) })),
    ...selectedCities.map((v) => ({ group: 'City', value: v, remove: () => setSelectedCities((p) => p.filter((x) => x !== v)) })),
    ...selectedLanguages.map((v) => ({ group: 'Lang', value: v, remove: () => setSelectedLanguages((p) => p.filter((x) => x !== v)) })),
    ...selectedIntakes.map((v) => ({ group: 'Intake', value: v, remove: () => setSelectedIntakes((p) => p.filter((x) => x !== v)) })),
    ...selectedTuitionMode.map((v) => ({ group: 'Filter', value: v, remove: () => setSelectedTuitionMode((p) => p.filter((x) => x !== v)) })),
  ];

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
              ? `German University Course Finder (${daadCourses.length.toLocaleString()} Programs)`
              : 'German Course Finder'}
          </h3>
          <p style={{ fontSize: '0.82rem', color: '#1e40af', marginTop: '2px' }}>
            Select multiple checkboxes across Degree, Subject, City, Language, Intake & Tuition.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            className={`tab-btn ${sourceMode === 'daad' ? 'active' : ''}`}
            style={{ padding: '6px 12px', fontSize: '0.78rem' }}
            onClick={() => {
              clearAllFilters();
              setSourceMode('daad');
            }}
          >
            All DAAD ({daadCourses.length || '...'})
          </button>
          <button
            className={`tab-btn ${sourceMode === 'curated' ? 'active' : ''}`}
            style={{ padding: '6px 12px', fontSize: '0.78rem' }}
            onClick={() => {
              clearAllFilters();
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

      {/* Robust Multi-Select Filter Panel */}
      <div className="card">
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '12px' }}>
          <div style={{ position: 'relative', flex: '1 1 280px' }}>
            <Search
              size={16}
              color="#64748b"
              style={{ position: 'absolute', left: '12px', top: '11px' }}
            />
            <input
              className="input"
              style={{ paddingLeft: '36px' }}
              placeholder="Multi-word search (e.g. munich computer, berlin data, aachen)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <select
            className="select"
            style={{ width: 'auto', minWidth: '185px' }}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="default">Sort: Default</option>
            <option value="program">Sort: Program (A–Z)</option>
            <option value="university">Sort: University (A–Z)</option>
            <option value="freeFirst">Sort: No Tuition First</option>
          </select>
        </div>

        {/* 6 Multi-Select Checkbox Dropdowns */}
        <div className="grid-3" style={{ gap: '10px' }}>
          <MultiCheckboxFilter
            label="Degree Type"
            options={degreeOptions}
            selected={selectedDegrees}
            onChange={setSelectedDegrees}
          />
          <MultiCheckboxFilter
            label="Subject / Field"
            options={fieldOptions}
            selected={selectedFields}
            onChange={setSelectedFields}
            searchable
          />
          <MultiCheckboxFilter
            label="City"
            options={cityOptions}
            selected={selectedCities}
            onChange={setSelectedCities}
            searchable
          />
          <MultiCheckboxFilter
            label="Language"
            options={languageOptions}
            selected={selectedLanguages}
            onChange={setSelectedLanguages}
          />
          <MultiCheckboxFilter
            label="Intake Beginning"
            options={intakeOptions}
            selected={selectedIntakes}
            onChange={setSelectedIntakes}
          />
          <MultiCheckboxFilter
            label="Tuition & Mode"
            options={tuitionModeOptions}
            selected={selectedTuitionMode}
            onChange={setSelectedTuitionMode}
          />
        </div>

        {/* Active Filter Chips */}
        {(activeChips.length > 0 || query.trim()) && (
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '7px',
              marginTop: '12px',
              alignItems: 'center',
            }}
          >
            {activeChips.map((chip) => (
              <button
                key={`${chip.group}-${chip.value}`}
                type="button"
                onClick={chip.remove}
                className="badge badge-blue"
                style={{
                  border: '1px solid #bfdbfe',
                  cursor: 'pointer',
                  padding: '4px 9px',
                  fontSize: '0.76rem',
                }}
              >
                <span>
                  {chip.group}: {chip.value}
                </span>
                <X size={12} />
              </button>
            ))}
            <button
              type="button"
              onClick={clearAllFilters}
              className="btn btn-secondary btn-sm"
              style={{ padding: '4px 10px', fontSize: '0.75rem' }}
            >
              <RotateCcw size={12} /> Clear all
            </button>
          </div>
        )}

        <div
          style={{
            marginTop: '12px',
            paddingTop: '10px',
            borderTop: '1px solid #e2e8f0',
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
            <Filter size={14} /> Showing <strong>{filtered.length.toLocaleString()}</strong>{' '}
            programs {loadingDaad ? '(loading DAAD...)' : ''}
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
      {pagedCourses.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px 20px', color: '#64748b' }}>
          <div style={{ fontWeight: 700, fontSize: '1rem', color: '#0f172a', marginBottom: '6px' }}>
            No courses match your selected filters
          </div>
          <p style={{ fontSize: '0.85rem', marginBottom: '14px' }}>
            Try unchecking one or more filters or clearing your search query.
          </p>
          <button className="btn btn-primary btn-sm" onClick={clearAllFilters}>
            <RotateCcw size={14} /> Reset All Filters
          </button>
        </div>
      ) : (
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
                      {cleanDisplayText(course.notes)}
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
      )}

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
                  Course {selectedIndex + 1} of {filtered.length.toLocaleString()} •{' '}
                  {cleanDisplayText(selectedCourse.university)}
                </div>
                <h2 style={{ fontSize: '1.18rem', marginTop: '3px' }}>
                  {cleanDisplayText(selectedCourse.program)}
                </h2>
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
                <strong>City:</strong> {cleanDisplayText(selectedCourse.city)}
              </div>
              <div>
                <strong>Duration:</strong> {cleanDisplayText(selectedCourse.duration || 'See DAAD')}
              </div>
              <div>
                <strong>Beginning:</strong> {cleanDisplayText(selectedCourse.beginning || 'See DAAD')}
              </div>
              <div>
                <strong>Online Possible:</strong> {selectedCourse.isOnline ? 'Yes' : 'No / On-campus'}
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <strong>Tuition Details:</strong> {cleanDisplayText(selectedCourse.tuition)}
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <strong>Application Deadlines:</strong>{' '}
                {cleanDisplayText(selectedCourse.deadlineText || selectedCourse.deadline)}
              </div>
            </div>

            {selectedCourse.notes && (
              <p style={{ fontSize: '0.83rem', color: '#475569', marginBottom: '14px' }}>
                {cleanDisplayText(selectedCourse.notes)}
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
