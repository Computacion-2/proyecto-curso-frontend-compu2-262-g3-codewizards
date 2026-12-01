import { api } from '../api/axiosClient';

/**
 * Autenticación y registro (endpoints públicos).
 * Responsable: Jhostin (Persona A)
 *
 * Endpoints (base: VITE_API_URL = .../finanzas-personales/rest):
 *   POST /public/auth/login     { email, password } → { accessToken }
 *   POST /public/auth/register  { email, fullName, password, confirmPassword,
 *                                 academicProgramId?, currencyCode? } → perfil creado (sin token)
 */

/** Intercambia correo y contraseña por un token de acceso. */
export async function login(credentials) {
  const res = await api.post('/public/auth/login', credentials);
  return res.data;
}

/** Crea una cuenta USER. No inicia sesión: la persona debe hacer login después. */
export async function register(body) {
  const res = await api.post('/public/auth/register', body);
  return res.data;
}
