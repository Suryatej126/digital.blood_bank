import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8001';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Automatically inject JWT token into requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (email, password, role) => api.post('/api/auth/register', { email, password, role }),
  login: (email, password) => api.post('/api/auth/login', { email, password }),
  getMe: () => api.get('/api/auth/me'),
  getUsers: () => api.get('/api/auth/users'),
};

export const donorAPI = {
  createProfile: (profileData) => api.post('/api/donors/profile', profileData),
  getMe: () => api.get('/api/donors/me'),
  updateProfile: (profileData) => api.put('/api/donors/profile', profileData),
  updateLocation: (lat, lng) => api.post('/api/donors/location', { latitude: lat, longitude: lng }),
  listDonors: () => api.get('/api/donors'),
  logDonation: (donationData) => api.post('/api/donors/donations', donationData),
  getHistory: (donorId) => api.get(`/api/donors/donations/${donorId}`),
};

export const hospitalAPI = {
  createProfile: (profileData) => api.post('/api/hospitals/profile', profileData),
  getMe: () => api.get('/api/hospitals/me'),
  updateProfile: (profileData) => api.put('/api/hospitals/profile', profileData),
  listHospitals: () => api.get('/api/hospitals'),
};

export const inventoryAPI = {
  listBanks: () => api.get('/api/inventory/banks'),
  createBank: (bankData) => api.post('/api/inventory/banks', bankData),
  listStock: (bloodGroup = '', city = '') => {
    let url = '/api/inventory/';
    const params = [];
    if (bloodGroup) params.push(`blood_group=${encodeURIComponent(bloodGroup)}`);
    if (city) params.push(`city=${encodeURIComponent(city)}`);
    if (params.length) url += `?${params.join('&')}`;
    return api.get(url);
  },
  addStock: (stockData) => api.post('/api/inventory/', stockData),
  updateStock: (stockId, stockData) => api.put(`/api/inventory/${stockId}`, stockData),
  clearExpired: () => api.delete('/api/inventory/expired'),
  listAlerts: () => api.get('/api/inventory/alerts'),
};

export const requestAPI = {
  createRequest: (requestData) => api.post('/api/requests/', requestData),
  listRequests: () => api.get('/api/requests/'),
  getEmergencyQueue: () => api.get('/api/requests/emergency-queue'),
  getRecommendations: (requestId) => api.get(`/api/requests/${requestId}/recommendations`),
  updateStatus: (requestId, status, assignedDonorId = null) => api.put(`/api/requests/${requestId}/status`, { status, assigned_donor_id: assignedDonorId }),
};

export const aiAPI = {
  getForecast: (bloodGroup, month, currentStock = 0, hospitalDemand = 50, emergencyFrequency = 5) => {
    return api.get(`/api/ai/forecast?blood_group=${encodeURIComponent(bloodGroup)}&month=${month}&current_stock=${currentStock}&hospital_demand=${hospitalDemand}&emergency_frequency=${emergencyFrequency}`);
  },
  checkEligibility: (age, weight, lastDonationDaysAgo = null, healthConditions = '', recentIllness = '') => {
    let url = `/api/ai/eligibility?age=${age}&weight=${weight}&health_conditions=${encodeURIComponent(healthConditions)}&recent_illness=${encodeURIComponent(recentIllness)}`;
    if (lastDonationDaysAgo !== null) url += `&last_donation_days_ago=${lastDonationDaysAgo}`;
    return api.get(url);
  },
  getRareNetwork: () => api.get('/api/ai/rare-network'),
};

export const chatbotAPI = {
  sendQuery: (queryText) => api.post('/api/chatbot/query', { query: queryText }),
};

export const notificationAPI = {
  listNotifications: () => api.get('/api/notifications/'),
  markRead: (notifId) => api.put(`/api/notifications/${notifId}/read`),
  logDummySMS: (phone, message) => api.post('/api/notifications/dummy-sms-log', { phone, message }),
};

export default api;
