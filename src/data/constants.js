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
    'Media':                 { lead: 4,    sublead: 41 },
    'Hospitality':           { lead: 50,   sublead: 51 },
    'Admin':                 { lead: 55,   sublead: 56 },
    'Service Coordination':  { lead: 60,   sublead: 61 },
    'Sound':                 { lead: 7,    sublead: 65 },
    'Music Ministry':        { lead: 1,    sublead: 5 },
    'Sanctuary':             { lead: 70,   sublead: 71 },
    'Set Up':                { lead: 75,   sublead: 76 },
    'New Believers':         { lead: 9,    sublead: 10 },
    'Follow Up':             { lead: 11,   sublead: 85 },
    'Evangelism':            { lead: 8,    sublead: 90 },
    'Live Visuals':          { lead: 45,   sublead: 46 },
    'K-Dancers':             { lead: 95,   sublead: 96 },
    'K-Drama':               { lead: 100,  sublead: 101 },
    'Lights':                { lead: 105,  sublead: 106 },
    'Ushers':                { lead: 3,    sublead: 110 },
}

// ── Seed data ───────────────────────────────────────────────────
export const seedMembers = [
    // ── Music Ministry (8 members — largest dept) ──
    { id: 1,   name: 'Jane Cooper',       memberType: 'Serving', phone: '07412345678', email: 'jane.c@church.org',      departments: ['Music Ministry'],       status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 5,   name: 'Jerome Bell',       memberType: 'Serving', phone: '07856789012', email: 'jerome.b@church.org',    departments: ['Music Ministry'],       status: 'Active',   lastAttendance: '2026-04-06', category: 'coreTeam' },
    { id: 13,  name: 'Emily Carter',      memberType: 'Serving', phone: '07700100013', email: 'emily.c@church.org',     departments: ['Music Ministry'],       status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 14,  name: 'Oliver Grant',      memberType: 'Serving', phone: '07700100014', email: 'oliver.g@church.org',    departments: ['Music Ministry'],       status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 15,  name: 'Sophie Mitchell',   memberType: 'Serving', phone: '07700100015', email: 'sophie.m@church.org',    departments: ['Music Ministry'],       status: 'Active',   lastAttendance: '2026-04-06', category: 'university' },
    { id: 16,  name: 'Thomas Clarke',     memberType: 'Serving', phone: '07700100016', email: 'thomas.c@church.org',    departments: ['Music Ministry'],       status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { id: 17,  name: 'Charlotte Webb',    memberType: 'Serving', phone: '07700100017', email: 'charlotte.w@church.org', departments: ['Music Ministry'],       status: 'Inactive', lastAttendance: '2026-03-10', category: 'normal' },
    { id: 18,  name: 'Henry Wallace',     memberType: 'Serving', phone: '07700100018', email: 'henry.w@church.org',     departments: ['Music Ministry'],       status: 'Active',   lastAttendance: '2026-04-13', category: 'university' },

    // ── Media (5 members) ──
    { id: 4,   name: 'Marvin McKinney',   memberType: 'Serving', phone: '07745678901', email: 'marvin.m@church.org',    departments: ['Media'],               status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 41,  name: 'Andrew Parker',     memberType: 'Serving', phone: '07700100041', email: 'andrew.p@church.org',    departments: ['Media'],               status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 42,  name: 'Rachel Stevens',    memberType: 'Serving', phone: '07700100042', email: 'rachel.s@church.org',    departments: ['Media'],               status: 'Active',   lastAttendance: '2026-04-06', category: 'university' },
    { id: 43,  name: 'Daniel Foster',     memberType: 'Serving', phone: '07700100043', email: 'daniel.f@church.org',    departments: ['Media'],               status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 44,  name: 'Laura Bennett',     memberType: 'Serving', phone: '07700100044', email: 'laura.b@church.org',     departments: ['Media'],               status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },

    // ── Live Visuals (5 members) ──
    { id: 45,  name: 'Floyd Miles',       memberType: 'Serving', phone: '07523456789', email: 'floyd.m@church.org',     departments: ['Live Visuals'],         status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 46,  name: 'Grace Edwards',     memberType: 'Serving', phone: '07700100046', email: 'grace.e@church.org',     departments: ['Live Visuals'],         status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 47,  name: 'Peter Holland',     memberType: 'Serving', phone: '07700100047', email: 'peter.h@church.org',     departments: ['Live Visuals'],         status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 48,  name: 'Alice Morgan',      memberType: 'Serving', phone: '07700100048', email: 'alice.m@church.org',     departments: ['Live Visuals'],         status: 'Active',   lastAttendance: '2026-03-30', category: 'university' },
    { id: 49,  name: 'James Crawford',    memberType: 'Serving', phone: '07700100049', email: 'james.c@church.org',     departments: ['Live Visuals'],         status: 'Inactive', lastAttendance: '2026-03-10', category: 'normal' },

    // ── Hospitality (5 members) ──
    { id: 50,  name: 'Sarah Johnson',     memberType: 'Serving', phone: '07700100050', email: 'sarah.j@church.org',     departments: ['Hospitality'],          status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 51,  name: 'Michael Brown',     memberType: 'Serving', phone: '07700100051', email: 'michael.b@church.org',   departments: ['Hospitality'],          status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 52,  name: 'Hannah Davis',      memberType: 'Serving', phone: '07700100052', email: 'hannah.d@church.org',    departments: ['Hospitality'],          status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 53,  name: 'Robert Wilson',     memberType: 'Serving', phone: '07700100053', email: 'robert.w@church.org',    departments: ['Hospitality'],          status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { id: 54,  name: 'Emma Taylor',       memberType: 'Serving', phone: '07700100054', email: 'emma.t@church.org',      departments: ['Hospitality'],          status: 'Inactive', lastAttendance: '2026-03-15', category: 'university' },

    // ── Admin (5 members) ──
    { id: 55,  name: 'Priya Patel',       memberType: 'Serving', phone: '07700100055', email: 'priya.p@church.org',     departments: ['Admin'],                status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 56,  name: 'Christopher White', memberType: 'Serving', phone: '07700100056', email: 'chris.w@church.org',     departments: ['Admin'],                status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 57,  name: 'Victoria Adams',    memberType: 'Serving', phone: '07700100057', email: 'victoria.a@church.org',  departments: ['Admin'],                status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 58,  name: 'William Harris',    memberType: 'Serving', phone: '07700100058', email: 'william.h@church.org',   departments: ['Admin'],                status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { id: 59,  name: 'Elizabeth Clark',   memberType: 'Serving', phone: '07700100059', email: 'elizabeth.c@church.org', departments: ['Admin'],                status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },

    // ── Service Coordination (5 members) ──
    { id: 60,  name: 'Amanda Liu',        memberType: 'Serving', phone: '07700100060', email: 'amanda.l@church.org',    departments: ['Service Coordination'], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 61,  name: 'Benjamin Torres',   memberType: 'Serving', phone: '07700100061', email: 'benjamin.t@church.org',  departments: ['Service Coordination'], status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { id: 62,  name: 'Catherine Reed',    memberType: 'Serving', phone: '07700100062', email: 'catherine.r@church.org', departments: ['Service Coordination'], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 63,  name: 'Edward Phillips',   memberType: 'Serving', phone: '07700100063', email: 'edward.p@church.org',    departments: ['Service Coordination'], status: 'Active',   lastAttendance: '2026-04-13', category: 'university' },
    { id: 64,  name: 'Margaret Hall',     memberType: 'Serving', phone: '07700100064', email: 'margaret.h@church.org',  departments: ['Service Coordination'], status: 'Inactive', lastAttendance: '2026-03-10', category: 'normal' },

    // ── Sound (5 members) ──
    { id: 7,   name: 'Jacob Jones',       memberType: 'Serving', phone: '07478901234', email: 'jacob.j@church.org',     departments: ['Sound'],                status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 65,  name: 'David Porter',      memberType: 'Serving', phone: '07700100065', email: 'david.p@church.org',     departments: ['Sound'],                status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 66,  name: 'William Hart',      memberType: 'Serving', phone: '07700100066', email: 'william.ha@church.org',  departments: ['Sound'],                status: 'Active',   lastAttendance: '2026-04-06', category: 'university' },
    { id: 67,  name: 'Emma Collins',      memberType: 'Serving', phone: '07700100067', email: 'emma.c@church.org',      departments: ['Sound'],                status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { id: 68,  name: 'George Barrett',    memberType: 'Serving', phone: '07700100068', email: 'george.b@church.org',    departments: ['Sound'],                status: 'Inactive', lastAttendance: '2026-03-15', category: 'normal' },

    // ── Sanctuary (5 members) ──
    { id: 70,  name: 'Lucy Stewart',      memberType: 'Serving', phone: '07700100070', email: 'lucy.s@church.org',      departments: ['Sanctuary'],            status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 71,  name: 'David Kim',         memberType: 'Serving', phone: '07700100071', email: 'david.k@church.org',     departments: ['Sanctuary'],            status: 'Active',   lastAttendance: '2026-04-13', category: 'university' },
    { id: 72,  name: 'Rebecca Marshall',  memberType: 'Serving', phone: '07700100072', email: 'rebecca.m@church.org',   departments: ['Sanctuary'],            status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 73,  name: 'Samuel Wright',     memberType: 'Serving', phone: '07700100073', email: 'samuel.w@church.org',    departments: ['Sanctuary'],            status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { id: 74,  name: 'Olivia Richardson', memberType: 'Serving', phone: '07700100074', email: 'olivia.r@church.org',    departments: ['Sanctuary'],            status: 'Inactive', lastAttendance: '2026-03-02', category: 'normal' },

    // ── Set Up (5 members) ──
    { id: 75,  name: 'Nathan Brooks',     memberType: 'Serving', phone: '07700100075', email: 'nathan.b@church.org',    departments: ['Set Up'],               status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 76,  name: 'Rachel Green',      memberType: 'Serving', phone: '07700100076', email: 'rachel.g@church.org',    departments: ['Set Up'],               status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 77,  name: 'Matthew Scott',     memberType: 'Serving', phone: '07700100077', email: 'matthew.s@church.org',   departments: ['Set Up'],               status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 78,  name: 'Jessica Evans',     memberType: 'Serving', phone: '07700100078', email: 'jessica.e@church.org',   departments: ['Set Up'],               status: 'Active',   lastAttendance: '2026-03-30', category: 'university' },
    { id: 79,  name: 'Patrick Moore',     memberType: 'Serving', phone: '07700100079', email: 'patrick.m@church.org',   departments: ['Set Up'],               status: 'Inactive', lastAttendance: '2026-03-02', category: 'normal' },

    // ── Evangelism (5 members) ──
    { id: 8,   name: 'Kristin Watson',    memberType: 'Serving', phone: '07589012345', email: 'kristin.w@church.org',   departments: ['Evangelism'],            status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 90,  name: 'Jonathan Peters',   memberType: 'Serving', phone: '07700100090', email: 'jonathan.p@church.org',  departments: ['Evangelism'],            status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 91,  name: 'Helen Murray',      memberType: 'Serving', phone: '07700100091', email: 'helen.m@church.org',     departments: ['Evangelism'],            status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 92,  name: 'Charles Dixon',     memberType: 'Serving', phone: '07700100092', email: 'charles.d@church.org',   departments: ['Evangelism'],            status: 'Active',   lastAttendance: '2026-03-30', category: 'university' },
    { id: 93,  name: 'Dorothy Palmer',    memberType: 'Serving', phone: '07700100093', email: 'dorothy.p@church.org',   departments: ['Evangelism'],            status: 'Inactive', lastAttendance: '2026-03-10', category: 'normal' },

    // ── K-Dancers (5 members) ──
    { id: 95,  name: 'Bethany Cooper',    memberType: 'Serving', phone: '07700100095', email: 'bethany.c@church.org',   departments: ['K-Dancers'],            status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 96,  name: 'Tamara Reyes',      memberType: 'Serving', phone: '07700100096', email: 'tamara.r@church.org',    departments: ['K-Dancers'],            status: 'Active',   lastAttendance: '2026-04-06', category: 'university' },
    { id: 97,  name: 'Isabelle Ward',     memberType: 'Serving', phone: '07700100097', email: 'isabelle.w@church.org',  departments: ['K-Dancers'],            status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 98,  name: 'Natalie Price',     memberType: 'Serving', phone: '07700100098', email: 'natalie.p@church.org',   departments: ['K-Dancers'],            status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { id: 99,  name: 'Katherine Ross',    memberType: 'Serving', phone: '07700100099', email: 'katherine.r@church.org', departments: ['K-Dancers'],            status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },

    // ── K-Drama (5 members) ──
    { id: 100, name: 'Joshua Martin',     memberType: 'Serving', phone: '07700100100', email: 'joshua.m@church.org',    departments: ['K-Drama'],              status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 101, name: 'Esther Howard',     memberType: 'Serving', phone: '07700100101', email: 'esther.h@church.org',    departments: ['K-Drama'],              status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 102, name: 'Gabriel Young',     memberType: 'Serving', phone: '07700100102', email: 'gabriel.y@church.org',   departments: ['K-Drama'],              status: 'Active',   lastAttendance: '2026-04-06', category: 'university' },
    { id: 103, name: 'Sophia Turner',     memberType: 'Serving', phone: '07700100103', email: 'sophia.t@church.org',    departments: ['K-Drama'],              status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { id: 104, name: 'Lucas Campbell',    memberType: 'Serving', phone: '07700100104', email: 'lucas.c@church.org',     departments: ['K-Drama'],              status: 'Inactive', lastAttendance: '2026-03-10', category: 'normal' },

    // ── Lights (5 members) ──
    { id: 105, name: 'Richard Cole',      memberType: 'Serving', phone: '07700100105', email: 'richard.c@church.org',   departments: ['Lights'],               status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 106, name: 'Hannah Warren',     memberType: 'Serving', phone: '07700100106', email: 'hannah.w@church.org',    departments: ['Lights'],               status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 107, name: 'Edward Perry',      memberType: 'Serving', phone: '07700100107', email: 'edward.pe@church.org',   departments: ['Lights'],               status: 'Active',   lastAttendance: '2026-04-06', category: 'university' },
    { id: 108, name: 'Megan Ellis',       memberType: 'Serving', phone: '07700100108', email: 'megan.e@church.org',     departments: ['Lights'],               status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { id: 109, name: 'Brandon Shaw',      memberType: 'Serving', phone: '07700100109', email: 'brandon.s@church.org',   departments: ['Lights'],               status: 'Inactive', lastAttendance: '2026-03-15', category: 'normal' },

    // ── Ushers (7 members — largest dept) ──
    { id: 3,   name: 'Ronald Richards',   memberType: 'Serving', phone: '07634567890', email: 'ronald.r@church.org',    departments: ['Ushers'],               status: 'Active',   lastAttendance: '2026-04-06', category: 'coreTeam' },
    { id: 110, name: 'Michael Turner',    memberType: 'Serving', phone: '07700100110', email: 'michael.t@church.org',   departments: ['Ushers'],               status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 111, name: 'Sarah Henderson',   memberType: 'Serving', phone: '07700100111', email: 'sarah.h@church.org',     departments: ['Ushers'],               status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 112, name: 'Robert Fisher',     memberType: 'Serving', phone: '07700100112', email: 'robert.f@church.org',    departments: ['Ushers'],               status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 113, name: 'Victoria Long',     memberType: 'Serving', phone: '07700100113', email: 'victoria.l@church.org',  departments: ['Ushers'],               status: 'Active',   lastAttendance: '2026-03-30', category: 'university' },
    { id: 114, name: 'Christopher Wood',  memberType: 'Serving', phone: '07700100114', email: 'chris.wo@church.org',    departments: ['Ushers'],               status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 115, name: 'Eleanor Shaw',      memberType: 'Serving', phone: '07700100115', email: 'eleanor.s@church.org',   departments: ['Ushers'],               status: 'Inactive', lastAttendance: '2026-03-15', category: 'normal' },

    // ── New Believers Department (5 serving) ──
    { id: 9,   name: 'Sarah Thompson',    memberType: 'Serving', phone: '07700100009', email: 'sarah.t@church.org',     departments: ['New Believers'],         status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 10,  name: 'Samuel Adams',      memberType: 'Serving', phone: '07700100010', email: 'samuel.a@church.org',    departments: ['New Believers'],         status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 120, name: 'Jennifer Morris',   memberType: 'Serving', phone: '07700100120', email: 'jennifer.m@church.org',  departments: ['New Believers'],         status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 121, name: 'Anthony Walker',    memberType: 'Serving', phone: '07700100121', email: 'anthony.w@church.org',   departments: ['New Believers'],         status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 122, name: 'Stephanie Lee',     memberType: 'Serving', phone: '07700100122', email: 'stephanie.l@church.org', departments: ['New Believers'],         status: 'Active',   lastAttendance: '2026-03-30', category: 'university' },

    // ── New Believers — Congregation (souls being mentored) ──
    { id: 130, name: 'Katherine Murphy',  memberType: 'Congregation', phone: '07700100130', email: 'katherine.m@church.org', departments: ['New Believers'], status: 'Active',   lastAttendance: '2026-04-06', category: 'university', assignedMentor: 'Sarah Thompson' },
    { id: 131, name: 'Peter Nelson',      memberType: 'Congregation', phone: '07700100131', email: 'peter.n@church.org',     departments: ['New Believers'], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal',     assignedMentor: 'Samuel Adams' },
    { id: 132, name: 'Faith Roberts',     memberType: 'Congregation', phone: '07700100132', email: 'faith.r@church.org',     departments: ['New Believers'], status: 'Active',   lastAttendance: '2026-03-30', category: 'university', assignedMentor: 'Sarah Thompson' },
    { id: 133, name: 'James Oliver',      memberType: 'Congregation', phone: '07700100133', email: 'james.o@church.org',     departments: ['New Believers'], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal',     assignedMentor: 'Jennifer Morris' },
    { id: 134, name: 'Lily Chen',         memberType: 'Congregation', phone: '07700100134', email: 'lily.c@church.org',      departments: ['New Believers'], status: 'Active',   lastAttendance: '2026-04-13', category: 'university' },

    // ── Follow Up Department (5 serving) ──
    { id: 11,  name: 'Rebecca Phillips',  memberType: 'Serving', phone: '07700100011', email: 'rebecca.p@church.org',   departments: ['Follow Up'],            status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 85,  name: 'Emmanuel Grant',    memberType: 'Serving', phone: '07700100085', email: 'emmanuel.g@church.org',  departments: ['Follow Up'],            status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 86,  name: 'Patricia Lewis',    memberType: 'Serving', phone: '07700100086', email: 'patricia.l@church.org',  departments: ['Follow Up'],            status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 87,  name: 'Daniel Robinson',   memberType: 'Serving', phone: '07700100087', email: 'daniel.r@church.org',    departments: ['Follow Up'],            status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 88,  name: 'Caroline Baker',    memberType: 'Serving', phone: '07700100088', email: 'caroline.b@church.org',  departments: ['Follow Up'],            status: 'Active',   lastAttendance: '2026-03-30', category: 'university' },

    // ── Follow Up — Congregation (souls being mentored) ──
    { id: 140, name: 'James Richardson',  memberType: 'Congregation', phone: '07700100140', email: 'james.r@church.org',     departments: ['Follow Up'], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal',     assignedMentor: 'Rebecca Phillips' },
    { id: 141, name: 'Mercy Campbell',    memberType: 'Congregation', phone: '07700100141', email: 'mercy.c@church.org',     departments: ['Follow Up'], status: 'Active',   lastAttendance: '2026-03-23', category: 'normal',     assignedMentor: 'Rebecca Phillips' },
    { id: 142, name: 'Isaac Fleming',     memberType: 'Congregation', phone: '07700100142', email: 'isaac.f@church.org',     departments: ['Follow Up'], status: 'Inactive', lastAttendance: '2026-02-15', category: 'normal',     assignedMentor: 'Emmanuel Grant' },
    { id: 143, name: 'Timothy Hayes',     memberType: 'Congregation', phone: '07700100143', email: 'timothy.h@church.org',   departments: ['Follow Up'], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal',     assignedMentor: 'Patricia Lewis' },
    { id: 144, name: 'Ruth Anderson',     memberType: 'Congregation', phone: '07700100144', email: 'ruth.a@church.org',      departments: ['Follow Up'], status: 'Active',   lastAttendance: '2026-04-13', category: 'university' },

    // ── General Congregation (not in any department) ──
    { id: 200, name: 'Albert Spencer',     memberType: 'Congregation', phone: '07700200001', email: 'albert.s@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 201, name: 'Marie Douglas',      memberType: 'Congregation', phone: '07700200002', email: 'marie.d@church.org',      departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 202, name: 'Frank Patterson',    memberType: 'Congregation', phone: '07700200003', email: 'frank.p@church.org',      departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 203, name: 'Dorothy Russell',    memberType: 'Congregation', phone: '07700200004', email: 'dorothy.r@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 204, name: 'Harold Griffin',     memberType: 'Congregation', phone: '07700200005', email: 'harold.g@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { id: 205, name: 'Betty Simmons',      memberType: 'Congregation', phone: '07700200006', email: 'betty.s@church.org',      departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 206, name: 'George Foster',      memberType: 'Congregation', phone: '07700200007', email: 'george.f@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 207, name: 'Helen Bryant',       memberType: 'Congregation', phone: '07700200008', email: 'helen.b@church.org',      departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'university' },
    { id: 208, name: 'Arthur Alexander',   memberType: 'Congregation', phone: '07700200009', email: 'arthur.a@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { id: 209, name: 'Virginia Stone',     memberType: 'Congregation', phone: '07700200010', email: 'virginia.s@church.org',   departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 210, name: 'Raymond Hayes',      memberType: 'Congregation', phone: '07700200011', email: 'raymond.h@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 211, name: 'Evelyn Murphy',      memberType: 'Congregation', phone: '07700200012', email: 'evelyn.m@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 212, name: 'Walter Barnes',      memberType: 'Congregation', phone: '07700200013', email: 'walter.b@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { id: 213, name: 'Catherine Wells',    memberType: 'Congregation', phone: '07700200014', email: 'catherine.w@church.org',  departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'university' },
    { id: 214, name: 'Philip Hunt',        memberType: 'Congregation', phone: '07700200015', email: 'philip.h@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 215, name: 'Jean Crawford',      memberType: 'Congregation', phone: '07700200016', email: 'jean.c@church.org',       departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 216, name: 'Ernest Lawson',      memberType: 'Congregation', phone: '07700200017', email: 'ernest.l@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { id: 217, name: 'Rose Fletcher',      memberType: 'Congregation', phone: '07700200018', email: 'rose.f@church.org',       departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 218, name: 'Leonard Pearson',    memberType: 'Congregation', phone: '07700200019', email: 'leonard.p@church.org',    departments: [], status: 'Inactive', lastAttendance: '2026-02-20', category: 'normal' },
    { id: 219, name: 'Martha Webb',        memberType: 'Congregation', phone: '07700200020', email: 'martha.w@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 220, name: 'Howard Gibson',      memberType: 'Congregation', phone: '07700200021', email: 'howard.g@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 221, name: 'Florence Bishop',    memberType: 'Congregation', phone: '07700200022', email: 'florence.b@church.org',   departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'university' },
    { id: 222, name: 'Stanley Marshall',   memberType: 'Congregation', phone: '07700200023', email: 'stanley.m@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { id: 223, name: 'Gladys Warren',      memberType: 'Congregation', phone: '07700200024', email: 'gladys.w@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 224, name: 'Roy Spencer',        memberType: 'Congregation', phone: '07700200025', email: 'roy.s@church.org',        departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 225, name: 'Irene Tucker',       memberType: 'Congregation', phone: '07700200026', email: 'irene.t@church.org',      departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 226, name: 'Clifford Bell',      memberType: 'Congregation', phone: '07700200027', email: 'clifford.b@church.org',   departments: [], status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { id: 227, name: 'Mildred Lane',       memberType: 'Congregation', phone: '07700200028', email: 'mildred.l@church.org',    departments: [], status: 'Inactive', lastAttendance: '2026-02-10', category: 'normal' },
    { id: 228, name: 'Chester Boyd',       memberType: 'Congregation', phone: '07700200029', email: 'chester.b@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 229, name: 'Lillian Fox',        memberType: 'Congregation', phone: '07700200030', email: 'lillian.f@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'university' },
    { id: 230, name: 'Norman Hicks',       memberType: 'Congregation', phone: '07700200031', email: 'norman.h@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 231, name: 'Edna Hopkins',       memberType: 'Congregation', phone: '07700200032', email: 'edna.h@church.org',       departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 232, name: 'Cecil Chambers',     memberType: 'Congregation', phone: '07700200033', email: 'cecil.c@church.org',      departments: [], status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { id: 233, name: 'Pearl Garrett',      memberType: 'Congregation', phone: '07700200034', email: 'pearl.g@church.org',      departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 234, name: 'Vernon Page',        memberType: 'Congregation', phone: '07700200035', email: 'vernon.p@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 235, name: 'Hazel Newman',       memberType: 'Congregation', phone: '07700200036', email: 'hazel.n@church.org',      departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'university' },
    { id: 236, name: 'Milton Sharp',       memberType: 'Congregation', phone: '07700200037', email: 'milton.s@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { id: 237, name: 'Vera Barton',        memberType: 'Congregation', phone: '07700200038', email: 'vera.b@church.org',       departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 238, name: 'Clarence Sutton',    memberType: 'Congregation', phone: '07700200039', email: 'clarence.s@church.org',   departments: [], status: 'Inactive', lastAttendance: '2026-01-25', category: 'normal' },
    { id: 239, name: 'Bernice Norton',     memberType: 'Congregation', phone: '07700200040', email: 'bernice.n@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 240, name: 'Edgar Thornton',     memberType: 'Congregation', phone: '07700200041', email: 'edgar.t@church.org',      departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 241, name: 'Lucille Marsh',      memberType: 'Congregation', phone: '07700200042', email: 'lucille.m@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 242, name: 'Herbert Dawson',     memberType: 'Congregation', phone: '07700200043', email: 'herbert.d@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { id: 243, name: 'Thelma Frost',       memberType: 'Congregation', phone: '07700200044', email: 'thelma.f@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'university' },
    { id: 244, name: 'Russell Copeland',   memberType: 'Congregation', phone: '07700200045', email: 'russell.c@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 245, name: 'Agnes Norwood',      memberType: 'Congregation', phone: '07700200046', email: 'agnes.n@church.org',      departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 246, name: 'Harvey Carpenter',   memberType: 'Congregation', phone: '07700200047', email: 'harvey.c@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { id: 247, name: 'Pauline Daniels',    memberType: 'Congregation', phone: '07700200048', email: 'pauline.d@church.org',    departments: [], status: 'Inactive', lastAttendance: '2026-02-05', category: 'normal' },
    { id: 248, name: 'Bernard Hanson',     memberType: 'Congregation', phone: '07700200049', email: 'bernard.h@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 249, name: 'Josephine Watkins',  memberType: 'Congregation', phone: '07700200050', email: 'josephine.w@church.org',  departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 250, name: 'Gordon Shelton',     memberType: 'Congregation', phone: '07700200051', email: 'gordon.s@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'university' },
    { id: 251, name: 'Lorraine Haynes',    memberType: 'Congregation', phone: '07700200052', email: 'lorraine.h@church.org',   departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 252, name: 'Eugene Pratt',       memberType: 'Congregation', phone: '07700200053', email: 'eugene.p@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { id: 253, name: 'Marion Drake',       memberType: 'Congregation', phone: '07700200054', email: 'marion.d@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 254, name: 'Edwin Holland',      memberType: 'Congregation', phone: '07700200055', email: 'edwin.h@church.org',      departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 255, name: 'Doris Keller',       memberType: 'Congregation', phone: '07700200056', email: 'doris.k@church.org',      departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 256, name: 'Wilbur Hammond',     memberType: 'Congregation', phone: '07700200057', email: 'wilbur.h@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { id: 257, name: 'Ethel Howell',       memberType: 'Congregation', phone: '07700200058', email: 'ethel.h@church.org',      departments: [], status: 'Inactive', lastAttendance: '2026-01-15', category: 'normal' },
    { id: 258, name: 'Calvin Dunn',        memberType: 'Congregation', phone: '07700200059', email: 'calvin.d@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 259, name: 'Alma Benson',        memberType: 'Congregation', phone: '07700200060', email: 'alma.b@church.org',       departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'university' },
    { id: 260, name: 'Lester Graves',      memberType: 'Congregation', phone: '07700200061', email: 'lester.g@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 261, name: 'Viola Summers',      memberType: 'Congregation', phone: '07700200062', email: 'viola.s@church.org',      departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 262, name: 'Donald Harmon',      memberType: 'Congregation', phone: '07700200063', email: 'donald.h@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { id: 263, name: 'Estelle Brewer',     memberType: 'Congregation', phone: '07700200064', email: 'estelle.b@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 264, name: 'Glen Stafford',      memberType: 'Congregation', phone: '07700200065', email: 'glen.s@church.org',       departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 265, name: 'Nellie Barker',      memberType: 'Congregation', phone: '07700200066', email: 'nellie.b@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'university' },
    { id: 266, name: 'Warren Gibbs',       memberType: 'Congregation', phone: '07700200067', email: 'warren.g@church.org',     departments: [], status: 'Inactive', lastAttendance: '2026-02-28', category: 'normal' },
    { id: 267, name: 'Beatrice Lowe',      memberType: 'Congregation', phone: '07700200068', email: 'beatrice.l@church.org',   departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 268, name: 'Clifton Church',     memberType: 'Congregation', phone: '07700200069', email: 'clifton.c@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 269, name: 'Loretta Rodgers',    memberType: 'Congregation', phone: '07700200070', email: 'loretta.r@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { id: 270, name: 'Emmett Dalton',      memberType: 'Congregation', phone: '07700200071', email: 'emmett.d@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 271, name: 'Sylvia Hampton',     memberType: 'Congregation', phone: '07700200072', email: 'sylvia.h@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 272, name: 'Willard Cross',      memberType: 'Congregation', phone: '07700200073', email: 'willard.c@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'university' },
    { id: 273, name: 'Nora Duffy',         memberType: 'Congregation', phone: '07700200074', email: 'nora.d@church.org',       departments: [], status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { id: 274, name: 'Randall Whitfield',  memberType: 'Congregation', phone: '07700200075', email: 'randall.w@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 275, name: 'Elsie Conrad',       memberType: 'Congregation', phone: '07700200076', email: 'elsie.c@church.org',      departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 276, name: 'Gilbert Owens',      memberType: 'Congregation', phone: '07700200077', email: 'gilbert.o@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 277, name: 'Vivian Ramsey',      memberType: 'Congregation', phone: '07700200078', email: 'vivian.r@church.org',     departments: [], status: 'Inactive', lastAttendance: '2026-01-30', category: 'normal' },
    { id: 278, name: 'Lloyd Whitmore',     memberType: 'Congregation', phone: '07700200079', email: 'lloyd.w@church.org',      departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 279, name: 'Audrey Preston',     memberType: 'Congregation', phone: '07700200080', email: 'audrey.p@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 280, name: 'Horace Kemp',        memberType: 'Congregation', phone: '07700200081', email: 'horace.k@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'university' },
    { id: 281, name: 'Geneva North',       memberType: 'Congregation', phone: '07700200082', email: 'geneva.n@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { id: 282, name: 'Sherman Yates',      memberType: 'Congregation', phone: '07700200083', email: 'sherman.y@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 283, name: 'Stella Manning',     memberType: 'Congregation', phone: '07700200084', email: 'stella.m@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 284, name: 'Alvin Crawford',     memberType: 'Congregation', phone: '07700200085', email: 'alvin.c@church.org',      departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 285, name: 'Clara Goodwin',      memberType: 'Congregation', phone: '07700200086', email: 'clara.g@church.org',      departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 286, name: 'Felix Thornton',     memberType: 'Congregation', phone: '07700200087', email: 'felix.t@church.org',      departments: [], status: 'Active',   lastAttendance: '2026-03-30', category: 'university' },
    { id: 287, name: 'Constance Payne',    memberType: 'Congregation', phone: '07700200088', email: 'constance.p@church.org',  departments: [], status: 'Inactive', lastAttendance: '2026-02-18', category: 'normal' },
    { id: 288, name: 'Roland Marsh',       memberType: 'Congregation', phone: '07700200089', email: 'roland.m@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 289, name: 'Frances Greer',      memberType: 'Congregation', phone: '07700200090', email: 'frances.g@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 290, name: 'Winston Blake',      memberType: 'Congregation', phone: '07700200091', email: 'winston.b@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 291, name: 'Myrtle Harrington',  memberType: 'Congregation', phone: '07700200092', email: 'myrtle.h@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 292, name: 'Garrett Osborne',    memberType: 'Congregation', phone: '07700200093', email: 'garrett.o@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { id: 293, name: 'Blanche Mercer',     memberType: 'Congregation', phone: '07700200094', email: 'blanche.m@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'university' },
    { id: 294, name: 'Edgar Whitley',      memberType: 'Congregation', phone: '07700200095', email: 'edgar.w@church.org',      departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 295, name: 'Naomi Floyd',        memberType: 'Congregation', phone: '07700200096', email: 'naomi.f@church.org',      departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { id: 296, name: 'Curtis Ingram',      memberType: 'Congregation', phone: '07700200097', email: 'curtis.i@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { id: 297, name: 'Adelaide Quinn',     memberType: 'Congregation', phone: '07700200098', email: 'adelaide.q@church.org',   departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { id: 298, name: 'Benedict Sawyer',    memberType: 'Congregation', phone: '07700200099', email: 'benedict.s@church.org',   departments: [], status: 'Inactive', lastAttendance: '2026-01-20', category: 'normal' },
    { id: 299, name: 'Harriet Lamb',       memberType: 'Congregation', phone: '07700200100', email: 'harriet.l@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
]

// ── Soul Management Constants ───────────────────────────────────
export const SOUL_STATUSES = [
    { value: 'receptive', label: 'Receptive', color: 'green' },
    { value: 'unreceptive', label: 'Unreceptive', color: 'red' },
    { value: 'established', label: 'Established', color: 'blue' },
]

export const SOUL_STATUS_STYLES = {
    receptive:   { badge: 'bg-green-50 text-green-600 border-green-200' },
    unreceptive: { badge: 'bg-red-50 text-red-500 border-red-200' },
    established: { badge: 'bg-blue-50 text-blue-600 border-blue-200' },
}

export const JOURNEY_STEPS = [
    { value: 'mentor_assignment', label: 'Mentor Assignment', order: 1 },
    { value: 'first_class', label: 'First Class', order: 2 },
    { value: 'second_class', label: 'Second Class', order: 3 },
    { value: 'third_class', label: 'Third Class', order: 4 },
    { value: 'fourth_class', label: 'Fourth Class', order: 5 },
    { value: 'completed', label: 'Completed', order: 6 },
]

export const STEP_STATUSES = [
    { value: 'not_started', label: 'Not Started', color: 'yellow' },
    { value: 'pending', label: 'Pending', color: 'blue' },
    { value: 'in_progress', label: 'In Progress', color: 'sky' },
    { value: 'completed', label: 'Completed', color: 'green' },
]

export const STEP_STATUS_STYLES = {
    not_started: { badge: 'bg-yellow-50 text-yellow-600 border-yellow-200' },
    pending:     { badge: 'bg-blue-50 text-blue-600 border-blue-200' },
    in_progress: { badge: 'bg-sky-50 text-sky-600 border-sky-200' },
    completed:   { badge: 'bg-green-50 text-green-600 border-green-200' },
}

export const NOTE_TYPES = [
    { value: 'note', label: 'Note' },
    { value: 'action', label: 'Action' },
    { value: 'session', label: 'Session' },
]

export const CONTACT_TYPES = [
    { value: 'phone',     label: 'Phone' },
    { value: 'email',     label: 'Email' },
    { value: 'whatsapp',  label: 'WhatsApp' },
    { value: 'instagram', label: 'Instagram' },
    { value: 'facebook',  label: 'Facebook' },
    { value: 'twitter',   label: 'Twitter / X' },
    { value: 'tiktok',    label: 'TikTok' },
    { value: 'telegram',  label: 'Telegram' },
    { value: 'linkedin',  label: 'LinkedIn' },
    { value: 'snapchat',  label: 'Snapchat' },
    { value: 'other',     label: 'Other' },
]

export const CONTACT_PLACEHOLDERS = {
    phone:     '+44 7911 123456',
    email:     'name@example.com',
    whatsapp:  '+44 7911 123456',
    instagram: '@handle',
    facebook:  'Profile name or URL',
    twitter:   '@handle',
    tiktok:    '@handle',
    telegram:  '@username',
    linkedin:  'Profile URL or name',
    snapchat:  '@username',
    other:     'Contact detail',
}
