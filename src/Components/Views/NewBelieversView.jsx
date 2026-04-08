import { useState, useRef } from 'react'
import { useMembers } from '../../data/useMembers'
import { MEMBER_CATEGORIES, CATEGORY_STYLES } from '../../data/constants'
import searchIcon from '../../assets/search-loading-svgrepo-com.svg'

const statCardButtonClass = 'flex items-center gap-4 rounded-xl bg-white p-5 shadow-sm border border-gray-200 text-left transition-all hover:scale-[1.02] hover:shadow-md group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2'
const statCardHintClass = 'mt-0.5 text-xs text-blue-500 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100'

/**
 * NewBelieversView
 *
 * Shown to users with the 'new_believers' or 'follow_up' role.
 * Displays the souls assigned to this worker and a placeholder for
 * the external form integration that will auto-populate new entries.
 *
 * Framework notes:
 *   – Assigned souls are members where `member.assignedCounsellor === user.name`.
 *     This field is not yet populated on existing seed data; new members added
 *     through a connected form will carry it automatically.
 *   – The "connected form" integration is configured via the admin
 *     Form Integrations page (FormIntegrationsPage.jsx).
 */
function NewBelieversView({ user, onNavigate }) {
    const { members } = useMembers()
    const [search, setSearch] = useState('')
    const formSectionRef = useRef(null)
    const assignedTableRef = useRef(null)

    // Souls assigned to this worker (framework — field not yet set on seed data)
    const assignedSouls = members.filter(
        m => m.assignedCounsellor === user?.name
    )

    const filteredSouls = assignedSouls.filter(m =>
        !search.trim() || m.name.toLowerCase().includes(search.toLowerCase())
    )

    // Congregation members visible at a read-only level to contextualise their work
    const congregationMembers = members.filter(m => m.memberType === 'Congregation')

    const stats = [
        {
            label: 'Assigned to Me',
            value: assignedSouls.length,
            iconBg: 'bg-blue-50',
            accent: 'text-blue-600',
            hint: 'Open assigned souls',
            onClick: () => assignedTableRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
        },
        {
            label: 'Congregation Members',
            value: congregationMembers.length,
            iconBg: 'bg-green-50',
            accent: 'text-green-600',
            hint: 'Open congregation list',
            onClick: () => onNavigate?.('Congregation'),
        },
        {
            label: 'Form Submissions',
            value: 0,
            iconBg: 'bg-purple-50',
            accent: 'text-purple-600',
            hint: 'See integration status',
            onClick: () => formSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
        },
    ]

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h2 className="text-2xl font-semibold text-blue-900">My Souls</h2>
                <p className="text-sm text-gray-500 mt-0.5">
                    Welcome, {user?.name}. Here are the people assigned to you for follow-up and care.
                </p>
            </div>

            {/* Quick stats */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {stats.map(s => (
                    <button
                        key={s.label}
                        onClick={s.onClick}
                        className={statCardButtonClass}
                    >
                        <div className={`flex h-12 w-12 items-center justify-center rounded-full ${s.iconBg}`}>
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

            {/* External form integration placeholder */}
            <div ref={formSectionRef} className="rounded-xl border border-dashed border-blue-300 bg-blue-50 px-6 py-5">
                <div className="flex items-start justify-between">
                    <div>
                        <h4 className="text-sm font-semibold text-blue-800 mb-1">External Form Integration</h4>
                        <p className="text-xs text-blue-600 max-w-lg">
                            When an admin connects a Google Form (or other intake form) to this role, new entries
                            will automatically appear here as assigned souls. Ask your administrator to set this up
                            via the <strong>Form Integrations</strong> page.
                        </p>
                    </div>
                    <span className="text-xs rounded-full bg-blue-100 text-blue-600 border border-blue-200 px-2.5 py-0.5 font-medium whitespace-nowrap ml-4">
                        Not connected
                    </span>
                </div>
            </div>

            {/* Assigned souls table */}
            <div ref={assignedTableRef} className="rounded-xl bg-white shadow-sm border border-gray-200 overflow-hidden">
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
                    <h3 className="text-base font-semibold text-gray-800">
                        My Assigned Souls
                        <span className="ml-2 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-600 border border-blue-100">
                            {assignedSouls.length}
                        </span>
                    </h3>
                    <div className="relative">
                        <img
                            src={searchIcon}
                            alt=""
                            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 opacity-60"
                        />
                        <input
                            type="text"
                            placeholder="Search..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            className="rounded-lg border border-gray-200 py-1.5 pl-10 pr-3 text-sm text-gray-600 focus:border-blue-500 focus:outline-none w-48"
                        />
                    </div>
                </div>

                {filteredSouls.length === 0 ? (
                    <div className="px-6 py-12 text-center">
                        <p className="text-sm font-medium text-gray-500 mb-1">
                            {assignedSouls.length === 0
                                ? 'No souls assigned to you yet.'
                                : 'No results match your search.'}
                        </p>
                        <p className="text-xs text-gray-400">
                            {assignedSouls.length === 0
                                ? 'Souls are assigned when someone fills in a connected intake form, or when an admin manually assigns them.'
                                : ''}
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-b border-gray-200 text-xs uppercase text-gray-400">
                                    <th className="px-6 py-3 font-medium">Name</th>
                                    <th className="px-6 py-3 font-medium">Category</th>
                                    <th className="px-6 py-3 font-medium">Phone</th>
                                    <th className="px-6 py-3 font-medium">Last Attendance</th>
                                    <th className="px-6 py-3 font-medium">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredSouls.map((m, idx) => {
                                    const cat = MEMBER_CATEGORIES.find(c => c.value === m.category)
                                    const styles = cat ? CATEGORY_STYLES[cat.color] : null
                                    return (
                                        <tr key={m.id} className={`border-b border-gray-100 ${idx % 2 === 1 ? 'bg-gray-50' : 'bg-white'}`}>
                                            <td className="px-6 py-3 font-medium text-gray-800">{m.name}</td>
                                            <td className="px-6 py-3">
                                                {styles && (
                                                    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium border ${styles.badge}`}>
                                                        {cat.label}
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-6 py-3 text-gray-600">{m.phone || '—'}</td>
                                            <td className="px-6 py-3 text-gray-600">{m.lastAttendance || '—'}</td>
                                            <td className="px-6 py-3">
                                                <span className={`inline-block rounded-full px-3 py-1 text-xs font-medium
                                                    ${m.status === 'Active'
                                                        ? 'bg-green-50 text-green-600 border border-green-200'
                                                        : 'bg-red-50 text-red-500 border border-red-200'
                                                    }`}>
                                                    {m.status}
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
        </div>
    )
}

export default NewBelieversView
