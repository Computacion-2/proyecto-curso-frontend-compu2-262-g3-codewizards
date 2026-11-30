import { Link, useParams } from 'react-router';
import { Box, Button } from '@mui/material';

import * as savingsPlanService from '../../services/savingsPlanService';
import useAuth from '../../hooks/useAuth';
import useFetch from '../../hooks/useFetch';
import EmptyState from '../../components/EmptyState';
import ErrorAlert from '../../components/ErrorAlert';
import PageHeader from '../../components/PageHeader';
import ContributionsSection from './components/ContributionsSection';
import ParticipantsSection from './components/ParticipantsSection';
import PlanActions from './components/PlanActions';
import PlanInfoCard from './components/PlanInfoCard';
import PlanProgressCard from './components/PlanProgressCard';

/** Plan inexistente, id inválido o donde no soy participante aceptado: el backend responde 404 o 400 (RN-01, CA-16). */
function PlanNotFound() {
  return (
    <>
      <PageHeader title="Detalle del plan" backTo="/savings-plans" />
      <EmptyState
        message="No encontramos este recurso"
        action={<Button component={Link} to="/savings-plans" variant="outlined">Volver a planes</Button>}
      />
    </>
  );
}

/** Datos, progreso, participantes y aportes del plan; si alguna carga falla, ErrorAlert con «Reintentar» (CA-17). */
function PlanDetailContent({ planFetch, progressFetch, isOwner, onChanged }) {
  const loadError = planFetch.error ?? progressFetch.error;
  if (loadError) {
    return <Box sx={{ mb: 3 }}><ErrorAlert error={loadError} onRetry={onChanged} /></Box>;
  }
  const plan = planFetch.data;
  return (
    <>
      <PlanInfoCard plan={plan} loading={planFetch.loading} />
      <PlanProgressCard progress={progressFetch.data} loading={progressFetch.loading} />
      {plan ? (
        <ParticipantsSection plan={plan} progress={progressFetch.data} isOwner={isOwner} onChanged={onChanged} />
      ) : null}
      {plan ? <ContributionsSection plan={plan} onChanged={onChanged} /> : null}
    </>
  );
}

/**
 * Detalle de un plan de ahorro: datos, progreso, participantes, aportes y acciones del plan.
 * Responsable: Persona C
 */
export default function SavingsPlanDetailPage() {
  // Todos los hooks antes del return del 404 (reglas de los hooks, S15). planId llega como texto.
  const { planId } = useParams();
  const { user } = useAuth();
  const planFetch = useFetch(() => savingsPlanService.getById(planId), [planId]);
  const progressFetch = useFetch(() => savingsPlanService.getProgress(planId), [planId]);
  const plan = planFetch.data;
  // El backend no manda un id del propietario: se compara por nombre (C-01, RN-05).
  const isOwner = Boolean(plan) && plan.ownerName === user?.name;

  // Tras cualquier cambio el estado del plan y su progreso pueden cambiar (RN-03).
  const reloadAll = () => {
    planFetch.reload();
    progressFetch.reload();
  };

  // Un planId que no es número (`/savings-plans/abc`) da 400: se trata igual que un 404.
  if ([400, 404].includes(planFetch.error?.response?.status)) {
    return <PlanNotFound />;
  }

  // Las acciones de administración solo viven en el detalle (RN-18) y aparecen cuando el plan cargó.
  const actions = plan ? (
    <PlanActions plan={plan} progress={progressFetch.data} isOwner={isOwner} onChanged={reloadAll} />
  ) : null;

  return (
    <>
      <PageHeader title={plan?.name ?? 'Detalle del plan'} backTo="/savings-plans" actions={actions} />
      <PlanDetailContent
        planFetch={planFetch} progressFetch={progressFetch} isOwner={isOwner} onChanged={reloadAll}
      />
    </>
  );
}
