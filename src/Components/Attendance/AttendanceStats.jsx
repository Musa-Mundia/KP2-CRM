const statCardButtonClass = 'flex items-center gap-4 rounded-xl bg-white p-5 shadow-sm transition-all hover:scale-105 hover:shadow-md border border-gray-200 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2'
const statCardHintClass = 'mt-0.5 text-xs text-blue-500 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100'

function AttendanceStats({ presentCount, absentCount, totalMembers, absentStreakCount, onNavigate }) {
    const rate = totalMembers > 0 ? Math.round((presentCount / totalMembers) * 100) : 0

    const stats = [
        {
            label: 'Total Present',
            value: presentCount,
            iconBg: 'bg-green-50',
            accent: 'text-green-600',
            hint: 'Open present members',
            onClick: () => onNavigate?.({ activeTab: 'log', memberFilter: 'present' }),
        },
        {
            label: 'Total Absent',
            value: absentCount,
            iconBg: 'bg-red-50',
            accent: 'text-red-500',
            hint: 'Open absent members',
            onClick: () => onNavigate?.({ activeTab: 'log', memberFilter: 'absent' }),
        },
        {
            label: 'Attendance Rate',
            value: `${rate}%`,
            iconBg: 'bg-blue-50',
            accent: 'text-blue-600',
            hint: 'Open 6-week overview',
            onClick: () => onNavigate?.({ activeTab: 'overview' }),
        },
        {
            label: 'Absent 2+ Weeks',
            value: absentStreakCount,
            iconBg: absentStreakCount > 0 ? 'bg-red-50' : 'bg-gray-50',
            accent: absentStreakCount > 0 ? 'text-red-500' : 'text-gray-600',
            hint: 'Open follow-up list',
            onClick: () => onNavigate?.({ activeTab: 'log', memberFilter: 'absentStreak' }),
        },
    ]

    return (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {stats.map(s => (
                <button
                    key={s.label}
                    onClick={s.onClick}
                    className={statCardButtonClass}
                >
                    <div className={`flex h-12 w-12 items-center justify-center rounded-full text-xl ${s.iconBg}`}>
                        <span className={`text-lg font-bold ${s.accent}`}>{s.value}</span>
                    </div>
                    <div>
                        <p className="text-xs text-gray-600">{s.label}</p>
                        <p className="text-2xl font-bold text-gray-800">{s.value}</p>
                        <p className={statCardHintClass}>{s.hint} →</p>
                    </div>
                </button>
            ))}
        </div>
    )
}

export default AttendanceStats
