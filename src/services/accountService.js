import { api } from '../api/axiosClient';

/**
 * Cuentas financieras
 * Responsable: Juan José (Persona B). `getAll` mantiene compatibilidad sin argumentos para `savings-plans` (C-12).
 */

/** Cuentas del usuario (filtro opcional `{ status: 'A' | 'R' }`): `FinancialAccountResponse[]`. */
export async function getAll(params) {
  const res = await api.get('/accounts', { params });
  return res.data;
}

/** Cuenta por id: `FinancialAccountResponse`. */
export async function getById(id) {
  const res = await api.get(`/accounts/${id}`);
  return res.data;
}

/** Crea una cuenta: `{ accountTypeId, name, initialBalance }`. */
export async function create(body) {
  const res = await api.post('/accounts', body);
  return res.data;
}

/** Actualiza una cuenta: `{ accountTypeId, name, status }`. */
export async function update(id, body) {
  const res = await api.put(`/accounts/${id}`, body);
  return res.data;
}

/** Elimina una cuenta sin historial. */
export async function remove(id) {
  const res = await api.delete(`/accounts/${id}`);
  return res.data;
}

/** Saldo de una cuenta: `{ accountId, initialBalance, transactionsNet, activeContributions, currentBalance }`. */
export async function getBalance(id) {
  const res = await api.get(`/accounts/${id}/balance`);
  return res.data;
}

/** Saldo consolidado de cuentas activas: `{ totalBalance, accounts }`. */
export async function getConsolidatedBalance() {
  const res = await api.get('/accounts/balance');
  return res.data;
}
