import axios from 'axios';
import { getToken, readSession } from '../utils/session';

/**
 * Instancia única de Axios para todo el API. Es el único archivo que importa `axios`.
 * Responsable: Jhostin (Persona A)
 *
 * - Interceptor de request: lee el token en cada petición (así login y logout aplican sin recargar)
 *   y envía `Authorization: Bearer <token>` solo si la sesión es vigente. Un token vencido no se envía.
 *   No se agrega ningún otro header: CORS solo admite `Authorization` y `Content-Type`.
 * - El interceptor de respuesta para 401 lo registra AuthProvider (necesita logout()).
 */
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
