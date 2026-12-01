import { Alert, Box, CircularProgress, Stack } from '@mui/material';

import useAuth from '../../hooks/useAuth';
import useFetch from '../../hooks/useFetch';
import ErrorAlert from '../../components/ErrorAlert';
import PageHeader from '../../components/PageHeader';
import * as profileService from '../../services/profileService';
import { hasPermission, PERMISSIONS } from '../../utils/authorities';
import PasswordForm from './components/PasswordForm';
import PreferencesForm from './components/PreferencesForm';
import ProfileDataForm from './components/ProfileDataForm';
import ProfileSummary from './components/ProfileSummary';

const CONTENT_SX = { maxWidth: 720 };
const LOADER_SX = { display: 'flex', justifyContent: 'center', py: 6 };

/**
 * Mi perfil: resumen de la cuenta y tres tarjetas para editarla (datos, preferencias y contraseña).
 * Responsable: Jhostin (Persona A)
 *
 * Es la pantalla a la que llega una sesión sin permisos de finanzas (`sin.permisos`): por eso muestra el
 * aviso persistente cuando falta `FINANCE_READ`. Solo exige sesión (ver router.jsx).
 */
export default function ProfilePage() {
  const { user } = useAuth();
  const { data: profile, error, reload } = useFetch(() => profileService.getMe(), []);
  const hasFinanceAccess = hasPermission(user, PERMISSIONS.FINANCE_READ);

  return (
    <>
      <PageHeader title="Mi perfil" />
      <Stack spacing={3} sx={CONTENT_SX}>
        {hasFinanceAccess ? null : (
          <Alert severity="warning">Tu cuenta aún no tiene permisos asignados.</Alert>
        )}
        {error ? <ErrorAlert error={error} onRetry={reload} /> : null}
        {!profile && !error ? (
          <Box sx={LOADER_SX}><CircularProgress /></Box>
        ) : null}
        {profile ? <ProfileSummary profile={profile} /> : null}
        {profile ? <ProfileDataForm profile={profile} onSaved={reload} /> : null}
        {profile ? <PreferencesForm profile={profile} onSaved={reload} /> : null}
        {profile ? <PasswordForm /> : null}
      </Stack>
    </>
  );
}
