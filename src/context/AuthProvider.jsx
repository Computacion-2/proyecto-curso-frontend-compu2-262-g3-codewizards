import { useCallback, useMemo, useState } from 'react';
import { AuthContext } from './AuthContext';
import * as authService from '../services/authService';
import { clearToken, readSession, saveToken } from '../utils/session';

/**
 * Estado global de la sesión: `{ user, isAuthenticated, login, logout }`.
 * Responsable: Jhostin (Persona A)
 *
 * - `user`: claims del JWT (`readSession`), o `null` sin sesión. Al recargar la página se recupera
 *   desde localStorage.
 * - `login(credentials)`: guarda el token y devuelve los claims (los errores suben a la página).
 * - `logout()`: borra el token; ProtectedRoute redirige a /login.
 * - La sesión vencida o rechazada por el backend la cierra el interceptor de 401 de `axiosClient`.
 * `useCallback` y `useMemo` mantienen las mismas funciones y el mismo objeto entre renders, para que
 * los componentes que leen el contexto no se vuelvan a pintar sin necesidad.
 */
export default function AuthProvider({ children }) {
  const [user, setUser] = useState(readSession);

  const login = useCallback(async (credentials) => {
    const { accessToken } = await authService.login(credentials);
    saveToken(accessToken);
    const claims = readSession();
    setUser(claims);
    return claims;
  }, []);

  const logout = useCallback(() => {
    clearToken();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, isAuthenticated: Boolean(user), login, logout }),
    [user, login, logout],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}
