import { getPublicCurrencies } from '../../services/catalogService';
import CatalogManager from './components/CatalogManager';

const CONFIG = {
  title: 'Monedas',
  subtitle: 'Monedas que las personas pueden elegir en su perfil',
  nounLower: 'moneda',
  columns: [
    { field: 'code', header: 'Código' },
    { field: 'name', header: 'Nombre' },
    { field: 'symbol', header: 'Símbolo' },
  ],
  getAll: getPublicCurrencies,
  getKey: (row) => row.code,
};

/**
 * Monedas (solo ADMIN): CRUD del catálogo.
 * Responsable: Jhostin (Persona A)
 */
export default function CurrenciesPage() {
  return <CatalogManager config={CONFIG} />;
}
