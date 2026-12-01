import { Box, Card, CardContent, Chip, Skeleton, Stack, Typography } from '@mui/material';

import { getCodeInfo, SAVINGS_PLAN_SHARED, SAVINGS_PLAN_STATUSES } from '../../../constants/domainCodes';
import { formatDate } from '../../../utils/format';

const FIELDS_SX = { display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2, mt: 2 };

function InfoField({ label, children }) {
  return (
    <Box>
      <Typography variant="body2" color="text.secondary">{label}</Typography>
      <Typography>{children}</Typography>
    </Box>
  );
}

/**
 * Datos de un plan: modalidad, estado, propietario, fecha objetivo y descripción.
 * Responsable: Persona C
 * Props: plan (SavingsPlanResponse | null), loading
 */
export default function PlanInfoCard({ plan, loading }) {
  if (loading || !plan) {
    return (
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Skeleton variant="text" width="40%" />
          <Skeleton variant="text" width="70%" />
          <Skeleton variant="text" width="55%" />
        </CardContent>
      </Card>
    );
  }

  const sharedInfo = getCodeInfo(SAVINGS_PLAN_SHARED, plan.shared);
  const statusInfo = getCodeInfo(SAVINGS_PLAN_STATUSES, plan.status);

  return (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Stack direction="row" spacing={1}>
          <Chip label={sharedInfo.label} color={sharedInfo.color} size="small" />
          <Chip label={statusInfo.label} color={statusInfo.color} size="small" />
        </Stack>
        <Box sx={FIELDS_SX}>
          <InfoField label="Propietario">{plan.ownerName}</InfoField>
          <InfoField label="Fecha objetivo">{formatDate(plan.targetDate)}</InfoField>
        </Box>
        <Box sx={{ mt: 2 }}>
          <InfoField label="Descripción">{plan.description || 'Sin descripción'}</InfoField>
        </Box>
      </CardContent>
    </Card>
  );
}
