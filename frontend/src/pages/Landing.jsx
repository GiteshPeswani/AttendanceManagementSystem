import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { FiArrowRight, FiShield, FiUsers, FiCalendar, FiUnlock } from 'react-icons/fi';

const features = [
  {
    icon: <FiShield className="h-6 w-6" />,
    title: 'Secure attendance',
    detail: 'Centralized management with role-based flows and audit-ready records.',
  },
  {
    icon: <FiUsers className="h-6 w-6" />,
    title: 'Teacher & student roles',
    detail: 'Separate dashboards for teachers and students with clean controls.',
  },
  {
    icon: <FiCalendar className="h-6 w-6" />,
    title: 'Quick sessions',
    detail: 'Create attendance sessions and mark attendance with one ID.',
  },
  {
    icon: <FiUnlock className="h-6 w-6" />,
    title: 'Easy access',
    detail: 'Responsive interface built for mobile and desktop comfort.',
  },
];

const Landing = ({ user }) => {
  return (
    <div className="min-h-screen bg-transparent">
      <Navbar user={user} />
      <main className="mx-auto flex max-w-7xl flex-col gap-20 px-6 py-16 lg:px-10">
        <section className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div className="space-y-8 animate-float-slow">
            <span className="inline-flex items-center gap-2 rounded-full bg-violet-500/10 border border-violet-500/20 px-4 py-2 text-xs font-semibold text-violet-400 tracking-wider uppercase">
              ✨ New System Launch
            </span>
            <h1 className="max-w-3xl text-5xl font-extrabold leading-[1.15] text-white sm:text-6xl tracking-tight">
              Attendance management built for <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400 bg-clip-text text-transparent">modern campuses.</span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-slate-400 font-medium">
              Manage registration, subjects, sessions, and attendance with a polished glassmorphic UI powered by React, Tailwind CSS,
              and a Spring Boot backend.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 px-7 py-4 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition duration-300 hover:scale-105 hover:shadow-violet-500/35 active:scale-95">
                Register Now <FiArrowRight />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-7 py-4 text-sm font-medium text-slate-300 transition duration-300 hover:bg-white/10 hover:text-white">
                Login Portal
              </Link>
            </div>
          </div>

          <div className="glass-panel rounded-[40px] p-8 shadow-glow-cyan animate-pulse-slow">
            <div className="rounded-[28px] bg-darkspace-900/40 p-6 border border-white/5 shadow-glass-inset">
              <p className="text-xs uppercase tracking-[0.24em] text-cyan-400 font-bold">Attendance Overview</p>
              <div className="mt-8 grid gap-5 sm:grid-cols-2">
                <div className="rounded-3xl border border-white/5 bg-white/5 p-5 shadow-glass-inset hover:border-white/10 transition">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400 font-semibold">Teachers</p>
                  <p className="mt-3 text-3xl font-extrabold text-white">24</p>
                </div>
                <div className="rounded-3xl border border-white/5 bg-white/5 p-5 shadow-glass-inset hover:border-white/10 transition">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400 font-semibold">Subjects</p>
                  <p className="mt-3 text-3xl font-extrabold text-white">42</p>
                </div>
                <div className="rounded-3xl border border-white/5 bg-white/5 p-5 shadow-glass-inset hover:border-white/10 transition">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400 font-semibold">Sessions</p>
                  <p className="mt-3 text-3xl font-extrabold text-white">17</p>
                </div>
                <div className="rounded-3xl border border-white/5 bg-white/5 p-5 shadow-glass-inset hover:border-white/10 transition">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400 font-semibold">Attendance Rate</p>
                  <p className="mt-3 text-3xl font-extrabold text-cyan-400">96%</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="glass-panel rounded-[36px] p-8 lg:p-10 flex flex-col justify-center">
            <p className="text-xs uppercase tracking-[0.22em] text-violet-400 font-bold">Why choose us</p>
            <h2 className="mt-4 text-3xl font-bold text-white leading-tight tracking-tight">Designed for teachers and students alike.</h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              The system provides a sleek attendance experience, fast session creation for teachers, and easy attendance marking for students.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {features.map((feature) => (
              <div key={feature.title} className="glass-panel glass-panel-hover rounded-[28px] p-6">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-400 border border-violet-500/20">
                  {feature.icon}
                </div>
                <h3 className="mt-5 text-lg font-bold text-white tracking-tight">{feature.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">{feature.detail}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default Landing;
