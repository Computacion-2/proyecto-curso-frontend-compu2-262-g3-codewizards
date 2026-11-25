import axios from 'axios';

/**
 * Instancia única de Axios para todo el API.
 * Responsable: Jhostin (Persona A)
 *
 * TODO:
 *  - Interceptor de request: leer el token (utils/session) y enviar `Authorization: Bearer <token>`.
 *  - El interceptor de respuesta para 401 se registra en AuthProvider (necesita logout()).
 */
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: { 'Content-Type': 'application/json' },
});
