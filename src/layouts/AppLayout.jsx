import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router';
import { AppBar, Box, Drawer, IconButton, Toolbar, Typography } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';

import useAuth from '../hooks/useAuth';
import NavList from './NavList';
import UserMenu from './UserMenu';

const DRAWER_WIDTH = 248;

/**
 * Layout de la zona privada: barra superior + menú lateral + <Outlet />.
 * Responsable: Jhostin (Persona A)
 *
 * - El menú se filtra con los roles y permisos del JWT (`NavList`).
 * - Desde `md` el Drawer es permanente; en pantallas menores es temporal: se abre con el botón de la barra
 *   y se cierra al elegir un ítem.
 * - La barra muestra el nombre del JWT con el menú de usuario («Perfil» y «Cerrar sesión»).
 * - No llama al API: barra y menú siguen visibles aunque la página hija cargue o falle.
 */
export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeMobile = () => setMobileOpen(false);
  // Sin `state.from`: quien cierra sesión a propósito no debe volver a esta ruta al iniciar sesión de nuevo.
  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };
  const drawerContent = (
    <>
      <Toolbar />
      <NavList user={user} onNavigate={closeMobile} />
    </>
  );

  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
        <Toolbar>
          <IconButton
            color="inherit"
            edge="start"
            aria-label="Abrir menú"
            onClick={() => setMobileOpen(true)}
            sx={{ mr: 1, display: { md: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap sx={{ flexGrow: 1 }}>Finanzas Personales</Typography>
          <UserMenu name={user?.name} onProfile={() => navigate('/profile')} onLogout={handleLogout} />
        </Toolbar>
      </AppBar>

      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={closeMobile}
        ModalProps={{ keepMounted: true }}
        sx={{ display: { xs: 'block', md: 'none' }, '& .MuiDrawer-paper': { width: DRAWER_WIDTH } }}
      >
        {drawerContent}
      </Drawer>
      <Drawer
        variant="permanent"
        open
        sx={{
          display: { xs: 'none', md: 'block' },
          width: DRAWER_WIDTH,
          flexShrink: 0,
          '& .MuiDrawer-paper': { width: DRAWER_WIDTH },
        }}
      >
        {drawerContent}
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, minWidth: 0, p: { xs: 2, md: 3 } }}>
        <Toolbar />
        <Outlet />
      </Box>
    </Box>
  );
}
