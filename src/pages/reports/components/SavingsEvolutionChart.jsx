import { useTheme } from '@mui/material';
import { LineChart, lineClasses } from '@mui/x-charts/LineChart';

import ChartCard, { CHART_HEIGHT } from '../../../components/ChartCard';
import ErrorAlert from '../../../components/ErrorAlert';
import { formatCompactMoney, formatMoney, shortMonth } from '../../../utils/format';

const EMPTY_LIST = [];
const Y_AXIS = [{ width: 64, valueFormatter: (value) => formatCompactMoney(value) }];
// El área se pinta con el color pleno de la serie: se le baja la opacidad (no es un color nuevo).
const AREA_SX = { [`& .${lineClasses.area}`]: { fillOpacity: 0.2 } };

// Sin ahorro en el año: los 12 acumulados en 0 (presentación, no un total).
function isEmpty(months) {
  return months.every((m) => Number(m.accumulated) === 0);
}

/**
 * Ahorro acumulado mes a mes en los planes de ahorro (R4), con el aporte del mes en el tooltip.
 * El acumulado lo calcula el backend y arrastra el de años anteriores (RN-07).
 * Responsable: Persona C
 * Props: report ({ year, months: [{ month, contributed, accumulated }] } | null), year, loading, error, onRetry
 */
export default function SavingsEvolutionChart({ report, year, loading, error, onRetry }) {
  // Hook antes del return temprano (reglas de los hooks, S15).
  const theme = useTheme();

  if (error) {
    return <ErrorAlert error={error} onRetry={onRetry} />;
  }

  const months = report?.months ?? EMPTY_LIST;
  const xAxis = [{ scaleType: 'point', data: months.map((m) => m.month), valueFormatter: (month) => shortMonth(month) }];
  const series = [
    {
      data: months.map((m) => Number(m.accumulated)),
      label: 'Ahorro acumulado',
      area: true,
      color: theme.palette.primary.main,
      valueFormatter: (value, { dataIndex }) =>
        `${formatMoney(value)} (aporte del mes: ${formatMoney(months[dataIndex].contributed)})`,
    },
  ];

  return (
    <ChartCard
      title={`Evolución del ahorro ${year}`}
      loading={loading}
      empty={isEmpty(months)}
      emptyMessage={`Aún no tienes aportes a planes de ahorro en ${year}.`}
    >
      <LineChart height={CHART_HEIGHT} hideLegend xAxis={xAxis} yAxis={Y_AXIS} series={series} sx={AREA_SX} />
    </ChartCard>
  );
}
