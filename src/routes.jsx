import StatsCards from './Components/MainPage/StatsCards'
import MembersTable from './Components/MainPage/MembersTable'
import AllMembersPage from './Components/MainPage/AllMembersPage'
import DepartmentsPage from './Components/Departments/DepartmentsPage'
import AttendancePage from './Components/Attendance/AttendancePage'
import NewBelieversView from './Components/Views/NewBelieversView'
import FormIntegrationsPage from './Components/Views/FormIntegrationsPage'
import MessagesPage from './Components/Views/MessagesPage'
import SystemLogsPage from './Components/Views/SystemLogsPage'
import MyDepartmentPage from './Components/Views/MyDepartmentPage'
import PersonalSoulTracker from './Components/Views/PersonalSoulTracker'
import ConcernsPanel from './Components/Views/ConcernsPanel'
import LandingPage from './LandingPage'
import LoginPage from './Components/Login/Login'

function DashboardPage() {
    return (
        <>
            <StatsCards />
            <MembersTable />
        </>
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
    { path: '/attendance', label: 'Attendance', element: <AttendancePage /> },
    { path: '/messages', label: 'Messages', element: <MessagesPage /> },
    { path: '/system-logs', label: 'System Logs', element: <SystemLogsPage /> },
    { path: '/form-integrations', label: 'Form Integrations', element: <FormIntegrationsPage /> },
    { path: '/my-department', label: 'My Department', element: <MyDepartmentPage /> },
    { path: '/my-souls', label: 'My Souls', element: <NewBelieversView /> },
    { path: '/soul-tracker', label: 'Personal Soul Tracker', element: <PersonalSoulTracker /> },
    { path: '/congregation', label: 'Congregation', element: <AllMembersPage readOnly /> },
    { path: '/concerns', label: 'Concerns', element: <ConcernsPanel /> },
]
