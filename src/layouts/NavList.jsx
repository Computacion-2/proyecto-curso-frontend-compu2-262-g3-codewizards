import { useMemo } from 'react';
import { NavLink } from 'react-router';
import { List, ListItemButton, ListItemIcon, ListItemText, ListSubheader } from '@mui/material';

import { hasPermission, hasRole } from '../utils/authorities';
import { NAV_SECTIONS, PROFILE_ITEM } from './navItems';

// Los ítems sin permiso se ocultan (no se deshabilitan); «Perfil» no declara ninguno y siempre se ve.
function canSee(user, item) {
  if (item.role) {
    return hasRole(user, item.role);
  }
  if (item.anyPermission) {
    return item.anyPermission.some((permission) => hasPermission(user, permission));
  }
  if (item.permission) {
    return hasPermission(user, item.permission);
  }
  return true;
}

const PROFILE_SECTION = { title: null, items: [PROFILE_ITEM] };

/**
 * Lista del menú lateral filtrada por los roles y permisos de la sesión.
 * Responsable: Jhostin (Persona A)
 * Props: user (claims del JWT), onNavigate? (se llama al elegir un ítem; el Drawer móvil lo usa para cerrarse).
 */
export default function NavList({ user, onNavigate }) {
  const sections = useMemo(() => {
    const visible = NAV_SECTIONS
      .map((section) => ({ ...section, items: section.items.filter((item) => canSee(user, item)) }))
      .filter((section) => section.items.length > 0);
    return [PROFILE_SECTION, ...visible];
  }, [user]);

  return sections.map((section) => (
    <List
      key={section.title ?? 'profile'}
      subheader={section.title ? <ListSubheader>{section.title}</ListSubheader> : undefined}
    >
      {section.items.map(({ to, label, icon: Icon }) => (
        <ListItemButton key={to} component={NavLink} to={to} end={to === '/'} onClick={onNavigate}>
          <ListItemIcon><Icon /></ListItemIcon>
          <ListItemText primary={label} />
        </ListItemButton>
      ))}
    </List>
  ));
}
