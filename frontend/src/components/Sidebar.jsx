import { NavLink } from 'react-router-dom';
import {
  FiGrid,
  FiBookOpen,
  FiCalendar,
  FiCheckCircle,
  FiLogOut,
  FiCamera
} from 'react-icons/fi';

const Sidebar = ({ role, onLogout }) => {
  const baseClass =
    'flex items-center gap-3 rounded-2xl px-4 py-3 text-slate-400 transition-all duration-300 hover:bg-white/5 hover:text-white';

  const activeClass =
    'bg-gradient-to-r from-violet-600/15 to-indigo-600/15 border-l-2 border-violet-500 font-semibold text-white shadow-glass-inset';

  return (
    <aside className="w-full max-w-[280px] glass-panel p-5 xl:h-[calc(100vh-40px)] xl:sticky xl:top-5 rounded-[32px]">
      <div className="mb-8 px-2">
        <p className="text-xs uppercase tracking-[0.24em] text-violet-400 font-bold">
          Dashboard
        </p>
        <h2 className="mt-3 text-xl font-semibold text-white tracking-tight">
          Quick Access
        </h2>
      </div>

      <nav className="flex flex-col gap-2">
        <NavLink
          to={`/${role.toLowerCase()}/dashboard`}
          className={({ isActive }) =>
            `${baseClass} ${isActive ? activeClass : ''}`
          }
        >
          <FiGrid className="text-lg" />
          Dashboard
        </NavLink>

        {role === 'TEACHER' ? (
          <>
            <NavLink
              to="/teacher/add-subject"
              className={({ isActive }) =>
                `${baseClass} ${isActive ? activeClass : ''}`
              }
            >
              <FiBookOpen className="text-lg" />
              Add Subject
            </NavLink>

            <NavLink
              to="/teacher/create-session"
              className={({ isActive }) =>
                `${baseClass} ${isActive ? activeClass : ''}`
              }
            >
              <FiCalendar className="text-lg" />
              Create Session
            </NavLink>
          </>
        ) : (
          <>
            <NavLink
              to="/student/mark-attendance"
              className={({ isActive }) =>
                `${baseClass} ${isActive ? activeClass : ''}`
              }
            >
              <FiCheckCircle className="text-lg" />
              Mark Attendance
            </NavLink>

            <NavLink
              to="/student/scan-attendance"
              className={({ isActive }) =>
                `${baseClass} ${isActive ? activeClass : ''}`
              }
            >
              <FiCamera className="text-lg" />
              Scan QR Attendance
            </NavLink>
          </>
        )}
      </nav>

      <button
        onClick={onLogout}
        className="mt-8 flex w-full items-center justify-center gap-2 rounded-2xl bg-white/5 border border-white/5 px-4 py-3 text-slate-300 transition hover:bg-white/10 hover:text-white hover:shadow-soft"
      >
        <FiLogOut />
        Logout
      </button>
    </aside>
  );
};

export default Sidebar;