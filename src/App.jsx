import React, { useState, useEffect, useRef } from 'react';
import {
  LayoutDashboard,
  Search,
  ClipboardList,
  FileText,
  UserSquare2,
  CheckSquare,
  BookOpen,
  Calculator,
  Menu,
  X,
  Download,
  Upload,
  LogIn,
  LogOut,
  Cloud,
  MessagesSquare,
  MessageCircle,
} from 'lucide-react';
import { INITIAL_CHECKLIST } from './data/checklist';
import AuthModal from './components/AuthModal';
import CommunityChatView from './components/CommunityChatView';
import { getApiBase } from './config';
import {
  getLocalUserFromToken,
  getLocalWorkspace,
  saveLocalWorkspace,
} from './localAuth';
import DashboardView from './components/DashboardView';
import CourseFinderView from './components/CourseFinderView';
import ApplicationTrackerView from './components/ApplicationTrackerView';
import SopBuilderView from './components/SopBuilderView';
import CvBuilderView from './components/CvBuilderView';
import ChecklistView from './components/ChecklistView';
import GuidesView from './components/GuidesView';
import CostCalculatorView from './components/CostCalculatorView';

const STORAGE_KEY = 'germany_masters_2027_v1';
const TOKEN_KEY = 'germany_masters_token_v1';

const DEFAULT_SOP = [
  {
    id: 'sop-1',
    university: 'Technical University of Munich',
    program: 'M.Sc. Informatics',
    applicantName: '',
    intro: '',
    academics: '',
    experience: '',
    whyProgram: '',
    goals: '',
  },
];

const DEFAULT_CV = {
  personal: {
    fullName: 'Aarav Sharma',
    headline: 'Applicant for M.Sc. Computer Science (Winter 2027/28)',
    email: 'aarav.sharma@example.com',
    phone: '+91 98765 43210',
    location: 'Bengaluru, India',
    links: 'linkedin.com/in/aarav | github.com/aarav',
  },
  summary:
    'Final-year Computer Science undergraduate with strong foundations in distributed systems, machine learning, and software engineering, seeking a research-oriented Master’s degree in Germany.',
  education: [
    {
      degree: 'B.Tech in Computer Science & Engineering',
      institution: 'National Institute of Technology',
      period: 'Aug 2023 – May 2027',
      grade: 'CGPA: 8.6 / 10 (German Grade: 1.7)',
      details: 'Relevant Coursework: Algorithms, Operating Systems, Databases, Machine Learning.',
    },
  ],
  experience: [
    {
      role: 'Software Engineering Intern',
      company: 'TechCorp Solutions',
      period: 'May 2026 – Jul 2026',
      bullets:
        'Built RESTful microservices in Python/FastAPI reducing API latency by 28%.\nAutomated CI/CD test pipelines with Docker and GitHub Actions.',
    },
  ],
  projects: [
    {
      title: 'Distributed Key-Value Store (Raft Consensus)',
      tech: 'Go, gRPC, Docker',
      description: 'Implemented leader election and log replication across 5 fault-tolerant nodes.',
    },
  ],
  skills: 'Python, C++, Go, TypeScript, React, PostgreSQL, Docker, PyTorch, Git, Linux',
  languages: 'English (C1 — IELTS 7.5), German (A2 — Goethe-Zertifikat), Hindi (Native)',
};

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Overview & 2027 Timeline', icon: LayoutDashboard, section: 'Plan' },
  { id: 'courses', label: 'Course Finder', icon: Search, section: 'Plan' },
  { id: 'tracker', label: 'Application Tracker', icon: ClipboardList, section: 'Plan' },
  { id: 'sop', label: 'SOP Builder', icon: FileText, section: 'Build' },
  { id: 'cv', label: 'CV Builder (German/Europass)', icon: UserSquare2, section: 'Build' },
  { id: 'checklist', label: 'Document Checklist', icon: CheckSquare, section: 'Prepare' },
  { id: 'guides', label: 'Uni, Uni-Assist, APS & Visa', icon: BookOpen, section: 'Prepare' },
  { id: 'calculator', label: 'Cost of Living Calculator', icon: Calculator, section: 'Finance' },
  { id: 'community', label: 'Community & Peer Chat', icon: MessagesSquare, section: 'Community' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [studyLevel, setStudyLevel] = useState(() => localStorage.getItem('gm_study_level') || 'masters'); // 'masters' | 'bachelors'
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '');
  const [user, setUser] = useState(null);
  const [syncStatus, setSyncStatus] = useState('local'); // 'local' | 'syncing' | 'synced'
  const fileInputRef = useRef(null);
  const skipNextSyncRef = useRef(false);

  const loadSaved = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };

  const saved = loadSaved();

  const [applications, setApplications] = useState(saved?.applications || []);
  const [checklist, setChecklist] = useState(saved?.checklist || INITIAL_CHECKLIST);
  const [completedMilestones, setCompletedMilestones] = useState(saved?.completedMilestones || []);
  const [sops, setSops] = useState(saved?.sops || DEFAULT_SOP);
  const [activeSopId, setActiveSopId] = useState(saved?.sops?.[0]?.id || 'sop-1');
  const [cv, setCv] = useState(saved?.cv || DEFAULT_CV);

  useEffect(() => {
    localStorage.setItem('gm_study_level', studyLevel);
  }, [studyLevel]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ applications, checklist, completedMilestones, sops, cv })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [applications, checklist, completedMilestones, sops, cv]);

  // Verify saved JWT (or local: token) and load user's workspace
  useEffect(() => {
    if (!token) {
      setUser(null);
      setSyncStatus('local');
      return;
    }

    if (token.startsWith('local:')) {
      const localUser = getLocalUserFromToken(token);
      if (!localUser) {
        localStorage.removeItem(TOKEN_KEY);
        setToken('');
        setUser(null);
        return;
      }
      setUser(localUser);
      const localWs = getLocalWorkspace(localUser.id);
      if (localWs) {
        skipNextSyncRef.current = true;
        if (localWs.applications) setApplications(localWs.applications);
        if (localWs.checklist) setChecklist(localWs.checklist);
        if (localWs.completedMilestones) setCompletedMilestones(localWs.completedMilestones);
        if (localWs.sops?.length) {
          setSops(localWs.sops);
          setActiveSopId(localWs.sops[0].id);
        }
        if (localWs.cv) setCv(localWs.cv);
      }
      setSyncStatus('local');
      return;
    }

    let cancelled = false;
    const hydrateUser = async () => {
      try {
        const meRes = await fetch(`${getApiBase()}/api/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!meRes.ok) {
          localStorage.removeItem(TOKEN_KEY);
          if (!cancelled) {
            setToken('');
            setUser(null);
          }
          return;
        }
        const meData = await meRes.json();
        if (!cancelled) setUser(meData.user);

        const wsRes = await fetch(`${getApiBase()}/api/workspace`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (wsRes.ok && !cancelled) {
          const wsData = await wsRes.json();
          if (wsData.workspace) {
            skipNextSyncRef.current = true;
            if (wsData.workspace.applications) setApplications(wsData.workspace.applications);
            if (wsData.workspace.checklist) setChecklist(wsData.workspace.checklist);
            if (wsData.workspace.completedMilestones) {
              setCompletedMilestones(wsData.workspace.completedMilestones);
            }
            if (wsData.workspace.sops?.length) {
              setSops(wsData.workspace.sops);
              setActiveSopId(wsData.workspace.sops[0].id);
            }
            if (wsData.workspace.cv) setCv(wsData.workspace.cv);
          }
          setSyncStatus('synced');
        }
      } catch {
        // Network offline fallback: keep localStorage working
      }
    };
    hydrateUser();
    return () => {
      cancelled = true;
    };
  }, [token]);

  // Debounced sync to backend (or local account storage) for authenticated users
  useEffect(() => {
    if (!token || !user) return;
    if (skipNextSyncRef.current) {
      skipNextSyncRef.current = false;
      return;
    }
    if (token.startsWith('local:')) {
      saveLocalWorkspace(user.id, { applications, checklist, completedMilestones, sops, cv });
      setSyncStatus('local');
      return;
    }
    setSyncStatus('syncing');
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`${getApiBase()}/api/workspace`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            workspace: { applications, checklist, completedMilestones, sops, cv },
          }),
        });
        if (res.ok) setSyncStatus('synced');
      } catch {
        setSyncStatus('local');
      }
    }, 600);
    return () => clearTimeout(timer);
  }, [applications, checklist, completedMilestones, sops, cv, token, user]);

  const handleAuthSuccess = (newToken, newUser) => {
    localStorage.setItem(TOKEN_KEY, newToken);
    setToken(newToken);
    setUser(newUser);
  };

  const handleLogout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setToken('');
    setUser(null);
    setSyncStatus('local');
  };

  const toggleMilestone = (id) => {
    setCompletedMilestones((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleAddCourseToTracker = (course, intake = 'Winter 2027/28') => {
    if (
      applications.some(
        (a) => a.courseId === course.id && (a.intake || 'Winter 2027/28') === intake
      )
    ) {
      return;
    }
    const defaultDeadline =
      intake === 'Summer 2028' ? '2028-01-15' : course.deadline;
    setApplications((prev) => [
      ...prev,
      {
        id: `app-${Date.now()}`,
        courseId: course.id,
        university: course.university,
        program: course.program,
        city: course.city,
        intake,
        channel: course.channel,
        deadline: defaultDeadline,
        status: 'Shortlisted',
        priority: 'Target',
        tuition: course.tuition,
        portalUrl: course.portalUrl,
        notes: course.notes,
      },
    ]);
  };

  const handleExportBackup = () => {
    const data = { applications, checklist, completedMilestones, sops, cv };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `germany_masters_2027_backup.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const parsed = JSON.parse(evt.target.result);
        if (parsed.applications) setApplications(parsed.applications);
        if (parsed.checklist) setChecklist(parsed.checklist);
        if (parsed.completedMilestones) setCompletedMilestones(parsed.completedMilestones);
        if (parsed.sops?.length) {
          setSops(parsed.sops);
          setActiveSopId(parsed.sops[0].id);
        }
        if (parsed.cv) setCv(parsed.cv);
      } catch {
        alert('Invalid backup JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const currentNav = NAV_ITEMS.find((n) => n.id === activeTab) || NAV_ITEMS[0];

  const renderPage = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <DashboardView
            studyLevel={studyLevel}
            applications={applications}
            checklist={checklist}
            completedMilestones={completedMilestones}
            toggleMilestone={toggleMilestone}
            sops={sops}
            onNavigate={setActiveTab}
          />
        );
      case 'courses':
        return (
          <CourseFinderView
            studyLevel={studyLevel}
            applications={applications}
            onAddCourse={handleAddCourseToTracker}
          />
        );
      case 'tracker':
        return (
          <ApplicationTrackerView
            applications={applications}
            onAdd={(app) => setApplications((p) => [...p, app])}
            onUpdate={(id, patch) =>
              setApplications((p) => p.map((a) => (a.id === id ? { ...a, ...patch } : a)))
            }
            onDelete={(id) => setApplications((p) => p.filter((a) => a.id !== id))}
          />
        );
      case 'sop':
        return (
          <SopBuilderView
            studyLevel={studyLevel}
            sops={sops}
            activeSopId={activeSopId}
            setActiveSopId={setActiveSopId}
            onCreateSop={() => {
              const id = `sop-${Date.now()}`;
              setSops((p) => [
                ...p,
                {
                  id,
                  university: 'New University',
                  program: 'M.Sc. Program',
                  applicantName: cv.personal.fullName || '',
                  intro: '',
                  academics: '',
                  experience: '',
                  whyProgram: '',
                  goals: '',
                },
              ]);
              setActiveSopId(id);
            }}
            onUpdateSop={(id, patch) =>
              setSops((p) => p.map((s) => (s.id === id ? { ...s, ...patch } : s)))
            }
            onDeleteSop={(id) => {
              const remaining = sops.filter((s) => s.id !== id);
              setSops(remaining);
              if (activeSopId === id && remaining[0]) setActiveSopId(remaining[0].id);
            }}
          />
        );
      case 'cv':
        return <CvBuilderView cv={cv} setCv={setCv} />;
      case 'checklist':
        return (
          <ChecklistView
            checklist={checklist}
            onToggle={(id) =>
              setChecklist((p) => p.map((d) => (d.id === id ? { ...d, done: !d.done } : d)))
            }
            onUpdateNote={(id, note) =>
              setChecklist((p) => p.map((d) => (d.id === id ? { ...d, note } : d)))
            }
            onAddDoc={(doc) => setChecklist((p) => [...p, doc])}
            onDeleteDoc={(id) => setChecklist((p) => p.filter((d) => d.id !== id))}
          />
        );
      case 'guides':
        return <GuidesView studyLevel={studyLevel} />;
      case 'calculator':
        return <CostCalculatorView />;
      case 'community':
        return (
          <CommunityChatView
            user={user}
            token={token}
            onOpenAuth={() => setAuthModalOpen(true)}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="app-shell">
      {sidebarOpen && (
        <div className="sidebar-backdrop" onClick={() => setSidebarOpen(false)} />
      )}
      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className="brand">
              <div className="brand-flag" />
              <div>
                <div className="brand-title">Germany Study Hub</div>
                <div className="brand-sub">Bachelor’s & Master’s 2027/28</div>
              </div>
            </div>
            <button
              className="mobile-menu-btn"
              style={{ background: 'transparent', border: 'none', color: '#cbd5e1' }}
              onClick={() => setSidebarOpen(false)}
            >
              <X size={20} />
            </button>
          </div>
          {/* Two Sections Switcher: Bachelor's vs Master's */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '6px',
              marginTop: '14px',
              background: 'rgba(255,255,255,0.06)',
              padding: '4px',
              borderRadius: '10px',
            }}
          >
            {[
              { id: 'bachelors', label: "Bachelor's" },
              { id: 'masters', label: "Master's" },
            ].map((lvl) => (
              <button
                key={lvl.id}
                type="button"
                onClick={() => setStudyLevel(lvl.id)}
                style={{
                  border: 'none',
                  borderRadius: '7px',
                  padding: '6px 8px',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  background: studyLevel === lvl.id ? '#2563eb' : 'transparent',
                  color: studyLevel === lvl.id ? '#ffffff' : '#94a3b8',
                }}
              >
                {lvl.label}
              </button>
            ))}
          </div>
        </div>

        <nav className="sidebar-nav">
          {['Plan', 'Build', 'Prepare', 'Finance', 'Community'].map((sec) => (
            <React.Fragment key={sec}>
              <div className="nav-section-label">{sec}</div>
              {NAV_ITEMS.filter((item) => item.section === sec).map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
                    onClick={() => {
                      setActiveTab(item.id);
                      setSidebarOpen(false);
                    }}
                  >
                    <Icon size={17} />
                    <span>{item.label}</span>
                    {item.id === 'tracker' && applications.length > 0 && (
                      <span className="nav-badge">{applications.length}</span>
                    )}
                  </button>
                );
              })}
            </React.Fragment>
          ))}
        </nav>

        <div className="sidebar-footer">
          <a
            href="https://wa.me/918884986140?text=Hi%2C%20I%20need%20help%20with%20Germany%20Masters%202027%2F28%20applications."
            target="_blank"
            rel="noreferrer"
            className="btn-ghost-dark"
            style={{
              textDecoration: 'none',
              background: 'rgba(22, 163, 74, 0.22)',
              borderColor: 'rgba(34, 197, 94, 0.45)',
              color: '#dcfce7',
            }}
          >
            <MessageCircle size={14} /> WhatsApp Help: 8884986140
          </a>
          <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>
            Auto-saved locally in browser
          </div>
          <div className="sidebar-footer-actions">
            <button className="btn-ghost-dark" onClick={handleExportBackup}>
              <Download size={13} /> Export
            </button>
            <button
              className="btn-ghost-dark"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={13} /> Import
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              style={{ display: 'none' }}
              onChange={handleImportBackup}
            />
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button className="mobile-menu-btn" onClick={() => setSidebarOpen(true)}>
              <Menu size={20} />
            </button>
            <div>
              <div className="page-title">{currentNav.label}</div>
              <div className="page-subtitle">
                Complete Workspace for German {studyLevel === 'bachelors' ? "Bachelor's" : "Master's"} Admissions (WiSe 2027/28 & SoSe 2028)
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <div
              className="hide-mobile"
              style={{
                display: 'inline-flex',
                background: '#f1f5f9',
                padding: '3px',
                borderRadius: '999px',
                border: '1px solid #e2e8f0',
              }}
            >
              {[
                { id: 'bachelors', label: "Bachelor's" },
                { id: 'masters', label: "Master's" },
              ].map((lvl) => (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => setStudyLevel(lvl.id)}
                  style={{
                    border: 'none',
                    borderRadius: '999px',
                    padding: '4px 12px',
                    fontSize: '0.77rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    background: studyLevel === lvl.id ? '#2563eb' : 'transparent',
                    color: studyLevel === lvl.id ? '#ffffff' : '#475569',
                  }}
                >
                  {lvl.label}
                </button>
              ))}
            </div>
            <div className="topbar-pill hide-mobile">WiSe 2027 & SoSe 2028</div>
            {user ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="badge badge-green" title="Synced to your account">
                  <Cloud size={13} />
                  {syncStatus === 'syncing' ? 'Saving...' : user.name}
                </span>
                <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
                  <LogOut size={14} /> Log Out
                </button>
              </div>
            ) : (
              <button className="btn btn-primary btn-sm" onClick={() => setAuthModalOpen(true)}>
                <LogIn size={14} /> Log In / Sign Up
              </button>
            )}
          </div>
        </header>

        <div className="page-container">{renderPage()}</div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="mobile-bottom-nav" aria-label="Quick mobile navigation">
        {[
          { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
          { id: 'courses', label: 'Courses', icon: Search },
          { id: 'tracker', label: 'Tracker', icon: ClipboardList },
          { id: 'sop', label: 'SOP/CV', icon: FileText },
          { id: 'calculator', label: 'Budget', icon: Calculator },
          { id: 'community', label: 'Chat', icon: MessagesSquare },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              className={`mobile-bottom-btn ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
        currentWorkspace={{ applications, checklist, completedMilestones, sops, cv }}
      />

      {/* Floating WhatsApp Support Button */}
      <a
        href="https://wa.me/918884986140?text=Hi%2C%20I%20need%20help%20with%20Germany%20Masters%202027%2F28%20applications."
        target="_blank"
        rel="noreferrer"
        className="whatsapp-fab"
        title="Send a WhatsApp message for help (+91 8884986140)"
      >
        <MessageCircle size={18} />
        <span>Help on WhatsApp</span>
      </a>
    </div>
  );
}
