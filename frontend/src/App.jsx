import { useEffect, useState } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import Landing from './pages/Landing';
import Register from './pages/Register';
import Login from './pages/Login';
import TeacherDashboard from './pages/TeacherDashboard';
import StudentDashboard from './pages/StudentDashboard';
import AddSubject from './pages/AddSubject';
import CreateSession from './pages/CreateSession';
import MarkAttendance from './pages/MarkAttendance';
import ProtectedRoute from './components/ProtectedRoute';
import toast from 'react-hot-toast';
import { getCurrentUser, logoutUser } from './services/apiService';
import Loader from './components/Loader';
import ScanAttendance from './pages/ScanAttendance';

const AUTH_STORAGE_KEY = 'attendanceAuth';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const checkSession = async () => {
      try {
        const userData = await getCurrentUser();
        setUser(userData);
      } catch (error) {
        localStorage.removeItem(AUTH_STORAGE_KEY);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    checkSession();
  }, []);

  const saveUser = (userData) => {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(userData));
    setUser(userData);
  };

  const logout = async () => {
    try {
      await logoutUser();
    } catch (e) {
      // Ignore if session already invalid on backend
    }
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setUser(null);
    toast.success('Logged out successfully');
    navigate('/');
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-transparent">
        <Loader />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-transparent text-slate-100">
      <Routes>
        <Route path="/" element={<Landing user={user} />} />
        <Route path="/register" element={<Register onRegister={saveUser} />} />
        <Route path="/login" element={<Login onLogin={saveUser} />} />

        <Route
          path="/teacher/dashboard"
          element={
            <ProtectedRoute user={user} role="TEACHER">
              <TeacherDashboard user={user} onLogout={logout} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/teacher/add-subject"
          element={
            <ProtectedRoute user={user} role="TEACHER">
              <AddSubject onLogout={logout} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/teacher/create-session"
          element={
            <ProtectedRoute user={user} role="TEACHER">
              <CreateSession onLogout={logout} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/dashboard"
          element={
            <ProtectedRoute user={user} role="STUDENT">
              <StudentDashboard user={user} onLogout={logout} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/mark-attendance"
          element={
            <ProtectedRoute user={user} role="STUDENT">
              <MarkAttendance onLogout={logout} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/scan-attendance"
          element={
            <ProtectedRoute user={user} role="STUDENT">
              <ScanAttendance onLogout={logout} />
            </ProtectedRoute>
          }
        />
      </Routes>
    </div>
  );
}

export default App;
