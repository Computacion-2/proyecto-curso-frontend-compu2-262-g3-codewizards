import { RECURRING_FREQUENCIES, RECURRING_STATUSES } from '../../constants/domainCodes';
import { todayInBogota } from '../../utils/format';
import {
  AMOUNT_FIELD, catalogFields, codeOptions, DATE_FIELD, DESCRIPTION_FIELD, RECEIPT_FIELD,
} from '../transactions/transactionFields';

const OCCURRENCE = { name: 'occurrence', label: 'Ocurrencia programada', type: 'date', required: true };
export const CONFIRM_FIELDS = [AMOUNT_FIELD, DATE_FIELD, OCCURRENCE, DESCRIPTION_FIELD, RECEIPT_FIELD];

export function recurringFields(accounts, categories, row) {
  const fields = [
    ...catalogFields(accounts, categories, row?.financialAccountId),
    { name: 'name', label: 'Nombre', required: true },
    DESCRIPTION_FIELD,
    AMOUNT_FIELD,
    { name: 'frequency', label: 'Frecuencia', options: codeOptions(RECURRING_FREQUENCIES), required: true },
    { name: 'cutoffDate', label: 'Fecha de corte', type: 'date', required: true },
    { name: 'nextDate', label: 'Próxima fecha', type: 'date', required: true },
  ];
  if (row) {
    fields.push({ name: 'status', label: 'Estado', options: codeOptions(RECURRING_STATUSES), required: true });
  }
  return fields;
}

export function recurringValues(row) {
  const defaults = {
    financialAccountId: '',
    categoryId: '',
    name: '',
    description: '',
    amount: '',
    frequency: 'M',
    cutoffDate: todayInBogota(),
    nextDate: todayInBogota(),
  };
  if (!row) {
    return defaults;
  }
  Object.keys(defaults).forEach((key) => {
    defaults[key] = row[key] ?? defaults[key];
  });
  return { ...defaults, status: row.status };
}
export function recurringBody(values) {
  return {
    ...values,
    financialAccountId: Number(values.financialAccountId) || null,
    categoryId: Number(values.categoryId) || null,
    name: values.name.trim(),
    description: values.description.trim() || null,
    amount: values.amount === '' ? null : Number(values.amount),
    cutoffDate: values.cutoffDate || null,
    nextDate: values.nextDate || null,
  };
}

export function confirmValues(row) {
  return { amount: row.amount, date: todayInBogota(), occurrence: row.nextDate, description: row.description ?? '', receiptImage: '' };
}

export function confirmBody(values) {
  return {
    ...values,
    amount: values.amount === '' ? null : Number(values.amount),
    date: values.date || null,
    occurrence: values.occurrence || null,
    description: values.description.trim() || null,
    receiptImage: values.receiptImage.trim() || null,
  };
}
