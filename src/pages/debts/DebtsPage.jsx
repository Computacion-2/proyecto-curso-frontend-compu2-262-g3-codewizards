import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Chip } from '@mui/material';

import * as debtService from '../../services/debtService';
import useFetch from '../../hooks/useFetch';
import DataTable from '../../components/DataTable';
import EmptyState from '../../components/EmptyState';
import ErrorAlert from '../../components/ErrorAlert';
import MoneyText from '../../components/MoneyText';
import PageHeader from '../../components/PageHeader';
import { DEBT_STATUSES, DEBT_TYPES, getCodeInfo } from '../../constants/domainCodes';
import { formatDate } from '../../utils/format';
import DebtFilters from './components/DebtFilters';
import DebtSummary from './components/DebtSummary';

function renderCodeChip(table, code) {
  const info = getCodeInfo(table, code);
  return <Chip label={info.label} color={info.color} size="small" />;
}

// Sin saldo pendiente (C-01) ni botones por fila (C-03): el clic en la fila abre el detalle.
const COLUMNS = [
  { field: 'counterparty', header: 'Contraparte' },
  { field: 'type', header: 'Tipo', render: (row) => renderCodeChip(DEBT_TYPES, row.type) },
  { field: 'totalAmount', header: 'Monto', render: (row) => <MoneyText value={row.totalAmount} type={row.type} /> },
  { field: 'originDate', header: 'Origen', render: (row) => formatDate(row.originDate) },
  { field: 'dueDate', header: 'Vencimiento', render: (row) => formatDate(row.dueDate) },
  { field: 'status', header: 'Estado', render: (row) => renderCodeChip(DEBT_STATUSES, row.status) },
];

const EMPTY_FILTERS = { type: '', status: '' };

/** Filtra en el cliente el arreglo ya cargado (RN-14): no vuelve a pedir datos al API. */
function applyFilters(debts, filters) {
  return (debts ?? []).filter(
    (debt) => (!filters.type || debt.type === filters.type) && (!filters.status || debt.status === filters.status),
  );
}

/**
 * Deudas: resumen, listado con filtros y creación.
 * Responsable: Persona C
 */
export default function DebtsPage() {
  const navigate = useNavigate();
  const [filters, setFilters] = useState(EMPTY_FILTERS);

  const summary = useFetch(() => debtService.getSummary(), []);
  const { data: debts, loading, error, reload } = useFetch(() => debtService.getAll(), []);

  const openDebt = (debtId) => navigate(`/debts/${debtId}`);
  const hasNoDebts = !loading && !error && debts?.length === 0;
  const showTable = !error && !hasNoDebts;

  return (
    <>
      <PageHeader title="Deudas" subtitle="Lo que debes y lo que te deben" />
      <DebtSummary
        summary={summary.data}
        loading={summary.loading}
        error={summary.error}
        onRetry={summary.reload}
        onSelect={openDebt}
      />
      {error ? <ErrorAlert error={error} onRetry={reload} /> : null}
      {hasNoDebts ? <EmptyState message="Aún no tienes deudas registradas" /> : null}
      {showTable ? (
        <>
          <DebtFilters filters={filters} onChange={setFilters} />
          <DataTable
            columns={COLUMNS}
            rows={applyFilters(debts, filters)}
            loading={loading}
            emptyMessage="No hay deudas con estos filtros."
            onRowClick={(row) => openDebt(row.id)}
          />
        </>
      ) : null}
    </>
  );
}
