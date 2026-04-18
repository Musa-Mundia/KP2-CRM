import searchIcon from '../../assets/search-loading-svgrepo-com.svg'

function TopBar({ user, roleLabel, onMenuToggle }) {
    return (
        <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
                {/* Hamburger menu button - mobile only */}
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
            <div className="relative hidden sm:block">
                <img
                    src={searchIcon}
                    alt=""
                    className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 opacity-60"
                />
                <input
                    type="text"
                    placeholder="Search..."
                    className="bg-white rounded-lg border border-gray-300 py-2 pl-10
                     pr-4 text-sm text-gray-600 focus:border-blue-500 focus:outline-none w-48 md:w-64"/>
            </div>
        </div>
    )
}

export default TopBar
