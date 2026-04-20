import { useState, useMemo, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useMembers } from '../../data/useMembers'
import { useMessages } from '../../data/useMessages'
import { useUser } from '../../data/useUser'
import { getRecentWeeks, fmt } from '../../data/attendanceHelpers'
import AttendanceStats from './AttendanceStats'
import AttendanceTable from './AttendanceTable'
import AttendanceOverview from './AttendanceOverview'
import RegisterView from './RegisterView'

const TABS = [
    { key: 'log', label: 'Attendance Log' },
    { key: 'overview', label: '6-Week Overview' },
    { key: 'registers', label: 'Registers' },
]

function AttendancePage() {
    const [searchParams] = useSearchParams()
    const navigate = useNavigate()
    const { members, attendanceRecords, absentStreak } = useMembers()
    const { messages, resolveMessage, resolvedMemberIds } = useMessages()
    const { user, role, department, permissions } = useUser()

    const weeks = useMemo(() => getRecentWeeks(6), [])
    const [selectedWeek, setSelectedWeek] = useState(fmt(weeks[weeks.length - 1]))
    const [selectedDay, setSelectedDay] = useState('Sunday')
    const [activeTab, setActiveTab] = useState(searchParams.get('activeTab') ?? 'log')
    const [memberFilter, setMemberFilter] = useState(searchParams.get('memberFilter') ?? 'all')

    useEffect(() => {
        const tab = searchParams.get('activeTab')
        const filter = searchParams.get('memberFilter')
        if (tab) setActiveTab(tab)
        if (filter) setMemberFilter(filter)
    }, [searchParams])

    // Stats for the selected week/day
    const weekRecords = useMemo(
        () => attendanceRecords.filter(r => r.weekOf === selectedWeek && r.day === selectedDay),
        [attendanceRecords, selectedWeek, selectedDay]
    )
    const presentCount = weekRecords.filter(r => r.present).length
    const absentCount = members.length - presentCount
    const hasMemberFilter = memberFilter !== 'all'

    function clearAttendanceFilter() {
        setMemberFilter('all')
    }

    const unresolvedStreak = useMemo(() => {
        const base = absentStreak.filter(m => !resolvedMemberIds.has(m.id))
        if (!permissions?.canViewAttendanceAlerts) return []
        if (permissions.canViewAttendanceAlerts === 'department' && department) {
            return base.filter(m => m.departments?.includes(department))
        }
        return base
    }, [absentStreak, resolvedMemberIds, permissions, department])

    function handleResolveAlert(memberId) {
        const msg = messages.find(m => m.memberId === memberId && m.status === 'pending' && m.type === 'attendance_alert')
        if (msg) resolveMessage(msg.id, user?.name ?? 'Admin')
    }

    return (
        <div className="space-y-6">
            {/* Page header */}
            <div>
                <h2 className="text-2xl font-semibold text-blue-900">Attendance Log</h2>
                <p className="text-sm text-gray-500 mt-0.5">
                    Record and track weekly attendance for Wednesday and Sunday services
                </p>
            </div>

            {/* Stat cards */}
            <AttendanceStats
                presentCount={presentCount}
                absentCount={absentCount}
                totalMembers={members.length}
                absentStreakCount={absentStreak.length}
                onNavigate={(request) => {
                    setActiveTab(request.activeTab ?? 'log')
                    setMemberFilter(request.memberFilter ?? 'all')
                }}
            />

            {/* Tab bar */}
            <div className="flex flex-wrap items-center gap-2">
                {TABS.map(tab => (
                    <button
                        key={tab.key}
                        onClick={() => setActiveTab(tab.key)}
                        className={`rounded-full px-4 py-1.5 text-sm font-medium border transition-colors
                            ${activeTab === tab.key
                                ? 'bg-blue-600 text-white border-blue-600'
                                : 'bg-white text-gray-600 border-gray-200 hover:border-blue-400'
                            }`}
                    >
                        {tab.label}
                    </button>
                ))}
                {activeTab === 'log' && hasMemberFilter && (
                    <button
                        onClick={clearAttendanceFilter}
                        className="ml-auto rounded-full border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100"
                    >
                        Clear filter
                    </button>
                )}
            </div>

            {/* Tab content */}
            {activeTab === 'log' && (
                <AttendanceTable
                    selectedWeek={selectedWeek}
                    setSelectedWeek={setSelectedWeek}
                    selectedDay={selectedDay}
                    setSelectedDay={setSelectedDay}
                    memberFilter={memberFilter}
                />
            )}

            {activeTab === 'overview' && (
                <AttendanceOverview
                    members={members}
                    records={attendanceRecords}
                    weeks={weeks}
                />
            )}

            {activeTab === 'registers' && (
                <RegisterView />
            )}

            {/* Absent streak alert */}
            {unresolvedStreak.length > 0 && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-6 py-4">
                    <h4 className="text-sm font-semibold text-red-700 mb-2">
                        Notification Alert — {unresolvedStreak.length} member{unresolvedStreak.length !== 1 ? 's' : ''} absent
                        for 2+ consecutive weeks (both services)
                    </h4>
                    <p className="text-xs text-red-500 mb-3">
                        These members should be flagged for follow-up.
                    </p>
                    <div className="flex flex-wrap gap-2">
                        {unresolvedStreak.map(m => (
                            <span key={m.id} className="inline-flex items-center gap-1.5 rounded-full bg-white border border-red-200 px-3 py-1 text-xs text-red-600 font-medium">
                                {m.name}
                                <button
                                    onClick={() => handleResolveAlert(m.id)}
                                    className="ml-1 rounded-full bg-green-100 hover:bg-green-200 text-green-700 px-1.5 py-0.5 text-[10px] font-bold transition-colors"
                                    title="Mark as resolved"
                                >
                                    ✓
                                </button>
                            </span>
                        ))}
                    </div>
                    <button
                        onClick={() => navigate('/messages')}
                        className="mt-3 text-xs font-medium text-red-600 hover:text-red-800 hover:underline transition-colors"
                    >
                        View all in Messages →
                    </button>
                </div>
            )}
        </div>
    )
}

export default AttendancePage
