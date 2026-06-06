import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { markAttendance, getStudentAttendance } from '../services/apiService';
import Sidebar from '../components/Sidebar';

const MarkAttendance = ({ onLogout }) => {
  const [sessionId, setSessionId] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [records, setRecords] = useState([]);

  useEffect(() => {
    fetchRecords();
  }, []);

  const fetchRecords = async () => {
    try {
      const data = await getStudentAttendance();
      setRecords(data);
    } catch (error) {
      const fallback = JSON.parse(localStorage.getItem('attendanceRecords') || '[]');
      setRecords(fallback);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!sessionId.trim()) {
      toast.error('Please enter a session ID.');
      return;
    }
    setLoading(true);
    try {
      const data = await markAttendance(sessionId.trim());
      setResult(data);
      toast.success('Attendance marked successfully');
      const existing = JSON.parse(localStorage.getItem('attendanceRecords') || '[]');
      localStorage.setItem('attendanceRecords', JSON.stringify([...existing, { sessionId: sessionId.trim(), status: 'PRESENT', timestamp: new Date().toISOString() }]));
      setSessionId('');
      fetchRecords();
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Unable to mark attendance.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-transparent px-6 py-8 lg:px-10">
      <div className="grid gap-8 xl:grid-cols-[280px_1fr]">
        <Sidebar role="STUDENT" onLogout={onLogout} />
        <main className="space-y-8">
          <section className="glass-panel rounded-[36px] p-8 shadow-glow">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-violet-400 font-bold">Mark Attendance</p>
                <h1 className="mt-3 text-3xl font-extrabold text-white tracking-tight">Submit your session ID</h1>
                <p className="mt-2 text-sm text-slate-400">Enter the session ID provided by your teacher to mark yourself present.</p>
              </div>
              <div className="rounded-3xl bg-darkspace-900/40 border border-white/5 px-6 py-4 text-right shadow-glass-inset">
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Recent Records</p>
                <p className="mt-2 text-2xl font-extrabold text-white">{records.length}</p>
              </div>
            </div>
          </section>

          <section className="glass-panel rounded-[36px] p-8 shadow-glow">
            <form onSubmit={handleSubmit} className="space-y-6">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 space-y-2">
                Session ID
                <input
                  value={sessionId}
                  onChange={(e) => setSessionId(e.target.value)}
                  placeholder="Enter session ID (e.g. 1)"
                  type="text"
                  className="mt-1"
                />
              </label>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-4 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition-all duration-300 hover:scale-[1.02] hover:shadow-violet-500/35 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-600">
                {loading ? 'Marking attendance...' : 'Mark Attendance'}
              </button>
            </form>
            <div className="mt-6 rounded-3xl border border-white/5 bg-darkspace-900/40 p-5 shadow-glass-inset">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Quick Note</p>
              <p className="mt-2 text-xs text-slate-500">Use the exact session ID from the teacher’s attendance board to record your presence.</p>
            </div>
          </section>

          {result && (
            <section className="glass-panel rounded-[36px] p-8 shadow-glow">
              <h2 className="text-xl font-bold text-white tracking-tight">Attendance Result</h2>
              <p className="mt-1 text-xs text-slate-400">The backend response is shown below for verification.</p>
              <pre className="mt-6 overflow-x-auto rounded-3xl bg-darkspace-900/60 border border-white/5 p-5 text-xs text-slate-350 shadow-glass-inset text-slate-300">{JSON.stringify(result, null, 2)}</pre>
            </section>
          )}
        </main>
      </div>
    </div>
  );
};

export default MarkAttendance;
