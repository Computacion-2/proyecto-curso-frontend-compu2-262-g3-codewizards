import { Box, Stack, Typography } from '@mui/material';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import PieChartIcon from '@mui/icons-material/PieChart';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import SavingsIcon from '@mui/icons-material/Savings';

const APP_NAME = 'Finanzas Personales';

const HIGHLIGHTS = [
  { icon: SwapHorizIcon, text: 'Registra tus ingresos y gastos.' },
  { icon: PieChartIcon, text: 'Presupuesta el mes y recibe alertas.' },
  { icon: CreditCardIcon, text: 'Controla tus deudas y abonos.' },
  { icon: SavingsIcon, text: 'Lleva planes de ahorro, también compartidos.' },
];

/**
 * Identidad de la app para las pantallas de acceso: icono de MUI + «Finanzas Personales» (sin logo de imagen).
 * Responsable: Jhostin (Persona A)
 * Props: variant — `'panel'` (texto claro sobre el fondo del panel, con la presentación de 4 puntos)
 *        o `'inline'` (colores del tema sobre fondo claro, para el formulario en móvil).
 */
export default function AuthBrand({ variant = 'inline' }) {
  if (variant === 'panel') {
    return (
      <Stack spacing={4} sx={{ color: 'primary.contrastText', maxWidth: 420 }}>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
          <AccountBalanceWalletIcon fontSize="large" />
          <Typography variant="h4" component="p">{APP_NAME}</Typography>
        </Stack>
        <Stack component="ul" spacing={2} sx={{ listStyle: 'none', m: 0, p: 0 }}>
          {HIGHLIGHTS.map(({ icon: Icon, text }) => (
            <Stack component="li" key={text} direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
              <Icon />
              <Typography>{text}</Typography>
            </Stack>
          ))}
        </Stack>
      </Stack>
    );
  }

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'primary.main' }}>
      <AccountBalanceWalletIcon />
      <Typography variant="h5" component="p">{APP_NAME}</Typography>
    </Box>
  );
}
