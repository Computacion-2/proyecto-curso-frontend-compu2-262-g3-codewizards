/**
 * Helpers de autorización sobre el claim `authorities` del JWT.
 * Responsable: Jhostin (Persona A)
 */
export const ROLES = { ADMIN: 'ADMIN', USER: 'USER' };

export const PERMISSIONS = {
  FINANCE_READ: 'FINANCE_READ',
  FINANCE_WRITE: 'FINANCE_WRITE',
  SAVINGS_MANAGE: 'SAVINGS_MANAGE',
};

// TODO: comprobar contra user.authorities (los roles llegan con prefijo ROLE_).
export function hasRole(user, role) {
  return Boolean(user && role);
}

export function hasPermission(user, permission) {
  return Boolean(user && permission);
}
