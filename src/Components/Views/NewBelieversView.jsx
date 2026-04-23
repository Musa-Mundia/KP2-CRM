import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMembers } from '../../data/useMembers'
import { useUser } from '../../data/useUser'
import { MEMBER_CATEGORIES, CATEGORY_STYLES, SOUL_STATUSES, SOUL_STATUS_STYLES, JOURNEY_STEPS, STEP_STATUS_STYLES } from '../../data/constants'
import { ROLES } from '../../data/roles'
import { fetchJourneyStats, fetchFormIntegrations } from '../../data/api'
import searchIcon from '../../assets/search-loading-svgrepo-com.svg'

const statCardButtonClass = 'flex items-center gap-4 rounded-xl bg-white p-5 shadow-sm border border-gray-200 text-left transition-all hover:scale-[1.02] hover:shadow-md group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2'
const statCardHintClass = 'mt-0.5 text-xs text-blue-500 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100'

const TAB_MY_DEPT = 'my_dept'
const TAB_CROSS_DEPT = 'cross_dept'
const TAB_ASSIGNED = 'assigned'
const TAB_TEAM = 'team'
const TAB_PEOPLE_FLOW = 'people_flow'

function getOtherSoulDept(role) {
    if (role === ROLES.NB_LEADER) return 'Follow Up'
    if (role === ROLES.FOLLOWUP_LEADER) return 'New Believers'
    return null
}

function NewBelieversView() {
    const navigate = useNavigate()
    const { members } = useMembers()
    const { user, role, department, permissions } = useUser()
    const [search, setSearch] = useState('')
    const [activeTab, setActiveTab] = useState(TAB_MY_DEPT)
    const [journeyStats, setJourneyStats] = useState(null)
    const [journeyStepFilter, setJourneyStepFilter] = useState(null)
    const [formSubmissionCount, setFormSubmissionCount] = useState(0)
    const formSectionRef = useRef(null)
    const assignedTableRef = useRef(null)

    const isLeader = role === ROLES.NB_LEADER || role === ROLES.FOLLOWUP_LEADER
    const canEdit = permissions.canEditSouls
    const canViewCrossDept = permissions.canViewCrossDeptSouls

    // Load journey stats when People Flow tab is active
    useEffect(() => {
        if (activeTab === TAB_PEOPLE_FLOW) {
            loadJourneyStats()
        }
    }, [activeTab, department])

    // Load form submission count
    useEffect(() => {
        fetchFormIntegrations()
            .then(integrations => {
                const total = integrations.reduce((sum, i) => sum + (i.submissionCount || 0), 0)
                setFormSubmissionCount(total)
            })
            .catch(() => {})
    }, [])

    async function loadJourneyStats() {
        try {
            const stats = await fetchJourneyStats(department)
            setJourneyStats(stats)
        } catch (err) {
            console.error('Failed to load journey stats:', err)
        }
    }

    // Souls in this user's department (Congregation members in the dept)
    const deptSouls = members.filter(
        m => m.memberType === 'Congregation' && m.departments?.includes(department)
    )

    // Souls assigned to this specific user
    const assignedSouls = members.filter(
        m => m.assignedMentor === user?.name
    )

    // Cross-department souls (leaders only)
    const otherDept = getOtherSoulDept(role)
    const crossDeptSouls = otherDept
        ? members.filter(m => m.memberType === 'Congregation' && m.departments?.includes(otherDept))
        : []

    // Department serving members = available mentors (leaders only)
    const teamMembers = isLeader
        ? members.filter(m => m.memberType === 'Serving' && m.departments?.includes(department))
        : []

    // For each team member, find their assigned souls
    function getSoulsForMentor(mentor) {
        return deptSouls.filter(s =>
            s.mentorId === mentor.id ||
            s.mentorName === mentor.name ||
            s.assignedMentor === mentor.name
        )
    }
    const unassignedSouls = deptSouls.filter(s => !s.mentorId && !s.mentorName && !s.assignedMentor)

    // Determine which list to show based on active tab
    let displaySouls = []
    if (activeTab === TAB_ASSIGNED) displaySouls = assignedSouls
    else if (activeTab === TAB_CROSS_DEPT) displaySouls = crossDeptSouls
    else displaySouls = deptSouls

    const filteredSouls = displaySouls.filter(m => {
        if (search.trim() && !m.name.toLowerCase().includes(search.toLowerCase())) {
            return false
        }
        if (journeyStepFilter === 'unassigned') {
            return !m.journeyStep && !m.assignedMentor
        }
        if (journeyStepFilter && m.journeyStep !== journeyStepFilter) {
            return false
        }
        return true
    })

    const stats = [
        {
            label: 'Department Souls',
            value: deptSouls.length,
            iconBg: 'bg-blue-50',
            accent: 'text-blue-600',
            hint: 'View department souls',
            onClick: () => setActiveTab(TAB_MY_DEPT),
        },
        {
            label: 'Assigned to Me',
            value: assignedSouls.length,
            iconBg: 'bg-green-50',
            accent: 'text-green-600',
            hint: 'View my assigned souls',
            onClick: () => { setActiveTab(TAB_ASSIGNED); assignedTableRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }) },
        },
        ...(isLeader ? [{
            label: 'Team Members',
            value: teamMembers.length,
            iconBg: 'bg-amber-50',
            accent: 'text-amber-600',
            hint: 'View mentor roster',
            onClick: () => setActiveTab(TAB_TEAM),
        }] : [{
            label: 'Form Submissions',
            value: formSubmissionCount,
            iconBg: 'bg-purple-50',
            accent: 'text-purple-600',
            hint: 'See integration status',
            onClick: () => formSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
        }]),
    ]

    // Tab definitions
    const tabs = [
        { key: TAB_MY_DEPT, label: `${department || 'My Dept'} Souls`, count: deptSouls.length },
        { key: TAB_ASSIGNED, label: 'Assigned to Me', count: assignedSouls.length },
        { key: TAB_PEOPLE_FLOW, label: 'People Flow', count: null },
    ]
    if (canViewCrossDept && otherDept) {
        tabs.splice(2, 0, { key: TAB_CROSS_DEPT, label: `${otherDept} Souls`, count: crossDeptSouls.length })
    }
    if (isLeader) {
        tabs.splice(1, 0, { key: TAB_TEAM, label: 'My Team', count: teamMembers.length })
    }

    const tabLabel = activeTab === TAB_ASSIGNED
        ? 'My Assigned Souls'
        : activeTab === TAB_CROSS_DEPT
            ? `${otherDept} Department Souls`
            : `${department || 'Department'} Souls`

    const isReadOnly = !canEdit || activeTab === TAB_CROSS_DEPT || activeTab === TAB_TEAM

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h2 className="text-xl md:text-2xl font-semibold text-blue-900">My Souls</h2>
                <p className="text-sm text-gray-500 mt-0.5">
                    Welcome, {user?.name}. {isLeader
                        ? `Manage souls in the ${department} department.`
                        : `View souls in the ${department} department.`}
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

            {/* Tab bar */}
            <div className="flex gap-1 border-b border-gray-200 overflow-x-auto">
                {tabs.map(tab => (
                    <button
                        key={tab.key}
                        onClick={() => { setActiveTab(tab.key); setJourneyStepFilter(null) }}
                        className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                            activeTab === tab.key
                                ? 'border-blue-600 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                        }`}
                    >
                        {tab.label}
                        {tab.count !== null && (
                            <span className="ml-1.5 rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
                                {tab.count}
                            </span>
                        )}
                    </button>
                ))}
            </div>

            {/* My Team View — leaders only */}
            {activeTab === TAB_TEAM && (
                <div className="space-y-4">
                    {/* Mentor roster */}
                    {teamMembers.length === 0 ? (
                        <div className="rounded-xl bg-white shadow-sm border border-gray-200 px-6 py-12 text-center">
                            <p className="text-sm font-medium text-gray-500">No serving members in {department} yet.</p>
                            <p className="text-xs text-gray-400 mt-1">Add serving members to this department to see them here.</p>
                        </div>
                    ) : (
                        teamMembers.map(mentor => {
                            const mentorSouls = getSoulsForMentor(mentor)
                            return (
                                <div key={mentor.id} className="rounded-xl bg-white shadow-sm border border-gray-200 overflow-hidden">
                                    {/* Mentor header */}
                                    <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700">
                                                {mentor.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="text-sm font-semibold text-gray-800">{mentor.name}</p>
                                                <p className="text-xs text-gray-400">{mentor.phone || '—'}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className={`rounded-full px-3 py-1 text-xs font-medium border ${
                                                mentorSouls.length > 0
                                                    ? 'bg-blue-50 text-blue-600 border-blue-200'
                                                    : 'bg-gray-50 text-gray-400 border-gray-200'
                                            }`}>
                                                {mentorSouls.length} soul{mentorSouls.length !== 1 ? 's' : ''}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Assigned souls */}
                                    {mentorSouls.length === 0 ? (
                                        <div className="px-6 py-4 text-sm text-gray-400">No souls assigned yet.</div>
                                    ) : (
                                        <div className="divide-y divide-gray-50">
                                            {mentorSouls.map(soul => {
                                                const soulStatusObj = SOUL_STATUSES.find(s => s.value === soul.soulStatus)
                                                const soulStyle = SOUL_STATUS_STYLES[soul.soulStatus] || {}
                                                const journeyStepObj = JOURNEY_STEPS.find(s => s.value === soul.journeyStep)
                                                return (
                                                    <div
                                                        key={soul.id}
                                                        onClick={() => navigate(`/souls/${soul.id}`)}
                                                        className="flex items-center justify-between px-6 py-3 cursor-pointer hover:bg-blue-50 transition-colors"
                                                    >
                                                        <div>
                                                            <p className="text-sm font-medium text-blue-600 hover:underline">{soul.name}</p>
                                                            <p className="text-xs text-gray-400">{soul.phone || '—'}</p>
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            {soulStatusObj && (
                                                                <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium border ${soulStyle.badge}`}>
                                                                    {soulStatusObj.label}
                                                                </span>
                                                            )}
                                                            {journeyStepObj && (
                                                                <span className="hidden sm:inline-block text-xs text-gray-500">
                                                                    {journeyStepObj.label}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                )
                                            })}
                                        </div>
                                    )}
                                </div>
                            )
                        })
                    )}

                    {/* Unassigned souls summary */}
                    {unassignedSouls.length > 0 && (
                        <div className="rounded-xl border border-amber-200 bg-amber-50 px-6 py-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-semibold text-amber-800">
                                        {unassignedSouls.length} unassigned soul{unassignedSouls.length !== 1 ? 's' : ''}
                                    </p>
                                    <p className="text-xs text-amber-600 mt-0.5">
                                        These souls have not been assigned to a mentor yet.
                                    </p>
                                </div>
                                <button
                                    onClick={() => setActiveTab(TAB_MY_DEPT)}
                                    className="text-xs font-medium text-amber-700 hover:text-amber-900 hover:underline transition-colors"
                                >
                                    View all souls →
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* People Flow View */}
            {activeTab === TAB_PEOPLE_FLOW && (
                <div className="space-y-4">
                    <div className="rounded-xl bg-white shadow-sm border border-gray-200 p-6">
                        <h3 className="text-base font-semibold text-gray-800 mb-4">Journey Steps</h3>
                        <p className="text-xs text-gray-500 mb-4">Click a step to filter souls by that stage. Shows counts for {department} department.</p>
                        {journeyStats ? (
                            <div className="space-y-3">
                                {journeyStats.steps?.map(step => (
                                    <button
                                        key={step.name}
                                        onClick={() => {
                                            setJourneyStepFilter(step.name)
                                            setActiveTab(TAB_MY_DEPT)
                                        }}
                                        className="w-full flex items-center justify-between rounded-lg border border-gray-200 p-4 hover:bg-gray-50 transition-colors text-left"
                                    >
                                        <div>
                                            <p className="font-medium text-gray-800">{step.label}</p>
                                            <p className="text-xs text-gray-400 mt-0.5">Click to filter souls list</p>
                                        </div>
                                        <div className="flex flex-wrap gap-1.5 justify-end">
                                            {step.counts.not_started > 0 && (
                                                <span className="inline-block rounded-full px-2.5 py-1 text-xs font-medium bg-yellow-50 text-yellow-600 border border-yellow-200">
                                                    {step.counts.not_started} Not Started
                                                </span>
                                            )}
                                            {step.counts.pending > 0 && (
                                                <span className="inline-block rounded-full px-2.5 py-1 text-xs font-medium bg-blue-50 text-blue-600 border border-blue-200">
                                                    {step.counts.pending} Pending
                                                </span>
                                            )}
                                            {step.counts.in_progress > 0 && (
                                                <span className="inline-block rounded-full px-2.5 py-1 text-xs font-medium bg-sky-50 text-sky-600 border border-sky-200">
                                                    {step.counts.in_progress} In Progress
                                                </span>
                                            )}
                                            {step.counts.completed > 0 && (
                                                <span className="inline-block rounded-full px-2.5 py-1 text-xs font-medium bg-green-50 text-green-600 border border-green-200">
                                                    {step.counts.completed} Completed
                                                </span>
                                            )}
                                            {step.total === 0 && (
                                                <span className="text-xs text-gray-400">No souls</span>
                                            )}
                                        </div>
                                    </button>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8">
                                <div className="h-6 w-6 animate-spin rounded-full border-2 border-blue-200 border-t-blue-600 mx-auto" />
                                <p className="text-sm text-gray-400 mt-2">Loading journey stats...</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Souls table */}
            {activeTab !== TAB_PEOPLE_FLOW && activeTab !== TAB_TEAM && (
            <div ref={assignedTableRef} className="rounded-xl bg-white shadow-sm border border-gray-200 overflow-hidden">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between px-4 sm:px-6 py-4 border-b border-gray-200">
                    <h3 className="text-base font-semibold text-gray-800">
                        {tabLabel}
                        {isReadOnly && (
                            <span className="ml-2 rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-500 border border-gray-200">
                                Read-only
                            </span>
                        )}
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
                            className="w-full sm:w-48 rounded-lg border border-gray-200 py-1.5 pl-10 pr-3 text-sm text-gray-600 focus:border-blue-500 focus:outline-none"
                        />
                    </div>
                </div>

                {filteredSouls.length === 0 ? (
                    <div className="px-6 py-12 text-center">
                        <p className="text-sm font-medium text-gray-500 mb-1">
                            {displaySouls.length === 0
                                ? activeTab === TAB_ASSIGNED
                                    ? 'No souls assigned to you yet.'
                                    : 'No souls in this department yet.'
                                : 'No results match your search.'}
                        </p>
                        <p className="text-xs text-gray-400">
                            {displaySouls.length === 0 && activeTab === TAB_ASSIGNED
                                ? 'Souls are assigned when someone fills in a connected intake form, or when a leader manually assigns them.'
                                : ''}
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-b border-gray-200 text-xs uppercase text-gray-400">
                                    <th className="px-4 md:px-6 py-3 font-medium">Name</th>
                                    <th className="hidden md:table-cell px-6 py-3 font-medium">Soul Status</th>
                                    <th className="hidden lg:table-cell px-6 py-3 font-medium">Journey</th>
                                    <th className="px-4 md:px-6 py-3 font-medium">Phone</th>
                                    <th className="hidden lg:table-cell px-6 py-3 font-medium">Last Attendance</th>
                                    <th className="px-4 md:px-6 py-3 font-medium">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredSouls.map((m, idx) => {
                                    const soulStatusObj = SOUL_STATUSES.find(s => s.value === m.soulStatus)
                                    const soulStyle = SOUL_STATUS_STYLES[m.soulStatus] || {}
                                    const journeyStepObj = JOURNEY_STEPS.find(s => s.value === m.journeyStep)
                                    const stepStyle = STEP_STATUS_STYLES[m.journeyStepStatus] || {}
                                    return (
                                        <tr
                                            key={m.id}
                                            onClick={() => navigate(`/souls/${m.id}`)}
                                            className={`border-b border-gray-100 cursor-pointer transition-colors hover:bg-blue-50 ${idx % 2 === 1 ? 'bg-gray-50' : 'bg-white'}`}
                                        >
                                            <td className="px-4 md:px-6 py-3 font-medium text-blue-600 hover:underline">{m.name}</td>
                                            <td className="hidden md:table-cell px-6 py-3">
                                                {soulStatusObj ? (
                                                    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium border ${soulStyle.badge}`}>
                                                        {soulStatusObj.label}
                                                    </span>
                                                ) : (
                                                    <span className="text-gray-400 text-xs">—</span>
                                                )}
                                            </td>
                                            <td className="hidden lg:table-cell px-6 py-3">
                                                {journeyStepObj ? (
                                                    <div className="flex flex-col gap-1">
                                                        <span className="text-xs text-gray-600">{journeyStepObj.label}</span>
                                                        {m.journeyStepStatus && (
                                                            <span className={`inline-block w-fit rounded-full px-2 py-0.5 text-[10px] font-medium border ${stepStyle.badge}`}>
                                                                {m.journeyStepStatus.replace('_', ' ')}
                                                            </span>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <span className="text-gray-400 text-xs">Not started</span>
                                                )}
                                            </td>
                                            <td className="px-4 md:px-6 py-3 text-gray-600">{m.phone || '—'}</td>
                                            <td className="hidden lg:table-cell px-6 py-3 text-gray-600">{m.lastAttendance || '—'}</td>
                                            <td className="px-4 md:px-6 py-3">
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
            )}

            {/* Journey step filter indicator */}
            {journeyStepFilter && (
                <div className="rounded-lg bg-blue-50 border border-blue-200 px-4 py-2 flex items-center justify-between">
                    <span className="text-sm text-blue-700">
                        Filtering by journey step: <strong>{journeyStepFilter === 'unassigned' ? 'Unassigned' : JOURNEY_STEPS.find(s => s.value === journeyStepFilter)?.label}</strong>
                    </span>
                    <button
                        onClick={() => setJourneyStepFilter(null)}
                        className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                    >
                        Clear filter
                    </button>
                </div>
            )}

        </div>
    )
}

export default NewBelieversView
