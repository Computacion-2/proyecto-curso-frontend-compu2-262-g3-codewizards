import { jwtDecode } from 'jwt-decode';

/**
 * Lectura y escritura del token en localStorage. Es el único archivo que toca `localStorage['token']`.
 * Responsable: Jhostin (Persona A)
 *
 * El JWT del backend trae: sub (email), accountId, name, authorities
 * (ROLE_ADMIN / ROLE_USER y permisos FINANCE_READ, FINANCE_WRITE, SAVINGS_MANAGE…), iat, exp.
 * La validez real la decide el backend; aquí solo se descarta un token que se sabe inválido o vencido.
 */
export const TOKEN_KEY = 'token';

/** Texto crudo del token guardado (vigente o vencido) o `null`. */
export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

/** Claims del token guardado, o `null` si no hay token, no se puede decodificar o ya venció. */
export function readSession() {
  const token = getToken();
  if (!token) {
    return null;
  }
  try {
    const claims = jwtDecode(token);
    if (!claims.exp || claims.exp * 1000 <= Date.now()) {
      return null;
    }
    return claims;
  } catch {
    return null;
  }
}

export function saveToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}
