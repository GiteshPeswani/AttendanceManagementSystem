import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { markAttendance, getStudentAttendance } from '../services/apiService';
import Sidebar from '../components/Sidebar';

// Hardcoded Classroom Coordinates (REPLACE with your classroom's exact latitude and longitude)
const CLASSROOM_LAT = 19.236799;
const CLASSROOM_LON = 73.161361;
const MAX_DISTANCE_METERS = 100;

// Haversine formula to compute distance in meters
const getDistanceInMeters = (lat1, lon1, lat2, lon2) => {
  const R = 6371e3; // Earth's radius in meters
  const rad = Math.PI / 180;
  
  const dLat = (lat2 - lat1) * rad;
  const dLon = (lon2 - lon1) * rad;
  
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * rad) * Math.cos(lat2 * rad) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
            
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  
  return R * c; // returns distance in meters
};

const getCurrentCoordinates = () => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Geolocation is not supported by your browser."));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        });
      },
      (error) => {
        reject(error);
      },
      {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0
      }
    );
  });
};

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
    toast.loading("Verifying your location...", { id: "locationVerification" });

    let studentCoords = { latitude: null, longitude: null };
    try {
      studentCoords = await getCurrentCoordinates();
    } catch (err) {
      toast.error("Location access denied or timed out. Please allow location permissions by resetting the site settings (click the lock icon in the URL bar).", { id: "locationVerification", duration: 6000 });
      setLoading(false);
      return;
    }

    // Calculate distance to classroom locally
    const distance = getDistanceInMeters(
      studentCoords.latitude,
      studentCoords.longitude,
      CLASSROOM_LAT,
      CLASSROOM_LON
    );

    console.log(`Student location: Lat ${studentCoords.latitude}, Lon ${studentCoords.longitude}`);
    console.log(`Distance calculated: ${distance.toFixed(1)} meters`);

    // Geofence limit check
    if (distance > MAX_DISTANCE_METERS) {
      toast.error(
        `Location Verification Failed! You are ${Math.round(distance)}m away. Your current coordinates: ${studentCoords.latitude.toFixed(6)}, ${studentCoords.longitude.toFixed(6)}`, 
        { id: "locationVerification", duration: 8000 }
      );
      setLoading(false);
      return;
    }

    toast.success("Location verified!", { id: "locationVerification" });

    try {
      const data = await markAttendance(sessionId.trim());
      setResult(data);
      toast.success('Attendance marked successfully');
      const existing = JSON.parse(localStorage.getItem('attendanceRecords') || '[]');
      localStorage.setItem('attendanceRecords', JSON.stringify([...existing, { sessionId: sessionId.trim(), status: 'PRESENT', timestamp: new Date().toISOString() }]));
      setSessionId('');
      fetchRecords();
    } catch (error) {
      const backendError = error?.response?.data?.["Some error occured"] || error?.response?.data?.message || error?.message || 'Unable to mark attendance.';
      toast.error(backendError, { id: "locationVerification", duration: 5000 });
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
              <div className="rounded-3xl bg-emerald-500/10 border border-emerald-500/20 px-6 py-5">
                <h2 className="text-lg font-bold text-emerald-300 tracking-tight">Attendance Marked</h2>
                <p className="mt-1 text-sm text-slate-200">
                  {typeof result === 'string' ? result : result?.message || 'Your attendance has been marked successfully.'}
                </p>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
};

export default MarkAttendance;
