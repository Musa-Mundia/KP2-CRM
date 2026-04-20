import { useState, useMemo, useRef, useEffect } from 'react'
import { useMessages } from '../../data/useMessages'
import { useMembers } from '../../data/useMembers'
import { useUser } from '../../data/useUser'
import { useDepartmentRoles } from '../../data/useDepartmentRoles'
import { timeAgo } from '../../data/dateUtils'

// ── Tag colors ──
const TAG_STYLES = {
    attendance_alert: 'bg-red-50 text-red-600 border border-red-200',
    leader_direct: 'bg-purple-50 text-purple-600 border border-purple-200',
    general_chat: 'bg-blue-50 text-blue-600 border border-blue-200',
    manual: 'bg-gray-100 text-gray-600 border border-gray-200',
    pending: 'bg-yellow-50 text-yellow-600 border border-yellow-200',
    resolved: 'bg-green-50 text-green-600 border border-green-200',
}

const TAG_LABELS = {
    attendance_alert: 'Alert',
    leader_direct: 'Direct',
    general_chat: 'General',
    manual: 'Manual',
}

const AVATAR_COLORS = [
    'bg-blue-500', 'bg-purple-500', 'bg-green-500', 'bg-orange-500',
    'bg-pink-500', 'bg-teal-500', 'bg-indigo-500', 'bg-red-400',
]

function getAvatarColor(name) {
    let hash = 0
    for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash)
    return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length]
}

function getInitials(name) {
    return (name || '?').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
}

// ── Channel definitions ──
const CHANNEL_GENERAL = { id: '__general__', name: 'General Chat', type: 'channel' }
const CHANNEL_ALERTS = { id: '__alerts__', name: 'Attendance Alerts', type: 'channel' }

function MessagesPage() {
    const { messages, resolveMessage, deleteMessages, addGeneralMessage, addDirectMessage } = useMessages()
    const { members } = useMembers()
    const { user, role } = useUser()
    const { departmentRoles } = useDepartmentRoles()

    const [selectedConvo, setSelectedConvo] = useState(CHANNEL_GENERAL.id)
    const [search, setSearch] = useState('')
    const [composeText, setComposeText] = useState('')
    const [pendingDm, setPendingDm] = useState(null) // { recipientId, recipientName, recipientDepartments }
    const [recipientSearch, setRecipientSearch] = useState('')
    const [mobilePanel, setMobilePanel] = useState('list')
    const chatEndRef = useRef(null)

    // ── Categorize messages ──
    const generalMessages = useMemo(
        () => messages.filter(m => m.type === 'general_chat' || m.type === 'manual').sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)),
        [messages]
    )
    const directMessages = useMemo(
        () => messages.filter(m => m.type === 'leader_direct').sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)),
        [messages]
    )
    const alertMessages = useMemo(
        () => messages.filter(m => m.type === 'attendance_alert').sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
        [messages]
    )

    // ── Group DMs into conversations by the other party ──
    const dmConversations = useMemo(() => {
        const convos = {}
        for (const msg of directMessages) {
            const isSender = msg.senderName === user?.name
            const otherName = isSender ? msg.recipientName : msg.senderName
            const otherId = isSender ? msg.recipientId : msg.memberId
            const key = otherName || otherId || 'unknown'
            if (!convos[key]) {
                convos[key] = { id: `dm_${key}`, name: otherName || 'Unknown', type: 'dm', messages: [], lastTime: null }
            }
            convos[key].messages.push(msg)
            const t = new Date(msg.createdAt).getTime()
            if (!convos[key].lastTime || t > convos[key].lastTime) convos[key].lastTime = t
        }
        return Object.values(convos).sort((a, b) => (b.lastTime || 0) - (a.lastTime || 0))
    }, [directMessages, user])

    // ── Build conversation list ──
    const conversations = useMemo(() => {
        const list = []

        // General Chat
        const lastGeneral = generalMessages[generalMessages.length - 1]
        list.push({
            ...CHANNEL_GENERAL,
            lastMessage: lastGeneral?.message || 'No messages yet',
            lastSender: lastGeneral?.senderName || '',
            lastTime: lastGeneral?.createdAt,
            unread: generalMessages.filter(m => m.status === 'pending').length,
            tags: ['general_chat'],
        })

        // Pending DM (draft conversation not yet sent)
        if (pendingDm) {
            list.push({
                id: '__pending_dm__',
                name: pendingDm.recipientName,
                type: 'dm',
                lastMessage: 'New conversation',
                lastSender: '',
                lastTime: new Date().toISOString(),
                unread: 0,
                tags: ['leader_direct'],
                isPending: true,
            })
        }

        // DM conversations
        for (const convo of dmConversations) {
            const lastMsg = convo.messages[convo.messages.length - 1]
            list.push({
                id: convo.id,
                name: convo.name,
                type: 'dm',
                lastMessage: lastMsg?.message || '',
                lastSender: lastMsg?.senderName || '',
                lastTime: lastMsg?.createdAt,
                unread: convo.messages.filter(m => m.status === 'pending').length,
                tags: ['leader_direct'],
            })
        }

        // Attendance Alerts
        const lastAlert = alertMessages[0]
        list.push({
            ...CHANNEL_ALERTS,
            lastMessage: lastAlert?.message || 'No alerts',
            lastSender: lastAlert?.memberName || '',
            lastTime: lastAlert?.createdAt,
            unread: alertMessages.filter(m => m.status === 'pending').length,
            tags: ['attendance_alert'],
        })

        return list
    }, [generalMessages, dmConversations, alertMessages, pendingDm])

    // ── Filtered conversation list ──
    const filteredConversations = useMemo(() => {
        if (!search.trim()) return conversations
        const q = search.toLowerCase()
        return conversations.filter(c =>
            c.name.toLowerCase().includes(q) ||
            c.lastMessage?.toLowerCase().includes(q) ||
            c.lastSender?.toLowerCase().includes(q)
        )
    }, [conversations, search])

    // ── Get active conversation's messages ──
    const activeMessages = useMemo(() => {
        if (selectedConvo === CHANNEL_GENERAL.id) return generalMessages
        if (selectedConvo === CHANNEL_ALERTS.id) return alertMessages
        if (selectedConvo === '__pending_dm__' || selectedConvo === '__new_dm_picker__') return []
        const dm = dmConversations.find(c => c.id === selectedConvo)
        return dm ? dm.messages.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)) : []
    }, [selectedConvo, generalMessages, alertMessages, dmConversations])

    // ── Derive active conversation info ──
    const activeConvo = useMemo(() => {
        if (selectedConvo === '__pending_dm__' && pendingDm) {
            return { id: '__pending_dm__', name: pendingDm.recipientName, type: 'dm' }
        }
        if (selectedConvo === '__new_dm_picker__') {
            return { id: '__new_dm_picker__', name: 'New Message', type: 'picker' }
        }
        return conversations.find(c => c.id === selectedConvo) || conversations[0]
    }, [selectedConvo, pendingDm, conversations])

    // ── DM recipients — role-aware filtering ──
    const dmRecipients = useMemo(() => {
        // Step 1: Compute all platform users (leaders/subleads + NB/FU/Admin members)
        const leaderIds = new Set()
        for (const dept of Object.values(departmentRoles)) {
            if (dept.lead?.id) leaderIds.add(dept.lead.id)
            if (dept.sublead?.id) leaderIds.add(dept.sublead.id)
        }
        const systemDepts = ['New Believers', 'Follow Up', 'Admin']
        const allPlatformUsers = members.filter(m =>
            m.memberType === 'Serving' &&
            (leaderIds.has(m.id) || m.departments.some(d => systemDepts.includes(d)))
        )

        // Step 2: Filter based on current user's role
        const soulDepts = ['New Believers', 'Follow Up']

        if (role === 'nb_member' || role === 'followup_member') {
            // NB/FU members can only DM within NB + FU scope (members + leaders of those depts)
            return allPlatformUsers.filter(m =>
                m.departments.some(d => soulDepts.includes(d))
            )
        }

        // Leaders, admins, org heads → all platform users
        return allPlatformUsers
    }, [members, departmentRoles, role])

    // ── Filtered recipient list for inline picker ──
    const filteredRecipients = useMemo(() => {
        const available = dmRecipients.filter(m => m.name !== user?.name)
        if (!recipientSearch.trim()) return available
        const q = recipientSearch.toLowerCase()
        return available.filter(m =>
            m.name.toLowerCase().includes(q) ||
            m.departments.some(d => d.toLowerCase().includes(q))
        )
    }, [dmRecipients, user, recipientSearch])

    // ── Auto-scroll chat to bottom ──
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [activeMessages, selectedConvo])

    // ── Send handler ──
    async function handleSend(e) {
        e.preventDefault()
        if (!composeText.trim()) return

        if (selectedConvo === '__pending_dm__' && pendingDm) {
            await addDirectMessage({
                recipientId: pendingDm.recipientId,
                recipientName: pendingDm.recipientName,
                message: composeText.trim(),
            })
            setComposeText('')
            const recipientName = pendingDm.recipientName
            setPendingDm(null)
            setTimeout(() => setSelectedConvo(`dm_${recipientName}`), 100)
            return
        }

        if (selectedConvo === CHANNEL_GENERAL.id) {
            await addGeneralMessage(composeText.trim())
        } else if (selectedConvo.startsWith('dm_')) {
            const convo = dmConversations.find(c => c.id === selectedConvo)
            if (!convo) return
            const lastMsg = convo.messages[convo.messages.length - 1]
            const recipientId = lastMsg.senderName === user?.name ? lastMsg.recipientId : lastMsg.memberId
            const recipientName = convo.name
            await addDirectMessage({ recipientId, recipientName, message: composeText.trim() })
        }
        setComposeText('')
    }

    function selectConvo(id) {
        setSelectedConvo(id)
        setMobilePanel('chat')
        // Clear pending DM if navigating away
        if (id !== '__pending_dm__' && id !== '__new_dm_picker__') {
            setPendingDm(null)
            setRecipientSearch('')
        }
    }

    function startDmWith(member) {
        const existing = dmConversations.find(c => c.name === member.name)
        if (existing) {
            selectConvo(existing.id)
        } else if (member.name !== user?.name) {
            setPendingDm({
                recipientId: member.id,
                recipientName: member.name,
                recipientDepartments: member.departments,
            })
            setSelectedConvo('__pending_dm__')
            setMobilePanel('chat')
            setRecipientSearch('')
        }
    }

    function openRecipientPicker() {
        setSelectedConvo('__new_dm_picker__')
        setPendingDm(null)
        setRecipientSearch('')
        setMobilePanel('chat')
    }

    const canCompose = selectedConvo === CHANNEL_GENERAL.id
        || selectedConvo.startsWith('dm_')
        || selectedConvo === '__pending_dm__'

    // ── Total unread ──
    const totalUnread = useMemo(
        () => messages.filter(m => m.status === 'pending').length,
        [messages]
    )

    return (
        <div className="flex h-[calc(100vh-8rem)] rounded-2xl bg-white shadow-sm border border-gray-200 overflow-hidden">
            {/* ════════════ LEFT PANEL — Conversation List ════════════ */}
            <div className={`w-full md:w-80 lg:w-96 border-r border-gray-200 flex flex-col shrink-0 ${mobilePanel !== 'list' ? 'hidden md:flex' : 'flex'}`}>
                {/* Header */}
                <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                    <div className="flex items-center gap-2">
                        <h2 className="text-lg font-semibold text-gray-900">Messages</h2>
                        {totalUnread > 0 && (
                            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1.5 text-xs font-bold text-white">
                                {totalUnread}
                            </span>
                        )}
                    </div>
                    <button
                        onClick={openRecipientPicker}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                        title="New message"
                    >
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                        </svg>
                    </button>
                </div>

                {/* Search */}
                <div className="px-4 py-3">
                    <div className="relative">
                        <svg className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <input
                            type="text"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Search messages"
                            className="w-full rounded-lg bg-gray-100 py-2 pl-10 pr-3 text-sm text-gray-700 placeholder-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-400 transition-colors"
                        />
                    </div>
                </div>

                {/* Conversation list */}
                <div className="flex-1 overflow-y-auto">
                    {filteredConversations.map(convo => (
                        <button
                            key={convo.id}
                            onClick={() => selectConvo(convo.id)}
                            className={`w-full flex items-start gap-3 px-4 py-3 text-left transition-colors border-l-3 ${
                                selectedConvo === convo.id
                                    ? 'bg-blue-50 border-l-blue-600'
                                    : 'border-l-transparent hover:bg-gray-50'
                            }`}
                        >
                            {/* Avatar */}
                            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white ${
                                convo.type === 'channel'
                                    ? convo.id === CHANNEL_ALERTS.id ? 'bg-red-400' : 'bg-blue-500'
                                    : getAvatarColor(convo.name)
                            }`}>
                                {convo.type === 'channel'
                                    ? convo.id === CHANNEL_ALERTS.id ? '!' : '#'
                                    : getInitials(convo.name)
                                }
                            </div>

                            {/* Content */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-2">
                                    <span className={`text-sm truncate ${selectedConvo === convo.id ? 'font-semibold text-gray-900' : 'font-medium text-gray-800'}`}>
                                        {convo.name}
                                    </span>
                                    {convo.lastTime && (
                                        <span className="text-xs text-gray-400 shrink-0">{timeAgo(convo.lastTime).replace(' ago', '')}</span>
                                    )}
                                </div>
                                <p className="text-xs text-gray-500 truncate mt-0.5">
                                    {convo.lastSender && convo.type !== 'dm' ? `${convo.lastSender}: ` : ''}{convo.lastMessage}
                                </p>
                                <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                                    {convo.isPending && (
                                        <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-medium text-blue-500 border border-blue-200 italic">
                                            Draft
                                        </span>
                                    )}
                                    {convo.tags.map(tag => (
                                        <span key={tag} className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${TAG_STYLES[tag]}`}>
                                            {TAG_LABELS[tag] || tag}
                                        </span>
                                    ))}
                                    {convo.unread > 0 && (
                                        <span className="rounded-full bg-red-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                                            {convo.unread}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            {/* ════════════ CENTER PANEL — Chat Thread ════════════ */}
            <div className={`flex-1 flex flex-col min-w-0 ${mobilePanel !== 'chat' ? 'hidden md:flex' : 'flex'}`}>
                {/* Chat header */}
                <div className="flex items-center justify-between px-5 py-3 border-b border-gray-200">
                    <div className="flex items-center gap-3">
                        {/* Mobile back button */}
                        <button onClick={() => setMobilePanel('list')} className="md:hidden p-1 text-gray-500 hover:text-gray-700">
                            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                            </svg>
                        </button>
                        {activeConvo?.type !== 'picker' && (
                            <>
                                <div className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold text-white ${
                                    activeConvo?.type === 'channel'
                                        ? activeConvo?.id === CHANNEL_ALERTS.id ? 'bg-red-400' : 'bg-blue-500'
                                        : getAvatarColor(activeConvo?.name || '')
                                }`}>
                                    {activeConvo?.type === 'channel'
                                        ? activeConvo?.id === CHANNEL_ALERTS.id ? '!' : '#'
                                        : getInitials(activeConvo?.name || '')
                                    }
                                </div>
                                <div>
                                    <h3 className="text-sm font-semibold text-gray-900">{activeConvo?.name || 'Messages'}</h3>
                                    <p className="text-xs text-gray-400">
                                        {selectedConvo === '__pending_dm__'
                                            ? 'New conversation'
                                            : activeConvo?.type === 'channel'
                                                ? `${activeMessages.length} message${activeMessages.length !== 1 ? 's' : ''}`
                                                : 'Direct conversation'
                                        }
                                    </p>
                                </div>
                            </>
                        )}
                        {activeConvo?.type === 'picker' && (
                            <div>
                                <h3 className="text-sm font-semibold text-gray-900">New Message</h3>
                                <p className="text-xs text-gray-400">Select a team member to start a conversation</p>
                            </div>
                        )}
                    </div>
                    <div className="flex items-center gap-2">
                        {selectedConvo === CHANNEL_ALERTS.id && activeMessages.some(m => m.status === 'pending') && (
                            <button
                                onClick={() => {
                                    const pendingIds = activeMessages.filter(m => m.status === 'pending').map(m => m.id)
                                    pendingIds.forEach(id => resolveMessage(id, user.name))
                                }}
                                className="rounded-lg bg-green-50 px-3 py-1.5 text-xs font-medium text-green-600 hover:bg-green-100 border border-green-200 transition-colors"
                            >
                                Resolve All
                            </button>
                        )}
                        {/* Mobile directory toggle */}
                        <button onClick={() => setMobilePanel('directory')} className="lg:hidden p-1.5 text-gray-500 hover:text-gray-700 rounded-lg hover:bg-gray-100">
                            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Messages area */}
                <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3 bg-gray-50">
                    {selectedConvo === '__new_dm_picker__' ? (
                        // ── Inline recipient picker ──
                        <div className="space-y-3">
                            <div className="relative">
                                <svg className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                                <input
                                    type="text"
                                    value={recipientSearch}
                                    onChange={e => setRecipientSearch(e.target.value)}
                                    placeholder="Search for a team member..."
                                    autoFocus
                                    className="w-full rounded-lg bg-white py-2.5 pl-10 pr-3 text-sm text-gray-700 placeholder-gray-400 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-400 transition-colors"
                                />
                            </div>
                            <div className="space-y-1">
                                {filteredRecipients.length === 0 ? (
                                    <p className="text-sm text-gray-400 text-center py-8">No team members found.</p>
                                ) : (
                                    filteredRecipients.map(m => (
                                        <button
                                            key={m.id}
                                            onClick={() => startDmWith(m)}
                                            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-white border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors text-left"
                                        >
                                            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white ${getAvatarColor(m.name)}`}>
                                                {getInitials(m.name)}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-sm font-medium text-gray-800">{m.name}</p>
                                                <p className="text-xs text-gray-400">{m.departments.join(', ') || 'No department'}</p>
                                            </div>
                                        </button>
                                    ))
                                )}
                            </div>
                        </div>
                    ) : selectedConvo === CHANNEL_ALERTS.id ? (
                        // ── Attendance alerts as cards ──
                        <>
                            <div className="rounded-lg bg-amber-50 px-4 py-2.5 text-xs text-amber-700 border border-amber-200">
                                Auto-generated when serving members are absent 2+ weeks.
                            </div>
                            {activeMessages.length === 0 ? (
                                <div className="text-center text-gray-400 py-12 text-sm">No attendance alerts at this time.</div>
                            ) : (
                                activeMessages.map(msg => (
                                    <div key={msg.id} className={`rounded-xl border p-4 bg-white ${msg.status === 'resolved' ? 'opacity-60' : ''}`}>
                                        <div className="flex items-start gap-3">
                                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-400 text-sm font-bold text-white">
                                                {getInitials(msg.memberName)}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <span className="font-semibold text-sm text-gray-800">{msg.memberName}</span>
                                                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${TAG_STYLES[msg.status]}`}>
                                                        {msg.status}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-gray-400 mt-0.5">{timeAgo(msg.createdAt)}</p>
                                                <p className="text-sm text-gray-600 mt-2">{msg.message}</p>
                                                {msg.phone && <p className="text-xs text-gray-400 mt-1">Phone: {msg.phone}</p>}
                                                {msg.email && <p className="text-xs text-gray-400">Email: {msg.email}</p>}
                                                {msg.resolvedBy && (
                                                    <p className="text-xs text-green-600 mt-1">Resolved by {msg.resolvedBy} {timeAgo(msg.resolvedAt)}</p>
                                                )}
                                                <div className="mt-2 flex gap-2">
                                                    {msg.status === 'pending' && (
                                                        <button
                                                            onClick={() => resolveMessage(msg.id, user.name)}
                                                            className="rounded-lg bg-green-50 px-3 py-1 text-xs font-medium text-green-600 hover:bg-green-100 border border-green-200"
                                                        >
                                                            Resolve
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={() => deleteMessages([msg.id])}
                                                        className="rounded-lg bg-red-50 px-3 py-1 text-xs font-medium text-red-500 hover:bg-red-100 border border-red-200"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </>
                    ) : (
                        // ── Chat bubbles ──
                        <>
                            {activeMessages.length === 0 ? (
                                <div className="flex flex-col items-center justify-center h-full text-gray-400">
                                    <svg className="h-12 w-12 mb-3 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                    </svg>
                                    <p className="text-sm">No messages yet</p>
                                    <p className="text-xs mt-1">Start the conversation below</p>
                                </div>
                            ) : (
                                activeMessages.map(msg => {
                                    const isMine = msg.senderName === user?.name || msg.memberName === user?.name
                                    return (
                                        <div key={msg.id} className={`flex items-end gap-2 ${isMine ? 'flex-row-reverse' : ''}`}>
                                            {!isMine && (
                                                <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${getAvatarColor(msg.senderName || msg.memberName || '')}`}>
                                                    {getInitials(msg.senderName || msg.memberName || '')}
                                                </div>
                                            )}
                                            <div className={`max-w-xs sm:max-w-sm lg:max-w-md ${isMine ? 'items-end' : 'items-start'}`}>
                                                {!isMine && (
                                                    <p className="text-[10px] font-medium text-gray-500 mb-0.5 px-1">
                                                        {msg.senderName || msg.memberName}
                                                    </p>
                                                )}
                                                <div className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                                                    isMine
                                                        ? 'bg-blue-600 text-white rounded-br-md'
                                                        : 'bg-white text-gray-800 border border-gray-200 rounded-bl-md'
                                                }`}>
                                                    {msg.message}
                                                </div>
                                                <p className={`text-[10px] text-gray-400 mt-0.5 px-1 ${isMine ? 'text-right' : ''}`}>
                                                    {timeAgo(msg.createdAt)}
                                                </p>
                                            </div>
                                            {isMine && (
                                                <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${getAvatarColor(user?.name || '')}`}>
                                                    {getInitials(user?.name || '')}
                                                </div>
                                            )}
                                        </div>
                                    )
                                })
                            )}
                            <div ref={chatEndRef} />
                        </>
                    )}
                </div>

                {/* Compose area */}
                {canCompose && (
                    <form onSubmit={handleSend} className="border-t border-gray-200 px-4 py-3 bg-white">
                        <div className="flex items-center gap-2">
                            <input
                                type="text"
                                value={composeText}
                                onChange={e => setComposeText(e.target.value)}
                                placeholder="Type a message"
                                className="flex-1 rounded-full bg-gray-100 px-4 py-2.5 text-sm text-gray-700 placeholder-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-400 transition-colors"
                            />
                            <button
                                type="submit"
                                disabled={!composeText.trim()}
                                className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shrink-0"
                            >
                                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 19V5m0 0l-7 7m7-7l7 7" transform="rotate(45 12 12)" />
                                </svg>
                            </button>
                        </div>
                    </form>
                )}
            </div>

            {/* ════════════ RIGHT PANEL — Directory ════════════ */}
            <div className={`w-full lg:w-72 border-l border-gray-200 flex flex-col shrink-0 ${mobilePanel !== 'directory' ? 'hidden lg:flex' : 'flex'}`}>
                <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                    <h3 className="text-sm font-semibold text-gray-900">Directory</h3>
                    <button onClick={() => setMobilePanel('chat')} className="lg:hidden p-1 text-gray-500 hover:text-gray-700">
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto">
                    <div className="px-4 py-3">
                        <div className="flex items-center gap-2 mb-3">
                            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Team Members</span>
                            <span className="text-xs text-gray-400">{dmRecipients.length}</span>
                        </div>
                        <div className="space-y-1">
                            {dmRecipients.map(m => (
                                <button
                                    key={m.id}
                                    onClick={() => startDmWith(m)}
                                    className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors text-left"
                                >
                                    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${getAvatarColor(m.name)}`}>
                                        {getInitials(m.name)}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-sm font-medium text-gray-800 truncate">{m.name}</p>
                                        <p className="text-xs text-gray-400 truncate">{m.departments.join(', ') || 'No department'}</p>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default MessagesPage
