import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { registerUser } from '../services/apiService';

const departmentOptions = ['IT', 'CS', 'AIDS', 'EXTC', 'AURO'];

const Register = ({ onRegister }) => {
  const [form, setForm] = useState({
    fullName: '',
    emailId: '',
    password: '',
    phone: '',
    department: 'IT',
    role: 'STUDENT',
    rollNumber: '',
    semester: 1,
    employeeId: '',
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const studentMode = useMemo(() => form.role === 'STUDENT', [form.role]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    if (!form.fullName || !form.emailId || !form.password || !form.phone) {
      toast.error('Please fill all required fields.');
      return false;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.emailId)) {
      toast.error('Please provide a valid email address.');
      return false;
    }
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters.');
      return false;
    }
    if (studentMode && (!form.rollNumber || !form.semester)) {
      toast.error('Please enter your roll number and semester.');
      return false;
    }
    if (!studentMode && !form.employeeId) {
      toast.error('Please enter your employee ID.');
      return false;
    }
    return true;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      await registerUser(form);
      const authPayload = {
        fullName: form.fullName,
        emailId: form.emailId,
        password: form.password,
        phone: form.phone,
        department: form.department,
        role: form.role,
        rollNumber: form.rollNumber,
        semester: form.semester,
        employeeId: form.employeeId,
      };
      localStorage.setItem('attendanceRegisteredUser', JSON.stringify(authPayload));
      onRegister(authPayload);
      toast.success('Registration successful! Redirecting...');
      navigate(form.role === 'TEACHER' ? '/teacher/dashboard' : '/student/dashboard');
    } catch (error) {
      const message = error?.response?.data?.message || 'Registration failed. Try again soon.';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-transparent py-20 flex items-center justify-center">
      <div className="mx-auto max-w-6xl w-full px-6">
        <div className="glass-panel rounded-[40px] p-8 sm:p-10 shadow-glow grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-violet-500/10 border border-violet-500/20 px-3 py-1.5 text-xs font-semibold text-violet-400 tracking-wider uppercase">
              Create your account
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">Register for the Attendance System</h1>
            <p className="max-w-xl text-sm leading-relaxed text-slate-400">
              Create a secure account as a student or teacher. You’ll be able to add subjects, create sessions, and mark attendance instantly.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-[24px] border border-white/5 bg-white/5 p-5 shadow-glass-inset">
                <p className="text-xs text-violet-400 font-bold uppercase tracking-wider">Student Benefits</p>
                <p className="mt-2 text-xs text-slate-400 leading-relaxed">Quick attendance marking and performance tracking.</p>
              </div>
              <div className="rounded-[24px] border border-white/5 bg-white/5 p-5 shadow-glass-inset">
                <p className="text-xs text-cyan-400 font-bold uppercase tracking-wider">Teacher Benefits</p>
                <p className="mt-2 text-xs text-slate-400 leading-relaxed">Create subjects, sessions, and share QR tokens with your classroom.</p>
              </div>
            </div>
            <p className="text-xs text-slate-500">
              Already registered? <Link to="/login" className="font-semibold text-violet-400 hover:text-violet-300">Login here</Link>.
            </p>
          </div>

          <div className="rounded-[32px] bg-darkspace-900/40 p-8 border border-white/5 shadow-glass-inset">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 space-y-2">
                  Full Name
                  <input name="fullName" value={form.fullName} onChange={handleChange} placeholder="Jane Doe" className="mt-1" />
                </label>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 space-y-2">
                  Email
                  <input name="emailId" type="email" value={form.emailId} onChange={handleChange} placeholder="jane@example.com" className="mt-1" />
                </label>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 space-y-2">
                  Password
                  <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="••••••••" className="mt-1" />
                </label>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 space-y-2">
                  Phone
                  <input name="phone" type="tel" value={form.phone} onChange={handleChange} placeholder="123-456-7890" className="mt-1" />
                </label>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 space-y-2">
                  Department
                  <select name="department" value={form.department} onChange={handleChange} className="mt-1">
                    {departmentOptions.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 space-y-2">
                  Role
                  <select name="role" value={form.role} onChange={handleChange} className="mt-1">
                    <option value="STUDENT">Student</option>
                    <option value="TEACHER">Teacher</option>
                  </select>
                </label>
              </div>
              {studentMode ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 space-y-2">
                    Roll Number
                    <input name="rollNumber" value={form.rollNumber} onChange={handleChange} placeholder="AB1234" className="mt-1" />
                  </label>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 space-y-2">
                    Semester
                    <input name="semester" type="number" min="1" max="12" value={form.semester} onChange={handleChange} className="mt-1" />
                  </label>
                </div>
              ) : (
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 space-y-2">
                  Employee ID
                  <input name="employeeId" value={form.employeeId} onChange={handleChange} placeholder="EMP-2024" className="mt-1" />
                </label>
              )}
              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-4 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition-all duration-300 hover:scale-[1.02] hover:shadow-violet-500/35 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-600">
                {loading ? 'Registering...' : 'Create Account'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
