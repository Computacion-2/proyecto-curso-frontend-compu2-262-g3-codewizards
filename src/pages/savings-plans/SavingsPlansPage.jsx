import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Button, Chip, Stack } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import MailIcon from '@mui/icons-material/Mail';

import * as savingsPlanService from '../../services/savingsPlanService';
import useFetch from '../../hooks/useFetch';
import DataTable from '../../components/DataTable';
import EmptyState from '../../components/EmptyState';
import ErrorAlert from '../../components/ErrorAlert';
import MoneyText from '../../components/MoneyText';
import PageHeader from '../../components/PageHeader';
import { getCodeInfo, SAVINGS_PLAN_SHARED, SAVINGS_PLAN_STATUSES } from '../../constants/domainCodes';
import { formatDate } from '../../utils/format';
import SavingsPlanFormDialog from './components/SavingsPlanFormDialog';

function renderCodeChip(table, code) {
  const info = getCodeInfo(table, code);
  return <Chip label={info.label} color={info.color} size="small" />;
}

// Sin avance ni filtros (C-03, C-14): el orden es el del backend y el clic en la fila abre el detalle (RN-18).
const COLUMNS = [
  { field: 'name', header: 'Nombre' },
  { field: 'shared', header: 'Modalidad', render: (row) => renderCodeChip(SAVINGS_PLAN_SHARED, row.shared) },
  { field: 'ownerName', header: 'Propietario' },
  { field: 'targetAmount', header: 'Meta', render: (row) => <MoneyText value={row.targetAmount} /> },
  { field: 'targetDate', header: 'Fecha objetivo', render: (row) => formatDate(row.targetDate) },
  { field: 'status', header: 'Estado', render: (row) => renderCodeChip(SAVINGS_PLAN_STATUSES, row.status) },
];

/** Invitaciones pendientes; 0 si la carga falló (el botón queda sin número y sin error, CA-06). */
function countInvitations({ data, error }) {
  return error ? 0 : (data?.length ?? 0);
}

/** Botón «Invitaciones (n)» (C-05): el número solo si hay pendientes y la carga no falló (CA-06). */
function ListHeaderActions({ invitationCount, createButton }) {
  const label = invitationCount > 0 ? `Invitaciones (${invitationCount})` : 'Invitaciones';
  return (
    <Stack direction="row" spacing={1}>
      <Button variant="outlined" startIcon={<MailIcon />} component={Link} to="/savings-plans/invitations">
        {label}
      </Button>
      {createButton}
    </Stack>
  );
}

/**
 * Planes de ahorro: listado de planes donde participo, creación y acceso a mis invitaciones.
 * Responsable: Persona C
 */
export default function SavingsPlansPage() {
  const navigate = useNavigate();
  const [createOpen, setCreateOpen] = useState(false);
  const { data: plans, loading, error, reload } = useFetch(() => savingsPlanService.getAll(), []);
  const invitations = useFetch(() => savingsPlanService.getInvitations(), []);

  const invitationCount = countInvitations(invitations);
  const hasNoPlans = !loading && !error && plans?.length === 0;
  const showTable = !error && !hasNoPlans;
  const createButton = (
    <Button variant="contained" startIcon={<AddIcon />} onClick={() => setCreateOpen(true)}>
      Nuevo plan
    </Button>
  );

  return (
    <>
      <PageHeader
        title="Planes de ahorro"
        subtitle="Metas de ahorro individuales y compartidas"
        actions={<ListHeaderActions invitationCount={invitationCount} createButton={createButton} />}
      />
      {error ? <ErrorAlert error={error} onRetry={reload} /> : null}
      {hasNoPlans ? <EmptyState message="Aún no tienes planes de ahorro" action={createButton} /> : null}
      {showTable ? (
        <DataTable
          columns={COLUMNS}
          rows={plans ?? []}
          loading={loading}
          onRowClick={(row) => navigate(`/savings-plans/${row.id}`)}
        />
      ) : null}
      {createOpen ? (
        <SavingsPlanFormDialog
          onClose={() => setCreateOpen(false)}
          onSaved={(saved) => navigate(`/savings-plans/${saved.id}`)}
        />
      ) : null}
    </>
  );
}
