import { useState } from 'react';

import ConfirmDialog from '../../../components/ConfirmDialog';
import useNotification from '../../../hooks/useNotification';
import { getErrorMessage } from '../../../utils/apiError';

// Responsable: Persona B.
export default function FinanceDelete({ title, message, remove, onClose, onRemoved }) {
  const [loading, setLoading] = useState(false);
  const { notify } = useNotification();

  async function confirm() {
    if (loading) {
      return;
    }
    setLoading(true);
    try {
      await remove();
      onRemoved();
    } catch (error) {
      const status = error.response?.status;
      notify(getErrorMessage(error), status === 403 ? 'warning' : 'error');
      if (status === 404) {
        onRemoved(false);
      } else {
        onClose();
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <ConfirmDialog open title={title} message={message} onCancel={onClose}
      onConfirm={confirm} confirmLabel="Eliminar" loading={loading} />
  );
}
