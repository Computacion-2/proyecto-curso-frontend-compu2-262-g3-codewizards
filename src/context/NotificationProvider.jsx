import { useMemo } from 'react';
import { NotificationContext } from './NotificationContext';

/**
 * Notificaciones globales (Snackbar + Alert de MUI) para éxito y errores del API.
 * Responsable: Jhostin (Persona A)
 *
 * TODO: estado { open, message, severity }, notify(message, severity) y el <Snackbar>.
 */
export default function NotificationProvider({ children }) {
  const value = useMemo(() => ({ notify: () => {} }), []);

  return <NotificationContext value={value}>{children}</NotificationContext>;
}
