import { createContext, useContext } from 'react'
import { ROLE_PERMISSIONS, ROLE_NAV_ITEMS, ROLE_LABELS } from './roles'

export const UserContext = createContext(null)

export function UserProvider({ user, children }) {
    const role = user?.role || 'system_admin'
    const department = user?.department || null
    const permissions = ROLE_PERMISSIONS[role] ?? ROLE_PERMISSIONS.system_admin
    const navItems = ROLE_NAV_ITEMS[role] ?? ROLE_NAV_ITEMS.system_admin
    const roleLabel = ROLE_LABELS[role] ?? 'Unknown Role'

    return (
        <UserContext.Provider value={{ user, role, department, permissions, navItems, roleLabel }}>
            {children}
        </UserContext.Provider>
    )
}
