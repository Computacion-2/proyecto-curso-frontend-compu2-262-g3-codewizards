import { Navigate, Outlet } from 'react-router';
import useAuth from '../hooks/useAuth';
import { hasPermission, hasRole } from '../utils/authorities';

/** ¿La sesión cumple lo que la ruta exige? Basta uno de `roles`; todos los `permissions`; uno de `anyPermissions`. */
function isAllowed(user, { roles, permissions, anyPermissions }) {
  const hasRoles = !(roles?.length > 0) || roles.some((role) => hasRole(user, role));
  const hasAll = !(permissions?.length > 0) || permissions.every((permission) => hasPermission(user, permission));
  const hasAny = !(anyPermissions?.length > 0)
    || anyPermissions.some((permission) => hasPermission(user, permission));
  return hasRoles && hasAll && hasAny;
}

/**
 * Wrapper de rutas protegidas (autenticación + autorización por rol/permiso).
 * Responsable: Jhostin (Persona A)
 *
 * Uso en el router (los wrappers se anidan: el exterior exige sesión y los interiores, rol o permiso):
 *   { element: <ProtectedRoute />, children: [...] }                              → solo autenticado
 *   { element: <ProtectedRoute roles={[ROLES.ADMIN]} />, children: [...] }        → basta uno de los roles
 *   { element: <ProtectedRoute permissions={[PERMISSIONS.SAVINGS_MANAGE]} />, children: [...] } → todos los permisos
 *   { element: <ProtectedRoute anyPermissions={[PERMISSIONS.FINANCE_READ, PERMISSIONS.CATALOG_ADMIN]} />, ... } → basta uno
 *
 * - Sin sesión → /login.
 * - Sin el rol o los permisos → /forbidden.
 * - Con acceso → <Outlet />.
 * Solo oculta pantallas: la seguridad real la aplica el backend.
 */
export default function ProtectedRoute({ roles, permissions, anyPermissions }) {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!isAllowed(user, { roles, permissions, anyPermissions })) {
    return <Navigate to="/forbidden" replace />;
  }

  return <Outlet />;
}
