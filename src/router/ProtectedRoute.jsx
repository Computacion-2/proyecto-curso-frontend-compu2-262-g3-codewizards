import { Navigate, Outlet, useLocation } from 'react-router';
import useAuth from '../hooks/useAuth';
import { hasPermission, hasRole } from '../utils/authorities';

/**
 * Wrapper de rutas protegidas (autenticación + autorización por rol/permiso).
 * Responsable: Jhostin (Persona A)
 *
 * Uso en el router (los wrappers se anidan: el exterior exige sesión y los interiores, rol o permiso):
 *   { element: <ProtectedRoute />, children: [...] }                              → solo autenticado
 *   { element: <ProtectedRoute roles={[ROLES.ADMIN]} />, children: [...] }        → basta uno de los roles
 *   { element: <ProtectedRoute permissions={[PERMISSIONS.SAVINGS_MANAGE]} />, children: [...] } → todos los permisos
 *
 * - Sin sesión → /login (con `state.from` salvo tras un «Cerrar sesión» explícito, `signedOut`).
 * - Sin el rol o los permisos → /forbidden.
 * - Con acceso → <Outlet />.
 * Solo oculta pantallas: la seguridad real la aplica el backend.
 */
export default function ProtectedRoute({ roles, permissions }) {
  const { user, isAuthenticated, signedOut } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={signedOut ? undefined : { from: location }} />;
  }

  const missingRole = roles?.length > 0 && !roles.some((role) => hasRole(user, role));
  const missingPermission = permissions?.length > 0
    && !permissions.every((permission) => hasPermission(user, permission));
  if (missingRole || missingPermission) {
    return <Navigate to="/forbidden" replace />;
  }

  return <Outlet />;
}
