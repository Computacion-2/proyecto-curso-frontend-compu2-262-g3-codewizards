import FinanceDelete from '../../transactions/components/FinanceDelete';
import FinanceForm from '../../transactions/components/FinanceForm';
import * as recurring from '../../../services/recurringService';
import { CONFIRM_FIELDS, confirmBody, confirmValues, recurringBody, recurringFields, recurringValues } from '../recurringFields';

// Responsable: Persona B.
export default function RecurringDialogs({ dialog, accounts, categories, onClose, onChanged }) {
  const { mode, row } = dialog;
  if (mode === 'delete') {
    return <FinanceDelete title="Eliminar recurrente" message={`¿Quieres eliminar «${row.name}»?`}
      remove={() => recurring.remove(row.id)} onClose={onClose}
      onRemoved={(success) => onChanged(success, 'Recurrente eliminado.')} />;
  }
  if (mode === 'confirm') {
    return <FinanceForm title={`Confirmar «${row.name}»`} submitLabel="Confirmar" fields={CONFIRM_FIELDS}
      initial={confirmValues(row)} save={(values) => recurring.confirm(row.id, confirmBody(values))}
      onClose={onClose} onSaved={(success) => onChanged(success, 'Movimiento registrado.')} />;
  }
  return (
    <FinanceForm title={row ? 'Editar recurrente' : 'Nuevo recurrente'}
      fields={recurringFields(accounts, categories, row)} initial={recurringValues(row)}
      save={(values) => row ? recurring.update(row.id, recurringBody(values)) : recurring.create(recurringBody(values))}
      onClose={onClose} onSaved={(success) => onChanged(success, row ? 'Recurrente actualizado.' : 'Recurrente creado.')} />
  );
}
