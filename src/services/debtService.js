// eslint-disable-next-line no-unused-vars -- se elimina al implementar el primer método
import { api } from '../api/axiosClient';

/**
 * Deudas y abonos
 * Responsable: Persona C
 *
 * Endpoints (base: VITE_API_URL = .../finanzas-personales/rest):
 *   GET /debts/summary
 *   GET|POST /debts
 *   GET|PUT|DELETE /debts/{id}
 *   GET /debts/{id}/balance
 *   GET|POST /debts/{debtId}/payments
 *   GET|PUT|DELETE /debts/{debtId}/payments/{id}
 *
 * TODO: una función async por endpoint que devuelva res.data.
 */
