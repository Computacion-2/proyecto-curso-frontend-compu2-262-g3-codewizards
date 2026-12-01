import ErrorPageContent from './components/ErrorPageContent';

/**
 * 403: el usuario no tiene el rol o permiso de la ruta.
 * Responsable: Jhostin (Persona A)
 */
export default function ForbiddenPage() {
  return <ErrorPageContent code="403" message="No tienes permiso para ver esta página." />;
}
