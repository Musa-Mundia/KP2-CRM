import { useParams, useNavigate } from 'react-router-dom'
import StatsCards from './Components/MainPage/StatsCards'
import MembersTable from './Components/MainPage/MembersTable'
import AllMembersPage from './Components/MainPage/AllMembersPage'
import MemberDetailPage from './Components/Views/MemberDetailPage'
import DepartmentsPage from './Components/Departments/DepartmentsPage'
import AttendancePage from './Components/Attendance/AttendancePage'
import MemberAttendanceModal from './Components/Attendance/MemberAttendanceModal'
import NewBelieversView from './Components/Views/NewBelieversView'
import SoulDetailsPage from './Components/Views/SoulDetailsPage'
import FormIntegrationsPage from './Components/Views/FormIntegrationsPage'
import MessagesPage from './Components/Views/MessagesPage'
import SystemLogsPage from './Components/Views/SystemLogsPage'
import MyDepartmentPage from './Components/Views/MyDepartmentPage'
import PersonalSoulTracker from './Components/Views/PersonalSoulTracker'
import ConcernsPage from './Components/Views/ConcernsPage'
import LandingPage from './LandingPage'
import LoginPage from './Components/Login/Login'
import { useMembers } from './data/useMembers'

function DashboardPage() {
    return (
        <>
            <StatsCards />
            <MembersTable />
        </>
    )
}

function MemberDetailRoute({ readOnly = false }) {
    const { id } = useParams()
    const navigate = useNavigate()
    const { members } = useMembers()
    const member = members.find(m => m.id === id)

    if (!member) {
        return (
            <div className="flex items-center justify-center py-24">
                <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200 text-center">
                    <p className="text-gray-500 mb-4">Member not found</p>
                    <button onClick={() => navigate(-1)} className="text-blue-600 hover:underline text-sm">Go back</button>
                </div>
            </div>
        )
    }

    return (
        <MemberDetailPage
            member={member}
            onBack={() => navigate(-1)}
            onMemberUpdated={() => navigate(-1)}
            readOnly={readOnly}
        />
    )
}

/**
 * Each entry maps a URL path to a component and the nav label it corresponds to.
 * The `label` field is used for role-based filtering — only routes whose label
 * appears in the user's navItems will be mounted.
 */
export const publicRoutes = [
    { path: '/', element: <LandingPage /> },
    { path: '/login', element: <LoginPage /> },
]

export const routes = [
    { path: '/dashboard', label: 'Dashboard', element: <DashboardPage /> },
    { path: '/departments', label: 'Departments', element: <DepartmentsPage /> },
    { path: '/members', label: 'Members', element: <MembersTable /> },
    { path: '/all-members', label: 'All Members', element: <AllMembersPage /> },
    { path: '/all-members/:id', label: 'All Members', element: <MemberDetailRoute /> },
    { path: '/attendance', label: 'Attendance', element: <AttendancePage /> },
    { path: '/attendance/member/:id', label: 'Attendance', element: <MemberAttendanceModal /> },
    { path: '/messages', label: 'Messages', element: <MessagesPage /> },
    { path: '/system-logs', label: 'System Logs', element: <SystemLogsPage /> },
    { path: '/form-integrations', label: 'Form Integrations', element: <FormIntegrationsPage /> },
    { path: '/my-department', label: 'My Department', element: <MyDepartmentPage /> },
    { path: '/my-souls', label: 'My Souls', element: <NewBelieversView /> },
    { path: '/souls/:id', label: 'My Souls', element: <SoulDetailsPage /> },
    { path: '/soul-tracker', label: 'Personal Soul Tracker', element: <PersonalSoulTracker /> },
    { path: '/congregation', label: 'Congregation', element: <AllMembersPage readOnly /> },
    { path: '/congregation/:id', label: 'Congregation', element: <MemberDetailRoute readOnly /> },
    { path: '/concerns', label: 'Concerns', element: <ConcernsPage /> },
]
