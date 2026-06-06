import { Link } from 'react-router-dom';
import { FiLogIn, FiUserPlus } from 'react-icons/fi';

const Navbar = ({ user }) => {
  return (
    <header className="sticky top-0 z-30 border-b border-white/5 bg-darkspace-900/50 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-center gap-3 text-slate-100 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-600 text-white font-bold tracking-wider shadow-glow transition group-hover:scale-105">
            AMS
          </div>
          <div>
            <p className="font-semibold tracking-tight text-white transition group-hover:text-violet-400">AttendanceMS</p>
            <p className="text-[10px] uppercase tracking-[0.15em] text-slate-500">Modern Portal</p>
          </div>
        </Link>

        <div className="flex items-center gap-3">
          {user ? (
            <span className="rounded-full bg-white/5 border border-white/5 px-4 py-2 text-sm text-slate-300 shadow-glass-inset">
              Hello, <span className="font-semibold text-violet-400">{user.fullName}</span>
            </span>
          ) : (
            <>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white">
                <FiLogIn /> Login
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:scale-105 active:scale-95">
                <FiUserPlus /> Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
