import { useState } from 'react';
import { MenuItem, Stack, TextField } from '@mui/material';

import * as accountService from '../../../services/accountService';
import * as catalogService from '../../../services/catalogService';
import useFetch from '../../../hooks/useFetch';
import useForm from '../../../hooks/useForm';
import useNotification from '../../../hooks/useNotification';
import ErrorAlert from '../../../components/ErrorAlert';
import FormDialog from '../../../components/FormDialog';
import { ACCOUNT_STATUSES } from '../../../constants/domainCodes';
import { getErrorMessage, getFieldErrors } from '../../../utils/apiError';

const EMPTY_VALUES = { accountTypeId: '', name: '', initialBalance: '', status: 'A' };
const STATUS_OPTIONS = Object.entries(ACCOUNT_STATUSES);
const SELECT_SLOT_PROPS = { select: { displayEmpty: true }, inputLabel: { shrink: true } };

function toFormValues(account) {
  if (!account) {
    return EMPTY_VALUES;
  }
  return {
    accountTypeId: String(account.accountTypeId ?? ''),
    name: account.name ?? '',
    initialBalance: '',
    status: account.status ?? 'A',
  };
}

function validateInitialBalance(value) {
  if (value === '') {
    return 'El saldo inicial es obligatorio.';
  }
  const amount = Number(value);
  if (Number.isNaN(amount) || amount < 0) {
    return 'El saldo inicial no puede ser negativo.';
  }
  return null;
}

function validate(values, editing) {
  const errors = {};
  if (!values.accountTypeId) {
    errors.accountTypeId = 'El tipo de cuenta es obligatorio.';
  }
  if (!values.name.trim()) {
    errors.name = 'El nombre es obligatorio.';
  }
  if (!editing) {
    const balanceError = validateInitialBalance(values.initialBalance);
    if (balanceError) {
      errors.initialBalance = balanceError;
    }
  } else if (!values.status) {
    errors.status = 'El estado es obligatorio.';
  }
  return errors;
}

function toBody(values, editing) {
  const base = {
    accountTypeId: Number(values.accountTypeId),
    name: values.name.trim(),
  };
  if (editing) {
    return { ...base, status: values.status };
  }
  return { ...base, initialBalance: Number(values.initialBalance) };
}

function handleSaveError(error, { notify, setFieldErrors, setFormError, onClose, onSaved }) {
  const status = error.response?.status;
  if (status === 403) {
    notify(getErrorMessage(error), 'warning');
    onClose();
    return;
  }
  if (status === 404) {
    notify(getErrorMessage(error), 'error');
    onSaved();
    return;
  }
  setFieldErrors(getFieldErrors(error));
  setFormError(getErrorMessage(error));
}

function getTypeHelperText(fieldError, loading) {
  if (fieldError) {
    return fieldError;
  }
  return loading ? 'Cargando…' : undefined;
}

/**
 * Diálogo para crear, editar o archivar/reactivar una cuenta financiera.
 * Se monta solo mientras está abierto para iniciar cada apertura limpio sin `useEffect`.
 * Responsable: Juan José (Persona B)
 * Props: account (null = crear), onClose, onSaved(savedAccount?)
 */
export default function AccountFormDialog({ account = null, onClose, onSaved }) {
  const { notify } = useNotification();
  const editing = Boolean(account);
  const accountTypes = useFetch(() => catalogService.getAccountTypes(), []);
  const { values, errors, handleChange, setFieldErrors, handleSubmit } = useForm(toFormValues(account));
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const save = async (formValues) => {
    const clientErrors = validate(formValues, editing);
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }
    setSubmitting(true);
    setFormError('');
    try {
      const body = toBody(formValues, editing);
      const saved = editing
        ? await accountService.update(account.id, body)
        : await accountService.create(body);
      notify(editing ? 'Cuenta actualizada.' : 'Cuenta creada.', 'success');
      onSaved(saved);
    } catch (error) {
      handleSaveError(error, { notify, setFieldErrors, setFormError, onClose, onSaved });
    } finally {
      setSubmitting(false);
    }
  };

  const typesEmpty = !accountTypes.loading && accountTypes.data?.length === 0;

  return (
    <FormDialog
      open
      title={editing ? 'Editar cuenta' : 'Nueva cuenta'}
      onClose={onClose}
      onSubmit={handleSubmit(save)}
      submitting={submitting}
      error={formError}
    >
      <Stack spacing={2}>
        <ErrorAlert error={accountTypes.error} onRetry={accountTypes.reload} />
        <TextField
          select
          label="Tipo de cuenta"
          name="accountTypeId"
          value={values.accountTypeId}
          onChange={handleChange}
          error={Boolean(errors.accountTypeId)}
          helperText={getTypeHelperText(errors.accountTypeId, accountTypes.loading)}
          disabled={submitting || accountTypes.loading}
          required
          slotProps={SELECT_SLOT_PROPS}
        >
          <MenuItem value="">Selecciona un tipo</MenuItem>
          {(accountTypes.data ?? []).map((type) => (
            <MenuItem key={type.id} value={String(type.id)}>{type.name}</MenuItem>
          ))}
          {typesEmpty ? <MenuItem disabled value="__empty__">No hay tipos de cuenta disponibles</MenuItem> : null}
        </TextField>

        <TextField
          label="Nombre"
          name="name"
          value={values.name}
          onChange={handleChange}
          error={Boolean(errors.name)}
          helperText={errors.name}
          disabled={submitting}
          required
          autoFocus
          slotProps={{ htmlInput: { maxLength: 100 } }}
        />

        {editing ? (
          <TextField
            select
            label="Estado"
            name="status"
            value={values.status}
            onChange={handleChange}
            error={Boolean(errors.status)}
            helperText={errors.status}
            disabled={submitting}
            required
          >
            {STATUS_OPTIONS.map(([code, info]) => (
              <MenuItem key={code} value={code}>{info.label}</MenuItem>
            ))}
          </TextField>
        ) : (
          <TextField
            label="Saldo inicial"
            name="initialBalance"
            type="number"
            value={values.initialBalance}
            onChange={handleChange}
            error={Boolean(errors.initialBalance)}
            helperText={errors.initialBalance}
            disabled={submitting}
            required
            slotProps={{ htmlInput: { min: 0, step: '0.01' } }}
          />
        )}
      </Stack>
    </FormDialog>
  );
}
