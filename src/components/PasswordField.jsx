import { useState } from 'react';
import { IconButton, InputAdornment, TextField } from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';

/**
 * Campo de contraseña con botón para mostrar u ocultar el texto.
 * Responsable: Jhostin (Persona A)
 * Props: name, label, value, onChange, error? (booleano), helperText?, disabled? (false), autoComplete?
 */
export default function PasswordField({
  name, label, value, onChange, error = false, helperText, disabled = false, autoComplete,
}) {
  const [show, setShow] = useState(false);

  return (
    <TextField
      name={name}
      label={label}
      value={value}
      onChange={onChange}
      type={show ? 'text' : 'password'}
      error={error}
      helperText={helperText}
      disabled={disabled}
      autoComplete={autoComplete}
      fullWidth
      sx={{
        // Oculta el ojo nativo de Edge/IE para dejar solo el botón de MUI.
        '& input::-ms-reveal, & input::-ms-clear': { display: 'none' },
      }}
      slotProps={{
        input: {
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                edge="end"
                disabled={disabled}
                aria-label={show ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                onClick={() => setShow((prev) => !prev)}
              >
                {show ? <VisibilityOffIcon /> : <VisibilityIcon />}
              </IconButton>
            </InputAdornment>
          ),
        },
      }}
    />
  );
}
