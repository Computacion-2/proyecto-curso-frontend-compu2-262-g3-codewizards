import { api } from '../api/axiosClient';

/**
 * Perfil propio
 * Responsable: Jhostin (Persona A)
 *
 * Endpoints (base: VITE_API_URL = .../finanzas-personales/rest). Todos operan sobre la cuenta del token:
 *   GET /me
 *   PUT /me               (fullName y photo)
 *   PUT /me/settings      (moneda y programa; solo cuentas con rol USER)
 *   PUT /me/password      (204 sin cuerpo)
 */

/** Perfil de la cuenta del token: `{ id, email, fullName, photo, registrationDate, roles, academicProgramId, ... }`. */
export async function getMe() {
  const res = await api.get('/me');
  return res.data;
}

/** Actualiza nombre y foto. Body: `{ fullName, photo }` (`photo` nula o vacía la quita). */
export async function updateMe(body) {
  const res = await api.put('/me', body);
  return res.data;
}

/** Reemplaza moneda y programa. Body: `{ academicProgramId, currencyCode }` (programa nulo lo quita). */
export async function updateSettings(body) {
  const res = await api.put('/me/settings', body);
  return res.data;
}

/** Cambia la contraseña. Body: `{ currentPassword, newPassword, confirmPassword }`. */
export async function changePassword(body) {
  const res = await api.put('/me/password', body);
  return res.data;
}
