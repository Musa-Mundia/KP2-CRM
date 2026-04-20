import { useNavigate } from 'react-router-dom'
import { useMembers } from '../../data/useMembers'
import { useMessages } from '../../data/useMessages'
import { useUser } from '../../data/useUser'

const statCardButtonClass = 'flex items-center gap-4 rounded-xl bg-white p-5 shadow-sm transition-all hover:scale-105 hover:shadow-md border border-gray-200 text-left w-full group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2'
const statCardHintClass = 'text-xs text-blue-500 opacity-0 transition-opacity mt-0.5 group-hover:opacity-100 group-focus-visible:opacity-100'

function StatsCards() {
    const navigate = useNavigate()
    const { members, absentMembers } = useMembers()
    const { messages, resolveMessage, resolvedMemberIds } = useMessages()
    const { user } = useUser()

    const totalMembers = members.length
    const activeThisWeek = members.filter(m => m.status === 'Active').length
    const unresolvedAbsent = absentMembers.filter(m => !resolvedMemberIds.has(m.id))

    function handleResolve(memberId) {
        const msg = messages.find(m => m.memberId === memberId && m.status === 'pending' && m.type === 'attendance_alert')
        if (msg) resolveMessage(msg.id, user?.name ?? 'Admin')
    }

    const stats = [
        {
            label: 'Total Members',
            value: totalMembers,
            iconBg: 'bg-blue-50',
            accent: 'text-blue-600',
            hint: 'View all members',
            onClick: () => navigate('/all-members'),
        },
        {
            label: 'Active This Week',
            value: activeThisWeek,
            iconBg: 'bg-green-50',
            accent: 'text-green-600',
            hint: 'View active members',
            onClick: () => navigate('/members?statusFilter=Active'),
        },
        {
            label: 'Absent 2+ Weeks',
            value: absentMembers.length,
            iconBg: absentMembers.length > 0 ? 'bg-red-50' : 'bg-gray-50',
            accent: absentMembers.length > 0 ? 'text-red-500' : 'text-gray-600',
            hint: 'View absent members',
            onClick: () => navigate('/all-members?attendanceFilter=absent2Weeks'),
        },
    ]

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {stats.map((s) => (
                    <button
                        key={s.label}
                        onClick={s.onClick}
                        className={statCardButtonClass}
                    >
                        <div className={`flex h-12 w-12 items-center justify-center rounded-full text-xl ${s.iconBg} flex-shrink-0`}>
                            <span className={`text-lg font-bold ${s.accent}`}>{s.value}</span>
                        </div>
                        <div className="min-w-0">
                            <p className="text-xs text-gray-600">{s.label}</p>
                            <p className="text-2xl font-bold text-gray-800">{s.value}</p>
                            <p className={statCardHintClass}>{s.hint} →</p>
                        </div>
                    </button>
                ))}
            </div>

            {/* Attendance alert banner */}
            {unresolvedAbsent.length > 0 && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-6 py-4">
                    <h4 className="text-sm font-semibold text-red-700 mb-2">
                        Attendance Alert — {unresolvedAbsent.length} member{unresolvedAbsent.length !== 1 ? 's' : ''} absent for 2+ weeks
                    </h4>
                    <div className="flex flex-wrap gap-2">
                        {unresolvedAbsent.slice(0, 5).map(m => (
                            <span key={m.id} className="inline-flex items-center gap-1.5 rounded-full bg-white border border-red-200 px-3 py-1 text-xs text-red-600 font-medium">
                                {m.name}
                                <span className="text-red-400">
                                    (last: {m.lastAttendance || 'unknown'})
                                </span>
                                <button
                                    onClick={() => handleResolve(m.id)}
                                    className="ml-1 rounded-full bg-green-100 hover:bg-green-200 text-green-700 px-1.5 py-0.5 text-[10px] font-bold transition-colors"
                                    title="Mark as resolved"
                                >
                                    ✓
                                </button>
                            </span>
                        ))}
                        {unresolvedAbsent.length > 5 && (
                            <span className="inline-flex items-center rounded-full bg-red-100 border border-red-200 px-3 py-1 text-xs text-red-600 font-medium">
                                +{unresolvedAbsent.length - 5} more
                            </span>
                        )}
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

export default StatsCards
