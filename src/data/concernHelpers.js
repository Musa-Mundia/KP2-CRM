import { ROLE_LABELS } from './roles'

export const CONCERN_CATEGORIES = [
    { value: 'general_inquiry', label: 'General Inquiry' },
    { value: 'safeguarding', label: 'Safeguarding' },
    { value: 'technical_issue', label: 'Technical Issue' },
]

export const CATEGORY_LABELS = {
    general_inquiry: 'General Inquiry',
    safeguarding: 'Safeguarding',
    technical_issue: 'Technical Issue',
}

export const ROLES_THAT_CANNOT_RAISE = ['org_head', 'system_admin']

export function getEscalationTarget(role, category) {
    if (category === 'technical_issue') return 'system_admin'
    const map = {
        nb_member: 'nb_leader',
        followup_member: 'followup_leader',
        nb_leader: 'org_head',
        followup_leader: 'org_head',
        leader: 'org_head',
        admin_dept: 'org_head',
    }
    return map[role] || 'org_head'
}

export function getEscalationLabel(role, category) {
    const target = getEscalationTarget(role, category)
    return ROLE_LABELS[target] || target
}
