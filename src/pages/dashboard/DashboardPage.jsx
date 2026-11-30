import { Link, useNavigate } from 'react-router';
import { Box, Button } from '@mui/material';
import AssessmentIcon from '@mui/icons-material/Assessment';

import ErrorAlert from '../../components/ErrorAlert';
import PageHeader from '../../components/PageHeader';
import useFetch from '../../hooks/useFetch';
import * as reportService from '../../services/reportService';
import { MONTH_NAMES } from '../../utils/format';
import BudgetStatusList from './components/BudgetStatusList';
import DueDebtList from './components/DueDebtList';
import MonthTotals from './components/MonthTotals';
import SummaryListCard from './components/SummaryListCard';

const TWO_COLUMNS_SX = { display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 };
const EMPTY_LIST = [];

const REPORTS_BUTTON = (
  <Button variant="outlined" component={Link} to="/reports" startIcon={<AssessmentIcon />}>
    Ver reportes
  </Button>
);

/**
 * Inicio: resumen del mes en curso (GET /reports/monthly-summary, una sola petición).
 * El mes lo decide el backend (RN-03): el subtítulo sale de la respuesta, no del reloj.
 * Responsable: Persona C
 *
 * Conceptos de clase: S15 custom hook (useFetch), dato derivado en el render y useNavigate; S16 tres
 * estados; S14 callback hijo → padre (onSelect de DueDebtList).
 */
export default function DashboardPage() {
  // Hooks en el nivel superior, antes de cualquier return (reglas de los hooks, S15).
  const navigate = useNavigate();
  const { data: summary, loading, error, reload } = useFetch(() => reportService.getMonthlySummary(), []);

  const budgets = summary?.budgets ?? EMPTY_LIST;
  const debts = summary?.upcomingDebts ?? EMPTY_LIST;
  const subtitle = summary ? `Resumen de ${MONTH_NAMES[summary.month - 1]} de ${summary.year}` : undefined;

  return (
    <>
      <PageHeader title="Inicio" subtitle={subtitle} actions={REPORTS_BUTTON} />
      {error ? (
        <ErrorAlert error={error} onRetry={reload} />
      ) : (
        <>
          <MonthTotals summary={summary} loading={loading} />
          <Box sx={TWO_COLUMNS_SX}>
            <SummaryListCard
              title="Presupuestos del mes"
              linkLabel="Ver presupuestos"
              linkTo="/budgets"
              loading={loading}
              empty={budgets.length === 0}
              emptyMessage="No tienes presupuestos para este mes."
            >
              <BudgetStatusList budgets={budgets} />
            </SummaryListCard>
            <SummaryListCard
              title="Deudas por vencer"
              linkLabel="Ver deudas"
              linkTo="/debts"
              loading={loading}
              empty={debts.length === 0}
              emptyMessage="No tienes deudas vencidas ni por vencer en los próximos 30 días."
            >
              <DueDebtList debts={debts} onSelect={(debtId) => navigate(`/debts/${debtId}`)} />
            </SummaryListCard>
          </Box>
        </>
      )}
    </>
  );
}
