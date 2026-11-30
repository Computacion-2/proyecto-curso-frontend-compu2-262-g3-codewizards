import { Typography, useTheme } from '@mui/material';
import { PieChart } from '@mui/x-charts/PieChart';

import ChartCard, { CHART_HEIGHT } from '../../../components/ChartCard';
import ErrorAlert from '../../../components/ErrorAlert';
import { formatMoney, formatPercent, MONTH_NAMES } from '../../../utils/format';

// Deja sitio al texto «Total de gastos» encima de la dona.
const PIE_HEIGHT = CHART_HEIGHT - 32;
const EMPTY_LIST = [];
const HIGHLIGHT_SCOPE = { fade: 'global', highlight: 'item' };
// Los colores sin significado van primero; success/error/warning (ingreso, gasto, aviso) quedan al
// final para que con pocas categorías no se confundan con esos significados.
const PALETTE_KEYS = ['primary', 'secondary', 'info', 'warning', 'success', 'error'];

// Colores de las porciones tomados del tema (ningún color suelto): primero los `main` de los seis
// colores, luego sus `dark` y por último sus `light` (18 colores; MUI X los repite si hay más categorías).
function themeChartColors(palette) {
  const mains = PALETTE_KEYS.map((key) => palette[key].main);
  const darks = PALETTE_KEYS.map((key) => palette[key].dark);
  const lights = PALETTE_KEYS.map((key) => palette[key].light);
  return [...mains, ...darks, ...lights];
}

/**
 * Gastos del periodo por categoría en una dona (R2). Montos y porcentajes vienen del backend (RN-02),
 * en su orden (mayor gasto primero).
 * Responsable: Persona C
 * Props: report ({ totalExpense, categories: [{ categoryId, categoryName, amount, percentage }] } | null),
 *        month, year (de los selectores, para el título), loading, error, onRetry
 */
export default function ExpensesByCategoryChart({ report, month, year, loading, error, onRetry }) {
  // Hook antes del return temprano (reglas de los hooks, S15).
  const theme = useTheme();

  if (error) {
    return <ErrorAlert error={error} onRetry={onRetry} />;
  }

  const categories = report?.categories ?? EMPTY_LIST;
  const series = [
    {
      innerRadius: '50%',
      paddingAngle: 1,
      cornerRadius: 4,
      highlightScope: HIGHLIGHT_SCOPE,
      data: categories.map((c) => ({ id: c.categoryId, value: Number(c.amount), label: c.categoryName })),
      valueFormatter: (item, { dataIndex }) =>
        `${formatMoney(item.value)} (${formatPercent(categories[dataIndex].percentage)})`,
    },
  ];

  return (
    <ChartCard
      title={`Gastos por categoría · ${MONTH_NAMES[month - 1]} de ${year}`}
      loading={loading}
      empty={categories.length === 0}
      emptyMessage="No registraste gastos en este mes."
    >
      <Typography variant="body2" color="text.secondary">
        {`Total de gastos: ${formatMoney(report?.totalExpense)}`}
      </Typography>
      <PieChart height={PIE_HEIGHT} series={series} colors={themeChartColors(theme.palette)} />
    </ChartCard>
  );
}
