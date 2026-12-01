import { useState } from 'react';

import { Alert, Button, Chip, LinearProgress, Stack, Typography } from '@mui/material';

import DataTable from '../../components/DataTable';
import ErrorAlert from '../../components/ErrorAlert';
import MoneyText from '../../components/MoneyText';
import PageHeader from '../../components/PageHeader';
import { BUDGET_ALERT_LEVELS, getCodeInfo } from '../../constants/domainCodes';
import useAuth from '../../hooks/useAuth';
import useDebounce from '../../hooks/useDebounce';
import useFetch from '../../hooks/useFetch';
import useNotification from '../../hooks/useNotification';
import * as budgets from '../../services/budgetService';
import * as categoriesApi from '../../services/categoryService';
import { hasPermission, PERMISSIONS } from '../../utils/authorities';
import { currentMonthInBogota, formatPercent } from '../../utils/format';
import FinanceActions from '../transactions/components/FinanceActions';
import BudgetDialogs from './components/BudgetDialogs';
import BudgetPeriod from './components/BudgetPeriod';

const EMPTY = [];
const MIN_YEAR = 1000;
const MAX_YEAR = 9999;
const budgetId = (row) => row.budgetId;

function Progress({ row }) {
  const { label, color } = getCodeInfo(BUDGET_ALERT_LEVELS, row.alertLevel);
  return (
    <Stack spacing={1} sx={{ minWidth: 140 }}>
      <Typography variant="body2">{formatPercent(row.percentage)}</Typography>
      <LinearProgress variant="determinate" value={Math.max(0, Math.min(100, row.percentage))}
        color={color === 'default' ? 'primary' : color} aria-label={`Ejecución de ${row.categoryName}`} />
      <Chip label={label} color={color} size="small" sx={{ alignSelf: 'start' }} />
    </Stack>
  );
}

function columnsFor(open) {
  const columns = [
    { field: 'categoryName', header: 'Categoría' },
    { field: 'capAmount', header: 'Tope', render: (row) => <MoneyText value={row.capAmount} /> },
    { field: 'consumedAmount', header: 'Consumido', render: (row) => <MoneyText value={row.consumedAmount} /> },
    { field: 'availableAmount', header: 'Disponible', render: (row) => <MoneyText value={row.availableAmount} /> },
    { field: 'exceededAmount', header: 'Exceso', render: (row) => (
      row.exceededAmount > 0 ? <MoneyText value={row.exceededAmount} type="G" /> : '—'
    ) },
    { field: 'percentage', header: 'Ejecución', render: (row) => <Progress row={row} /> },
  ];
  if (open) {
    columns.push({ field: 'actions', header: 'Acciones', render: (row) => (
      <FinanceActions onEdit={() => open('edit', row)} onDelete={() => open('delete', row)} />
    ) });
  }
  return columns;
}

function allowedYear(value) {
  return Number.isInteger(Number(value)) && Number(value) >= MIN_YEAR && Number(value) <= MAX_YEAR;
}

function Results({ valid, list, columns }) {
  if (!valid) {
    return <Alert severity="warning">Ingresa un año válido (4 dígitos).</Alert>;
  }
  if (list.error) {
    return <ErrorAlert error={list.error} onRetry={list.reload} />;
  }
  return <DataTable columns={columns} rows={list.data} loading={list.loading} getRowId={budgetId}
    emptyMessage="No hay presupuestos en este periodo." />;
}

function BudgetButtons({ disabled, catalog, open }) {
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
      <Button variant="outlined" disabled={disabled} onClick={() => open('suggestions')}>Sugerencias</Button>
      <Button variant="contained" disabled={disabled || catalog.loading || Boolean(catalog.error)}
        onClick={() => open('create')}>Nuevo presupuesto</Button>
    </Stack>
  );
}

// Responsable: Persona B.
export default function BudgetsPage() {
  const { user } = useAuth();
  const { notify } = useNotification();
  const canWrite = hasPermission(user, PERMISSIONS.FINANCE_WRITE);
  const [month, setMonth] = useState(() => currentMonthInBogota().month);
  const [year, setYear] = useState(() => currentMonthInBogota().year);
  const [dialog, setDialog] = useState(null);
  const debouncedYear = useDebounce(year);
  const period = { month, year: Number(debouncedYear) };
  const catalog = useFetch(() => canWrite ? categoriesApi.getAll({ type: 'G' }) : [], [canWrite]);
  const list = useFetch(() => allowedYear(period.year) ? budgets.getExecutions(period) : [], [period]);
  const open = (mode, row) => setDialog({ mode, row });
  const close = () => setDialog(null);
  const periodPending = Number(year) !== period.year;

  function changed(success = true, message) {
    close();
    if (success) {
      notify(message, 'success');
    }
    list.reload();
  }

  return (
    <Stack spacing={2}>
      <PageHeader title="Presupuestos" actions={canWrite ? (
        <BudgetButtons disabled={!allowedYear(year) || periodPending} catalog={catalog} open={open} />
      ) : null} />
      <BudgetPeriod month={month} year={year} onMonthChange={setMonth} onYearChange={setYear} />
      <ErrorAlert error={catalog.error} onRetry={catalog.reload} />
      <Results valid={allowedYear(year)} list={list} columns={columnsFor(canWrite && !periodPending ? open : null)} />
      {dialog ? <BudgetDialogs dialog={dialog} period={period} categories={catalog.data ?? EMPTY}
        onClose={close} onChanged={changed} /> : null}
    </Stack>
  );
}
