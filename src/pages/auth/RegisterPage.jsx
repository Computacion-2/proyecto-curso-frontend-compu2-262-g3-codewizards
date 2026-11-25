import PageHeader from '../../components/PageHeader';

/**
 * Crear cuenta
 * Responsable: Jhostin (Persona A)
 *
 * TODO:
 *  - Formulario de registro (POST /public/auth/register).
 *  - Selects de moneda y programa académico desde los catálogos públicos.
 *  - Errores por campo (ProblemDetail.errors) y 409 si el correo existe.
 *  - Al terminar, redirigir a /login con mensaje de éxito.
 */
export default function RegisterPage() {
  return <PageHeader title="Crear cuenta" />;
}
