// Hardcoded Classroom Coordinates (Aap apne hisab se change kar sakte hain)
const CLASSROOM_LAT = 19.220764138889
const CLASSROOM_LON = 73.166282638889
const MAX_DISTANCE_METERS = 100; // 100 meters limit

// Distance calculate karne ka formula (Haversine Formula)
const getDistanceInMeters = (lat1, lon1, lat2, lon2) => {
  const R = 6371e3; // Earth's radius in meters
  const rad = Math.PI / 180;
  
  const dLat = (lat2 - lat1) * rad;
  const dLon = (lon2 - lon1) * rad;
  
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * rad) * Math.cos(lat2 * rad) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
            
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  
  return R * c; // Meters mein distance return karega
};