import { use } from 'react';
import { NotificationContext } from '../context/NotificationContext';

/** notify(message, severity). Responsable: Persona A */
export default function useNotification() {
  return use(NotificationContext);
}
