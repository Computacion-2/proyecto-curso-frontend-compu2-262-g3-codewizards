import { api } from '../api/axiosClient';

// Responsable: Persona B.
export async function getAll(params) {
  const res = await api.get('/budgets', { params });
  return res.data;
}

export async function getById(id) {
  const res = await api.get(`/budgets/${id}`);
  return res.data;
}

export async function create(body) {
  const res = await api.post('/budgets', body);
  return res.data;
}

export async function update(id, body) {
  const res = await api.put(`/budgets/${id}`, body);
  return res.data;
}

export async function remove(id) {
  const res = await api.delete(`/budgets/${id}`);
  return res.data;
}

export async function getExecution(id) {
  const res = await api.get(`/budgets/${id}/execution`);
  return res.data;
}

export async function getExecutions(params) {
  const res = await api.get('/budgets/execution', { params });
  return res.data;
}

export async function getSuggestions(params) {
  const res = await api.get('/budgets/suggestions', { params });
  return res.data;
}

export async function confirmSuggestions(body) {
  const res = await api.post('/budgets/suggestions/confirm', body);
  return res.data;
}
