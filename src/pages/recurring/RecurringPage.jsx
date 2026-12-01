import { useState } from 'react';

import { Button, Chip, MenuItem, Stack, TextField } from '@mui/material';

import DataTable from '../../components/DataTable';
import ErrorAlert from '../../components/ErrorAlert';
import MoneyText from '../../components/MoneyText';
import PageHeader from '../../components/PageHeader';
import { getCodeInfo, RECURRING_FREQUENCIES, RECURRING_STATUSES } from '../../constants/domainCodes';
import useAuth from '../../hooks/useAuth';
import useFetch from '../../hooks/useFetch';
import useNotification from '../../hooks/useNotification';
import * as accountsApi from '../../services/accountService';
import * as categoriesApi from '../../services/categoryService';
import * as recurring from '../../services/recurringService';
import { hasPermission, PERMISSIONS } from '../../utils/authorities';
import { formatDate } from '../../utils/format';
import FinanceActions from '../transactions/components/FinanceActions';
import { codeOptions } from '../transactions/transactionFields';
import RecurringDialogs from './components/RecurringDialogs';

const EMPTY = [];

function Status({ status }) {
  const { label, color } = getCodeInfo(RECURRING_STATUSES, status);
  return <Chip size="small" label={label} color={color} />;
}

function columnsFor(open) {
  const columns = [
    { field: 'name', header: 'Nombre' },
    { field: 'financialAccountName', header: 'Cuenta' },
    { field: 'categoryName', header: 'Categoría' },
    { field: 'amount', header: 'Monto', render: (row) => <MoneyText value={row.amount} type={row.categoryType} /> },
    { field: 'frequency', header: 'Frecuencia', render: (row) => getCodeInfo(RECURRING_FREQUENCIES, row.frequency).label },
    { field: 'nextDate', header: 'Próxima fecha', render: (row) => formatDate(row.nextDate) || '—' },
    { field: 'status', header: 'Estado', render: (row) => <Status status={row.status} /> },
  ];
  if (open) {
    columns.push({ field: 'actions', header: 'Acciones', render: (row) => (
      <FinanceActions onEdit={() => open('edit', row)} onDelete={() => open('delete', row)}
        onConfirm={row.status === 'A' ? () => open('confirm', row) : undefined} />
    ) });
  }
  return columns;
}

// Responsable: Persona B.
export default function RecurringPage() {
  const { user } = useAuth();
  const { notify } = useNotification();
  const canWrite = hasPermission(user, PERMISSIONS.FINANCE_WRITE);
  const [status, setStatus] = useState('');
  const [dialog, setDialog] = useState(null);
  const catalog = useFetch(() => Promise.all([accountsApi.getAll(), categoriesApi.getAll()]), []);
  const list = useFetch(() => recurring.getAll(status ? { status } : undefined), [status]);
  const [accounts, categories] = catalog.data ?? [EMPTY, EMPTY];
  const open = (mode, row) => setDialog({ mode, row });
  const close = () => setDialog(null);

  function changed(success = true, message) {
    close();
    if (success) {
      notify(message, 'success');
    }
    list.reload();
  }

  return (
    <Stack spacing={2}>
      <PageHeader title="Movimientos recurrentes" actions={canWrite ? (
        <Button variant="contained" disabled={catalog.loading || Boolean(catalog.error)} onClick={() => open('create')}>
          Nuevo recurrente
        </Button>
      ) : null} />
      <ErrorAlert error={catalog.error} onRetry={catalog.reload} />
      <TextField label="Estado" select size="small" sx={{ maxWidth: 240 }} value={status}
        onChange={(event) => setStatus(event.target.value)}>
        <MenuItem value="">Todos</MenuItem>
        {codeOptions(RECURRING_STATUSES).map(({ value, label }) => <MenuItem key={value} value={value}>{label}</MenuItem>)}
      </TextField>
      <ErrorAlert error={list.error} onRetry={list.reload} />
      {!list.error ? <DataTable columns={columnsFor(canWrite ? open : null)} rows={list.data}
        loading={list.loading} emptyMessage="No hay recurrentes para este estado." /> : null}
      {dialog ? <RecurringDialogs dialog={dialog} accounts={accounts} categories={categories}
        onChanged={changed} onClose={close} /> : null}
    </Stack>
  );
}
