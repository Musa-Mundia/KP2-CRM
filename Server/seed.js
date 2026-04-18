const path = require('path')
require('dotenv').config({ path: path.join(__dirname, 'config.env') })

const mongoose = require('mongoose')
const connectDB = require('./db')
const Member = require('./models/Member')
const DepartmentRole = require('./models/DepartmentRole')

const seedMembers = [
    // ── Music Ministry (8) ──
    { name: 'Jane Cooper',       memberType: 'Serving', phone: '07412345678', email: 'jane.c@church.org',      departments: ['Music Ministry'],       status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Jerome Bell',       memberType: 'Serving', phone: '07856789012', email: 'jerome.b@church.org',    departments: ['Music Ministry'],       status: 'Active',   lastAttendance: '2026-04-06', category: 'coreTeam' },
    { name: 'Emily Carter',      memberType: 'Serving', phone: '07700100013', email: 'emily.c@church.org',     departments: ['Music Ministry'],       status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Oliver Grant',      memberType: 'Serving', phone: '07700100014', email: 'oliver.g@church.org',    departments: ['Music Ministry'],       status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Sophie Mitchell',   memberType: 'Serving', phone: '07700100015', email: 'sophie.m@church.org',    departments: ['Music Ministry'],       status: 'Active',   lastAttendance: '2026-04-06', category: 'university' },
    { name: 'Thomas Clarke',     memberType: 'Serving', phone: '07700100016', email: 'thomas.c@church.org',    departments: ['Music Ministry'],       status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { name: 'Charlotte Webb',    memberType: 'Serving', phone: '07700100017', email: 'charlotte.w@church.org', departments: ['Music Ministry'],       status: 'Inactive', lastAttendance: '2026-03-10', category: 'normal' },
    { name: 'Henry Wallace',     memberType: 'Serving', phone: '07700100018', email: 'henry.w@church.org',     departments: ['Music Ministry'],       status: 'Active',   lastAttendance: '2026-04-13', category: 'university' },

    // ── Media (5) ──
    { name: 'Marvin McKinney',   memberType: 'Serving', phone: '07745678901', email: 'marvin.m@church.org',    departments: ['Media'],               status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Andrew Parker',     memberType: 'Serving', phone: '07700100041', email: 'andrew.p@church.org',    departments: ['Media'],               status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Rachel Stevens',    memberType: 'Serving', phone: '07700100042', email: 'rachel.s@church.org',    departments: ['Media'],               status: 'Active',   lastAttendance: '2026-04-06', category: 'university' },
    { name: 'Daniel Foster',     memberType: 'Serving', phone: '07700100043', email: 'daniel.f@church.org',    departments: ['Media'],               status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Laura Bennett',     memberType: 'Serving', phone: '07700100044', email: 'laura.b@church.org',     departments: ['Media'],               status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },

    // ── Live Visuals (5) ──
    { name: 'Floyd Miles',       memberType: 'Serving', phone: '07523456789', email: 'floyd.m@church.org',     departments: ['Live Visuals'],         status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Grace Edwards',     memberType: 'Serving', phone: '07700100046', email: 'grace.e@church.org',     departments: ['Live Visuals'],         status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Peter Holland',     memberType: 'Serving', phone: '07700100047', email: 'peter.h@church.org',     departments: ['Live Visuals'],         status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Alice Morgan',      memberType: 'Serving', phone: '07700100048', email: 'alice.m@church.org',     departments: ['Live Visuals'],         status: 'Active',   lastAttendance: '2026-03-30', category: 'university' },
    { name: 'James Crawford',    memberType: 'Serving', phone: '07700100049', email: 'james.c@church.org',     departments: ['Live Visuals'],         status: 'Inactive', lastAttendance: '2026-03-10', category: 'normal' },

    // ── Hospitality (5) ──
    { name: 'Sarah Johnson',     memberType: 'Serving', phone: '07700100050', email: 'sarah.j@church.org',     departments: ['Hospitality'],          status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Michael Brown',     memberType: 'Serving', phone: '07700100051', email: 'michael.b@church.org',   departments: ['Hospitality'],          status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Hannah Davis',      memberType: 'Serving', phone: '07700100052', email: 'hannah.d@church.org',    departments: ['Hospitality'],          status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Robert Wilson',     memberType: 'Serving', phone: '07700100053', email: 'robert.w@church.org',    departments: ['Hospitality'],          status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { name: 'Emma Taylor',       memberType: 'Serving', phone: '07700100054', email: 'emma.t@church.org',      departments: ['Hospitality'],          status: 'Inactive', lastAttendance: '2026-03-15', category: 'university' },

    // ── Admin (5) ──
    { name: 'Priya Patel',       memberType: 'Serving', phone: '07700100055', email: 'priya.p@church.org',     departments: ['Admin'],                status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Christopher White', memberType: 'Serving', phone: '07700100056', email: 'chris.w@church.org',     departments: ['Admin'],                status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Victoria Adams',    memberType: 'Serving', phone: '07700100057', email: 'victoria.a@church.org',  departments: ['Admin'],                status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'William Harris',    memberType: 'Serving', phone: '07700100058', email: 'william.h@church.org',   departments: ['Admin'],                status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { name: 'Elizabeth Clark',   memberType: 'Serving', phone: '07700100059', email: 'elizabeth.c@church.org', departments: ['Admin'],                status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },

    // ── Service Coordination (5) ──
    { name: 'Amanda Liu',        memberType: 'Serving', phone: '07700100060', email: 'amanda.l@church.org',    departments: ['Service Coordination'], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Benjamin Torres',   memberType: 'Serving', phone: '07700100061', email: 'benjamin.t@church.org',  departments: ['Service Coordination'], status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { name: 'Catherine Reed',    memberType: 'Serving', phone: '07700100062', email: 'catherine.r@church.org', departments: ['Service Coordination'], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Edward Phillips',   memberType: 'Serving', phone: '07700100063', email: 'edward.p@church.org',    departments: ['Service Coordination'], status: 'Active',   lastAttendance: '2026-04-13', category: 'university' },
    { name: 'Margaret Hall',     memberType: 'Serving', phone: '07700100064', email: 'margaret.h@church.org',  departments: ['Service Coordination'], status: 'Inactive', lastAttendance: '2026-03-10', category: 'normal' },

    // ── Sound (5) ──
    { name: 'Jacob Jones',       memberType: 'Serving', phone: '07478901234', email: 'jacob.j@church.org',     departments: ['Sound'],                status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'David Porter',      memberType: 'Serving', phone: '07700100065', email: 'david.p@church.org',     departments: ['Sound'],                status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'William Hart',      memberType: 'Serving', phone: '07700100066', email: 'william.ha@church.org',  departments: ['Sound'],                status: 'Active',   lastAttendance: '2026-04-06', category: 'university' },
    { name: 'Emma Collins',      memberType: 'Serving', phone: '07700100067', email: 'emma.c@church.org',      departments: ['Sound'],                status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { name: 'George Barrett',    memberType: 'Serving', phone: '07700100068', email: 'george.b@church.org',    departments: ['Sound'],                status: 'Inactive', lastAttendance: '2026-03-15', category: 'normal' },

    // ── Sanctuary (5) ──
    { name: 'Lucy Stewart',      memberType: 'Serving', phone: '07700100070', email: 'lucy.s@church.org',      departments: ['Sanctuary'],            status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'David Kim',         memberType: 'Serving', phone: '07700100071', email: 'david.k@church.org',     departments: ['Sanctuary'],            status: 'Active',   lastAttendance: '2026-04-13', category: 'university' },
    { name: 'Rebecca Marshall',  memberType: 'Serving', phone: '07700100072', email: 'rebecca.m@church.org',   departments: ['Sanctuary'],            status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Samuel Wright',     memberType: 'Serving', phone: '07700100073', email: 'samuel.w@church.org',    departments: ['Sanctuary'],            status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { name: 'Olivia Richardson', memberType: 'Serving', phone: '07700100074', email: 'olivia.r@church.org',    departments: ['Sanctuary'],            status: 'Inactive', lastAttendance: '2026-03-02', category: 'normal' },

    // ── Set Up (5) ──
    { name: 'Nathan Brooks',     memberType: 'Serving', phone: '07700100075', email: 'nathan.b@church.org',    departments: ['Set Up'],               status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Rachel Green',      memberType: 'Serving', phone: '07700100076', email: 'rachel.g@church.org',    departments: ['Set Up'],               status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Matthew Scott',     memberType: 'Serving', phone: '07700100077', email: 'matthew.s@church.org',   departments: ['Set Up'],               status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Jessica Evans',     memberType: 'Serving', phone: '07700100078', email: 'jessica.e@church.org',   departments: ['Set Up'],               status: 'Active',   lastAttendance: '2026-03-30', category: 'university' },
    { name: 'Patrick Moore',     memberType: 'Serving', phone: '07700100079', email: 'patrick.m@church.org',   departments: ['Set Up'],               status: 'Inactive', lastAttendance: '2026-03-02', category: 'normal' },

    // ── Evangelism (5) ──
    { name: 'Kristin Watson',    memberType: 'Serving', phone: '07589012345', email: 'kristin.w@church.org',   departments: ['Evangelism'],            status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Jonathan Peters',   memberType: 'Serving', phone: '07700100090', email: 'jonathan.p@church.org',  departments: ['Evangelism'],            status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Helen Murray',      memberType: 'Serving', phone: '07700100091', email: 'helen.m@church.org',     departments: ['Evangelism'],            status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Charles Dixon',     memberType: 'Serving', phone: '07700100092', email: 'charles.d@church.org',   departments: ['Evangelism'],            status: 'Active',   lastAttendance: '2026-03-30', category: 'university' },
    { name: 'Dorothy Palmer',    memberType: 'Serving', phone: '07700100093', email: 'dorothy.p@church.org',   departments: ['Evangelism'],            status: 'Inactive', lastAttendance: '2026-03-10', category: 'normal' },

    // ── K-Dancers (5) ──
    { name: 'Bethany Cooper',    memberType: 'Serving', phone: '07700100095', email: 'bethany.c@church.org',   departments: ['K-Dancers'],            status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Tamara Reyes',      memberType: 'Serving', phone: '07700100096', email: 'tamara.r@church.org',    departments: ['K-Dancers'],            status: 'Active',   lastAttendance: '2026-04-06', category: 'university' },
    { name: 'Isabelle Ward',     memberType: 'Serving', phone: '07700100097', email: 'isabelle.w@church.org',  departments: ['K-Dancers'],            status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Natalie Price',     memberType: 'Serving', phone: '07700100098', email: 'natalie.p@church.org',   departments: ['K-Dancers'],            status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { name: 'Katherine Ross',    memberType: 'Serving', phone: '07700100099', email: 'katherine.r@church.org', departments: ['K-Dancers'],            status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },

    // ── K-Drama (5) ──
    { name: 'Joshua Martin',     memberType: 'Serving', phone: '07700100100', email: 'joshua.m@church.org',    departments: ['K-Drama'],              status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Esther Howard',     memberType: 'Serving', phone: '07700100101', email: 'esther.h@church.org',    departments: ['K-Drama'],              status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Gabriel Young',     memberType: 'Serving', phone: '07700100102', email: 'gabriel.y@church.org',   departments: ['K-Drama'],              status: 'Active',   lastAttendance: '2026-04-06', category: 'university' },
    { name: 'Sophia Turner',     memberType: 'Serving', phone: '07700100103', email: 'sophia.t@church.org',    departments: ['K-Drama'],              status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { name: 'Lucas Campbell',    memberType: 'Serving', phone: '07700100104', email: 'lucas.c@church.org',     departments: ['K-Drama'],              status: 'Inactive', lastAttendance: '2026-03-10', category: 'normal' },

    // ── Lights (5) ──
    { name: 'Richard Cole',      memberType: 'Serving', phone: '07700100105', email: 'richard.c@church.org',   departments: ['Lights'],               status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Hannah Warren',     memberType: 'Serving', phone: '07700100106', email: 'hannah.w@church.org',    departments: ['Lights'],               status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Edward Perry',      memberType: 'Serving', phone: '07700100107', email: 'edward.pe@church.org',   departments: ['Lights'],               status: 'Active',   lastAttendance: '2026-04-06', category: 'university' },
    { name: 'Megan Ellis',       memberType: 'Serving', phone: '07700100108', email: 'megan.e@church.org',     departments: ['Lights'],               status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { name: 'Brandon Shaw',      memberType: 'Serving', phone: '07700100109', email: 'brandon.s@church.org',   departments: ['Lights'],               status: 'Inactive', lastAttendance: '2026-03-15', category: 'normal' },

    // ── Ushers (7) ──
    { name: 'Ronald Richards',   memberType: 'Serving', phone: '07634567890', email: 'ronald.r@church.org',    departments: ['Ushers'],               status: 'Active',   lastAttendance: '2026-04-06', category: 'coreTeam' },
    { name: 'Michael Turner',    memberType: 'Serving', phone: '07700100110', email: 'michael.t@church.org',   departments: ['Ushers'],               status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Sarah Henderson',   memberType: 'Serving', phone: '07700100111', email: 'sarah.h@church.org',     departments: ['Ushers'],               status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Robert Fisher',     memberType: 'Serving', phone: '07700100112', email: 'robert.f@church.org',    departments: ['Ushers'],               status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Victoria Long',     memberType: 'Serving', phone: '07700100113', email: 'victoria.l@church.org',  departments: ['Ushers'],               status: 'Active',   lastAttendance: '2026-03-30', category: 'university' },
    { name: 'Christopher Wood',  memberType: 'Serving', phone: '07700100114', email: 'chris.wo@church.org',    departments: ['Ushers'],               status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Eleanor Shaw',      memberType: 'Serving', phone: '07700100115', email: 'eleanor.s@church.org',   departments: ['Ushers'],               status: 'Inactive', lastAttendance: '2026-03-15', category: 'normal' },

    // ── New Believers (5 serving) ──
    { name: 'Sarah Thompson',    memberType: 'Serving', phone: '07700100009', email: 'sarah.t@church.org',     departments: ['New Believers'],         status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Samuel Adams',      memberType: 'Serving', phone: '07700100010', email: 'samuel.a@church.org',    departments: ['New Believers'],         status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Jennifer Morris',   memberType: 'Serving', phone: '07700100120', email: 'jennifer.m@church.org',  departments: ['New Believers'],         status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Anthony Walker',    memberType: 'Serving', phone: '07700100121', email: 'anthony.w@church.org',   departments: ['New Believers'],         status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Stephanie Lee',     memberType: 'Serving', phone: '07700100122', email: 'stephanie.l@church.org', departments: ['New Believers'],         status: 'Active',   lastAttendance: '2026-03-30', category: 'university' },

    // ── New Believers — Congregation (souls) ──
    { name: 'Katherine Murphy',  memberType: 'Congregation', phone: '07700100130', email: 'katherine.m@church.org', departments: ['New Believers'], status: 'Active',   lastAttendance: '2026-04-06', category: 'university', assignedMentor: 'Sarah Thompson' },
    { name: 'Peter Nelson',      memberType: 'Congregation', phone: '07700100131', email: 'peter.n@church.org',     departments: ['New Believers'], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal',     assignedMentor: 'Samuel Adams' },
    { name: 'Faith Roberts',     memberType: 'Congregation', phone: '07700100132', email: 'faith.r@church.org',     departments: ['New Believers'], status: 'Active',   lastAttendance: '2026-03-30', category: 'university', assignedMentor: 'Sarah Thompson' },
    { name: 'James Oliver',      memberType: 'Congregation', phone: '07700100133', email: 'james.o@church.org',     departments: ['New Believers'], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal',     assignedMentor: 'Jennifer Morris' },
    { name: 'Lily Chen',         memberType: 'Congregation', phone: '07700100134', email: 'lily.c@church.org',      departments: ['New Believers'], status: 'Active',   lastAttendance: '2026-04-13', category: 'university' },

    // ── Follow Up (5 serving) ──
    { name: 'Rebecca Phillips',  memberType: 'Serving', phone: '07700100011', email: 'rebecca.p@church.org',   departments: ['Follow Up'],            status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Emmanuel Grant',    memberType: 'Serving', phone: '07700100085', email: 'emmanuel.g@church.org',  departments: ['Follow Up'],            status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Patricia Lewis',    memberType: 'Serving', phone: '07700100086', email: 'patricia.l@church.org',  departments: ['Follow Up'],            status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Daniel Robinson',   memberType: 'Serving', phone: '07700100087', email: 'daniel.r@church.org',    departments: ['Follow Up'],            status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Caroline Baker',    memberType: 'Serving', phone: '07700100088', email: 'caroline.b@church.org',  departments: ['Follow Up'],            status: 'Active',   lastAttendance: '2026-03-30', category: 'university' },

    // ── Follow Up — Congregation (souls) ──
    { name: 'James Richardson',  memberType: 'Congregation', phone: '07700100140', email: 'james.r@church.org',     departments: ['Follow Up'], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal',     assignedMentor: 'Rebecca Phillips' },
    { name: 'Mercy Campbell',    memberType: 'Congregation', phone: '07700100141', email: 'mercy.c@church.org',     departments: ['Follow Up'], status: 'Active',   lastAttendance: '2026-03-23', category: 'normal',     assignedMentor: 'Rebecca Phillips' },
    { name: 'Isaac Fleming',     memberType: 'Congregation', phone: '07700100142', email: 'isaac.f@church.org',     departments: ['Follow Up'], status: 'Inactive', lastAttendance: '2026-02-15', category: 'normal',     assignedMentor: 'Emmanuel Grant' },
    { name: 'Timothy Hayes',     memberType: 'Congregation', phone: '07700100143', email: 'timothy.h@church.org',   departments: ['Follow Up'], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal',     assignedMentor: 'Patricia Lewis' },
    { name: 'Ruth Anderson',     memberType: 'Congregation', phone: '07700100144', email: 'ruth.a@church.org',      departments: ['Follow Up'], status: 'Active',   lastAttendance: '2026-04-13', category: 'university' },

    // ── General Congregation (100 members — no department) ──
    { name: 'Albert Spencer',     memberType: 'Congregation', phone: '07700200001', email: 'albert.s@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Marie Douglas',      memberType: 'Congregation', phone: '07700200002', email: 'marie.d@church.org',      departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Frank Patterson',    memberType: 'Congregation', phone: '07700200003', email: 'frank.p@church.org',      departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Dorothy Russell',    memberType: 'Congregation', phone: '07700200004', email: 'dorothy.r@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Harold Griffin',     memberType: 'Congregation', phone: '07700200005', email: 'harold.g@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { name: 'Betty Simmons',      memberType: 'Congregation', phone: '07700200006', email: 'betty.s@church.org',      departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'George Foster',      memberType: 'Congregation', phone: '07700200007', email: 'george.f@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Helen Bryant',       memberType: 'Congregation', phone: '07700200008', email: 'helen.b@church.org',      departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'university' },
    { name: 'Arthur Alexander',   memberType: 'Congregation', phone: '07700200009', email: 'arthur.a@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { name: 'Virginia Stone',     memberType: 'Congregation', phone: '07700200010', email: 'virginia.s@church.org',   departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Raymond Hayes',      memberType: 'Congregation', phone: '07700200011', email: 'raymond.h@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Evelyn Murphy',      memberType: 'Congregation', phone: '07700200012', email: 'evelyn.m@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Walter Barnes',      memberType: 'Congregation', phone: '07700200013', email: 'walter.b@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { name: 'Catherine Wells',    memberType: 'Congregation', phone: '07700200014', email: 'catherine.w@church.org',  departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'university' },
    { name: 'Philip Hunt',        memberType: 'Congregation', phone: '07700200015', email: 'philip.h@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Jean Crawford',      memberType: 'Congregation', phone: '07700200016', email: 'jean.c@church.org',       departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Ernest Lawson',      memberType: 'Congregation', phone: '07700200017', email: 'ernest.l@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { name: 'Rose Fletcher',      memberType: 'Congregation', phone: '07700200018', email: 'rose.f@church.org',       departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Leonard Pearson',    memberType: 'Congregation', phone: '07700200019', email: 'leonard.p@church.org',    departments: [], status: 'Inactive', lastAttendance: '2026-02-20', category: 'normal' },
    { name: 'Martha Webb',        memberType: 'Congregation', phone: '07700200020', email: 'martha.w@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Howard Gibson',      memberType: 'Congregation', phone: '07700200021', email: 'howard.g@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Florence Bishop',    memberType: 'Congregation', phone: '07700200022', email: 'florence.b@church.org',   departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'university' },
    { name: 'Stanley Marshall',   memberType: 'Congregation', phone: '07700200023', email: 'stanley.m@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { name: 'Gladys Warren',      memberType: 'Congregation', phone: '07700200024', email: 'gladys.w@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Roy Spencer',        memberType: 'Congregation', phone: '07700200025', email: 'roy.s@church.org',        departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Irene Tucker',       memberType: 'Congregation', phone: '07700200026', email: 'irene.t@church.org',      departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Clifford Bell',      memberType: 'Congregation', phone: '07700200027', email: 'clifford.b@church.org',   departments: [], status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { name: 'Mildred Lane',       memberType: 'Congregation', phone: '07700200028', email: 'mildred.l@church.org',    departments: [], status: 'Inactive', lastAttendance: '2026-02-10', category: 'normal' },
    { name: 'Chester Boyd',       memberType: 'Congregation', phone: '07700200029', email: 'chester.b@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Lillian Fox',        memberType: 'Congregation', phone: '07700200030', email: 'lillian.f@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'university' },
    { name: 'Norman Hicks',       memberType: 'Congregation', phone: '07700200031', email: 'norman.h@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Edna Hopkins',       memberType: 'Congregation', phone: '07700200032', email: 'edna.h@church.org',       departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Cecil Chambers',     memberType: 'Congregation', phone: '07700200033', email: 'cecil.c@church.org',      departments: [], status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { name: 'Pearl Garrett',      memberType: 'Congregation', phone: '07700200034', email: 'pearl.g@church.org',      departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Vernon Page',        memberType: 'Congregation', phone: '07700200035', email: 'vernon.p@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Hazel Newman',       memberType: 'Congregation', phone: '07700200036', email: 'hazel.n@church.org',      departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'university' },
    { name: 'Milton Sharp',       memberType: 'Congregation', phone: '07700200037', email: 'milton.s@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { name: 'Vera Barton',        memberType: 'Congregation', phone: '07700200038', email: 'vera.b@church.org',       departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Clarence Sutton',    memberType: 'Congregation', phone: '07700200039', email: 'clarence.s@church.org',   departments: [], status: 'Inactive', lastAttendance: '2026-01-25', category: 'normal' },
    { name: 'Bernice Norton',     memberType: 'Congregation', phone: '07700200040', email: 'bernice.n@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Edgar Thornton',     memberType: 'Congregation', phone: '07700200041', email: 'edgar.t@church.org',      departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Lucille Marsh',      memberType: 'Congregation', phone: '07700200042', email: 'lucille.m@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Herbert Dawson',     memberType: 'Congregation', phone: '07700200043', email: 'herbert.d@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { name: 'Thelma Frost',       memberType: 'Congregation', phone: '07700200044', email: 'thelma.f@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'university' },
    { name: 'Russell Copeland',   memberType: 'Congregation', phone: '07700200045', email: 'russell.c@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Agnes Norwood',      memberType: 'Congregation', phone: '07700200046', email: 'agnes.n@church.org',      departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Harvey Carpenter',   memberType: 'Congregation', phone: '07700200047', email: 'harvey.c@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { name: 'Pauline Daniels',    memberType: 'Congregation', phone: '07700200048', email: 'pauline.d@church.org',    departments: [], status: 'Inactive', lastAttendance: '2026-02-05', category: 'normal' },
    { name: 'Bernard Hanson',     memberType: 'Congregation', phone: '07700200049', email: 'bernard.h@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Josephine Watkins',  memberType: 'Congregation', phone: '07700200050', email: 'josephine.w@church.org',  departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Gordon Shelton',     memberType: 'Congregation', phone: '07700200051', email: 'gordon.s@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'university' },
    { name: 'Lorraine Haynes',    memberType: 'Congregation', phone: '07700200052', email: 'lorraine.h@church.org',   departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Eugene Pratt',       memberType: 'Congregation', phone: '07700200053', email: 'eugene.p@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { name: 'Marion Drake',       memberType: 'Congregation', phone: '07700200054', email: 'marion.d@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Edwin Holland',      memberType: 'Congregation', phone: '07700200055', email: 'edwin.h@church.org',      departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Doris Keller',       memberType: 'Congregation', phone: '07700200056', email: 'doris.k@church.org',      departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Wilbur Hammond',     memberType: 'Congregation', phone: '07700200057', email: 'wilbur.h@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { name: 'Ethel Howell',       memberType: 'Congregation', phone: '07700200058', email: 'ethel.h@church.org',      departments: [], status: 'Inactive', lastAttendance: '2026-01-15', category: 'normal' },
    { name: 'Calvin Dunn',        memberType: 'Congregation', phone: '07700200059', email: 'calvin.d@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Alma Benson',        memberType: 'Congregation', phone: '07700200060', email: 'alma.b@church.org',       departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'university' },
    { name: 'Lester Graves',      memberType: 'Congregation', phone: '07700200061', email: 'lester.g@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Viola Summers',      memberType: 'Congregation', phone: '07700200062', email: 'viola.s@church.org',      departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Donald Harmon',      memberType: 'Congregation', phone: '07700200063', email: 'donald.h@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { name: 'Estelle Brewer',     memberType: 'Congregation', phone: '07700200064', email: 'estelle.b@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Glen Stafford',      memberType: 'Congregation', phone: '07700200065', email: 'glen.s@church.org',       departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Nellie Barker',      memberType: 'Congregation', phone: '07700200066', email: 'nellie.b@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'university' },
    { name: 'Warren Gibbs',       memberType: 'Congregation', phone: '07700200067', email: 'warren.g@church.org',     departments: [], status: 'Inactive', lastAttendance: '2026-02-28', category: 'normal' },
    { name: 'Beatrice Lowe',      memberType: 'Congregation', phone: '07700200068', email: 'beatrice.l@church.org',   departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Clifton Church',     memberType: 'Congregation', phone: '07700200069', email: 'clifton.c@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Loretta Rodgers',    memberType: 'Congregation', phone: '07700200070', email: 'loretta.r@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { name: 'Emmett Dalton',      memberType: 'Congregation', phone: '07700200071', email: 'emmett.d@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Sylvia Hampton',     memberType: 'Congregation', phone: '07700200072', email: 'sylvia.h@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Willard Cross',      memberType: 'Congregation', phone: '07700200073', email: 'willard.c@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'university' },
    { name: 'Nora Duffy',         memberType: 'Congregation', phone: '07700200074', email: 'nora.d@church.org',       departments: [], status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { name: 'Randall Whitfield',  memberType: 'Congregation', phone: '07700200075', email: 'randall.w@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Elsie Conrad',       memberType: 'Congregation', phone: '07700200076', email: 'elsie.c@church.org',      departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Gilbert Owens',      memberType: 'Congregation', phone: '07700200077', email: 'gilbert.o@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Vivian Ramsey',      memberType: 'Congregation', phone: '07700200078', email: 'vivian.r@church.org',     departments: [], status: 'Inactive', lastAttendance: '2026-01-30', category: 'normal' },
    { name: 'Lloyd Whitmore',     memberType: 'Congregation', phone: '07700200079', email: 'lloyd.w@church.org',      departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Audrey Preston',     memberType: 'Congregation', phone: '07700200080', email: 'audrey.p@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Horace Kemp',        memberType: 'Congregation', phone: '07700200081', email: 'horace.k@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'university' },
    { name: 'Geneva North',       memberType: 'Congregation', phone: '07700200082', email: 'geneva.n@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { name: 'Sherman Yates',      memberType: 'Congregation', phone: '07700200083', email: 'sherman.y@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Stella Manning',     memberType: 'Congregation', phone: '07700200084', email: 'stella.m@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Alvin Crawford',     memberType: 'Congregation', phone: '07700200085', email: 'alvin.c@church.org',      departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Clara Goodwin',      memberType: 'Congregation', phone: '07700200086', email: 'clara.g@church.org',      departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Felix Thornton',     memberType: 'Congregation', phone: '07700200087', email: 'felix.t@church.org',      departments: [], status: 'Active',   lastAttendance: '2026-03-30', category: 'university' },
    { name: 'Constance Payne',    memberType: 'Congregation', phone: '07700200088', email: 'constance.p@church.org',  departments: [], status: 'Inactive', lastAttendance: '2026-02-18', category: 'normal' },
    { name: 'Roland Marsh',       memberType: 'Congregation', phone: '07700200089', email: 'roland.m@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Frances Greer',      memberType: 'Congregation', phone: '07700200090', email: 'frances.g@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Winston Blake',      memberType: 'Congregation', phone: '07700200091', email: 'winston.b@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Myrtle Harrington',  memberType: 'Congregation', phone: '07700200092', email: 'myrtle.h@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Garrett Osborne',    memberType: 'Congregation', phone: '07700200093', email: 'garrett.o@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { name: 'Blanche Mercer',     memberType: 'Congregation', phone: '07700200094', email: 'blanche.m@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'university' },
    { name: 'Edgar Whitley',      memberType: 'Congregation', phone: '07700200095', email: 'edgar.w@church.org',      departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Naomi Floyd',        memberType: 'Congregation', phone: '07700200096', email: 'naomi.f@church.org',      departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
    { name: 'Curtis Ingram',      memberType: 'Congregation', phone: '07700200097', email: 'curtis.i@church.org',     departments: [], status: 'Active',   lastAttendance: '2026-03-30', category: 'normal' },
    { name: 'Adelaide Quinn',     memberType: 'Congregation', phone: '07700200098', email: 'adelaide.q@church.org',   departments: [], status: 'Active',   lastAttendance: '2026-04-06', category: 'normal' },
    { name: 'Benedict Sawyer',    memberType: 'Congregation', phone: '07700200099', email: 'benedict.s@church.org',   departments: [], status: 'Inactive', lastAttendance: '2026-01-20', category: 'normal' },
    { name: 'Harriet Lamb',       memberType: 'Congregation', phone: '07700200100', email: 'harriet.l@church.org',    departments: [], status: 'Active',   lastAttendance: '2026-04-13', category: 'normal' },
]

// Department leadership assignments (lead name, sublead name)
const DEPT_LEADERS = {
    'Music Ministry':        { lead: 'Jane Cooper',      sublead: 'Jerome Bell' },
    'Media':                 { lead: 'Marvin McKinney',  sublead: 'Andrew Parker' },
    'Live Visuals':          { lead: 'Floyd Miles',      sublead: 'Grace Edwards' },
    'Hospitality':           { lead: 'Sarah Johnson',    sublead: 'Michael Brown' },
    'Admin':                 { lead: 'Priya Patel',      sublead: 'Christopher White' },
    'Service Coordination':  { lead: 'Amanda Liu',       sublead: 'Benjamin Torres' },
    'Sound':                 { lead: 'Jacob Jones',      sublead: 'David Porter' },
    'Sanctuary':             { lead: 'Lucy Stewart',     sublead: 'David Kim' },
    'Set Up':                { lead: 'Nathan Brooks',    sublead: 'Rachel Green' },
    'Evangelism':            { lead: 'Kristin Watson',   sublead: 'Jonathan Peters' },
    'K-Dancers':             { lead: 'Bethany Cooper',   sublead: 'Tamara Reyes' },
    'K-Drama':               { lead: 'Joshua Martin',    sublead: 'Esther Howard' },
    'Lights':                { lead: 'Richard Cole',     sublead: 'Hannah Warren' },
    'Ushers':                { lead: 'Ronald Richards',  sublead: 'Michael Turner' },
    'New Believers':         { lead: 'Sarah Thompson',   sublead: 'Samuel Adams' },
    'Follow Up':             { lead: 'Rebecca Phillips', sublead: 'Emmanuel Grant' },
}

async function seed() {
    await connectDB()

    console.log('Clearing existing data...')
    await Member.deleteMany({})
    await DepartmentRole.deleteMany({})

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

    console.log('Done!')
    await mongoose.disconnect()
    process.exit(0)
}

seed().catch(err => {
    console.error('Seed failed:', err)
    process.exit(1)
})
