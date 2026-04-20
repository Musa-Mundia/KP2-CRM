import { useState, useEffect, useMemo } from 'react'
import { useUser } from '../../data/useUser'
import { timeAgo, formatDateTime } from '../../data/dateUtils'
import * as api from '../../data/api'

// ── Styles per log source ──
const SOURCE_STYLES = {
    message: 'bg-blue-50 text-blue-600 border-blue-200',
    soul_update: 'bg-purple-50 text-purple-600 border-purple-200',
    audit: 'bg-amber-50 text-amber-600 border-amber-200',
}

const SOURCE_LABELS = {
    message: 'Message',
    soul_update: 'Soul Update',
    audit: 'Audit',
}

const TYPE_STYLES = {
    attendance_alert: 'bg-red-50 text-red-600 border-red-200',
    leader_direct: 'bg-purple-50 text-purple-600 border-purple-200',
    general_chat: 'bg-blue-50 text-blue-600 border-blue-200',
    manual: 'bg-gray-100 text-gray-600 border-gray-200',
    status_change: 'bg-orange-50 text-orange-600 border-orange-200',
    step_change: 'bg-indigo-50 text-indigo-600 border-indigo-200',
    transfer: 'bg-teal-50 text-teal-600 border-teal-200',
    note: 'bg-gray-100 text-gray-600 border-gray-200',
    action: 'bg-yellow-50 text-yellow-600 border-yellow-200',
    session: 'bg-cyan-50 text-cyan-600 border-cyan-200',
    member_create: 'bg-green-50 text-green-600 border-green-200',
    member_update: 'bg-amber-50 text-amber-600 border-amber-200',
    member_delete: 'bg-red-50 text-red-600 border-red-200',
    member_note_added: 'bg-gray-100 text-gray-600 border-gray-200',
    soul_create: 'bg-green-50 text-green-600 border-green-200',
    soul_update_audit: 'bg-purple-50 text-purple-600 border-purple-200',
    soul_delete: 'bg-red-50 text-red-600 border-red-200',
    soul_note_added: 'bg-gray-100 text-gray-600 border-gray-200',
}

const TYPE_LABELS = {
    attendance_alert: 'Attendance Alert',
    leader_direct: 'Direct Message',
    general_chat: 'General Chat',
    manual: 'Manual',
    update_reminder: 'Reminder',
    concern_notification: 'Concern',
    status_change: 'Status Change',
    step_change: 'Journey Step',
    transfer: 'Transfer',
    note: 'Note',
    action: 'Action',
    session: 'Session',
    member_create: 'Member Created',
    member_update: 'Member Updated',
    member_delete: 'Member Deleted',
    member_note_added: 'Note Added',
    soul_create: 'Soul Added',
    soul_update: 'Soul Updated',
    soul_delete: 'Soul Deleted',
    soul_note_added: 'Note Added',
}

const STATUS_STYLES = {
    pending: 'bg-yellow-50 text-yellow-600 border-yellow-200',
    resolved: 'bg-green-50 text-green-600 border-green-200',
    sent: 'bg-blue-50 text-blue-600 border-blue-200',
}

function getDuration(createdAt, resolvedAt) {
    if (!createdAt || !resolvedAt) return null
    const ms = new Date(resolvedAt) - new Date(createdAt)
    if (ms < 0) return null
    const mins = Math.floor(ms / 60000)
    const hours = Math.floor(mins / 60)
    const days = Math.floor(hours / 24)
    if (days > 0) return `${days}d ${hours % 24}h`
    if (hours > 0) return `${hours}h ${mins % 60}m`
    return `${mins}m`
}

function SystemLogsPage() {
    const { permissions } = useUser()
    const [logs, setLogs] = useState([])
    const [loading, setLoading] = useState(true)
    const [revealed, setRevealed] = useState(false)
    const [expandedId, setExpandedId] = useState(null)
    const [search, setSearch] = useState('')
    const [sourceFilter, setSourceFilter] = useState('all')
    const [typeFilter, setTypeFilter] = useState('all')

    async function loadLogs(reveal) {
        setLoading(true)
        try {
            const data = await api.fetchSystemLogs(reveal)
            setLogs(data)
            setRevealed(reveal)
        } catch (err) {
            console.error('Failed to load system logs:', err)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => { loadLogs(false) }, [])

    const filtered = useMemo(() => {
        let list = logs
        if (sourceFilter !== 'all') list = list.filter(l => l.logSource === sourceFilter)
        if (typeFilter !== 'all') list = list.filter(l => l.type === typeFilter)
        if (search.trim()) {
            const q = search.toLowerCase()
            list = list.filter(l =>
                (l.memberName || '').toLowerCase().includes(q) ||
                (l.message || '').toLowerCase().includes(q) ||
                (l.senderName || '').toLowerCase().includes(q) ||
                (l.type || '').toLowerCase().includes(q)
            )
        }
        return list
    }, [logs, sourceFilter, typeFilter, search])

    // Derive available types from current source filter
    const typeOptions = useMemo(() => {
        const subset = sourceFilter !== 'all' ? logs.filter(l => l.logSource === sourceFilter) : logs
        const types = new Set(subset.map(l => l.type).filter(Boolean))
        return [...types].sort()
    }, [logs, sourceFilter])

    // Source counts for filter badges
    const sourceCounts = useMemo(() => {
        const counts = { message: 0, soul_update: 0, audit: 0 }
        for (const l of logs) {
            if (counts[l.logSource] !== undefined) counts[l.logSource]++
        }
        return counts
    }, [logs])

    if (!permissions?.canViewSystemLogs) {
        return (
            <div className="rounded-xl bg-red-50 border border-red-200 px-6 py-4 text-sm text-red-600">
                You do not have permission to view system logs.
            </div>
        )
    }

    return (
        <div className="space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-lg font-semibold text-gray-900">System Logs</h2>
                    <p className="text-xs text-gray-400 mt-0.5">
                        {revealed ? 'Showing full details' : 'Names and contact info are anonymized'}
                    </p>
                </div>
                <button
                    onClick={() => loadLogs(!revealed)}
                    className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50 transition-colors"
                >
                    {revealed ? 'Hide Details' : 'Reveal Details'}
                </button>
            </div>

            {/* Source filter tabs */}
            <div className="flex gap-2 flex-wrap">
                <button
                    onClick={() => { setSourceFilter('all'); setTypeFilter('all') }}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                        sourceFilter === 'all'
                            ? 'bg-gray-900 text-white border-gray-900'
                            : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
                    }`}
                >
                    All ({logs.length})
                </button>
                {Object.entries(SOURCE_LABELS).map(([key, label]) => (
                    <button
                        key={key}
                        onClick={() => { setSourceFilter(key); setTypeFilter('all') }}
                        className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                            sourceFilter === key
                                ? 'bg-gray-900 text-white border-gray-900'
                                : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
                        }`}
                    >
                        {label} ({sourceCounts[key] || 0})
                    </button>
                ))}
            </div>

            {/* Search + type filter */}
            <div className="flex flex-wrap gap-2">
                <input
                    type="text"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Search logs..."
                    className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 w-64"
                />
                <select
                    value={typeFilter}
                    onChange={e => setTypeFilter(e.target.value)}
                    className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                >
                    <option value="all">All Types</option>
                    {typeOptions.map(t => (
                        <option key={t} value={t}>{TYPE_LABELS[t] || t}</option>
                    ))}
                </select>
            </div>

            {/* Log entries */}
            {loading ? (
                <div className="flex items-center justify-center py-12">
                    <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-gray-600" />
                    <span className="ml-3 text-sm text-gray-500">Loading logs...</span>
                </div>
            ) : filtered.length === 0 ? (
                <div className="rounded-xl bg-white border border-gray-200 shadow-sm p-8 text-center text-gray-400 text-sm">
                    No logs found.
                </div>
            ) : (
                <div className="space-y-2">
                    {filtered.map(log => {
                        const isExpanded = expandedId === log.id
                        const duration = getDuration(log.createdAt, log.resolvedAt)

                        return (
                            <div
                                key={log.id}
                                className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden"
                            >
                                {/* Summary row */}
                                <button
                                    onClick={() => setExpandedId(isExpanded ? null : log.id)}
                                    className="w-full text-left px-5 py-4 hover:bg-gray-50 transition-colors"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 flex-wrap mb-1">
                                                {/* Source badge */}
                                                <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold border ${SOURCE_STYLES[log.logSource] || 'bg-gray-100 text-gray-600 border-gray-200'}`}>
                                                    {SOURCE_LABELS[log.logSource] || log.logSource}
                                                </span>
                                                {/* Type badge */}
                                                <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium border ${TYPE_STYLES[log.type] || 'bg-gray-100 text-gray-600 border-gray-200'}`}>
                                                    {TYPE_LABELS[log.type] || log.type}
                                                </span>
                                                {/* Status badge (messages only) */}
                                                {log.status && (
                                                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium border ${STATUS_STYLES[log.status] || ''}`}>
                                                        {log.status}
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-sm font-medium text-gray-700">{log.memberName || 'Unknown'}</p>
                                            <p className="text-sm text-gray-500 line-clamp-1 mt-0.5">{log.message}</p>
                                        </div>
                                        <div className="text-right shrink-0">
                                            <p className="text-[10px] text-gray-400">{timeAgo(log.createdAt)}</p>
                                            <svg
                                                className={`h-4 w-4 text-gray-400 mt-1 ml-auto transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                                                fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
                                            >
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                            </svg>
                                        </div>
                                    </div>
                                </button>

                                {/* Expanded detail */}
                                {isExpanded && (
                                    <div className="border-t border-gray-200 bg-gray-50 px-5 py-4 space-y-3">
                                        {/* Full message */}
                                        <div>
                                            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Details</p>
                                            <p className="text-sm text-gray-700 whitespace-pre-wrap">{log.message}</p>
                                        </div>

                                        {/* Detail grid */}
                                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                                            <div>
                                                <span className="text-gray-400">Source</span>
                                                <p className="text-gray-700 font-medium">{SOURCE_LABELS[log.logSource] || log.logSource}</p>
                                            </div>
                                            <div>
                                                <span className="text-gray-400">Type</span>
                                                <p className="text-gray-700 font-medium">{TYPE_LABELS[log.type] || log.type}</p>
                                            </div>
                                            <div>
                                                <span className="text-gray-400">Occurred At</span>
                                                <p className="text-gray-700 font-medium">{formatDateTime(log.createdAt)}</p>
                                            </div>
                                            {log.memberName && (
                                                <div>
                                                    <span className="text-gray-400">Member</span>
                                                    <p className="text-gray-700 font-medium">{log.memberName}</p>
                                                </div>
                                            )}
                                            {log.senderName && (
                                                <div>
                                                    <span className="text-gray-400">{log.logSource === 'audit' ? 'Performed By' : log.logSource === 'soul_update' ? 'Mentor' : 'Sender'}</span>
                                                    <p className="text-gray-700 font-medium">{log.senderName}</p>
                                                </div>
                                            )}
                                            {log.recipientName && (
                                                <div>
                                                    <span className="text-gray-400">Recipient</span>
                                                    <p className="text-gray-700 font-medium">{log.recipientName}</p>
                                                </div>
                                            )}
                                            {log.department && (
                                                <div>
                                                    <span className="text-gray-400">Department</span>
                                                    <p className="text-gray-700 font-medium">{log.department}</p>
                                                </div>
                                            )}
                                            {log.status && (
                                                <div>
                                                    <span className="text-gray-400">Status</span>
                                                    <p className="text-gray-700 font-medium">{log.status}</p>
                                                </div>
                                            )}
                                            {log.phone && (
                                                <div>
                                                    <span className="text-gray-400">Phone</span>
                                                    <p className="text-gray-700 font-medium">{log.phone}</p>
                                                </div>
                                            )}
                                            {log.email && (
                                                <div>
                                                    <span className="text-gray-400">Email</span>
                                                    <p className="text-gray-700 font-medium">{log.email}</p>
                                                </div>
                                            )}
                                            {log.resolvedBy && (
                                                <div>
                                                    <span className="text-gray-400">Resolved By</span>
                                                    <p className="text-gray-700 font-medium">{log.resolvedBy}</p>
                                                </div>
                                            )}
                                            {log.resolvedAt && (
                                                <div>
                                                    <span className="text-gray-400">Resolved At</span>
                                                    <p className="text-gray-700 font-medium">{formatDateTime(log.resolvedAt)}</p>
                                                </div>
                                            )}
                                            {duration && (
                                                <div>
                                                    <span className="text-gray-400">Duration</span>
                                                    <p className="text-gray-700 font-medium">{duration}</p>
                                                </div>
                                            )}
                                            {/* Soul update specific: old → new value */}
                                            {log.oldValue && (
                                                <div>
                                                    <span className="text-gray-400">Previous Value</span>
                                                    <p className="text-gray-700 font-medium">{log.oldValue}</p>
                                                </div>
                                            )}
                                            {log.newValue && (
                                                <div>
                                                    <span className="text-gray-400">New Value</span>
                                                    <p className="text-gray-700 font-medium">{log.newValue}</p>
                                                </div>
                                            )}
                                        </div>

                                        {/* Audit log field changes */}
                                        {log.changes && log.changes.length > 0 && (
                                            <div>
                                                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Field Changes</p>
                                                <div className="space-y-1.5">
                                                    {log.changes.map((c, idx) => (
                                                        <div key={idx} className="flex items-center gap-2 text-xs rounded-lg bg-white border border-gray-200 px-3 py-2">
                                                            <span className="font-medium text-gray-600 min-w-20">{c.field}</span>
                                                            <span className="text-red-500 line-through">{Array.isArray(c.oldValue) ? c.oldValue.join(', ') : String(c.oldValue ?? '—')}</span>
                                                            <svg className="h-3 w-3 text-gray-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                                            </svg>
                                                            <span className="text-green-600 font-medium">{Array.isArray(c.newValue) ? c.newValue.join(', ') : String(c.newValue ?? '—')}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </div>
            )}

            {/* Count footer */}
            {!loading && filtered.length > 0 && (
                <p className="text-xs text-gray-400 text-right">
                    Showing {filtered.length} of {logs.length} log{logs.length !== 1 ? 's' : ''}
                </p>
            )}
        </div>
    )
}

export default SystemLogsPage
