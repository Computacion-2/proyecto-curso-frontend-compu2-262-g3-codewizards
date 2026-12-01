import { useState } from 'react';

import { Alert, Button, Stack } from '@mui/material';

import DataTable from '../../components/DataTable';
import ErrorAlert from '../../components/ErrorAlert';
import MoneyText from '../../components/MoneyText';
import PageHeader from '../../components/PageHeader';
import useAuth from '../../hooks/useAuth';
import useDebounce from '../../hooks/useDebounce';
import useFetch from '../../hooks/useFetch';
import useNotification from '../../hooks/useNotification';
import * as accountsApi from '../../services/accountService';
import * as categoriesApi from '../../services/categoryService';
import * as transactions from '../../services/transactionService';
import { hasPermission, PERMISSIONS } from '../../utils/authorities';
import { formatDate } from '../../utils/format';
import FinanceActions from './components/FinanceActions';
import TransactionDialogs from './components/TransactionDialogs';
import TransactionFilters from './components/TransactionFilters';

const FILTERS = { accountId: '', categoryId: '', type: '', sort: 'date,desc', from: '', to: '' };
const EMPTY = [];

function columnsFor(categories, edit, remove) {
  const columns = [
    { field: 'date', header: 'Fecha', render: (row) => formatDate(row.date) },
    { field: 'financialAccountName', header: 'Cuenta' },
    { field: 'categoryName', header: 'Categoría' },
    { field: 'description', header: 'Descripción', render: (row) => row.description || '—' },
    { field: 'amount', header: 'Monto', render: (row) => (
      <MoneyText value={row.amount} type={row.categoryType ?? categories.find((item) => item.id === row.categoryId)?.type} />
    ) },
  ];
  if (edit) {
    columns.push({ field: 'actions', header: 'Acciones', render: (row) => (
      <FinanceActions onEdit={() => edit(row)} onDelete={() => remove(row)} />
    ) });
  }
  return columns;
}

function queryFor(filters, dates, page) {
  const params = { page, size: 20 };
  Object.entries({ ...filters, ...dates }).forEach(([key, value]) => {
    if (value !== '') {
      params[key] = value;
    }
  });
  return params;
}

function invalidDates({ from, to }) {
  return Boolean(from && to && from > to);
}

function TransactionResults({ invalid, list, columns, rows, page, onPageChange }) {
  if (invalid) {
    return <Alert severity="warning">La fecha inicial debe ser anterior o igual a la final.</Alert>;
  }
  if (list.error) {
    return <ErrorAlert error={list.error} onRetry={list.reload} />;
  }
  return <DataTable columns={columns} rows={rows} loading={list.loading} page={page}
    total={list.data?.page?.totalElements} onPageChange={onPageChange}
    emptyMessage="No hay movimientos para estos filtros." />;
}
// Responsable: Persona B.
export default function TransactionsPage() {
  const { user } = useAuth();
  const { notify } = useNotification();
  const canWrite = hasPermission(user, PERMISSIONS.FINANCE_WRITE);
  const [filters, setFilters] = useState(FILTERS);
  const [page, setPage] = useState(0);
  const [dialog, setDialog] = useState(null);
  const from = useDebounce(filters.from);
  const to = useDebounce(filters.to);
  const params = queryFor(filters, { from, to }, page);
  const catalog = useFetch(() => Promise.all([accountsApi.getAll(), categoriesApi.getAll()]), []);
  const list = useFetch(() => invalidDates({ from, to }) ? null : transactions.getAll(params), [params]);
  const [accounts, categories] = catalog.data ?? [EMPTY, EMPTY];
  const rows = list.data?.content ?? EMPTY;
  const open = (mode, row) => setDialog({ mode, row });
  const close = () => setDialog(null);

  function changeFilter(event) {
    const { name, value } = event.target;
    setFilters((previous) => ({ ...previous, [name]: value }));
    setPage(0);
  }

  function changed(success = true, message, deleted) {
    close();
    if (success) {
      notify(message, 'success');
    }
    if (deleted && page > 0 && rows.length === 1) {
      setPage(page - 1);
    } else {
      list.reload();
    }
  }

  const columns = columnsFor(categories, canWrite ? (row) => open('edit', row) : null, (row) => open('delete', row));

  return (
    <Stack spacing={2}>
      <PageHeader title="Movimientos" actions={canWrite ? (
        <Button variant="contained" disabled={catalog.loading || Boolean(catalog.error)} onClick={() => open('create')}>
          Nuevo movimiento
        </Button>
      ) : null} />
      <ErrorAlert error={catalog.error} onRetry={catalog.reload} />
      <TransactionFilters filters={filters} onChange={changeFilter} accounts={accounts} categories={categories} />
      <TransactionResults invalid={invalidDates(filters)} list={list} columns={columns}
        rows={rows} page={page} onPageChange={setPage} />
      {dialog ? <TransactionDialogs dialog={dialog} accounts={accounts} categories={categories}
        onClose={close} onChanged={changed} /> : null}
    </Stack>
  );
}
