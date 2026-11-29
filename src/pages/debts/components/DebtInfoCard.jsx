import { Box, Card, CardContent, Chip, Skeleton, Stack, Typography } from '@mui/material';

import { DEBT_STATUSES, DEBT_TYPES, getCodeInfo } from '../../../constants/domainCodes';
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
 * Datos de una deuda: tipo, estado, fechas y descripción.
 * Responsable: Persona C
 * Props: debt (DebtResponse | null), loading
 */
export default function DebtInfoCard({ debt, loading }) {
  if (loading || !debt) {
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

  const typeInfo = getCodeInfo(DEBT_TYPES, debt.type);
  const statusInfo = getCodeInfo(DEBT_STATUSES, debt.status);

  return (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Stack direction="row" spacing={1}>
          <Chip label={typeInfo.label} color={typeInfo.color} size="small" />
          <Chip label={statusInfo.label} color={statusInfo.color} size="small" />
        </Stack>
        <Box sx={FIELDS_SX}>
          <InfoField label="Origen">{formatDate(debt.originDate)}</InfoField>
          <InfoField label="Vencimiento">{formatDate(debt.dueDate)}</InfoField>
        </Box>
        <Box sx={{ mt: 2 }}>
          <InfoField label="Descripción">{debt.description || 'Sin descripción'}</InfoField>
        </Box>
      </CardContent>
    </Card>
  );
}
