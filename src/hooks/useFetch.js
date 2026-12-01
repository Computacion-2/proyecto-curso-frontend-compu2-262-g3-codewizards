import { useCallback, useEffect, useRef, useState } from 'react';

const INITIAL_RESULT = { key: null, data: null, error: null };

/**
 * Carga datos de un servicio y expone { data, loading, error, reload }.
 * Responsable: Persona C (lo usan todas las páginas)
 *
 * Uso:
 *   const { data, loading, error, reload } = useFetch(() => accountService.getAll(), []);
 *   const { data } = useFetch(() => transactionService.getAll(filters), [filters]);
 *
 * - `fetcher` devuelve una promesa con los datos (un servicio). Recibe el `AbortSignal` de la petición por si
 *   quiere pasarlo a Axios (`(signal) => api.get('/x', { signal })`); los servicios actuales lo ignoran.
 * - `deps` son los valores de los que depende la carga: primitivos u objetos planos (se comparan por su
 *   contenido, así un objeto de filtros nuevo pero igual no vuelve a pedir los datos).
 * - `loading` es verdadero mientras la petición vigente no ha respondido (en la primera carga, al cambiar
 *   `deps` y tras `reload()`); durante una recarga `data` conserva el valor anterior y `error` es `null`.
 * - Una respuesta de una petición ya reemplazada o de un componente desmontado se descarta.
 * - `error` es el error de Axios tal cual (`getErrorMessage` lo traduce). El 401 lo maneja el interceptor de api/axiosClient.js.
 */
export default function useFetch(fetcher, deps = []) {
  const [reloadCount, setReloadCount] = useState(0);
  const [result, setResult] = useState(INITIAL_RESULT);
  const fetcherRef = useRef(fetcher);
  const requestKey = `${JSON.stringify(deps)}#${reloadCount}`;

  // Siempre se llama a la versión más reciente del fetcher sin que su identidad dispare la carga.
  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    (async () => {
      try {
        const data = await fetcherRef.current(signal);
        if (!signal.aborted) {
          setResult({ key: requestKey, data, error: null });
        }
      } catch (error) {
        if (!signal.aborted) {
          setResult((previous) => ({ key: requestKey, data: previous.data, error }));
        }
      }
    })();

    return () => controller.abort();
  }, [requestKey]);

  const reload = useCallback(() => setReloadCount((count) => count + 1), []);

  const loading = result.key !== requestKey;
  return { data: result.data, loading, error: loading ? null : result.error, reload };
}
