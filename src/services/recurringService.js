import { api } from '../api/axiosClient';

// Responsable: Persona B.
export async function getAll(params) {
  const res = await api.get('/recurring-transactions', { params });
  return res.data;
}

export async function getById(id) {
  const res = await api.get(`/recurring-transactions/${id}`);
  return res.data;
}

export async function create(body) {
  const res = await api.post('/recurring-transactions', body);
  return res.data;
}

export async function update(id, body) {
  const res = await api.put(`/recurring-transactions/${id}`, body);
  return res.data;
}

export async function remove(id) {
  const res = await api.delete(`/recurring-transactions/${id}`);
  return res.data;
}

export async function confirm(id, body) {
  const res = await api.post(`/recurring-transactions/${id}/confirm`, body);
  return res.data;
}
