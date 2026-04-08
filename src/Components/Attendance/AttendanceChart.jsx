import { useMemo } from 'react'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from 'recharts'
import { SERVICE_DAYS } from '../../data/constants'
import { fmt } from '../../data/attendanceHelpers'

function AttendanceChart({ members, records, weeks }) {
    const chartData = useMemo(() => {
        return weeks.map(w => {
            const wKey = fmt(w)
            const label = w.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
            const total = members.length

            const wedPresent = total > 0
                ? Math.round((records.filter(r => r.weekOf === wKey && r.day === 'Wednesday' && r.present).length / total) * 100)
                : 0
            const sunPresent = total > 0
                ? Math.round((records.filter(r => r.weekOf === wKey && r.day === 'Sunday' && r.present).length / total) * 100)
                : 0

            return { week: label, Wednesday: wedPresent, Sunday: sunPresent }
        })
    }, [members, records, weeks])

    return (
        <div className="rounded-xl bg-white shadow-sm p-6 border border-gray-200">
            <h3 className="text-base font-semibold text-gray-800 mb-4">Attendance Rate by Week</h3>
            <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData} barGap={4}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="week" tick={{ fontSize: 12, fill: '#6b7280' }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#6b7280' }} tickFormatter={v => `${v}%`} />
                    <Tooltip
                        formatter={(value) => `${value}%`}
                        contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '13px' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '13px' }} />
                    <Bar dataKey="Wednesday" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Sunday" fill="#2563eb" radius={[4, 4, 0, 0]} />
                </BarChart>
            </ResponsiveContainer>
        </div>
    )
}

export default AttendanceChart
