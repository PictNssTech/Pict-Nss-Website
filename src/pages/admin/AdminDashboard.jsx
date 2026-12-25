import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../../components/Icon';
import ThemeButton from '../../components/ThemeButton';
import usePageTitle from '../../hooks/usePageTitle';
import { getAdminAuth, adminLogout, fetchAdminProfile } from './adminStore';
import { MAIN_MODULES, AUDIT_LOG } from './modules';
import Sidebar from './components/Sidebar';
import ModuleWorkspace from './components/ModuleWorkspace';
import AuditLog from './components/AuditLog';
import { Spinner } from './components/Notice';

const AdminDashboard = () => {
  usePageTitle('Admin');
  const navigate = useNavigate();
  const [currentModule, setCurrentModule] = useState(MAIN_MODULES[0]);
  const [adminUser, setAdminUser] = useState(null);
  const [sessionError, setSessionError] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Show the dashboard only after the server confirms the session
  useEffect(() => {
    let cancelled = false;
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
      <div className="min-h-screen bg-band flex flex-col items-center justify-center gap-4 px-4 text-center text-sm text-muted">
        {!sessionError && <Spinner />}
        <p role="status">{sessionError || 'Checking your session...'}</p>
        {sessionError && (
          <button type="button" onClick={() => window.location.reload()} className="btn-primary">
            Try again
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-band">
      <header className="sticky top-0 z-40 h-16 px-4 sm:px-6 flex items-center justify-between bg-secondary text-white">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label={sidebarOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={sidebarOpen}
            className="lg:hidden p-2 rounded-lg hover:bg-white/10"
          >
            <Icon name={sidebarOpen ? 'close' : 'menu'} />
          </button>
          <img src="/nss.png" alt="" className="w-9 h-9 rounded-full" />
          <h1 className="font-heading text-lg">PICT NSS Admin</h1>
        </div>
        <div className="min-w-0 pl-4 flex items-center gap-3">
          <div className="text-right text-xs min-w-0">
            <p className="font-semibold truncate">{adminUser.name}</p>
            <p className="text-white/70 truncate">{adminUser.email}</p>
          </div>
          <span className="hidden sm:flex w-9 h-9 items-center justify-center rounded-full bg-white/15"><Icon name="user" /></span>
          <ThemeButton className="p-2 rounded-lg hover:bg-white/10" />
        </div>
      </header>

      <div className="flex">
        {sidebarOpen && <div onClick={() => setSidebarOpen(false)} className="fixed inset-0 z-30 bg-black/50 lg:hidden" />}
        <Sidebar
          open={sidebarOpen}
          current={currentModule}
          isSuperAdmin={adminUser.role === 'super_admin'}
          onSelect={(module) => {
            setCurrentModule(module);
            setSidebarOpen(false);
            window.scrollTo(0, 0);
          }}
          onLogout={handleLogout}
        />
        <div className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
          <div className="max-w-6xl mx-auto">
            {currentModule === AUDIT_LOG ? <AuditLog /> : <ModuleWorkspace key={currentModule.key} module={currentModule} />}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
