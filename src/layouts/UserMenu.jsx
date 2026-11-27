import { useState } from 'react';
import { Button, ListItemIcon, ListItemText, Menu, MenuItem, Typography } from '@mui/material';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import PersonIcon from '@mui/icons-material/Person';
import LogoutIcon from '@mui/icons-material/Logout';

/**
 * Menú de usuario de la barra superior: nombre de la persona y las opciones «Perfil» y «Cerrar sesión».
 * Responsable: Jhostin (Persona A)
 * Props: name (claim `name` del JWT; si es largo se recorta con «…»), onProfile, onLogout.
 */
export default function UserMenu({ name, onProfile, onLogout }) {
  const [anchorEl, setAnchorEl] = useState(null);

  const close = () => setAnchorEl(null);
  const choose = (action) => () => {
    close();
    action();
  };

  return (
    <>
      <Button
        color="inherit"
        startIcon={<AccountCircleIcon />}
        aria-haspopup="menu"
        aria-expanded={Boolean(anchorEl)}
        onClick={(event) => setAnchorEl(event.currentTarget)}
        sx={{ minWidth: 0, maxWidth: { xs: 160, sm: 280 } }}
      >
        <Typography component="span" noWrap sx={{ minWidth: 0 }}>{name}</Typography>
      </Button>
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={close}>
        <MenuItem onClick={choose(onProfile)}>
          <ListItemIcon><PersonIcon fontSize="small" /></ListItemIcon>
          <ListItemText>Perfil</ListItemText>
        </MenuItem>
        <MenuItem onClick={choose(onLogout)}>
          <ListItemIcon><LogoutIcon fontSize="small" /></ListItemIcon>
          <ListItemText>Cerrar sesión</ListItemText>
        </MenuItem>
      </Menu>
    </>
  );
}
