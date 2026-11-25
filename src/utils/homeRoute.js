import { PERMISSIONS, hasPermission } from './authorities';

/**
 * Ruta de inicio de una sesión (RN-15): `/` si tiene FINANCE_READ; si no, `/profile`.
 * La usan el destino tras el login (sin `state.from`), la redirección de AuthLayout
 * con sesión activa y los botones de las páginas 403/404.
 * Responsable: Jhostin (Persona A)
 */
export function getHomeRoute(user) {
  return hasPermission(user, PERMISSIONS.FINANCE_READ) ? '/' : '/profile';
}
