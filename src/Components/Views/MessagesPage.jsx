import { useState, useMemo } from 'react'
import { useMessages } from '../../data/useMessages'
import { useMembers } from '../../data/useMembers'
import { useUser } from '../../data/useUser'
import { useDepartmentRoles } from '../../data/useDepartmentRoles'
import { formatDateTime, timeAgo } from '../../data/dateUtils'
import * as api from '../../data/api'

const CHANNELS = ['General Chat', 'Direct Messages', 'Attendance Alerts']

function MessagesPage() {
    const { messages, resolveMessage, deleteMessages, addGeneralMessage, addDirectMessage } = useMessages()
    const { members } = useMembers()
    const { user, role, permissions } = useUser()
    const { departmentRoles } = useDepartmentRoles()

    const [activeChannel, setActiveChannel] = useState('General Chat')
    const [composeText, setComposeText] = useState('')
    const [directRecipient, setDirectRecipient] = useState('')
    const [expandedIds, setExpandedIds] = useState(new Set())
    const [selectedIds, setSelectedIds] = useState(new Set())
    const [systemLogs, setSystemLogs] = useState([])
    const [logsLoaded, setLogsLoaded] = useState(false)
    const [logsRevealed, setLogsRevealed] = useState(false)

    const canViewLogs = permissions?.canViewSystemLogs
    const allChannels = canViewLogs ? [...CHANNELS, 'System Logs'] : CHANNELS

    // ── Filtered messages per channel ──
    const generalMessages = useMemo(
        () => messages.filter(m => m.type === 'general_chat' || m.type === 'manual'),
        [messages]
    )
    const directMessages = useMemo(
        () => messages.filter(m => m.type === 'leader_direct'),
        [messages]
    )
    const alertMessages = useMemo(
        () => messages.filter(m => m.type === 'attendance_alert'),
        [messages]
    )

    const channelCounts = useMemo(() => ({
        'General Chat': generalMessages.filter(m => m.status === 'pending').length,
        'Direct Messages': directMessages.filter(m => m.status === 'pending').length,
        'Attendance Alerts': alertMessages.filter(m => m.status === 'pending').length,
    }), [generalMessages, directMessages, alertMessages])

    // System users who can be DMd
    const systemLeaders = useMemo(() => {
        const leaderIds = new Set()
        for (const dept of Object.values(departmentRoles)) {
            if (dept.lead?.id) leaderIds.add(dept.lead.id)
            if (dept.sublead?.id) leaderIds.add(dept.sublead.id)
        }
        const systemDepts = ['New Believers', 'Follow Up', 'Admin']
        return members.filter(m =>
            m.memberType === 'Serving' &&
            (leaderIds.has(m.id) || m.departments.some(d => systemDepts.includes(d)))
        )
    }, [members, departmentRoles])

    function toggleExpand(id) {
        setExpandedIds(prev => {
            const next = new Set(prev)
            next.has(id) ? next.delete(id) : next.add(id)
            return next
        })
    }

    function toggleSelect(id) {
        setSelectedIds(prev => {
            const next = new Set(prev)
            next.has(id) ? next.delete(id) : next.add(id)
            return next
        })
    }

    function handleBatchDelete() {
        if (selectedIds.size > 0) {
            deleteMessages([...selectedIds])
            setSelectedIds(new Set())
        }
    }

    function handleBatchResolve() {
        for (const id of selectedIds) resolveMessage(id, user.name)
        setSelectedIds(new Set())
    }

    async function handleSendGeneral(e) {
        e.preventDefault()
        if (!composeText.trim()) return
        await addGeneralMessage(composeText.trim())
        setComposeText('')
    }

    async function handleSendDirect(e) {
        e.preventDefault()
        if (!composeText.trim() || !directRecipient) return
        const recipient = systemLeaders.find(m => m.id === directRecipient)
        if (!recipient) return
        await addDirectMessage({
            recipientId: recipient.id,
            recipientName: recipient.name,
            message: composeText.trim(),
        })
        setComposeText('')
        setDirectRecipient('')
    }

    async function loadSystemLogs(reveal) {
        try {
            const logs = await api.fetchSystemLogs(reveal)
            setSystemLogs(logs)
            setLogsLoaded(true)
            setLogsRevealed(reveal)
        } catch (err) {
            console.error('Failed to load system logs:', err)
        }
    }

    // ── Card renderer ──
    function renderMessageCard(msg, opts = {}) {
        const { showResolve = true, showDelete = true } = opts
        const isExpanded = expandedIds.has(msg.id)
        const isSelected = selectedIds.has(msg.id)
        const initials = (msg.senderName || msg.memberName || '?').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()

        const typeColors = {
            attendance_alert: 'bg-red-50 text-red-600 border-red-200',
            leader_direct: 'bg-purple-50 text-purple-600 border-purple-200',
            general_chat: 'bg-blue-50 text-blue-600 border-blue-200',
            manual: 'bg-gray-50 text-gray-600 border-gray-200',
        }
        const typeLabels = {
            attendance_alert: 'Attendance Alert',
            leader_direct: 'Direct Message',
            general_chat: 'General',
            manual: 'Manual',
        }

        return (
            <div
                key={msg.id}
                className={`rounded-xl border p-4 transition-all bg-white ${isExpanded ? 'shadow-md' : 'hover:shadow-sm'} ${isSelected ? 'ring-2 ring-blue-400' : ''}`}
            >
                <div className="flex items-start gap-3">
                    <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelect(msg.id)}
                        className="mt-1 h-4 w-4 rounded border-gray-300"
                    />
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white ${
                        msg.type === 'attendance_alert' ? 'bg-red-400' :
                        msg.type === 'leader_direct' ? 'bg-purple-400' : 'bg-blue-400'
                    }`}>
                        {initials}
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-gray-800">{msg.senderName || msg.memberName}</span>
                            <span className={`inline-block rounded-full border px-2 py-0.5 text-xs font-medium ${typeColors[msg.type] || typeColors.manual}`}>
                                {typeLabels[msg.type] || msg.type}
                            </span>
                            <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                                msg.status === 'pending' ? 'bg-yellow-50 text-yellow-600 border border-yellow-200' :
                                'bg-green-50 text-green-600 border border-green-200'
                            }`}>
                                {msg.status}
                            </span>
                            {msg.type === 'leader_direct' && msg.recipientName && (
                                <span className="text-xs text-gray-400">→ {msg.recipientName}</span>
                            )}
                            {msg.senderDepartment && (
                                <span className="text-xs text-gray-400">({msg.senderDepartment})</span>
                            )}
                        </div>
                        <p className="text-xs text-gray-400 mt-0.5">{formatDateTime(msg.createdAt)}</p>

                        {msg.type === 'attendance_alert' ? (
                            <div onClick={() => toggleExpand(msg.id)} className="mt-2 cursor-pointer">
                                {isExpanded ? (
                                    <div className="space-y-2">
                                        <p className="text-sm text-gray-700 whitespace-pre-wrap">{msg.message}</p>
                                        {msg.email && <p className="text-xs text-gray-400">Email: {msg.email}</p>}
                                        {msg.phone && <p className="text-xs text-gray-400">Phone: {msg.phone}</p>}
                                        {msg.department && <p className="text-xs text-gray-400">Department: {msg.department}</p>}
                                        {msg.resolvedBy && (
                                            <p className="text-xs text-green-600">Resolved by {msg.resolvedBy} · {timeAgo(msg.resolvedAt)}</p>
                                        )}
                                    </div>
                                ) : (
                                    <p className="text-sm text-gray-500 truncate">{msg.message}</p>
                                )}
                                <p className="text-xs text-blue-500 mt-1">{isExpanded ? 'Click to collapse' : 'Click to expand details'}</p>
                            </div>
                        ) : (
                            <p className="mt-2 text-sm text-gray-700 whitespace-pre-wrap">{msg.message}</p>
                        )}

                        <div className="mt-3 flex gap-2">
                            {showResolve && msg.status === 'pending' && msg.type === 'attendance_alert' && (
                                <button
                                    onClick={() => resolveMessage(msg.id, user.name)}
                                    className="rounded-lg bg-green-50 px-3 py-1 text-xs font-medium text-green-600 hover:bg-green-100 border border-green-200"
                                >
                                    Resolve
                                </button>
                            )}
                            {showDelete && (
                                <button
                                    onClick={() => deleteMessages([msg.id])}
                                    className="rounded-lg bg-red-50 px-3 py-1 text-xs font-medium text-red-500 hover:bg-red-100 border border-red-200"
                                >
                                    Delete
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    function renderSystemLogCard(msg) {
        return (
            <div key={msg.id || msg._id} className="rounded-xl border bg-gray-50 p-4">
                <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-gray-600">{msg.memberName}</span>
                    <span className="text-xs text-gray-400">{msg.type}</span>
                    <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                        msg.status === 'pending' ? 'bg-yellow-50 text-yellow-600 border border-yellow-200' : 'bg-green-50 text-green-600 border border-green-200'
                    }`}>
                        {msg.status}
                    </span>
                    {msg.senderName && <span className="text-xs text-gray-400">from: {msg.senderName}</span>}
                    {msg.recipientName && <span className="text-xs text-gray-400">to: {msg.recipientName}</span>}
                </div>
                <p className="text-xs text-gray-400 mt-0.5">{formatDateTime(msg.createdAt)}</p>
                <p className="mt-1 text-sm text-gray-600">{msg.message}</p>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-semibold text-blue-900">Messages</h2>
                <p className="text-sm text-gray-500">Communication hub — general chat, direct messages, and attendance alerts</p>
            </div>

            {/* Channel tabs */}
            <div className="flex gap-2 overflow-x-auto border-b border-gray-200 pb-px">
                {allChannels.map(ch => (
                    <button
                        key={ch}
                        onClick={() => {
                            setActiveChannel(ch)
                            setSelectedIds(new Set())
                            if (ch === 'System Logs' && !logsLoaded) loadSystemLogs(false)
                        }}
                        className={`relative whitespace-nowrap rounded-t-lg px-4 py-2.5 text-sm font-medium transition-colors ${
                            activeChannel === ch
                                ? 'bg-white text-blue-600 border border-b-0 border-gray-200 -mb-px'
                                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                        }`}
                    >
                        {ch}
                        {channelCounts[ch] > 0 && (
                            <span className="ml-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs text-white font-bold">
                                {channelCounts[ch]}
                            </span>
                        )}
                    </button>
                ))}
            </div>

            {/* Batch actions */}
            {activeChannel !== 'System Logs' && selectedIds.size > 0 && (
                <div className="flex items-center gap-3 rounded-lg bg-blue-50 px-4 py-2 border border-blue-200">
                    <span className="text-sm font-medium text-blue-700">{selectedIds.size} selected</span>
                    {activeChannel === 'Attendance Alerts' && (
                        <button onClick={handleBatchResolve} className="text-sm text-green-600 hover:text-green-700 font-medium">Resolve All</button>
                    )}
                    <button onClick={handleBatchDelete} className="text-sm text-red-500 hover:text-red-600 font-medium">Delete</button>
                    <button onClick={() => setSelectedIds(new Set())} className="text-sm text-gray-400 hover:text-gray-600">Clear</button>
                </div>
            )}

            {/* General Chat */}
            {activeChannel === 'General Chat' && (
                <div className="space-y-3">
                    {generalMessages.length === 0 ? (
                        <div className="rounded-xl bg-white p-12 text-center text-gray-400">No messages yet. Start the conversation below.</div>
                    ) : (
                        generalMessages.map(msg => renderMessageCard(msg, { showResolve: false }))
                    )}
                    <form onSubmit={handleSendGeneral} className="flex flex-col sm:flex-row gap-2 rounded-xl bg-white border border-gray-200 p-3">
                        <input
                            type="text"
                            value={composeText}
                            onChange={e => setComposeText(e.target.value)}
                            placeholder="Type a message for everyone..."
                            className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                        />
                        <button
                            type="submit"
                            disabled={!composeText.trim()}
                            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors w-full sm:w-auto"
                        >
                            Send
                        </button>
                    </form>
                </div>
            )}

            {/* Direct Messages */}
            {activeChannel === 'Direct Messages' && (
                <div className="space-y-3">
                    {directMessages.length === 0 ? (
                        <div className="rounded-xl bg-white p-12 text-center text-gray-400">No direct messages. Send one below.</div>
                    ) : (
                        directMessages.map(msg => renderMessageCard(msg, { showResolve: false }))
                    )}
                    <form onSubmit={handleSendDirect} className="space-y-2 rounded-xl bg-white border border-gray-200 p-4">
                        <p className="text-xs font-semibold text-purple-600 uppercase tracking-wide">Send Direct Message</p>
                        <select
                            value={directRecipient}
                            onChange={e => setDirectRecipient(e.target.value)}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
                        >
                            <option value="">Select a leader or team member...</option>
                            {systemLeaders.filter(m => m.name !== user?.name).map(m => (
                                <option key={m.id} value={m.id}>
                                    {m.name} — {m.departments.join(', ') || 'No dept'}
                                </option>
                            ))}
                        </select>
                        <div className="flex flex-col sm:flex-row gap-2">
                            <input
                                type="text"
                                value={composeText}
                                onChange={e => setComposeText(e.target.value)}
                                placeholder="Type your message..."
                                className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
                            />
                            <button
                                type="submit"
                                disabled={!composeText.trim() || !directRecipient}
                                className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors w-full sm:w-auto"
                            >
                                Send
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Attendance Alerts */}
            {activeChannel === 'Attendance Alerts' && (
                <div className="space-y-3">
                    <div className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-700 border border-amber-200">
                        Attendance alerts are auto-generated when serving members are absent 2+ weeks. Click an alert to expand details. Notifications will be handled via AWS SNS.
                    </div>
                    {alertMessages.length === 0 ? (
                        <div className="rounded-xl bg-white p-12 text-center text-gray-400">No attendance alerts at this time.</div>
                    ) : (
                        <>
                            {alertMessages.length > 5 && (
                                <p className="text-xs text-gray-500">Showing 5 of {alertMessages.length} alerts</p>
                            )}
                            {alertMessages.slice(0, 5).map(msg => renderMessageCard(msg, { showResolve: true }))}
                        </>
                    )}
                </div>
            )}

            {/* System Logs */}
            {activeChannel === 'System Logs' && canViewLogs && (
                <div className="space-y-3">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-500">
                            {logsRevealed ? 'Showing full details' : 'Names and contact info are anonymized'}
                        </p>
                        <button
                            onClick={() => loadSystemLogs(!logsRevealed)}
                            className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition-colors ${
                                logsRevealed
                                    ? 'bg-gray-100 text-gray-600 border-gray-300 hover:bg-gray-200'
                                    : 'bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-100'
                            }`}
                        >
                            {logsRevealed ? 'Hide Details' : 'Reveal Details'}
                        </button>
                    </div>
                    {!logsLoaded ? (
                        <div className="rounded-xl bg-white p-12 text-center text-gray-400">Loading logs...</div>
                    ) : systemLogs.length === 0 ? (
                        <div className="rounded-xl bg-white p-12 text-center text-gray-400">No messages in the system.</div>
                    ) : (
                        systemLogs.map(msg => renderSystemLogCard(msg))
                    )}
                </div>
            )}
        </div>
    )
}

export default MessagesPage
