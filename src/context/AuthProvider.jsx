import { useMemo, useState } from 'react';
import { AuthContext } from './AuthContext';
import { readSession } from '../utils/session';

/**
 * Estado global de la sesión.
 * Responsable: Jhostin (Persona A)
 *
 * TODO:
 *  - login(credentials): authService.login → saveToken → setUser(readSession()).
 *  - logout(): clearToken → setUser(null).
 *  - useEffect que registre el interceptor de respuesta de Axios: 401 → logout().
 */
export default function AuthProvider({ children }) {
  const [user] = useState(readSession);

  const value = useMemo(() => ({ user, isAuthenticated: Boolean(user) }), [user]);

  return <AuthContext value={value}>{children}</AuthContext>;
}
