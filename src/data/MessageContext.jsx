import { createContext, useState, useMemo, useEffect, useCallback, useRef } from 'react'
import { useMembers } from './useMembers'
import { useUser } from './useUser'
import * as api from './api'

export const MessageContext = createContext(null)

export function MessageProvider({ children }) {
    const { members, absentMembers, absentStreak } = useMembers()
    const { user, role, department } = useUser()
    const [messages, setMessages] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [apiFetched, setApiFetched] = useState(false)
    // Tracks member IDs whose alerts have been resolved/archived (persists across message removal)
    const [archivedAlertMemberIds, setArchivedAlertMemberIds] = useState(new Set())
    // Refs keep the latest values available inside callbacks without stale closure issues
    const archivedRef = useRef(archivedAlertMemberIds)
    useEffect(() => { archivedRef.current = archivedAlertMemberIds }, [archivedAlertMemberIds])
    const messagesRef = useRef(messages)
    useEffect(() => { messagesRef.current = messages }, [messages])

    // ── Fetch messages from API on mount (filtered by user context) ──
    useEffect(() => {
        if (!user) return
        let cancelled = false
        async function load() {
            try {
                const apiMessages = await api.fetchMessages({
                    userId: user.name,
                    userRole: role,
                    userDepartment: department || '',
                })
                if (cancelled) return
                // Seed archived IDs from already-resolved alerts before filtering them out
                const archived = new Set()
                for (const m of apiMessages) {
                    if (m.type === 'attendance_alert' && m.status === 'resolved' && m.memberId) {
                        archived.add(m.memberId)
                    }
                }
                setArchivedAlertMemberIds(archived)
                const active = apiMessages.filter(
                    m => !(m.type === 'attendance_alert' && m.status === 'resolved')
                )
                setMessages(active)
                setError(null)
            } catch (err) {
                if (cancelled) return
                console.warn('Failed to fetch messages:', err.message)
                setError(err.message)
            } finally {
                if (!cancelled) {
                    setLoading(false)
                    setApiFetched(true)
                }
            }
        }
        load()
        return () => { cancelled = true }
    }, [user, role, department])

    // Auto-generate attendance_alert messages for flagged members
    useEffect(() => {
        if (!apiFetched) return

        const flaggedIds = new Set()
        for (const m of absentMembers) flaggedIds.add(m.id)
        for (const m of absentStreak) flaggedIds.add(m.id)

        if (flaggedIds.size === 0) return

        // Snapshot archived IDs from ref so the setMessages callback can read them
        const currentArchived = archivedRef.current

        setMessages(prev => {
            const existingAlertMemberIds = new Set(
                prev
                    .filter(msg => msg.type === 'attendance_alert')
                    .map(msg => msg.memberId)
            )

            const newMessages = []
            for (const memberId of flaggedIds) {
                // Skip if already has any alert in state (pending or optimistically resolved)
                if (existingAlertMemberIds.has(memberId)) continue
                // Skip if this member's alert was resolved/archived this session or on previous load
                if (currentArchived.has(memberId)) continue

                const member = members.find(m => m.id === memberId)
                if (!member) continue
                if (member.memberType !== 'Serving') continue

                const inAbsentStreak = absentStreak.some(m => m.id === memberId)
                const alertText = inAbsentStreak
                    ? `${member.name} has been absent for 2+ consecutive weeks from both Wednesday and Sunday services. Immediate follow-up is recommended.`
                    : `${member.name} has not attended any service in over 2 weeks (last attendance: ${member.lastAttendance || 'unknown'}). Please reach out for follow-up.`

                const msg = {
                    memberId: member.id,
                    memberName: member.name,
                    email: member.email || '',
                    phone: member.phone || '',
                    message: alertText,
                    type: 'attendance_alert',
                    channel: 'general',
                    department: member.departments?.[0] || null,
                    status: 'pending',
                    createdAt: new Date().toISOString(),
                    resolvedAt: null,
                    resolvedBy: null,
                }
                newMessages.push(msg)

                api.createMessage(msg).then(saved => {
                    if (saved?.id) {
                        setMessages(p => p.map(m => m === msg ? saved : m))
                    }
                }).catch(err => console.warn('Failed to persist alert:', err))
            }

            return newMessages.length > 0 ? [...prev, ...newMessages] : prev
        })
    }, [absentMembers, absentStreak, members, apiFetched])

    // Resolve an attendance alert by member ID — handles the race where the message may not have an id yet
    const resolveAlertForMember = useCallback(async (memberId, userName) => {
        // Read synchronously from ref to avoid stale closures
        const alert = messagesRef.current.find(m => m.memberId === memberId && m.type === 'attendance_alert')

        if (!alert) {
            // Already gone — archive so re-generation stays blocked
            setArchivedAlertMemberIds(a => new Set([...a, memberId]))
            return
        }

        if (!alert.id) {
            // Created but not yet saved to DB — archive locally, remove from state
            setArchivedAlertMemberIds(a => new Set([...a, memberId]))
            setMessages(prev => prev.filter(m => !(m.memberId === memberId && m.type === 'attendance_alert')))
            return
        }

        const alertId = alert.id

        // Optimistic: mark resolved immediately
        setMessages(prev => prev.map(m =>
            m.id === alertId
                ? { ...m, status: 'resolved', resolvedAt: new Date().toISOString(), resolvedBy: userName }
                : m
        ))

        try {
            const saved = await api.resolveMessage(alertId, userName)
            if (saved?.memberId) {
                setArchivedAlertMemberIds(a => new Set([...a, saved.memberId]))
            }
            setMessages(prev => prev.filter(m => m.id !== alertId))
        } catch {
            // Rollback optimistic update
            setMessages(prev => prev.map(m =>
                m.id === alertId ? { ...m, status: 'pending', resolvedAt: null, resolvedBy: null } : m
            ))
        }
    }, [])

    const resolveMessage = useCallback(async (messageId, userName) => {
        // Optimistic: mark resolved while waiting for API
        setMessages(prev => prev.map(msg =>
            msg.id === messageId
                ? { ...msg, status: 'resolved', resolvedAt: new Date().toISOString(), resolvedBy: userName }
                : msg
        ))
        try {
            const saved = await api.resolveMessage(messageId, userName)
            // Track the archived member ID so the dashboard banner stays clear
            if (saved?.memberId) {
                setArchivedAlertMemberIds(prev => new Set([...prev, saved.memberId]))
            }
            // Remove from active messages — now lives only in system logs
            setMessages(prev => prev.filter(msg => msg.id !== messageId))
        } catch (err) {
            console.error('Failed to resolve message:', err)
            setMessages(prev => prev.map(msg =>
                msg.id === messageId
                    ? { ...msg, status: 'pending', resolvedAt: null, resolvedBy: null }
                    : msg
            ))
        }
    }, [])

    const deleteMessagesAction = useCallback(async (messageIds) => {
        const idSet = new Set(messageIds)
        setMessages(prev => prev.filter(msg => !idSet.has(msg.id)))
        try {
            await api.deleteMessages(messageIds)
        } catch (err) {
            console.error('Failed to delete messages:', err)
        }
    }, [])

    // General chat message (visible to all system users)
    const addGeneralMessage = useCallback(async (messageText) => {
        if (!user) return null
        const msgData = {
            memberId: null,
            memberName: user.name,
            email: '',
            phone: '',
            message: messageText,
            type: 'general_chat',
            channel: 'general',
            senderName: user.name,
            senderDepartment: department || null,
            status: 'pending',
            createdAt: new Date().toISOString(),
            resolvedAt: null,
            resolvedBy: null,
        }

        try {
            const saved = await api.createMessage(msgData)
            setMessages(prev => [...prev, saved])
            return saved
        } catch (err) {
            console.error('Failed to create general message:', err)
            const fallback = { ...msgData, id: `temp_${Date.now()}` }
            setMessages(prev => [...prev, fallback])
            return fallback
        }
    }, [user, department])

    // Direct message to a specific person
    const addDirectMessage = useCallback(async ({ recipientId, recipientName, message: text }) => {
        if (!user) return null
        const msgData = {
            memberId: null,
            memberName: user.name,
            email: '',
            phone: '',
            message: text,
            type: 'leader_direct',
            channel: 'direct',
            senderName: user.name,
            senderDepartment: department || null,
            recipientId,
            recipientName,
            status: 'pending',
            createdAt: new Date().toISOString(),
            resolvedAt: null,
            resolvedBy: null,
        }

        try {
            const saved = await api.createMessage(msgData)
            setMessages(prev => [...prev, saved])
            return saved
        } catch (err) {
            console.error('Failed to send direct message:', err)
            const fallback = { ...msgData, id: `temp_${Date.now()}` }
            setMessages(prev => [...prev, fallback])
            return fallback
        }
    }, [user, department])

    // Manual message about a specific member (not used in the new flow, kept for compat)
    const addManualMessage = useCallback(async (memberId, messageText) => {
        const member = members.find(m => m.id === memberId)
        if (!member) return null

        const msgData = {
            memberId: member.id,
            memberName: member.name,
            email: member.email || '',
            phone: member.phone || '',
            message: messageText,
            type: 'manual',
            channel: 'general',
            status: 'pending',
            createdAt: new Date().toISOString(),
            resolvedAt: null,
            resolvedBy: null,
        }

        try {
            const saved = await api.createMessage(msgData)
            setMessages(prev => [...prev, saved])
            return saved
        } catch (err) {
            console.error('Failed to create message:', err)
            const fallback = { ...msgData, id: `temp_${Date.now()}` }
            setMessages(prev => [...prev, fallback])
            return fallback
        }
    }, [members])

    const unresolvedCount = useMemo(
        () => messages.filter(m => m.status === 'pending').length,
        [messages]
    )

    const resolvedMemberIds = useMemo(() => {
        const ids = new Set(archivedAlertMemberIds)
        for (const msg of messages) {
            if (msg.type === 'attendance_alert' && msg.status === 'resolved' && msg.memberId) {
                ids.add(msg.memberId)
            }
        }
        return ids
    }, [messages, archivedAlertMemberIds])

    const value = {
        messages,
        resolveMessage,
        resolveAlertForMember,
        deleteMessages: deleteMessagesAction,
        addManualMessage,
        addGeneralMessage,
        addDirectMessage,
        unresolvedCount,
        resolvedMemberIds,
        loading,
        error,
    }

    return (
        <MessageContext.Provider value={value}>
            {children}
        </MessageContext.Provider>
    )
}
