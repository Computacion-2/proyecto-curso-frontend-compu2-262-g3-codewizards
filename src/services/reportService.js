import { api } from '../api/axiosClient';

/**
 * Reportes (solo lectura, FINANCE_READ). Solo datos del usuario autenticado: no hay ids en las rutas.
 * Responsable: Persona C
 *
 * Endpoints (base: VITE_API_URL = .../finanzas-personales/rest):
 *   GET /reports/monthly-summary                    → { month, year, totalIncome, totalExpense, balance,
 *                                                       budgets: Budget[], upcomingDebts: Upcoming[] }
 *   GET /reports/expenses-by-category?month&year    → { month, year, totalExpense,
 *                                                       categories: [{ categoryId, categoryName, amount, percentage }] }
 *   GET /reports/income-vs-expenses?year            → { year, months: [{ month, totalIncome, totalExpense, balance }] } (12)
 *   GET /reports/savings-evolution?year             → { year, months: [{ month, contributed, accumulated }] } (12)
 *
 * Budget = { budgetId, categoryId, categoryName, month, year, capAmount, consumedAmount, availableAmount,
 *            percentage, alertLevel ('OK' | 'NEAR' | 'EXCEEDED'), exceededAmount }
 * Upcoming = { debtId, counterparty, type ('D' | 'A'), dueDate, pendingAmount }
 *
 * R1 siempre es el mes en curso (RN-03): el backend no acepta periodo.
 */

/** Resumen del mes en curso: totales, presupuestos y deudas vencidas o por vencer (R1). */
export async function getMonthlySummary() {
  const res = await api.get('/reports/monthly-summary');
  return res.data;
}

/** Gastos de un mes agrupados por categoría, mayor gasto primero (R2). */
export async function getExpensesByCategory(month, year) {
  const res = await api.get('/reports/expenses-by-category', { params: { month, year } });
  return res.data;
}

/** Ingresos, gastos y balance de los 12 meses de un año (R3). */
export async function getIncomeVsExpenses(year) {
  const res = await api.get('/reports/income-vs-expenses', { params: { year } });
  return res.data;
}

/** Aporte del mes y ahorro acumulado de los 12 meses de un año (R4). */
export async function getSavingsEvolution(year) {
  const res = await api.get('/reports/savings-evolution', { params: { year } });
  return res.data;
}
