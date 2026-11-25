import { Typography } from '@mui/material';
import { formatMoney } from '../utils/format';

/**
 * Muestra un monto con formato de moneda; verde si es ingreso y rojo si es gasto.
 * Responsable: Persona C
 * Props: value, currency?, type? ('I' | 'G')
 * TODO: color según type usando theme.palette.success / error.
 */
export default function MoneyText({ value, currency }) {
  return <Typography component="span">{formatMoney(value, currency)}</Typography>;
}
