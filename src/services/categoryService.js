// eslint-disable-next-line no-unused-vars -- se elimina al implementar el primer método
import { api } from '../api/axiosClient';

/**
 * Categorías (propias y globales)
 * Responsable: Persona B
 *
 * Endpoints (base: VITE_API_URL = .../finanzas-personales/rest):
 *   GET|POST /categories     (global: true exige ADMIN)
 *   GET|PUT|DELETE /categories/{id}
 *
 * TODO: una función async por endpoint que devuelva res.data.
 */
