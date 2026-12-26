import { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import QrScanner from "qr-scanner";
import toast from "react-hot-toast";
import { markAttendance } from "../services/apiService";
import Sidebar from "../components/Sidebar";
import {
  FiCamera,
  FiAlertTriangle,
  FiRefreshCw,
  FiCheckCircle,
  FiArrowRight,
  FiVideoOff
} from "react-icons/fi";

// Hardcoded Classroom Coordinates (REPLACE with your classroom's exact latitude and longitude)
const CLASSROOM_LAT =  19.236820 ;
const CLASSROOM_LON = 73.161500;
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
        enableHighAccuracy: false,
        timeout: 8000,
        maximumAge: 60000
      }
    );
  });
};

const ScanAttendance = ({ onLogout }) => {
  const navigate = useNavigate();
  const [cameras, setCameras] = useState([]);
  const [selectedCameraId, setSelectedCameraId] = useState("");
  const [scannerState, setScannerState] = useState("init"); // 'init', 'scanning', 'success', 'error', 'no-cameras', 'not-supported'
  const [errorMsg, setErrorMsg] = useState("");
  const [isSecure, setIsSecure] = useState(true);
  const [marking, setMarking] = useState(false);

  const videoRef = useRef(null);
  const qrScannerRef = useRef(null);
  const isHandlingScanRef = useRef(false);
  const isInitializingRef = useRef(false);
  const lastErrorLogRef = useRef(0);

  const pushLog = useCallback((message, level = "INFO") => {
    const time = new Date().toLocaleTimeString();
    const entry = `[${time}] [${level}] ${message}`;
    if (level === "ERROR") {
      console.error(`[QR-SCAN] ${entry}`);
    } else {
      console.log(`[QR-SCAN] ${entry}`);
    }
    if (import.meta.env.DEV) {
      fetch("/__scan-log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ level, message })
      }).catch(() => {});
    }
  }, []);

  useEffect(() => {
    // Check if the current context is secure (required for camera access in browsers)
    const secure =
      window.isSecureContext ||
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1";
    setIsSecure(secure);

    if (!secure) {
      setScannerState("not-supported");
      setErrorMsg(
        "Camera scanning is blocked because this page is served over an insecure HTTP connection. Mobile browsers only allow camera access over HTTPS or localhost."
      );
    }
  }, []);

  // Fetch available cameras
  useEffect(() => {
    if (!isSecure) return;

    const getDevices = async () => {
      if (isInitializingRef.current) return;
      isInitializingRef.current = true;
      setScannerState("init");

      try {
        pushLog("Requesting camera list...");
        const devices = await QrScanner.listCameras(true);
        setCameras(devices);
        pushLog(`Found ${devices.length} camera(s): ${devices.map((d) => d.label || d.id).join(", ")}`);

        if (devices && devices.length > 0) {
          const backCam = devices.find(
            (device) =>
              device.label.toLowerCase().includes("back") ||
              device.label.toLowerCase().includes("environment") ||
              device.label.toLowerCase().includes("rear") ||
              device.label.toLowerCase().includes("trừ")
          );
          const defaultCamId = backCam ? backCam.id : devices[0].id;
          setSelectedCameraId(defaultCamId);
        } else {
          setScannerState("no-cameras");
          setErrorMsg("No camera devices found. Make sure your camera is plugged in and enabled.");
        }
      } catch (err) {
        console.error("Error getting camera devices:", err);
        setScannerState("error");
        setErrorMsg(
          "Camera permission denied or camera in use. Please check your browser's site settings and grant camera permissions."
        );
      } finally {
        isInitializingRef.current = false;
      }
    };

    getDevices();
  }, [isSecure]);

  const handleDecodedText = useCallback(async (decodedText) => {
    if (isHandlingScanRef.current) return;
    isHandlingScanRef.current = true;
    pushLog(`QR decoded! Payload: "${decodedText}"`);

    try {
      setMarking(true);
      setScannerState("success");

      if (qrScannerRef.current) {
        qrScannerRef.current.stop();
      }

      toast.loading("Verifying your location...", { id: "attendance" });
      pushLog("Fetching student coordinates...");

      let studentCoords = { latitude: null, longitude: null };
      try {
        studentCoords = await getCurrentCoordinates();
        pushLog(`Coordinates: lat=${studentCoords.latitude.toFixed(6)}, lon=${studentCoords.longitude.toFixed(6)}`);
      } catch (err) {
        const reason =
          err?.code === 1 ? "Location permission denied. Allow location in browser site settings." :
          err?.code === 2 ? "Location unavailable (enable Windows Location Services or check Brave location settings)." :
          err?.code === 3 ? "Location request timed out." :
          err?.message || "Location error.";
        pushLog(`Location error (code=${err?.code}): ${err?.message}`, "ERROR");
        toast.error(reason, { id: "attendance", duration: 6000 });
        setMarking(false);
        isHandlingScanRef.current = false;
        setScannerState("scanning");
        qrScannerRef.current?.start().catch(() => {});
        return;
      }

      const distance = getDistanceInMeters(
        studentCoords.latitude,
        studentCoords.longitude,
        CLASSROOM_LAT,
        CLASSROOM_LON
      );
      pushLog(`Distance from classroom: ${distance.toFixed(1)}m (max ${MAX_DISTANCE_METERS}m)`);

      if (distance > MAX_DISTANCE_METERS) {
        pushLog(`Geofence failed: ${Math.round(distance)}m > ${MAX_DISTANCE_METERS}m`, "ERROR");
        toast.error(
          `Location Verification Failed! You are ${Math.round(distance)}m away. Your current coordinates: ${studentCoords.latitude.toFixed(6)}, ${studentCoords.longitude.toFixed(6)}`,
          { id: "attendance", duration: 8000 }
        );
        setMarking(false);
        setTimeout(() => {
          isHandlingScanRef.current = false;
          setScannerState("scanning");
          qrScannerRef.current?.start().catch(() => {});
        }, 3000);
        return;
      }

      toast.loading("Marking attendance...", { id: "attendance" });
      pushLog(`Calling backend markAttendance("${decodedText.trim()}")...`);
      await markAttendance(decodedText.trim());
      pushLog("Attendance marked successfully!");
      toast.success("Attendance marked successfully!", { id: "attendance" });

      setTimeout(() => {
        navigate("/student/dashboard");
      }, 1500);
    } catch (error) {
      const backendError = error?.response?.data?.["Some error occured"] || error?.response?.data?.message || error?.message || "Unable to mark attendance.";
      pushLog(`Backend markAttendance failed: ${backendError}`, "ERROR");
      toast.error(backendError, { id: "attendance" });
      setMarking(false);
      setTimeout(() => {
        isHandlingScanRef.current = false;
        setScannerState("scanning");
        qrScannerRef.current?.start().catch(() => {});
      }, 2500);
    }
  }, [navigate, pushLog]);

  // Handle QR scanner start/stop
  useEffect(() => {
    if (!isSecure || !selectedCameraId || !videoRef.current) return;

    let cancelled = false;
    const scanner = new QrScanner(
      videoRef.current,
      (result) => {
        const text = typeof result === "string" ? result : result?.data;
        if (text) handleDecodedText(text);
      },
      {
        preferredCamera: selectedCameraId,
        maxScansPerSecond: 15,
        returnDetailedScanResult: true,
        highlightScanRegion: false,
        highlightCodeOutline: false,
        calculateScanRegion: (video) => {
          const vw = video.videoWidth || 640;
          const vh = video.videoHeight || 480;
          const scale = Math.min(1, 720 / Math.max(vw, vh));
          return {
            x: 0,
            y: 0,
            width: vw,
            height: vh,
            downScaledWidth: Math.round(vw * scale),
            downScaledHeight: Math.round(vh * scale)
          };
        },
        onDecodeError: (error) => {
          const now = Date.now();
          if (now - lastErrorLogRef.current > 2000) {
            lastErrorLogRef.current = now;
            const vw = videoRef.current?.videoWidth || 0;
            const vh = videoRef.current?.videoHeight || 0;
            const errText = typeof error === "string" ? error : error?.message || String(error);
            pushLog(`Scanning (${vw}x${vh}): ${errText}`);
          }
        }
      }
    );

    scanner.setInversionMode("both");
    qrScannerRef.current = scanner;

    const startScanner = async () => {
      try {
        pushLog(`Starting QrScanner on camera: ${selectedCameraId}`);
        await scanner.start();
        if (cancelled) {
          scanner.stop();
          scanner.destroy();
          return;
        }
        const vw = videoRef.current?.videoWidth || 0;
        const vh = videoRef.current?.videoHeight || 0;
        pushLog(`Scanner started! Stream resolution: ${vw}x${vh}`);
        setScannerState("scanning");
      } catch (err) {
        if (cancelled) return;
        pushLog(`Error starting scanner: ${err?.message || err}`, "ERROR");
        setScannerState("error");
        setErrorMsg("Could not access the camera. Make sure no other apps are using it.");
      }
    };

    startScanner();

    return () => {
      cancelled = true;
      scanner.stop();
      scanner.destroy();
      if (qrScannerRef.current === scanner) {
        qrScannerRef.current = null;
      }
    };
  }, [selectedCameraId, isSecure, handleDecodedText, pushLog]);

  const handleCameraChange = (event) => {
    setSelectedCameraId(event.target.value);
  };

  return (
    <div className="min-h-screen bg-transparent px-6 py-8 lg:px-10">
      <div className="grid gap-8 xl:grid-cols-[280px_1fr]">
        <Sidebar role="STUDENT" onLogout={onLogout} />
        
        <main className="space-y-8">
          {/* Header Panel */}
          <section className="glass-panel rounded-[36px] p-8 shadow-glow animate-float-slow">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-violet-400 font-bold">
                  Camera Scan
                </p>
                <h1 className="mt-3 text-3xl font-extrabold text-white tracking-tight">
                  Scan QR Attendance
                </h1>
                <p className="mt-2 text-sm text-slate-400">
                  Align the QR code displayed on the teacher's screen inside the box to record attendance.
                </p>
              </div>
              <div className="rounded-3xl bg-darkspace-900/40 border border-white/5 px-6 py-4 text-right shadow-glass-inset">
                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Status</p>
                <p className={`mt-2 text-sm font-bold uppercase tracking-wider ${
                  scannerState === 'scanning' ? 'text-emerald-400 animate-pulse' :
                  scannerState === 'success' ? 'text-violet-400' : 'text-amber-400'
                }`}>
                  {scannerState === 'scanning' ? 'Scanning live' :
                   scannerState === 'success' ? 'Attendance marked' :
                   scannerState === 'init' ? 'Initializing...' : 'Camera Offline'}
                </p>
              </div>
            </div>
          </section>

          {/* Main Scanning Box */}
          <div className="grid gap-8 lg:grid-cols-3">
            <section className="glass-panel rounded-[36px] p-8 shadow-glow lg:col-span-2 flex flex-col justify-between min-h-[480px]">
              
              {/* Camera Selector (Only show if multiple cameras found & state is scan/init) */}
              {cameras.length > 1 && (scannerState === "scanning" || scannerState === "init") && (
                <div className="mb-6">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Switch Camera
                  </label>
                  <select
                    value={selectedCameraId}
                    onChange={handleCameraChange}
                    className="w-full bg-darkspace-900/60 border border-white/5 text-slate-200"
                  >
                    {cameras.map((cam) => (
                      <option key={cam.id} value={cam.id}>
                        {cam.label || `Camera ${cameras.indexOf(cam) + 1}`}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Viewport Box */}
              <div className="relative flex-grow flex items-center justify-center rounded-3xl bg-darkspace-950/60 border border-white/5 overflow-hidden shadow-glass-inset py-6">
                
                {/* QR Scanner Video Target */}
                <div
                  className={`w-full max-w-[440px] aspect-video overflow-hidden rounded-2xl bg-black border border-white/5 transition-all duration-300 ${
                    scannerState === "scanning" ? "opacity-100 scale-100" : "opacity-30 scale-95"
                  }`}
                >
                  <video ref={videoRef} className="w-full h-full object-cover" playsInline muted />
                </div>

                {/* Pulse Scanner UI Layer (only visible while scanning) */}
                {scannerState === "scanning" && (
                  <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                    {/* The Scan Laser Line */}
                    <div className="absolute w-[240px] h-[2px] bg-gradient-to-r from-transparent via-emerald-400 to-transparent animate-pulse shadow-[0_0_15px_#10b981]"></div>
                    
                    {/* Corner Target Box Marks */}
                    <div className="absolute w-[260px] h-[260px] border-2 border-dashed border-emerald-400/20 rounded-2xl">
                      {/* Top-Left Corner */}
                      <div className="absolute -top-[2px] -left-[2px] w-6 h-6 border-t-[3px] border-l-[3px] border-emerald-400 rounded-tl-lg"></div>
                      {/* Top-Right Corner */}
                      <div className="absolute -top-[2px] -right-[2px] w-6 h-6 border-t-[3px] border-r-[3px] border-emerald-400 rounded-tr-lg"></div>
                      {/* Bottom-Left Corner */}
                      <div className="absolute -bottom-[2px] -left-[2px] w-6 h-6 border-b-[3px] border-l-[3px] border-emerald-400 rounded-bl-lg"></div>
                      {/* Bottom-Right Corner */}
                      <div className="absolute -bottom-[2px] -right-[2px] w-6 h-6 border-b-[3px] border-r-[3px] border-emerald-400 rounded-br-lg"></div>
                    </div>
                  </div>
                )}

                {/* State Overlays */}
                {scannerState === "init" && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-darkspace-950/80 backdrop-blur-sm space-y-4">
                    <FiRefreshCw className="h-10 w-10 text-violet-400 animate-spin" />
                    <p className="text-sm font-semibold text-slate-300">Accessing Camera Feed...</p>
                  </div>
                )}

                {scannerState === "success" && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-darkspace-950/80 backdrop-blur-sm space-y-4">
                    <FiCheckCircle className="h-12 w-12 text-violet-400 animate-bounce" />
                    <p className="text-lg font-bold text-white">Scanned QR Code!</p>
                    <p className="text-xs text-slate-400">Recording attendance on backend...</p>
                  </div>
                )}

                {["error", "no-cameras", "not-supported"].includes(scannerState) && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-darkspace-950/90 p-8 text-center space-y-4">
                    {scannerState === "not-supported" ? (
                      <FiVideoOff className="h-12 w-12 text-amber-500" />
                    ) : (
                      <FiAlertTriangle className="h-12 w-12 text-amber-500 animate-bounce" />
                    )}
                    <h3 className="text-md font-bold text-white uppercase tracking-wider">
                      {scannerState === "no-cameras" ? "Camera Not Found" :
                       scannerState === "not-supported" ? "Insecure Context" : "Scanner Error"}
                    </h3>
                    <p className="text-xs text-slate-400 max-w-sm leading-relaxed">{errorMsg}</p>
                    <button
                      onClick={() => navigate("/student/mark-attendance")}
                      className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/5 border border-white/10 px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-white/10"
                    >
                      Type Session ID Manually
                      <FiArrowRight />
                    </button>
                  </div>
                )}

              </div>
              
              <div className="mt-6 text-center text-xs text-slate-500">
                Hold your device steady, centering the QR code inside the green viewport target.
              </div>
            </section>

            {/* Sidebar Guidelines Panel */}
            <section className="glass-panel rounded-[36px] p-8 shadow-glow flex flex-col justify-between">
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-bold text-white tracking-tight">Instructions</h2>
                  <p className="text-xs text-slate-400 mt-1">Simple guide to scan correctly.</p>
                </div>
                
                <div className="space-y-4">
                  <div className="flex gap-4 items-start">
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-violet-500/10 text-xs font-bold text-violet-400 border border-violet-500/20">
                      1
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-200">Point Camera at QR</p>
                      <p className="text-[11px] text-slate-400 mt-1">Position the QR code inside the scanning viewport box.</p>
                    </div>
                  </div>

                  <div className="flex gap-4 items-start">
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-500/10 text-xs font-bold text-cyan-400 border border-cyan-500/20">
                      2
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-200">Ensure Good Lighting</p>
                      <p className="text-[11px] text-slate-400 mt-1">If the room is too dark, make sure the teacher's display is bright enough.</p>
                    </div>
                  </div>

                  <div className="flex gap-4 items-start">
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-fuchsia-500/10 text-xs font-bold text-fuchsia-400 border border-fuchsia-500/20">
                      3
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-200">Wait for Auto-Mark</p>
                      <p className="text-[11px] text-slate-400 mt-1">The app reads the code instantly and sends it to the server.</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 border-t border-white/5 pt-6 space-y-4">
                <div className="rounded-2xl bg-darkspace-900/40 p-4 border border-white/5 text-center">
                  <p className="text-[11px] text-slate-400 font-medium leading-relaxed">
                    Camera not working? You can always type the Session ID manually.
                  </p>
                  <button
                    onClick={() => navigate("/student/mark-attendance")}
                    className="mt-3 w-full inline-flex justify-center items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all"
                  >
                    Enter Manually
                  </button>
                </div>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
};

export default ScanAttendance;