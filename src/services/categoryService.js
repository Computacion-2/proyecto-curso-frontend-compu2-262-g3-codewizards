import { api } from '../api/axiosClient';

/**
 * Categorías (propias y globales)
 * Responsable: Juan José (Persona B)
 */

/** Categorías visibles para el usuario (filtro opcional `{ type: 'I' | 'G' }`): `CategoryResponse[]`. */
export async function getAll(params) {
  const res = await api.get('/categories', { params });
  return res.data;
}

/** Categoría por id: `CategoryResponse`. */
export async function getById(id) {
  const res = await api.get(`/categories/${id}`);
  return res.data;
}

/** Crea una categoría: `{ name, type, global? }`. */
export async function create(body) {
  const res = await api.post('/categories', body);
  return res.data;
}

/** Actualiza una categoría: `{ name, type }`. */
export async function update(id, body) {
  const res = await api.put(`/categories/${id}`, body);
  return res.data;
}

/** Elimina una categoría sin usos. */
export async function remove(id) {
  const res = await api.delete(`/categories/${id}`);
  return res.data;
}
