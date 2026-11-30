import { useState } from 'react';
import { Box, Button, IconButton, Paper, Stack, Tooltip, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';

import * as debtService from '../../../services/debtService';
import useFetch from '../../../hooks/useFetch';
import DataTable from '../../../components/DataTable';
import EmptyState from '../../../components/EmptyState';
import ErrorAlert from '../../../components/ErrorAlert';
import MoneyText from '../../../components/MoneyText';
import { formatDate } from '../../../utils/format';
import DebtPaymentFormDialog from './DebtPaymentFormDialog';

const BASE_COLUMNS = [
  { field: 'date', header: 'Fecha', render: (row) => formatDate(row.date) },
  { field: 'amount', header: 'Monto', render: (row) => <MoneyText value={row.amount} /> },
];

/** Columnas de la tabla; la de acciones solo con FINANCE_WRITE (RN-11). */
function buildColumns(canWrite, onEdit) {
  if (!canWrite) {
    return BASE_COLUMNS;
  }
  const actions = {
    field: 'actions',
    header: 'Acciones',
    render: (row) => (
      <Tooltip title="Editar">
        <IconButton size="small" aria-label="Editar abono" onClick={() => onEdit(row)}>
          <EditIcon fontSize="small" />
        </IconButton>
      </Tooltip>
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

  return (
    <Box>
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Typography variant="h6" component="h2">Abonos</Typography>
        {registerButton}
      </Stack>
      <PaymentsBody
        paymentsFetch={paymentsFetch}
        columns={buildColumns(canWrite, setFormPayment)}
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
    </Box>
  );
}
