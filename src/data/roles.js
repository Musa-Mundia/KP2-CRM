/**
 * ─────────────────────────────────────────────────────────────────
 *  ROLES & PERMISSIONS FRAMEWORK
 * ─────────────────────────────────────────────────────────────────
 *  Authority hierarchy:
 *    system_admin     → full system + full data
 *    org_head         → full data (all depts, read/write), NO system config
 *    leader           → own dept data (read/write), personal soul tracker, congregation (read)
 *    nb_leader        → New Believers dept souls (read/write), can view FU souls, congregation
 *    followup_leader  → Follow-Up dept souls (read/write), can view NB souls, congregation
 *    nb_member        → NB dept souls (read-only), no congregation
 *    followup_member  → FU dept souls (read-only), no congregation
 *    admin_dept       → attendance + registers + form integrations + soul access
 *
 *  When AWS Cognito is connected, roles will be derived from
 *  Cognito groups / claims. For now the login form lets you pick
 *  a role to preview each experience.
 * ─────────────────────────────────────────────────────────────────
 */

export const ROLES = {
    SYSTEM_ADMIN: 'system_admin',
    ORG_HEAD: 'org_head',
    LEADER: 'leader',
    NB_LEADER: 'nb_leader',
    FOLLOWUP_LEADER: 'followup_leader',
    NB_MEMBER: 'nb_member',
    FOLLOWUP_MEMBER: 'followup_member',
    ADMIN_DEPT: 'admin_dept',
}

export const ROLE_LABELS = {
    system_admin: 'System Administrator',
    org_head: 'Organisational Head',
    leader: 'Department Leader',
    nb_leader: 'New Believers Leader',
    followup_leader: 'Follow-Up Leader',
    nb_member: 'New Believers Member',
    followup_member: 'Follow-Up Member',
    admin_dept: 'Administration Department',
}

// ── Navigation items visible to each role ────────────────────────
export const ROLE_NAV_ITEMS = {
    system_admin: [
        { label: 'Dashboard' },
        { label: 'Departments' },
        { label: 'Members' },
        { label: 'Attendance' },
        { label: 'Messages' },
        { label: 'All Members' },
        { label: 'Form Integrations' },
        { label: 'System Logs' },
    ],
    org_head: [
        { label: 'Dashboard' },
        { label: 'Departments' },
        { label: 'Members' },
        { label: 'Attendance' },
        { label: 'Messages' },
        { label: 'All Members' },
        { label: 'System Logs' },
    ],
    leader: [
        { label: 'My Department' },
        { label: 'Personal Soul Tracker' },
        { label: 'Messages' },
    ],
    nb_leader: [
        { label: 'My Souls' },
        { label: 'Congregation' },
        { label: 'Messages' },
    ],
    followup_leader: [
        { label: 'My Souls' },
        { label: 'Congregation' },
        { label: 'Messages' },
    ],
    nb_member: [
        { label: 'My Souls' },
        { label: 'Messages' },
    ],
    followup_member: [
        { label: 'My Souls' },
        { label: 'Messages' },
    ],
    admin_dept: [
        { label: 'Dashboard' },
        { label: 'Attendance' },
        { label: 'Form Integrations' },
        { label: 'My Souls' },
        { label: 'Congregation' },
        { label: 'Messages' },
    ],
}

// ── What each role is allowed to do ─────────────────────────────
export const ROLE_PERMISSIONS = {
    system_admin: {
        canManageMembers: true,
        canViewAllMembers: true,
        canManageAttendance: true,
        canViewDepartments: true,
        canManageRoles: true,
        canViewFormIntegrations: true,
        canViewMessages: true,
        canManageMessages: true,
        canViewAssignedSouls: false,
        canEditSouls: false,
        canViewCrossDeptSouls: false,
        canViewPersonalTracker: false,
        canViewCongregation: true,
        canManageSystem: true,
        canViewSystemLogs: true,
        canViewAttendanceAlerts: true,
        canAssignLeaders: true,
    },
    org_head: {
        canManageMembers: true,
        canViewAllMembers: true,
        canManageAttendance: true,
        canViewDepartments: true,
        canManageRoles: false,
        canViewFormIntegrations: false,
        canViewMessages: true,
        canManageMessages: true,
        canViewAssignedSouls: false,
        canEditSouls: false,
        canViewCrossDeptSouls: false,
        canViewPersonalTracker: false,
        canViewCongregation: true,
        canManageSystem: false,
        canViewSystemLogs: true,
        canViewAttendanceAlerts: true,
        canAssignLeaders: true,
    },
    leader: {
        canManageMembers: 'department',
        canViewAllMembers: false,
        canManageAttendance: 'department',
        canViewDepartments: 'own',
        canManageRoles: false,
        canViewFormIntegrations: false,
        canViewMessages: true,
        canManageMessages: false,
        canViewAssignedSouls: false,
        canEditSouls: false,
        canViewCrossDeptSouls: false,
        canViewPersonalTracker: true,
        canViewCongregation: false,
        canManageSystem: false,
        canViewSystemLogs: false,
        canViewAttendanceAlerts: 'department',
        canAssignLeaders: false,
    },
    nb_leader: {
        canManageMembers: false,
        canViewAllMembers: false,
        canManageAttendance: false,
        canViewDepartments: false,
        canManageRoles: false,
        canViewFormIntegrations: false,
        canViewMessages: true,
        canManageMessages: false,
        canViewAssignedSouls: true,
        canEditSouls: true,
        canViewCrossDeptSouls: true,
        canViewPersonalTracker: false,
        canViewCongregation: true,
        canManageSystem: false,
        canViewSystemLogs: false,
        canViewAttendanceAlerts: true,
        canAssignLeaders: false,
    },
    followup_leader: {
        canManageMembers: false,
        canViewAllMembers: false,
        canManageAttendance: false,
        canViewDepartments: false,
        canManageRoles: false,
        canViewFormIntegrations: false,
        canViewMessages: true,
        canManageMessages: false,
        canViewAssignedSouls: true,
        canEditSouls: true,
        canViewCrossDeptSouls: true,
        canViewPersonalTracker: false,
        canViewCongregation: true,
        canManageSystem: false,
        canViewSystemLogs: false,
        canViewAttendanceAlerts: true,
        canAssignLeaders: false,
    },
    nb_member: {
        canManageMembers: false,
        canViewAllMembers: false,
        canManageAttendance: false,
        canViewDepartments: false,
        canManageRoles: false,
        canViewFormIntegrations: false,
        canViewMessages: true,
        canManageMessages: false,
        canViewAssignedSouls: true,
        canEditSouls: false,
        canViewCrossDeptSouls: false,
        canViewPersonalTracker: false,
        canViewCongregation: false,
        canManageSystem: false,
        canViewSystemLogs: false,
        canViewAttendanceAlerts: false,
        canAssignLeaders: false,
    },
    followup_member: {
        canManageMembers: false,
        canViewAllMembers: false,
        canManageAttendance: false,
        canViewDepartments: false,
        canManageRoles: false,
        canViewFormIntegrations: false,
        canViewMessages: true,
        canManageMessages: false,
        canViewAssignedSouls: true,
        canEditSouls: false,
        canViewCrossDeptSouls: false,
        canViewPersonalTracker: false,
        canViewCongregation: false,
        canManageSystem: false,
        canViewSystemLogs: false,
        canViewAttendanceAlerts: false,
        canAssignLeaders: false,
    },
    admin_dept: {
        canManageMembers: false,
        canViewAllMembers: false,
        canManageAttendance: true,
        canViewDepartments: false,
        canManageRoles: false,
        canViewFormIntegrations: true,
        canViewMessages: true,
        canManageMessages: true,
        canViewAssignedSouls: true,
        canEditSouls: false,
        canViewCrossDeptSouls: false,
        canViewPersonalTracker: false,
        canViewCongregation: true,
        canManageSystem: false,
        canViewSystemLogs: false,
        canViewAttendanceAlerts: true,
        canAssignLeaders: false,
    },
}

// Roles that require a department selection at login
export const ROLES_REQUIRING_DEPARTMENT = [
    ROLES.LEADER,
    ROLES.NB_LEADER,
    ROLES.FOLLOWUP_LEADER,
    ROLES.NB_MEMBER,
    ROLES.FOLLOWUP_MEMBER,
]

// Roles that access the My Souls page
export const SOUL_ROLES = [
    ROLES.NB_LEADER,
    ROLES.FOLLOWUP_LEADER,
    ROLES.NB_MEMBER,
    ROLES.FOLLOWUP_MEMBER,
]
