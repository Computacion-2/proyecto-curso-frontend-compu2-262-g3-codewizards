import { Outlet } from 'react-router';

/**
 * Wrapper de rutas protegidas (autenticación + autorización por rol/permiso).
 * Responsable: Jhostin (Persona A)
 *
 * Uso en el router:
 *   { element: <ProtectedRoute />, children: [...] }                              → solo autenticado
 *   { element: <ProtectedRoute roles={['ADMIN']} />, children: [...] }            → por rol
 *   { element: <ProtectedRoute permissions={['SAVINGS_MANAGE']} />, children: [...] } → por permiso
 *
 * TODO:
 *  - Sin sesión → <Navigate to="/login" replace state={{ from: location }} />.
 *  - Sin el rol/permiso → <Navigate to="/forbidden" replace />.
 *  - Con acceso → <Outlet />.
 */
export default function ProtectedRoute(_props) {
  return <Outlet />;
}
