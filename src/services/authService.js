// eslint-disable-next-line no-unused-vars -- se elimina al implementar el primer método
import { api } from '../api/axiosClient';

/**
 * Autenticación y registro
 * Responsable: Jhostin (Persona A)
 *
 * Endpoints (base: VITE_API_URL = .../finanzas-personales/rest):
 *   POST /public/auth/login     { email, password } → { accessToken }
 *   POST /public/auth/register
 *
 * TODO: una función async por endpoint que devuelva res.data.
 */
