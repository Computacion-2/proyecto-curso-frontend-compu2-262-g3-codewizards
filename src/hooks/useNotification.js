import { use } from 'react';
import { NotificationContext } from '../context/NotificationContext';

/** notify(message, severity). Responsable: Jhostin (Persona A) */
export default function useNotification() {
  return use(NotificationContext);
}
