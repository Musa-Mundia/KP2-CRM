import { Fragment, useState } from 'react'
import { SERVICE_DAYS, MEMBER_CATEGORIES, CATEGORY_STYLES } from '../../data/constants'
import { fmt } from '../../data/attendanceHelpers'
import AttendanceChart from './AttendanceChart'
import MemberAttendanceModal from './MemberAttendanceModal'

function AttendanceOverview({ members, records, weeks }) {
    const [viewMode, setViewMode] = useState('grid')
    const [selectedMember, setSelectedMember] = useState(null)

    return (
        <div className="space-y-4">
            {/* View toggle */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h3 className="text-base font-semibold text-gray-800">6-Week Overview</h3>
                <div className="flex gap-2">
                    {['grid', 'chart'].map(mode => (
                        <button
                            key={mode}
                            onClick={() => setViewMode(mode)}
                            className={`rounded-full px-4 py-1.5 text-sm font-medium border transition-colors capitalize
                                ${viewMode === mode
                                    ? 'bg-blue-600 text-white border-blue-600'
                                    : 'bg-white text-gray-600 border-gray-200 hover:border-blue-400'
                                }`}
                        >
                            {mode}
                        </button>
                    ))}
                </div>
            </div>

            {viewMode === 'chart' ? (
                <AttendanceChart members={members} records={records} weeks={weeks} />
            ) : (
                <div className="rounded-xl bg-white shadow-sm p-4 sm:p-6 border border-gray-200">
                    <p className="text-xs text-gray-400 mb-2 md:hidden">Scroll horizontally to see all weeks →</p>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead>
                                <tr className="border-b border-gray-200 text-gray-400">
                                    <th className="px-3 py-2 font-medium">Member</th>
                                    {weeks.map(w => (
                                        <th key={fmt(w)} className="px-3 py-2 font-medium text-center" colSpan={2}>
                                            {w.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                                        </th>
                                    ))}
                                </tr>
                                <tr className="border-b border-gray-100 text-gray-300">
                                    <th></th>
                                    {weeks.map(w => (
                                        <Fragment key={fmt(w) + '-hdr'}>
                                            <th className="px-2 py-1 text-center font-normal">Wed</th>
                                            <th className="px-2 py-1 text-center font-normal">Sun</th>
                                        </Fragment>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {members.map((m, idx) => {
                                    const category = MEMBER_CATEGORIES.find(c => c.value === m.category)
                                    const styles = category ? CATEGORY_STYLES[category.color] : null

                                    return (
                                        <tr key={m.id} className={`border-b border-gray-50 ${idx % 2 === 1 ? 'bg-gray-50' : ''}`}>
                                            <td className="px-3 py-2 whitespace-nowrap">
                                                <button
                                                    onClick={() => setSelectedMember(m)}
                                                    className="font-medium text-blue-600 hover:underline text-left"
                                                >
                                                    {m.name}
                                                </button>
                                                {styles && (
                                                    <span className={`ml-2 inline-block rounded-full px-2 py-0.5 text-[10px] font-medium border ${styles.badge}`}>
                                                        {category.label.split(' ')[0]}
                                                    </span>
                                                )}
                                            </td>
                                            {weeks.map(w => {
                                                const wKey = fmt(w)
                                                return SERVICE_DAYS.map(day => {
                                                    const rec = records.find(
                                                        r => r.memberId === m.id && r.weekOf === wKey && r.day === day
                                                    )
                                                    const present = rec?.present
                                                    return (
                                                        <td key={wKey + day} className="px-2 py-2 text-center">
                                                            <span className={`inline-block w-5 h-5 rounded-full text-[10px] leading-5
                                                                ${present
                                                                    ? 'bg-green-100 text-green-600'
                                                                    : 'bg-red-100 text-red-400'
                                                                }`}>
                                                                {present ? '\u2713' : '\u2717'}
                                                            </span>
                                                        </td>
                                                    )
                                                })
                                            })}
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {selectedMember && (
                <MemberAttendanceModal
                    member={selectedMember}
                    records={records}
                    weeks={weeks}
                    onClose={() => setSelectedMember(null)}
                />
            )}
        </div>
    )
}

export default AttendanceOverview
