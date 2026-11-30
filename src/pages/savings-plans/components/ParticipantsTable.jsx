import { Chip, LinearProgress, Stack, Typography } from '@mui/material';

import DataTable from '../../../components/DataTable';
import MoneyText from '../../../components/MoneyText';
import { getCodeInfo, PARTICIPANT_STATUSES } from '../../../constants/domainCodes';
import { formatPercent } from '../../../utils/format';

/** Nombre del participante con la marca «Propietario» (C-01: se compara por nombre). */
function ParticipantNameCell({ name, isOwner }) {
  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
      <span>{name}</span>
      {isOwner ? <Chip label="Propietario" size="small" variant="outlined" color="primary" /> : null}
    </Stack>
  );
}

function StatusChip({ status }) {
  const info = getCodeInfo(PARTICIPANT_STATUSES, status);
  return <Chip label={info.label} color={info.color} size="small" />;
}

/** Meta individual o «—» si no tiene (RN-17). */
function GoalCell({ goal }) {
  return goal === null ? '—' : <MoneyText value={goal} />;
}

/** Avance individual: barra pequeña y porcentaje, o «—» si no tiene meta (percentage null). */
function ParticipantProgressCell({ percentage }) {
  if (percentage === null || percentage === undefined) {
    return '—';
  }
  const value = Number(percentage);
  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: 'center', minWidth: 140 }}>
      <LinearProgress
        variant="determinate"
        value={Math.min(value, 100)}
        color={value >= 100 ? 'success' : 'primary'}
        sx={{ flexGrow: 1, height: 6, borderRadius: 3 }}
      />
      <Typography variant="body2">{formatPercent(value)}</Typography>
    </Stack>
  );
}

/** Columnas; el avance de cada fila sale de `progress.participants` cruzado por id (dato derivado). */
function buildColumns(progressById, ownerName) {
  return [
    {
      field: 'participantName',
      header: 'Nombre',
      render: (row) => <ParticipantNameCell name={row.participantName} isOwner={row.participantName === ownerName} />,
    },
    { field: 'status', header: 'Estado', render: (row) => <StatusChip status={row.status} /> },
    { field: 'individualGoal', header: 'Meta individual', render: (row) => <GoalCell goal={row.individualGoal} /> },
    {
      field: 'accumulated',
      header: 'Acumulado',
      render: (row) => <MoneyText value={progressById.get(row.id)?.accumulatedAmount ?? 0} />,
    },
    {
      field: 'progress',
      header: 'Avance',
      render: (row) => <ParticipantProgressCell percentage={progressById.get(row.id)?.percentage} />,
    },
  ];
}

/**
 * Tabla de participantes de un plan con su avance individual. Solo presenta: los datos llegan por props.
 * Responsable: Persona C
 * Props: participants (PlanParticipantResponse[]), progress (progreso del plan | null), ownerName, loading
 */
export default function ParticipantsTable({ participants, progress, ownerName, loading }) {
  // Mapa participantId → avance, calculado en el render (S15: sin efecto para datos derivados).
  const progressById = new Map((progress?.participants ?? []).map((p) => [p.participantId, p]));

  return (
    <DataTable
      columns={buildColumns(progressById, ownerName)}
      rows={participants ?? []}
      loading={loading}
      emptyMessage="Aún no hay participantes."
    />
  );
}
