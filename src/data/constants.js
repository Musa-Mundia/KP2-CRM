import { createContext } from 'react'

// ── Members context (created here to keep MembersContext.jsx a pure component file) ──
export const MembersContext = createContext(null)

// ── Service days ─────────────────────────────────────────────────
export const SERVICE_DAYS = ['Wednesday', 'Sunday']

// ── Member categories ────────────────────────────────────────────
export const MEMBER_CATEGORIES = [
    { value: 'normal',     label: 'Normal Members',                color: 'blue'   },
    { value: 'university', label: 'University Students',            color: 'purple' },
    { value: 'coreTeam',   label: 'Core Team (Pastor & Assistants)', color: 'amber'  },
    { value: 'children',   label: 'Children & Family Members',     color: 'teal'   },
]

// Explicit Tailwind class map (dynamic interpolation doesn't work with Tailwind v4)
export const CATEGORY_STYLES = {
    blue:   { bg: 'bg-blue-50',   border: 'border-blue-100',   text: 'text-blue-800',   dot: 'bg-blue-400',   badge: 'bg-blue-50 text-blue-600 border-blue-200' },
    purple: { bg: 'bg-purple-50', border: 'border-purple-100', text: 'text-purple-800', dot: 'bg-purple-400', badge: 'bg-purple-50 text-purple-600 border-purple-200' },
    amber:  { bg: 'bg-amber-50',  border: 'border-amber-100',  text: 'text-amber-800',  dot: 'bg-amber-400',  badge: 'bg-amber-50 text-amber-600 border-amber-200' },
    teal:   { bg: 'bg-teal-50',   border: 'border-teal-100',   text: 'text-teal-800',   dot: 'bg-teal-400',   badge: 'bg-teal-50 text-teal-600 border-teal-200' },
}

// ── Department definitions ──────────────────────────────────────
export const DEPARTMENTS = [
    'Media',
    'Hospitality',
    'Admin',
    'Service Coordination',
    'Sound',
    'Music Ministry',
    'Sanctuary',
    'Set Up',
    'New Believers',
    'Follow Up',
    'Evangelism',
    'Live Visuals',
    'K-Dancers',
    'K-Drama',
    'Lights',
    'Ushers',
]

// ── Department leadership (lead / sublead) ──────────────────────
// Values are member IDs — null means unassigned (admin can set later)
export const DEPARTMENT_ROLES = {
    'Media':                 { lead: 4,    sublead: null },
    'Hospitality':           { lead: null, sublead: null },
    'Admin':                 { lead: null, sublead: null },
    'Service Coordination':  { lead: null, sublead: null },
    'Sound':                 { lead: 7,    sublead: null },
    'Music Ministry':        { lead: 1,    sublead: 5 },
    'Ministry':              { lead: 5,    sublead: null },
    'Sanctuary':             { lead: null, sublead: null },
    'Set Up':                { lead: null, sublead: null },
    'New Believers':         { lead: null, sublead: null },
    'Follow Up':             { lead: 8,    sublead: null },
    'Evangelism':            { lead: 8,    sublead: null },
    'Live Visuals':          { lead: 2,    sublead: null },
    'K-Dancers':             { lead: null, sublead: null },
    'K-Drama':               { lead: null, sublead: null },
    'Lights':                { lead: 7,    sublead: null },
    'Ushers':                { lead: 3,    sublead: null },
}

// ── Seed data ───────────────────────────────────────────────────
export const seedMembers = [
    { id: 1,  name: 'Jane Cooper',       memberType: 'Serving',       phone: '07412345678', email: 'jane@church.org',     departments: ['Music'],                    status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 2,  name: 'Floyd Miles',        memberType: 'Serving',       phone: '07523456789', email: 'floyd@church.org',    departments: ['Media', 'Live Visuals'],     status: 'Inactive', lastAttendance: '2026-03-10', category: 'normal' },
    { id: 3,  name: 'Ronald Richards',    memberType: 'Serving',       phone: '07634567890', email: 'ronald@church.org',   departments: ['Ushers'],                   status: 'Inactive', lastAttendance: '2026-03-15', category: 'coreTeam' },
    { id: 4,  name: 'Marvin McKinney',    memberType: 'Serving',       phone: '07745678901', email: 'marvin@church.org',   departments: ['Media'],                    status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 5,  name: 'Jerome Bell',        memberType: 'Serving',       phone: '07856789012', email: 'jerome@church.org',   departments: ['Music', 'Ministry'],        status: 'Active',   lastAttendance: '2026-04-06', category: 'coreTeam' },
    { id: 6,  name: 'Kathryn Murphy',     memberType: 'Congregation',  phone: '07967890123', email: 'kathryn@church.org',  departments: [],                           status: 'Active',   lastAttendance: '2026-04-06', category: 'university' },
    { id: 7,  name: 'Jacob Jones',        memberType: 'Serving',       phone: '07478901234', email: 'jacob@church.org',    departments: ['Sound', 'Lights'],          status: 'Active',   lastAttendance: '2026-03-20', category: 'university' },
    { id: 8,  name: 'Kristin Watson',     memberType: 'Serving',       phone: '07589012345', email: 'kristin@church.org',  departments: ['Evangelism', 'Follow Up'],   status: 'Inactive', lastAttendance: '2026-02-28', category: 'children' },
]
