import FinanceDelete from '../../transactions/components/FinanceDelete';
import FinanceForm from '../../transactions/components/FinanceForm';
import { toOptions } from '../../transactions/transactionFields';
import * as budgets from '../../../services/budgetService';
import BudgetSuggestions from './BudgetSuggestions';

const CAP_FIELD = { name: 'capAmount', label: 'Tope', type: 'number', required: true };

function saveBudget(row, values, period) {
  const capAmount = values.capAmount === '' ? null : Number(values.capAmount);
  if (row) {
    return budgets.update(row.budgetId, { capAmount });
  }
  return budgets.create({ ...period, categoryId: Number(values.categoryId) || null, capAmount });
}

function fieldsFor(row, categories) {
  if (row) {
    return [CAP_FIELD];
  }
  return [{ name: 'categoryId', label: 'Categoría de gasto', options: toOptions(categories), required: true }, CAP_FIELD];
}

// Responsable: Persona B.
export default function BudgetDialogs({ dialog, period, categories, onClose, onChanged }) {
  const { mode, row } = dialog;
  if (mode === 'delete') {
    return <FinanceDelete title="Eliminar presupuesto" message={`¿Quieres eliminar el presupuesto de «${row.categoryName}»?`}
      remove={() => budgets.remove(row.budgetId)} onClose={onClose}
      onRemoved={(success) => onChanged(success, 'Presupuesto eliminado.')} />;
  }
  if (mode === 'suggestions') {
    return <BudgetSuggestions period={period} onClose={onClose}
      onSaved={(success) => onChanged(success, 'Presupuestos creados.')} />;
  }
  return (
    <FinanceForm title={row ? 'Editar presupuesto' : 'Nuevo presupuesto'} fields={fieldsFor(row, categories)}
      initial={{ categoryId: '', capAmount: row?.capAmount ?? '' }}
      save={(values) => saveBudget(row, values, period)} onClose={onClose}
      onSaved={(success) => onChanged(success, row ? 'Presupuesto actualizado.' : 'Presupuesto creado.')} />
  );
}
