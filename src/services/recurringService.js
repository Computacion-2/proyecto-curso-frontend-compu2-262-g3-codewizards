// eslint-disable-next-line no-unused-vars -- se elimina al implementar el primer método
import { api } from '../api/axiosClient';

/**
 * Movimientos recurrentes
 * Responsable: Persona B
 *
 * Endpoints (base: VITE_API_URL = .../finanzas-personales/rest):
 *   GET|POST /recurring-transactions
 *   GET|PUT|DELETE /recurring-transactions/{id}
 *   POST /recurring-transactions/{id}/confirm
 *
 * TODO: una función async por endpoint que devuelva res.data.
 */
