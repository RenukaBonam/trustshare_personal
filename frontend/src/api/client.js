import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const requestUrl = error.config?.url || '';
      
      // DEBUG LOG
      console.log('--- 401 ERROR ---');
      console.log('Failed URL:', requestUrl);
      
      if (!requestUrl.includes('/auth/verify-password')) {
        console.log('Logging out because it was not verify-password');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        const path = window.location.pathname;
        if (!['/login', '/register', '/'].includes(path)) {
          window.location.href = '/login';
        }
      } else {
        console.log('Ignored 401 from verify-password');
      }
    }
    return Promise.reject(error);
  }
);
export default api;