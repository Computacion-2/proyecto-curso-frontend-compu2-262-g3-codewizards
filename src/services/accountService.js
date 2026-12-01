import { api } from '../api/axiosClient';

/**
 * Cuentas financieras
 * Responsable: Persona B. `getAll()` lo agregó C para el selector de aportes de `savings-plans` (C-12);
 * consérvalo al implementar el resto.
 *
 * Endpoints (base: VITE_API_URL = .../finanzas-personales/rest):
 *   GET|POST /accounts
 *   GET|PUT|DELETE /accounts/{id}
 *   GET /accounts/{id}/balance
 *   GET /accounts/balance   (saldo consolidado)
 *
 * TODO (Persona B): el resto de funciones, una async por endpoint que devuelva res.data.
 */

/** Cuentas del usuario: [{ id, name, initialBalance, status ('A' | 'R'), accountTypeId, accountTypeName }]. */
export async function getAll() {
  const res = await api.get('/accounts');
  return res.data;
}
