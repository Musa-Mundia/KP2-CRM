import { useState } from 'react'
import { MEMBER_CATEGORIES, CATEGORY_STYLES, SERVICE_DAYS } from '../../data/constants'
import { fmt, getRecentWeeks } from '../../data/attendanceHelpers'
import { useMembers } from '../../data/useMembers'
import AttendanceForm from './AttendanceForm'

function AttendanceTable({ selectedWeek, setSelectedWeek, selectedDay, setSelectedDay, memberFilter = 'all' }) {
    const { members, attendanceRecords, toggleAttendance, getAttendance, absentStreak } = useMembers()
    const [showForm, setShowForm] = useState(false)
    const [formCategory, setFormCategory] = useState('normal')
    const [collapsed, setCollapsed] = useState({})

    const weeks = getRecentWeeks(6)

    const weekRecords = attendanceRecords.filter(r => r.weekOf === selectedWeek && r.day === selectedDay)
    const presentCount = weekRecords.filter(r => r.present).length
    const absentStreakIds = new Set(absentStreak.map(m => m.id))

    function matchesMemberFilter(member) {
        if (memberFilter === 'present') return getAttendance(member.id, selectedWeek, selectedDay)
        if (memberFilter === 'absent') return !getAttendance(member.id, selectedWeek, selectedDay)
        if (memberFilter === 'absentStreak') return absentStreakIds.has(member.id)
        return true
    }

    const filterLabel = {
        all: null,
        present: `Showing members marked present for ${selectedDay}`,
        absent: `Showing members marked absent for ${selectedDay}`,
        absentStreak: 'Showing members absent for 2+ consecutive weeks',
    }[memberFilter]

    function toggleCollapse(catValue) {
        setCollapsed(prev => ({ ...prev, [catValue]: !prev[catValue] }))
    }

    function openFormForCategory(catValue) {
        setFormCategory(catValue)
        setShowForm(true)
    }

    return (
        <div className="space-y-4">
            {/* Week + Day selectors */}
            <div className="flex flex-wrap items-center gap-4">
                <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">Week of</label>
                    <select
                        value={selectedWeek}
                        onChange={e => setSelectedWeek(e.target.value)}
                        className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm text-gray-700 focus:outline-none focus:border-blue-500"
                    >
                        {weeks.map(w => (
                            <option key={fmt(w)} value={fmt(w)}>
                                {w.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="flex gap-2 items-end">
                    {SERVICE_DAYS.map(day => (
                        <button
                            key={day}
                            onClick={() => setSelectedDay(day)}
                            className={`rounded-full px-4 py-1.5 text-sm font-medium border transition-colors
                                ${selectedDay === day
                                    ? 'bg-blue-600 text-white border-blue-600'
                                    : 'bg-white text-gray-600 border-gray-200 hover:border-blue-400'
                                }`}
                        >
                            {day}
                        </button>
                    ))}
                </div>

                <div className="ml-auto text-sm text-gray-500">
                    <span className="font-semibold text-gray-800">{presentCount}</span> / {members.length} present
                </div>
            </div>

            {filterLabel && (
                <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-700">
                    {filterLabel}
                </div>
            )}

            {/* Category sections */}
            {MEMBER_CATEGORIES.map(cat => {
                const styles = CATEGORY_STYLES[cat.color]
                const catMembers = members.filter(m => m.category === cat.value && matchesMemberFilter(m))
                const isCollapsed = collapsed[cat.value]

                if (catMembers.length === 0 && !isCollapsed) {
                    return (
                        <div key={cat.value} className="rounded-xl bg-white shadow-sm overflow-hidden border border-gray-200">
                            <div className={`flex items-center justify-between px-6 py-3 ${styles.bg} border-b ${styles.border}`}>
                                <div className="flex items-center gap-2">
                                    <span className={`w-3 h-3 rounded-full ${styles.dot}`} />
                                    <h3 className={`text-sm font-semibold ${styles.text}`}>{cat.label}</h3>
                                    <span className="text-xs text-gray-400">(0 members)</span>
                                </div>
                                <button
                                    onClick={() => openFormForCategory(cat.value)}
                                    className="text-xs font-medium text-blue-600 hover:text-blue-800 transition-colors"
                                >
                                    + Add Person
                                </button>
                            </div>
                            <div className="px-6 py-6 text-center text-sm text-gray-400">
                                No members in this category yet.
                            </div>
                        </div>
                    )
                }

                return (
                    <div key={cat.value} className="rounded-xl bg-white shadow-sm overflow-hidden border border-gray-200">
                        {/* Category header */}
                        <div className={`flex items-center justify-between px-6 py-3 ${styles.bg} border-b ${styles.border}`}>
                            <div className="flex items-center gap-2">
                                <button onClick={() => toggleCollapse(cat.value)} className="flex items-center gap-2">
                                    <span className={`text-xs ${styles.text} transition-transform ${isCollapsed ? '' : 'rotate-90'}`}>&#9654;</span>
                                    <span className={`w-3 h-3 rounded-full ${styles.dot}`} />
                                    <h3 className={`text-sm font-semibold ${styles.text}`}>{cat.label}</h3>
                                    <span className="text-xs text-gray-400">({catMembers.length})</span>
                                </button>
                            </div>
                            <button
                                onClick={() => openFormForCategory(cat.value)}
                                className="text-xs font-medium text-blue-600 hover:text-blue-800 transition-colors"
                            >
                                + Add Person
                            </button>
                        </div>

                        {/* Members table */}
                        {!isCollapsed && catMembers.length > 0 && (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="border-b border-gray-200 text-xs uppercase text-gray-400">
                                            <th className="px-6 py-3 font-medium">Member</th>
                                            <th className="px-6 py-3 font-medium text-center">Present</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {catMembers.map((m, idx) => {
                                            const present = getAttendance(m.id, selectedWeek, selectedDay)
                                            return (
                                                <tr
                                                    key={m.id}
                                                    onClick={() => toggleAttendance(m.id, selectedWeek, selectedDay)}
                                                    className={`border-b border-gray-100 cursor-pointer transition-colors hover:bg-blue-50
                                                        ${idx % 2 === 1 ? 'bg-gray-50' : 'bg-white'}`}
                                                >
                                                    <td className="px-6 py-3 font-medium text-gray-800">{m.name}</td>
                                                    <td className="px-6 py-3 text-center">
                                                        <span className={`inline-block rounded-full px-3 py-1 text-xs font-medium
                                                            ${present
                                                                ? 'bg-green-50 text-green-600 border border-green-200'
                                                                : 'bg-red-50 text-red-500 border border-red-200'
                                                            }`}>
                                                            {present ? 'Present' : 'Absent'}
                                                        </span>
                                                    </td>
                                                </tr>
                                            )
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )
            })}

            {showForm && (
                <AttendanceForm
                    onClose={() => setShowForm(false)}
                    defaultCategory={formCategory}
                    selectedWeek={selectedWeek}
                    selectedDay={selectedDay}
                />
            )}
        </div>
    )
}

export default AttendanceTable
