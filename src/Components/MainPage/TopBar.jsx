import { useState, useRef, useEffect } from 'react'
import searchIcon from '../../assets/search-loading-svgrepo-com.svg'
import NotificationPrefsModal from './NotificationPrefsModal'
import { useNotifications } from '../../data/NotificationContext'
import { timeAgo } from '../../data/dateUtils'

const TYPE_STYLES = {
    attendance_alert: { bg: 'bg-amber-100', text: 'text-amber-700', label: 'Attendance' },
    soul_update:      { bg: 'bg-blue-100',  text: 'text-blue-700',  label: 'Soul Update' },
    general:          { bg: 'bg-gray-100',  text: 'text-gray-600',  label: 'General' },
}

function NotificationItem({ n, onMarkRead }) {
    const style = TYPE_STYLES[n.type] || TYPE_STYLES.general
    return (
        <div
            className={`px-4 py-3 border-b border-gray-100 last:border-0 cursor-pointer hover:bg-gray-50 transition-colors ${!n.read ? 'bg-blue-50/50' : ''}`}
            onClick={() => !n.read && onMarkRead(n._id)}
        >
            <div className="flex items-start gap-2.5">
                {!n.read && <span className="mt-1.5 w-2 h-2 rounded-full bg-blue-500 flex-shrink-0" />}
                {n.read && <span className="mt-1.5 w-2 h-2 flex-shrink-0" />}
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                        <span className={`text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded ${style.bg} ${style.text}`}>
                            {style.label}
                        </span>
                        <span className="text-[10px] text-gray-400">{timeAgo(n.createdAt)}</span>
                    </div>
                    {n.subject && (
                        <p className="text-xs font-medium text-gray-800 truncate">{n.subject}</p>
                    )}
                    <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{n.message}</p>
                </div>
            </div>
        </div>
    )
}

function NotificationBell({ user }) {
    const { notifications, unreadCount, markRead, markAllRead } = useNotifications()
    const [open, setOpen] = useState(false)
    const ref = useRef(null)

    useEffect(() => {
        function handleClick(e) {
            if (ref.current && !ref.current.contains(e.target)) setOpen(false)
        }
        document.addEventListener('mousedown', handleClick)
        return () => document.removeEventListener('mousedown', handleClick)
    }, [])

    return (
        <div className="relative" ref={ref}>
            <button
                onClick={() => setOpen(o => !o)}
                title="Notifications"
                className="relative p-2 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors"
            >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white leading-none">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            {open && (
                <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-200 z-50 overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                        <h3 className="text-sm font-semibold text-gray-800">
                            Notifications
                            {unreadCount > 0 && (
                                <span className="ml-2 text-xs font-normal text-blue-600">
                                    {unreadCount} unread
                                </span>
                            )}
                        </h3>
                        {unreadCount > 0 && (
                            <button
                                onClick={markAllRead}
                                className="text-xs text-blue-600 hover:text-blue-800 transition-colors"
                            >
                                Mark all read
                            </button>
                        )}
                    </div>

                    <div className="max-h-80 overflow-y-auto">
                        {notifications.length === 0 ? (
                            <div className="px-4 py-8 text-center text-sm text-gray-400">
                                No notifications yet
                            </div>
                        ) : (
                            notifications.map(n => (
                                <NotificationItem key={n._id} n={n} onMarkRead={markRead} />
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}

function TopBar({ user, roleLabel, onMenuToggle }) {
    const [showPrefs, setShowPrefs] = useState(false)

    return (
        <>
            <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <button
                        onClick={onMenuToggle}
                        className="md:hidden p-2 -ml-2 text-blue-900 hover:bg-blue-100 rounded-lg"
                    >
                        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                    </button>
                    <div>
                        <h2 className="text-xl md:text-2xl font-semibold text-blue-900">
                            Hello, {user?.name}
                        </h2>
                        {roleLabel && (
                            <span className="inline-block mt-0.5 rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-700 border border-blue-200">
                                {roleLabel}
                            </span>
                        )}
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <div className="relative hidden sm:block">
                        <img
                            src={searchIcon}
                            alt=""
                            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 opacity-60"
                        />
                        <input
                            type="text"
                            placeholder="Search..."
                            className="bg-white rounded-lg border border-gray-300 py-2 pl-10 pr-4 text-sm text-gray-600 focus:border-blue-500 focus:outline-none w-48 md:w-64"
                        />
                    </div>

                    <NotificationBell user={user} />

                    <button
                        onClick={() => setShowPrefs(true)}
                        title="Notification preferences"
                        className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors"
                    >
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                    </button>
                </div>
            </div>

            {showPrefs && user?.name && (
                <NotificationPrefsModal
                    userName={user.name}
                    onClose={() => setShowPrefs(false)}
                />
            )}
        </>
    )
}

export default TopBar
