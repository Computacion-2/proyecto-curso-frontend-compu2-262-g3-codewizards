import { useEffect, useState } from 'react';

/**
 * Retrasa un valor (búsquedas y filtros de movimientos) para evitar peticiones repetidas.
 * Responsable: Juan José (Persona B)
 */
export default function useDebounce(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);

  return debounced;
}
