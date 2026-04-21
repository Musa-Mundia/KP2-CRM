const path = require('path')
require('dotenv').config({ path: path.join(__dirname, 'config.env') })

const mongoose = require('mongoose')
const connectDB = require('./db')
const Member = require('./models/Member')
const DepartmentRole = require('./models/DepartmentRole')
const Attendance = require('./models/Attendance')

// ── Helpers ───────────────────────────────────────────────────
const NOW = new Date()

// Simple date N weeks back (for member lastAttendance display values)
function weeksAgo(n) {
    const d = new Date(NOW)
    d.setDate(d.getDate() - n * 7)
    return d.toISOString().slice(0, 10)
}

// Replicate attendanceHelpers.js exactly so weekOf strings are byte-identical
// to what the frontend's getRecentWeeks() + fmt() produces.
function getWeekStart(date) {
    const d = new Date(date)
    const day = d.getDay()
    const diff = d.getDate() - day + (day === 0 ? -6 : 1)
    d.setDate(diff)
    d.setHours(0, 0, 0, 0)
    return d
}

function fmtWeek(date) {
    return date.toISOString().split('T')[0]
}

// Returns N weekOf strings (most recent first), matching frontend logic exactly
function getRecentWeekDates(count) {
    const weeks = []
    for (let i = 0; i < count; i++) {
        const d = new Date(NOW)
        d.setDate(d.getDate() - i * 7)
        weeks.push(fmtWeek(getWeekStart(d)))
    }
    return weeks
}

// 63% attendance model:
//   Active members ~69.5% per service, Inactive ~5%
// Combined (90% active, 10% inactive): 0.9×0.695 + 0.1×0.05 ≈ 0.63
function isPresent(memberStatus) {
    return memberStatus === 'Active'
        ? Math.random() < 0.695
        : Math.random() < 0.05
}

const seedMembers = [
    // ─────────────────────────────────────────────────────────────
    // MUSIC MINISTRY (10 members — leader: Jane Cooper)
    // ─────────────────────────────────────────────────────────────
    { name: 'Jane Cooper',       platformRole: 'leader',   memberType: 'Serving', phone: '07412345678', email: 'jane.c@church.org',       departments: ['Music Ministry'],       status: 'Active',   lastAttendance: weeksAgo(0), category: 'coreTeam' },
    { name: 'Jerome Bell',                                  memberType: 'Serving', phone: '07856789012', email: 'jerome.b@church.org',     departments: ['Music Ministry'],       status: 'Active',   lastAttendance: weeksAgo(0), category: 'coreTeam' },
    { name: 'Emily Carter',                                 memberType: 'Serving', phone: '07700100013', email: 'emily.c@church.org',      departments: ['Music Ministry'],       status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Oliver Grant',                                 memberType: 'Serving', phone: '07700100014', email: 'oliver.g@church.org',     departments: ['Music Ministry'],       status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Sophie Mitchell',                              memberType: 'Serving', phone: '07700100015', email: 'sophie.m@church.org',     departments: ['Music Ministry'],       status: 'Active',   lastAttendance: weeksAgo(0), category: 'university' },
    { name: 'Thomas Clarke',                                memberType: 'Serving', phone: '07700100016', email: 'thomas.c@church.org',     departments: ['Music Ministry'],       status: 'Active',   lastAttendance: weeksAgo(2), category: 'normal' },
    { name: 'Charlotte Webb',                               memberType: 'Serving', phone: '07700100017', email: 'charlotte.w@church.org',  departments: ['Music Ministry'],       status: 'Inactive', lastAttendance: weeksAgo(6), category: 'normal' },
    { name: 'Henry Wallace',                                memberType: 'Serving', phone: '07700100018', email: 'henry.w@church.org',      departments: ['Music Ministry'],       status: 'Active',   lastAttendance: weeksAgo(1), category: 'university' },
    { name: 'Naomi Bright',                                 memberType: 'Serving', phone: '07700100019', email: 'naomi.br@church.org',     departments: ['Music Ministry'],       status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Leon Okafor',                                  memberType: 'Serving', phone: '07700100020', email: 'leon.o@church.org',       departments: ['Music Ministry'],       status: 'Active',   lastAttendance: weeksAgo(2), category: 'normal' },

    // ─────────────────────────────────────────────────────────────
    // MEDIA (7 members — leader: Marvin McKinney)
    // ─────────────────────────────────────────────────────────────
    { name: 'Marvin McKinney',   platformRole: 'leader',   memberType: 'Serving', phone: '07745678901', email: 'marvin.m@church.org',     departments: ['Media'],               status: 'Active',   lastAttendance: weeksAgo(0), category: 'coreTeam' },
    { name: 'Andrew Parker',                                memberType: 'Serving', phone: '07700100041', email: 'andrew.p@church.org',     departments: ['Media'],               status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Rachel Stevens',                               memberType: 'Serving', phone: '07700100042', email: 'rachel.s@church.org',     departments: ['Media'],               status: 'Active',   lastAttendance: weeksAgo(0), category: 'university' },
    { name: 'Daniel Foster',                                memberType: 'Serving', phone: '07700100043', email: 'daniel.f@church.org',     departments: ['Media'],               status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Laura Bennett',                                memberType: 'Serving', phone: '07700100044', email: 'laura.b@church.org',      departments: ['Media'],               status: 'Active',   lastAttendance: weeksAgo(2), category: 'normal' },
    { name: 'Connor Walsh',                                 memberType: 'Serving', phone: '07700100045', email: 'connor.w@church.org',     departments: ['Media'],               status: 'Active',   lastAttendance: weeksAgo(0), category: 'university' },
    { name: 'Fatima Osei',                                  memberType: 'Serving', phone: '07700100046', email: 'fatima.o@church.org',     departments: ['Media'],               status: 'Inactive', lastAttendance: weeksAgo(5), category: 'normal' },

    // ─────────────────────────────────────────────────────────────
    // LIVE VISUALS (6 members)
    // ─────────────────────────────────────────────────────────────
    { name: 'Floyd Miles',                                  memberType: 'Serving', phone: '07523456789', email: 'floyd.m@church.org',      departments: ['Live Visuals'],         status: 'Active',   lastAttendance: weeksAgo(0), category: 'coreTeam' },
    { name: 'Grace Edwards',                                memberType: 'Serving', phone: '07700100047', email: 'grace.e@church.org',      departments: ['Live Visuals'],         status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Peter Holland',                                memberType: 'Serving', phone: '07700100048', email: 'peter.h@church.org',      departments: ['Live Visuals'],         status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Alice Morgan',                                 memberType: 'Serving', phone: '07700100049', email: 'alice.m@church.org',      departments: ['Live Visuals'],         status: 'Active',   lastAttendance: weeksAgo(2), category: 'university' },
    { name: 'James Crawford',                               memberType: 'Serving', phone: '07700100050', email: 'james.c@church.org',      departments: ['Live Visuals'],         status: 'Inactive', lastAttendance: weeksAgo(6), category: 'normal' },
    { name: 'Zara Mensah',                                  memberType: 'Serving', phone: '07700100051', email: 'zara.m@church.org',       departments: ['Live Visuals'],         status: 'Active',   lastAttendance: weeksAgo(1), category: 'university' },

    // ─────────────────────────────────────────────────────────────
    // HOSPITALITY (6 members)
    // ─────────────────────────────────────────────────────────────
    { name: 'Sarah Johnson',                                memberType: 'Serving', phone: '07700100052', email: 'sarah.j@church.org',      departments: ['Hospitality'],          status: 'Active',   lastAttendance: weeksAgo(0), category: 'coreTeam' },
    { name: 'Michael Brown',                                memberType: 'Serving', phone: '07700100053', email: 'michael.b@church.org',    departments: ['Hospitality'],          status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Hannah Davis',                                 memberType: 'Serving', phone: '07700100054', email: 'hannah.d@church.org',     departments: ['Hospitality'],          status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Robert Wilson',                                memberType: 'Serving', phone: '07700100055', email: 'robert.w@church.org',     departments: ['Hospitality'],          status: 'Active',   lastAttendance: weeksAgo(2), category: 'normal' },
    { name: 'Emma Taylor',                                  memberType: 'Serving', phone: '07700100056', email: 'emma.t@church.org',       departments: ['Hospitality'],          status: 'Inactive', lastAttendance: weeksAgo(5), category: 'university' },
    { name: 'Caleb Asante',                                 memberType: 'Serving', phone: '07700100057', email: 'caleb.a@church.org',      departments: ['Hospitality'],          status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },

    // ─────────────────────────────────────────────────────────────
    // ADMIN (6 members — admin_dept: Priya Patel)
    // ─────────────────────────────────────────────────────────────
    { name: 'Priya Patel',       platformRole: 'admin_dept', memberType: 'Serving', phone: '07700100058', email: 'priya.p@church.org',    departments: ['Admin'],                status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Christopher White',                            memberType: 'Serving', phone: '07700100059', email: 'chris.w@church.org',      departments: ['Admin'],                status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Victoria Adams',                               memberType: 'Serving', phone: '07700100060', email: 'victoria.a@church.org',   departments: ['Admin'],                status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'William Harris',                               memberType: 'Serving', phone: '07700100061', email: 'william.h@church.org',    departments: ['Admin'],                status: 'Active',   lastAttendance: weeksAgo(2), category: 'normal' },
    { name: 'Elizabeth Clark',                              memberType: 'Serving', phone: '07700100062', email: 'elizabeth.c@church.org',  departments: ['Admin'],                status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Abigail Nwosu',                                memberType: 'Serving', phone: '07700100063', email: 'abigail.n@church.org',    departments: ['Admin'],                status: 'Inactive', lastAttendance: weeksAgo(4), category: 'university' },

    // ─────────────────────────────────────────────────────────────
    // SERVICE COORDINATION (6 members)
    // ─────────────────────────────────────────────────────────────
    { name: 'Amanda Liu',                                   memberType: 'Serving', phone: '07700100064', email: 'amanda.l@church.org',     departments: ['Service Coordination'], status: 'Active',   lastAttendance: weeksAgo(1), category: 'coreTeam' },
    { name: 'Benjamin Torres',                              memberType: 'Serving', phone: '07700100065', email: 'benjamin.t@church.org',   departments: ['Service Coordination'], status: 'Active',   lastAttendance: weeksAgo(2), category: 'normal' },
    { name: 'Catherine Reed',                               memberType: 'Serving', phone: '07700100066', email: 'catherine.r@church.org',  departments: ['Service Coordination'], status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Edward Phillips',                              memberType: 'Serving', phone: '07700100067', email: 'edward.p@church.org',     departments: ['Service Coordination'], status: 'Active',   lastAttendance: weeksAgo(1), category: 'university' },
    { name: 'Margaret Hall',                                memberType: 'Serving', phone: '07700100068', email: 'margaret.h@church.org',   departments: ['Service Coordination'], status: 'Inactive', lastAttendance: weeksAgo(6), category: 'normal' },
    { name: 'Isaac Boateng',                                memberType: 'Serving', phone: '07700100069', email: 'isaac.bo@church.org',     departments: ['Service Coordination'], status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },

    // ─────────────────────────────────────────────────────────────
    // SOUND (6 members)
    // ─────────────────────────────────────────────────────────────
    { name: 'Jacob Jones',                                  memberType: 'Serving', phone: '07478901234', email: 'jacob.j@church.org',      departments: ['Sound'],                status: 'Active',   lastAttendance: weeksAgo(0), category: 'coreTeam' },
    { name: 'David Porter',                                 memberType: 'Serving', phone: '07700100070', email: 'david.p@church.org',      departments: ['Sound'],                status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'William Hart',                                 memberType: 'Serving', phone: '07700100071', email: 'william.ha@church.org',   departments: ['Sound'],                status: 'Active',   lastAttendance: weeksAgo(0), category: 'university' },
    { name: 'Emma Collins',                                 memberType: 'Serving', phone: '07700100072', email: 'emma.c@church.org',       departments: ['Sound'],                status: 'Active',   lastAttendance: weeksAgo(2), category: 'normal' },
    { name: 'George Barrett',                               memberType: 'Serving', phone: '07700100073', email: 'george.b@church.org',     departments: ['Sound'],                status: 'Inactive', lastAttendance: weeksAgo(5), category: 'normal' },
    { name: 'Miriam Adjei',                                 memberType: 'Serving', phone: '07700100074', email: 'miriam.a@church.org',     departments: ['Sound'],                status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },

    // ─────────────────────────────────────────────────────────────
    // SANCTUARY (6 members)
    // ─────────────────────────────────────────────────────────────
    { name: 'Lucy Stewart',                                 memberType: 'Serving', phone: '07700100075', email: 'lucy.s@church.org',       departments: ['Sanctuary'],            status: 'Active',   lastAttendance: weeksAgo(0), category: 'coreTeam' },
    { name: 'David Kim',                                    memberType: 'Serving', phone: '07700100076', email: 'david.k@church.org',      departments: ['Sanctuary'],            status: 'Active',   lastAttendance: weeksAgo(1), category: 'university' },
    { name: 'Rebecca Marshall',                             memberType: 'Serving', phone: '07700100077', email: 'rebecca.m@church.org',    departments: ['Sanctuary'],            status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Samuel Wright',                                memberType: 'Serving', phone: '07700100078', email: 'samuel.w@church.org',     departments: ['Sanctuary'],            status: 'Active',   lastAttendance: weeksAgo(2), category: 'normal' },
    { name: 'Olivia Richardson',                            memberType: 'Serving', phone: '07700100079', email: 'olivia.r@church.org',     departments: ['Sanctuary'],            status: 'Inactive', lastAttendance: weeksAgo(7), category: 'normal' },
    { name: 'Aaron Kwame',                                  memberType: 'Serving', phone: '07700100080', email: 'aaron.k@church.org',      departments: ['Sanctuary'],            status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },

    // ─────────────────────────────────────────────────────────────
    // SET UP (6 members)
    // ─────────────────────────────────────────────────────────────
    { name: 'Nathan Brooks',                                memberType: 'Serving', phone: '07700100081', email: 'nathan.b@church.org',     departments: ['Set Up'],               status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Rachel Green',                                 memberType: 'Serving', phone: '07700100082', email: 'rachel.g@church.org',     departments: ['Set Up'],               status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Matthew Scott',                                memberType: 'Serving', phone: '07700100083', email: 'matthew.s@church.org',    departments: ['Set Up'],               status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Jessica Evans',                                memberType: 'Serving', phone: '07700100084', email: 'jessica.e@church.org',    departments: ['Set Up'],               status: 'Active',   lastAttendance: weeksAgo(2), category: 'university' },
    { name: 'Patrick Moore',                                memberType: 'Serving', phone: '07700100085', email: 'patrick.m@church.org',    departments: ['Set Up'],               status: 'Inactive', lastAttendance: weeksAgo(7), category: 'normal' },
    { name: 'Dorcas Amponsah',                              memberType: 'Serving', phone: '07700100086', email: 'dorcas.a@church.org',     departments: ['Set Up'],               status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },

    // ─────────────────────────────────────────────────────────────
    // EVANGELISM (6 members)
    // ─────────────────────────────────────────────────────────────
    { name: 'Kristin Watson',                               memberType: 'Serving', phone: '07589012345', email: 'kristin.w@church.org',    departments: ['Evangelism'],            status: 'Active',   lastAttendance: weeksAgo(0), category: 'coreTeam' },
    { name: 'Jonathan Peters',                              memberType: 'Serving', phone: '07700100090', email: 'jonathan.p@church.org',   departments: ['Evangelism'],            status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Helen Murray',                                 memberType: 'Serving', phone: '07700100091', email: 'helen.m@church.org',      departments: ['Evangelism'],            status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Charles Dixon',                                memberType: 'Serving', phone: '07700100092', email: 'charles.d@church.org',    departments: ['Evangelism'],            status: 'Active',   lastAttendance: weeksAgo(2), category: 'university' },
    { name: 'Dorothy Palmer',                               memberType: 'Serving', phone: '07700100093', email: 'dorothy.p@church.org',    departments: ['Evangelism'],            status: 'Inactive', lastAttendance: weeksAgo(5), category: 'normal' },
    { name: 'Elijah Frimpong',                              memberType: 'Serving', phone: '07700100094', email: 'elijah.f@church.org',     departments: ['Evangelism'],            status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },

    // ─────────────────────────────────────────────────────────────
    // K-DANCERS (6 members)
    // ─────────────────────────────────────────────────────────────
    { name: 'Bethany Cooper',                               memberType: 'Serving', phone: '07700100095', email: 'bethany.c@church.org',    departments: ['K-Dancers'],            status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Tamara Reyes',                                 memberType: 'Serving', phone: '07700100096', email: 'tamara.r@church.org',     departments: ['K-Dancers'],            status: 'Active',   lastAttendance: weeksAgo(0), category: 'university' },
    { name: 'Isabelle Ward',                                memberType: 'Serving', phone: '07700100097', email: 'isabelle.w@church.org',   departments: ['K-Dancers'],            status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Natalie Price',                                memberType: 'Serving', phone: '07700100098', email: 'natalie.p@church.org',    departments: ['K-Dancers'],            status: 'Active',   lastAttendance: weeksAgo(2), category: 'normal' },
    { name: 'Katherine Ross',                               memberType: 'Serving', phone: '07700100099', email: 'katherine.r@church.org',  departments: ['K-Dancers'],            status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Simone Acheampong',                            memberType: 'Serving', phone: '07700100100', email: 'simone.a@church.org',     departments: ['K-Dancers'],            status: 'Inactive', lastAttendance: weeksAgo(6), category: 'university' },

    // ─────────────────────────────────────────────────────────────
    // K-DRAMA (6 members)
    // ─────────────────────────────────────────────────────────────
    { name: 'Joshua Martin',                                memberType: 'Serving', phone: '07700100101', email: 'joshua.m@church.org',     departments: ['K-Drama'],              status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Esther Howard',                                memberType: 'Serving', phone: '07700100102', email: 'esther.h@church.org',     departments: ['K-Drama'],              status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Gabriel Young',                                memberType: 'Serving', phone: '07700100103', email: 'gabriel.y@church.org',    departments: ['K-Drama'],              status: 'Active',   lastAttendance: weeksAgo(0), category: 'university' },
    { name: 'Sophia Turner',                                memberType: 'Serving', phone: '07700100104', email: 'sophia.t@church.org',     departments: ['K-Drama'],              status: 'Active',   lastAttendance: weeksAgo(2), category: 'normal' },
    { name: 'Lucas Campbell',                               memberType: 'Serving', phone: '07700100105', email: 'lucas.c@church.org',      departments: ['K-Drama'],              status: 'Inactive', lastAttendance: weeksAgo(5), category: 'normal' },
    { name: 'Rejoice Boadu',                                memberType: 'Serving', phone: '07700100106', email: 'rejoice.b@church.org',    departments: ['K-Drama'],              status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },

    // ─────────────────────────────────────────────────────────────
    // LIGHTS (6 members)
    // ─────────────────────────────────────────────────────────────
    { name: 'Richard Cole',                                 memberType: 'Serving', phone: '07700100107', email: 'richard.c@church.org',    departments: ['Lights'],               status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Hannah Warren',                                memberType: 'Serving', phone: '07700100108', email: 'hannah.w@church.org',     departments: ['Lights'],               status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Edward Perry',                                 memberType: 'Serving', phone: '07700100109', email: 'edward.pe@church.org',    departments: ['Lights'],               status: 'Active',   lastAttendance: weeksAgo(0), category: 'university' },
    { name: 'Megan Ellis',                                  memberType: 'Serving', phone: '07700100110', email: 'megan.e@church.org',      departments: ['Lights'],               status: 'Active',   lastAttendance: weeksAgo(2), category: 'normal' },
    { name: 'Brandon Shaw',                                 memberType: 'Serving', phone: '07700100111', email: 'brandon.s@church.org',    departments: ['Lights'],               status: 'Inactive', lastAttendance: weeksAgo(5), category: 'normal' },
    { name: 'Judith Ntiamoah',                              memberType: 'Serving', phone: '07700100112', email: 'judith.n@church.org',     departments: ['Lights'],               status: 'Active',   lastAttendance: weeksAgo(1), category: 'university' },

    // ─────────────────────────────────────────────────────────────
    // USHERS (8 members)
    // ─────────────────────────────────────────────────────────────
    { name: 'Ronald Richards',                              memberType: 'Serving', phone: '07634567890', email: 'ronald.r@church.org',     departments: ['Ushers'],               status: 'Active',   lastAttendance: weeksAgo(0), category: 'coreTeam' },
    { name: 'Michael Turner',                               memberType: 'Serving', phone: '07700100113', email: 'michael.t@church.org',    departments: ['Ushers'],               status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Sarah Henderson',                              memberType: 'Serving', phone: '07700100114', email: 'sarah.h@church.org',      departments: ['Ushers'],               status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Robert Fisher',                                memberType: 'Serving', phone: '07700100115', email: 'robert.f@church.org',     departments: ['Ushers'],               status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Victoria Long',                                memberType: 'Serving', phone: '07700100116', email: 'victoria.l@church.org',   departments: ['Ushers'],               status: 'Active',   lastAttendance: weeksAgo(2), category: 'university' },
    { name: 'Christopher Wood',                             memberType: 'Serving', phone: '07700100117', email: 'chris.wo@church.org',     departments: ['Ushers'],               status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Eleanor Shaw',                                 memberType: 'Serving', phone: '07700100118', email: 'eleanor.s@church.org',    departments: ['Ushers'],               status: 'Inactive', lastAttendance: weeksAgo(5), category: 'normal' },
    { name: 'Prince Amoah',                                 memberType: 'Serving', phone: '07700100119', email: 'prince.a@church.org',     departments: ['Ushers'],               status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },

    // ─────────────────────────────────────────────────────────────
    // NEW BELIEVERS — Serving (nb_leader: Sarah Thompson, nb_member: Samuel Adams + 4 more)
    // ─────────────────────────────────────────────────────────────
    { name: 'Sarah Thompson',   platformRole: 'nb_leader',  memberType: 'Serving', phone: '07700100009', email: 'sarah.t@church.org',     departments: ['New Believers'],         status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Samuel Adams',     platformRole: 'nb_member',  memberType: 'Serving', phone: '07700100010', email: 'samuel.a@church.org',    departments: ['New Believers'],         status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Jennifer Morris',  platformRole: 'nb_member',  memberType: 'Serving', phone: '07700100120', email: 'jennifer.m@church.org',  departments: ['New Believers'],         status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Anthony Walker',   platformRole: 'nb_member',  memberType: 'Serving', phone: '07700100121', email: 'anthony.w@church.org',   departments: ['New Believers'],         status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Stephanie Lee',    platformRole: 'nb_member',  memberType: 'Serving', phone: '07700100122', email: 'stephanie.l@church.org', departments: ['New Believers'],         status: 'Active',   lastAttendance: weeksAgo(2), category: 'university' },
    { name: 'Moses Agyemang',   platformRole: 'nb_member',  memberType: 'Serving', phone: '07700100123', email: 'moses.a@church.org',     departments: ['New Believers'],         status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },

    // ── New Believers — Congregation (souls) ──
    { name: 'Katherine Murphy',  memberType: 'Congregation', phone: '07700100130', email: 'katherine.m@church.org',  departments: ['New Believers'], status: 'Active',   lastAttendance: weeksAgo(0), category: 'university', assignedMentor: 'Sarah Thompson',  soulStatus: 'receptive',   journeyStep: 'first_class',       journeyStepStatus: 'completed' },
    { name: 'Peter Nelson',      memberType: 'Congregation', phone: '07700100131', email: 'peter.n@church.org',      departments: ['New Believers'], status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal',     assignedMentor: 'Samuel Adams',    soulStatus: 'receptive',   journeyStep: 'mentor_assignment', journeyStepStatus: 'completed' },
    { name: 'Faith Roberts',     memberType: 'Congregation', phone: '07700100132', email: 'faith.r@church.org',      departments: ['New Believers'], status: 'Active',   lastAttendance: weeksAgo(2), category: 'university', assignedMentor: 'Sarah Thompson',  soulStatus: 'established', journeyStep: 'completed',         journeyStepStatus: 'completed' },
    { name: 'James Oliver',      memberType: 'Congregation', phone: '07700100133', email: 'james.o@church.org',      departments: ['New Believers'], status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal',     assignedMentor: 'Jennifer Morris', soulStatus: 'receptive',   journeyStep: 'second_class',     journeyStepStatus: 'in_progress' },
    { name: 'Lily Chen',         memberType: 'Congregation', phone: '07700100134', email: 'lily.c@church.org',       departments: ['New Believers'], status: 'Active',   lastAttendance: weeksAgo(1), category: 'university', assignedMentor: 'Anthony Walker',  soulStatus: 'receptive',   journeyStep: 'mentor_assignment', journeyStepStatus: 'in_progress' },
    { name: 'Marcus Reid',       memberType: 'Congregation', phone: '07700100135', email: 'marcus.r@church.org',     departments: ['New Believers'], status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal',     assignedMentor: 'Samuel Adams',    soulStatus: 'receptive',   journeyStep: 'first_class',       journeyStepStatus: 'in_progress' },
    { name: 'Abena Yeboah',      memberType: 'Congregation', phone: '07700100136', email: 'abena.y@church.org',      departments: ['New Believers'], status: 'Active',   lastAttendance: weeksAgo(3), category: 'normal',     assignedMentor: 'Jennifer Morris', soulStatus: 'unreceptive', journeyStep: 'mentor_assignment', journeyStepStatus: 'pending' },
    { name: 'David Osei',        memberType: 'Congregation', phone: '07700100137', email: 'david.os@church.org',     departments: ['New Believers'], status: 'Inactive', lastAttendance: weeksAgo(8), category: 'normal',     assignedMentor: 'Stephanie Lee',   soulStatus: 'unreceptive', journeyStep: 'mentor_assignment', journeyStepStatus: 'not_started' },
    { name: 'Ruth Amankwah',     memberType: 'Congregation', phone: '07700100138', email: 'ruth.am@church.org',      departments: ['New Believers'], status: 'Active',   lastAttendance: weeksAgo(1), category: 'university', assignedMentor: 'Moses Agyemang',  soulStatus: 'receptive',   journeyStep: 'first_class',       journeyStepStatus: 'not_started' },
    { name: 'Kwame Asante',      memberType: 'Congregation', phone: '07700100139', email: 'kwame.as@church.org',     departments: ['New Believers'], status: 'Active',   lastAttendance: weeksAgo(2), category: 'normal',     assignedMentor: 'Moses Agyemang',  soulStatus: 'receptive',   journeyStep: 'mentor_assignment', journeyStepStatus: 'completed' },
    { name: 'Priscilla Darko',   memberType: 'Congregation', phone: '07700100140', email: 'priscilla.d@church.org',  departments: ['New Believers'], status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal',     assignedMentor: 'Anthony Walker',  soulStatus: 'established', journeyStep: 'third_class',       journeyStepStatus: 'in_progress' },

    // ─────────────────────────────────────────────────────────────
    // FOLLOW UP — Serving (followup_leader: Rebecca Phillips, followup_member: Emmanuel Grant + 4 more)
    // ─────────────────────────────────────────────────────────────
    { name: 'Rebecca Phillips',  platformRole: 'followup_leader', memberType: 'Serving', phone: '07700100011', email: 'rebecca.p@church.org',  departments: ['Follow Up'], status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Emmanuel Grant',    platformRole: 'followup_member', memberType: 'Serving', phone: '07700100085', email: 'emmanuel.g@church.org', departments: ['Follow Up'], status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Patricia Lewis',    platformRole: 'followup_member', memberType: 'Serving', phone: '07700100086', email: 'patricia.l@church.org', departments: ['Follow Up'], status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Daniel Robinson',   platformRole: 'followup_member', memberType: 'Serving', phone: '07700100087', email: 'daniel.r@church.org',   departments: ['Follow Up'], status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Caroline Baker',    platformRole: 'followup_member', memberType: 'Serving', phone: '07700100088', email: 'caroline.b@church.org', departments: ['Follow Up'], status: 'Active',   lastAttendance: weeksAgo(2), category: 'university' },
    { name: 'Victor Adu',        platformRole: 'followup_member', memberType: 'Serving', phone: '07700100089', email: 'victor.a@church.org',   departments: ['Follow Up'], status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },

    // ── Follow Up — Congregation (souls) ──
    { name: 'James Richardson',  memberType: 'Congregation', phone: '07700100150', email: 'james.r@church.org',      departments: ['Follow Up'], status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal',     assignedMentor: 'Rebecca Phillips', soulStatus: 'receptive',   journeyStep: 'first_class',       journeyStepStatus: 'completed' },
    { name: 'Mercy Campbell',    memberType: 'Congregation', phone: '07700100151', email: 'mercy.c@church.org',      departments: ['Follow Up'], status: 'Active',   lastAttendance: weeksAgo(3), category: 'normal',     assignedMentor: 'Rebecca Phillips', soulStatus: 'unreceptive', journeyStep: 'mentor_assignment', journeyStepStatus: 'in_progress' },
    { name: 'Isaac Fleming',     memberType: 'Congregation', phone: '07700100152', email: 'isaac.f@church.org',      departments: ['Follow Up'], status: 'Inactive', lastAttendance: weeksAgo(9), category: 'normal',     assignedMentor: 'Emmanuel Grant',   soulStatus: 'unreceptive', journeyStep: 'mentor_assignment', journeyStepStatus: 'not_started' },
    { name: 'Timothy Hayes',     memberType: 'Congregation', phone: '07700100153', email: 'timothy.h@church.org',    departments: ['Follow Up'], status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal',     assignedMentor: 'Patricia Lewis',   soulStatus: 'receptive',   journeyStep: 'second_class',     journeyStepStatus: 'in_progress' },
    { name: 'Ruth Anderson',     memberType: 'Congregation', phone: '07700100154', email: 'ruth.a@church.org',       departments: ['Follow Up'], status: 'Active',   lastAttendance: weeksAgo(1), category: 'university', assignedMentor: 'Emmanuel Grant',   soulStatus: 'established', journeyStep: 'third_class',       journeyStepStatus: 'completed' },
    { name: 'Blessing Owusu',    memberType: 'Congregation', phone: '07700100155', email: 'blessing.o@church.org',   departments: ['Follow Up'], status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal',     assignedMentor: 'Daniel Robinson',  soulStatus: 'receptive',   journeyStep: 'first_class',       journeyStepStatus: 'in_progress' },
    { name: 'Nana Sarpong',      memberType: 'Congregation', phone: '07700100156', email: 'nana.s@church.org',       departments: ['Follow Up'], status: 'Active',   lastAttendance: weeksAgo(2), category: 'normal',     assignedMentor: 'Daniel Robinson',  soulStatus: 'receptive',   journeyStep: 'mentor_assignment', journeyStepStatus: 'completed' },
    { name: 'Comfort Mensah',    memberType: 'Congregation', phone: '07700100157', email: 'comfort.m@church.org',    departments: ['Follow Up'], status: 'Active',   lastAttendance: weeksAgo(1), category: 'university', assignedMentor: 'Caroline Baker',   soulStatus: 'receptive',   journeyStep: 'first_class',       journeyStepStatus: 'not_started' },
    { name: 'Emmanuel Otieno',   memberType: 'Congregation', phone: '07700100158', email: 'e.otieno@church.org',     departments: ['Follow Up'], status: 'Inactive', lastAttendance: weeksAgo(6), category: 'normal',     assignedMentor: 'Caroline Baker',   soulStatus: 'unreceptive', journeyStep: 'mentor_assignment', journeyStepStatus: 'not_started' },
    { name: 'Akua Boateng',      memberType: 'Congregation', phone: '07700100159', email: 'akua.b@church.org',       departments: ['Follow Up'], status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal',     assignedMentor: 'Victor Adu',       soulStatus: 'receptive',   journeyStep: 'second_class',     journeyStepStatus: 'pending' },
    { name: 'Samuel Ofori',      memberType: 'Congregation', phone: '07700100160', email: 'samuel.of@church.org',    departments: ['Follow Up'], status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal',     assignedMentor: 'Victor Adu',       soulStatus: 'established', journeyStep: 'completed',         journeyStepStatus: 'completed' },

    // ─────────────────────────────────────────────────────────────
    // GENERAL CONGREGATION — Normal adults (no department)
    // ─────────────────────────────────────────────────────────────
    { name: 'Albert Spencer',     memberType: 'Congregation', phone: '07700200001', email: 'albert.s@church.org',     departments: [], status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Marie Douglas',      memberType: 'Congregation', phone: '07700200002', email: 'marie.d@church.org',      departments: [], status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Frank Patterson',    memberType: 'Congregation', phone: '07700200003', email: 'frank.p@church.org',      departments: [], status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Dorothy Russell',    memberType: 'Congregation', phone: '07700200004', email: 'dorothy.r@church.org',    departments: [], status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Harold Griffin',     memberType: 'Congregation', phone: '07700200005', email: 'harold.g@church.org',     departments: [], status: 'Active',   lastAttendance: weeksAgo(2), category: 'normal' },
    { name: 'Betty Simmons',      memberType: 'Congregation', phone: '07700200006', email: 'betty.s@church.org',      departments: [], status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'George Foster',      memberType: 'Congregation', phone: '07700200007', email: 'george.f@church.org',     departments: [], status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Arthur Alexander',   memberType: 'Congregation', phone: '07700200009', email: 'arthur.a@church.org',     departments: [], status: 'Active',   lastAttendance: weeksAgo(2), category: 'normal' },
    { name: 'Virginia Stone',     memberType: 'Congregation', phone: '07700200010', email: 'virginia.s@church.org',   departments: [], status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Raymond Hayes',      memberType: 'Congregation', phone: '07700200011', email: 'raymond.h@church.org',    departments: [], status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Evelyn Murphy',      memberType: 'Congregation', phone: '07700200012', email: 'evelyn.m@church.org',     departments: [], status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Walter Barnes',      memberType: 'Congregation', phone: '07700200013', email: 'walter.b@church.org',     departments: [], status: 'Active',   lastAttendance: weeksAgo(2), category: 'normal' },
    { name: 'Philip Hunt',        memberType: 'Congregation', phone: '07700200015', email: 'philip.h@church.org',     departments: [], status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Jean Crawford',      memberType: 'Congregation', phone: '07700200016', email: 'jean.c@church.org',       departments: [], status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Ernest Lawson',      memberType: 'Congregation', phone: '07700200017', email: 'ernest.l@church.org',     departments: [], status: 'Active',   lastAttendance: weeksAgo(2), category: 'normal' },
    { name: 'Rose Fletcher',      memberType: 'Congregation', phone: '07700200018', email: 'rose.f@church.org',       departments: [], status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Leonard Pearson',    memberType: 'Congregation', phone: '07700200019', email: 'leonard.p@church.org',    departments: [], status: 'Inactive', lastAttendance: weeksAgo(8), category: 'normal' },
    { name: 'Martha Webb',        memberType: 'Congregation', phone: '07700200020', email: 'martha.w@church.org',     departments: [], status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Howard Gibson',      memberType: 'Congregation', phone: '07700200021', email: 'howard.g@church.org',     departments: [], status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Stanley Marshall',   memberType: 'Congregation', phone: '07700200023', email: 'stanley.m@church.org',    departments: [], status: 'Active',   lastAttendance: weeksAgo(2), category: 'normal' },
    { name: 'Gladys Warren',      memberType: 'Congregation', phone: '07700200024', email: 'gladys.w@church.org',     departments: [], status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Roy Spencer',        memberType: 'Congregation', phone: '07700200025', email: 'roy.s@church.org',        departments: [], status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Irene Tucker',       memberType: 'Congregation', phone: '07700200026', email: 'irene.t@church.org',      departments: [], status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Clifford Bell',      memberType: 'Congregation', phone: '07700200027', email: 'clifford.b@church.org',   departments: [], status: 'Active',   lastAttendance: weeksAgo(2), category: 'normal' },
    { name: 'Mildred Lane',       memberType: 'Congregation', phone: '07700200028', email: 'mildred.l@church.org',    departments: [], status: 'Inactive', lastAttendance: weeksAgo(9), category: 'normal' },
    { name: 'Chester Boyd',       memberType: 'Congregation', phone: '07700200029', email: 'chester.b@church.org',    departments: [], status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Norman Hicks',       memberType: 'Congregation', phone: '07700200031', email: 'norman.h@church.org',     departments: [], status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Edna Hopkins',       memberType: 'Congregation', phone: '07700200032', email: 'edna.h@church.org',       departments: [], status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Cecil Chambers',     memberType: 'Congregation', phone: '07700200033', email: 'cecil.c@church.org',      departments: [], status: 'Active',   lastAttendance: weeksAgo(2), category: 'normal' },
    { name: 'Pearl Garrett',      memberType: 'Congregation', phone: '07700200034', email: 'pearl.g@church.org',      departments: [], status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Vernon Page',        memberType: 'Congregation', phone: '07700200035', email: 'vernon.p@church.org',     departments: [], status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Milton Sharp',       memberType: 'Congregation', phone: '07700200037', email: 'milton.s@church.org',     departments: [], status: 'Active',   lastAttendance: weeksAgo(2), category: 'normal' },
    { name: 'Vera Barton',        memberType: 'Congregation', phone: '07700200038', email: 'vera.b@church.org',       departments: [], status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Clarence Sutton',    memberType: 'Congregation', phone: '07700200039', email: 'clarence.s@church.org',   departments: [], status: 'Inactive', lastAttendance: weeksAgo(12), category: 'normal' },
    { name: 'Bernice Norton',     memberType: 'Congregation', phone: '07700200040', email: 'bernice.n@church.org',    departments: [], status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Edgar Thornton',     memberType: 'Congregation', phone: '07700200041', email: 'edgar.t@church.org',      departments: [], status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Lucille Marsh',      memberType: 'Congregation', phone: '07700200042', email: 'lucille.m@church.org',    departments: [], status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Herbert Dawson',     memberType: 'Congregation', phone: '07700200043', email: 'herbert.d@church.org',    departments: [], status: 'Active',   lastAttendance: weeksAgo(2), category: 'normal' },
    { name: 'Russell Copeland',   memberType: 'Congregation', phone: '07700200045', email: 'russell.c@church.org',    departments: [], status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Agnes Norwood',      memberType: 'Congregation', phone: '07700200046', email: 'agnes.n@church.org',      departments: [], status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Harvey Carpenter',   memberType: 'Congregation', phone: '07700200047', email: 'harvey.c@church.org',     departments: [], status: 'Active',   lastAttendance: weeksAgo(2), category: 'normal' },
    { name: 'Pauline Daniels',    memberType: 'Congregation', phone: '07700200048', email: 'pauline.d@church.org',    departments: [], status: 'Inactive', lastAttendance: weeksAgo(10), category: 'normal' },
    { name: 'Bernard Hanson',     memberType: 'Congregation', phone: '07700200049', email: 'bernard.h@church.org',    departments: [], status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Josephine Watkins',  memberType: 'Congregation', phone: '07700200050', email: 'josephine.w@church.org',  departments: [], status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Eugene Pratt',       memberType: 'Congregation', phone: '07700200053', email: 'eugene.p@church.org',     departments: [], status: 'Active',   lastAttendance: weeksAgo(2), category: 'normal' },
    { name: 'Marion Drake',       memberType: 'Congregation', phone: '07700200054', email: 'marion.d@church.org',     departments: [], status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Edwin Holland',      memberType: 'Congregation', phone: '07700200055', email: 'edwin.h@church.org',      departments: [], status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Doris Keller',       memberType: 'Congregation', phone: '07700200056', email: 'doris.k@church.org',      departments: [], status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Calvin Dunn',        memberType: 'Congregation', phone: '07700200059', email: 'calvin.d@church.org',     departments: [], status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Lester Graves',      memberType: 'Congregation', phone: '07700200061', email: 'lester.g@church.org',     departments: [], status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Viola Summers',      memberType: 'Congregation', phone: '07700200062', email: 'viola.s@church.org',      departments: [], status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Donald Harmon',      memberType: 'Congregation', phone: '07700200063', email: 'donald.h@church.org',     departments: [], status: 'Active',   lastAttendance: weeksAgo(2), category: 'normal' },
    { name: 'Estelle Brewer',     memberType: 'Congregation', phone: '07700200064', email: 'estelle.b@church.org',    departments: [], status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Glen Stafford',      memberType: 'Congregation', phone: '07700200065', email: 'glen.s@church.org',       departments: [], status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Warren Gibbs',       memberType: 'Congregation', phone: '07700200067', email: 'warren.g@church.org',     departments: [], status: 'Inactive', lastAttendance: weeksAgo(7), category: 'normal' },
    { name: 'Beatrice Lowe',      memberType: 'Congregation', phone: '07700200068', email: 'beatrice.l@church.org',   departments: [], status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Clifton Church',     memberType: 'Congregation', phone: '07700200069', email: 'clifton.c@church.org',    departments: [], status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Loretta Rodgers',    memberType: 'Congregation', phone: '07700200070', email: 'loretta.r@church.org',    departments: [], status: 'Active',   lastAttendance: weeksAgo(2), category: 'normal' },
    { name: 'Emmett Dalton',      memberType: 'Congregation', phone: '07700200071', email: 'emmett.d@church.org',     departments: [], status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Nora Duffy',         memberType: 'Congregation', phone: '07700200074', email: 'nora.d@church.org',       departments: [], status: 'Active',   lastAttendance: weeksAgo(2), category: 'normal' },
    { name: 'Randall Whitfield',  memberType: 'Congregation', phone: '07700200075', email: 'randall.w@church.org',    departments: [], status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Elsie Conrad',       memberType: 'Congregation', phone: '07700200076', email: 'elsie.c@church.org',      departments: [], status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Gilbert Owens',      memberType: 'Congregation', phone: '07700200077', email: 'gilbert.o@church.org',    departments: [], status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Vivian Ramsey',      memberType: 'Congregation', phone: '07700200078', email: 'vivian.r@church.org',     departments: [], status: 'Inactive', lastAttendance: weeksAgo(11), category: 'normal' },
    { name: 'Lloyd Whitmore',     memberType: 'Congregation', phone: '07700200079', email: 'lloyd.w@church.org',      departments: [], status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Audrey Preston',     memberType: 'Congregation', phone: '07700200080', email: 'audrey.p@church.org',     departments: [], status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Geneva North',       memberType: 'Congregation', phone: '07700200082', email: 'geneva.n@church.org',     departments: [], status: 'Active',   lastAttendance: weeksAgo(2), category: 'normal' },
    { name: 'Sherman Yates',      memberType: 'Congregation', phone: '07700200083', email: 'sherman.y@church.org',    departments: [], status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Stella Manning',     memberType: 'Congregation', phone: '07700200084', email: 'stella.m@church.org',     departments: [], status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Alvin Crawford',     memberType: 'Congregation', phone: '07700200085', email: 'alvin.c@church.org',      departments: [], status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Clara Goodwin',      memberType: 'Congregation', phone: '07700200086', email: 'clara.g@church.org',      departments: [], status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Roland Marsh',       memberType: 'Congregation', phone: '07700200089', email: 'roland.m@church.org',     departments: [], status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Frances Greer',      memberType: 'Congregation', phone: '07700200090', email: 'frances.g@church.org',    departments: [], status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Winston Blake',      memberType: 'Congregation', phone: '07700200091', email: 'winston.b@church.org',    departments: [], status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Myrtle Harrington',  memberType: 'Congregation', phone: '07700200092', email: 'myrtle.h@church.org',     departments: [], status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Garrett Osborne',    memberType: 'Congregation', phone: '07700200093', email: 'garrett.o@church.org',    departments: [], status: 'Active',   lastAttendance: weeksAgo(2), category: 'normal' },
    { name: 'Edgar Whitley',      memberType: 'Congregation', phone: '07700200095', email: 'edgar.w@church.org',      departments: [], status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Naomi Floyd',        memberType: 'Congregation', phone: '07700200096', email: 'naomi.f@church.org',      departments: [], status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },
    { name: 'Curtis Ingram',      memberType: 'Congregation', phone: '07700200097', email: 'curtis.i@church.org',     departments: [], status: 'Active',   lastAttendance: weeksAgo(2), category: 'normal' },
    { name: 'Adelaide Quinn',     memberType: 'Congregation', phone: '07700200098', email: 'adelaide.q@church.org',   departments: [], status: 'Active',   lastAttendance: weeksAgo(0), category: 'normal' },
    { name: 'Benedict Sawyer',    memberType: 'Congregation', phone: '07700200099', email: 'benedict.s@church.org',   departments: [], status: 'Inactive', lastAttendance: weeksAgo(13), category: 'normal' },
    { name: 'Harriet Lamb',       memberType: 'Congregation', phone: '07700200100', email: 'harriet.l@church.org',    departments: [], status: 'Active',   lastAttendance: weeksAgo(1), category: 'normal' },

    // ── University students (congregation, no department) ──
    { name: 'Helen Bryant',       memberType: 'Congregation', phone: '07700200008', email: 'helen.b@church.org',      departments: [], status: 'Active',   lastAttendance: weeksAgo(1), category: 'university' },
    { name: 'Catherine Wells',    memberType: 'Congregation', phone: '07700200014', email: 'catherine.w@church.org',  departments: [], status: 'Active',   lastAttendance: weeksAgo(0), category: 'university' },
    { name: 'Florence Bishop',    memberType: 'Congregation', phone: '07700200022', email: 'florence.b@church.org',   departments: [], status: 'Active',   lastAttendance: weeksAgo(1), category: 'university' },
    { name: 'Hazel Newman',       memberType: 'Congregation', phone: '07700200036', email: 'hazel.n@church.org',      departments: [], status: 'Active',   lastAttendance: weeksAgo(0), category: 'university' },
    { name: 'Thelma Frost',       memberType: 'Congregation', phone: '07700200044', email: 'thelma.f@church.org',     departments: [], status: 'Active',   lastAttendance: weeksAgo(2), category: 'university' },
    { name: 'Lillian Fox',        memberType: 'Congregation', phone: '07700200030', email: 'lillian.f@church.org',    departments: [], status: 'Active',   lastAttendance: weeksAgo(0), category: 'university' },
    { name: 'Gordon Shelton',     memberType: 'Congregation', phone: '07700200051', email: 'gordon.s@church.org',     departments: [], status: 'Active',   lastAttendance: weeksAgo(1), category: 'university' },
    { name: 'Lorraine Haynes',    memberType: 'Congregation', phone: '07700200052', email: 'lorraine.h@church.org',   departments: [], status: 'Active',   lastAttendance: weeksAgo(0), category: 'university' },
    { name: 'Willard Cross',      memberType: 'Congregation', phone: '07700200073', email: 'willard.c@church.org',    departments: [], status: 'Active',   lastAttendance: weeksAgo(1), category: 'university' },
    { name: 'Nellie Barker',      memberType: 'Congregation', phone: '07700200066', email: 'nellie.b@church.org',     departments: [], status: 'Active',   lastAttendance: weeksAgo(0), category: 'university' },
    { name: 'Horace Kemp',        memberType: 'Congregation', phone: '07700200081', email: 'horace.k@church.org',     departments: [], status: 'Active',   lastAttendance: weeksAgo(2), category: 'university' },
    { name: 'Blanche Mercer',     memberType: 'Congregation', phone: '07700200094', email: 'blanche.m@church.org',    departments: [], status: 'Active',   lastAttendance: weeksAgo(1), category: 'university' },
    { name: 'Felix Thornton',     memberType: 'Congregation', phone: '07700200087', email: 'felix.t@church.org',      departments: [], status: 'Active',   lastAttendance: weeksAgo(0), category: 'university' },
    { name: 'Alma Benson',        memberType: 'Congregation', phone: '07700200060', email: 'alma.b@church.org',       departments: [], status: 'Active',   lastAttendance: weeksAgo(1), category: 'university' },
    { name: 'Sylvia Hampton',     memberType: 'Congregation', phone: '07700200072', email: 'sylvia.h@church.org',     departments: [], status: 'Active',   lastAttendance: weeksAgo(0), category: 'university' },

    // ── Core team (congregation — key families / long-standing members) ──
    { name: 'Pastor James Osei',  platformRole: 'org_head',  memberType: 'Congregation', phone: '07700300001', email: 'pastor.james@church.org', departments: [], status: 'Active', lastAttendance: weeksAgo(0), category: 'coreTeam' },
    { name: 'Deacon Philip Adu',                             memberType: 'Congregation', phone: '07700300002', email: 'philip.a@church.org',     departments: [], status: 'Active', lastAttendance: weeksAgo(1), category: 'coreTeam' },
    { name: 'Sister Grace Mensah',                           memberType: 'Congregation', phone: '07700300003', email: 'grace.men@church.org',    departments: [], status: 'Active', lastAttendance: weeksAgo(0), category: 'coreTeam' },
    { name: 'Elder Samuel Kusi',                             memberType: 'Congregation', phone: '07700300004', email: 'samuel.k@church.org',     departments: [], status: 'Active', lastAttendance: weeksAgo(2), category: 'coreTeam' },
    { name: 'Deaconess Ruth Boateng',                        memberType: 'Congregation', phone: '07700300005', email: 'ruth.bo@church.org',      departments: [], status: 'Active', lastAttendance: weeksAgo(1), category: 'coreTeam' },
    { name: 'Elder Joseph Amponsah',                         memberType: 'Congregation', phone: '07700300006', email: 'joseph.am@church.org',    departments: [], status: 'Active', lastAttendance: weeksAgo(0), category: 'coreTeam' },
    { name: 'Sister Abena Darko',                            memberType: 'Congregation', phone: '07700300007', email: 'abena.d@church.org',      departments: [], status: 'Active', lastAttendance: weeksAgo(1), category: 'coreTeam' },
    { name: 'Deacon Isaac Mensah',                           memberType: 'Congregation', phone: '07700300008', email: 'isaac.me@church.org',     departments: [], status: 'Active', lastAttendance: weeksAgo(0), category: 'coreTeam' },

    // ── Children (congregation — church families with children) ──
    { name: 'Caleb Osei',         memberType: 'Congregation', phone: '07700400001', email: 'caleb.os@church.org',     departments: [], status: 'Active',   lastAttendance: weeksAgo(0), category: 'children' },
    { name: 'Joy Mensah',         memberType: 'Congregation', phone: '07700400002', email: 'joy.m@church.org',        departments: [], status: 'Active',   lastAttendance: weeksAgo(1), category: 'children' },
    { name: 'Daniel Adu',         memberType: 'Congregation', phone: '07700400003', email: 'daniel.ad@church.org',    departments: [], status: 'Active',   lastAttendance: weeksAgo(0), category: 'children' },
    { name: 'Grace Boateng',      memberType: 'Congregation', phone: '07700400004', email: 'grace.bo@church.org',     departments: [], status: 'Active',   lastAttendance: weeksAgo(1), category: 'children' },
    { name: 'Samuel Asante Jr',   memberType: 'Congregation', phone: '07700400005', email: 'samuel.jr@church.org',    departments: [], status: 'Active',   lastAttendance: weeksAgo(0), category: 'children' },
    { name: 'Esther Kusi',        memberType: 'Congregation', phone: '07700400006', email: 'esther.k@church.org',     departments: [], status: 'Active',   lastAttendance: weeksAgo(2), category: 'children' },
    { name: 'Noah Frimpong',      memberType: 'Congregation', phone: '07700400007', email: 'noah.f@church.org',       departments: [], status: 'Active',   lastAttendance: weeksAgo(1), category: 'children' },
    { name: 'Ruth Amponsah',      memberType: 'Congregation', phone: '07700400008', email: 'ruth.amp@church.org',     departments: [], status: 'Active',   lastAttendance: weeksAgo(0), category: 'children' },
    { name: 'Isaiah Darko',       memberType: 'Congregation', phone: '07700400009', email: 'isaiah.d@church.org',     departments: [], status: 'Active',   lastAttendance: weeksAgo(1), category: 'children' },
    { name: 'Miriam Owusu',       memberType: 'Congregation', phone: '07700400010', email: 'miriam.ow@church.org',    departments: [], status: 'Active',   lastAttendance: weeksAgo(0), category: 'children' },
    { name: 'Aaron Kwame Jr',     memberType: 'Congregation', phone: '07700400011', email: 'aaron.jr@church.org',     departments: [], status: 'Active',   lastAttendance: weeksAgo(2), category: 'children' },
    { name: 'Naomi Boadu',        memberType: 'Congregation', phone: '07700400012', email: 'naomi.b@church.org',      departments: [], status: 'Active',   lastAttendance: weeksAgo(1), category: 'children' },
    { name: 'David Asare',        memberType: 'Congregation', phone: '07700400013', email: 'david.as@church.org',     departments: [], status: 'Active',   lastAttendance: weeksAgo(0), category: 'children' },
    { name: 'Abigail Ntiamoah',   memberType: 'Congregation', phone: '07700400014', email: 'abigail.nt@church.org',   departments: [], status: 'Active',   lastAttendance: weeksAgo(1), category: 'children' },
    { name: 'Emmanuel Adjei Jr',  memberType: 'Congregation', phone: '07700400015', email: 'emma.jr@church.org',      departments: [], status: 'Inactive', lastAttendance: weeksAgo(5), category: 'children' },
    { name: 'Priscilla Acheampong Jr', memberType: 'Congregation', phone: '07700400016', email: 'priscilla.jr@church.org', departments: [], status: 'Active', lastAttendance: weeksAgo(0), category: 'children' },
    { name: 'Joshua Amoah',       memberType: 'Congregation', phone: '07700400017', email: 'joshua.am@church.org',    departments: [], status: 'Active',   lastAttendance: weeksAgo(1), category: 'children' },
    { name: 'Lydia Sarpong',      memberType: 'Congregation', phone: '07700400018', email: 'lydia.s@church.org',      departments: [], status: 'Active',   lastAttendance: weeksAgo(0), category: 'children' },
]

// Department leadership assignments
const DEPT_LEADERS = {
    'Music Ministry':        { lead: 'Jane Cooper',        sublead: 'Jerome Bell' },
    'Media':                 { lead: 'Marvin McKinney',    sublead: 'Andrew Parker' },
    'Live Visuals':          { lead: 'Floyd Miles',        sublead: 'Grace Edwards' },
    'Hospitality':           { lead: 'Sarah Johnson',      sublead: 'Michael Brown' },
    'Admin':                 { lead: 'Priya Patel',        sublead: 'Christopher White' },
    'Service Coordination':  { lead: 'Amanda Liu',         sublead: 'Benjamin Torres' },
    'Sound':                 { lead: 'Jacob Jones',        sublead: 'David Porter' },
    'Sanctuary':             { lead: 'Lucy Stewart',       sublead: 'David Kim' },
    'Set Up':                { lead: 'Nathan Brooks',      sublead: 'Rachel Green' },
    'Evangelism':            { lead: 'Kristin Watson',     sublead: 'Jonathan Peters' },
    'K-Dancers':             { lead: 'Bethany Cooper',     sublead: 'Tamara Reyes' },
    'K-Drama':               { lead: 'Joshua Martin',      sublead: 'Esther Howard' },
    'Lights':                { lead: 'Richard Cole',       sublead: 'Hannah Warren' },
    'Ushers':                { lead: 'Ronald Richards',    sublead: 'Michael Turner' },
    'New Believers':         { lead: 'Sarah Thompson',     sublead: 'Samuel Adams' },
    'Follow Up':             { lead: 'Rebecca Phillips',   sublead: 'Emmanuel Grant' },
}

async function seed() {
    await connectDB()

    console.log('Clearing existing data...')
    await Member.deleteMany({})
    await DepartmentRole.deleteMany({})
    await Attendance.deleteMany({})

    console.log(`Inserting ${seedMembers.length} members...`)
    const result = await Member.insertMany(seedMembers)
    console.log(`Inserted ${result.length} members.`)

    // Build name → _id lookup
    const nameToId = {}
    for (const m of result) {
        nameToId[m.name] = m._id
    }

    // Create department role assignments
    const deptRoleDocs = []
    for (const [dept, { lead, sublead }] of Object.entries(DEPT_LEADERS)) {
        deptRoleDocs.push({
            department: dept,
            lead: nameToId[lead] || null,
            sublead: nameToId[sublead] || null,
        })
    }
    const rolesResult = await DepartmentRole.insertMany(deptRoleDocs)
    console.log(`Inserted ${rolesResult.length} department role assignments.`)

    // ── Seed attendance records (8 weeks × 2 days × 248 members) ──
    // weekDates uses the same logic as the frontend's getRecentWeeks() + fmt()
    // so every weekOf string is byte-identical to what the UI looks up.
    const SERVICE_DAYS = ['Wednesday', 'Sunday']
    const weekDates = getRecentWeekDates(8) // most recent first

    const attendanceDocs = []
    for (const member of result) {
        for (const weekOf of weekDates) {
            for (const day of SERVICE_DAYS) {
                attendanceDocs.push({
                    memberId: member._id,
                    weekOf,
                    day,
                    present: isPresent(member.status),
                })
            }
        }
    }

    await Attendance.insertMany(attendanceDocs)
    const presentCount = attendanceDocs.filter(r => r.present).length
    const totalCount = attendanceDocs.length
    const rate = Math.round((presentCount / totalCount) * 100)
    console.log(`Inserted ${totalCount} attendance records. Overall rate: ${rate}% present.`)

    // Summary
    const cats = { normal: 0, university: 0, coreTeam: 0, children: 0 }
    for (const m of seedMembers) cats[m.category] = (cats[m.category] || 0) + 1
    console.log('Category distribution:', cats)

    const byStatus = { Active: 0, Inactive: 0 }
    for (const m of seedMembers) byStatus[m.status]++
    console.log('Status distribution:', byStatus)

    console.log('Done!')
    await mongoose.disconnect()
    process.exit(0)
}

seed().catch(err => {
    console.error('Seed failed:', err)
    process.exit(1)
})
