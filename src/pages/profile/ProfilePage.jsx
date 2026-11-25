import PageHeader from '../../components/PageHeader';

/**
 * Mi perfil
 * Responsable: Jhostin (Persona A)
 *
 * TODO:
 *  - GET /me y edición de nombre y foto (PUT /me).
 *  - Preferencias: moneda y programa (PUT /me/settings; solo rol USER).
 *  - Cambio de contraseña (PUT /me/password) con confirmación.
 */
export default function ProfilePage() {
  return <PageHeader title="Mi perfil" />;
}
