import api from './api';

export const getCurrentRate = async () => {
  const response = await api.get('/rates/current');
  return response.data;
};

export const syncBcvRate = async () => {
  const response = await api.post('/rates/sync-bcv');
  return response.data;
};

export const updateManualRate = async (bcv_rate) => {
  const response = await api.post('/rates/manual', { bcv_rate });
  return response.data;
};

export const getRatesHistory = async () => {
  const response = await api.get('/rates/history');
  return response.data;
};