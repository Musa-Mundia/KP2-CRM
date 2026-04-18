import { createContext, useState, useMemo, useEffect, useCallback } from 'react'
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
                setMessages(apiMessages)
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

        setMessages(prev => {
            const existingPendingIds = new Set(
                prev
                    .filter(msg => msg.type === 'attendance_alert' && msg.status === 'pending')
                    .map(msg => msg.memberId)
            )

            const newMessages = []
            for (const memberId of flaggedIds) {
                if (existingPendingIds.has(memberId)) continue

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

    const resolveMessage = useCallback(async (messageId, userName) => {
        setMessages(prev => prev.map(msg =>
            msg.id === messageId
                ? { ...msg, status: 'resolved', resolvedAt: new Date().toISOString(), resolvedBy: userName }
                : msg
        ))
        try {
            await api.resolveMessage(messageId, userName)
        } catch (err) {
            console.error('Failed to resolve message:', err)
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
        const ids = new Set()
        for (const msg of messages) {
            if (msg.type === 'attendance_alert' && msg.status === 'resolved') {
                ids.add(msg.memberId)
            }
        }
        return ids
    }, [messages])

    const value = {
        messages,
        resolveMessage,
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
