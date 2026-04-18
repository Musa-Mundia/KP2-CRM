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
import MyDepartmentPage from '../Views/MyDepartmentPage'
import PersonalSoulTracker from '../Views/PersonalSoulTracker'
import { useUser } from '../../data/useUser'
import { useMessages } from '../../data/useMessages'
import { useMembers } from '../../data/useMembers'

function Dashboard({ user, onLogout }) {
    const { navItems, role, roleLabel } = useUser()
    const { unresolvedCount } = useMessages()
    const { loading, error } = useMembers()

    // Default to first nav item for the current role
    const [activePage, setActivePage] = useState(navItems[0]?.label ?? 'Dashboard')
    const [navigationRequest, setNavigationRequest] = useState(null)
    const [sidebarOpen, setSidebarOpen] = useState(false)

    const badgeCounts = unresolvedCount > 0 ? { Messages: unresolvedCount } : {}

    function handleNavigate(page, request = {}) {
        setActivePage(page)
        setNavigationRequest({
            page,
            token: `${page}-${Date.now()}`,
            ...request,
        })
        setSidebarOpen(false) // Close sidebar on mobile after navigation
    }

    return (
        <div className="min-h-screen bg-blue-50">
            <Sidebar
                activePage={activePage}
                onNavigate={handleNavigate}
                onLogout={onLogout}
                navItems={navItems}
                badgeCounts={badgeCounts}
                isOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
            />

            <div className="md:ml-64 p-4 md:p-6 space-y-6">
                <TopBar user={user} roleLabel={roleLabel} onMenuToggle={() => setSidebarOpen(true)} />

                {loading && (
                    <div className="flex items-center justify-center py-12">
                        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
                        <span className="ml-3 text-sm text-gray-500">Loading data...</span>
                    </div>
                )}

                {error && !loading && (
                    <div className="rounded-xl bg-amber-50 border border-amber-200 px-6 py-3">
                        <p className="text-sm text-amber-700">
                            Could not connect to server — using local data. <span className="text-xs text-amber-500">({error})</span>
                        </p>
                    </div>
                )}

                {!loading && (
                    <>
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
                {activePage === 'System Logs' && <MessagesPage />}
                {activePage === 'Form Integrations' && <FormIntegrationsPage />}

                {/* ── New Believers / Follow Up / Leader / Member pages ── */}
                {activePage === 'My Department' && <MyDepartmentPage />}
                {activePage === 'My Souls' && (
                    <NewBelieversView onNavigate={handleNavigate} />
                )}
                {activePage === 'Personal Soul Tracker' && <PersonalSoulTracker />}
                {activePage === 'Congregation' && (
                    <AllMembersPage
                        readOnly
                        navigationRequest={navigationRequest?.page === 'Congregation' ? navigationRequest : null}
                    />
                )}
                    </>
                )}
            </div>
        </div>
    )
}

export default Dashboard
