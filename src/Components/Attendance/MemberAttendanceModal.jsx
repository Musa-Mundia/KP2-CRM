import { useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { SERVICE_DAYS, MEMBER_CATEGORIES, CATEGORY_STYLES } from '../../data/constants'
import { fmt, getRecentWeeks } from '../../data/attendanceHelpers'
import { useMembers } from '../../data/useMembers'

function MemberAttendanceModal() {
    const { id } = useParams()
    const navigate = useNavigate()
    const { members, attendanceRecords } = useMembers()
    const weeks = useMemo(() => getRecentWeeks(6), [])

    const member = members.find(m => m.id === id)

    const category = MEMBER_CATEGORIES.find(c => c.value === member?.category) || MEMBER_CATEGORIES[0]
    const styles = CATEGORY_STYLES[category.color]

    const chartData = useMemo(() => {
        if (!member) return []
        return weeks.map(w => {
            const wKey = fmt(w)
            const label = w.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
            const wed = attendanceRecords.find(r => r.memberId === member.id && r.weekOf === wKey && r.day === 'Wednesday')
            const sun = attendanceRecords.find(r => r.memberId === member.id && r.weekOf === wKey && r.day === 'Sunday')
            return { week: label, Wednesday: wed?.present ? 1 : 0, Sunday: sun?.present ? 1 : 0 }
        })
    }, [member, attendanceRecords, weeks])

    const totalSessions = weeks.length * SERVICE_DAYS.length
    const attended = useMemo(() => {
        if (!member) return 0
        let count = 0
        for (const w of weeks) {
            const wKey = fmt(w)
            for (const day of SERVICE_DAYS) {
                const rec = attendanceRecords.find(r => r.memberId === member.id && r.weekOf === wKey && r.day === day)
                if (rec?.present) count++
            }
        }
        return count
    }, [member, attendanceRecords, weeks])

    const rate = totalSessions > 0 ? Math.round((attended / totalSessions) * 100) : 0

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
        <div className="space-y-6">
            <div className="rounded-xl bg-white shadow-sm border border-gray-200 overflow-hidden">
                {/* Header */}
                <div className="border-b border-gray-200 px-6 py-4">
                    <button
                        onClick={() => navigate(-1)}
                        className="mb-2 flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 font-medium"
                    >
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                        </svg>
                        Back
                    </button>
                    <div className="flex items-center gap-3">
                        <h2 className="text-xl font-semibold text-blue-900">{member.name}</h2>
                        <span className={`inline-block rounded-full px-3 py-1 text-xs font-medium border ${styles.badge}`}>
                            {category.label}
                        </span>
                    </div>
                    <p className="text-sm text-gray-500 mt-0.5">Attendance over the last 6 weeks</p>
                </div>

                {/* Chart */}
                <div className="px-6 py-5">
                    <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={chartData} barGap={4}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                            <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#6b7280' }} />
                            <YAxis domain={[0, 1]} ticks={[0, 1]} tick={{ fontSize: 11, fill: '#6b7280' }} tickFormatter={v => v === 1 ? 'Yes' : 'No'} />
                            <Tooltip
                                formatter={(value, name) => [value === 1 ? 'Present' : 'Absent', name]}
                                contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '12px' }}
                            />
                            <Bar dataKey="Wednesday" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="Sunday" fill="#2563eb" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>

                    {/* Summary */}
                    <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-gray-100">
                        <div className="text-center">
                            <p className="text-2xl font-bold text-gray-800">{attended}</p>
                            <p className="text-xs text-gray-500">Sessions Attended</p>
                        </div>
                        <div className="text-center">
                            <p className="text-2xl font-bold text-gray-800">{totalSessions - attended}</p>
                            <p className="text-xs text-gray-500">Sessions Missed</p>
                        </div>
                        <div className="text-center">
                            <p className={`text-2xl font-bold ${rate >= 70 ? 'text-green-600' : rate >= 40 ? 'text-amber-600' : 'text-red-500'}`}>{rate}%</p>
                            <p className="text-xs text-gray-500">Attendance Rate</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default MemberAttendanceModal
