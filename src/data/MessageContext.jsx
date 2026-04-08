import { createContext, useState, useMemo, useEffect, useCallback } from 'react'
import { useMembers } from './useMembers'
import { sendSMS, sendEmail } from './messagingService'

export const MessageContext = createContext(null)

let nextMessageId = 1

export function MessageProvider({ children }) {
    const { members, absentMembers, absentStreak } = useMembers()
    const [messages, setMessages] = useState([])

    // Auto-generate attendance_alert messages for flagged members
    useEffect(() => {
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

                const inAbsentStreak = absentStreak.some(m => m.id === memberId)
                const alertText = inAbsentStreak
                    ? `${member.name} has been absent for 2+ consecutive weeks from both Wednesday and Sunday services. Immediate follow-up is recommended.`
                    : `${member.name} has not attended any service in over 2 weeks (last attendance: ${member.lastAttendance || 'unknown'}). Please reach out for follow-up.`

                newMessages.push({
                    id: nextMessageId++,
                    memberId: member.id,
                    memberName: member.name,
                    email: member.email || '',
                    phone: member.phone || '',
                    message: alertText,
                    type: 'attendance_alert',
                    status: 'pending',
                    createdAt: new Date().toISOString(),
                    resolvedAt: null,
                    resolvedBy: null,
                })
            }

            return newMessages.length > 0 ? [...prev, ...newMessages] : prev
        })
    }, [absentMembers, absentStreak, members])

    const resolveMessage = useCallback((messageId, userName) => {
        setMessages(prev => prev.map(msg =>
            msg.id === messageId
                ? { ...msg, status: 'resolved', resolvedAt: new Date().toISOString(), resolvedBy: userName }
                : msg
        ))
    }, [])

    const deleteMessages = useCallback((messageIds) => {
        const idSet = new Set(messageIds)
        setMessages(prev => prev.filter(msg => !idSet.has(msg.id)))
    }, [])

    const addManualMessage = useCallback((memberId, messageText) => {
        const member = members.find(m => m.id === memberId)
        if (!member) return null

        const msg = {
            id: nextMessageId++,
            memberId: member.id,
            memberName: member.name,
            email: member.email || '',
            phone: member.phone || '',
            message: messageText,
            type: 'manual',
            status: 'pending',
            createdAt: new Date().toISOString(),
            resolvedAt: null,
            resolvedBy: null,
        }
        setMessages(prev => [...prev, msg])
        return msg
    }, [members])

    const sendMessageAction = useCallback(async (messageId) => {
        const msg = messages.find(m => m.id === messageId)
        if (!msg) return

        if (msg.phone) await sendSMS(msg.phone, msg.message)
        if (msg.email) await sendEmail(msg.email, 'Church Attendance Follow-up', msg.message)

        setMessages(prev => prev.map(m =>
            m.id === messageId ? { ...m, status: 'sent' } : m
        ))
    }, [messages])

    const unresolvedCount = useMemo(
        () => messages.filter(m => m.status === 'pending').length,
        [messages]
    )

    const resolvedMemberIds = useMemo(() => {
        const ids = new Set()
        for (const msg of messages) {
            if (msg.type === 'attendance_alert' && (msg.status === 'resolved' || msg.status === 'sent')) {
                ids.add(msg.memberId)
            }
        }
        return ids
    }, [messages])

    const value = {
        messages,
        resolveMessage,
        deleteMessages,
        addManualMessage,
        sendMessage: sendMessageAction,
        unresolvedCount,
        resolvedMemberIds,
    }

    return (
        <MessageContext.Provider value={value}>
            {children}
        </MessageContext.Provider>
    )
}
