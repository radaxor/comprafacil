import axios from 'axios';

const isViteDev =
  window.location.hostname === 'localhost' &&
  window.location.port === '5173';

const apiBaseUrl =
  import.meta.env.VITE_API_URL ||
  (isViteDev ? 'http://localhost:4000/api' : '/api');

const api = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('comprafacil_token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;