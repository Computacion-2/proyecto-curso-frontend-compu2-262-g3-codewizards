import { use } from 'react';
import { NotificationContext } from '../context/NotificationContext';

/**
 * Acceso a las notificaciones globales: `const { notify } = useNotification()`.
 * Responsable: Jhostin (Persona A)
 */
export default function useNotification() {
  const context = use(NotificationContext);
  if (!context) {
    throw new Error('useNotification debe usarse dentro de <NotificationProvider>');
  }
  return context;
}
