import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthContext } from './AuthContext';
import { setUnauthorizedHandler } from '../api/axiosClient';
import * as authService from '../services/authService';
import useNotification from '../hooks/useNotification';
import { clearToken, readSession, saveToken } from '../utils/session';

// setTimeout no admite esperas mayores a 2^31 - 1 ms (~24,8 días).
const MAX_TIMEOUT_MS = 2 ** 31 - 1;
const EXPIRED_REASON = 'expired';
const EXPIRED_MESSAGE = 'Tu sesión expiró. Inicia sesión de nuevo.';

/**
 * Estado global de la sesión: `{ user, isAuthenticated, login, logout, signedOut }`.
 * Responsable: Jhostin (Persona A)
 *
 * - `login(credentials)`: guarda el token y devuelve los claims (los errores suben a la página).
 * - `logout(reason?)`: sin motivo es el cierre explícito (activa `signedOut`, para que ProtectedRoute
 *   no conserve `state.from`); con `'expired'` (401 o `exp`) avisa y conserva `state.from`.
 * - Cierra la sesión sola al llegar `exp` y ante un 401 de un endpoint protegido (el interceptor vive
 *   en axiosClient; aquí solo se le entrega el handler). La redirección a /login la hace ProtectedRoute.
 */
export default function AuthProvider({ children }) {
  const { notify } = useNotification();
  const [user, setUser] = useState(readSession);
  const [signedOut, setSignedOut] = useState(false);

  const login = useCallback(async (credentials) => {
    const { accessToken } = await authService.login(credentials);
    saveToken(accessToken);
    const claims = readSession();
    setUser(claims);
    setSignedOut(false);
    return claims;
  }, []);

  const logout = useCallback((reason) => {
    clearToken();
    setUser(null);
    setSignedOut(reason !== EXPIRED_REASON);
    if (reason === EXPIRED_REASON) {
      notify(EXPIRED_MESSAGE, 'warning');
    }
  }, [notify]);

  useEffect(() => {
    if (!user) {
      return undefined;
    }
    const delay = Math.min(user.exp * 1000 - Date.now(), MAX_TIMEOUT_MS);
    const timer = setTimeout(() => logout(EXPIRED_REASON), delay);
    return () => clearTimeout(timer);
  }, [user, logout]);

  useEffect(() => {
    setUnauthorizedHandler(() => logout(EXPIRED_REASON));
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  const value = useMemo(
    () => ({ user, isAuthenticated: Boolean(user), login, logout, signedOut }),
    [user, login, logout, signedOut],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}
