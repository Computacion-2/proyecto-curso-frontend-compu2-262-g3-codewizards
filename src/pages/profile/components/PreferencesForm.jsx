import { useState } from 'react';
import { Alert, Card, CardContent, Stack, Typography } from '@mui/material';

import LoadingButton from '../../../components/LoadingButton';
import useFetch from '../../../hooks/useFetch';
import useForm from '../../../hooks/useForm';
import useNotification from '../../../hooks/useNotification';
import * as catalogService from '../../../services/catalogService';
import * as profileService from '../../../services/profileService';
import { getErrorMessage, getFieldErrors } from '../../../utils/apiError';
import CatalogSelect from '../../../components/CatalogSelect';

const toProgramOption = (program) => ({ value: String(program.id), label: program.name });
const toCurrencyOption = (currency) => ({ value: currency.code, label: `${currency.name} (${currency.symbol})` });
const NO_PREFERENCES = 'Tu cuenta no tiene preferencias de moneda ni de programa.';
// El backend guarda solo números y no convierte entre monedas: la moneda elegida no cambia los montos.
const CURRENCY_NOTE =
  'Los montos de la aplicación se muestran siempre en pesos colombianos (COP); la moneda elegida es informativa.';

/** Body con exactamente los campos de SettingsRequest; sin programa elegido se envía `null` (lo quita). */
function toBody(values) {
  return {
    academicProgramId: values.academicProgramId === '' ? null : Number(values.academicProgramId),
    currencyCode: values.currencyCode,
  };
}

/**
 * Tarjeta «Preferencias»: moneda y programa académico (`PUT /me/settings`). Solo las cuentas con preferencias
 * (`currencyCode` no nulo, es decir, con rol USER) pueden editarlas; el resto ve un texto explicativo.
 * Responsable: Jhostin (Persona A)
 * Props: profile (respuesta de `GET /me`), onSaved (la página recarga el perfil)
 *
 * Las opciones salen de los catálogos públicos. Sin preferencias no se piden (el `fetcher` responde una lista vacía).
 */
export default function PreferencesForm({ profile, onSaved }) {
  const { notify } = useNotification();
  const hasPreferences = profile.currencyCode !== null;
  const currencies = useFetch(
    () => (hasPreferences ? catalogService.getPublicCurrencies() : Promise.resolve([])),
    [hasPreferences],
  );
  const programs = useFetch(
    () => (hasPreferences ? catalogService.getPublicAcademicPrograms() : Promise.resolve([])),
    [hasPreferences],
  );
  const { values, errors, handleChange, setFieldErrors, handleSubmit } = useForm({
    academicProgramId: String(profile.academicProgramId ?? ''),
    currencyCode: profile.currencyCode ?? '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const catalogsReady = Boolean(currencies.data) && Boolean(programs.data);
  // La moneda se muestra cuando ya están sus opciones: un valor sin opción correspondiente haría que MUI avise.
  const currencyValue = currencies.data ? values.currencyCode : '';

  const save = async (formValues) => {
    setSubmitting(true);
    setFormError('');
    try {
      await profileService.updateSettings(toBody(formValues));
      notify('Preferencias actualizadas.', 'success');
      onSaved();
    } catch (error) {
      if (error.response?.status === 404) {
        // La moneda o el programa ya no existen: se avisa y se vuelven a pedir los catálogos.
        notify(getErrorMessage(error), 'error');
        currencies.reload();
        programs.reload();
      } else {
        setFieldErrors(getFieldErrors(error));
        setFormError(getErrorMessage(error));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card variant="outlined">
      <CardContent>
        <Typography variant="h6" component="h2" gutterBottom>Preferencias</Typography>
        {hasPreferences ? (
          <form noValidate onSubmit={handleSubmit(save)}>
            <Stack spacing={2}>
              {formError ? <Alert severity="error">{formError}</Alert> : null}
              <CatalogSelect
                name="currencyCode"
                label="Moneda"
                value={currencyValue}
                onChange={handleChange}
                error={errors.currencyCode}
                disabled={submitting}
                catalog={currencies}
                toOption={toCurrencyOption}
              />
              <CatalogSelect
                name="academicProgramId"
                label="Programa académico"
                value={values.academicProgramId}
                onChange={handleChange}
                error={errors.academicProgramId}
                disabled={submitting}
                catalog={programs}
                toOption={toProgramOption}
                noneLabel="Sin programa"
              />
              <Typography variant="body2" color="text.secondary">{CURRENCY_NOTE}</Typography>
              <LoadingButton
                type="submit"
                variant="contained"
                loading={submitting}
                disabled={!catalogsReady || Boolean(currencies.error) || Boolean(programs.error)}
                sx={{ alignSelf: 'flex-start' }}
              >
                Guardar cambios
              </LoadingButton>
            </Stack>
          </form>
        ) : (
          <Typography color="text.secondary">{NO_PREFERENCES}</Typography>
        )}
      </CardContent>
    </Card>
  );
}
