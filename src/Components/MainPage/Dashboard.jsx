import { useState } from 'react'
import Sidebar from './Sidebar'
import TopBar from './TopBar'
import StatsCards from './StatsCards'
import MembersTable from './MembersTable'
import AllMembersPage from './AllMembersPage'
import DepartmentsPage from '../Departments/DepartmentsPage'
import AttendancePage from '../Attendance/AttendancePage'
import NewBelieversView from '../Views/NewBelieversView'
import FormIntegrationsPage from '../Views/FormIntegrationsPage'
import MessagesPage from '../Views/MessagesPage'
import { useUser } from '../../data/useUser'
import { useMessages } from '../../data/useMessages'

function Dashboard({ user, onLogout }) {
    const { navItems, role, roleLabel } = useUser()
    const { unresolvedCount } = useMessages()

    // Default to first nav item for the current role
    const [activePage, setActivePage] = useState(navItems[0]?.label ?? 'Dashboard')
    const [navigationRequest, setNavigationRequest] = useState(null)

    const badgeCounts = unresolvedCount > 0 ? { Messages: unresolvedCount } : {}

    function handleNavigate(page, request = {}) {
        setActivePage(page)
        setNavigationRequest({
            page,
            token: `${page}-${Date.now()}`,
            ...request,
        })
    }

    return (
        <div className="flex min-h-screen bg-blue-50">
            <Sidebar
                activePage={activePage}
                onNavigate={handleNavigate}
                onLogout={onLogout}
                navItems={navItems}
                badgeCounts={badgeCounts}
            />

            <div className="flex-1 p-6 space-y-6">
                <TopBar user={user} roleLabel={roleLabel} />

                {/* ── Admin pages ── */}
                {activePage === 'Dashboard' && (
                    <>
                        <StatsCards onNavigate={handleNavigate} />
                        <MembersTable />
                    </>
                )}
                {activePage === 'Departments' && <DepartmentsPage />}
                {activePage === 'Members' && (
                    <MembersTable
                        navigationRequest={navigationRequest?.page === 'Members' ? navigationRequest : null}
                    />
                )}
                {activePage === 'All Members' && (
                    <AllMembersPage
                        navigationRequest={navigationRequest?.page === 'All Members' ? navigationRequest : null}
                    />
                )}
                {activePage === 'Attendance' && (
                    <AttendancePage
                        navigationRequest={navigationRequest?.page === 'Attendance' ? navigationRequest : null}
                        onNavigate={handleNavigate}
                    />
                )}
                {activePage === 'Messages' && <MessagesPage />}
                {activePage === 'Form Integrations' && <FormIntegrationsPage />}

                {/* ── New Believers / Follow Up pages ── */}
                {activePage === 'My Souls' && (
                    <NewBelieversView
                        user={user}
                        onNavigate={handleNavigate}
                    />
                )}
                {activePage === 'Congregation' && (
                    <AllMembersPage
                        readOnly
                        navigationRequest={navigationRequest?.page === 'Congregation' ? navigationRequest : null}
                    />
                )}
            </div>
        </div>
    )
}

export default Dashboard
