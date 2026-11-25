/**
 * Lectura y escritura del token en localStorage.
 * Responsable: Jhostin (Persona A)
 *
 * El JWT del backend trae: sub (email), accountId, name, authorities
 * (ROLE_ADMIN / ROLE_USER y permisos FINANCE_READ, FINANCE_WRITE, SAVINGS_MANAGE…), iat, exp.
 */
export const TOKEN_KEY = 'token';

// TODO: decodificar con jwt-decode y devolver null si no hay token o está vencido.
export function readSession() {
  return null;
}

export function saveToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}
