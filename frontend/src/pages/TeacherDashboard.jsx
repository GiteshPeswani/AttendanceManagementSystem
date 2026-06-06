import { useEffect, useState } from 'react';
import { FiBookOpen, FiCalendar, FiActivity } from 'react-icons/fi';
import DashboardCard from '../components/DashboardCard';
import Sidebar from '../components/Sidebar';
import Loader from '../components/Loader';
import { getSubjects, getSessions } from '../services/apiService';

const TeacherDashboard = ({ user, onLogout }) => {
  const [subjects, setSubjects] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [subs, sess] = await Promise.all([getSubjects(), getSessions()]);
        setSubjects(subs);
        setSessions(sess);
      } catch (error) {
        setSubjects(JSON.parse(localStorage.getItem('attendanceSubjects') || '[]'));
        setSessions(JSON.parse(localStorage.getItem('attendanceSessions') || '[]'));
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const recentActivity = sessions.length === 0
    ? ['No sessions created yet.']
    : sessions.slice(-3).map((session) => `Session ${session.sessionId} created for subject ${session.subjectDetails?.subjectName || session.subjectId}`);

  return (
    <div className="min-h-screen bg-transparent px-6 py-8 lg:px-10">
      <div className="grid gap-8 xl:grid-cols-[280px_1fr]">
        <Sidebar role="TEACHER" onLogout={onLogout} />
        <main className="space-y-8">
          <section className="glass-panel rounded-[36px] p-8 shadow-glow">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-violet-400 font-bold">Teacher Dashboard</p>
                <h1 className="mt-3 text-3xl font-extrabold text-white tracking-tight">Hello, {user.fullName}</h1>
                <p className="mt-2 text-sm text-slate-400">
                  Manage subjects, launch attendance sessions, and keep track of classroom activity.
                </p>
              </div>
              <div className="rounded-3xl bg-darkspace-900/40 border border-white/5 px-6 py-4 text-right shadow-glass-inset">
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Your Role</p>
                <p className="mt-2 text-lg font-bold text-violet-400">Teacher</p>
              </div>
            </div>
          </section>

          {loading ? (
            <div className="flex h-64 items-center justify-center rounded-[36px] glass-panel p-8 shadow-glow">
              <Loader />
            </div>
          ) : (
            <>
              <section className="grid gap-6 sm:grid-cols-3">
                <DashboardCard title="Total Subjects" value={subjects.length} description="Subjects you have created." accent="sky" />
                <DashboardCard title="Active Sessions" value={sessions.length} description="Attendance sessions live now." accent="emerald" />
                <DashboardCard title="Recent Events" value={recentActivity.length} description="Latest attendance operations." accent="violet" />
              </section>

              <section className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
                <div className="glass-panel rounded-[36px] p-8 shadow-glow">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.24em] text-slate-400 font-bold">Subjects List</p>
                      <h2 className="mt-3 text-xl font-bold text-white tracking-tight">Your Subjects</h2>
                    </div>
                    <FiBookOpen className="h-7 w-7 text-violet-400" />
                  </div>
                  <div className="mt-6 space-y-4">
                    {subjects.length ? (
                      subjects.map((subject, index) => (
                        <div key={index} className="rounded-3xl border border-white/5 bg-darkspace-900/40 p-5 shadow-glass-inset hover:border-white/10 transition">
                          <p className="font-semibold text-white">{subject.subjectName} ({subject.subjectCode})</p>
                          <p className="mt-2 text-xs text-slate-400">Department: <span className="font-medium text-cyan-400">{subject.department}</span> • Semester <span className="font-medium text-fuchsia-400">{subject.semester}</span></p>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-500">You haven’t added any subjects yet. Head to Add Subject to create your first course.</p>
                    )}
                  </div>
                </div>

                <div className="glass-panel rounded-[36px] p-8 shadow-glow">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.24em] text-slate-400 font-bold">Session Activity</p>
                      <h2 className="mt-3 text-xl font-bold text-white tracking-tight">Recent Sessions</h2>
                    </div>
                    <FiCalendar className="h-7 w-7 text-cyan-400" />
                  </div>
                  <div className="mt-6 space-y-4">
                    {recentActivity.map((item, index) => (
                      <div key={index} className="rounded-3xl border border-white/5 bg-darkspace-900/40 p-5 text-xs text-slate-300 shadow-glass-inset">
                        {item}
                      </div>
                    ))}
                    {!recentActivity.length && <p className="text-xs text-slate-500">No sessions created yet.</p>}
                  </div>
                </div>
              </section>
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default TeacherDashboard;
