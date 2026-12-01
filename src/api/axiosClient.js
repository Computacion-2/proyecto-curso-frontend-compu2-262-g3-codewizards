import axios from 'axios';
import { clearToken, getToken, readSession } from '../utils/session';

/**
 * Instancia única de Axios para todo el API. Es el único archivo que importa `axios`.
 * Responsable: Jhostin (Persona A)
 *
 * - Interceptor de request: lee el token en cada petición (así login y logout aplican sin recargar)
 *   y envía `Authorization: Bearer <token>` solo si la sesión es vigente. Un token vencido no se envía.
 *   No se agrega ningún otro header: CORS solo admite `Authorization` y `Content-Type`.
 * - Interceptor de response (401), como en el proyecto de clase: un 401 de un endpoint protegido
 *   significa que la sesión ya no sirve (token vencido o alterado, cuenta desactivada). Se borra el
 *   token y se recarga la app en `/login?expired=1`, donde LoginPage muestra el aviso.
 *   El 401 del login significa «Credenciales inválidas.»: no se toca y lo muestra LoginPage.
 */
const LOGIN_URL = '/public/auth/login';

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

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && error.config?.url !== LOGIN_URL) {
      clearToken();
      // BASE_URL mantiene la ruta correcta si la app se despliega bajo una subruta (Tomcat).
      window.location.href = `${import.meta.env.BASE_URL}login?expired=1`;
    }
    return Promise.reject(error);
  },
);
