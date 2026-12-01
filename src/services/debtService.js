import { api } from '../api/axiosClient';

/**
 * Deudas, saldo, resumen y abonos.
 * Responsable: Persona C
 *
 * Endpoints (base: VITE_API_URL = .../finanzas-personales/rest):
 *   GET    /debts/summary                    → { totalOwed, totalReceivable, overdueDebts[], upcomingDebts[] }
 *   GET    /debts                            → DebtResponse[]
 *   GET    /debts/{id}                       → DebtResponse
 *   POST   /debts                            { counterparty, type, totalAmount, originDate, dueDate, description }
 *   PUT    /debts/{id}                       mismo body
 *   DELETE /debts/{id}                       204 (409 si tiene abonos)
 *   GET    /debts/{id}/balance               → { debtId, totalAmount, paidAmount, pendingAmount, status }
 *   GET    /debts/{debtId}/payments          → { id, debtId, amount, date }[]
 *   POST   /debts/{debtId}/payments          { amount, date }
 *   PUT    /debts/{debtId}/payments/{id}     { amount, date }
 *   DELETE /debts/{debtId}/payments/{id}     204
 *
 * DebtResponse = { id, counterparty, type ('D' | 'A'), totalAmount, originDate, dueDate, description, status ('P' | 'C') }
 */

/** Totales pendientes (debo / me deben) y deudas vencidas y próximas a vencer (30 días). */
export async function getSummary() {
  const res = await api.get('/debts/summary');
  return res.data;
}

/** Todas las deudas del usuario. */
export async function getAll() {
  const res = await api.get('/debts');
  return res.data;
}

/** Una deuda propia (404 si no existe o es ajena). */
export async function getById(id) {
  const res = await api.get(`/debts/${id}`);
  return res.data;
}

/** Crea una deuda; el backend la deja en estado `P`. */
export async function create(body) {
  const res = await api.post('/debts', body);
  return res.data;
}

/** Actualiza una deuda; el backend recalcula el estado. */
export async function update(id, body) {
  const res = await api.put(`/debts/${id}`, body);
  return res.data;
}

/** Elimina una deuda sin abonos. */
export async function remove(id) {
  await api.delete(`/debts/${id}`);
}

/** Total, abonado y pendiente de una deuda. */
export async function getBalance(id) {
  const res = await api.get(`/debts/${id}/balance`);
  return res.data;
}

/** Abonos de una deuda. */
export async function getPayments(debtId) {
  const res = await api.get(`/debts/${debtId}/payments`);
  return res.data;
}

/** Registra un abono (400 si supera el pendiente o la fecha no es válida). */
export async function createPayment(debtId, body) {
  const res = await api.post(`/debts/${debtId}/payments`, body);
  return res.data;
}

/** Corrige un abono; el backend recalcula el estado de la deuda. */
export async function updatePayment(debtId, id, body) {
  const res = await api.put(`/debts/${debtId}/payments/${id}`, body);
  return res.data;
}

/** Elimina un abono; la deuda vuelve a `P` si queda saldo. */
export async function removePayment(debtId, id) {
  await api.delete(`/debts/${debtId}/payments/${id}`);
}
