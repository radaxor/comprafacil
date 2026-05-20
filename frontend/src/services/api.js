import axios from 'axios';

const isViteDev =
  window.location.hostname === 'localhost' &&
  window.location.port === '5173';

const baseURL = isViteDev
  ? 'http://localhost:4000/api'
  : '/api';

const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('comprafacil_token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;