import React, { createContext, useContext, useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import { Activity, ShieldAlert, Heart, Calendar, FileText, Bot, Bell, Map, LogOut, User as UserIcon, Menu, X, PlusCircle } from 'lucide-react';
import { authAPI, notificationAPI } from './services/api';

// Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import DonorDashboard from './pages/DonorDashboard';
import HospitalDashboard from './pages/HospitalDashboard';
import StaffDashboard from './pages/StaffDashboard';
import ChatbotPage from './pages/ChatbotPage';
import NotificationPage from './pages/NotificationPage';
import MapView from './pages/MapView';

export const AuthContext = createContext(null);

// Protected Route Wrapper
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useContext(AuthContext);
  
  if (loading) {
    return (
      <div class="min-h-screen bg-gray-50 flex items-center justify-center">
        <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-600"></div>
      </div>
    );
  }
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect role-specific users to their proper home dashboards
    return <Navigate to={`/${user.role}`} replace />;
  }
  
  return children;
};

function Navigation() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (user) {
      notificationAPI.listNotifications()
        .then(res => {
          const unread = res.data.filter(n => !n.read_status).length;
          setUnreadCount(unread);
        })
        .catch(err => console.error(err));
    }
  }, [user]);

  if (!user) return null;

  return (
    <nav class="bg-white border-b border-gray-100 sticky top-0 z-50 shadow-sm">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between h-16">
          <div class="flex items-center">
            <Link to="/" class="flex items-center gap-2">
              <Heart class="h-8 w-8 text-red-600 fill-current animate-pulse" />
              <span class="text-xl font-bold tracking-tight font-display text-gray-900">Life<span class="text-red-600">Sync</span> AI</span>
            </Link>
            
            <div class="hidden md:flex items-center ml-8 space-x-1">
              <Link to={`/${user.role}`} class="px-3 py-2 text-sm font-medium text-gray-600 hover:text-red-600 rounded-md transition">
                Dashboard
              </Link>
              <Link to="/map" class="flex items-center gap-1 px-3 py-2 text-sm font-medium text-gray-600 hover:text-red-600 rounded-md transition">
                <Map class="h-4 w-4" /> Map View
              </Link>
              <Link to="/chatbot" class="flex items-center gap-1 px-3 py-2 text-sm font-medium text-gray-600 hover:text-red-600 rounded-md transition">
                <Bot class="h-4 w-4" /> AI Assistant
              </Link>
            </div>
          </div>

          <div class="flex items-center gap-4">
            {/* Notification bell */}
            <Link to="/notifications" class="relative p-2 text-gray-500 hover:text-red-600 rounded-full transition hover:bg-red-50">
              <Bell class="h-5 w-5" />
              {unreadCount > 0 && (
                <span class="absolute top-1.5 right-1.5 h-4 w-4 bg-red-600 text-white rounded-full flex items-center justify-center text-[10px] font-bold">
                  {unreadCount}
                </span>
              )}
            </Link>

            <div class="hidden md:flex items-center gap-3 border-l border-gray-100 pl-4">
              <div class="text-right">
                <div class="text-xs font-semibold text-gray-700 capitalize">{user.role} Account</div>
                <div class="text-[10px] text-gray-400">{user.email}</div>
              </div>
              <button 
                onClick={logout}
                class="p-2 text-gray-500 hover:text-red-600 rounded-full transition hover:bg-red-50"
                title="Logout"
              >
                <LogOut class="h-5 w-5" />
              </button>
            </div>

            {/* Mobile menu trigger */}
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              class="md:hidden p-2 text-gray-500 hover:text-red-600 rounded-lg hover:bg-gray-100"
            >
              {mobileMenuOpen ? <X class="h-6 w-6" /> : <Menu class="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div class="md:hidden bg-white border-b border-gray-200 px-4 pt-2 pb-4 space-y-1">
          <Link 
            to={`/${user.role}`} 
            onClick={() => setMobileMenuOpen(false)}
            class="block px-3 py-2 text-base font-medium text-gray-700 hover:bg-red-50 hover:text-red-600 rounded-md"
          >
            Dashboard
          </Link>
          <Link 
            to="/map" 
            onClick={() => setMobileMenuOpen(false)}
            class="block px-3 py-2 text-base font-medium text-gray-700 hover:bg-red-50 hover:text-red-600 rounded-md"
          >
            Map View
          </Link>
          <Link 
            to="/chatbot" 
            onClick={() => setMobileMenuOpen(false)}
            class="block px-3 py-2 text-base font-medium text-gray-700 hover:bg-red-50 hover:text-red-600 rounded-md"
          >
            AI Assistant
          </Link>
          <div class="border-t border-gray-100 pt-2 mt-2">
            <div class="px-3 py-1.5 text-xs text-gray-400 capitalize">{user.role} - {user.email}</div>
            <button 
              onClick={() => {
                setMobileMenuOpen(false);
                logout();
              }}
              class="w-full text-left block px-3 py-2 text-base font-medium text-red-600 hover:bg-red-50 rounded-md"
            >
              Logout
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Authenticate cached user token
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      authAPI.getMe()
        .then(res => {
          setUser({
            id: res.data.id,
            email: res.data.email,
            role: res.data.role,
            profile: res.data.profile
          });
        })
        .catch(err => {
          console.error(err);
          localStorage.removeItem('token');
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = (token, role, email, userId) => {
    localStorage.setItem('token', token);
    setLoading(true);
    authAPI.getMe()
      .then(res => {
        setUser({
          id: res.data.id,
          email: res.data.email,
          role: res.data.role,
          profile: res.data.profile
        });
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, logout }}>
      <Router>
        <div class="min-h-screen flex flex-col bg-gray-50">
          <Navigation />
          <main class="flex-grow">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={user ? <Navigate to={`/${user.role}`} replace /> : <Login />} />
              <Route path="/register" element={user ? <Navigate to={`/${user.role}`} replace /> : <Register />} />

              {/* Role-Protected Routes */}
              <Route 
                path="/admin" 
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/donor" 
                element={
                  <ProtectedRoute allowedRoles={['donor']}>
                    <DonorDashboard />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/hospital" 
                element={
                  <ProtectedRoute allowedRoles={['hospital']}>
                    <HospitalDashboard />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/staff" 
                element={
                  <ProtectedRoute allowedRoles={['staff']}>
                    <StaffDashboard />
                  </ProtectedRoute>
                } 
              />
              
              {/* Shared Protected Routes */}
              <Route 
                path="/chatbot" 
                element={
                  <ProtectedRoute>
                    <ChatbotPage />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/notifications" 
                element={
                  <ProtectedRoute>
                    <NotificationPage />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/map" 
                element={
                  <ProtectedRoute>
                    <MapView />
                  </ProtectedRoute>
                } 
              />

              {/* Catch-all */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          
          <footer class="bg-gray-950 text-gray-400 py-8 border-t border-gray-900 mt-auto">
            <div class="max-w-7xl mx-auto px-4 text-center sm:px-6 lg:px-8">
              <div class="flex flex-col sm:flex-row justify-between items-center gap-4">
                <div class="flex items-center gap-2">
                  <Heart class="h-6 w-6 text-red-500 fill-current" />
                  <span class="font-bold text-white font-display">LifeSync AI</span>
                </div>
                <div class="text-xs">
                  &copy; {new Date().getFullYear()} LifeSync AI System. Designed for Public Health Infrastructure and Digital Blood Bank Solutions.
                </div>
              </div>
            </div>
          </footer>
        </div>
      </Router>
    </AuthContext.Provider>
  );
}
