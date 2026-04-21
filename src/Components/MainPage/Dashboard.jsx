import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import TopBar from './TopBar'
import { useUser } from '../../data/useUser'
import { useMessages } from '../../data/useMessages'
import { useMembers } from '../../data/useMembers'
import { useConcerns } from '../../data/useConcerns'
import ConcernFab from '../Views/ConcernFab'
import { ROLES_THAT_CANNOT_RAISE } from '../../data/concernHelpers'

// add a loader function for the session

function Dashboard({ onLogout }) {
    const { user, navItems, roleLabel, role } = useUser()
    const { unresolvedCount } = useMessages()
    const { openConcernCount } = useConcerns()
    const { loading, error, refreshMembers } = useMembers()
    const location = useLocation()

    const [sidebarOpen, setSidebarOpen] = useState(false)
    const [errorDismissed, setErrorDismissed] = useState(false)

    const badgeCounts = {
        ...(unresolvedCount > 0 ? { Messages: unresolvedCount } : {}),
        ...(openConcernCount > 0 ? { Concerns: openConcernCount } : {}),
    }

    // Derive active page label from current path for sidebar highlighting
    const activePage = navItems.find(item => item.path === location.pathname)?.label
        ?? navItems[0]?.label ?? 'Dashboard'

    return (
        <div className="min-h-screen bg-blue-50">
            <Sidebar
                activePage={activePage}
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

                {error && !loading && !errorDismissed && (
                    <div className="rounded-xl bg-amber-50 border border-amber-200 px-6 py-3 flex items-center justify-between gap-4">
                        <p className="text-sm text-amber-700">
                            Could not connect to server — using local data. <span className="text-xs text-amber-500">({error})</span>
                        </p>
                        <div className="flex items-center gap-2 shrink-0">
                            <button
                                onClick={refreshMembers}
                                className="text-xs text-amber-600 hover:text-amber-800 font-medium border border-amber-300 rounded px-2 py-1 hover:bg-amber-100 transition-colors"
                            >
                                Retry
                            </button>
                            <button
                                onClick={() => setErrorDismissed(true)}
                                className="text-amber-500 hover:text-amber-700 text-lg leading-none"
                                aria-label="Dismiss"
                            >
                                ×
                            </button>
                        </div>
                    </div>
                )}

                {!loading && <Outlet />}
                {!ROLES_THAT_CANNOT_RAISE.includes(role) && <ConcernFab />}
            </div>
        </div>
    )
}

export default Dashboard
