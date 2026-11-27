import axios from 'axios';
import { getToken, readSession } from '../utils/session';

/**
 * Instancia única de Axios para todo el API. Es el único archivo que importa `axios`.
 * Responsable: Jhostin (Persona A)
 *
 * - Interceptor de request: lee el token en cada petición (así login y logout aplican sin recargar)
 *   y envía `Authorization: Bearer <token>` solo si la sesión es vigente. Un token vencido no se envía.
 *   No se agrega ningún otro header: CORS solo admite `Authorization` y `Content-Type`.
 * - Interceptor de response (401): se registra una sola vez, aquí. No conoce la sesión: avisa al
 *   handler que `AuthProvider` entrega con `setUnauthorizedHandler` (necesita logout()).
 */
const LOGIN_URL = '/public/auth/login';

let unauthorizedHandler = null;

/** Registra (o quita con `null`) la función que se ejecuta ante un 401 de un endpoint protegido. */
export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  if (readSession() !== null) {
    config.headers.Authorization = `Bearer ${getToken()}`;
  }
  return config;
});

// El 401 del login significa «Credenciales inválidas.»: no es una sesión expirada. Con el token ya
// borrado por el primer 401, las respuestas 401 simultáneas no disparan el handler otra vez.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isUnauthorized = error.response?.status === 401;
    if (isUnauthorized && error.config?.url !== LOGIN_URL && getToken() !== null && unauthorizedHandler) {
      unauthorizedHandler();
    }
    return Promise.reject(error);
  },
);
