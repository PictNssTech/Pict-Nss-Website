import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAdminAuth, adminLogout, fetchAdminProfile } from './adminStore';
import { isLiveModule } from './moduleApi';
import ModuleWorkspace from './components/ModuleWorkspace';
import AuditLog from './components/AuditLog';

// 5 Modules as specified in user requirements and architecture diagram
const MODULES = [
  {
    key: 'activities',
    name: 'Activity Settings',
    shortName: 'Activities',
    description: 'Manage regular NSS activities, awareness drives, and campus initiatives.',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
      </svg>
    )
  },
  {
    key: 'camps',
    name: 'Camp Setting',
    shortName: 'Camps',
    description: 'Manage 7-day residential NSS Special Camp records, schedules, and village initiatives.',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11m16-11v11" />
      </svg>
    )
  },
  {
    key: 'schoolteaching',
    name: 'School Teaching',
    shortName: 'School Teaching',
    description: 'Manage weekly Saturday school teaching sessions, creative workshops, and student activities.',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    )
  },
  {
    key: 'gallery',
    name: 'Gallery Setting',
    shortName: 'Gallery',
    description: 'Manage high-resolution photo gallery across all events and categories.',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    )
  },
  {
    key: 'magazine',
    name: 'Magazine Setting',
    shortName: 'Magazines',
    description: 'Manage digital Samarpan annual magazines, volumes, and page layouts.',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
      </svg>
    )
  },
  // Team settings temporarily disabled for admin UI (updated once a year in src/data/team.js)
  // Kept here so it can be re-enabled later if needed
  /*
  {
    key: 'team',
    name: 'Team Settings',
    shortName: 'Team',
    description: 'Manage Technical Team, Core Team heads, rows, custom roles, and photo uploads.',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    )
  }
  */
];

// Shown to super admins only
const AUDIT_LOG = {
  key: 'audit',
  name: 'Activity Log',
  icon: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  )
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [currentModule, setCurrentModule] = useState(MODULES[0]);
  const [adminUser, setAdminUser] = useState(null);
  const [sessionError, setSessionError] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Check authentication
  useEffect(() => {
    let cancelled = false;
    if (!getAdminAuth()) {
      navigate('/admin/login', { replace: true });
      return undefined;
    }
    // Show the dashboard only after the server confirms the session
    fetchAdminProfile()
      .then((user) => {
        if (!cancelled) setAdminUser(user);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err.status === 401 || !getAdminAuth()) {
          adminLogout();
          navigate('/admin/login', { replace: true });
        } else {
          setSessionError(err.message);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const handleLogout = () => {
    adminLogout();
    navigate('/admin/login');
  };

  if (!adminUser) {
    return (
      <div className="min-h-screen bg-[#f4f6fa] flex flex-col items-center justify-center gap-4 text-sm text-gray-600">
        <p role="status">{sessionError || 'Checking your session...'}</p>
        {sessionError && (
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-4 py-2 rounded-xl bg-secondary text-white font-semibold"
          >
            Try again
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f6fa] flex flex-col font-sans">
      {/* Top Navbar */}
      <header className="bg-secondary text-white sticky top-0 z-30 shadow-md border-b border-white/10">
        <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Left Brand + Mobile Toggle */}
          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shadow">
                <span className="text-secondary font-black text-sm">NSS</span>
              </div>
              <div>
                <h1 className="font-bold text-base tracking-tight leading-tight">PICT NSS Admin</h1>
                <p className="text-[11px] text-primary/80">Content Management System</p>
              </div>
            </div>
          </div>

          {/* Right User Bar & Shortcuts */}
          <div className="flex items-center space-x-3 sm:space-x-4">
            {/* View Public Site in New Tab (Keeps Admin Session Isolated) */}
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white/90 transition-all group"
              title="Open Public Website in a new tab"
            >
              <svg className="w-3.5 h-3.5 text-primary group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
              <span>View Public Site</span>
              <svg className="w-2.5 h-2.5 text-white/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 17l9.2-9.2M17 17V8H8" />
              </svg>
            </a>

            {/* Admin Badge */}
            <div className="flex items-center space-x-2 pl-2 sm:border-l border-white/20 text-xs">
              <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center font-bold text-primary">
                {adminUser.email[0].toUpperCase()}
              </div>
              <div className="hidden md:block text-left">
                <p className="font-semibold text-white leading-tight">{adminUser.name}</p>
                <p className="text-[10px] text-white/60 truncate max-w-[140px] font-mono">{adminUser.email}</p>
              </div>
            </div>

            {/* Logout Button */}
            <button
              type="button"
              onClick={handleLogout}
              className="p-2 sm:px-3 sm:py-1.5 rounded-xl bg-accent/20 hover:bg-accent text-accent hover:text-white text-xs font-bold transition-all flex items-center gap-1.5"
              title="Sign Out"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace Body */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar Backdrop on Mobile */}
        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-black/50 lg:hidden backdrop-blur-xs"
          />
        )}

        {/* Left Sidebar (Matching Diagram) */}
        <aside
          className={`fixed lg:static inset-y-16 lg:inset-y-0 left-0 z-40 w-64 bg-white border-r border-gray-200 flex flex-col justify-between transition-transform duration-300 ease-in-out ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          <div className="p-4 space-y-6 overflow-y-auto">
            {/* Sidebar Section Title */}
            <div>
              <p className="px-3 text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                Administration Modules
              </p>
              <nav className="space-y-1.5">
                {(adminUser.role === 'super_admin' ? [...MODULES, AUDIT_LOG] : MODULES).map((mod) => {
                  const isActive = currentModule.key === mod.key;
                  return (
                    <button
                      key={mod.key}
                      type="button"
                      onClick={() => {
                        setCurrentModule(mod);
                        setSidebarOpen(false);
                      }}
                      className={`w-full flex items-center space-x-3 px-3.5 py-3 rounded-2xl text-xs font-bold transition-all text-left ${
                        isActive
                          ? 'bg-secondary text-white shadow-md shadow-secondary/20'
                          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                      }`}
                    >
                      <span className={isActive ? 'text-primary' : 'text-gray-400'}>
                        {mod.icon}
                      </span>
                      <span>{mod.name}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Quick Guide Card */}
            {currentModule !== AUDIT_LOG && <div className="p-4 rounded-2xl bg-gradient-to-br from-primary/30 to-blue-50 border border-primary/40 text-xs text-secondary space-y-1.5">
              <div className="font-bold flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${isLiveModule(currentModule.key) ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                <span>{isLiveModule(currentModule.key) ? 'Live on the website' : 'Preview Mode'}</span>
              </div>
              <p className="text-[11px] text-gray-600 leading-relaxed">
                {isLiveModule(currentModule.key)
                  ? 'Changes here are saved to the database and shown on the website.'
                  : 'Changes here are saved only in this browser. They are not on the website yet.'}
              </p>
            </div>}
          </div>

          {/* Sidebar Footer */}
          <div className="p-4 border-t border-gray-100 space-y-2">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-gray-50 hover:bg-gray-100 text-xs font-semibold text-gray-700 transition-colors group"
            >
              <svg className="w-4 h-4 text-gray-400 group-hover:text-secondary transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
              <span>View Public Site (New Tab)</span>
            </a>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-xs font-semibold text-red-600 transition-colors"
            >
              <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              <span>Logout & Exit</span>
            </button>
          </div>
        </aside>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-6xl mx-auto">
            {currentModule === AUDIT_LOG ? (
              <AuditLog />
            ) : (
              <ModuleWorkspace
                key={currentModule.key}
                moduleKey={currentModule.key}
                moduleTitle={currentModule.name}
                moduleDescription={currentModule.description}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
