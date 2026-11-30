import { useState } from 'react';
import { Box, Button, IconButton, Paper, Stack, Tooltip, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';

import * as debtService from '../../../services/debtService';
import useFetch from '../../../hooks/useFetch';
import useNotification from '../../../hooks/useNotification';
import ConfirmDialog from '../../../components/ConfirmDialog';
import DataTable from '../../../components/DataTable';
import EmptyState from '../../../components/EmptyState';
import ErrorAlert from '../../../components/ErrorAlert';
import MoneyText from '../../../components/MoneyText';
import { getErrorMessage } from '../../../utils/apiError';
import { formatDate, formatMoney } from '../../../utils/format';
import DebtPaymentFormDialog from './DebtPaymentFormDialog';

const BASE_COLUMNS = [
  { field: 'date', header: 'Fecha', render: (row) => formatDate(row.date) },
  { field: 'amount', header: 'Monto', render: (row) => <MoneyText value={row.amount} /> },
];

/** Columnas de la tabla; la de acciones solo con FINANCE_WRITE (RN-11). */
function buildColumns(canWrite, onEdit, onDelete) {
  if (!canWrite) {
    return BASE_COLUMNS;
  }
  const actions = {
    field: 'actions',
    header: 'Acciones',
    render: (row) => (
      <Stack direction="row" spacing={0.5}>
        <Tooltip title="Editar">
          <IconButton size="small" aria-label="Editar abono" onClick={() => onEdit(row)}>
            <EditIcon fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip title="Eliminar">
          <IconButton size="small" color="error" aria-label="Eliminar abono" onClick={() => onDelete(row)}>
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Stack>
    ),
  };
  return [...BASE_COLUMNS, actions];
}

/** Cuerpo de la sección: error de carga, estado vacío o tabla. */
function PaymentsBody({ paymentsFetch, columns, emptyAction }) {
  const { data: payments, loading, error, reload } = paymentsFetch;
  if (error) {
    return <ErrorAlert error={error} onRetry={reload} />;
  }
  if (!loading && payments?.length === 0) {
    return <Paper variant="outlined"><EmptyState message="Aún no hay abonos" action={emptyAction} /></Paper>;
  }
  return <DataTable columns={columns} rows={payments ?? []} loading={loading} />;
}

/**
 * Abonos de una deuda. Carga sus propios datos y avisa a la página con `onChanged` cuando cambian,
 * para que ella recargue el saldo y el estado de la deuda (plan §13).
 * Responsable: Persona C
 * Props: debt (DebtResponse), canWrite, onChanged()
 */
export default function DebtPaymentsSection({ debt, canWrite, onChanged }) {
  // formPayment: undefined = diálogo cerrado; null = registrar; abono = editar.
  const [formPayment, setFormPayment] = useState(undefined);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const { notify } = useNotification();
  const paymentsFetch = useFetch(() => debtService.getPayments(debt.id), [debt.id]);
  // Una deuda cerrada no tiene saldo que abonar (CA-35).
  const registerButton = canWrite && debt.status === 'P' ? (
    <Button variant="contained" size="small" startIcon={<AddIcon />} onClick={() => setFormPayment(null)}>
      Registrar abono
    </Button>
  ) : null;

  const handleSaved = () => {
    setFormPayment(undefined);
    paymentsFetch.reload();
    onChanged();
  };

  // Al eliminar, el backend recalcula el estado: una deuda cerrada vuelve a «Pendiente».
  const handleDelete = async () => {
    setDeleting(true);
    try {
      await debtService.removePayment(debt.id, toDelete.id);
      notify('Abono eliminado.', 'success');
    } catch (error) {
      notify(getErrorMessage(error), error.response?.status === 403 ? 'warning' : 'error');
    } finally {
      setDeleting(false);
      setToDelete(null);
      paymentsFetch.reload();
      onChanged();
    }
  };
  const deleteMessage = toDelete
    ? `¿Eliminar el abono de ${formatMoney(toDelete.amount)} del ${formatDate(toDelete.date)}? El saldo se recalculará.`
    : '';

  return (
    <Box>
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h6" component="h2">Abonos</Typography>
        {registerButton}
      </Stack>
      <PaymentsBody
        paymentsFetch={paymentsFetch}
        columns={buildColumns(canWrite, setFormPayment, setToDelete)}
        emptyAction={registerButton}
      />
      {formPayment === undefined ? null : (
        <DebtPaymentFormDialog
          debt={debt}
          payment={formPayment}
          onClose={() => setFormPayment(undefined)}
          onSaved={handleSaved}
        />
      )}
      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Eliminar abono"
        message={deleteMessage}
        confirmLabel="Eliminar"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </Box>
  );
}
