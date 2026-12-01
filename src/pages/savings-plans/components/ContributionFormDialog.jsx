import { useState } from 'react';
import { Alert, MenuItem, Stack, TextField } from '@mui/material';

import * as accountService from '../../../services/accountService';
import * as savingsPlanService from '../../../services/savingsPlanService';
import useFetch from '../../../hooks/useFetch';
import useForm from '../../../hooks/useForm';
import useNotification from '../../../hooks/useNotification';
import FormDialog from '../../../components/FormDialog';
import { getErrorMessage, getFieldErrors } from '../../../utils/apiError';
import { todayInBogota } from '../../../utils/format';

/** Solo lo obvio, con los mensajes del backend (RN-13). Sin cuentas que elegir, no se llama al API (CA-29). */
function validate(values) {
  const errors = {};
  if (!values.financialAccountId) {
    errors.financialAccountId = 'La cuenta financiera es obligatoria.';
  }
  if (!(Number(values.amount) > 0)) {
    errors.amount = 'El monto debe ser mayor que cero.';
  }
  if (!values.date) {
    errors.date = 'La fecha es obligatoria.';
  }
  return errors;
}

/** Body con exactamente los campos de PlanContributionRequest (RN-12). */
function toBody(values) {
  return { financialAccountId: Number(values.financialAccountId), amount: Number(values.amount), date: values.date };
}

/** Selector de cuentas activas (RN-10): «{nombre} ({tipo})»; deshabilitado mientras cargan. */
function AccountSelect({ value, onChange, error, accounts, loading, disabled }) {
  return (
    <TextField
      select label="Cuenta" name="financialAccountId" value={value} onChange={onChange}
      error={Boolean(error)} helperText={loading ? 'Cargando cuentas…' : error}
      disabled={disabled || loading} required autoFocus
    >
      {accounts.map((account) => (
        <MenuItem key={account.id} value={String(account.id)}>
          {`${account.name} (${account.accountTypeName})`}
        </MenuItem>
      ))}
    </TextField>
  );
}

/**
 * Diálogo para registrar un aporte. Pide las cuentas al montarse (C-13); la sección lo monta solo mientras
 * está abierto, así cada apertura empieza con un formulario nuevo.
 * Responsable: Persona C
 * Props: planId, onClose, onSaved()
 */
export default function ContributionFormDialog({ planId, onClose, onSaved }) {
  const { notify } = useNotification();
  const accountsFetch = useFetch(() => accountService.getAll(), []);
  const { values, errors, handleChange, setFieldErrors, handleSubmit } = useForm({
    financialAccountId: '',
    amount: '',
    date: todayInBogota(),
  });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  // Datos derivados en el render (sin efecto): cuentas activas y mensaje del error de cuentas.
  const activeAccounts = (accountsFetch.data ?? []).filter((account) => account.status === 'A');
  const accountsMessage = accountsFetch.error ? getErrorMessage(accountsFetch.error) : '';
  const noActiveAccounts = !accountsFetch.loading && !accountsFetch.error && activeAccounts.length === 0;

  const save = async (formValues) => {
    const clientErrors = validate(formValues);
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }
    setSubmitting(true);
    setFormError('');
    try {
      await savingsPlanService.createContribution(planId, toBody(formValues));
      notify('Aporte registrado.', 'success');
      onSaved();
    } catch (error) {
      const status = error.response?.status;
      if (status === 403 || status === 404) {
        notify(getErrorMessage(error), status === 403 ? 'warning' : 'error');
        // 404: el recurso ya no existe; onSaved cierra y recarga lo que abrió el diálogo (architecture.md).
        if (status === 404) {
          onSaved();
        } else {
          onClose();
        }
      } else {
        // 400: fecha futura, cuenta no activa, plan no activo o campos inválidos.
        setFieldErrors(getFieldErrors(error));
        setFormError(getErrorMessage(error));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <FormDialog
      open
      title="Registrar aporte"
      onClose={onClose}
      onSubmit={handleSubmit(save)}
      submitting={submitting}
      error={formError || accountsMessage}
    >
      <Stack spacing={2}>
        {noActiveAccounts ? <Alert severity="info">No tienes cuentas activas para aportar.</Alert> : null}
        <AccountSelect
          value={values.financialAccountId} onChange={handleChange} error={errors.financialAccountId}
          accounts={activeAccounts} loading={accountsFetch.loading} disabled={submitting}
        />
        <TextField
          label="Monto" name="amount" type="number" value={values.amount} onChange={handleChange}
          error={Boolean(errors.amount)} helperText={errors.amount} disabled={submitting}
          required slotProps={{ htmlInput: { min: 0, step: '0.01' } }}
        />
        <TextField
          label="Fecha" name="date" type="date" value={values.date} onChange={handleChange}
          error={Boolean(errors.date)} helperText={errors.date} disabled={submitting} required
          slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: todayInBogota() } }}
        />
      </Stack>
    </FormDialog>
  );
}
