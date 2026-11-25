import PageHeader from '../../components/PageHeader';

/**
 * Iniciar sesión
 * Responsable: Jhostin (Persona A)
 *
 * TODO:
 *  - Formulario email/contraseña con validación.
 *  - login() del AuthProvider y redirección a location.state.from o '/'.
 *  - Mostrar 'Credenciales inválidas.' (401) y botón con loading.
 *  - Enlace a /register.
 */
export default function LoginPage() {
  return <PageHeader title="Iniciar sesión" />;
}
