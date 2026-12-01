import ErrorPageContent from './components/ErrorPageContent';

/**
 * 404: ruta inexistente.
 * Responsable: Jhostin (Persona A)
 */
export default function NotFoundPage() {
  return <ErrorPageContent code="404" message="La página que buscas no existe." />;
}
