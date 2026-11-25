// eslint-disable-next-line no-unused-vars -- se elimina al implementar el primer método
import { api } from '../api/axiosClient';

/**
 * Presupuestos
 * Responsable: Persona B
 *
 * Endpoints (base: VITE_API_URL = .../finanzas-personales/rest):
 *   GET|POST /budgets   (filtros: month, year)
 *   GET|PUT|DELETE /budgets/{id}
 *   GET /budgets/{id}/execution
 *   GET /budgets/execution
 *   GET /budgets/suggestions
 *   POST /budgets/suggestions/confirm
 *
 * TODO: una función async por endpoint que devuelva res.data.
 */
