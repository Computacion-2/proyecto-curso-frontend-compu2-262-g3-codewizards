import { NavLink, Outlet } from 'react-router';
import {
  AppBar, Box, Drawer, List, ListItemButton, ListItemIcon, ListItemText, ListSubheader, Toolbar, Typography,
} from '@mui/material';
import { NAV_SECTIONS } from './navItems';

const DRAWER_WIDTH = 248;

/**
 * Layout de la zona privada: barra superior + menú lateral + <Outlet />.
 * Responsable: Jhostin (Persona A)
 *
 * TODO:
 *  - Filtrar NAV_SECTIONS con hasRole/hasPermission del usuario.
 *  - Menú de usuario en la AppBar (nombre del JWT, Perfil, Cerrar sesión).
 *  - Drawer temporal en móvil.
 */
export default function AppLayout() {
  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar position="fixed" sx={{ zIndex: (t) => t.zIndex.drawer + 1 }}>
        <Toolbar>
          <Typography variant="h6">Finanzas Personales</Typography>
        </Toolbar>
      </AppBar>

      <Drawer
        variant="permanent"
        sx={{ width: DRAWER_WIDTH, '& .MuiDrawer-paper': { width: DRAWER_WIDTH } }}
      >
        <Toolbar />
        {NAV_SECTIONS.map((section) => (
          <List key={section.title} subheader={<ListSubheader>{section.title}</ListSubheader>}>
            {section.items.map(({ to, label, icon: Icon }) => (
              <ListItemButton key={to} component={NavLink} to={to} end={to === '/'}>
                <ListItemIcon><Icon /></ListItemIcon>
                <ListItemText primary={label} />
              </ListItemButton>
            ))}
          </List>
        ))}
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
        <Toolbar />
        <Outlet />
      </Box>
    </Box>
  );
}
