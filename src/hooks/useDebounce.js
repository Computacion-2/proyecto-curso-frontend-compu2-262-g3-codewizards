import { useState } from 'react';

/**
 * Retrasa un valor (búsquedas y filtros de movimientos).
 * Responsable: Persona B
 *
 * TODO: useEffect con setTimeout(delay) que actualice el valor y limpie el timer.
 */
export default function useDebounce(value, _delay = 400) {
  const [debounced] = useState(value);
  return debounced;
}
