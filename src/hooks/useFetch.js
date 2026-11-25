import { useState } from 'react';

/**
 * Carga datos de un servicio y expone { data, loading, error, reload }.
 * Responsable: Persona C (lo usan todas las páginas: entregarlo primero)
 *
 * Uso esperado:
 *   const { data, loading, error, reload } = useFetch(() => accountService.getAll(), []);
 *
 * TODO: useEffect que llame a fetcher cuando cambien deps, manejo de loading/error,
 * cancelación con AbortController y función reload().
 */
export default function useFetch(_fetcher, _deps = []) {
  const [data] = useState(null);
  return { data, loading: false, error: null, reload: () => {} };
}
