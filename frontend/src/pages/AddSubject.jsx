import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { addSubject, getSubjects } from '../services/apiService';
import Sidebar from '../components/Sidebar';
import Loader from '../components/Loader';

const departments = ['IT', 'CS', 'AIDS', 'EXTC', 'AURO'];

const AddSubject = ({ onLogout }) => {
  const [form, setForm] = useState({ subjectName: '', subjectCode: '', department: 'IT', semester: 1 });
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [subjects, setSubjects] = useState([]);

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    try {
      const data = await getSubjects();
      setSubjects(data);
    } catch (error) {
      const fallback = JSON.parse(localStorage.getItem('attendanceSubjects') || '[]');
      setSubjects(fallback);
    } finally {
      setFetching(false);
    }
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.subjectName || !form.subjectCode) {
      toast.error('Please fill subject name and code.');
      return;
    }
    setLoading(true);
    try {
      const data = await addSubject(form);
      const existing = JSON.parse(localStorage.getItem('attendanceSubjects') || '[]');
      localStorage.setItem('attendanceSubjects', JSON.stringify([...existing, { ...form, subjectId: data?.subjectId || data?.id || existing.length + 1 }]));
      toast.success('Subject added successfully');
      setForm({ subjectName: '', subjectCode: '', department: 'IT', semester: 1 });
      fetchSubjects();
    } catch (error) {
      const serverMessage = typeof error?.response?.data === 'string'
        ? error.response.data
        : error?.response?.data?.message;
      toast.error(serverMessage || 'Unable to add subject.');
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
                <p className="text-xs uppercase tracking-[0.24em] text-violet-400 font-bold">Add Subject</p>
                <h1 className="mt-3 text-3xl font-extrabold text-white tracking-tight">Create a new subject</h1>
                <p className="mt-2 text-sm text-slate-455 text-slate-400">Add subject details to make them available for launching sessions.</p>
              </div>
              <div className="rounded-3xl bg-darkspace-900/40 border border-white/5 px-6 py-4 text-right shadow-glass-inset">
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Subjects Saved</p>
                <p className="mt-2 text-2xl font-extrabold text-white">{subjects.length}</p>
              </div>
            </div>
          </section>

          <section className="glass-panel rounded-[36px] p-8 shadow-glow">
            <form onSubmit={handleSubmit} className="grid gap-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 space-y-2">
                  Subject Name
                  <input name="subjectName" value={form.subjectName} onChange={handleChange} placeholder="Database Systems" className="mt-1" />
                </label>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 space-y-2">
                  Subject Code
                  <input name="subjectCode" value={form.subjectCode} onChange={handleChange} placeholder="CS401" className="mt-1" />
                </label>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 space-y-2">
                  Department
                  <select name="department" value={form.department} onChange={handleChange} className="mt-1">
                    {departments.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 space-y-2">
                  Semester
                  <input name="semester" type="number" min="1" max="12" value={form.semester} onChange={handleChange} className="mt-1" />
                </label>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-4 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition-all duration-300 hover:scale-[1.02] hover:shadow-violet-500/35 active:scale-[0.98]">
                {loading ? 'Saving Subject...' : 'Add Subject'}
              </button>
            </form>
          </section>

          <section className="glass-panel rounded-[36px] p-8 shadow-glow">
            <h2 className="text-xl font-bold text-white tracking-tight">Subject Overview</h2>
            <p className="mt-1 text-xs text-slate-400">Review the list of subjects you have configured so far.</p>
            <div className="mt-6 space-y-4">
              {subjects.length ? (
                subjects.map((subject, index) => (
                  <div key={index} className="rounded-3xl border border-white/5 bg-darkspace-900/40 p-5 shadow-glass-inset hover:border-white/10 transition">
                    <p className="font-semibold text-white">{subject.subjectName}</p>
                    <p className="mt-1.5 text-xs text-slate-455 text-slate-400">
                      Code: <span className="font-bold text-violet-400">{subject.subjectCode}</span> • Department: <span className="text-cyan-400 font-medium">{subject.department}</span> • Semester <span className="text-fuchsia-400 font-medium">{subject.semester}</span>
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500">No subjects configured yet. Use the form above to add your first subject.</p>
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default AddSubject;
