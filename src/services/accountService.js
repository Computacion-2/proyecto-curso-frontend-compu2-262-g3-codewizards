// eslint-disable-next-line no-unused-vars -- se elimina al implementar el primer método
import { api } from '../api/axiosClient';

/**
 * Cuentas financieras
 * Responsable: Persona B
 *
 * Endpoints (base: VITE_API_URL = .../finanzas-personales/rest):
 *   GET|POST /accounts
 *   GET|PUT|DELETE /accounts/{id}
 *   GET /accounts/{id}/balance
 *   GET /accounts/balance   (saldo consolidado)
 *
 * TODO: una función async por endpoint que devuelva res.data.
 */
