function Sidebar({ activePage, onNavigate, onLogout, navItems = [], badgeCounts = {} }) {
    return (
        <aside className="flex flex-col justify-between w-64 min-h-screen bg-blue-900 border-r border-blue-800">
            <div>
                <div className="px-6 py-5 border-b border-blue-800">
                    <h1 className="text-2xl font-bold text-white">
                        ChurchCRM <span className="text-xs text-blue-300">v0.5</span>
                    </h1>
                </div>

                <nav className="mt-4 space-y-1 px-3">
                    {navItems.map((item) => (
                        <button
                            key={item.label}
                            onClick={() => onNavigate(item.label)}
                            className={`w-full flex items-center text-left px-4 py-2 rounded-md transition-colors
                                ${activePage === item.label
                                    ? 'bg-blue-600 text-white font-semibold'
                                    : 'text-blue-200 hover:bg-blue-800'
                                }`}
                        >
                            <span className="flex-1">{item.label}</span>
                            {badgeCounts[item.label] > 0 && (
                                <span className="ml-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1.5 text-[10px] font-bold text-white">
                                    {badgeCounts[item.label]}
                                </span>
                            )}
                        </button>
                    ))}
                </nav>
            </div>

            <div className="px-3 pb-5">
                <button
                    onClick={onLogout}
                    className="w-full text-left px-4 py-2 rounded-md text-blue-200 hover:bg-blue-800 transition-colors"
                >
                    Log Out
                </button>
            </div>
        </aside>
    )
}

export default Sidebar
