import { useEffect, useState } from 'react';
import QRCode from 'react-qr-code';
import toast from 'react-hot-toast';
import { createSession, getSubjects } from '../services/apiService';
import Sidebar from '../components/Sidebar';

const CreateSession = ({ onLogout }) => {
  const [subjectId, setSubjectId] = useState('');
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(false);
  const [subjects, setSubjects] = useState([]);

  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const data = await getSubjects();
        setSubjects(data);
        if (data.length > 0) {
          setSubjectId(data[0].subjectId.toString());
        }
      } catch (error) {
        const fallback = JSON.parse(localStorage.getItem('attendanceSubjects') || '[]');
        setSubjects(fallback);
        if (fallback.length > 0) {
          setSubjectId(fallback[0].subjectId || fallback[0].id);
        }
      }
    };
    fetchSubjects();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!subjectId) {
      toast.error('Subject selection is required.');
      return;
    }
    setLoading(true);
    try {
      const data = await createSession({ subjectId: Number(subjectId) });
      const newSession = {
        sessionId: data?.sessionId || data?.id || Math.floor(1000 + Math.random() * 9000),
        qrToken: data?.qrToken || data?.token || `session-${subjectId}-${Date.now()}`,
        generatedTime: data?.generatedAt || data?.generatedTime || new Date().toISOString(),
        expiryTime: data?.expiresAt || data?.expiryTime || new Date(Date.now() + 60000).toISOString(),
        subjectId,
      };
      setSession(newSession);
      const existing = JSON.parse(localStorage.getItem('attendanceSessions') || '[]');
      localStorage.setItem('attendanceSessions', JSON.stringify([...existing, newSession]));
      toast.success('Attendance session created successfully');
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Unable to create session.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-transparent px-6 py-8 lg:px-10">
      <div className="grid gap-8 xl:grid-cols-[280px_1fr]">
        <Sidebar role="TEACHER" onLogout={onLogout} />
        <main className="space-y-8">
          <section className="glass-panel rounded-[36px] p-8 shadow-glow">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-violet-400 font-bold">Create Session</p>
                <h1 className="mt-3 text-3xl font-extrabold text-white tracking-tight">Generate attendance session</h1>
                <p className="mt-2 text-sm text-slate-400">Choose a subject and issue a new session ID with a QR token.</p>
              </div>
              <div className="rounded-3xl bg-darkspace-900/40 border border-white/5 px-6 py-4 text-right shadow-glass-inset">
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Subjects Available</p>
                <p className="mt-2 text-2xl font-extrabold text-white">{subjects.length}</p>
              </div>
            </div>
          </section>

          <section className="glass-panel rounded-[36px] p-8 shadow-glow">
            <form onSubmit={handleSubmit} className="grid gap-6">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 space-y-2">
                Select Subject
                <select
                  name="subjectId"
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                  className="mt-1"
                >
                  <option value="">-- Choose a Subject --</option>
                  {subjects.map((sub) => (
                    <option key={sub.subjectId || sub.id} value={sub.subjectId || sub.id}>
                      {sub.subjectName} ({sub.subjectCode})
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="submit"
                disabled={loading || !subjectId}
                className="inline-flex w-full items-center justify-center rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-4 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition-all duration-300 hover:scale-[1.02] hover:shadow-violet-500/35 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-600">
                {loading ? 'Creating session...' : 'Create Session'}
              </button>
            </form>
            <div className="mt-6 rounded-3xl border border-white/5 bg-darkspace-900/40 p-5 shadow-glass-inset">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Tip</p>
              <p className="mt-2 text-xs text-slate-500">Select the subject from the list above. A QR code and session ID will be generated upon creation.</p>
            </div>
          </section>

          {session && (
            <section className="glass-panel rounded-[36px] p-8 shadow-glow">
              <h2 className="text-xl font-bold text-white tracking-tight">Session Created</h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-3xl bg-darkspace-900/40 border border-white/5 p-6 shadow-glass-inset">
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Session ID</p>
                  <p className="mt-2 text-xl font-extrabold text-violet-400">{session.sessionId}</p>
                </div>
                <div className="rounded-3xl bg-darkspace-900/40 border border-white/5 p-6 shadow-glass-inset">
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Subject ID</p>
                  <p className="mt-2 text-xl font-extrabold text-cyan-400">{session.subjectId}</p>
                </div>
                <div className="rounded-3xl bg-darkspace-900/40 border border-white/5 p-6 shadow-glass-inset">
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Valid from</p>
                  <p className="mt-2 text-sm text-slate-300 font-medium">{new Date(session.generatedTime).toLocaleString()}</p>
                </div>
                <div className="rounded-3xl bg-darkspace-900/40 border border-white/5 p-6 shadow-glass-inset">
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Expires</p>
                  <p className="mt-2 text-sm text-fuchsia-400 font-semibold">{new Date(session.expiryTime).toLocaleString()}</p>
                </div>
              </div>
              <div className="mt-8 rounded-3xl bg-darkspace-900/40 border border-white/5 p-6 text-center shadow-glass-inset">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-slate-400">QR Code</p>
                <div className="mx-auto mt-6 inline-flex rounded-3xl bg-white p-4 shadow-md transition duration-300 hover:scale-[1.03]">
                  <QRCode  value={session.sessionId.toString()} size={180} />
                </div>
                <p className="mt-5 text-xs text-slate-500">Share this code with your class so students can mark attendance instantly.</p>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
};

export default CreateSession;
