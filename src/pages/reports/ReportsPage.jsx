import { useState } from 'react';
import { Box } from '@mui/material';

import PageHeader from '../../components/PageHeader';
import useFetch from '../../hooks/useFetch';
import * as reportService from '../../services/reportService';
import { currentMonthInBogota } from '../../utils/format';
import ExpensesByCategoryChart from './components/ExpensesByCategoryChart';
import IncomeExpenseChart from './components/IncomeExpenseChart';
import PeriodSelector from './components/PeriodSelector';
import SavingsEvolutionChart from './components/SavingsEvolutionChart';

const FULL_WIDTH_SX = { gridColumn: { lg: '1 / -1' } };
const CHARTS_GRID_SX = { display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' }, gap: 2 };

/**
 * Reportes: gráficas del periodo elegido. El periodo vive en useState (arranca en el mes en curso de
 * Bogotá y no va en la URL); cada gráfica tiene su propia carga para cargar y fallar por separado (RN-11).
 * Responsable: Persona C
 *
 * Conceptos de clase: S15 useState con valor inicial perezoso y custom hook useFetch con dependencias
 * (cambiar el mes solo vuelve a pedir R2); S14 estado levantado con callbacks; S16 tres estados.
 */
export default function ReportsPage() {
  // Inicial perezoso: currentMonthInBogota() se ejecuta solo en el primer render.
  const [month, setMonth] = useState(() => currentMonthInBogota().month);
  const [year, setYear] = useState(() => currentMonthInBogota().year);
  const expenses = useFetch(() => reportService.getExpensesByCategory(month, year), [month, year]);
  const incomeVsExpenses = useFetch(() => reportService.getIncomeVsExpenses(year), [year]);
  const savings = useFetch(() => reportService.getSavingsEvolution(year), [year]);

  return (
    <>
      <PageHeader
        title="Reportes"
        subtitle="Tus gastos, ingresos y ahorro por periodo"
        actions={<PeriodSelector month={month} year={year} onMonthChange={setMonth} onYearChange={setYear} />}
      />
      <Box sx={CHARTS_GRID_SX}>
        <ExpensesByCategoryChart
          report={expenses.data}
          month={month}
          year={year}
          loading={expenses.loading}
          error={expenses.error}
          onRetry={expenses.reload}
        />
        <IncomeExpenseChart
          report={incomeVsExpenses.data}
          year={year}
          loading={incomeVsExpenses.loading}
          error={incomeVsExpenses.error}
          onRetry={incomeVsExpenses.reload}
        />
        <Box sx={FULL_WIDTH_SX}>
          <SavingsEvolutionChart
            report={savings.data}
            year={year}
            loading={savings.loading}
            error={savings.error}
            onRetry={savings.reload}
          />
        </Box>
      </Box>
    </>
  );
}
