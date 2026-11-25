// eslint-disable-next-line no-unused-vars -- se elimina al implementar el primer método
import { api } from '../api/axiosClient';

/**
 * Reportes (solo lectura, FINANCE_READ)
 * Responsable: Persona C
 *
 * Endpoints (base: VITE_API_URL = .../finanzas-personales/rest):
 *   GET /reports/monthly-summary
 *   GET /reports/expenses-by-category?month&year
 *   GET /reports/income-vs-expenses?year
 *   GET /reports/savings-evolution?year
 *
 * TODO: una función async por endpoint que devuelva res.data.
 */
