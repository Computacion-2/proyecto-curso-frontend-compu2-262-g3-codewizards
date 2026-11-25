// eslint-disable-next-line no-unused-vars -- se elimina al implementar el primer método
import { api } from '../api/axiosClient';

/**
 * Movimientos
 * Responsable: Persona B
 *
 * Endpoints (base: VITE_API_URL = .../finanzas-personales/rest):
 *   GET|POST /transactions   (filtros: accountId, categoryId, type, from, to + page, size)
 *   GET|PUT|DELETE /transactions/{id}
 *
 * TODO: una función async por endpoint que devuelva res.data.
 */
