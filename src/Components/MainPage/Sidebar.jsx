import { NavLink, Link } from 'react-router-dom'
import DoveLogo from '../../assets/DoveLogo'

function Sidebar({ activePage, onLogout, navItems = [], badgeCounts = {}, isOpen, onClose }) {
    return (
        <>
            {/* Mobile backdrop */}
            {isOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/50 md:hidden"
                    onClick={onClose}
                />
            )}

            {/* Sidebar */}
            <aside className={`
                fixed inset-y-0 left-0 z-50 w-64 bg-blue-900 border-r border-blue-800
                transform transition-transform duration-300 ease-in-out
                ${isOpen ? 'translate-x-0' : '-translate-x-full'}
                md:translate-x-0
            `}>
                <div className="flex flex-col justify-between h-full overflow-y-auto">
                    <div>
                        <div className="flex items-center justify-between px-6 py-5 border-b border-blue-800">
                            <div className="flex items-center gap-2.5">
                                <DoveLogo className="w-7 h-7 text-white" />
                                <h1 className="text-xl font-bold text-white leading-tight">
                                    KP2 CRM <span className="text-xs font-normal text-blue-300">v1.0</span>
                                </h1>
                            </div>
                            {/* Mobile close button */}
                            <button
                                onClick={onClose}
                                className="md:hidden p-1 text-blue-300 hover:text-white"
                            >
                                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <nav className="mt-4 space-y-1 px-3">
                            {navItems.map((item) => (
                                <NavLink
                                    key={item.label}
                                    to={item.path}
                                    onClick={onClose}
                                    end={item.path === '/'}
                                    className={({ isActive }) =>
                                        `w-full flex items-center text-left px-4 py-2 rounded-md transition-colors ${
                                            isActive
                                                ? 'bg-blue-600 text-white font-semibold'
                                                : 'text-blue-200 hover:bg-blue-800'
                                        }`
                                    }
                                >
                                    <span className="flex-1">{item.label}</span>
                                    {badgeCounts[item.label] > 0 && (
                                        <span className="ml-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1.5 text-[10px] font-bold text-white">
                                            {badgeCounts[item.label]}
                                        </span>
                                    )}
                                </NavLink>
                            ))}
                        </nav>
                    </div>

                    <div className="px-3 pb-5 space-y-1">
                        <Link
                            to="/"
                            onClick={onClose}
                            className="w-full flex items-center text-left px-4 py-2 rounded-md text-blue-200 hover:bg-blue-800 transition-colors text-sm"
                        >
                            Landing Page
                        </Link>
                        <button
                            onClick={onLogout}
                            className="w-full text-left px-4 py-2 rounded-md text-red-400 hover:bg-red-800 transition-colors">
                            Log Out
                        </button>
                    </div>
                </div>
            </aside>
        </>
    )
}

export default Sidebar
