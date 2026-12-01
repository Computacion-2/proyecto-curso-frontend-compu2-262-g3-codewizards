import { api } from '../api/axiosClient';

// Responsable: Persona B.
export async function getAll(params) {
  const res = await api.get('/transactions', { params });
  return res.data;
}

export async function getById(id) {
  const res = await api.get(`/transactions/${id}`);
  return res.data;
}

export async function create(body) {
  const res = await api.post('/transactions', body);
  return res.data;
}

export async function update(id, body) {
  const res = await api.put(`/transactions/${id}`, body);
  return res.data;
}

export async function remove(id) {
  const res = await api.delete(`/transactions/${id}`);
  return res.data;
}
