import { Box, Chip, LinearProgress, Stack, Typography } from '@mui/material';

import { BUDGET_ALERT_LEVELS, getCodeInfo } from '../../../constants/domainCodes';
import { formatMoney, formatPercent } from '../../../utils/format';

/**
 * Presupuestos del mes con su ejecución: consumido, tope, porcentaje y nivel de alerta.
 * Todos los valores vienen del backend (RN-02); aquí solo se presentan.
 * Responsable: Persona C
 * Props: budgets ([{ budgetId, categoryName, capAmount, consumedAmount, availableAmount, percentage,
 *        alertLevel, exceededAmount }])
 */
export default function BudgetStatusList({ budgets }) {
  return (
    <Stack spacing={2}>
      {budgets.map((budget) => (
        <BudgetStatusRow key={budget.budgetId} budget={budget} />
      ))}
    </Stack>
  );
}

// Una fila: nombre y nivel, barra de avance (tope en 100 solo para dibujarla) y montos.
function BudgetStatusRow({ budget }) {
  const info = getCodeInfo(BUDGET_ALERT_LEVELS, budget.alertLevel);
  const exceeded = budget.alertLevel === 'EXCEEDED';

  return (
    <Box>
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
        <Typography variant="subtitle2">{budget.categoryName}</Typography>
        <Chip label={info.label} color={info.color} size="small" />
      </Stack>
      <LinearProgress
        variant="determinate"
        value={Math.min(Number(budget.percentage), 100)}
        color={info.color}
        sx={{ height: 8, borderRadius: 1 }}
      />
      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
        {`${formatMoney(budget.consumedAmount)} de ${formatMoney(budget.capAmount)} · ${formatPercent(budget.percentage)}`}
      </Typography>
      {exceeded ? (
        <Typography variant="body2" sx={{ color: 'error.main' }}>
          {`Excedido por ${formatMoney(budget.exceededAmount)}`}
        </Typography>
      ) : (
        <Typography variant="body2" color="text.secondary">
          {`Disponible: ${formatMoney(budget.availableAmount)}`}
        </Typography>
      )}
    </Box>
  );
}
