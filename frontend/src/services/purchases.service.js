import api from './api';

export const getCurrentWeeklyPurchase = async () => {
  const response = await api.get('/purchases/week/current');
  return response.data;
};

export const saveWeeklyPurchase = async (payload) => {
  const response = await api.post('/purchases', payload);
  return response.data;
};

export const getPurchasesHistory = async () => {
  const response = await api.get('/purchases');
  return response.data;
};

export const getPurchaseDetail = async (id) => {
  const response = await api.get(`/purchases/${id}`);
  return response.data;
};