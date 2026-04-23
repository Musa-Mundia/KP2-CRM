import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import {
    fetchSiteNotifications,
    markNotificationRead,
    markAllNotificationsRead,
} from './api'

const NotificationContext = createContext(null)

export function NotificationProvider({ user, children }) {
    const [notifications, setNotifications] = useState([])
    const [loading, setLoading] = useState(false)

    const load = useCallback(async () => {
        if (!user?.name && !user?.role) return
        setLoading(true)
        try {
            const data = await fetchSiteNotifications(user.name, user.role)
            setNotifications(Array.isArray(data) ? data : [])
        } catch {
            // Server may be offline — fail silently
        } finally {
            setLoading(false)
        }
    }, [user?.name, user?.role])

    useEffect(() => { load() }, [load])

    async function markRead(id) {
        try {
            await markNotificationRead(id)
            setNotifications(prev =>
                prev.map(n => n._id === id ? { ...n, read: true } : n)
            )
        } catch { /* ignore */ }
    }

    async function markAllRead() {
        try {
            await markAllNotificationsRead(user?.name, user?.role)
            setNotifications(prev => prev.map(n => ({ ...n, read: true })))
        } catch { /* ignore */ }
    }

    const unreadCount = notifications.filter(n => !n.read).length

    return (
        <NotificationContext.Provider value={{ notifications, unreadCount, loading, markRead, markAllRead, refresh: load }}>
            {children}
        </NotificationContext.Provider>
    )
}

export function useNotifications() {
    const ctx = useContext(NotificationContext)
    if (!ctx) throw new Error('useNotifications must be used inside NotificationProvider')
    return ctx
}
