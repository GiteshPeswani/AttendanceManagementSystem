import api from '../api/axios';

export const registerUser = async (payload) => {
  const response = await api.post('/auth/register', payload);
  return response.data;
};

export const loginUser = async (payload) => {
  const params = new URLSearchParams();
  params.append('emailId', payload.emailId);
  params.append('password', payload.password);
  
  const response = await api.post('/login', params, {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  });
  return response.data;
};

export const logoutUser = async () => {
  const response = await api.post('/logout');
  return response.data;
};

export const getCurrentUser = async () => {
  const response = await api.get('/auth/me');
  return response.data;
};

export const addSubject = async (payload) => {
  const response = await api.post('/teacher/addSubject', payload);
  return response.data;
};

export const getSubjects = async () => {
  const response = await api.get('/teacher/subjects');
  return response.data;
};

export const createSession = async (payload) => {
  const response = await api.post('/createSession', payload);
  return response.data;
};

export const getSessions = async () => {
  const response = await api.get('/teacher/sessions');
  return response.data;
};

export const markAttendance = async (sessionId) => {
  const response = await api.post(`/markAttendance/${sessionId}`);
  return response.data;
};

export const getStudentAttendance = async () => {
  const response = await api.get('/student/attendance');
  return response.data;
};
