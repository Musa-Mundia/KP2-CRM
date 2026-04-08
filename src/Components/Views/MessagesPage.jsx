import { useState, useMemo } from 'react'
import { useMessages } from '../../data/useMessages'
import { useMembers } from '../../data/useMembers'
import { useUser } from '../../data/useUser'
import { formatDateTime, timeAgo } from '../../data/dateUtils'

const AVATAR_COLORS = [
    'bg-blue-500',
    'bg-purple-500',
    'bg-amber-500',
    'bg-teal-500',
    'bg-rose-500',
]

const STATUS_STYLES = {
    pending: 'bg-amber-50 text-amber-600 border-amber-200',
    resolved: 'bg-green-50 text-green-600 border-green-200',
    sent: 'bg-blue-50 text-blue-600 border-blue-200',
}

const FILTER_TABS = ['all', 'pending', 'resolved', 'sent']

function getInitials(name) {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
}

function MessagesPage() {
    const { messages, resolveMessage, deleteMessages, sendMessage, addManualMessage } = useMessages()
    const { members } = useMembers()
    const { user } = useUser()

    const [filter, setFilter] = useState('all')
    const [selected, setSelected] = useState(new Set())
    const [showCompose, setShowCompose] = useState(false)
    const [composeForm, setComposeForm] = useState({ memberId: '', message: '', template: 'custom' })
    const [expandedId, setExpandedId] = useState(null)

    const filtered = useMemo(() => {
        if (filter === 'all') return messages
        return messages.filter(m => m.status === filter)
    }, [messages, filter])

    const counts = useMemo(() => ({
        all: messages.length,
        pending: messages.filter(m => m.status === 'pending').length,
        resolved: messages.filter(m => m.status === 'resolved').length,
        sent: messages.filter(m => m.status === 'sent').length,
    }), [messages])

    function toggleSelect(id) {
        setSelected(prev => {
            const next = new Set(prev)
            if (next.has(id)) next.delete(id)
            else next.add(id)
            return next
        })
    }

    function toggleSelectAll() {
        if (selected.size === filtered.length) {
            setSelected(new Set())
        } else {
            setSelected(new Set(filtered.map(m => m.id)))
        }
    }

    function handleDeleteSelected() {
        deleteMessages([...selected])
        setSelected(new Set())
    }

    function handleResolveSelected() {
        for (const id of selected) {
            resolveMessage(id, user?.name ?? 'Admin')
        }
        setSelected(new Set())
    }

    function handleCompose(e) {
        e.preventDefault()
        const memberId = Number(composeForm.memberId)
        if (!memberId || !composeForm.message.trim()) return
        addManualMessage(memberId, composeForm.message)
        setComposeForm({ memberId: '', message: '', template: 'custom' })
        setShowCompose(false)
    }

    function handleTemplateChange(template) {
        let message = ''
        if (template === 'attendance_followup') {
            const member = members.find(m => m.id === Number(composeForm.memberId))
            message = member
                ? `Dear ${member.name}, we noticed you have been absent from recent services. We care about you and would love to see you back. Please let us know if there is anything we can do to help.`
                : 'We noticed you have been absent from recent services. We care about you and would love to see you back.'
        }
        setComposeForm(prev => ({ ...prev, template, message }))
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-semibold text-blue-900">
                        Messages <span className="text-lg font-normal text-gray-500">( Total : {messages.length} )</span>
                    </h2>
                    <p className="text-sm text-gray-500 mt-0.5">
                        Review and manage attendance alerts and notifications
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    {selected.size > 0 && (
                        <button
                            onClick={handleDeleteSelected}
                            className="rounded-lg border border-red-300 bg-red-50 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-100 transition-colors"
                        >
                            Delete Selected ({selected.size})
                        </button>
                    )}
                    <button
                        onClick={() => setShowCompose(true)}
                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
                    >
                        + Compose Message
                    </button>
                </div>
            </div>

            {/* AWS info banner */}
            <div className="rounded-xl bg-blue-50 border border-blue-200 px-6 py-4">
                <h4 className="text-sm font-semibold text-blue-800 mb-1">Messaging System</h4>
                <p className="text-xs text-blue-700">
                    Attendance alerts are automatically generated when members are absent for 2+ consecutive weeks.
                    Resolve alerts after following up with the member. Messages will be delivered via SMS and email once the AWS backend is connected.
                </p>
            </div>

            {/* Filter tabs */}
            <div className="flex flex-wrap items-center gap-2">
                {FILTER_TABS.map(tab => (
                    <button
                        key={tab}
                        onClick={() => { setFilter(tab); setSelected(new Set()) }}
                        className={`rounded-full px-4 py-1.5 text-sm font-medium border transition-colors
                            ${filter === tab
                                ? 'bg-blue-600 text-white border-blue-600'
                                : 'bg-white text-gray-600 border-gray-200 hover:border-blue-400'
                            }`}
                    >
                        {tab.charAt(0).toUpperCase() + tab.slice(1)} ({counts[tab]})
                    </button>
                ))}

                {selected.size > 0 && (
                    <>
                        <div className="ml-auto flex items-center gap-2">
                            <button
                                onClick={toggleSelectAll}
                                className="rounded-full border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors"
                            >
                                {selected.size === filtered.length ? 'Deselect All' : 'Select All'}
                            </button>
                            <button
                                onClick={handleResolveSelected}
                                className="rounded-full border border-green-300 bg-green-50 px-3 py-1.5 text-sm font-medium text-green-700 hover:bg-green-100 transition-colors"
                            >
                                Resolve Selected
                            </button>
                        </div>
                    </>
                )}
            </div>

            {/* Compose modal */}
            {showCompose && (
                <div className="rounded-xl bg-white shadow-sm border border-gray-200 p-6">
                    <h4 className="text-sm font-semibold text-gray-800 mb-4">Compose Message</h4>
                    <form onSubmit={handleCompose} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1">Member</label>
                                <select
                                    value={composeForm.memberId}
                                    onChange={e => setComposeForm(prev => ({ ...prev, memberId: e.target.value }))}
                                    required
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="">Select a member...</option>
                                    {members.map(m => (
                                        <option key={m.id} value={m.id}>{m.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1">Template</label>
                                <select
                                    value={composeForm.template}
                                    onChange={e => handleTemplateChange(e.target.value)}
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="custom">Custom Message</option>
                                    <option value="attendance_followup">Attendance Follow-up</option>
                                </select>
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">Message</label>
                            <textarea
                                value={composeForm.message}
                                onChange={e => setComposeForm(prev => ({ ...prev, message: e.target.value }))}
                                rows={3}
                                required
                                placeholder="Type your message..."
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                            />
                        </div>
                        <div className="rounded-lg bg-gray-50 border border-dashed border-gray-300 px-4 py-3">
                            <p className="text-xs text-gray-400">
                                SMS/Email delivery will be enabled when the AWS backend (SNS + SES) is connected.
                                For now, messages are logged locally for follow-up tracking.
                            </p>
                        </div>
                        <div className="flex items-center justify-end gap-3 pt-2 border-t border-gray-100">
                            <button
                                type="button"
                                onClick={() => setShowCompose(false)}
                                className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
                            >
                                Create Message
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Messages list */}
            {filtered.length === 0 ? (
                <div className="rounded-xl bg-white shadow-sm border border-gray-200 p-12 text-center">
                    <p className="text-sm font-medium text-gray-500 mb-1">No messages</p>
                    <p className="text-xs text-gray-400">
                        {filter === 'all'
                            ? 'Attendance alerts will appear here when members are flagged for follow-up.'
                            : `No ${filter} messages at this time.`
                        }
                    </p>
                </div>
            ) : (
                <div className="space-y-3">
                    {filtered.map(msg => {
                        const avatarColor = AVATAR_COLORS[msg.memberId % AVATAR_COLORS.length]
                        const isExpanded = expandedId === msg.id
                        return (
                            <div key={msg.id} className="rounded-xl bg-white shadow-sm border border-gray-200 px-6 py-4">
                                <div className="flex items-start gap-4">
                                    {/* Checkbox */}
                                    <label className="flex items-center pt-1 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={selected.has(msg.id)}
                                            onChange={() => toggleSelect(msg.id)}
                                            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                                        />
                                    </label>

                                    {/* Avatar */}
                                    <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-white text-sm font-bold ${avatarColor}`}>
                                        {getInitials(msg.memberName)}
                                    </div>

                                    {/* Content */}
                                    <div className="flex-1 min-w-0">
                                        {/* Top row: date + contact badges */}
                                        <div className="flex flex-wrap items-center gap-2 text-xs text-gray-400 mb-2">
                                            <span>{formatDateTime(msg.createdAt)}</span>
                                            {msg.email && (
                                                <span className="rounded-full bg-blue-600 px-2.5 py-0.5 text-[11px] font-medium text-white">
                                                    {msg.email}
                                                </span>
                                            )}
                                            {msg.phone && (
                                                <span className="rounded-full bg-green-600 px-2.5 py-0.5 text-[11px] font-medium text-white">
                                                    {msg.phone}
                                                </span>
                                            )}
                                        </div>

                                        {/* Name + status */}
                                        <div className="flex items-center gap-2 mb-1">
                                            <h4 className="text-sm font-semibold text-gray-800">{msg.memberName}</h4>
                                            <span className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${STATUS_STYLES[msg.status]}`}>
                                                {msg.status}
                                            </span>
                                            {msg.type === 'attendance_alert' && (
                                                <span className="rounded-full bg-red-50 text-red-500 border border-red-200 px-2 py-0.5 text-[10px] font-medium">
                                                    attendance alert
                                                </span>
                                            )}
                                        </div>

                                        {/* Message preview / full */}
                                        <p className="text-xs text-gray-500 leading-relaxed">
                                            {isExpanded ? msg.message : msg.message.length > 150 ? msg.message.slice(0, 150) + '...' : msg.message}
                                            {msg.message.length > 150 && (
                                                <button
                                                    onClick={() => setExpandedId(isExpanded ? null : msg.id)}
                                                    className="text-amber-600 font-semibold ml-1 hover:underline"
                                                >
                                                    {isExpanded ? 'Show Less' : 'Read More'}
                                                </button>
                                            )}
                                        </p>

                                        {/* Resolved info */}
                                        {msg.resolvedAt && (
                                            <p className="text-[11px] text-green-600 mt-1.5">
                                                Resolved by {msg.resolvedBy} · {timeAgo(msg.resolvedAt)}
                                            </p>
                                        )}
                                    </div>

                                    {/* Actions */}
                                    <div className="flex flex-shrink-0 items-center gap-2">
                                        {msg.status === 'pending' && (
                                            <>
                                                <button
                                                    onClick={() => resolveMessage(msg.id, user?.name ?? 'Admin')}
                                                    className="rounded-lg border border-green-300 bg-green-50 px-3 py-1.5 text-xs font-medium text-green-700 hover:bg-green-100 transition-colors"
                                                    title="Mark as resolved"
                                                >
                                                    Resolve
                                                </button>
                                                <button
                                                    onClick={() => sendMessage(msg.id)}
                                                    className="rounded-lg border border-blue-300 bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-100 transition-colors"
                                                    title="Send via SMS/Email (stub)"
                                                >
                                                    Send
                                                </button>
                                            </>
                                        )}
                                        <button
                                            onClick={() => deleteMessages([msg.id])}
                                            className="rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-500 hover:bg-red-50 transition-colors"
                                            title="Delete message"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    )
}

export default MessagesPage
