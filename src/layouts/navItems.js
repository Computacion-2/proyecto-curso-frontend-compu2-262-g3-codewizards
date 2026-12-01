import DashboardIcon from '@mui/icons-material/Dashboard';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import CategoryIcon from '@mui/icons-material/Category';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import EventRepeatIcon from '@mui/icons-material/EventRepeat';
import PieChartIcon from '@mui/icons-material/PieChart';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import SavingsIcon from '@mui/icons-material/Savings';
import AssessmentIcon from '@mui/icons-material/Assessment';
import PaidIcon from '@mui/icons-material/Paid';
import SchoolIcon from '@mui/icons-material/School';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import PersonIcon from '@mui/icons-material/Person';
import { PERMISSIONS, ROLES } from '../utils/authorities';

const { FINANCE_READ, SAVINGS_MANAGE, CATALOG_ADMIN } = PERMISSIONS;

/**
 * Ítem fijo «Perfil»: visible para toda sesión (sin rol ni permiso), para que quien no tiene
 * permisos nunca vea un menú vacío. Va fuera de las secciones.
 */
export const PROFILE_ITEM = { to: '/profile', label: 'Perfil', icon: PersonIcon };

/**
 * Menú lateral. NavList muestra solo los ítems que el usuario puede ver
 * (mismo rol/permiso que la ruta en router.jsx) y omite las secciones que queden vacías.
 * Cada ítem declara `role`, `permission` (uno) o `anyPermission` (basta uno de la lista).
 */
export const NAV_SECTIONS = [
  {
    title: 'Finanzas',
    items: [
      { to: '/', label: 'Inicio', icon: DashboardIcon, permission: FINANCE_READ },
      { to: '/accounts', label: 'Cuentas', icon: AccountBalanceWalletIcon, permission: FINANCE_READ },
      { to: '/categories', label: 'Categorías', icon: CategoryIcon, anyPermission: [FINANCE_READ, CATALOG_ADMIN] },
      { to: '/transactions', label: 'Movimientos', icon: SwapHorizIcon, permission: FINANCE_READ },
      { to: '/recurring', label: 'Recurrentes', icon: EventRepeatIcon, permission: FINANCE_READ },
      { to: '/budgets', label: 'Presupuestos', icon: PieChartIcon, permission: FINANCE_READ },
      { to: '/debts', label: 'Deudas', icon: CreditCardIcon, permission: FINANCE_READ },
      { to: '/savings-plans', label: 'Planes de ahorro', icon: SavingsIcon, permission: SAVINGS_MANAGE },
      { to: '/reports', label: 'Reportes', icon: AssessmentIcon, permission: FINANCE_READ },
    ],
  },
  {
    title: 'Administración',
    items: [
      { to: '/admin/currencies', label: 'Monedas', icon: PaidIcon, role: ROLES.ADMIN },
      { to: '/admin/academic-programs', label: 'Programas', icon: SchoolIcon, role: ROLES.ADMIN },
      { to: '/admin/account-types', label: 'Tipos de cuenta', icon: AccountTreeIcon, role: ROLES.ADMIN },
    ],
  },
];
