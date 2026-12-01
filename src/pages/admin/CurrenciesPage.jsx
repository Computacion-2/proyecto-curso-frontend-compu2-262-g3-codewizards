import {
  createCurrency,
  getPublicCurrencies,
  removeCurrency,
  updateCurrency,
} from '../../services/catalogService';
import CatalogManager from './components/CatalogManager';

const CONFIG = {
  title: 'Monedas',
  subtitle: 'Monedas que las personas pueden elegir en su perfil',
  noun: 'Moneda',
  nounLower: 'moneda',
  feminine: true,
  fields: [
    { name: 'code', label: 'Código', maxLength: 3, readOnlyOnEdit: true },
    { name: 'name', label: 'Nombre', maxLength: 50 },
    { name: 'symbol', label: 'Símbolo', maxLength: 5 },
  ],
  columns: [
    { field: 'code', header: 'Código' },
    { field: 'name', header: 'Nombre' },
    { field: 'symbol', header: 'Símbolo' },
  ],
  getAll: getPublicCurrencies,
  create: createCurrency,
  update: updateCurrency,
  remove: removeCurrency,
  getKey: (row) => row.code,
  getName: (row) => `${row.name} (${row.code})`,
};

/**
 * Monedas (solo ADMIN): CRUD del catálogo.
 * Responsable: Jhostin (Persona A)
 */
export default function CurrenciesPage() {
  return <CatalogManager config={CONFIG} />;
}
