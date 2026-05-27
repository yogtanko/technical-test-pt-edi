const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// API Client Helper
const request = async (endpoint, options = {}) => {
  const url = `${API_URL}${endpoint}`;
  
  // Set headers
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers
  };

  const response = await fetch(url, { ...options, headers });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Terjadi kesalahan sistem');
  }

  return data;
};

export const api = {
  // Check backend health & message
  getHealth: () => request('/api/health'),
  getMessage: () => request('/api/message'),

  // Authentication endpoints
  login: (email, password) => request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  }),
  
  signup: (email, password) => request('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  }),

  getProfile: () => request('/api/auth/me'),

  // Admin endpoints
  getAllBiodata: () => request('/api/admin/biodata'),
  getBiodataDetail: (id) => request(`/api/admin/biodata/${id}`),
  updateBiodata: (id, data) => request(`/api/admin/biodata/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),
  deleteBiodata: (id) => request(`/api/admin/biodata/${id}`, {
    method: 'DELETE'
  }),

  // Candidate/User endpoints
  getUserBiodata: () => request('/api/biodata'),
  saveUserBiodata: (data) => request('/api/biodata', {
    method: 'POST',
    body: JSON.stringify(data)
  })
};
