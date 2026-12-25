import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';

// Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';

// Pages
import Home from './pages/Home';
import Activities from './pages/Activities';
import ActivityYear from './pages/ActivityYear';
import ActivityDetails from './pages/ActivityDetails';
import Camps from './pages/Camps';
import CampYear from './pages/CampYear';
import CampDetails from './pages/CampDetails';
import SchoolTeaching from './pages/SchoolTeaching';
import SchoolTeachingDetails from './pages/SchoolTeachingDetails';
import BlogList from './pages/BlogList';
import BlogDetail from './pages/BlogDetail';
import Gallery from './pages/Gallery';
import Team from './pages/Team';
import Magazine from './pages/Magazine';
import NotFound from './pages/NotFound';

// Admin Pages & Auth Guard
import AdminLogin from './pages/admin/AdminLogin';
import AdminOtp from './pages/admin/AdminOtp';
import AdminDashboard from './pages/admin/AdminDashboard';
import { getAdminAuth } from './pages/admin/adminStore';

const ProtectedAdminRoute = ({ children }) => {
  const auth = getAdminAuth();
  if (!auth) {
    return <Navigate to="/admin/login" replace />;
  }
  return children;
};

// Every new page starts at the top. Choices made on a list page keep the scroll position.
const ScrollToTop = () => {
  const location = useLocation();

  React.useEffect(() => {
    if (!location.state?.keepScroll) window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [location.key, location.state]);

  return null;
};

function AppContent() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <div className="App min-h-screen flex flex-col">
      {/* Navigation Bar (hidden on dedicated admin portal views) */}
      {!isAdminRoute && <Navbar />}

      {/* Main Content Area */}
      <main className="relative flex-grow">
        <Routes>
          {/* Home Page */}
          <Route path="/" element={<Home />} />

          {/* Activities Routes */}
          <Route path="/activities" element={<Activities />} />
          <Route path="/activities/:year" element={<ActivityYear />} />
          <Route path="/activities/:year/:id" element={<ActivityDetails />} />

          {/* Camps Routes */}
          <Route path="/camps" element={<Camps />} />
          <Route path="/camps/:year" element={<CampYear />} />
          <Route path="/camps/:year/:id" element={<CampDetails />} />

          {/* School Teaching */}
          <Route path="/schoolteaching" element={<SchoolTeaching />} />
          <Route path="/schoolteaching/:id" element={<SchoolTeachingDetails />} />

          {/* Blogs Routes */}
          <Route path="/blogs" element={<BlogList />} />
          <Route path="/blogs/:id" element={<BlogDetail />} />

          {/* Magazine Page */}
          <Route path="/magazine" element={<Magazine />} />

          {/* Gallery Page */}
          <Route path="/gallery" element={<Gallery />} />

          {/* Team Page */}
          <Route path="/team" element={<Team />} />

          {/* Admin Control Routes (Protected) */}
          <Route
            path="/admin"
            element={
              <ProtectedAdminRoute>
                <AdminDashboard />
              </ProtectedAdminRoute>
            }
          />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedAdminRoute>
                <AdminDashboard />
              </ProtectedAdminRoute>
            }
          />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/verify-otp" element={<AdminOtp />} />

          {/* 404 Not Found - Catch all unmatched routes */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      {/* Footer (hidden on dedicated admin portal views) */}
      {!isAdminRoute && <Footer />}
    </div>
  );
}

function App() {
  return (
    <Router>
      <ScrollToTop />
      <AppContent />
    </Router>
  );
}

export default App;
