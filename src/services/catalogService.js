// eslint-disable-next-line no-unused-vars -- se elimina al implementar el primer método
import { api } from '../api/axiosClient';

/**
 * Catálogos públicos y su administración (ADMIN)
 * Responsable: Jhostin (Persona A)
 *
 * Endpoints (base: VITE_API_URL = .../finanzas-personales/rest):
 *   GET  /public/currencies, /public/currencies/{code}
 *   GET  /public/academic-programs, /public/academic-programs/{id}
 *   POST|PUT|DELETE /currencies[/{code}]          (ADMIN)
 *   POST|PUT|DELETE /academic-programs[/{id}]      (ADMIN)
 *   GET|POST|PUT|DELETE /account-types[/{id}]     (lectura FINANCE_READ, escritura ADMIN)
 *
 * TODO: una función async por endpoint que devuelva res.data.
 */
