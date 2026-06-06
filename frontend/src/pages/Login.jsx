import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { loginUser, getCurrentUser } from '../services/apiService';

const Login = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleFallbackLogin = () => {
    const stored = localStorage.getItem('attendanceRegisteredUser');
    if (!stored) {
      throw new Error('No registered user found. Please register first.');
    }
    const user = JSON.parse(stored);
    if (user.emailId !== email || user.password !== password) {
      throw new Error('Email or password is incorrect.');
    }
    return user;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      let user;
      try {
        await loginUser({ emailId: email, password });
        user = await getCurrentUser();
      } catch (apiError) {
        user = handleFallbackLogin();
      }
      onLogin(user);
      toast.success('Login successful!');
      navigate(user.role === 'TEACHER' ? '/teacher/dashboard' : '/student/dashboard');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-transparent py-20 flex items-center justify-center">
      <div className="mx-auto max-w-4xl w-full px-6">
        <div className="glass-panel rounded-[40px] p-8 sm:p-10 shadow-glow grid gap-10 lg:grid-cols-[1fr_0.9fr] lg:items-center">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-violet-500/10 border border-violet-500/20 px-3 py-1.5 text-xs font-semibold text-violet-400 tracking-wider uppercase">
              Welcome Back
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">Login to Attendance Management</h1>
            <p className="max-w-xl text-sm leading-relaxed text-slate-400">
              Securely access your teacher or student dashboard. If the backend login endpoint is unavailable, local demo authentication will be used.
            </p>
            <p className="text-xs text-slate-500">
              New here? <Link to="/register" className="font-semibold text-violet-400 hover:text-violet-300">Create an account</Link>.
            </p>
          </div>
          <div className="rounded-[32px] bg-darkspace-900/40 p-8 border border-white/5 shadow-glass-inset">
            <form onSubmit={handleSubmit} className="space-y-5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 space-y-2">
                Email Address
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  type="email"
                  placeholder="jane@example.com"
                  className="mt-1"
                />
              </label>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 space-y-2">
                Password
                <input
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  type="password"
                  placeholder="••••••••"
                  className="mt-1"
                />
              </label>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-4 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition-all duration-300 hover:scale-[1.02] hover:shadow-violet-500/35 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-600">
                {loading ? 'Signing in…' : 'Login'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
