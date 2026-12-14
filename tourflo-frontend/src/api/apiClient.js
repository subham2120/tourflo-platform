import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 20000,
});

apiClient.interceptors.request.use((config) => {
  const url = config.url || '';
  const isAdminEndpoint = url.startsWith('/admin') || url.includes('/api/admin');
  const token = isAdminEndpoint
    ? localStorage.getItem('tourflo_admin_token')
    : localStorage.getItem('tourflo_user_token');

  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }

  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;

});


export default apiClient;