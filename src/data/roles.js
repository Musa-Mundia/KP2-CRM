/**
 * ─────────────────────────────────────────────────────────────────
 *  ROLES & PERMISSIONS FRAMEWORK
 * ─────────────────────────────────────────────────────────────────
 *  Defines the available user roles and what each role can access.
 *  When AWS Cognito is connected, roles will be derived from
 *  Cognito groups / claims. For now the login form lets you pick
 *  a role to preview each experience.
 *
 *  To add a new role:
 *    1. Add its key to ROLES.
 *    2. Add a label to ROLE_LABELS.
 *    3. Define its nav items in ROLE_NAV_ITEMS.
 *    4. Define its permissions in ROLE_PERMISSIONS.
 *    5. Add a case in Dashboard.jsx for any new pages it needs.
 * ─────────────────────────────────────────────────────────────────
 */

export const ROLES = {
    ADMIN: 'admin',
    NEW_BELIEVERS: 'new_believers',
    FOLLOW_UP: 'follow_up',
}

export const ROLE_LABELS = {
    admin: 'Administrator',
    new_believers: 'New Believers Worker',
    follow_up: 'Follow Up Worker',
}

// ── Navigation items visible to each role ────────────────────────
export const ROLE_NAV_ITEMS = {
    admin: [
        { label: 'Dashboard' },
        { label: 'Departments' },
        { label: 'Members' },
        { label: 'Attendance' },
        { label: 'Messages' },
        { label: 'All Members' },
        { label: 'Form Integrations' },
    ],
    new_believers: [
        { label: 'My Souls' },
        { label: 'Congregation' },
    ],
    follow_up: [
        { label: 'My Souls' },
        { label: 'Congregation' },
    ],
}

// ── What each role is allowed to do ─────────────────────────────
// These flags are checked via useUser().permissions throughout the UI.
// Extend this object as you add features — never hard-code role checks
// outside of this file.
export const ROLE_PERMISSIONS = {
    admin: {
        canManageMembers: true,
        canViewAllMembers: true,
        canManageAttendance: true,
        canViewDepartments: true,
        canManageRoles: true,
        canViewFormIntegrations: true,
        canViewMessages: true,
        canViewAssignedSouls: false,
        canViewCongregation: true,
    },
    new_believers: {
        canManageMembers: false,
        canViewAllMembers: false,
        canManageAttendance: false,
        canViewDepartments: false,
        canManageRoles: false,
        canViewFormIntegrations: false,
        canViewMessages: false,
        canViewAssignedSouls: true,
        canViewCongregation: true,
    },
    follow_up: {
        canManageMembers: false,
        canViewAllMembers: false,
        canManageAttendance: false,
        canViewDepartments: false,
        canManageRoles: false,
        canViewFormIntegrations: false,
        canViewMessages: false,
        canViewAssignedSouls: true,
        canViewCongregation: true,
    },
}
