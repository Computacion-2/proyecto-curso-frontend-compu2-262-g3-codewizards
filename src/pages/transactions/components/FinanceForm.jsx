import { useState } from 'react';

import FormDialog from '../../../components/FormDialog';
import useForm from '../../../hooks/useForm';
import useNotification from '../../../hooks/useNotification';
import { getErrorMessage, getFieldErrors } from '../../../utils/apiError';
import FinanceFields from './FinanceFields';

// Responsable: Persona B.
export default function FinanceForm({ title, fields, initial, save, onSaved, onClose, submitLabel }) {
  const form = useForm(initial);
  const { notify } = useNotification();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function submit(values) {
    if (submitting) {
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await save(values);
      onSaved();
    } catch (failure) {
      const status = failure.response?.status;
      const message = getErrorMessage(failure);
      form.setFieldErrors(getFieldErrors(failure));
      setError(message);
      if (status === 403) {
        onClose();
        notify(message, 'warning');
      }
      if (status === 404) {
        onSaved(false);
        notify(message, 'error');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <FormDialog
      open
      title={title}
      error={error}
      submitting={submitting}
      submitLabel={submitLabel}
      onSubmit={form.handleSubmit(submit)}
      onClose={onClose}
    >
      <FinanceFields fields={fields} form={form} disabled={submitting} />
    </FormDialog>
  );
}
