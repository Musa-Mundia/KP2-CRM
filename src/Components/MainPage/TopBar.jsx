import { useState } from 'react'
import searchIcon from '../../assets/search-loading-svgrepo-com.svg'
import NotificationPrefsModal from './NotificationPrefsModal'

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

                    <button
                        onClick={() => setShowPrefs(true)}
                        title="Notification preferences"
                        className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors"
                    >
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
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
