import { useEffect, useState } from 'react';
import { FiCheckCircle, FiBookOpen, FiUser } from 'react-icons/fi';
import DashboardCard from '../components/DashboardCard';
import Sidebar from '../components/Sidebar';
import Loader from '../components/Loader';
import { getStudentAttendance } from '../services/apiService';

const StudentDashboard = ({ user, onLogout }) => {
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        const data = await getStudentAttendance();
        setAttendance(data);
      } catch (error) {
        setAttendance(JSON.parse(localStorage.getItem('attendanceRecords') || '[]'));
      } finally {
        setLoading(false);
      }
    };
    fetchAttendance();
  }, []);

  const presentCount = attendance.filter((record) => record.status === 'PRESENT').length;
  const uniqueSubjects = new Set(attendance.map((record) => record.subjectDetails?.subjectId || record.subjectId)).size;
  const totalSubjects = uniqueSubjects || 0;
  const attendanceRate = attendance.length ? 100 : 0;

  return (
    <div className="min-h-screen bg-transparent px-6 py-8 lg:px-10">
      <div className="grid gap-8 xl:grid-cols-[280px_1fr]">
        <Sidebar role="STUDENT" onLogout={onLogout} />
        <main className="space-y-8">
          <section className="glass-panel rounded-[36px] p-8 shadow-glow">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-violet-400 font-bold">Student Dashboard</p>
                <h1 className="mt-3 text-3xl font-extrabold text-white tracking-tight">Hi, {user.fullName}</h1>
                <p className="mt-2 text-sm text-slate-400">
                  Monitor your attendance progress and mark your presence using the session ID assigned by your teacher.
                </p>
              </div>
              <div className="rounded-3xl bg-darkspace-900/40 border border-white/5 px-6 py-4 text-right shadow-glass-inset">
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Role</p>
                <p className="mt-2 text-lg font-bold text-violet-400">Student</p>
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
                <DashboardCard title="Attendance" value={`${attendanceRate}%`} description="Your current attendance rate." accent="sky" />
                <DashboardCard title="Subjects" value={totalSubjects} description="Total registered subjects." accent="emerald" />
                <DashboardCard title="Present" value={presentCount} description="Sessions marked present." accent="violet" />
              </section>

              <section className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
                <div className="glass-panel rounded-[36px] p-8 shadow-glow">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.24em] text-slate-400 font-bold">Attendance Summary</p>
                      <h2 className="mt-3 text-xl font-bold text-white tracking-tight">Your Recent Activity</h2>
                    </div>
                    <FiCheckCircle className="h-7 w-7 text-violet-400" />
                  </div>
                  <div className="mt-6 space-y-4">
                    {attendance.length ? (
                      attendance.slice(-4).reverse().map((record, idx) => (
                        <div key={idx} className="rounded-3xl border border-white/5 bg-darkspace-900/40 p-5 shadow-glass-inset hover:border-white/10 transition">
                          <p className="font-semibold text-white">
                            {record.subjectDetails?.subjectName || 'Session'}
                          </p>
                          <p className="mt-2 text-xs text-slate-400">
                            Session ID: <span className="font-bold text-violet-400">{record.attendanceSession?.sessionId || record.sessionId}</span> • Marked {record.status?.toLowerCase()} on {new Date(record.timestamp).toLocaleString()}
                          </p>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-500">No attendance has been marked yet. Use Mark Attendance to submit a session ID.</p>
                    )}
                  </div>
                </div>

                <div className="glass-panel rounded-[36px] p-8 shadow-glow">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.24em] text-slate-400 font-bold">Profile</p>
                      <h2 className="mt-3 text-xl font-bold text-white tracking-tight">Student Details</h2>
                    </div>
                    <FiUser className="h-7 w-7 text-cyan-400" />
                  </div>
                  <div className="mt-6 grid gap-4">
                    <div className="rounded-3xl border border-white/5 bg-darkspace-900/40 p-5 shadow-glass-inset hover:border-white/10 transition">
                      <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Department</p>
                      <p className="mt-2 text-lg font-bold text-white">{user.department}</p>
                    </div>
                    <div className="rounded-3xl border border-white/5 bg-darkspace-900/40 p-5 shadow-glass-inset hover:border-white/10 transition">
                      <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Semester</p>
                      <p className="mt-2 text-lg font-bold text-white">{user.semester || 'N/A'}</p>
                    </div>
                    <div className="rounded-3xl border border-white/5 bg-darkspace-900/40 p-5 shadow-glass-inset hover:border-white/10 transition">
                      <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Roll Number</p>
                      <p className="mt-2 text-lg font-bold text-white">{user.rollNumber || 'Not provided'}</p>
                    </div>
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

export default StudentDashboard;
