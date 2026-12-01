import { useTheme } from '@mui/material';
import { BarChart } from '@mui/x-charts/BarChart';

import ChartCard, { CHART_HEIGHT } from '../../../components/ChartCard';
import ErrorAlert from '../../../components/ErrorAlert';
import { formatCompactMoney, formatMoney, shortMonth } from '../../../utils/format';

const EMPTY_LIST = [];
const Y_AXIS = [{ width: 64, valueFormatter: (value) => formatCompactMoney(value) }];
const formatSeriesValue = (value) => formatMoney(value);

// Sin movimientos en el año: los 12 meses con ingresos y gastos en 0 (presentación, no un total).
function isEmpty(months) {
  return months.every((m) => Number(m.totalIncome) === 0 && Number(m.totalExpense) === 0);
}

// Encabezado del tooltip: «oct · Balance: -$ 134.000». Se busca el mes por su número, no por posición.
function tooltipTitle(months, month) {
  const entry = months.find((m) => m.month === month);
  return `${shortMonth(month)} · Balance: ${formatMoney(entry?.balance)}`;
}

/**
 * Ingresos y gastos de los 12 meses del año en barras (R3), con el balance del backend en el tooltip.
 * Responsable: Persona C
 * Props: report ({ year, months: [{ month, totalIncome, totalExpense, balance }] } | null), year,
 *        loading, error, onRetry
 */
export default function IncomeExpenseChart({ report, year, loading, error, onRetry }) {
  // Hook antes del return temprano (reglas de los hooks, S15).
  const theme = useTheme();

  if (error) {
    return <ErrorAlert error={error} onRetry={onRetry} />;
  }

  const months = report?.months ?? EMPTY_LIST;
  const xAxis = [
    {
      scaleType: 'band',
      data: months.map((m) => m.month),
      // Marcas del eje: «oct»; encabezado del tooltip: mes y balance.
      valueFormatter: (month, context) =>
        (context.location === 'tooltip' ? tooltipTitle(months, month) : shortMonth(month)),
    },
  ];
  const series = [
    {
      data: months.map((m) => Number(m.totalIncome)),
      label: 'Ingresos',
      color: theme.palette.success.main,
      valueFormatter: formatSeriesValue,
    },
    {
      data: months.map((m) => Number(m.totalExpense)),
      label: 'Gastos',
      color: theme.palette.error.main,
      valueFormatter: formatSeriesValue,
    },
  ];

  return (
    <ChartCard
      title={`Ingresos vs. gastos ${year}`}
      loading={loading}
      empty={isEmpty(months)}
      emptyMessage={`No hay movimientos en ${year}.`}
    >
      <BarChart height={CHART_HEIGHT} xAxis={xAxis} yAxis={Y_AXIS} series={series} />
    </ChartCard>
  );
}
