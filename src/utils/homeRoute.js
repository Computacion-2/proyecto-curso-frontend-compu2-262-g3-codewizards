import { PERMISSIONS, ROLES, hasPermission, hasRole } from './authorities';

/**
 * Ruta de inicio de una sesión (RN-15): `/` si tiene FINANCE_READ; si es ADMIN sin finanzas (el ADMIN ya no
 * tiene FINANCE_*), `/admin/currencies`; si no, `/profile`.
 * La usan la redirección de AuthLayout tras el login (o con sesión activa) y los botones
 * de las páginas 403/404.
 * Responsable: Jhostin (Persona A)
 */
export function getHomeRoute(user) {
  if (hasPermission(user, PERMISSIONS.FINANCE_READ)) {
    return '/';
  }
  return hasRole(user, ROLES.ADMIN) ? '/admin/currencies' : '/profile';
}
