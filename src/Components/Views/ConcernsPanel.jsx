import { useState, useMemo } from 'react'
import { useConcerns } from '../../data/useConcerns'
import { useUser } from '../../data/useUser'
import { ROLE_LABELS } from '../../data/roles'
import { timeAgo } from '../../data/dateUtils'
import { CATEGORY_LABELS, getEscalationTarget } from '../../data/concernHelpers'

const STATUS_OPTIONS = [
    { value: 'all', label: 'All' },
    { value: 'open', label: 'Open' },
    { value: 'under_review', label: 'Under Review' },
    { value: 'escalated', label: 'Escalated' },
    { value: 'resolved', label: 'Resolved' },
]

const SEVERITY_STYLES = {
    low: 'border-l-green-400 bg-green-50',
    medium: 'border-l-yellow-400 bg-yellow-50',
    high: 'border-l-orange-400 bg-orange-50',
    critical: 'border-l-red-400 bg-red-50',
}

const SEVERITY_BADGE = {
    low: 'bg-green-100 text-green-700 border-green-200',
    medium: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    high: 'bg-orange-100 text-orange-700 border-orange-200',
    critical: 'bg-red-100 text-red-700 border-red-200',
}

const STATUS_BADGE = {
    open: 'bg-blue-50 text-blue-600 border-blue-200',
    under_review: 'bg-purple-50 text-purple-600 border-purple-200',
    escalated: 'bg-orange-50 text-orange-600 border-orange-200',
    resolved: 'bg-green-50 text-green-600 border-green-200',
}

function ConcernsPanel({ memberId }) {
    const { concerns, loading, error, escalateConcern, resolveConcern, deleteConcern, updateConcern } = useConcerns()
    const { user, role } = useUser()

    const [statusFilter, setStatusFilter] = useState('all')
    const [categoryFilter, setCategoryFilter] = useState('all')
    const [expandedId, setExpandedId] = useState(null)
    const [noteInputs, setNoteInputs] = useState({})
    const [resolveInputs, setResolveInputs] = useState({})
    const [actionLoading, setActionLoading] = useState(null)

    const filtered = useMemo(() => {
        let list = concerns
        if (memberId) list = list.filter(c => c.memberId === memberId)
        if (statusFilter !== 'all') list = list.filter(c => c.status === statusFilter)
        if (categoryFilter !== 'all') list = list.filter(c => c.category === categoryFilter)
        return list
    }, [concerns, memberId, statusFilter, categoryFilter])

    const canEscalate = role === 'nb_leader' || role === 'followup_leader' || role === 'leader' || role === 'org_head'
    const canResolve = role === 'org_head' || role === 'system_admin' || role === 'nb_leader' || role === 'followup_leader' || role === 'leader'
    const canDelete = role === 'system_admin'

    async function handleEscalate(concern) {
        const nextRole = getEscalationTarget(concern.recipientRole, concern.category)
        setActionLoading(concern.id)
        try {
            await escalateConcern(concern.id, {
                escalatedTo: nextRole,
                escalatedBy: user.name,
            })
        } catch (err) {
            console.error('Failed to escalate:', err)
        } finally {
            setActionLoading(null)
        }
    }

    async function handleResolve(concern) {
        const resolution = resolveInputs[concern.id] || ''
        if (!resolution.trim()) return
        setActionLoading(concern.id)
        try {
            await resolveConcern(concern.id, {
                resolution: resolution.trim(),
                resolvedBy: user.name,
            })
            setResolveInputs(prev => ({ ...prev, [concern.id]: '' }))
        } catch (err) {
            console.error('Failed to resolve:', err)
        } finally {
            setActionLoading(null)
        }
    }

    async function handleDelete(concern) {
        setActionLoading(concern.id)
        try {
            await deleteConcern(concern.id)
            if (expandedId === concern.id) setExpandedId(null)
        } catch (err) {
            console.error('Failed to delete:', err)
        } finally {
            setActionLoading(null)
        }
    }

    async function handleAddNote(concern) {
        const content = noteInputs[concern.id] || ''
        if (!content.trim()) return
        setActionLoading(concern.id)
        try {
            await updateConcern(concern.id, {
                note: { content: content.trim(), addedBy: user.name },
            })
            setNoteInputs(prev => ({ ...prev, [concern.id]: '' }))
        } catch (err) {
            console.error('Failed to add note:', err)
        } finally {
            setActionLoading(null)
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-red-200 border-t-red-600" />
                <span className="ml-3 text-sm text-gray-500">Loading concerns...</span>
            </div>
        )
    }

    if (error) {
        return (
            <div className="rounded-xl bg-red-50 border border-red-200 px-6 py-4 text-sm text-red-600">
                Failed to load concerns: {error}
            </div>
        )
    }

    return (
        <div className="space-y-4">
            {/* Header */}
            {!memberId && (
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-gray-900">
                        Concerns
                        {filtered.length > 0 && <span className="ml-2 text-sm font-normal text-gray-400">({filtered.length})</span>}
                    </h2>
                </div>
            )}

            {/* Filters */}
            <div className="flex flex-wrap gap-2">
                <select
                    value={statusFilter}
                    onChange={e => setStatusFilter(e.target.value)}
                    className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                >
                    {STATUS_OPTIONS.map(o => (
                        <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                </select>
                <select
                    value={categoryFilter}
                    onChange={e => setCategoryFilter(e.target.value)}
                    className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                >
                    <option value="all">All Categories</option>
                    {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>{v}</option>
                    ))}
                </select>
            </div>

            {/* Concern Cards */}
            {filtered.length === 0 ? (
                <div className="rounded-xl bg-white border border-gray-200 shadow-sm p-8 text-center text-gray-400 text-sm">
                    No concerns found.
                </div>
            ) : (
                <div className="space-y-3">
                    {filtered.map(concern => {
                        const isExpanded = expandedId === concern.id
                        const isLoading = actionLoading === concern.id
                        return (
                            <div
                                key={concern.id}
                                className={`rounded-xl border border-gray-200 shadow-sm overflow-hidden border-l-4 ${SEVERITY_STYLES[concern.severity] || 'border-l-gray-400 bg-white'}`}
                            >
                                {/* Card header — always visible */}
                                <button
                                    onClick={() => setExpandedId(isExpanded ? null : concern.id)}
                                    className="w-full text-left px-5 py-4 hover:bg-white/50 transition-colors"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 flex-wrap mb-1">
                                                <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold border ${SEVERITY_BADGE[concern.severity] || ''}`}>
                                                    {concern.severity?.toUpperCase()}
                                                </span>
                                                <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium border ${STATUS_BADGE[concern.status] || ''}`}>
                                                    {concern.status?.replace('_', ' ')}
                                                </span>
                                                <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] text-gray-500 border border-gray-200">
                                                    {CATEGORY_LABELS[concern.category] || concern.category}
                                                </span>
                                                {concern.isConfidential && (
                                                    <span className="rounded-full bg-purple-50 px-2 py-0.5 text-[10px] text-purple-600 border border-purple-200 font-medium">
                                                        Confidential
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-sm font-medium text-gray-800">
                                                Re: {concern.memberName}
                                            </p>
                                            <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">
                                                {concern.description}
                                            </p>
                                        </div>
                                        <div className="text-right shrink-0">
                                            <p className="text-[10px] text-gray-400">{timeAgo(concern.createdAt)}</p>
                                            <p className="text-[10px] text-gray-400 mt-0.5">by {concern.reportedBy}</p>
                                        </div>
                                    </div>
                                </button>

                                {/* Expanded detail */}
                                {isExpanded && (
                                    <div className="border-t border-gray-200 bg-white px-5 py-4 space-y-4">
                                        {/* Full description */}
                                        <div>
                                            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Description</p>
                                            <p className="text-sm text-gray-700 whitespace-pre-wrap">{concern.description}</p>
                                        </div>

                                        {/* Meta info */}
                                        <div className="grid grid-cols-2 gap-3 text-xs">
                                            <div>
                                                <span className="text-gray-400">Reported By:</span>
                                                <p className="text-gray-700 font-medium">{concern.reportedBy} ({ROLE_LABELS[concern.reportedByRole] || concern.reportedByRole})</p>
                                            </div>
                                            <div>
                                                <span className="text-gray-400">Raised To:</span>
                                                <p className="text-gray-700 font-medium">{ROLE_LABELS[concern.recipientRole] || concern.recipientRole}</p>
                                            </div>
                                            {concern.reportedByDepartment && (
                                                <div>
                                                    <span className="text-gray-400">Department:</span>
                                                    <p className="text-gray-700 font-medium">{concern.reportedByDepartment}</p>
                                                </div>
                                            )}
                                            {concern.escalatedTo && (
                                                <div>
                                                    <span className="text-gray-400">Escalated To:</span>
                                                    <p className="text-gray-700 font-medium">{ROLE_LABELS[concern.escalatedTo] || concern.escalatedTo}</p>
                                                </div>
                                            )}
                                            {concern.resolvedBy && (
                                                <div>
                                                    <span className="text-gray-400">Resolved By:</span>
                                                    <p className="text-gray-700 font-medium">{concern.resolvedBy}</p>
                                                </div>
                                            )}
                                            {concern.resolution && (
                                                <div className="col-span-2">
                                                    <span className="text-gray-400">Resolution:</span>
                                                    <p className="text-gray-700 font-medium">{concern.resolution}</p>
                                                </div>
                                            )}
                                        </div>

                                        {/* Notes */}
                                        {concern.notes && concern.notes.length > 0 && (
                                            <div>
                                                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Notes</p>
                                                <div className="space-y-2">
                                                    {concern.notes.map((note, idx) => (
                                                        <div key={idx} className="rounded-lg bg-gray-50 border border-gray-100 px-3 py-2">
                                                            <div className="flex items-center justify-between">
                                                                <span className="text-xs font-medium text-gray-600">{note.addedBy}</span>
                                                                <span className="text-[10px] text-gray-400">{timeAgo(note.addedAt)}</span>
                                                            </div>
                                                            <p className="text-sm text-gray-700 mt-1">{note.content}</p>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {/* Add note input */}
                                        {concern.status !== 'resolved' && (
                                            <div className="flex gap-2">
                                                <input
                                                    type="text"
                                                    value={noteInputs[concern.id] || ''}
                                                    onChange={e => setNoteInputs(prev => ({ ...prev, [concern.id]: e.target.value }))}
                                                    placeholder="Add a note..."
                                                    className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                                />
                                                <button
                                                    onClick={() => handleAddNote(concern)}
                                                    disabled={!(noteInputs[concern.id] || '').trim() || isLoading}
                                                    className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
                                                >
                                                    Add
                                                </button>
                                            </div>
                                        )}

                                        {/* Resolve input */}
                                        {canResolve && concern.status !== 'resolved' && (
                                            <div className="rounded-lg border border-green-200 bg-green-50 p-3 space-y-2">
                                                <p className="text-xs font-medium text-green-700">Resolve this concern</p>
                                                <textarea
                                                    value={resolveInputs[concern.id] || ''}
                                                    onChange={e => setResolveInputs(prev => ({ ...prev, [concern.id]: e.target.value }))}
                                                    placeholder="Describe the resolution..."
                                                    rows={2}
                                                    className="w-full rounded-lg border border-green-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-400 resize-none"
                                                />
                                                <button
                                                    onClick={() => handleResolve(concern)}
                                                    disabled={!(resolveInputs[concern.id] || '').trim() || isLoading}
                                                    className="rounded-lg bg-green-600 px-4 py-1.5 text-xs font-medium text-white hover:bg-green-700 disabled:opacity-50 transition-colors"
                                                >
                                                    {isLoading ? 'Resolving...' : 'Mark Resolved'}
                                                </button>
                                            </div>
                                        )}

                                        {/* Action buttons */}
                                        <div className="flex gap-2 pt-1">
                                            {canEscalate && concern.status !== 'resolved' && concern.status !== 'escalated' && (
                                                <button
                                                    onClick={() => handleEscalate(concern)}
                                                    disabled={isLoading}
                                                    className="rounded-lg border border-orange-300 bg-orange-50 px-4 py-1.5 text-xs font-medium text-orange-700 hover:bg-orange-100 disabled:opacity-50 transition-colors"
                                                >
                                                    {isLoading ? 'Escalating...' : `Escalate to ${ROLE_LABELS[getEscalationTarget(concern.recipientRole, concern.category)] || 'Higher Authority'}`}
                                                </button>
                                            )}
                                            {canDelete && (
                                                <button
                                                    onClick={() => handleDelete(concern)}
                                                    disabled={isLoading}
                                                    className="rounded-lg border border-red-300 bg-red-50 px-4 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100 disabled:opacity-50 transition-colors"
                                                >
                                                    Delete
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    )
}

export default ConcernsPanel
